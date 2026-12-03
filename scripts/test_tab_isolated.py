# -*- coding: utf-8 -*-
import asyncio, json, os, subprocess, time, urllib.request, websockets

async def run_test():
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    user_data = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_tab"
    cmd = [
        chrome_path,
        "--remote-debugging-port=9225",
        f"--user-data-dir={user_data}",
        "--headless=new",
        "--use-angle=swiftshader",
        "--enable-webgl",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1280,850",
        "http://127.0.0.1:8899/index.html"
    ]
    proc = subprocess.Popen(cmd)
    time.sleep(2.5)
    
    try:
        resp = urllib.request.urlopen("http://127.0.0.1:9225/json")
        targets = json.loads(resp.read().decode('utf-8'))
        page_target = next(t for t in targets if t['type'] == 'page')
        ws_url = page_target['webSocketDebuggerUrl']
        
        async with websockets.connect(ws_url, max_size=20*1024*1024) as ws:
            msg_id = 1
            async def send(method, params=None):
                nonlocal msg_id
                cid = msg_id
                msg_id += 1
                await ws.send(json.dumps({"id": cid, "method": method, "params": params or {}}))
                while True:
                    raw = await ws.recv()
                    d = json.loads(raw)
                    if d.get("id") == cid: return d

            await send("Runtime.enable")
            await asyncio.sleep(2.5)

            # Test tab click
            eval_script = """
            (() => {
                try {
                    window.appInstance.selectProvince('广东');
                    const btn = document.querySelector('[data-tab="tab-charts"]');
                    btn.click();
                    return JSON.stringify({
                        activeTab: window.appInstance.panel.activeTab,
                        hasGdpDiv: !!document.getElementById('chart-gdp'),
                        hasGdpSvg: !!document.querySelector('#chart-gdp svg'),
                        svgHtmlSnippet: document.getElementById('chart-gdp') ? document.getElementById('chart-gdp').innerHTML.substring(0, 200) : null
                    });
                } catch(e) {
                    return JSON.stringify({ error: e.message, stack: e.stack });
                }
            })()
            """
            res = await send("Runtime.evaluate", {"expression": eval_script})
            val = res.get("result", {}).get("result", {}).get("value")
            print("Tab Result:", val)

    finally:
        proc.terminate()

if __name__ == '__main__':
    asyncio.run(run_test())
