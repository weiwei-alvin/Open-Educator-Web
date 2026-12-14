"""Exercise real browser storage with a synthetic value, without calling any model."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), Quiet) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    for prefix in ("", "peer/"):
        base = f'http://127.0.0.1:{server.server_port}/'
        ctx = browser.new_context()
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        page = ctx.new_page()
        url = base + prefix + 'runtime/byok.js'
        page.goto(url)
        page.evaluate("""async url => {
          const api = await import(url), key = "OEW_SYNTHETIC_SESSION_CANARY";
          const {profile} = api.upsertByokProfile({name:"Probe",key,model:"test"});
          api.saveTabByokSetup(profile);
          if (api.loadTabByokSetup().key !== key || api.getSelectedByokProfile()?.key !== key)
            throw Error("missing session setup");
          if (JSON.stringify(localStorage).includes(key) || document.cookie.includes(key))
            throw Error("persistent setup");
        }""",url)
        assert not any("OEW_SYNTHETIC_SESSION_CANARY" in c["value"] for c in ctx.cookies())
        page.reload()
        assert page.evaluate("async u => (await import(u)).loadTabByokSetup().key === 'OEW_SYNTHETIC_SESSION_CANARY'",url)
        other = ctx.new_page()
        other.goto(url)
        assert other.evaluate("async u => !(await import(u)).loadTabByokSetup().key",url)
        assert page.evaluate("""async u => {
          const api = await import(u);
          api.deleteByokProfile(api.getSelectedByokProfile().id);
          return !api.loadTabByokSetup().key && !JSON.stringify(sessionStorage).includes("OEW_SYNTHETIC_SESSION_CANARY");
        }""",url)
        print("PASS",prefix or "main", "session, reload, new independent tab, removal, no persistent key")
        ctx.close()
    browser.close()
    server.shutdown()
