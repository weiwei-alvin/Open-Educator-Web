"""Synthetic data only. Run from repo root with Python Playwright."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), Quiet) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    base = f'http://127.0.0.1:{server.server_port}/'
    for entry in ('#portfolio-tools', '#portfolio-dashboard'):
        context = browser.new_context()
        context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        page = context.new_page()
        page.set_default_timeout(6500)
        errors, downloads = [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('download', lambda d: downloads.append(d.suggested_filename))
        page.goto(base + '#inquiry')
        page.on('dialog', lambda dialog: dialog.accept())
        page.fill('#inquiry-challenge','SYNTHETIC-private')
        page.locator('#inquiry-editor').get_by_text('Save draft', exact=False).click()
        page.evaluate("""async () => {
          const {LOCAL_KEYS:k} = await import('./local-store.js');
          localStorage.setItem(k.cycles,JSON.stringify({cycles:[{challenge:'SYNTHETIC-private',savedAt:'2026-12-13'}]}));
          localStorage.setItem(k.legacyCycle,'SYNTHETIC-private');
          localStorage.setItem(k.studioDrafts,JSON.stringify([{title:'SYNTHETIC-private'}]));
          localStorage.setItem(k.courseProgress,JSON.stringify({'backward-design-for-language-teachers':{done:['outcomes']}}));
          localStorage.setItem(k.wizardDraft,JSON.stringify({wizardStep:1}));
          localStorage.setItem('unrelated-site-key','keep');
          if (!localStorage.getItem(k.inquiries)) throw Error('missing inquiry');
        }""")
        page.reload()
        page.select_option('#inquiry-history',index=1)
        page.evaluate("""async () => {
          const {App} = await import('./script.js');
          const {AssistantMount} = await import('./site.js');
          if (!App.page.exportSavedCycle('json').ok) throw Error('expected export before delete');
          App.page.draft = { challenge:'SYNTHETIC-private' };
          App.page.liveDiagnosis.draft = App.page.draft;
          document.querySelectorAll('#assessment textarea,#community textarea,#ns-input').forEach(x=>x.value='SYNTHETIC-private');
          AssistantMount.engine?.trace.note('test',{text:'SYNTHETIC-private'});
        }""")
        page.evaluate("location.hash='#portfolio'")
        other = context.new_page()
        other.on("dialog", lambda d: d.accept())
        other.goto(base + '#inquiry')
        other.select_option('#inquiry-history',index=1)
        assert other.input_value('#inquiry-challenge') == 'SYNTHETIC-private'
        reader = context.new_page()
        reader.goto(base + '#course=backward-design-for-language-teachers')
        checked = reader.locator('#course-reader-app input:checked')
        checked.first.wait_for(state='attached',timeout=6000)
        page.locator(entry).get_by_text('Delete', exact=False).last.click()
        other.wait_for_function("document.querySelector('#inquiry-challenge').value === ''")
        checked.first.wait_for(state='detached',timeout=6000)
        assert reader.locator('#course-reader-app input[type=checkbox]').count() == 5
        for tab in (page,other,reader):
            assert tab.evaluate("""async () => {
              const {App} = await import('./script.js');
              const {AssistantMount} = await import('./site.js');
              const {LOCAL_KEYS} = await import('./local-store.js');
              return !App.page.exportSavedCycle('json').ok && !App.page.exportSavedCycle('markdown').ok &&
                !JSON.stringify(App.page.getState()).includes('SYNTHETIC-private') &&
                !JSON.stringify(AssistantMount.engine?.trace.export() || {}).includes('SYNTHETIC-private') &&
                !document.body.textContent.includes('SYNTHETIC-private') &&
                ![...document.querySelectorAll('input,textarea')].some(x=>x.value.includes('SYNTHETIC-private')) &&
                !Object.values(LOCAL_KEYS).some(k=>localStorage.getItem(k)!==null) &&
                localStorage.getItem('unrelated-site-key')==='keep';
            }"""), entry
        for root in ('#portfolio-tools', '#portfolio-dashboard'):
            for button in page.locator(root+' button').all():
                if 'Export' in button.inner_text():
                    button.click()
        page.reload()
        assert page.locator('#inquiry-history option').count() == 1
        assert page.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('oew-'))") == []
        assert not downloads and not errors, (downloads, errors)
        print('PASS', entry, 'same page, other tab, no exports, reload, unrelated storage kept')
        context.close()
    browser.close()
    server.shutdown()
