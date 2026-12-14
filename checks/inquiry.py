"""Run from repository root with Python Playwright and Chromium. Synthetic data only."""
import json
import os
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory='.')) as server, sync_playwright() as p:
    micro_content = json.loads(Path('micro-modules.json').read_text())
    backward = json.loads(Path('backward-design-module.json').read_text())
    assert backward['approvalStatus'] == backward['status'] == 'approved' and backward['approvedBy'] == 'creator'
    assert micro_content['approvalStatus'] == micro_content['status'] == 'approved'
    approved = [dict(id='backward-design-for-language-teachers', title=backward['title'])]
    approved.extend(m for m in micro_content['modules'] if m['status']=='approved' and m['approvedBy']=='creator')
    approved_ids = {course['id'] for course in approved}
    assert len(approved_ids) == len(approved) == 15
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}/'
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (390, 1280):
        page = browser.new_page(viewport={'width':width, 'height':850})
        page.set_default_timeout(8000)
        page.emulate_media(reduced_motion="reduce")
        errors, outbound = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        page.on('request', lambda req: outbound.append(req.url) if req.method != 'GET' or 'SYNTHETIC' in req.url else None)
        page.goto(base + '#inquiry')
        page.add_style_tag(content='* { scroll-behavior:auto!important; animation:none!important; transition:none!important }')
        editor = page.locator('#inquiry-editor')
        first = editor.locator('textarea').first
        first.wait_for(state='visible', timeout=6000)
        assert editor.locator('textarea').count() == 10
        options = editor.locator('select#inquiry-moduleId option')
        option_ids = set(options.evaluate_all('(xs) => xs.map(x => x.value).filter(Boolean)'))
        assert options.count() == len(approved_ids) + 1
        assert option_ids == approved_ids, (option_ids, approved_ids)
        for course in approved:
            print(width, course["id"], flush=True)
            page.select_option('#inquiry-moduleId', value=course['id'])
            editor.locator('a').click()
            page.get_by_role('heading', name=course['title'], exact=True).and_(page.locator('#course-reader-app h3')).wait_for(state='visible',timeout=4500)
            assert page.locator('#course-reader-app article.course-reader h3').inner_text() == course['title']
            assert page.locator('#course-reader-app .blocked-note').count() == 0
        page.evaluate("location.hash='#inquiry'")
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
        page.select_option('#inquiry-moduleId', value=approved[1]['id'])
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
