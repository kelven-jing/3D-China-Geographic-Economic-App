# -*- coding: utf-8 -*-
"""
test_spatial_3d.py
Verification of 3D spatial data extrusion layer, natural materials, and copperplate boundaries.
"""

import asyncio
import base64
import json
import os
import subprocess
import time
import urllib.request
import websockets

SCREENSHOT_DIR = r"D:\AI_tools\china-geoecon-pulse\public\screenshots"
USER_DATA_DIR = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_spatial"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TARGET_URL = "http://127.0.0.1:8899/index.html"

async def run_spatial_verification():
    print("=" * 65)
    print("🚀 TESTING 3D SPATIAL DATA COLUMNS & COPPERPLATE BOUNDARIES")
    print("=" * 65)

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
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1440,900",
        TARGET_URL
    ]

    proc = subprocess.Popen(cmd)
    time.sleep(2.5)

    captured_errors = []

    try:
        resp = urllib.request.urlopen("http://127.0.0.1:9223/json")
        targets = json.loads(resp.read().decode('utf-8'))
        page_target = next(t for t in targets if t['type'] == 'page')
        ws_url = page_target['webSocketDebuggerUrl']

        async with websockets.connect(ws_url, max_size=25 * 1024 * 1024) as ws:
            msg_id = 1

            async def send_cmd(method, params=None):
                nonlocal msg_id
                cid = msg_id
                msg_id += 1
                payload = {"id": cid, "method": method, "params": params or {}}
                await ws.send(json.dumps(payload))
                while True:
                    raw = await ws.recv()
                    data = json.loads(raw)
                    method_name = data.get("method", "")
                    if method_name == "Runtime.exceptionThrown":
                        details = data.get("params", {}).get("exceptionDetails", {})
                        text = details.get("text", "") + " " + str(details.get("exception", {}).get("description", ""))
                        captured_errors.append(f"[Exception] {text}")
                    elif method_name == "Console.messageAdded":
                        msg_obj = data.get("params", {}).get("message", {})
                        if msg_obj.get("level") == "error":
                            captured_errors.append(f"[Console Error] {msg_obj.get('text')}")
                    if data.get("id") == cid:
                        return data

            await send_cmd("Page.enable")
            await send_cmd("Runtime.enable")
            await send_cmd("Console.enable")

            print("Waiting 4s for WebGL scene initialization...")
            await asyncio.sleep(4.0)

            # Helper screenshot
            async def capture(filename):
                path = os.path.join(SCREENSHOT_DIR, filename)
                res = await send_cmd("Page.captureScreenshot", {"format": "png"})
                b64 = res.get("result", {}).get("data", "")
                if b64:
                    with open(path, "wb") as f:
                        f.write(base64.b64decode(b64))
                    print(f"📸 Saved screenshot: {filename}")

            # 1. Check DataColumnManager status
            state_eval = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const app = window.appInstance;
                    const dc = app && app.scenes && app.scenes.dataColumns;
                    return JSON.stringify({
                        hasDataColumns: !!dc,
                        columnsCount: dc ? dc.columns.size : 0,
                        activeMetric: dc ? dc.activeMetric : null,
                        boundariesCount: app.boundaries.provinceMeshes.size
                    });
                })()
                """
            })
            info = json.loads(state_eval.get("result", {}).get("result", {}).get("value", "{}"))
            print(f"   Data Columns Initialized: {info.get('hasDataColumns')}")
            print(f"   Columns Built: {info.get('columnsCount')} provinces")
            print(f"   Boundaries: {info.get('boundariesCount')} provinces")

            # Screenshot: 1. Copperplate engraving boundaries & Natural relief
            await capture("spatial_01_copperplate_boundaries.png")

            # 2. Trigger 3D Data Columns: Population (Human Terrain)
            print("Triggering 3D Data Columns - Population (Human Terrain)...")
            await send_cmd("Runtime.evaluate", {
                "expression": "window.appInstance.scenes.setDataColumnMetric('population')"
            })
            await asyncio.sleep(1.8) # wait for smooth height transition
            await capture("spatial_02_human_terrain_population.png")

            # 3. Trigger 3D Data Columns: Per Capita GDP
            print("Triggering 3D Data Columns - Per Capita GDP...")
            await send_cmd("Runtime.evaluate", {
                "expression": "window.appInstance.scenes.setDataColumnMetric('gdp')"
            })
            await asyncio.sleep(1.8) # wait for smooth height transition
            await capture("spatial_03_gdp_per_capita_columns.png")

            # 4. Trigger 3D Data Columns: Housing Price-to-Income Ratio
            print("Triggering 3D Data Columns - Housing Ratio...")
            await send_cmd("Runtime.evaluate", {
                "expression": "window.appInstance.scenes.setDataColumnMetric('housing')"
            })
            await asyncio.sleep(1.8)
            await capture("spatial_04_housing_ratio_columns.png")

            # 5. Collapse columns back to terrain
            print("Collapsing 3D Data Columns back to terrain...")
            await send_cmd("Runtime.evaluate", {
                "expression": "window.appInstance.scenes.setDataColumnMetric(null)"
            })
            await asyncio.sleep(1.5)
            await capture("spatial_05_collapsed_natural.png")

            # Check final column heights
            col_heights_eval = await send_cmd("Runtime.evaluate", {
                "expression": """
                (() => {
                    const app = window.appInstance;
                    const dc = app.scenes.dataColumns;
                    const heights = {};
                    for (const [name, col] of dc.columns.entries()) {
                        heights[name] = Math.round(col.currentHeight * 100) / 100;
                    }
                    return JSON.stringify(heights);
                })()
                """
            })
            print("   Collapsed heights check:", col_heights_eval.get("result", {}).get("result", {}).get("value", ""))

            print(f"Captured Console Errors: {len(captured_errors)}")
            for err in captured_errors:
                print("   ⚠️", err)

    finally:
        proc.terminate()
        proc.wait()
        print("Chrome process terminated.")

if __name__ == "__main__":
    asyncio.run(run_spatial_verification())
