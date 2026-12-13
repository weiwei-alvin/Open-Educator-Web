"""Run from repository root with Python Playwright and Chromium. Synthetic data only."""
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory='.')) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (390, 1280):
        page = browser.new_page(viewport={'width':width, 'height':850})
        errors, outbound = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        page.on('request', lambda req: outbound.append(req.url) if req.method != 'GET' or 'SYNTHETIC' in req.url else None)
        page.goto(base + '#inquiry')
        editor = page.locator('#inquiry-editor')
        first = editor.locator('textarea').first
        first.wait_for(state='visible', timeout=6000)
        assert editor.locator('textarea').count() == 10
        assert editor.locator('select#inquiry-moduleId option').count() == 15
        assert editor.evaluate('e => e.scrollWidth <= e.clientWidth + 1')
        assert editor.evaluate('e => [...e.querySelectorAll("select,textarea")].every(x => x.labels.length)')
        first.focus()
        page.keyboard.press('Tab')
        assert page.evaluate('document.activeElement.id') == 'inquiry-method'
        first.fill('SYNTHETIC: learners rarely justify choices')
        page.once('dialog', lambda d: d.dismiss())
        editor.get_by_text('儲存草稿', exact=False).click()
        assert not page.evaluate('localStorage.getItem("oew-local-inquiries")')
        page.on('dialog', lambda d: d.accept())
        editor.get_by_text('儲存草稿', exact=False).click()
        page.reload()
        page.select_option('#inquiry-history', index=1)
        assert first.input_value().startswith('SYNTHETIC')
        answers = ['same rubric, oral turn','Mon 3/10','limited planning time','no change with wait time',
                   'add 10 seconds','Fri 6/10','different topic','no claim of causality','repeat with new prompt']
        for i, value in enumerate(answers, 1):
            editor.locator('textarea').nth(i).fill(value)
        page.select_option('#inquiry-moduleId', index=1)
        editor.locator('a').click()
        assert '#course=micro-' in page.url
        page.go_back()
        editor.get_by_text('儲存本輪', exact=False).click()
        with page.expect_download(timeout=5000) as download:
            editor.get_by_text('匯出', exact=False).click()
        record = json.loads(download.value.path().read_text())['cycle']
        assert record['teacherDecision'] == answers[-1] and record['baseline'] == 'Mon 3/10'
        assert not record['draft'] and record['followUpSameMethod'] == 'Fri 6/10'
        assert page.evaluate('JSON.parse(localStorage.getItem("oew-local-inquiries")).cycles.length') == 1
        assert not page.evaluate('localStorage.getItem("oew-growth-cycles")')
        page.locator('#portfolio-dashboard').get_by_text('Delete everything', exact=False).click()
        assert not first.input_value() and not page.evaluate('localStorage.getItem("oew-local-inquiries")')
        page.evaluate("location.hash = '#course=%'")
        page.wait_for_timeout(150)
        assert not errors and not outbound, (errors, outbound)
        print(width, 'PASS: consent, resume, keyboard, labels, course, evidence, JSON, deletion, malformed link')
        page.close()
    browser.close()
    server.shutdown()
