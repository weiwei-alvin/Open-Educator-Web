"""Verify rendered course content, order and provenance. No learner outcomes inferred."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def stages(course):
    entry = course["diagnosticEntry"]
    prior = course["priorKnowledgeCheck"]
    rubric = course["assessmentRubric"]
    dimensions = rubric["dimensions"]
    assert len(dimensions) == 4 and all(d["levels"] for d in dimensions)
    feedback = course["feedbackLoop"]
    transfer = course["transferTask"]
    return [
        ("Start here: check your prior knowledge", [
            entry["prompt"], entry["evidenceToBring"], entry["routing"],
            *course["prerequisiteKnowledge"], *prior["questions"], prior["routing"]]),
        ("Theory: backward design", [course["theory"]]),
        ("Teaching case", list(course["teachingCase"].values())),
        ("Guided practice", course["guidedPractice"]),
        ("Independent practice", course["independentPractice"]),
        ("Formative rubric", [rubric["notice"], *[
            value for d in dimensions for value in [d["name"], *d["levels"]]]]),
        ("Use feedback and revise", [
            course["improvementPlan"], feedback["source"], feedback["revisionOpportunity"], feedback["notice"]]),
        ("Transfer: try an unfamiliar skill or context", [
            *course["stage1DesiredResults"]["transferGoals"], transfer["description"],
            transfer["distinctFromAuthenticTask"], transfer["evidence"]]),
        ("Reflection questions", course["reflectionQuestions"]),
    ]


def verify(page, course):
    reader = page.locator("article.course-reader")
    reader.get_by_role("heading", name=course["title"], exact=True).wait_for(state="visible")
    sections = reader.evaluate("""article => {
      const rows = [];
      for (const node of article.children) {
        if (!node.getClientRects().length || getComputedStyle(node).visibility !== 'visible') continue;
        if (node.matches('h4')) rows.push({heading: node.innerText, text: []});
        else if (rows.length) rows.at(-1).text.push(node.innerText);
      }
      return rows;
    }""")
    headings = [row["heading"] for row in sections]
    previous = -1
    for title, excerpts in stages(course):
        assert headings.count(title) == 1, title
        index = headings.index(title)
        assert index > previous, title
        previous = index
        body = " ".join(" ".join(sections[index]["text"]).split())
        assert excerpts and all(s.strip() and " ".join(s.split()) in body for s in excerpts), title
    text = reader.inner_text()
    assert course["version"] in text and course["licensing"] in text
    for ref in course["references"]:
        assert ref["citation"] in text and ref["license"] in text
    assert "[object Object]" not in text and "undefined" not in text


course = json.loads(Path("backward-design-module.json").read_text(encoding="utf-8"))
assert course["id"] == "MOD-C01" and course["approvalStatus"] == course["status"] == "approved"
assert course["approvedBy"] == "creator"
with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as p:
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width, slug in [(390, "MOD-C01"), (1280, "backward-design-for-language-teachers")]:
        page = browser.new_page(viewport={"width": width, "height": 850})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        page.goto(base + "#course=" + slug)
        verify(page, course)
        assert not errors, errors
        print(f"PASS Chromium {browser.version} {width}px {slug} 9/9 stages, 4 rubric dimensions, version and citations")
        page.close()
    browser.close()
    server.shutdown()
