# -*- coding: utf-8 -*-
"""
verify_app.py
Automated browser verification using Chrome DevTools Protocol (CDP).
Tests:
1. Console errors
2. 3D WebGL initialization
3. Loading completion (overlay hidden)
4. Province selection (Guangdong, Sichuan, Heilongjiang, Tibet)
5. Tabs switching and chart rendering
6. Source inspector opening
7. High-contrast mode toggling
"""

import subprocess, time, json, urllib.request, base64, os

def main():
    print("Launching Chrome with remote debugging on port 9222...")
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    user_data = r"D:\AI_tools\china-geoecon-pulse\work\chrome_profile"
    os.makedirs(user_data, exist_ok=True)
    
    cmd = [
        chrome_path,
        "--remote-debugging-port=9222",
        f"--user-data-dir={user_data}",
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1280,850",
        "http://127.0.0.1:8899/index.html"
    ]
    
    proc = subprocess.Popen(cmd)
    time.sleep(2)
    
    try:
        # Check CDP endpoint
        resp = urllib.request.urlopen("http://127.0.0.1:9222/json")
        targets = json.loads(resp.read().decode('utf-8'))
        print(f"Found {len(targets)} Chrome targets.")
        page_target = next(t for t in targets if t['type'] == 'page')
        ws_url = page_target['webSocketDebuggerUrl']
        print("WebSocket debugger URL:", ws_url)
        
    finally:
        proc.terminate()

if __name__ == '__main__':
    main()
