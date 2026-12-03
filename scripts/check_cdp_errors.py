# -*- coding: utf-8 -*-
import asyncio, json, subprocess, time, urllib.request, websockets

async def check_cdp_errors():
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    user_data = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile_cdp_err"
    
    cmd = [
        chrome_path,
        "--remote-debugging-port=9224",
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
    time.sleep(2.0)
    
    try:
        resp = urllib.request.urlopen("http://127.0.0.1:9224/json")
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
                return cid

            await send("Log.enable")
            await send("Runtime.enable")
            await send("Console.enable")
            await send("Page.enable")
            
            # Listen to messages for 4 seconds
            t0 = time.time()
            entries = []
            while time.time() - t0 < 4.0:
                try:
                    raw = await asyncio.wait_for(ws.recv(), timeout=1.0)
                    msg = json.loads(raw)
                    method = msg.get("method")
                    if method in ["Log.entryAdded", "Console.messageAdded", "Runtime.exceptionThrown", "Runtime.consoleAPICalled"]:
                        entries.append(msg)
                except asyncio.TimeoutError:
                    pass
            
            print(f"Captured {len(entries)} events.")
            for e in entries:
                m = e.get("method")
                params = e.get("params", {})
                if m == "Runtime.consoleAPICalled":
                    args = [a.get("value") for a in params.get("args", [])]
                    print("CONSOLE:", *args)
                elif m == "Log.entryAdded":
                    entry = params.get("entry", {})
                    print("LOG:", entry.get("level"), entry.get("text"), "URL:", entry.get("url"))
                elif m == "Runtime.exceptionThrown":
                    print("EXCEPTION:", params.get("exceptionDetails", {}).get("text"))

    finally:
        proc.terminate()

if __name__ == '__main__':
    asyncio.run(check_cdp_errors())
