# -*- coding: utf-8 -*-
import asyncio, json, urllib.request, websockets

async def test_tab():
    resp = urllib.request.urlopen("http://127.0.0.1:9222/json")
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
        # Select Guangdong and click charts
        eval_script = """
        try {
            window.appInstance.selectProvince('广东');
            const btn = document.querySelector('[data-tab="tab-charts"]');
            btn.click();
            JSON.stringify({
                activeTab: window.appInstance.panel.activeTab,
                htmlSnippet: document.getElementById('panel-tab-content').innerHTML.substring(0, 300)
            });
        } catch(err) {
            JSON.stringify({ error: err.message, stack: err.stack });
        }
        """
        res = await send("Runtime.evaluate", {"expression": eval_script})
        print("Result:", res.get("result", {}).get("result", {}).get("value"))

if __name__ == '__main__':
    asyncio.run(test_tab())
