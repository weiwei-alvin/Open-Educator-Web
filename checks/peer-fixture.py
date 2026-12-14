"""Offline browser fixture. Two simulated origins, never a deployment check."""
from pathlib import Path
from urllib.parse import urlsplit
import os
from playwright.sync_api import sync_playwright

MAIN = 'https://open-educator-web.pages.dev'
PEER = 'https://open-educator-peer.pages.dev'
requests = []
def serve(route):
    req = route.request
    origin = 'https://' + urlsplit(req.url).netloc
    if origin not in (MAIN, PEER):
        return route.abort()
    root = Path('peer' if origin == PEER else '.').resolve()
    path = (root / (urlsplit(req.url).path.lstrip('/') or 'index.html')).resolve()
    if origin == PEER:
        requests.append((req.method, req.url, req.post_data, req.headers.get('referer')))
    if not path.is_relative_to(root) or not path.is_file():
        return route.fulfill(status=404)
    route.fulfill(path=str(path))

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    page.set_default_timeout(6000)
    page.route('**/*', serve)
    page.add_init_script("""if (location.origin === 'https://open-educator-peer.pages.dev') {
      window.addEventListener('message', e => console.log('fixture:' + JSON.stringify(e.data)));
    }""")
    messages = []
    page.on('console', lambda msg: messages.append(msg.text[8:]) if msg.text.startswith('fixture:') else None)
    page.goto(MAIN + '/#community')
    panel = page.locator('#community')
    preview = panel.get_by_text('Preview what would be shared')
    send = panel.get_by_text('Consent and get the viewpoint')
    preview.click()
    import json
    payload = json.loads(panel.locator('pre').inner_text().split('Exact payload:')[1])
    page.once('dialog', lambda d: d.dismiss())
    send.click()
    assert not messages and not requests
    page.once('dialog', lambda d: d.accept())
    send.click()
    panel.get_by_text('Practice from another context', exact=False).wait_for()
    assert [json.loads(x) for x in messages] == [payload]
    assert all(method == 'GET' and '?' not in url and not body and not ref
               for method,url,body,ref in requests if url.endswith('viewpoint.html'))
    send.click()
    assert len(messages) == 1
    panel.get_by_text('Ignore peer viewpoint').click()
    preview.click()
    page.route(PEER + '/viewpoint.html', lambda route: route.abort())
    page.once('dialog', lambda d: d.accept())
    send.click()
    page.locator('.workspace-status').filter(has_text='Your draft is preserved').wait_for(timeout=16000)
    assert len(messages) == 1
    print('PASS simulated consent, exact payload, one attempt, ignore, offline fallback')
    browser.close()
