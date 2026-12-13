"""Read-only production smoke test. Requires Python Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import os

PUBLIC = {
    "open_educator_web": {"get_competency_framework", "get_demo_growth_cycle", "get_curriculum_map",
        "get_core_disciplines", "get_knowledge_graph", "get_learning_system", "get_instructional_system",
        "get_pilot_module", "get_micro_modules"},
    "open_educator_peer": {"get_peer_contract", "get_public_catalog", "search_public_catalog"},
}

MAIN = 'https://open-educator-web.pages.dev'
PEER = 'https://open-educator-peer.pages.dev'
checks = [
    (MAIN, PEER, 'open_educator_peer', 'get_peer_contract', 'public-catalog.json'),
    (PEER, MAIN, 'open_educator_web', 'get_competency_framework', 'core-disciplines.json'),
]
failed = []
with sync_playwright() as p:
    proxy = os.getenv("HTTPS_PROXY") or os.getenv("https_proxy")
    browser = p.chromium.launch(proxy={"server": proxy} if proxy else None, executable_path=os.getenv("CHROMIUM"))
    for source, dest, network, action, dataset in checks:
        page = browser.new_page()
        try:
            response = page.goto(source, wait_until='domcontentloaded', timeout=90000)
            assert response.ok and page.url == source + '/'
            print(source, response.status, page.title(), flush=True)
            for path in ['agent-manifest.json', network + '.network.json', dataset, 'links.json', '.well-known/nsdeploy.json']:
                result = page.evaluate("""async url => {
                  const response = await fetch(url, {credentials:'omit', signal: AbortSignal.timeout(30000)});
                  if (!response.ok) throw Error(String(response.status));
                  const data = await response.json();
                  if (url.endsWith('public-catalog.json') && !data.entries?.length) throw Error('Missing catalog');
                  if (url.endsWith('core-disciplines.json') && data.disciplines?.length !== 21) throw Error('Discipline drift');
                  return Object.keys(data);
                }""", dest + '/' + path)
                print('CORS', path, result[:5], flush=True)
            names = page.evaluate("""async ([dest, action]) => {
              const {ActionBridgeClient} = await import('/runtime/action-transport.js');
              const client = new ActionBridgeClient(dest + '/bridge/action-bridge.html');
              try {
                await client.connect();
                const catalog = await client.request('catalog');
                if (!catalog.every(item => item.effect === 'read')) throw Error('Unexpected write');
                const value = await client.request('execute', {name:action,args:{},requestId:crypto.randomUUID()});
                if (!value || !Object.keys(value).length) throw Error('Empty public read');
                if (action === 'get_peer_contract') {
                  const search = args => client.request('execute', {name:'search_public_catalog',args,requestId:crypto.randomUUID()});
                  const pilot = (await search({query:'backward design'})).entries.find(x => x.id === 'MOD-C01');
                  const pending = (await search({kind:'learning-resource'})).entries.find(x => x.approvalStatus === 'pending-human-approval');
                  if (!pilot?.source?.url || !pilot.license?.status || pending?.license?.status !== 'unverified' ||
                      !pending.license.note.includes('must not be recommended')) throw Error('Catalog approval or source mismatch');
                }
                return catalog.map(item => item.name);
              } finally {client.dispose()}
            }""", [dest,action])
            print('bridge', action, names, flush=True)
            assert set(names) == PUBLIC[network] and len(names) == len(set(names))
        except Exception as error:
            failed.append((source, str(error)[:250]))
        finally:
            page.close()
    browser.close()
if failed:
    raise SystemExit(str(failed))
