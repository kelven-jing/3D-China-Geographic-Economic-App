# -*- coding: utf-8 -*-
"""
test_browser_cdp.py
Comprehensive V7 automated end-to-end headless browser regression verification via Chrome DevTools Protocol (CDP).
Validates against http://127.0.0.1:8899/index.html:
1. Zero console errors, zero uncaught exceptions, zero unhandled promise rejections.
2. DOM Anti-Slop assertions:
   - #detail-panel, #geo-divider-callout, #sources-modal, #hover-card contain 0 emojis.
   - Computed fontFamily on panel headings & body NEVER falls back to SimSun / serif.
   - Nested bordered .content-card depth <= 1; .industry-contrast-grid is single-col (1fr) in 470px panel.
   - With [地区标签], [河流], and [地理分界线] ALL active simultaneously, ZERO AABB screen-space
     bounding-box overlaps exist across ALL visible map labels/badges/tags (including 胡焕庸线 & 第二/第三阶梯界线).
3. Feature assertions:
   - National overview shows hairline 3-KPI strip + map filter bar + 5-quintile borderless table (no 3 hollow guide cards).
   - Metric-to-Map Filter (财政自给率 < 40%) highlights matched provinces on map and renders matched list.
   - Dual-Province Compare (广东 vs 黑龙江) renders 3-col comparison table and sets map primary/compare state.
   - Turpan Basin elevation sampling reports negative ground elevation (< 0) and ocean cells report 0.
   - Exaggeration readout reports 60× baseline equivalent honestly (20× at 1.0, 60× at 3.0).
   - All 34 provinces selectable with 0 panel horizontal overflow.
   - Industry profile tables & POS-01 callout strips verified across 8 key provinces; SVG charts have 0 NaN.
   - Livelihood housing slider & income unit switcher verified.
4. Captures 6 full-window (1440x900) V7 screenshots to both public/screenshots/ and the worker brain directory.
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
BRAIN_DIR = os.environ.get(
    "CRITIC_BRAIN_DIR",
    r"C:\Users\xxq\.gemini\antigravity\brain\f23de3df-5532-4dfc-ae59-ce30be3e8f09",
)
USER_DATA_DIR = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_cdp"
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TARGET_URL = "http://127.0.0.1:8899/index.html"

EIGHT_KEY_PROVINCES = ["广东", "四川", "黑龙江", "贵州", "河南", "陕西", "新疆", "上海"]


def wait_for_cdp_ws(port=9222, timeout=12.0):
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


async def run_cdp_verification():
    print("=" * 84)
    print("STARTING V7 E2E HEADLESS BROWSER REGRESSION VERIFICATION (CDP)")
    print("=" * 84)

    os.makedirs(SCREENSHOT_DIR, exist_ok=True)
    os.makedirs(BRAIN_DIR, exist_ok=True)
    os.makedirs(USER_DATA_DIR, exist_ok=True)

    cmd = [
        CHROME_PATH,
        "--remote-debugging-port=9222",
        f"--user-data-dir={USER_DATA_DIR}",
        "--headless=new",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-cache",
        "--disable-application-cache",
        "--disk-cache-size=1",
        "--media-cache-size=1",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1440,900",
        TARGET_URL,
    ]

    print("1. Launching Headless Chrome (1440x900) on CDP port 9222...")
    proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    captured_console_errors = []
    checks = {}

    def record(name, passed, detail=""):
        checks[name] = {"passed": bool(passed), "detail": detail}
        status = "PASS" if passed else "FAIL"
        suffix = f" -- {detail}" if detail else ""
        print(f"   [{status}] {name}{suffix}")

    try:
        ws_url = wait_for_cdp_ws(9222, timeout=15.0)
        print(f"2. Connected to Chrome CDP WebSocket: {ws_url}")

        async with websockets.connect(ws_url, max_size=40 * 1024 * 1024) as ws:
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
                        desc = details.get("exception", {}).get("description", "")
                        text = f"{details.get('text', '')} {desc}".strip()
                        captured_console_errors.append(f"[Exception] {text}")
                    elif method_name == "Console.messageAdded":
                        msg_obj = data.get("params", {}).get("message", {})
                        if msg_obj.get("level") == "error":
                            captured_console_errors.append(f"[Console.error] {msg_obj.get('text')}")
                    elif method_name == "Runtime.consoleAPICalled":
                        params_obj = data.get("params", {})
                        if params_obj.get("type") in ("error", "assert"):
                            args = params_obj.get("args", [])
                            txt = " ".join(str(a.get("value", a.get("description", ""))) for a in args)
                            captured_console_errors.append(f"[Console.{params_obj.get('type')}] {txt}")

                    if data.get("id") == cid:
                        return data

            async def eval_json(expr):
                res = await send_cmd("Runtime.evaluate", {"expression": expr, "awaitPromise": True})
                val = res.get("result", {}).get("result", {}).get("value")
                if val is None:
                    exc = res.get("result", {}).get("exceptionDetails")
                    raise RuntimeError(f"Runtime.evaluate returned None: {exc}")
                return json.loads(val) if isinstance(val, str) else val

            async def capture_screen(filename, desc):
                res = await send_cmd("Page.captureScreenshot", {"format": "png"})
                b64 = res.get("result", {}).get("data", "")
                if not b64:
                    raise RuntimeError(f"Empty screenshot data for {filename}")
                raw_bytes = base64.b64decode(b64)
                p1 = os.path.join(SCREENSHOT_DIR, filename)
                p2 = os.path.join(BRAIN_DIR, filename)
                with open(p1, "wb") as f:
                    f.write(raw_bytes)
                with open(p2, "wb") as f:
                    f.write(raw_bytes)
                print(f"   [Screenshot] {filename} ({len(raw_bytes)} bytes) -> public/screenshots & brain ({desc})")

            async def wait_frames(count=4):
                await eval_json(f"""
                new Promise(resolve => {{
                    let n = 0;
                    function step() {{
                        n++;
                        if (n >= {count}) resolve(JSON.stringify({{ frames: n }}));
                        else requestAnimationFrame(step);
                    }}
                    requestAnimationFrame(step);
                }})
                """)

            await send_cmd("Runtime.enable")
            await send_cmd("Page.enable")
            await send_cmd("Console.enable")
            await send_cmd("Network.enable")
            await send_cmd("Network.setCacheDisabled", {"cacheDisabled": True})
            await send_cmd(
                "Emulation.setDeviceMetricsOverride",
                {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False},
            )
            await send_cmd("Runtime.evaluate", {"expression": "try { localStorage.removeItem('china_geoecon_lang'); } catch(e) {}"})
            await send_cmd("Page.reload", {"ignoreCache": True})

            print("3. Waiting for WebGL, terrain, boundaries, and loading overlay fade-out...")
            ready_ok = False
            for _ in range(40):
                st = await eval_json("""
                (() => {
                    const app = window.appInstance;
                    const overlay = document.getElementById('loading-overlay');
                    const count = app?.boundaries?.provinceMeshes?.size || 0;
                    const hasCanvas = !!document.querySelector('#canvas-container canvas');
                    return JSON.stringify({
                        ready: hasCanvas && count >= 34 && !!app?.terrain?.terrainMesh && !overlay,
                        count,
                        hasCanvas,
                        hasOverlay: !!overlay,
                        vw: window.innerWidth,
                        vh: window.innerHeight
                    });
                })()
                """)
                if st.get("ready"):
                    ready_ok = True
                    break
                await asyncio.sleep(0.3)

            if not ready_ok:
                await asyncio.sleep(1.0)
                st = await eval_json("""
                (() => {
                    const app = window.appInstance;
                    return JSON.stringify({
                        ready: !!document.querySelector('#canvas-container canvas') && (app?.boundaries?.provinceMeshes?.size || 0) >= 34,
                        count: app?.boundaries?.provinceMeshes?.size || 0,
                        hasCanvas: !!document.querySelector('#canvas-container canvas'),
                        vw: window.innerWidth,
                        vh: window.innerHeight
                    });
                })()
                """)
            await wait_frames(6)

            record("viewport_1440x900", st.get("vw") == 1440 and st.get("vh") == 900, f"{st.get('vw')}x{st.get('vh')}")
            record("webgl_and_34_provinces", st.get("ready", False), f"provinces={st.get('count')}")

            # Shared JS anti-slop evaluator string
            anti_slop_js = r"""
            (() => {
                const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}]/gu;
                const checkContainers = ['#detail-panel', '#geo-divider-callout', '#hover-card', '#sources-modal'];
                const emojiHits = [];
                for (const sel of checkContainers) {
                    const el = document.querySelector(sel);
                    if (!el) continue;
                    const txt = el.innerText || el.textContent || '';
                    const m = txt.match(emojiRe);
                    if (m && m.length > 0) {
                        emojiHits.push(`${sel}:${m.slice(0, 5).join('')}`);
                    }
                }

                const fontSelectors = [
                    '#detail-panel',
                    '#detail-panel h1, #detail-panel h2, #detail-panel h3',
                    '#detail-panel .editorial-text, #detail-panel p, #detail-panel td',
                    '#geo-divider-callout, #geo-divider-callout .geo-divider-callout-title'
                ];
                const badFonts = [];
                for (const sel of fontSelectors) {
                    document.querySelectorAll(sel).forEach(el => {
                        const ff = window.getComputedStyle(el).fontFamily || '';
                        const lower = ff.toLowerCase();
                        const tokens = lower.split(',').map(s => s.trim().replace(/^["']|["']$/g, ''));
                        if (tokens.includes('simsun') || tokens.includes('nsimsun') || tokens.includes('stsong') || tokens.includes('songti sc') || tokens.includes('serif')) {
                            badFonts.push(`${sel}=>${ff}`);
                        }
                    });
                }

                // Nested bordered .content-card depth check
                let maxBorderedCardDepth = 0;
                const cards = document.querySelectorAll('#detail-panel .content-card');
                cards.forEach(c => {
                    let depth = 1;
                    let p = c.parentElement;
                    while (p && p.id !== 'detail-panel') {
                        if (p.classList && p.classList.contains('content-card')) depth++;
                        p = p.parentElement;
                    }
                    if (depth > maxBorderedCardDepth) maxBorderedCardDepth = depth;
                });

                const panel = document.getElementById('detail-panel');
                const overflow = panel ? (panel.scrollWidth > panel.clientWidth + 2) : true;
                const docOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;

                return JSON.stringify({
                    emojiHits,
                    badFonts,
                    maxBorderedCardDepth,
                    contentCardCount: cards.length,
                    panelOverflow: overflow,
                    panelScrollW: panel ? panel.scrollWidth : 0,
                    panelClientW: panel ? panel.clientWidth : 0,
                    docOverflow
                });
            })()
            """

            # 4. Verify National Overview + Anti-Slop on launch
            print("4. Verifying National Overview (3-KPI strip, filter bar, 5-quintile table, zero hollow guide cards)...")
            nat = await eval_json(r"""
            (() => {
                const panel = document.getElementById('detail-panel');
                const kpiItems = panel.querySelectorAll('.kpi-strip-3 .kpi-strip-item');
                const filterBar = document.getElementById('map-filter-bar');
                const filterBtns = filterBar ? filterBar.querySelectorAll('.map-filter-btn') : [];
                const tables = Array.from(panel.querySelectorAll('table.editorial-table'));
                const quintileTable = tables.find(t => t.innerText.includes('五等份') || t.innerText.includes('低收入') || t.querySelectorAll('tbody tr:not(.highlight-row)').length === 5);
                const quintileRows = quintileTable ? quintileTable.querySelectorAll('tbody tr:not(.highlight-row)').length : 0;
                const summaryRows = quintileTable ? quintileTable.querySelectorAll('tbody tr.highlight-row').length : 0;
                let hasVerticalBorder = false;
                if (quintileTable) {
                    const cell = quintileTable.querySelector('tbody td');
                    if (cell) {
                        const cs = window.getComputedStyle(cell);
                        if (parseFloat(cs.borderLeftWidth) > 0.1 || parseFloat(cs.borderRightWidth) > 0.1) {
                            hasVerticalBorder = true;
                        }
                    }
                }
                const text = panel.innerText || '';
                const hasHollowGuideCards = text.includes('视角一') || text.includes('视角二') || text.includes('视角三');
                const exagTag = document.getElementById('status-exag-tag')?.textContent || '';
                const bgHex = window.appInstance?.scene?.background?.getHexString?.() || '';
                const tbBtns = Array.from(document.querySelectorAll('.map-tools button')).map(b => b.id);
                const riverIdx = tbBtns.indexOf('btn-toggle-rivers');
                const divIdx = tbBtns.indexOf('btn-toggle-dividers');
                const dioIdx = tbBtns.indexOf('btn-toggle-dioramas');
                const contrastBtn = document.getElementById('btn-toggle-contrast');
                const contrastHidden = contrastBtn ? window.getComputedStyle(contrastBtn).display === 'none' : true;
                const srcBtn = panel.querySelector('.source-ref-btn');
                const srcBtnBorderless = srcBtn ? parseFloat(window.getComputedStyle(srcBtn).borderTopWidth) === 0 : false;
                return JSON.stringify({
                    kpiCount: kpiItems.length,
                    kpiText: Array.from(kpiItems).map(el => el.innerText.replace(/\s+/g, ' ').trim()),
                    hasFilterBar: !!filterBar,
                    filterBtnCount: filterBtns.length,
                    quintileRows,
                    summaryRows,
                    hasVerticalBorder,
                    hasHollowGuideCards,
                    exagTag,
                    bgHex,
                    toolbarOrderOk: riverIdx !== -1 && divIdx !== -1 && dioIdx !== -1 && riverIdx < divIdx && divIdx < dioIdx,
                    contrastHidden,
                    srcBtnBorderless
                });
            })()
            """)
            slop_nat = await eval_json(anti_slop_js)
            record("national_3kpi_strip", nat.get("kpiCount") == 3, str(nat.get("kpiText")))
            record("national_filter_bar", nat.get("hasFilterBar") and nat.get("filterBtnCount") >= 4, f"btns={nat.get('filterBtnCount')}")
            record("national_5quintile_borderless_table", nat.get("quintileRows") == 5 and nat.get("summaryRows") == 1 and not nat.get("hasVerticalBorder"), f"quintiles={nat.get('quintileRows')}, summary={nat.get('summaryRows')}, vBorder={nat.get('hasVerticalBorder')}")
            record("no_3_hollow_guide_cards", not nat.get("hasHollowGuideCards"))
            record("toolbar_order_dividers_between_rivers_and_dioramas", nat.get("toolbarOrderOk", False))
            record("editorial_css_specificity_guards", nat.get("contrastHidden") and nat.get("srcBtnBorderless"), f"contrastHidden={nat.get('contrastHidden')}, srcBorderless={nat.get('srcBtnBorderless')}")
            record("canvas_bg_dce8eb", nat.get("bgHex") == "dce8eb", f"bg=#{nat.get('bgHex')}")
            record("anti_slop_national_emojis", len(slop_nat.get("emojiHits", [])) == 0, str(slop_nat.get("emojiHits")))
            record("anti_slop_national_no_simsun", len(slop_nat.get("badFonts", [])) == 0, str(slop_nat.get("badFonts")))
            record("anti_slop_national_card_depth", slop_nat.get("maxBorderedCardDepth", 99) <= 1, f"depth={slop_nat.get('maxBorderedCardDepth')}, cards={slop_nat.get('contentCardCount')}")
            record("anti_slop_national_no_overflow", not slop_nat.get("panelOverflow") and not slop_nat.get("docOverflow"), f"{slop_nat.get('panelScrollW')}/{slop_nat.get('panelClientW')}")

            await capture_screen("01_national_overview_mineral_editorial.png", "National Overview Mineral Editorial")

            # 5. Dividers + Rivers + Labels active simultaneously -> ZERO AABB overlaps
            print("5. Activating [地区标签], [河流], and [地理分界线] together & checking ZERO AABB overlap...")
            await eval_json("""
            (() => {
                const ensureOn = (id) => {
                    const btn = document.getElementById(id);
                    if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
                };
                ensureOn('btn-toggle-labels');
                ensureOn('btn-toggle-rivers');
                ensureOn('btn-toggle-dividers');
                return JSON.stringify({ ok: true });
            })()
            """)
            await asyncio.sleep(0.5)
            await wait_frames(6)

            overlap_res = await eval_json(r"""
            (() => {
                const selectors = ['.diorama-marker', '.river-label', '.divider-badge', '.divider-line-tag', '.map-label'];
                const elements = Array.from(document.querySelectorAll(selectors.join(',')));
                const visible = [];
                for (const el of elements) {
                    const st = window.getComputedStyle(el);
                    if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) continue;
                    const r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) continue;
                    visible.push({
                        cls: el.className,
                        text: el.textContent.replace(/\s+/g, ' ').trim(),
                        left: r.left,
                        right: r.right,
                        top: r.top,
                        bottom: r.bottom,
                        width: r.width,
                        height: r.height
                    });
                }

                const overlaps = [];
                for (let i = 0; i < visible.length; i++) {
                    for (let j = i + 1; j < visible.length; j++) {
                        const a = visible[i];
                        const b = visible[j];
                        const hit = !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
                        if (hit) {
                            overlaps.push(`${a.text} [${a.cls}] <-> ${b.text} [${b.cls}]`);
                        }
                    }
                }

                const hasHuTag = visible.some(v => v.text.includes('胡焕庸线'));
                const hasStep2Tag = visible.some(v => v.text.includes('第二/第三阶梯') || v.text.includes('阶梯'));
                const riverCount = visible.filter(v => v.cls.includes('river-label')).length;
                const markerCount = visible.filter(v => v.cls.includes('diorama-marker')).length;
                const dividerCount = visible.filter(v => v.cls.includes('divider-')).length;
                const app = window.appInstance;
                return JSON.stringify({
                    totalVisible: visible.length,
                    riverCount,
                    markerCount,
                    dividerCount,
                    hasHuTag,
                    hasStep2Tag,
                    overlapCount: overlaps.length,
                    overlaps,
                    dividersVisible: !!app?.terrain?.dividersVisible,
                    hasHuLine3D: !!app?.terrain?.huLine,
                    hasQinling3D: !!app?.terrain?.qinlingLine,
                    staircaseCount: app?.terrain?.staircaseLines?.length || 0
                });
            })()
            """)
            record(
                "all_toggles_zero_aabb_overlap",
                overlap_res.get("overlapCount", 1) == 0
                and overlap_res.get("hasHuTag", False)
                and overlap_res.get("hasStep2Tag", False)
                and overlap_res.get("riverCount", 0) >= 3
                and overlap_res.get("markerCount", 0) >= 5,
                f"visible={overlap_res.get('totalVisible')}, rivers={overlap_res.get('riverCount')}, markers={overlap_res.get('markerCount')}, dividers={overlap_res.get('dividerCount')}, huTag={overlap_res.get('hasHuTag')}, step2Tag={overlap_res.get('hasStep2Tag')}, overlaps={overlap_res.get('overlaps')}",
            )
            record(
                "3d_dividers_present",
                overlap_res.get("dividersVisible") and overlap_res.get("hasHuLine3D") and overlap_res.get("hasQinling3D") and overlap_res.get("staircaseCount", 0) >= 2,
                f"staircases={overlap_res.get('staircaseCount')}",
            )

            await capture_screen("02_dividers_rivers_zero_overlap.png", "All Map Labels, Rivers, and Dividers Zero Overlap")

            # Turn off dividers before Map Filter screenshot so fiscal highlight is crystal clear
            await eval_json("""
            (() => {
                const btn = document.getElementById('btn-toggle-dividers');
                if (btn && btn.getAttribute('aria-pressed') === 'true') btn.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            await wait_frames(3)

            # 6. Metric-to-Map Filter (财政自给率 < 40%)
            print("6. Verifying Metric-to-Map Filter (财政自给率 < 40%)...")
            filter_res = await eval_json("""
            (() => {
                const btn = document.querySelector('#map-filter-bar [data-filter="fiscal_low"]');
                if (!btn) return JSON.stringify({ ok: false, error: 'no fiscal_low btn' });
                btn.click();
                const app = window.appInstance;
                const matched = app?.activeFilter?.matched || [];
                const resultsPanel = document.getElementById('map-filter-results');
                const summary = document.getElementById('map-filter-summary')?.textContent || '';
                const matchBtns = Array.from(document.querySelectorAll('#map-filter-matches .filter-match-btn')).map(b => b.dataset.province);

                let allBelow40 = matched.length > 0;
                for (const name of matched) {
                    const p = app.getProvinceData(name);
                    if (!p || !(p.economy.fiscalAutonomy < 40)) {
                        allBelow40 = false;
                    }
                }
                const states = Array.from(app?.terrain?.regionStates || []);
                const highlightedStates = states.filter(s => s === 2).length;
                const dimmedStates = states.filter(s => s === -1).length;

                return JSON.stringify({
                    ok: true,
                    active: btn.classList.contains('active'),
                    filterKey: app?.activeFilter?.key || null,
                    matched,
                    allBelow40,
                    resultsVisible: resultsPanel ? !resultsPanel.hidden : false,
                    summary,
                    matchBtnsCount: matchBtns.length,
                    highlightedStates,
                    dimmedStates
                });
            })()
            """)
            await wait_frames(4)
            record(
                "map_filter_fiscal_low",
                filter_res.get("ok")
                and filter_res.get("active")
                and filter_res.get("filterKey") == "fiscal_low"
                and filter_res.get("allBelow40")
                and filter_res.get("resultsVisible")
                and filter_res.get("matchBtnsCount") == len(filter_res.get("matched", []))
                and filter_res.get("highlightedStates", 0) >= 1
                and filter_res.get("dimmedStates", 0) >= 1,
                f"matched={len(filter_res.get('matched', []))} {filter_res.get('matched')}, gpu2={filter_res.get('highlightedStates')}, gpu-1={filter_res.get('dimmedStates')}",
            )

            await capture_screen("03_map_filter_fiscal_low.png", "Metric-to-Map Filter Fiscal Autonomy < 40%")

            # Reset filter cleanly
            filter_reset = await eval_json("""
            (() => {
                const resetBtn = document.querySelector('#map-filter-bar [data-filter="reset"]');
                if (resetBtn) resetBtn.click();
                const app = window.appInstance;
                const resultsPanel = document.getElementById('map-filter-results');
                return JSON.stringify({
                    activeFilter: app?.activeFilter,
                    resultsHidden: resultsPanel ? resultsPanel.hidden : false
                });
            })()
            """)
            record("map_filter_reset", filter_reset.get("activeFilter") is None and filter_reset.get("resultsHidden"))

            # 7. Turpan Basin Negative Elevation & Exaggeration Readout (60x baseline)
            print("7. Verifying Turpan Basin negative elevation (< 0) and honest 60x exaggeration readout...")
            geo_truth = await eval_json("""
            (() => {
                const app = window.appInstance;
                const t = app.terrain;
                const sampleAt = (lon, lat) => {
                    const u = (lon - t.bounds[0]) / (t.bounds[2] - t.bounds[0]);
                    const v = (t.bounds[3] - lat) / (t.bounds[3] - t.bounds[1]);
                    return { elev: t.sampleElevation(u, v), isLand: t.isLandAt(u, v) };
                };

                // Turpan Ayding Lake area (~89.2E, 42.7N) and neighborhood min
                const turpanDirect = sampleAt(89.2, 42.7);
                let minTurpan = turpanDirect.elev;
                let minCoord = [89.2, 42.7];
                for (let lon = 88.8; lon <= 89.7; lon += 0.1) {
                    for (let lat = 42.5; lat <= 43.0; lat += 0.1) {
                        const s = sampleAt(lon, lat);
                        if (s.isLand && s.elev < minTurpan) {
                            minTurpan = s.elev;
                            minCoord = [Number(lon.toFixed(2)), Number(lat.toFixed(2))];
                        }
                    }
                }
                const oceanSample = sampleAt(125.0, 25.0);

                const defaultTag = document.getElementById('status-exag-tag')?.textContent || '';
                const slider = document.getElementById('relief-strength');
                const labelText = slider?.parentElement?.textContent || '';

                let tagAt1 = '';
                let tagRestored = '';
                if (slider) {
                    slider.value = '1.0';
                    slider.dispatchEvent(new Event('input', { bubbles: true }));
                    tagAt1 = document.getElementById('status-exag-tag')?.textContent || '';
                    slider.value = '3.0';
                    slider.dispatchEvent(new Event('input', { bubbles: true }));
                    tagRestored = document.getElementById('status-exag-tag')?.textContent || '';
                }

                return JSON.stringify({
                    turpanDirect,
                    minTurpan,
                    minCoord,
                    oceanSample,
                    defaultTag,
                    labelText,
                    tagAt1,
                    tagRestored
                });
            })()
            """)
            record(
                "turpan_negative_elevation",
                geo_truth.get("turpanDirect", {}).get("isLand")
                and geo_truth.get("turpanDirect", {}).get("elev", 0) < 0
                and geo_truth.get("oceanSample", {}).get("elev") == 0
                and not geo_truth.get("oceanSample", {}).get("isLand"),
                f"direct(89.2E,42.7N)={geo_truth.get('turpanDirect')}, min={geo_truth.get('minTurpan')}m@{geo_truth.get('minCoord')}, ocean={geo_truth.get('oceanSample')}",
            )
            record(
                "honest_60x_exaggeration_readout",
                "60×" in geo_truth.get("defaultTag", "")
                and "20×" in geo_truth.get("tagAt1", "")
                and "60×" in geo_truth.get("tagRestored", "")
                and "20×" in geo_truth.get("labelText", ""),
                f"default='{geo_truth.get('defaultTag')}', at1.0='{geo_truth.get('tagAt1')}'",
            )

            # 8. Industry Profile + 1-col Grid + Charts SVG NaN Check across 8 Key Provinces
            print("8. Verifying Industry Profile tables, POS-01 callouts, 1fr grid, and SVG charts across 8 key provinces...")
            all_8_ok = True
            eight_details = []
            for prov in EIGHT_KEY_PROVINCES:
                await eval_json(f"""
                (() => {{
                    window.appInstance.selectProvince('{prov}');
                    const econBtn = document.querySelector('.panel-tab-btn[data-tab="tab-economy"]');
                    if (econBtn) econBtn.click();
                    return JSON.stringify({{ ok: true }});
                }})()
                """)
                await asyncio.sleep(0.35)
                p_res = await eval_json(r"""
                (() => {
                    const panel = document.getElementById('detail-panel');
                    const content = document.getElementById('panel-tab-content');
                    const sec = content.querySelector('.industry-perspective-card');
                    const pillarsTable = sec ? sec.querySelector('table.editorial-table') : null;
                    const pillarRows = pillarsTable ? pillarsTable.querySelectorAll('tbody tr').length : 0;
                    const headerBg = pillarsTable?.querySelector('thead tr') ? window.getComputedStyle(pillarsTable.querySelector('thead th')).backgroundColor : '';
                    const strengthItems = sec ? sec.querySelectorAll('.strength-item').length : 0;
                    const contraStrip = sec ? sec.querySelector('.contradiction-callout-strip') : null;
                    const contraItems = contraStrip ? contraStrip.querySelectorAll('.contradiction-item').length : 0;
                    const contraLeftBorder = contraStrip ? window.getComputedStyle(contraStrip).borderLeftWidth : '0px';
                    const grid = sec ? sec.querySelector('.industry-contrast-grid') : null;
                    const gridCols = grid ? window.getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length : 0;
                    const overflow = panel.scrollWidth > panel.clientWidth + 2;

                    // SVG NaN check across charts
                    const svgs = Array.from(content.querySelectorAll('svg'));
                    let svgNanPaths = 0;
                    let svgPathCount = 0;
                    svgs.forEach(svg => {
                        svg.querySelectorAll('path').forEach(p => {
                            svgPathCount++;
                            const d = p.getAttribute('d') || '';
                            if (d.includes('NaN') || d.includes('undefined')) svgNanPaths++;
                        });
                    });

                    return JSON.stringify({
                        hasSec: !!sec,
                        pillarRows,
                        headerBg,
                        strengthItems,
                        contraItems,
                        contraLeftBorder,
                        gridCols,
                        overflow,
                        svgPathCount,
                        svgNanPaths
                    });
                })()
                """)
                slop_p = await eval_json(anti_slop_js)
                prov_pass = (
                    p_res.get("hasSec")
                    and p_res.get("pillarRows", 0) >= 2
                    and p_res.get("strengthItems", 0) >= 2
                    and p_res.get("contraItems", 0) >= 1
                    and p_res.get("contraLeftBorder") == "3px"
                    and p_res.get("gridCols") == 1
                    and not p_res.get("overflow")
                    and p_res.get("svgNanPaths", 1) == 0
                    and len(slop_p.get("emojiHits", [])) == 0
                    and len(slop_p.get("badFonts", [])) == 0
                )
                if not prov_pass:
                    all_8_ok = False
                eight_details.append(f"{prov}:rows={p_res.get('pillarRows')}/cols={p_res.get('gridCols')}/nan={p_res.get('svgNanPaths')}")
            record("eight_provinces_industry_editorial_and_charts", all_8_ok, "; ".join(eight_details))

            # Select 广东 Economy tab, wait for fly-to settle, frame industry profile for screenshot #4
            print("9. Capturing Guangdong Economy & Industry Editorial Screenshot...")
            await eval_json("""
            (() => {
                window.appInstance.selectProvince('广东');
                const econBtn = document.querySelector('.panel-tab-btn[data-tab="tab-economy"]');
                if (econBtn) econBtn.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            await asyncio.sleep(1.3)
            await eval_json("""
            (() => {
                const sec = document.querySelector('#panel-tab-content .industry-perspective-card');
                if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
                return JSON.stringify({ ok: true });
            })()
            """)
            await wait_frames(4)
            tab_ui_guard = await eval_json("""
            (() => {
                const tabBtn = document.querySelector('.panel-tab-btn.active');
                const closeSvg = document.querySelector('#close-panel-btn svg');
                const tabBorderTop = tabBtn ? parseFloat(window.getComputedStyle(tabBtn).borderTopWidth) : 99;
                const svgRect = closeSvg ? closeSvg.getBoundingClientRect() : { width: 0, height: 0 };
                return JSON.stringify({ tabBorderTop, svgW: svgRect.width, svgH: svgRect.height });
            })()
            """)
            record(
                "underline_tabs_and_close_icon_intact",
                tab_ui_guard.get("tabBorderTop", 99) == 0 and tab_ui_guard.get("svgW", 0) >= 10,
                f"tabBorderTop={tab_ui_guard.get('tabBorderTop')}, closeSvg={tab_ui_guard.get('svgW')}x{tab_ui_guard.get('svgH')}",
            )
            await capture_screen("04_guangdong_economy_industry_editorial.png", "Guangdong Economy Industry Editorial")

            # 10. Dual-Province Compare (广东 vs 黑龙江)
            print("10. Verifying Dual-Province Compare (广东 vs 黑龙江)...")
            cmp_res = await eval_json("""
            (() => {
                const sel = document.getElementById('compare-province-select');
                if (!sel) return JSON.stringify({ ok: false, error: 'no compare select' });
                sel.value = '黑龙江';
                sel.dispatchEvent(new Event('change', { bubbles: true }));
                const app = window.appInstance;
                const exitBtn = document.getElementById('btn-exit-compare');
                const tabsNav = document.querySelector('.panel-tabs');
                const title = document.getElementById('panel-province-name')?.textContent || '';
                const cmpTable = document.querySelector('#panel-tab-content table.editorial-table');
                const thTexts = cmpTable ? Array.from(cmpTable.querySelectorAll('thead th')).map(th => th.textContent.trim()) : [];
                const trCount = cmpTable ? cmpTable.querySelectorAll('tbody tr').length : 0;
                const states = Array.from(app?.terrain?.regionStates || []);
                const panel = document.getElementById('detail-panel');
                if (panel) panel.scrollTop = 0;

                return JSON.stringify({
                    ok: true,
                    activeProvince: app?.activeProvince,
                    compareProvince: app?.compareProvince,
                    exitBtnVisible: exitBtn ? !exitBtn.hidden : false,
                    tabsHidden: tabsNav ? tabsNav.hidden : false,
                    title,
                    thTexts,
                    trCount,
                    hasPrimaryState1: states.includes(1),
                    hasCompareState2: states.includes(2),
                    boundaryPrimary: app?.boundaries?.selectedProvince,
                    boundaryCompare: app?.boundaries?.compareProvince
                });
            })()
            """)
            await asyncio.sleep(0.8)
            await wait_frames(4)
            slop_cmp = await eval_json(anti_slop_js)
            record(
                "dual_compare_gd_vs_hlj",
                cmp_res.get("ok")
                and cmp_res.get("activeProvince") == "广东"
                and cmp_res.get("compareProvince") == "黑龙江"
                and cmp_res.get("exitBtnVisible")
                and cmp_res.get("tabsHidden")
                and len(cmp_res.get("thTexts", [])) == 3
                and cmp_res.get("trCount", 0) >= 8
                and cmp_res.get("hasPrimaryState1")
                and cmp_res.get("hasCompareState2")
                and cmp_res.get("boundaryPrimary") == "广东"
                and cmp_res.get("boundaryCompare") == "黑龙江"
                and len(slop_cmp.get("emojiHits", [])) == 0
                and len(slop_cmp.get("badFonts", [])) == 0
                and not slop_cmp.get("panelOverflow"),
                f"title='{cmp_res.get('title')}', cols={cmp_res.get('thTexts')}, rows={cmp_res.get('trCount')}",
            )
            await capture_screen("05_dual_compare_gd_vs_hlj.png", "Dual Province Compare Guangdong vs Heilongjiang")

            # Exit compare cleanly
            exit_cmp = await eval_json("""
            (() => {
                const btn = document.getElementById('btn-exit-compare');
                if (btn) btn.click();
                const app = window.appInstance;
                const tabsNav = document.querySelector('.panel-tabs');
                return JSON.stringify({
                    compareProvince: app?.compareProvince,
                    tabsVisible: tabsNav ? !tabsNav.hidden : false
                });
            })()
            """)
            record("dual_compare_exit", exit_cmp.get("compareProvince") is None and exit_cmp.get("tabsVisible"))

            # 11. Guangdong Livelihood Scale + Slider & Income Switcher
            print("11. Verifying Guangdong Livelihood Tab, Housing Slider, and Income Unit Switcher...")
            await eval_json("""
            (() => {
                const btn = document.querySelector('.panel-tab-btn[data-tab="tab-livelihood"]');
                if (btn) btn.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            await asyncio.sleep(0.6)
            liv_res = await eval_json("""
            (() => {
                const panel = document.getElementById('detail-panel');
                const slider = document.getElementById('housing-area-input');
                const totalBefore = document.querySelector('#detail-panel .housing-calc-price')?.textContent || '';
                let sliderChanged = false;
                let totalAfter = '';
                if (slider) {
                    slider.value = '100';
                    slider.dispatchEvent(new Event('input', { bubbles: true }));
                    totalAfter = document.querySelector('#detail-panel .housing-calc-price')?.textContent || '';
                    sliderChanged = (totalBefore !== totalAfter) && slider.value === '100';
                    // Reset to clean 70m2 baseline for screenshot
                    slider.value = '70';
                    slider.dispatchEvent(new Event('input', { bubbles: true }));
                }
                const unitBtns = Array.from(document.querySelectorAll('#detail-panel .unit-switch-btn'));
                const unitLabels = unitBtns.map(b => b.dataset.unit);
                const valEl = document.querySelector('#detail-panel .comparison-headline-val');
                const beforeUnitText = valEl ? valEl.textContent : '';
                const dayBtn = unitBtns.find(b => b.dataset.unit === '日');
                if (dayBtn) dayBtn.click();
                const dayUnitText = valEl ? valEl.textContent : '';
                const monthBtn = unitBtns.find(b => b.dataset.unit === '月');
                if (monthBtn) monthBtn.click();
                if (panel) panel.scrollTop = 0;

                return JSON.stringify({
                    sliderFound: !!slider,
                    sliderChanged,
                    totalBefore,
                    totalAfter,
                    hasYMD: unitLabels.includes('年') && unitLabels.includes('月') && unitLabels.includes('日'),
                    unitSwitched: beforeUnitText !== dayUnitText
                });
            })()
            """)
            slop_liv = await eval_json(anti_slop_js)
            record(
                "guangdong_livelihood_controls",
                liv_res.get("sliderFound")
                and liv_res.get("sliderChanged")
                and liv_res.get("hasYMD")
                and liv_res.get("unitSwitched")
                and len(slop_liv.get("emojiHits", [])) == 0
                and len(slop_liv.get("badFonts", [])) == 0
                and not slop_liv.get("panelOverflow"),
                f"slider={liv_res.get('totalBefore')}->{liv_res.get('totalAfter')}",
            )
            await wait_frames(4)
            await capture_screen("06_guangdong_livelihood_scale.png", "Guangdong Livelihood Scale & Pictograms")

            # 12. Geo Divider Callout & Sources Modal Anti-Slop Check
            print("12. Verifying #geo-divider-callout & #sources-modal (0 emojis, no SimSun, real URLs)...")
            modals_res = await eval_json(r"""
            (() => {
                if (window.panelManager?.showDividerCallout) {
                    window.panelManager.showDividerCallout('huLine', null, true);
                }
                const callout = document.getElementById('geo-divider-callout');
                const calloutOpen = callout ? !callout.classList.contains('hidden') : false;

                const srcBtn = document.getElementById('btn-open-sources');
                if (srcBtn) srcBtn.click();
                const srcModal = document.getElementById('sources-modal');
                const srcText = srcModal ? srcModal.innerText : '';
                const hasHallucinatedUrl = srcText.includes('1958888');

                return JSON.stringify({ calloutOpen, hasHallucinatedUrl, srcLen: srcText.length });
            })()
            """)
            slop_modals = await eval_json(anti_slop_js)
            await eval_json("""
            (() => {
                if (window.panelManager?.hideDividerCallout) window.panelManager.hideDividerCallout(true);
                const closeSrc = document.getElementById('close-sources-modal-btn');
                if (closeSrc) closeSrc.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            record(
                "modals_anti_slop",
                modals_res.get("calloutOpen")
                and not modals_res.get("hasHallucinatedUrl")
                and len(slop_modals.get("emojiHits", [])) == 0
                and len(slop_modals.get("badFonts", [])) == 0,
                f"emojis={slop_modals.get('emojiHits')}, fonts={slop_modals.get('badFonts')}",
            )

            # 13. All 34 Provinces Selectable with 0 Panel Horizontal Overflow
            print("13. Selecting ALL 34 provinces and verifying 0 panel horizontal overflow & 0 anti-slop regressions...")
            all34 = await eval_json(r"""
            (() => {
                const app = window.appInstance;
                const keys = Array.from(app.boundaries.provinceMeshes.keys());
                const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}]/gu;
                const failures = [];
                for (const prov of keys) {
                    app.selectProvince(prov);
                    const panel = document.getElementById('detail-panel');
                    const title = document.getElementById('panel-province-name')?.textContent || '';
                    const content = document.getElementById('panel-tab-content');
                    const overflow = panel.scrollWidth > panel.clientWidth + 2;
                    const emojiMatch = (panel.innerText || '').match(emojiRe);
                    if (!panel.classList.contains('open') || !title.includes(prov) || !content || content.innerText.length < 40 || overflow || (emojiMatch && emojiMatch.length > 0)) {
                        failures.push(`${prov}(open=${panel.classList.contains('open')},overflow=${overflow},emojis=${emojiMatch ? emojiMatch.length : 0})`);
                    }
                }
                app.resetToNationalView();
                return JSON.stringify({ total: keys.length, failures });
            })()
            """)
            record(
                "all_34_provinces_selectable_zero_overflow",
                all34.get("total") == 34 and len(all34.get("failures", [])) == 0,
                f"total={all34.get('total')}, failures={all34.get('failures')}",
            )

            # 14. All 34 Provinces Migration Mode Coverage, Particle Animation & Fujian Screenshot
            print("14. Verifying 34/34 provinces in migration mode (arcs, particles, arrows, motion)...")
            await eval_json("""
            (() => {
                window.appInstance.setLayerMode('migration');
                return JSON.stringify({ ok: true });
            })()
            """)
            await wait_frames(4)

            mig34 = await eval_json("""
            (() => {
                const app = window.appInstance;
                const keys = Array.from(app.boundaries.provinceMeshes.keys());
                const failures = [];
                let minArcs = Infinity;
                let maxArcs = 0;
                for (const prov of keys) {
                    app.selectProvince(prov);
                    const items = app.migration?.flowItems || [];
                    let activeArcs = 0;
                    let activeParticles = 0;
                    let activeArrows = 0;
                    for (const item of items) {
                        if (item.arcLine?.visible && item.arcLine?.material?.opacity > 0.5) activeArcs++;
                        if (item.particleMesh?.visible === true) activeParticles++;
                        if (item.arrowMesh?.visible === true) activeArrows++;
                    }
                    if (activeArcs < minArcs) minArcs = activeArcs;
                    if (activeArcs > maxArcs) maxArcs = activeArcs;
                    if (activeArcs < 1 || activeParticles < 1 || activeArrows < 1) {
                        failures.push(`${prov}(arcs=${activeArcs},particles=${activeParticles},arrows=${activeArrows})`);
                    }
                }
                return JSON.stringify({
                    visible: !!app.migration?.visible && !!app.migration?.flowGroup?.visible,
                    total: keys.length,
                    totalFlows: app.migration?.flowItems?.length || 0,
                    minArcs: minArcs === Infinity ? 0 : minArcs,
                    maxArcs,
                    failures
                });
            })()
            """)

            # Focus Fujian for particle motion check + screenshot
            await eval_json("""
            (() => {
                window.appInstance.selectProvince('福建');
                return JSON.stringify({ ok: true });
            })()
            """)
            await wait_frames(2)
            pos_before = await eval_json("""
            (() => {
                const items = (window.appInstance.migration?.flowItems || []).filter(i => i.particleMesh?.visible === true);
                return JSON.stringify(items.map(i => ({
                    from: i.flow.from,
                    to: i.flow.to,
                    x: i.particleMesh.position.x,
                    y: i.particleMesh.position.y,
                    z: i.particleMesh.position.z
                })));
            })()
            """)
            await wait_frames(8)
            pos_after = await eval_json("""
            (() => {
                const items = (window.appInstance.migration?.flowItems || []).filter(i => i.particleMesh?.visible === true);
                return JSON.stringify(items.map(i => ({
                    from: i.flow.from,
                    to: i.flow.to,
                    x: i.particleMesh.position.x,
                    y: i.particleMesh.position.y,
                    z: i.particleMesh.position.z
                })));
            })()
            """)

            moved_count = 0
            for b, a in zip(pos_before, pos_after):
                dist = ((a["x"] - b["x"]) ** 2 + (a["y"] - b["y"]) ** 2 + (a["z"] - b["z"]) ** 2) ** 0.5
                if dist > 1e-4:
                    moved_count += 1

            record(
                "migration_34_provinces_and_motion",
                mig34.get("visible")
                and mig34.get("total") == 34
                and len(mig34.get("failures", [])) == 0
                and len(pos_before) >= 1
                and moved_count == len(pos_before),
                f"34/34={mig34.get('total')}, flows={mig34.get('totalFlows')}, minArcs={mig34.get('minArcs')}, maxArcs={mig34.get('maxArcs')}, moved={moved_count}/{len(pos_before)}, failures={mig34.get('failures')}",
            )

            await asyncio.sleep(0.6)
            await wait_frames(4)
            await capture_screen("07_migration_fujian_flows.png", "Fujian Migration Flows 3D Arcs & Particles")

            # 14b. Bilingual ZH/EN Switch Verification (National + Guangdong Economy + Livelihood)
            print("14b. Verifying ZH <-> EN bilingual toggle & typography...")
            await eval_json("""
            (() => {
                window.appInstance.resetToNationalView();
                window.appInstance.setLayerMode('elevation');
                const btn = document.getElementById('btn-lang-toggle');
                if (btn) btn.click();
                return JSON.stringify({ lang: document.documentElement.lang });
            })()
            """)
            await asyncio.sleep(0.4)
            await wait_frames(6)

            en_nat = await eval_json(r"""
            (() => {
                const headline = document.getElementById('title')?.textContent?.trim() || '';
                const resetBtn = document.getElementById('btn-reset-view')?.textContent?.trim() || '';
                const langBtn = document.getElementById('btn-lang-toggle')?.textContent?.trim() || '';
                const riversBtn = document.getElementById('btn-toggle-rivers')?.textContent?.trim() || '';
                const toolbar = document.querySelector('.map-tools');
                const toolbarH = toolbar ? toolbar.getBoundingClientRect().height : 999;
                const statusProv = document.getElementById('status-province')?.textContent?.trim() || '';
                const panel = document.getElementById('detail-panel');
                const panelOverflow = panel ? (panel.scrollWidth > panel.clientWidth + 2) : true;
                return JSON.stringify({
                    lang: document.documentElement.lang,
                    headline,
                    resetBtn,
                    langBtn,
                    riversBtn,
                    toolbarH,
                    statusProv,
                    panelOverflow
                });
            })()
            """)
            en_nat_slop = await eval_json(anti_slop_js)
            record(
                "bilingual_en_national_overview",
                en_nat.get("lang") == "en"
                and "How People Live" in en_nat.get("headline", "")
                and en_nat.get("langBtn") == "中文"
                and en_nat.get("riversBtn") == "Rivers"
                and not en_nat.get("panelOverflow")
                and len(en_nat_slop.get("emojiHits", [])) == 0
                and len(en_nat_slop.get("badFonts", [])) == 0,
                f"lang={en_nat.get('lang')}, headline={en_nat.get('headline')}, toolbarH={en_nat.get('toolbarH')}, overflow={en_nat.get('panelOverflow')}",
            )
            await capture_screen("08_english_national_overview.png", "English UI National Overview")

            await eval_json("""
            (() => {
                window.appInstance.selectProvince('广东');
                const econBtn = document.querySelector('.panel-tab-btn[data-tab="tab-economy"]');
                if (econBtn) econBtn.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            await asyncio.sleep(0.5)
            await wait_frames(6)

            en_gd = await eval_json(r"""
            (() => {
                const title = document.getElementById('panel-province-name')?.textContent?.trim() || '';
                const panel = document.getElementById('detail-panel');
                const text = panel ? panel.innerText : '';
                const panelOverflow = panel ? (panel.scrollWidth > panel.clientWidth + 2) : true;
                const nanCount = (document.querySelectorAll('#chart-gdp svg [x*="NaN"], #chart-gdp svg [y*="NaN"]').length);
                return JSON.stringify({
                    title,
                    hasMacroEn: text.includes('Macro Scale'),
                    hasGdpChart: !!document.querySelector('#chart-gdp svg'),
                    panelOverflow,
                    nanCount
                });
            })()
            """)
            en_gd_slop = await eval_json(anti_slop_js)
            await capture_screen("09_english_guangdong_economy.png", "English UI Guangdong Economy & Charts")

            await eval_json("""
            (() => {
                const livBtn = document.querySelector('.panel-tab-btn[data-tab="tab-livelihood"]');
                if (livBtn) livBtn.click();
                return JSON.stringify({ ok: true });
            })()
            """)
            await asyncio.sleep(0.3)
            en_liv = await eval_json(r"""
            (() => {
                const text = document.getElementById('detail-panel')?.innerText || '';
                return JSON.stringify({
                    hasMortgageEn: text.includes('30-Yr Amortized Mortgage Incl. Interest') && text.includes('3.30% APR'),
                    hasLedgerEn: text.includes('Frontline Worker Monthly Cashflow Ledger')
                });
            })()
            """)

            await eval_json("""
            (() => {
                const btn = document.getElementById('btn-lang-toggle');
                if (btn) btn.click();
                try { localStorage.removeItem('china_geoecon_lang'); } catch(e) {}
                window.appInstance.resetToNationalView();
                window.appInstance.setLayerMode('elevation');
                return JSON.stringify({ lang: document.documentElement.lang });
            })()
            """)
            await asyncio.sleep(0.3)
            zh_back = await eval_json("JSON.stringify({ lang: document.documentElement.lang, headline: document.getElementById('title')?.textContent?.trim() || '' })")

            record(
                "bilingual_en_guangdong_and_roundtrip_zh",
                "Guangdong" in en_gd.get("title", "")
                and en_gd.get("hasMacroEn")
                and en_gd.get("hasGdpChart")
                and en_gd.get("nanCount") == 0
                and not en_gd.get("panelOverflow")
                and len(en_gd_slop.get("emojiHits", [])) == 0
                and len(en_gd_slop.get("badFonts", [])) == 0
                and en_liv.get("hasMortgageEn")
                and en_liv.get("hasLedgerEn")
                and zh_back.get("lang") == "zh-CN",
                f"gdTitle={en_gd.get('title')}, livMortgage={en_liv.get('hasMortgageEn')}, zhBack={zh_back.get('lang')}",
            )

            # 15. Console & Promise Rejection Check
            in_page_errors = await eval_json("JSON.stringify(window.__errors__ || [])")
            all_errors = list(dict.fromkeys(captured_console_errors + in_page_errors))
            fatal_errors = [
                e for e in all_errors
                if "Automatic fallback to software WebGL" not in e and "favicon.ico" not in e
            ]
            record("zero_console_errors_and_rejections", len(fatal_errors) == 0, f"errors={fatal_errors}")

            print("\n" + "=" * 84)
            passed_cnt = sum(1 for v in checks.values() if v["passed"])
            total_cnt = len(checks)
            print(f"V7 CDP REGRESSION SUMMARY: {passed_cnt}/{total_cnt} checks PASSED | Fatal Console Errors: {len(fatal_errors)}")
            print("=" * 84)
            return passed_cnt == total_cnt and len(fatal_errors) == 0

    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except subprocess.TimeoutExpired:
            proc.kill()


if __name__ == "__main__":
    ok = asyncio.run(run_cdp_verification())
    sys.exit(0 if ok else 1)
