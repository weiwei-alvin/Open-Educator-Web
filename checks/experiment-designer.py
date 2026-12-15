"""No-key browser acceptance using only synthetic input and local Git working files."""
from contextlib import ExitStack
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class StaticFixture(SimpleHTTPRequestHandler):
    """Apply the path-specific headers already present in the Pages configuration."""
    def log_message(self, *args):
        pass

    def end_headers(self):
        path = urlsplit(self.path).path
        selected = False
        for line in (Path(self.directory) / "_headers").read_text().splitlines():
            if line.startswith("/"):
                selected = line == path
            elif selected and ":" in line:
                key, val = line.strip().split(":", 1)
                self.send_header(key, val.strip())
        super().end_headers()


def serve(stack, root):
    server = stack.enter_context(ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(StaticFixture, directory=str(root))))
    Thread(target=server.serve_forever, daemon=True).start()
    stack.callback(server.shutdown)
    return f"http://127.0.0.1:{server.server_port}"


with ExitStack() as stack:
    main, peer = serve(stack, ROOT), serve(stack, ROOT / "peer")
    if os.getenv("OAW_PARTNER_CHECK"):
        checker = os.environ["OAW_PARTNER_CHECK"]
        for target, origin in [(main + "/open_educator_web", peer), (peer + "/open_educator_peer", main)]:
            subprocess.run(["node", checker, target, "--origin", origin], check=True)
    with sync_playwright() as p, TemporaryDirectory() as work:
        browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        for width in [390, 1280]:
            page = browser.new_page(viewport={"width": width, "height": 850})
            page.route("**/*", lambda request: request.continue_()
                       if request.request.url.startswith((main + "/", peer + "/")) else request.abort())
            assert page.goto(main + "/").ok
            page.locator("#bottleneck-input").fill("My students do not speak in pairs despite time to prepare.")
            page.locator("#build-map-btn").click()
            page.locator('input[name="lm-primary-hypothesis"]').nth(1).check()
            page.locator("#learning-map-app textarea").first.fill("Pairs need more time to rehearse")
            page.get_by_role("button", name="Continue to Peer Consent Card", exact=False).click()
            peer_url = page.locator("#learning-map-app input").first
            peer_url.fill(peer)
            peer_url.press("Tab")
            page.get_by_role("button", name="Approve & Build Learning Map").click()
            page.get_by_role("button", name="Open experiment designer", exact=False).click()
            expect(page.get_by_role("textbox", name="My Hypothesis")).to_have_value("Pairs need more time to rehearse")
            expect(page.get_by_role("textbox", name="After-Class Report")).to_have_value("")
            page.get_by_role("textbox", name="What I'll Observe").fill("Count turns without a teacher prompt.")
            expect(page.get_by_role("button", name="Generate suggestions with my AI")).to_have_count(0)
            with page.expect_download() as event:
                page.get_by_role("button", name="Download experiment Markdown").click()
            export = Path(work) / "experiment.md"
            event.value.save_as(export)
            assert "Count turns without a teacher prompt." in export.read_text()
            page.emulate_media(media="print")
            expect(page.locator(".oew-experiment-print-value").nth(2)).to_have_text("Count turns without a teacher prompt.")
            expect(page.locator(".oew-experiment-print-value").nth(2)).to_be_visible()
            pdf = Path(work) / "experiment.pdf"
            page.pdf(path=pdf, format="A4")
            info = subprocess.check_output(["pdfinfo", str(pdf)], text=True)
            assert next(line.split(":")[1].strip() for line in info.splitlines()
                        if line.startswith("Pages:")) == "1", info
            page.emulate_media(media="screen")
            page.get_by_role("button", name="Back to learning map", exact=False).click()
            page.get_by_role("button", name="Open experiment designer", exact=False).click()
            expect(page.get_by_role("textbox", name="What I'll Observe")).to_have_value("Count turns without a teacher prompt.")
            print(f"PASS {width}px: keyless consent, Card 3, five fields, Markdown download, single-page A4, retained edits")
            page.close()
        browser.close()
