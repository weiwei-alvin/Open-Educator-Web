"use strict";
/* OEW Phase 4 prototype — vanilla hash views. Real names/titles from
   core-disciplines.json, micro-modules.json, knowledge-graph.json,
   learning-system.json, demo-growth-cycle.json (illustrative example). */
const AREAS=[["Foundations of Education","教育基礎"],
["Language Education Specialization","語言教育專精"],
["Curriculum and Instruction","課程與教學"],
["Classroom and Educational Practice","課室與教育實踐"],
["Teacher Professionalism and Educational Governance","教師專業與教育治理"]];
const DISCIPLINES=[["DISC-01","Foundations of Education","教育學基礎",0],
["DISC-02","Educational Psychology","教育心理學",0],
["DISC-03","Learning Sciences","學習科學",0],
["DISC-04","Philosophy and Ethics of Education","教育哲學與倫理",0],
["DISC-05","English Linguistics","英語語言學",1],
["DISC-06","Second Language Acquisition","第二語言習得",1],
["DISC-07","Language Teaching Methodology","語言教學法",1],
["DISC-08","English Subject Pedagogy","英語學科教學專業",1],
["DISC-17","Teacher Language Proficiency and Classroom Language","教師語言能力與課堂語言",1],
["DISC-18","Language Testing and Assessment","語言測驗與評量",1],
["DISC-09","Curriculum Design","課程設計",2],
["DISC-10","Instructional Design","教學設計",2],
["DISC-11","Materials Design and Resource Development","教材設計與資源發展",2],
["DISC-12","Educational Assessment","教育評量",2],
["DISC-19","Digital Education and Artificial Intelligence","數位教育與人工智慧",2],
["DISC-13","Classroom Management and Interaction","班級經營與課室互動",3],
["DISC-14","Differentiation and Inclusive Education","差異化與融合教育",3],
["DISC-16","Teaching Practicum and Reflective Practice","教學實習與反思實踐",3],
["DISC-15","Educational Research Methods","教育研究方法",4],
["DISC-20","Educational Policy, Law, and Student Rights","教育政策、法規與學生權益",4],
["DISC-21","Professional Relationships, Career, and Teacher Wellbeing","教師專業關係、職涯與福祉",4]];
const NO_COURSE=new Set(["DISC-01","DISC-04","DISC-17","DISC-18","DISC-11","DISC-19","DISC-20","DISC-21"]);
const MODULES=[
["One Lesson, Many Entry Points: Planning for Mixed-Ability Language Classes",30],
["Seeing the Learner Behind the Silence: How Language Learning Actually Progresses",25],
["Grammar as a Choice, Not a Rule List: Teaching Form, Meaning, and Use Together",30],
["Hearing the Difference First: Pronunciation Teaching Built on Sound Contrasts",30],
["Start from the Evidence: Aligning Goals, Assessment, and Activities",35],
["Designing More Than One Door into a Language Task",35],
["Questions That Give Thinking Room to Happen",30],
["Structuring Pair and Group Work So Everyone Speaks",30],
["Small Evidence, Timely Decisions: Formative Assessment in Language Lessons",35],
["Feedback Learners Can Act On",30],
["Decide Before You Delegate: Auditing AI Output in the Language Classroom",35],
["Choose the Tool After the Purpose: A Digital Resource Decision Routine",35],
["Own One Small Step: A Four-Week Professional Growth Plan",40],
["One Puzzle, One Lesson, One Decision: Micro-Inquiry for Language Teachers",30]];
const NODES=[
["KN-TRANSFER","Transfer of Learning","學習遷移","DISC-03","把在一個情境學到的知識與能力，運用到新的任務、文本或真實情境中；是學習是否真正成立的關鍵證據。","Backward Design for Language Teachers"],
["KN-DECLARATIVE-PROCEDURAL","Declarative and Procedural Knowledge","陳述性與程序性知識","DISC-06","知道規則不等於能即時運用；從陳述性知識走向程序化需要有意義的產出練習。","Grammar as a Choice, Not a Rule List"],
["KN-BACKWARD-DESIGN","Backward Design","逆向設計","DISC-09","先定學習結果與證據，再設計學習經驗，使目標、評量與活動對齊。","Backward Design for Language Teachers"],
["KN-FORMATIVE-ASSESSMENT","Formative Assessment","形成性評量","DISC-12","在學習過程中收集證據並立即用於調整教學與學習。","Small Evidence, Timely Decisions"],
["KN-COGNITIVE-LOAD","Cognitive Load","認知負荷","DISC-03","","Questions That Give Thinking Room to Happen"],
["KN-SCAFFOLDING","Scaffolding and Gradual Release","支架與漸進釋放","DISC-07","","Designing More Than One Door into a Language Task"],
["KN-RETRIEVAL-PRACTICE","Retrieval Practice","提取練習","DISC-03","","Hearing the Difference First"],
["KN-ACTIONABLE-FEEDBACK","Actionable Feedback","可行動回饋","DISC-12","","Feedback Learners Can Act On"],
["KN-EDUCATION-PURPOSE","Purpose of Education","教育目的","DISC-01","教育為何而存在、培養什麼樣的人，是所有課程與教學決策的價值起點。",""]];
/* Real typed edges from knowledge-graph.json (subset around Transfer). */
const EDGES=[["KN-RETRIEVAL-PRACTICE","KN-TRANSFER","supports"],["KN-DECLARATIVE-PROCEDURAL","KN-TRANSFER","prerequisite"],
["KN-BACKWARD-DESIGN","KN-TRANSFER","applies-to"],["KN-FORMATIVE-ASSESSMENT","KN-TRANSFER","assessed-by"],
["KN-COGNITIVE-LOAD","KN-SCAFFOLDING","applies-to"]];
const MODES=[["Structured Learning","系統化研修","Build the whole map, discipline by discipline, at your own pace."],
["Competency-based Learning","能力本位研修","Start from a confirmed shortfall and study only what it needs."],
["Just-in-time Learning","即時需求學習","Tomorrow's lesson is the syllabus: solve the problem in front of you."],
["Project-based Learning","專案導向學習","Learn by designing and testing one real teaching project."],
["Self-directed Inquiry","自主探究學習","Follow your own question through concepts, evidence, and reflection."],
["Collaborative Learning","協作學習","Learn with peers — shared inquiry, shared evidence."]];
const CYCLE=[["Diagnose","診斷","Name the gap from evidence"],["Explore","探究","Read around the question"],
["Understand","理解","Explain it in your own words"],["Practice","練習","Rehearse with cases"],
["Apply","應用","Try it in a real lesson"],["Assess","評量","Collect the second evidence"],
["Reflect","反思","Decide: keep, adjust, stop"],["Share","分享","Pass the learning on"]];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cycleHtml=()=>`<ol class="cycle">${CYCLE.map(c=>`<li><b>${c[0]} <span class="zh" lang="zh-Hant">${c[1]}</span></b><span>${c[2]}</span></li>`).join("")}</ol>`;
const head=(crumb,title,lede)=>`<div class="wrap section-tight"><p class="crumb">${crumb}</p><hr class="rule"><h1>${title}</h1><p class="lede">${lede}</p></div>`;

const VIEWS={
home(){return `
<section class="hero"><div class="wrap hero-grid">
 <div><hr class="rule"><h1>Better educators.<br><span class="line2">Better learning.</span></h1>
 <p class="lede">Open Educator Web helps language teachers grow from real classroom evidence — not from course catalogues. Bring one puzzle from your teaching, walk one growth cycle, and see exactly where you moved.</p>
 <p class="muted measure">Empowering every educator to become a better educator: open, equitable, and yours to direct. No ranking, no registration, and the core path works without AI.</p>
 <div class="hero-cta"><a class="btn btn-primary" href="#academy">Explore the Academy</a>
 <a class="btn" href="#pathways">Try a Growth Cycle</a></div></div>
 <aside class="evidence-note" aria-label="Example case">
  <p><span class="tag tag-example">Example case · illustrative</span></p>
  <p class="figures">24 of 28 chose correctly.<br>32% used it in free writing.</p>
  <p class="muted">Learners recognised the grammar in selected-response items, yet rarely produced it accurately when writing freely. That gap — recognition without use — is where a growth cycle begins. Illustrative aggregate data, not measured results.</p>
  <a href="#pathways">See how this case is worked →</a></aside>
</div>
<div class="wrap"><form class="challenge" id="challengeForm">
 <label for="challengeInput">Or start with your own challenge</label>
 <textarea id="challengeInput" rows="2" placeholder="e.g. My students understand the rule but freeze when they have to speak."></textarea>
 <p style="margin-top:.75rem"><button class="btn" type="submit">Start from my evidence</button>
 <span class="muted small">Stays on this device in the working site.</span></p></form></div></section>
<section class="section"><div class="wrap"><h2>One cycle, eight stages</h2>
 <p class="measure muted">Every course and pathway repeats the same professional learning cycle, so progress compounds instead of restarting.</p>
 ${cycleHtml()}</div></section>
<section class="section" style="padding-top:0"><div class="wrap grid-3">
 <div><h2>Explore</h2><ul class="rows">
  <li><div><h3><a href="#academy">Academy</a></h3><p>Twenty-one disciplines, one map of what a language teacher can learn.</p></div></li>
  <li><div><h3><a href="#knowledge">Knowledge</a></h3><p>Core concepts and how they connect, each leading to a course.</p></div></li>
  <li><div><h3><a href="#library">Library</a></h3><p>Short courses you can read now, each ending in a practice task.</p></div></li></ul></div>
 <div><h2>Develop</h2><ul class="rows">
  <li><div><h3><a href="#pathways">Pathways</a></h3><p>Turn classroom evidence into a confirmed next step.</p></div></li>
  <li><div><h3><a href="#studio">Studio</a></h3><p>Practice tasks for your next lesson. Design tools in preparation.</p></div></li>
  <li><div><h3><a href="#assessment">Assessment</a></h3><p>Your shortfalls and progress, by dimension — never a rank.</p></div></li></ul></div>
 <div><h2>Connect &amp; Reflect</h2><ul class="rows">
  <li><div><h3><a href="#community">Community</a></h3><p>Another viewpoint on your case. Human community in preparation.</p></div></li>
  <li><div><h3><a href="#portfolio">Portfolio</a></h3><p>Your record, on your device, exportable at any time.</p></div></li></ul></div>
</div></section>`;},

academy(){const groups=AREAS.map((a,i)=>`
 <div class="area-head"><h2>${a[0]}</h2><span class="zh muted" lang="zh-Hant">${a[1]}</span></div>
 <ul class="rows">${DISCIPLINES.filter(d=>d[3]===i).map(d=>`<li>
   <div><span class="id">${d[0]}</span><h3>${d[1]} <span class="zh muted" lang="zh-Hant">${d[2]}</span></h3></div>
   ${NO_COURSE.has(d[0])?`<span class="meta">In preparation or under review · <a href="#knowledge">read its concepts first</a></span>`
     :`<span class="meta"><a href="#library">See its courses →</a></span>`}</li>`).join("")}</ul>`).join("");
 return head("Explore › Academy","Academy","Twenty-one core disciplines in five areas — a knowledge skeleton, not a fixed order. Enter where your evidence points.")
 +`<div class="wrap section-tight"><div class="notice"><strong>Start here:</strong> <a href="#library">Backward Design for Language Teachers</a> <span class="zh" lang="zh-Hant">逆向設計</span> — the complete example course: desired results, acceptable evidence, then the learning plan.</div>${groups}
 <p style="margin-top:2rem">Not sure where to begin? <a href="#pathways">Work the example case</a> or start from your own classroom evidence.</p></div>`;},

knowledge(){return head("Explore › Knowledge","Knowledge","Core concepts, what they connect to, and the course that teaches each one. Search, or filter by discipline.")
 +`<div class="wrap section-tight">
 <form class="filters" id="knFilters">
  <div><label for="knSearch">Search concepts</label><input type="search" id="knSearch" placeholder="e.g. transfer, feedback, 遷移"></div>
  <div><label for="knDisc">Discipline</label><select id="knDisc"><option value="">All disciplines</option>
  ${DISCIPLINES.map(d=>`<option value="${d[0]}">${d[0]} ${d[1]}</option>`).join("")}</select></div>
  <label class="check"><input type="checkbox" id="knCourse"> Only concepts with a course</label>
 </form>
 <p class="muted" id="knCount" role="status" aria-live="polite"></p>
 <div class="grid-2"><ul class="rows" id="knList"></ul>
 <div><div class="panel" id="knDetail" aria-live="polite"></div>
 <h2 style="margin-top:2rem">How these concepts connect</h2>
 <p class="muted small">A small, real slice of the knowledge graph, centred on Transfer of Learning.</p>
 <div class="graph-box">${graphSvg()}</div></div></div></div>`;},

library(){return head("Explore › Library","Library","Short courses you can read now — about 25–40 minutes each, every one ending in a practice task for your own classroom.")
 +`<div class="wrap section-tight">
 <div class="notice"><span class="tag">Complete example course</span>
 <h2 style="margin-top:.5rem">Backward Design for Language Teachers</h2>
 <p class="measure">Stage 1: identify desired results. Stage 2: determine acceptable evidence. Stage 3: plan the learning. Worked end to end on the grammar evidence case, so you can see the whole method before using it on your own unit.</p>
 <a class="btn btn-primary" href="#studio">Do its practice task</a></div>
 <h2>Micro-modules</h2><ul class="rows">${MODULES.map(m=>`<li><div><h3>${m[0]}</h3></div><span class="meta">${m[1]} min · <a href="#studio">practice task</a></span></li>`).join("")}</ul>
 <p class="muted" style="margin-top:1.5rem">External references appear only at the end of a course, labelled with their source. Nothing here requires an account.</p></div>`;},

pathways(){return head("Develop › Pathways","Pathways","One workspace for a growth cycle: evidence, a diagnosis you confirm or reject, a path, practice, reflection, progress.")
 +`<div class="wrap section-tight">${cycleHtml()}
 <div class="grid-2">
  <section class="panel"><p><span class="tag tag-example">Example case · illustrative</span></p>
   <h2>Recognition without use</h2>
   <p><strong>Evidence:</strong> 24 of 28 learners answered grammar selected-response items correctly; accurate use in free writing was 32%, and only 9 learners attempted the form more than once. <span class="muted">Illustrative aggregate data — not measured results, not current student data.</span></p>
   <p><strong>Diagnosis hypothesis:</strong> learners hold declarative knowledge of the rule but have not proceduralised it; practice and feedback have trained recognition more than production.</p>
   <p class="muted">A hypothesis, not a verdict — in the workspace you confirm, edit, or reject each one.</p>
   <a class="btn btn-primary" href="#assessment">See its progress view</a></section>
  <section class="quiet"><h2>Your case</h2>
   <p>Bring de-identified evidence from one lesson — counts, samples, or an observation. Your record stays on your device and can be exported or deleted at any time.</p>
   <form id="ownCase"><label for="ownEvidence" style="font-weight:600;display:block;margin-bottom:.4rem">Your classroom evidence</label>
   <textarea id="ownEvidence" rows="3" placeholder="What did learners do, under what conditions?"></textarea>
   <p style="margin-top:.75rem"><button class="btn" type="submit">Begin my cycle</button></p>
   <p class="muted small" id="ownCaseMsg" role="status"></p></form></section>
 </div>
 <h2 style="margin-top:3rem">Six ways to learn</h2>
 <p class="measure muted">The same knowledge, entered differently. Choose a mode; switch whenever your situation changes — your evidence and progress carry over.</p>
 <ul class="rows">${MODES.map(m=>`<li><div><h3>${m[0]} <span class="zh muted" lang="zh-Hant">${m[1]}</span></h3><p>${m[2]}</p></div></li>`).join("")}</ul>
 </div>`;},

studio(){return head("Develop › Studio","Studio","Practice tasks you can do in your next lesson. Each one changes a single variable, so the evidence you collect actually tells you something.")
 +`<div class="wrap section-tight"><ul class="rows">
  <li><div><h3>Offer three rehearsal routes, change nothing else</h3><p>From <em>One Lesson, Many Entry Points</em>. Count how many learners produce a target-language sentence, before and after route choice.</p></div><span class="meta">≈15 min preparation</span></li>
  <li><div><h3>Design the evidence before the activity</h3><p>From <em>Backward Design for Language Teachers</em>. Write the transfer performance first, then plan backwards.</p></div><span class="meta">Course task</span></li>
  <li><div><h3>One puzzle, one lesson, one decision</h3><p>From <em>Micro-Inquiry for Language Teachers</em>. A small inquiry you can finish this week.</p></div><span class="meta">Course task</span></li></ul>
 <div class="notice"><span class="tag tag-planned">Concept · Planned</span>
 <h2 style="margin-top:.5rem">Design tools are in preparation</h2>
 <p class="measure">A guided Backward Design workspace (Stages 1–3 with alignment checks) is planned, not built. Until it exists, the course task above is the honest route — this prototype does not pretend the tool is here.</p></div>
 </div>`;},

assessment(){const dims=[
 ["Declarative → procedural knowledge","Recognition is strong; production under writing conditions is the shortfall.",32,58,"Baseline: 32% accurate use in free writing (illustrative example). Now: guided production is improving; free-writing transfer is the next evidence to collect."],
 ["Assessment alignment","Selected-response success was read as mastery; the evidence did not match the goal.",40,65,"Now: evidence is planned from the desired performance backwards."],
 ["Scaffolding and task design","Support was removed all at once in free writing.",35,55,"Now: planning time and sentence frames are faded gradually."]];
 return head("Develop › Assessment","Assessment","Your shortfalls and your progress, dimension by dimension, against your own baseline. No total score. No ranking. AI assessment, where used, is preliminary — it does not certify competence.")
 +`<div class="wrap section-tight"><p><span class="tag tag-example">Example case · illustrative</span></p>
 ${dims.map(d=>`<section class="dim"><h2 style="font-size:1.25rem">${d[0]}</h2>
  <div class="bar-track" role="img" aria-label="Progress bar: baseline marker at ${d[2]} percent, current fill ${d[3]} percent"><div class="bar-fill" style="width:${d[3]}%"></div><div class="bar-base" style="left:${d[2]}%"></div></div>
  <p><strong>Shortfall:</strong> ${d[1]}</p><p class="muted">${d[4]}</p>
  <p><a href="#pathways">Work this dimension in a cycle</a> · <a href="#portfolio">See the evidence</a></p></section>`).join("")}
 <p class="muted" style="margin-top:1.5rem">Dimensions without evidence are not shown as zero — they appear when a cycle produces evidence for them. The gold marker is your baseline; the bar is where the latest evidence puts you. The words matter more than the bar.</p></div>`;},

portfolio(){return head("Connect & Reflect › Portfolio","Portfolio","Your learning record lives in this browser, on this device. Export it as Markdown or JSON, or delete it entirely — both are one step, always available.")
 +`<div class="wrap section-tight">
 <p><button class="btn" type="button" data-export="Markdown">Export all (Markdown)</button>
 <button class="btn" type="button" data-export="JSON">Export all (JSON)</button>
 <span class="muted small" id="exportMsg" role="status"></span></p>
 <h2 style="margin-top:2rem">Your record</h2>
 <div class="quiet"><p><strong>Nothing saved yet — and that is the honest state.</strong></p>
 <p class="measure">Records arrive when you finish a growth cycle or a practice task. The example case never writes into your portfolio. <a href="#pathways">Start a cycle</a> or <a href="#pathways">work the example first</a>.</p></div>
 <div class="notice"><span class="tag tag-planned">Concept · Planned</span>
 <p style="margin-top:.5rem"><strong>Cloud sync is planned, not available.</strong> There is no account and no server copy of your record in this prototype or the current site. Export is how you carry it between devices.</p></div>
 </div>`;},

community(){return head("Connect & Reflect › Community","Community","A human community of teachers — peer review, co-planning, shared inquiry — is in preparation. It does not exist yet, and this page will not pretend otherwise.")
 +`<div class="wrap section-tight">
 <section class="panel"><span class="tag tag-planned">Concept · Planned</span>
 <h2 style="margin-top:.5rem">What is planned</h2>
 <ul><li>Peer feedback on lesson designs, with consent per share</li>
 <li>Co-planning and professional learning circles</li>
 <li>Shared, de-identified classroom evidence</li></ul>
 <p class="muted">No member counts, no testimonials, no activity feed — because there are no members yet.</p></section>
 <section style="margin-top:2.5rem"><h2>What you can do now: another viewpoint</h2>
 <p class="measure">Share a de-identified case summary — only after previewing exactly what would be sent, and only with your consent each time — and receive a different reading of it from an AI agent. It is not a person and not a score. In the current preview, nothing leaves your browser.</p>
 <p><a class="btn" href="#pathways">Prepare a case first</a></p></section></div>`;},

assistant(){return head("Support layer","AI learning support","AI here is a support layer across every step — tutor, coach, assessor, researcher — never the product itself. The core course path works fully without it.")
 +`<div class="wrap section-tight grid-2">
  <div><h2>How it behaves</h2><ul>
   <li>Diagnosis arrives as hypotheses you confirm, edit, or reject.</li>
   <li>Drafts enter your workspace as drafts; nothing is saved without you.</li>
   <li>Assessment help is preliminary and never ranks or certifies you.</li>
   <li>Every panel offers the non-AI route beside the AI one.</li></ul></div>
  <div class="quiet"><h2>Bring your own key</h2>
   <p>You supply your own provider key (BYOK). It is kept for the browsing session only, never exported, and never shared. This prototype connects to no model.</p>
   <p><button class="btn btn-primary" type="button" id="openAssistant2">Open the prototype panel</button></p></div>
 </div>`;}
};

function graphSvg(){
 const pos={"KN-TRANSFER":[330,120],"KN-RETRIEVAL-PRACTICE":[90,40],"KN-DECLARATIVE-PROCEDURAL":[90,120],
 "KN-BACKWARD-DESIGN":[90,200],"KN-FORMATIVE-ASSESSMENT":[560,60],"KN-COGNITIVE-LOAD":[470,200],"KN-SCAFFOLDING":[620,200]};
 const name=id=>NODES.find(n=>n[0]===id)[1];
 const lines=EDGES.map(e=>{const a=pos[e[0]],b=pos[e[1]];
  return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#789b89" stroke-width="2"/>
  <text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2-6}" font-size="11" fill="#53615c" text-anchor="middle">${e[2]}</text>`;}).join("");
 const dots=Object.entries(pos).map(([id,p])=>`<circle cx="${p[0]}" cy="${p[1]}" r="${id==="KN-TRANSFER"?9:6}" fill="#f5f6f2" stroke="#214b40" stroke-width="2.5"/>
  <text x="${p[0]}" y="${p[1]+26}" font-size="12" font-weight="${id==="KN-TRANSFER"?"700":"400"}" fill="#232c29" text-anchor="middle">${name(id)}</text>`).join("");
 return `<svg viewBox="0 0 720 260" width="720" height="260" role="img" aria-label="Knowledge graph slice: Retrieval Practice supports Transfer; Declarative and Procedural Knowledge is a prerequisite; Backward Design applies to Transfer; Formative Assessment assesses Transfer; Cognitive Load applies to Scaffolding.">${lines}${dots}</svg>`;
}
function renderKnowledge(){
 const q=document.getElementById("knSearch").value.trim().toLowerCase();
 const disc=document.getElementById("knDisc").value;
 const only=document.getElementById("knCourse").checked;
 const hits=NODES.filter(n=>(!q||(n[1]+n[2]).toLowerCase().includes(q))&&(!disc||n[3]===disc)&&(!only||n[5]));
 document.getElementById("knCount").textContent=hits.length+" concept"+(hits.length===1?"":"s")+" shown (prototype subset of the full graph).";
 document.getElementById("knList").innerHTML=hits.length?hits.map(n=>`<li><div><span class="id">${n[0]} · ${n[3]}</span>
  <h3><button type="button" class="kn-pick" data-id="${n[0]}" style="background:none;border:0;padding:0;font:inherit;color:#214b40;cursor:pointer;text-align:left">${n[1]} <span class="zh" lang="zh-Hant">${n[2]}</span></button></h3></div>
  <span class="meta">${n[5]?"Has a course":"No course yet"}</span></li>`).join("")
  :`<li><div><h3>No concepts match</h3><p>Clear the search or widen the filter.</p></div></li>`;
 document.querySelectorAll(".kn-pick").forEach(b=>b.addEventListener("click",()=>showNode(b.dataset.id)));
}
function showNode(id){const n=NODES.find(x=>x[0]===id);if(!n)return;
 const rel=EDGES.filter(e=>e[0]===id||e[1]===id).map(e=>`<li>${NODES.find(x=>x[0]===e[0])[1]} —<em>${e[2]}</em>→ ${NODES.find(x=>x[0]===e[1])[1]}</li>`).join("");
 document.getElementById("knDetail").innerHTML=`<span class="id">${n[0]} · ${n[3]}</span>
 <h2>${n[1]}</h2><p class="zh" lang="zh-Hant">${n[2]}</p>
 ${n[4]?`<p class="zh" lang="zh-Hant">${n[4]}</p>`:`<p class="muted">Definition in the full knowledge graph.</p>`}
 ${n[5]?`<p><strong>Taught in:</strong> <a href="#library">${n[5]}</a></p>`
      :`<p class="muted">No dedicated course yet. The nearest route is a related concept above.</p>`}
 ${rel?`<p><strong>Connections</strong></p><ul>${rel}</ul>`:""}`;
}
const CONTEXT={home:"Home · general consultation",academy:"Academy",knowledge:"Knowledge",library:"Library",
pathways:"Pathways · diagnosis step",studio:"Studio · practice task",assessment:"Assessment",
portfolio:"Portfolio",community:"Community",assistant:"AI learning support"};
function route(){
 const view=(location.hash.replace("#","")||"home").split("/")[0];
 const name=VIEWS[view]?view:"home";
 document.getElementById("main").innerHTML=VIEWS[name]();
 document.title="Open Educator Web — "+name[0].toUpperCase()+name.slice(1);
 document.querySelectorAll("#siteNav a").forEach(a=>a.toggleAttribute("aria-current",a.dataset.view===name));
 document.querySelectorAll("#siteNav a").forEach(a=>{if(a.dataset.view===name)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
 document.getElementById("assistantContext").textContent="Context: "+CONTEXT[name];
 document.getElementById("siteNav").classList.remove("open");
 document.getElementById("menuBtn").setAttribute("aria-expanded","false");
 window.scrollTo(0,0);
 if(name==="knowledge"){renderKnowledge();showNode("KN-TRANSFER");
  ["knSearch","knDisc","knCourse"].forEach(id=>document.getElementById(id).addEventListener("input",renderKnowledge));}
 const cf=document.getElementById("challengeForm");
 if(cf)cf.addEventListener("submit",e=>{e.preventDefault();location.hash="#pathways";});
 const oc=document.getElementById("ownCase");
 if(oc)oc.addEventListener("submit",e=>{e.preventDefault();
  document.getElementById("ownCaseMsg").textContent="Prototype: in the working site this opens your cycle at the evidence step, saved only on this device.";});
 document.querySelectorAll("[data-export]").forEach(b=>b.addEventListener("click",()=>{
  document.getElementById("exportMsg").textContent=" Prototype: nothing to export yet — your record is empty.";}));
 const oa=document.getElementById("openAssistant2");
 if(oa)oa.addEventListener("click",()=>toggleAssistant(true));
}
function toggleAssistant(open){
 const p=document.getElementById("assistantPanel");
 p.hidden=!open;
 document.getElementById("assistantOpen").setAttribute("aria-expanded",String(open));
 if(open)document.getElementById("assistantClose").focus();
 else document.getElementById("assistantOpen").focus();
}
document.getElementById("menuBtn").addEventListener("click",e=>{
 const nav=document.getElementById("siteNav");const open=nav.classList.toggle("open");
 e.currentTarget.setAttribute("aria-expanded",String(open));});
document.getElementById("assistantOpen").addEventListener("click",()=>toggleAssistant(true));
document.getElementById("assistantClose").addEventListener("click",()=>toggleAssistant(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.getElementById("assistantPanel").hidden)toggleAssistant(false);});
document.getElementById("assistantSend").addEventListener("click",()=>{
 document.getElementById("assistantReply").textContent="Prototype reply: no model is connected here. In the working site, with your own key, the assistant would answer in this context and leave any draft for you to confirm.";});
window.addEventListener("hashchange",route);
route();
