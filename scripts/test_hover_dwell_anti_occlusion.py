# -*- coding: utf-8 -*-
"""
test_hover_dwell_anti_occlusion.py
Automated V7 browser verification for:
1. Hover Dwell: Fast cursor swipe never triggers hover-card.
2. Stationary Dwell (800ms+): Hover card smoothly appears (0 emojis, no SimSun fallback).
3. Smart Offset: Hover card appears to the side of the cursor, never occluding cursor/line directly.
4. Line Corridor Suppression: Hovering along the Hu Line corridor suppresses province hover card.
5. Dividing Line Callout Mutual Exclusion: When #geo-divider-callout is open, province hover is completely silenced.
6. Zero console errors / promise rejections.
"""

import asyncio
import base64
import json
import os
import subprocess
import sys
import time
import urllib.request
import websockets

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SCREENSHOT_DIR = r"D:\AI_tools\china-geoecon-pulse\public\screenshots"
USER_DATA_DIR = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_hover"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TARGET_URL = "http://127.0.0.1:8899/index.html"


def wait_for_cdp_ws(port=9223, timeout=12.0):
    deadline = time.time() + timeout
    last_err = None
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=2) as resp:
                targets = json.loads(resp.read().decode("utf-8"))
                page_target = next((t for t in targets if t.get("type") == "page"), None)
                if page_target and page_target.get("webSocketDebuggerUrl"):
                    return page_target["webSocketDebuggerUrl"]
        except Exception as exc:
            last_err = exc
        time.sleep(0.3)
    raise RuntimeError(f"Timed out waiting for Chrome CDP on port {port}: {last_err}")


async def run_verification():
    print("=" * 80)
    print("STARTING V7 HOVER DWELL & ANTI-OCCLUSION VERIFICATION (CDP)")
    print("=" * 80)

    os.makedirs(SCREENSHOT_DIR, exist_ok=True)
    os.makedirs(USER_DATA_DIR, exist_ok=True)

    cmd = [
        CHROME_PATH,
        "--remote-debugging-port=9223",
        f"--user-data-dir={USER_DATA_DIR}",
        "--headless=new",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-cache",
        "--disable-application-cache",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1440,900",
        TARGET_URL,
    ]

    print("1. Launching Headless Chrome on port 9223...")
    proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    try:
        ws_url = wait_for_cdp_ws(9223, timeout=15.0)
        print(f"2. Connected to Chrome CDP WebSocket: {ws_url}")

        async with websockets.connect(ws_url, max_size=20 * 1024 * 1024) as ws:
            req_id = 0
            captured_errors = []

            async def send_cmd(method, params=None):
                nonlocal req_id
                req_id += 1
                msg = {"id": req_id, "method": method, "params": params or {}}
                await ws.send(json.dumps(msg))
                while True:
                    res = json.loads(await ws.recv())
                    if res.get("method") == "Runtime.consoleAPICalled":
                        args = res.get("params", {}).get("args", [])
                        text = " ".join(str(a.get("value", a.get("description", ""))) for a in args)
                        if res.get("params", {}).get("type") in ["error", "assert"]:
                            captured_errors.append(text)
                    elif res.get("method") == "Console.messageAdded":
                        msg_obj = res.get("params", {}).get("message", {})
                        if msg_obj.get("level") == "error":
                            captured_errors.append(msg_obj.get("text", "Console.error"))
                    elif res.get("method") == "Runtime.exceptionThrown":
                        details = res.get("params", {}).get("exceptionDetails", {})
                        desc = details.get("exception", {}).get("description", "")
                        captured_errors.append(f"{details.get('text', 'Exception')} {desc}".strip())
                    if res.get("id") == msg["id"]:
                        return res

            async def eval_json(expr):
                res = await send_cmd("Runtime.evaluate", {"expression": expr, "awaitPromise": True})
                val = res.get("result", {}).get("result", {}).get("value")
                if val is None:
                    raise RuntimeError(f"eval_json failed: {res}")
                return json.loads(val) if isinstance(val, str) else val

            await send_cmd("Page.enable")
            await send_cmd("Runtime.enable")
            await send_cmd("Console.enable")
            await send_cmd("Network.enable")
            await send_cmd("Network.setCacheDisabled", {"cacheDisabled": True})
            await send_cmd(
                "Emulation.setDeviceMetricsOverride",
                {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False},
            )
            await send_cmd("Page.reload", {"ignoreCache": True})

            print("3. Waiting for map WebGL & 34 provinces initialization...")
            for _ in range(40):
                ready = await eval_json("""
                JSON.stringify({
                    ready: !!document.querySelector('canvas') && (window.appInstance?.boundaries?.provinceMeshes?.size || 0) >= 34 && !document.getElementById('loading-overlay')
                })
                """)
                if ready.get("ready"):
                    break
                await asyncio.sleep(0.3)
            await asyncio.sleep(0.5)

            # Compute exact screen coordinates for Hubei (112.3E, 31.0N) & Hu Line corridor (111.2E, 36.2N)
            coords_info = await eval_json("""
            (() => {
                const app = window.appInstance;
                const canvas = app.renderer.domElement;
                const rect = canvas.getBoundingClientRect();
                const projectLonLat = (lon, lat) => {
                    const pos = app.terrain.lonLatToWorld(lon, lat);
                    pos.project(app.camera);
                    return {
                        x: Math.round(rect.left + (pos.x * 0.5 + 0.5) * rect.width),
                        y: Math.round(rect.top + (-pos.y * 0.5 + 0.5) * rect.height)
                    };
                };
                return JSON.stringify({
                    hubei: projectLonLat(112.3, 31.0),
                    huCorridor: projectLonLat(109.5, 34.8)
                });
            })()
            """)
            hb = coords_info["hubei"]
            hu = coords_info["huCorridor"]

            # Test A: Fast sweep across map produces NO hover card
            print("4. Testing Fast Sweep (fast cursor swipe keeps hover card hidden)...")
            sweep_val = await eval_json("""
            (() => {
                const canvas = document.querySelector('canvas');
                const hoverCard = document.getElementById('hover-card');
                let cardEverVisible = false;
                for (let i = 0; i < 10; i++) {
                    const x = 300 + i * 35;
                    const y = 350 + (i % 2) * 20;
                    canvas.dispatchEvent(new PointerEvent('pointermove', {
                        clientX: x, clientY: y, bubbles: true
                    }));
                    if (hoverCard.classList.contains('visible')) cardEverVisible = true;
                }
                return JSON.stringify({
                    everVisible: cardEverVisible,
                    currentlyVisible: hoverCard.classList.contains('visible')
                });
            })()
            """)
            print(f"   Fast Sweep Result: {sweep_val}")
            assert not sweep_val.get("everVisible"), "Hover card should never appear during fast sweeps!"
            print("   PASS: Fast swipe never flashes or triggers hover card.")

            # Test B: Stationary dwell (800ms+) on Hubei
            print(f"5. Testing Stationary Dwell on Hubei at ({hb['x']}, {hb['y']})...")
            await eval_json(f"""
            (() => {{
                const canvas = document.querySelector('canvas');
                canvas.dispatchEvent(new PointerEvent('pointermove', {{
                    clientX: {hb['x']}, clientY: {hb['y']}, bubbles: true
                }}));
                return JSON.stringify({{ ok: true }});
            }})()
            """)
            await asyncio.sleep(1.05)

            dwell_val = await eval_json(f"""
            (() => {{
                const hoverCard = document.getElementById('hover-card');
                const rect = hoverCard.getBoundingClientRect();
                const name = hoverCard.querySelector('.hover-name')?.textContent || '';
                const emojiRe = /[\\u{{1F300}}-\\u{{1FAFF}}\\u{{2600}}-\\u{{27BF}}\\u{{2300}}-\\u{{23FF}}\\u{{FE0F}}]/gu;
                const emojis = (hoverCard.innerText || '').match(emojiRe) || [];
                const nameFont = window.getComputedStyle(hoverCard.querySelector('.hover-name')).fontFamily || '';
                const rightOffset = rect.left - {hb['x']};
                const leftOffset = {hb['x']} - rect.right;
                const cleared = Math.max(rightOffset, leftOffset);
                return JSON.stringify({{
                    visible: hoverCard.classList.contains('visible'),
                    name,
                    emojis,
                    nameFont,
                    clearedPx: Math.round(cleared)
                }});
            }})()
            """)
            print(f"   Dwell Result: {dwell_val}")
            assert dwell_val.get("visible"), "Hover card should appear after 800ms stationary dwell!"
            assert dwell_val.get("clearedPx", 0) >= 15, f"Hover card must offset side of cursor! got {dwell_val.get('clearedPx')}px"
            assert len(dwell_val.get("emojis", [])) == 0, f"Hover card has emojis: {dwell_val.get('emojis')}"
            assert "simsun" not in dwell_val.get("nameFont", "").lower(), f"SimSun fallback on hover card: {dwell_val.get('nameFont')}"
            print("   PASS: Hover card appears cleanly to the side of cursor with 0 emojis and no SimSun.")

            screen_data = await send_cmd("Page.captureScreenshot", {"format": "png"})
            with open(os.path.join(SCREENSHOT_DIR, "14_hover_card_smart_offset_dwell.png"), "wb") as f:
                f.write(base64.b64decode(screen_data.get("result", {}).get("data", "")))
            print("   Saved screenshot: 14_hover_card_smart_offset_dwell.png")

            # Test C: Immediate dismissal when mouse moves away (>6px)
            print("6. Testing Immediate Dismissal on Mouse Movement...")
            move_val = await eval_json(f"""
            (() => {{
                const canvas = document.querySelector('canvas');
                const hoverCard = document.getElementById('hover-card');
                canvas.dispatchEvent(new PointerEvent('pointermove', {{
                    clientX: {hb['x'] + 35}, clientY: {hb['y'] + 35}, bubbles: true
                }}));
                return JSON.stringify({{ visibleAfterMove: hoverCard.classList.contains('visible') }});
            }})()
            """)
            print(f"   Visible immediately after move: {move_val.get('visibleAfterMove')}")
            assert not move_val.get("visibleAfterMove"), "Hover card must vanish instantly on movement!"
            print("   PASS: Hover card vanishes instantly when moving away.")

            # Test D: Hu Line Corridor Suppression
            print(f"7. Testing Hu Line Corridor Suppression at ({hu['x']}, {hu['y']})...")
            await eval_json(f"""
            (() => {{
                const divBtn = document.getElementById('btn-toggle-dividers');
                if (divBtn && divBtn.getAttribute('aria-pressed') !== 'true') divBtn.click();
                const canvas = document.querySelector('canvas');
                canvas.dispatchEvent(new PointerEvent('pointermove', {{
                    clientX: {hu['x']}, clientY: {hu['y']}, bubbles: true
                }}));
                return JSON.stringify({{ ok: true }});
            }})()
            """)
            await asyncio.sleep(0.95)

            line_val = await eval_json("""
            (() => {
                const hoverCard = document.getElementById('hover-card');
                const statusCoords = document.getElementById('status-coords')?.textContent || '';
                return JSON.stringify({
                    visible: hoverCard.classList.contains('visible'),
                    coords: statusCoords
                });
            })()
            """)
            print(f"   Hu Line Hover Result: {line_val}")
            assert not line_val.get("visible"), "Province hover card must be suppressed along Hu Line corridor!"
            print("   PASS: Province hover card suppressed along Hu Line corridor.")

            screen_data2 = await send_cmd("Page.captureScreenshot", {"format": "png"})
            with open(os.path.join(SCREENSHOT_DIR, "15_hu_line_corridor_unoccluded.png"), "wb") as f:
                f.write(base64.b64decode(screen_data2.get("result", {}).get("data", "")))
            print("   Saved screenshot: 15_hu_line_corridor_unoccluded.png")

            # Test E: Callout modal open mutual exclusion & anti-slop check
            print("8. Testing Dividing Line Callout Mutual Exclusion...")
            await eval_json(f"""
            (() => {{
                if (window.panelManager) {{
                    window.panelManager.showDividerCallout('qinlingLine', null, true);
                }}
                const canvas = document.querySelector('canvas');
                canvas.dispatchEvent(new PointerEvent('pointermove', {{
                    clientX: {hb['x']}, clientY: {hb['y']}, bubbles: true
                }}));
                return JSON.stringify({{ ok: true }});
            }})()
            """)
            await asyncio.sleep(0.95)

            callout_val = await eval_json(r"""
            (() => {
                const hoverCard = document.getElementById('hover-card');
                const callout = document.getElementById('geo-divider-callout');
                const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}]/gu;
                const emojis = callout ? ((callout.innerText || '').match(emojiRe) || []) : [];
                const titleFont = callout ? window.getComputedStyle(callout).fontFamily : '';
                return JSON.stringify({
                    calloutVisible: callout && !callout.classList.contains('hidden'),
                    hoverCardVisible: hoverCard.classList.contains('visible'),
                    emojis,
                    titleFont
                });
            })()
            """)
            print(f"   Callout Result: {callout_val}")
            assert callout_val.get("calloutVisible"), "Dividing line callout must be open!"
            assert not callout_val.get("hoverCardVisible"), "Province hover card must be suppressed when callout is open!"
            assert len(callout_val.get("emojis", [])) == 0, f"Callout contains emojis: {callout_val.get('emojis')}"
            assert "simsun" not in callout_val.get("titleFont", "").lower(), f"SimSun fallback in callout: {callout_val.get('titleFont')}"
            print("   PASS: Province hover completely muted while dividing line callout is open.")

            screen_data3 = await send_cmd("Page.captureScreenshot", {"format": "png"})
            with open(os.path.join(SCREENSHOT_DIR, "16_dividing_line_callout_no_clash.png"), "wb") as f:
                f.write(base64.b64decode(screen_data3.get("result", {}).get("data", "")))
            print("   Saved screenshot: 16_dividing_line_callout_no_clash.png")

            in_page_errors = await eval_json("JSON.stringify(window.__errors__ || [])")
            all_errors = list(dict.fromkeys(captured_errors + in_page_errors))
            fatal_errors = [
                e for e in all_errors
                if "Automatic fallback to software WebGL" not in e and "favicon.ico" not in e
            ]

            print("=" * 80)
            print(f"Fatal Console Errors Detected: {len(fatal_errors)}")
            if fatal_errors:
                for err in fatal_errors:
                    print("  ERROR:", err)
                return False
            print("0 CONSOLE ERRORS DETECTED! ALL HOVER & ANTI-OCCLUSION CHECKS PASSED.")
            print("=" * 80)
            return True

    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    ok = asyncio.run(run_verification())
    sys.exit(0 if ok else 1)
