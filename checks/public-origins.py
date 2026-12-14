"""Read-only production smoke test. Requires Python Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import os
import argparse
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(stack, directory):
    server = stack.enter_context(ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=directory)))
    Thread(target=server.serve_forever, daemon=True).start()
    stack.callback(server.shutdown)
    return f'http://127.0.0.1:{server.server_port}'


parser = argparse.ArgumentParser()
parser.add_argument('--local', action='store_true', help='Use two local HTTP roots for synthetic isolation checks. No CORS or TLS verdict.')
local = parser.parse_args().local

PUBLIC = {
    "open_educator_web": {"get_competency_framework", "get_demo_growth_cycle", "get_curriculum_map",
        "get_core_disciplines", "get_knowledge_graph", "get_learning_system", "get_instructional_system",
        "get_pilot_module", "get_micro_modules"},
    "open_educator_peer": {"get_peer_contract", "get_public_catalog", "search_public_catalog"},
}

MAIN = 'https://open-educator-web.pages.dev'
PEER = 'https://open-educator-peer.pages.dev'
failed = []
with ExitStack() as stack, sync_playwright() as p:
    if local:
        MAIN, PEER = serve(stack, '.'), serve(stack, 'peer')
    checks = [
        (MAIN, PEER, 'open_educator_peer', 'get_peer_contract', 'public-catalog.json'),
        (PEER, MAIN, 'open_educator_web', 'get_competency_framework', 'core-disciplines.json'),
    ]
    proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
    browser = p.chromium.launch(proxy={"server": proxy} if proxy and not local else None, executable_path=os.getenv("CHROMIUM"))
    for source, dest, network, action, dataset in checks:
        page = browser.new_page()
        try:
            if local:
                page.route('**/*', lambda route: route.continue_() if route.request.url.startswith((MAIN + '/', PEER + '/')) else route.abort())
                canaries = []
                page.on('console', lambda message: canaries.append(message.text) if message.text == 'seeded isolated bridge' else None)
                page.add_init_script("""if (location.pathname.startsWith('/bridge/')) {
                    const marker = 'OEW_SYNTHETIC_PRIVATE_CANARY';
                    for (const key of ['oew-growth-cycles', 'oew-local-inquiries', 'oew-studio-drafts', 'oew-course-progress'])
                        localStorage.setItem(key, JSON.stringify({cycles:[{challenge:marker}]}));
                    sessionStorage.setItem('synthetic-private-session', marker);
                    if (localStorage.getItem('oew-local-inquiries').includes(marker)) console.log('seeded isolated bridge');
                }""")
            response = page.goto(source, wait_until='domcontentloaded', timeout=90000)
            assert response.ok and page.url == source + '/'
            print(source, response.status, page.title(), flush=True)
            for path in [] if local else ['agent-manifest.json', network + '.network.json', dataset, 'links.json', '.well-known/nsdeploy.json']:
                result = page.evaluate("""async url => {
                  const response = await fetch(url, {credentials:'omit', signal: AbortSignal.timeout(30000)});
                  if (!response.ok) throw Error(String(response.status));
                  const data = await response.json();
                  if (url.endsWith('public-catalog.json') && !data.entries?.length) throw Error('Missing catalog');
                  if (url.endsWith('core-disciplines.json') && data.disciplines?.length !== 21) throw Error('Discipline drift');
                  return Object.keys(data);
                }""", dest + '/' + path)
                print('CORS', path, result[:5], flush=True)
            names = page.evaluate("""async ([dest, action, expected, local]) => {
              const {ActionBridgeClient} = await import('/runtime/action-transport.js');
              const client = new ActionBridgeClient(dest + '/bridge/action-bridge.html');
              try {
                await client.connect();
                const catalog = await client.request('catalog');
                if (!catalog.every(item => item.effect === 'read')) throw Error('Unexpected write');
                if (catalog.length !== expected.length || !expected.every(name => catalog.some(item =>
                    item.name === name && item.availability === 'bridge'))) throw Error('Unexpected bridge allowlist');
                const execute = name => client.request('execute', {name,args:{},requestId:crypto.randomUUID()});
                for (const name of expected) {
                  const value = await execute(name);
                  if (!value || !Object.keys(value).length || value.ok === false) throw Error('Empty or failed read: ' + name);
                  if (JSON.stringify(value).includes('OEW_SYNTHETIC_PRIVATE_CANARY')) throw Error('Private field: ' + name);
                }
                if (local) {
                  for (const name of ['get_growth_cycle_state', 'set_growth_cycle_draft', 'save_growth_cycle']) {
                    try { await execute(name); }
                    catch (error) {
                      if (error.message === 'Action is not exposed to this caller.') continue;
                      throw error;
                    }
                    throw Error('Private action exposed: ' + name);
                  }
                }
                if (action === 'get_peer_contract') {
                  const search = args => client.request('execute', {name:'search_public_catalog',args,requestId:crypto.randomUUID()});
                  const pilot = (await search({query:'backward design'})).entries.find(x => x.id === 'MOD-C01');
                  const pending = (await search({kind:'learning-resource'})).entries.find(x => x.approvalStatus === 'pending-human-approval');
                  if (!pilot?.source?.url || !pilot.license?.status || pending?.license?.status !== 'unverified' ||
                      !pending.license.note.includes('must not be recommended')) throw Error('Catalog approval or source mismatch');
                }
                return catalog.map(item => item.name);
              } finally {client.dispose()}
            }""", [dest,action,sorted(PUBLIC[network]),local])
            if local:
                assert canaries, 'Bridge canary was not initialized'
                print('PASS synthetic data isolation and denial of three private actions')
            print('PASS', network, 'executed', names, flush=True)
            assert set(names) == PUBLIC[network] and len(names) == len(set(names))
        except Exception as error:
            failed.append((source, str(error)[:250]))
        finally:
            page.close()
    browser.close()
if failed:
    raise SystemExit(str(failed))
