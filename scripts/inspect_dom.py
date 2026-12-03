# -*- coding: utf-8 -*-
"""
Inspect document DOM and console messages from Chrome CDP.
"""
import asyncio, json, subprocess, time, urllib.request, websockets

async def check_dom():
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    user_data = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_inspect"
    
    cmd = [
        chrome_path,
        "--remote-debugging-port=9223",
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
        resp = urllib.request.urlopen("http://127.0.0.1:9223/json")
        targets = json.loads(resp.read().decode('utf-8'))
        page_target = next(t for t in targets if t['type'] == 'page')
        ws_url = page_target['webSocketDebuggerUrl']
        
        async with websockets.connect(ws_url) as ws:
            msg_id = 1
            async def send(method, params=None):
                nonlocal msg_id
                cid = msg_id
                msg_id += 1
                await ws.send(json.dumps({"id": cid, "method": method, "params": params or {}}))
                while True:
                    raw = await ws.recv()
                    data = json.loads(raw)
                    if data.get("id") == cid:
                        return data

            await send("Runtime.enable")
            await send("Console.enable")
            await asyncio.sleep(3.0)

            # Check console logs
            res = await send("Runtime.evaluate", {
                "expression": "JSON.stringify({ logs: window.__errors__, loadingEl: !!document.getElementById('loading-overlay'), title: document.title })"
            })
            print("Raw eval res:", res)

            # Check appInstance
            res2 = await send("Runtime.evaluate", {
                "expression": "JSON.stringify({ hasApp: !!window.appInstance, hasTerrain: !!(window.appInstance && window.appInstance.terrain && window.appInstance.terrain.terrainMesh) })"
            })
            print("App & Terrain:", res2.get("result", {}).get("value"))

    finally:
        proc.terminate()

if __name__ == '__main__':
    asyncio.run(check_dom())
