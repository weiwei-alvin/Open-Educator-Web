// Site language: English by default (the review path is unchanged), with a
// Traditional Chinese mode remembered in localStorage across pages.
// Translation is dictionary-based over rendered text: exact UI strings map
// to zh-Hant, templated strings go through patterns, and a MutationObserver
// covers dynamically rendered cards, consent previews, and the experiment
// designer. Teacher-entered text is never rewritten (it matches no entry).
export const LANG_KEY = "oew-lang";
export const ZH = {
  "Open Educator Web helps teachers work through one classroom problem at a time.": "Open Educator Web 陪老師一次解決一個課堂問題。",
  "See how it works": "看看怎麼用",
  "How Open Educator Web works": "Open Educator Web 怎麼用",
  "Start with one sentence": "先寫一句話",
  "Say what happens in your class. You don’t need an account, an AI key or the right teaching term.": "說說課堂上發生什麼事。不用註冊、不用 AI 金鑰，也不必懂教學術語。",
  "Pick the cause that fits": "選出符合的原因",
  "You see common causes and one small step for your next lesson. You know your class, so you decide.": "你會看到常見原因，和下一堂課可以試的一小步。最懂這班學生的是你，所以由你決定。",
  "This site": "這個網站",
  "Your OK": "你同意",
  "Open Stack": "Open Stack",
  "Say yes, and another site helps": "你同意，另一個網站才來幫忙",
  "With your OK, we look for materials in Open Stack, our open library on its own site. That is the open web we mean: sites that help each other, with you in charge.": "你同意後，我們才去 Open Stack 找教材，那是我們另外架設的開放書庫。這就是我們說的開放網路：網站互相幫忙，由你作主。",
  "One small step": "一個小步驟",
  "Materials, with their source": "標明出處的教材",
  "A way to tell if it helped": "判斷有沒有效的方法",
  "Try it in your next lesson": "下一堂課就試試看",
  "Watch what your students do, then keep the change, adjust it or drop it.": "看學生的反應，再決定保留、調整或放棄。",
  "Write my sentence": "寫下我的句子",
  "Next": "下一步",
  "Close": "關閉",
  "This material is written in Chinese.": "這份教材以中文撰寫。",
  "They know the rule but can't recall it while writing.": "認得文法，但寫的時候想不起來。",
  "Writing gives them no cues, so they avoid the grammar.": "寫作時沒有線索，乾脆避開這個文法。",
  "They practice choosing answers, not writing and revising.": "平常只練選，很少練寫和改。",
  "Swap five minutes of multiple choice for combining sentences with this grammar.": "拿掉五分鐘選擇題，改成用這個文法合併句子。",
  "Before writing, give one minute to plan and two optional sentence frames.": "寫作前先給一分鐘想，再給兩句可用可不用的句型框架。",
  "After writing, leave time to fix just this one grammar point.": "寫完留一點時間，只改這一個文法。",
  "On a new topic, count how often students try this grammar and how often they get it right.": "換個新題目，數一數學生用了幾次這個文法、用對幾次。",
  "They reread the list but rarely recall words from memory.": "一直看單字表，很少遮住答案自己想。",
  "They study words once and don't come back to them.": "背過一次，之後沒有再碰。",
  "They memorize translations, not words in real sentences.": "只背翻譯，沒有放進真正的句子裡。",
  "Hide the word list. Ask students to recall five words first.": "遮住單字表，請學生先回想五個字，再對答案。",
  "Quiz the same five words tomorrow, then again in a week.": "同樣五個字，明天考一次，一週後再考一次。",
  "Ask each student to write five new sentences about their own life.": "請每位學生寫五個跟自己生活有關的新句子。",
  "Count how many words they recall now, then again in a week. Use your own class's numbers.": "數一數現在記得幾個字，一週後再數一次。請用自己班上的數字。",
  "They can finish the task without saying anything.": "不說話也能完成任務。",
  "They have to speak before they've had time to think.": "還沒想好，就要開口。",
  "They're afraid of being corrected in front of everyone.": "怕在大家面前被糾正。",
  "Make one student the speaker and one the summarizer. Swap after two minutes.": "一個人說，一個人摘要，兩分鐘後交換。",
  "Give 30 quiet seconds for notes and two optional sentence starters.": "先給 30 秒安靜寫筆記，附兩個可用可不用的句子開頭。",
  "Let pairs rehearse one line together before you call on anyone.": "點人發表前，先讓兩人一起練一句話。",
  "Count the pairs who keep talking for two minutes without your help.": "數一數有幾組不用你幫忙，就能說滿兩分鐘。",
  "The work is already graded, so there's no time to use the comments.": "作業已經打完分數，沒有時間用上評語。",
  "There are too many corrections, so they don't know where to start.": "一次改太多錯，不知道從哪裡開始。",
  "They see the grade and stop reading.": "看到分數，就不往下讀了。",
  "Set aside eight minutes in class to rewrite two sentences before you grade.": "打分數前，課堂上留八分鐘，請學生改寫兩個句子。",
  "Mark one thing to fix, and say how to fix it.": "只標一個要改的地方，並說明怎麼改。",
  "Return comments first. Share grades after students revise.": "先發評語，等學生改完再公布分數。",
  "Count how many students fix it correctly, then check the next draft for the same mistake.": "數一數有幾個人改對，再看下一份草稿有沒有同樣的錯。",
  "My students pass grammar tests but slip up in writing": "我的學生文法考得好，寫作卻用不出來",
  "pass grammar tests but slip up in writing": "文法考得好，寫作卻用不出來",
  "My students forget new words by the next day": "我的學生背了單字，隔天就忘",
  "forget new words by the next day": "背了單字，隔天就忘",
  "Get one small step for your next lesson. If you agree, we’ll look for ready-made materials too. Free, no sign-up.": "先帶走下一堂課能試的一小步。你同意後，再去教材庫找現成教材。免費，不用註冊。",
  "Make it sound like your class. Leave out student names. Your words stay in this browser.": "改成你班上的情況。別寫學生姓名。你寫的只留在這個瀏覽器。",
  "Or start with a common one": "或選一個常見情況",
  "This site’s assistant. It helps you name the problem.": "這個網站的助理，幫你整理問題",
  "You see it all first. Nothing runs without your OK.": "你先看過內容，同意了才查",
  "Our library’s assistant. It finds ready-made materials.": "教材庫的助理，幫你找現成教材",
  "Which sounds like your class?": "哪一個最像你的班？",
  "Try this next lesson": "下一堂課，先試這一小步",
  "How to tell if it helped": "怎麼知道有沒有用？",
  "Find ready-made materials": "去教材庫找現成教材",
  "Talk it through with an assistant": "和助理聊聊你的課",
  "The conversation runs on your own AI. No AI connected? This page still works, using advice written in advance and our public materials list.": "助理對話要接上你自己的 AI。還沒接也能用：這一頁用的是預先寫好的建議和公開教材目錄。",
  "Go deeper": "想多學一點",
  "Short courses, each marked with its review status.": "短課，每門都標明審查狀態。",
  "The reasons behind good teaching choices.": "查教學背後的道理。",
  "Plan a unit backward from the result you want.": "從成果倒推，排好一個單元。",
  "None of these? Pick another topic": "都不像？換一個類型看看",
  "May we check our library for you?": "要我們去教材庫幫你找一份現成教材嗎？",
  "We’ll look for something you can use as is, with its source and license. Nothing runs until you say yes.": "圖書館員能幫你找一份能直接用的教材，附上來源和授權。你說好之前，什麼都不會查。",
  "No, thanks": "不用了",
  "Yes, check the library": "好，去教材庫找",
  "1. Your next step": "1. 你的下一小步",
  "3. What we found": "3. 教材庫找到的教材",
  "Swap five minutes of multiple-choice for joining short sentences with the target grammar.": "拿掉五分鐘選擇題，改成用這個文法合併句子。",
  "Give a minute to plan and two sentence frames students can drop, then let them write.": "寫作前先給一點時間想，再給兩句可以拿掉的句型框架。",
  "Leave time after writing to fix this one grammar point only.": "寫完留一點時間，只改這一個文法。",
  "On a new topic without the frames, count how many times students try this grammar and how many are right.": "換個新題目、不給框架，數一數學生用了幾次這個文法、用對幾次。",
  "Stuck in class?": "課卡住了？",
  "Finish this sentence.": "把這句話填完。",
  "Leave with one small step for your next lesson. Then, only if you agree, we look for ready-made materials. Free, no sign-up.": "先帶走下一堂課能試的一小步。你同意後，再去教材庫找現成教材。免費，不用註冊。",
  "My students": "我的學生",
  "write what happens in your class": "在這裡寫下你班上的情況",
  "Tap the box and change it to your class. No student names. What you write stays in this browser.": "點一下框框，改成你班上的情況。別寫學生姓名。你寫的只留在這個瀏覽器。",
  "Or pick a common one:": "或選一個常見情況：",
  "forget words the day after learning them": "背了單字，隔天就忘",
  "pass the grammar test, but can't use it in writing": "文法考得好，寫作卻用不出來",
  "stay quiet in group work": "分組活動時不開口",
  "ignore my feedback": "不看我寫的評語",
  "My students pass the grammar test, but can't use it in writing": "我的學生文法考得好，寫作卻用不出來",
  "Who your problem passes through": "你的問題會經過誰",
  "Your next small step": "你的下一小步",
  "Want to talk it through with an assistant?": "想和助理聊聊你的課？",
  "The conversation runs on your own AI. Not connected yet? This page still works: it uses suggestions written in advance and checks the public materials list in your browser.": "助理對話要接上你自己的 AI。還沒接也能用：這一頁用的是預先寫好的建議，並在你的瀏覽器裡比對公開教材目錄。",
  "Connect my AI": "接上我的 AI",
  "Want to go further? Start here": "想多學一點，從這裡走",
  "Short courses, each showing its review status.": "短課，每門都標明審查狀態。",
  "Look up the reasons behind a teaching choice.": "查教學背後的道理。",
  "Plan a unit backwards from the result you want.": "從成果倒推，排好一個單元。",
  "Change the wording or add a note": "用自己的話改，或補充班上情況",
  "See the full activity": "看完整做法",
  "Look for ready-made materials →": "去教材庫找現成教材 →",
  "e.g., 28 learners, 45-minute lesson, no tech in classroom": "例如：28 人、一堂 45 分鐘、教室沒有設備",
  "Step 2 of 3 · Your OK comes first": "第 2／3 步 · 先經過你同意",
  "Materials library: Open Stack": "教材庫：Open Stack",
  "1. Your next small step": "1. 你的下一小步",
  "2. Your OK": "2. 你同意",
  "✎ Finish this sentence: My students…": "✎ 把這句話填完：我的學生……",
  "Tap the sentence to change it to your situation (no student names). What you write stays in this browser.": "點這裡改成你的情況（別寫學生姓名）。你寫的只留在這個瀏覽器。",
  "My students forget words the day after learning them.": "我的學生背了單字，隔天就忘。",
  "My students forget words the day after learning them": "我的學生背了單字，隔天就忘",
  "Show me one small step": "給我下一堂課的一小步",
  "Or start from a common sentence": "或從一句常見的開始",
  "My students stay quiet in group work": "我的學生分組活動時不開口",
  "My students ignore my feedback": "我的學生不看我寫的評語",
  "Growth partner": "成長夥伴",
  "This site's assistant — helps sort out your problem": "這個網站的助理，幫你整理問題",
  "You": "你",
  "You see everything first; nothing is checked without your OK": "你先看過內容，同意了才查",
  "Librarian": "圖書館員",
  "The assistant at our materials library — finds a ready-made resource": "教材庫的助理，幫你找現成教材",
  "Which one sounds most like your class?": "哪一個最像你的班？",
  "1. Which one sounds most like your class?": "1. 哪一個最像你的班？",
  "2. Try this next lesson": "2. 下一堂課先試這一步",
  "3. Materials from the library": "3. 教材庫找到的教材",
  "Step 1 of 3": "第 1／3 步",
  "Step 2 of 3 · Try this next lesson": "第 2／3 步 · 下一堂課先試這一步",
  "Try this one small step next lesson": "下一堂課，先試這一小步",
  "How will you know it helped?": "怎麼知道有沒有用？",
  "Step 3 of 3 · Materials from the library": "第 3／3 步 · 教材庫找到的教材",
  "What the librarian found": "圖書館員找到的",
  "We picked the most common one first — change it if it does not sound like your class.": "先幫你選了最常見的，不像你的班就改選。",
  "These are common causes we wrote in advance — no AI was called. You decide which fits your class.": "這些是預先寫好的常見原因，沒有呼叫 AI，由你判斷。",
  "Anything else about your class? (optional — no names)": "還有什麼想補充的嗎？（選填，別寫姓名）",
  "The librarian can find a resource you can use as-is, with its source and licence. Check the two columns first — nothing is checked until you say yes.": "圖書館員能幫你找一份能直接用的教材，附上來源和授權。先看左右兩欄，你說好之前什麼都不會查。",
  "Want us to look in our materials library for a ready-made resource?": "要我們去教材庫幫你找一份現成教材嗎？",
  "Open Stack is our open materials library.": "Open Stack 是我們的開放教材庫。",
  "Check the two columns first. Nothing is sent until you say yes.": "先看左右兩欄。你說好之前，什麼都不會送出。",
  "What will be used to search the materials library": "會用來去教材庫查的",
  "What will not be sent": "不會送出的",
  "Your note": "你寫的備註",
  "Skills to strengthen": "想加強的能力",
  "Your name and school": "你的名字和學校",
  "Student names and grades": "學生的名字和成績",
  "Your AI key": "你的 AI 鑰匙",
  "These are not sent. If you wrote a name in your problem, the system stops and warns you before sending.": "這些不會被送出；如果你在問題裡寫了名字，系統會先攔下來提醒你。",
  "Technical details (you can skip this)": "技術細節（可不看）",
  "Yes, look in the library": "好，去教材庫找",
  "Looking in the library…": "正在教材庫裡找……",
  "No, I'll look myself": "不要，我自己找",
  "Memory retrieval": "記憶提取",
  "Input interaction output": "輸入、互動與產出",
  "No budget for training? That's fine. Describe one moment that isn't working, pick what might be behind it, and leave with a step you can actually try. Free, no sign-up.": "沒預算上研習也沒關係。說一個課堂上不順的時刻，選選問題可能出在哪，帶走一個真的能試的下一步。免費，不用註冊。",
  "Not to make AI a better teacher — to give every teacher a real chance to become one.": "不是讓 AI 成為更好的老師，而是讓每位老師都有機會成為更好的老師。",
  "Free · no sign-up needed": "免費 · 免註冊",
  "Privacy check: passed — your information has not been sent anywhere.": "隱私檢查：通過，你的資料沒有送出。",
  "Privacy check: passed — your information has not been sent anywhere yet.": "隱私檢查：通過，你的資料還沒有送出。",
  "1. Where is your class stuck?": "1. 你的課堂卡在哪？",
  "2. Check before anything is sent": "2. 送出前先確認",
  "3. Your next steps": "3. 你的下一步",
  "Step 2 of 3 · Before anything is sent": "第 2／3 步 · 送出前先確認",
  "Check what would be sent, then decide": "先看會送出什麼，再決定",
  "Partner site address (advanced)": "合作網站網址（進階）",
  "Technical details (exact data)": "技術細節（確切資料）",
  "You said no — nothing was sent.": "你說不要——什麼都沒有送出。",
  "Could not reach the partner site — your answers are saved on this device.": "連不上合作網站——你的答案已存在這台裝置。",
  "Yes, show my next steps": "好，給我下一步",
  "Finding your next steps…": "正在找你的下一步……",
  "No, do not send": "不要送出",
  "Step 3 of 3 · Your next steps": "第 3／3 步 · 你的下一步",
  "Prepared suggestion — no AI key needed": "預先準備的建議——不用 AI 金鑰",
  "Generated by your own AI for your input": "由你自己的 AI 依你的輸入生成",
  "Technical notes: how the open network works": "技術說明：開放網路如何運作",
  "Home": "首頁", "Academy": "學院", "Knowledge": "知識庫", "Studio": "設計工作室",
  "My Growth": "我的成長", "About": "關於", "AI Settings": "AI 設定", "Menu": "選單",
  "Skip to content": "跳到主要內容", "Primary": "主要導覽", "Footer": "頁尾",
  "Open Educator Web home": "Open Educator Web 首頁",
  "Empowering every educator to become a better educator.": "讓每一位教育者，都能成為更好的教育者。",
  "Public reading, no registration. Your records stay on your device until you export them.":
    "公開閱讀、免註冊。你的紀錄只存在你的裝置上，直到你主動匯出。",
  "Stuck in class? Tell us where, and try one small step in your next lesson.":
    "課卡住了？說說卡在哪，下一堂課先試這一小步。",
  "Built for educators without a PD budget. Describe one classroom bottleneck, keep full ownership of your teaching decision, and pull open peer resources across the Open Agentic Web—no account or paywall.":
    "為沒有研習預算的教育者而作。描述一個課堂瓶頸，教學決定權完全在你手上，並透過 Open Agentic Web 取用開放的合作網站資源——免帳號、無付費牆。",
  "Describe one classroom bottleneck": "描述一個課堂瓶頸",
  "e.g., My students pass grammar multiple-choice tests, but can't use the target grammar in free writing...":
    "例如：學生文法選擇題都答對，卻無法在自由寫作中使用目標文法……",
  "Build my free learning map": "建立我的免費教學建議",
  "Try a classroom bottleneck preset": "試試預設的課堂瓶頸情境",
  "They pass the grammar test, but can't use it in writing": "文法測驗答得對，寫作卻用不出來",
  "No API key needed · Full Cross-Origin Demo": "免 API 金鑰 · 完整跨來源示範",
  "My students won't speak in pair work": "學生在配對活動中不開口",
  "My feedback changes nothing": "我的回饋沒有帶來改變",
  "Two open origins, one teacher-owned workflow": "兩個開放來源，一套由教師主導的流程",
  "Open Educator Web separates your private teaching workspace from replaceable open peer nodes across the Open Agentic Web.":
    "Open Educator Web 把你的私人教學工作區，與 Open Agentic Web 上可替換的開放合作網站分開。",
  "Origin A · Teacher Workspace & Privacy Guard": "Open Educator Web · 教師工作區與隱私防護",
  "Your browser stays in control": "你的瀏覽器握有主導權",
  "Your classroom notes, working hypotheses, and optional BYOK keys stay in your browser session. A local Privacy Guard inspects and blocks emails, API keys, and identifying fields before any cross-origin request can fire.":
    "你的課堂筆記、可能原因與選用的 你自己的 AI 使用鑰匙（選填）都留在瀏覽器工作階段中。本機隱私防護會在任何跨來源請求送出前，檢查並阻擋電子郵件、API 金鑰與可識別身分的欄位。",
  "open-educator-web.pages.dev · Local drafts, Studio, My Growth, and Privacy Guard":
    "open-educator-web.pages.dev · 本機草稿、設計工作室、我的成長與隱私防護",
  "Origin B · Open Stack Library": "Open Stack · 開放教材庫",
  "Open peer catalog & second viewpoint": "開放同儕目錄與第二觀點",
  "After your explicit one-time consent, your browser pulls public micro-module metadata (14 creator-approved micro-modules) and one alternative teaching viewpoint from an independent peer origin—or any compatible peer URL you choose.":
    "經你明確的一次性同意後，瀏覽器會從獨立的合作網站（或你選擇的任何相容合作網站網址）取得公開短課程資訊（14 個經創作者核准的短課程）與一個替代教學觀點。",
  "open-stack.pages.dev · Public read-only teaching-material catalog":
    "open-stack.pages.dev · 公開唯讀教材目錄",
  "Our belief": "我們的信念",
  "Great teaching is never finished.": "好的教學，永遠沒有完成的一天。",
  "Every educator deserves the opportunity to understand, experiment, reflect, and become better — regardless of their background or resources.":
    "每一位教育者都值得擁有理解、實驗、反思與變得更好的機會——不論背景或資源如何。",
  "Discover our philosophy": "了解我們的理念",
  "A good teacher is not the one with the most certificates. It is someone who understands their learners, sets goals worth reaching, designs learning that works, looks at evidence honestly, adjusts, and keeps improving — while protecting every learner's dignity, equity, and autonomy.":
    "好老師不是證書最多的人，而是理解學習者、設定值得追求的目標、設計有效的學習、誠實面對證據、持續調整與進步的人——同時守護每位學習者的尊嚴、公平與自主。",
  "Open Educator Web is open to every educator, whatever their background or resources. You decide what to work on; nothing here ranks you, and there is no total score. AI is a partner for thinking, practice, and feedback — the teaching judgment stays yours, and the core learning path works without it.":
    "Open Educator Web 向每一位教育者開放，不論背景或資源。你決定要著力什麼；這裡不會為你排名，也沒有總分。AI 是思考、練習與回饋的夥伴——教學判斷屬於你，核心學習路徑不用 AI 也能運作。",
  "Academy — choose a topic": "學院 — 選擇主題",
  "Start anywhere — pick the topic closest to the problem you face now. There is no fixed order to follow.":
    "從任何地方開始——挑最接近你目前問題的主題，沒有固定順序。",
  "Featured courses": "精選課程", "Open course": "開啟課程",
  "Community · Not yet expert-reviewed": "社群層級 · 尚未經專家審查",
  "Community · Draft pilot · not yet expert-reviewed": "社群層級 · 草案試行 · 尚未經專家審查",
  "Contributed or drafted, not yet reviewed. Read with your own judgment.": "社群貢獻或草案，尚未審查。請以自己的判斷閱讀。",
  "How to read the course labels": "如何看課程標示",
  "Open co-creation means uneven quality, so every course shows its review status instead of pretending to be finished.": "開放共創代表品質參差，所以每門課都顯示自己的審查狀態，不假裝已經完成。",
  "courses are reviewed by the Open Educator Web editors for accuracy, sources, and license.": "課程經 Open Educator Web 編輯審查正確性、來源與授權。",
  "courses carry classroom evidence reported back by other teachers.": "課程附有其他老師回報的課堂證據。",
  "courses are contributed or drafted and not yet reviewed — read them with your own judgment. None of the current fifteen courses has had expert review yet, so none is labeled Verified.": "課程為社群貢獻或草案、尚未審查——請以自己的判斷閱讀。目前十五門課程都尚未經專家審查，所以沒有一門標示為已驗證。",
  "Open co-creation, honest labels": "開放共創，誠實標示",
  "Teachers can contribute courses here, and open contribution means uneven quality. Our answer is transparent labeling, not gatekeeping: every course shows its tier so you know what you are reading.": "老師可以在這裡貢獻課程，而開放貢獻代表品質參差。我們的答案是透明標示，不是把關封鎖：每門課都顯示自己的層級，讓你知道自己在讀什麼。",
  "Verified": "已驗證",
  "Peer-tested": "其他老師用過說有效",
  "Community": "社群層級",
  "— reviewed by the Open Educator Web editors for accuracy, sources, and license.": "——經 Open Educator Web 編輯審查正確性、來源與授權。",
  "— used by other teachers who reported classroom evidence back; the reports travel with the course.": "——其他老師實際使用並回報課堂證據；回報隨課程一起呈現。",
  "— contributed or drafted, not yet reviewed. Read with your own judgment.": "——社群貢獻或草案，尚未審查。請以自己的判斷閱讀。",
  "Contributions follow a template: learning goals, sources, and license are required fields, and incomplete submissions are returned rather than published. Errors and rights problems can be reported, and reported courses can be taken down while they are checked. Every change keeps a version history, so who changed what stays visible. A course moves up a tier only through review or classroom evidence — never just by being published. None of the current fifteen courses has had expert review or a teacher pilot yet, so none is labeled Verified; Backward Design is our draft pilot.": "貢獻須依模板填寫：學習目標、來源與授權為必填欄位，不完整的投稿會被退回而非直接發布。錯誤與權利問題可以檢舉，被檢舉的課程在查核期間可以下架。每次修改都保留版本紀錄，誰改了什麼看得見。課程只能靠審查或課堂證據升級層級——不會因為發布就升級。目前十五門課程都尚未經專家審查或教師試用，所以沒有一門標示為已驗證；逆向設計是我們的草案試行。",
  "Backward Design for Language Teachers": "語言教師的逆向設計（Backward Design for Language Teachers）",
  "Course design · about 40 min · Design a unit whose goals, evidence, and activities align — then test it in a real lesson.":
    "課程設計 · 約 40 分鐘 · 設計一個目標、證據與活動一致的單元，再到真實課堂中驗證。",
  "Grammar as a Choice, Not a Rule List: Teaching Form, Meaning, and Use Together":
    "文法是選擇，不是規則表：形式、意義與用法一起教（Grammar as a Choice）",
  "Grammar teaching · about 30 min · Help learners choose a form for a meaning, not only repeat a rule.":
    "文法教學 · 約 30 分鐘 · 幫助學習者依意義選擇形式，而不只是重複規則。",
  "Feedback Learners Can Act On": "學習者能付諸行動的回饋（Feedback Learners Can Act On）",
  "Feedback · about 30 min · Turn marked work into a next step learners actually take.":
    "回饋 · 約 30 分鐘 · 把批改過的作業變成學習者真的會走的下一步。",
  "One Lesson, Many Entry Points: Planning for Mixed-Ability Language Classes":
    "一堂課、多個入口：混程度語言班的規劃（One Lesson, Many Entry Points）",
  "Mixed-ability classes · about 30 min · Plan one lesson that learners at different levels can all enter.":
    "混程度班級 · 約 30 分鐘 · 規劃一堂不同程度的學習者都能進入的課。",
  "Find your next course": "找你的下一門課",
  "Search all fifteen courses — the Backward Design course and fourteen short courses — by topic, skill, or the time you have.":
    "依主題、技能或你有的時間，搜尋全部十五門課程——逆向設計課程與十四門短課程。",
  "Not sure where to start?": "不確定從哪裡開始？",
  "Take the two-minute check": "做兩分鐘自我檢測",
  "and get a starting point.": "取得一個起點。",
  "Diagnostic check": "診斷檢測",
  "Not sure where to start? Take the two-minute check": "不確定從哪裡開始？做兩分鐘自我檢測",
  "Eight short questions about your classroom. The result points to courses worth exploring first — a self-reflection guide, not a judgement.":
    "八個關於你課堂的短問題。結果會指出值得先探索的課程——這是自我反思的指引，不是評斷。",
  "Course": "課程",
  "Knowledge — explore concepts": "知識庫 — 探索概念",
  "Search a concept to see what it means, what it connects to, and which courses teach it.":
    "搜尋一個概念，看它的意義、與什麼相連、以及哪些課程會教它。",
  "Search": "搜尋", "Topic": "主題", "All topics": "全部主題",
  "21 disciplines": "21 個學科",
  "The professional knowledge behind the courses, grouped in five areas. Explore a discipline's concepts in the knowledge graph, or open its short courses in the Academy.":
    "課程背後的專業知識，分為五大領域。在知識圖譜中探索某學科的概念，或到學院開啟它的短課程。",
  "Explore related concepts": "探索相關概念", "See related short courses": "看相關短課程",
  "Foundations of Education": "教育基礎", "Educational Foundations": "教育學基礎", "Language Education Specialization": "語言教育專精",
  "Curriculum and Instruction": "課程與教學", "Classroom and Educational Practice": "課室與教育實踐",
  "Teacher Professionalism and Educational Governance": "教師專業與教育治理",
  "Educational Psychology": "教育心理學", "Learning Sciences": "學習科學",
  "Philosophy and Ethics of Education": "教育哲學與倫理", "English Linguistics": "英語語言學",
  "Second Language Acquisition": "第二語言習得", "Language Teaching Methodology": "語言教學法",
  "English Subject Pedagogy": "英語學科教學專業",
  "Teacher Language Proficiency and Classroom Language": "教師語言能力與課堂語言",
  "Language Testing and Assessment": "語言測驗與評量", "Curriculum Design": "課程設計",
  "Instructional Design": "教學設計", "Materials Design and Resource Development": "教材設計與資源發展",
  "Educational Assessment": "教育評量", "Digital Education and Artificial Intelligence": "數位教育與人工智慧",
  "Classroom Management and Interaction": "班級經營與課室互動",
  "Differentiation and Inclusive Education": "差異化與融合教育",
  "Teaching Practicum and Reflective Practice": "教學實習與反思實踐",
  "Educational Research Methods": "教育研究方法",
  "Educational Policy, Law, and Student Rights": "教育政策、法規與學生權益",
  "Professional Relationships, Career, and Teacher Wellbeing": "教師專業關係、職涯與福祉",
  "Studio — design and practise": "設計工作室 — 設計與練習",
  "Turn knowledge into a teaching design: plan one unit backwards — results, evidence, then activities — check the alignment, save it on this device, and export it for your records.":
    "把知識變成教學設計：逆向規劃一個單元——先成果、再證據、後活動——檢查一致性，存在這台裝置上，並匯出留存。",
  "My Growth — your professional growth record": "我的成長 — 你的專業成長紀錄",
  "This is your own growth record, not a résumé: your saved growth cycles, course progress, and Studio designs, gathered from this device only. Progress is shown against your own baseline, dimension by dimension.":
    "這是你自己的成長紀錄，不是履歷：你儲存的成長循環、課程進度與設計工作室作品，都只彙整自這台裝置。進步以你自己的基準逐面向呈現。",
  "Pathways — start a growth cycle": "學習路徑 — 開始一個成長循環",
  "Choose how you want to learn today. Every route uses the same courses and workspace; you can switch routes at any time.":
    "選擇你今天想怎麼學。每條路徑都使用相同的課程與工作區，隨時可以切換。",
  "Structured": "系統化研修", "Competency-based": "能力本位研修", "Just-in-time": "即時需求學習",
  "Project-based": "專案導向學習", "Self-directed inquiry": "自主探究學習", "Collaborative": "協作學習",
  "Build professional knowledge step by step across the disciplines.": "跨學科一步步建立專業知識。",
  "Browse the Academy": "瀏覽學院",
  "Start from a diagnosis and fill the specific shortfall the evidence shows.":
    "從診斷出發，補上證據顯示的那個具體缺口。",
  "Try the example case": "試試範例個案",
  "Start from a teaching problem you face now and find the relevant course.":
    "從你現在面對的教學問題出發，找到相關課程。",
  "Find a short course": "找一門短課程",
  "Design a unit, material, or assessment and learn by making it.": "設計一個單元、教材或評量，在實作中學習。",
  "Open the Studio task": "開啟設計工作室任務",
  "Pick a concept and trace how it connects across disciplines.": "挑一個概念，追蹤它如何跨學科相連。",
  "Start without AI": "不用 AI 開始",
  "Get another viewpoint on your challenge before you decide.": "在做決定前，先取得另一個觀點看你的挑戰。",
  "Ask for a peer viewpoint": "請求另一種教學觀點",
  "Start from what you recognise": "從你認得出的情境開始",
  "Pick the sentence closest to your classroom. Each one leads to a course, a short check, or a growth cycle — no need to know the theory names first. See":
    "挑最接近你課堂的那句話。每一句都會通往一門課程、一個短檢測或一個成長循環——不需要先知道理論名稱。見",
  "Assessment": "評量", "the two-minute check": "兩分鐘自我檢測",
  "My classroom, without AI": "我的課堂，不用 AI",
  "Use anonymous group observations only. No messages are sent to an AI or peer.":
    "只使用去識別化的整體觀察。不會傳送任何訊息給 AI 或同儕。",
  "Try an example case": "試試範例個案", "— no API key required": "— 免 API 金鑰",
  "Work through a complete growth cycle: evidence, hypotheses you confirm or reject, a course, a one-lesson experiment, second evidence, and your shortfalls and progress.":
    "完整走完一個成長循環：證據、由你確認或推翻的假設、一門課程、一堂課的實驗、第二次證據，以及你的缺口與進步。",
  "Example case with illustrative aggregate data.": "範例個案，使用示意性的整體資料。",
  "Nothing here calls an LLM provider. For your own evidence, use the self-directed form above.":
    "這裡不會呼叫任何 LLM 服務。要處理你自己的證據，請用上方的自主探究表單。",
  "AI Settings — start a growth cycle with your own classroom evidence":
    "AI 設定 — 用你自己的課堂證據開始成長循環",
  "Bring a real teaching challenge and de-identified classroom evidence. The assistant uses your own API key, so your cycle stays yours; it is separate from the example case above.":
    "帶來一個真實的教學挑戰與去識別化的課堂證據。助理使用你自己的 API 金鑰，所以循環屬於你；它與上方的範例個案分開。",
  "Your messages and this page's data go to the LLM provider you choose in Assistant settings. Do not enter student names or other identifying information. You confirm saving a growth cycle before it happens.":
    "你的訊息與本頁資料會送往你在助理設定中選擇的 LLM 服務。請勿輸入學生姓名或其他可識別資訊。儲存成長循環前會先經你確認。",
  "Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.":
    "正在連接助理……如果這則訊息一直存在，表示助理無法載入。你仍可直接使用本頁。",
  "Assistant settings — AI provider and model": "助理設定 — AI 服務與模型",
  "Connect your AI in three steps": "三步連接你的 AI",
  "You do not need an account on this site. Bring a key from an AI service below, and the assistant runs on your own key. Your key is stored only in this browser tab's sessionStorage and is cleared when you close the tab.": "你不需要在這個網站註冊帳號。帶一把下方 AI 服務的金鑰，助理就會用你自己的金鑰運作。金鑰只存在這個瀏覽器分頁的 sessionStorage，關閉分頁即清除。",
  "Step 1 · Choose an AI service": "第 1 步 · 選擇 AI 服務",
  "Step 2 · Paste your API key": "第 2 步 · 貼上你自己的 AI 使用鑰匙（選填）",
  "Step 3 · Choose a model": "第 3 步 · 選擇模型",
  "Recommended": "推薦",
  "The default service for this site. Sign in, create a key, and paste it in Step 2.": "這個網站的預設服務。登入、建立金鑰，再到第 2 步貼上。",
  "Get an Otari key": "取得 Otari 金鑰",
  "One key for many models, with a free model option. Create a key, then paste it in Step 2.": "一把金鑰使用多種模型，並有免費模型選項。建立金鑰後到第 2 步貼上。",
  "Get an OpenRouter key": "取得 OpenRouter 金鑰",
  "Use your Ollama Cloud key. Requests go through this site's own same-origin endpoint (/api/ollama), which only forwards them to Ollama; your key is stored only in this tab's sessionStorage.": "使用你的 Ollama Cloud 金鑰。請求經本站同源端點（/api/ollama）轉送，只會轉送到 Ollama；金鑰只存在這個分頁的 sessionStorage。",
  "Get an Ollama Cloud key": "取得 Ollama Cloud 金鑰",
  "Custom service": "自訂服務",
  "Any OpenAI-compatible service you already use. You will enter its address below.": "你已在使用的任何 OpenAI 相容服務，稍後在下方輸入它的地址。",
  "Service address": "服務地址",
  "API key": "你自己的 AI 使用鑰匙（選填）",
  "Paste your API key here": "把 API 金鑰貼在這裡",
  "Show": "顯示",
  "Hide": "隱藏",
  "Test connection": "測試連線",
  "The key goes only to the service you chose, never to this site's server. Testing sends one small request to that service.": "金鑰只會送往你選擇的服務，絕不送到這個網站的伺服器。測試會向該服務送出一個小請求。",
  "Another model": "其他模型",
  "Type a model name": "輸入模型名稱",
  "Save and start using AI": "儲存並開始使用 AI",
  "Saving stores the key, service, and model in this tab's sessionStorage only. Close the tab and they are gone; use Clear saved key above to remove them now.": "儲存後，金鑰、服務與模型只存在這個分頁的 sessionStorage。關閉分頁即消失；也可按上方「清除已儲存金鑰」立即移除。",
  "Connected": "已連線",
  "Saved in this tab": "已儲存在這個分頁",
  "Clear saved key": "清除已儲存金鑰",
  "Paste your API key first.": "請先貼上你的 API 金鑰。",
  "Enter the service address first (it starts with https://).": "請先輸入服務地址（以 https:// 開頭）。",
  "Choose or type a model name first.": "請先選擇或輸入模型名稱。",
  "Testing connection…": "正在測試連線……",
  "Could not reach the service. Check the address and your connection, then try again.": "無法連上該服務。請檢查地址與網路連線，再試一次。",
  "Saved. Reloading so the assistant uses this setup…": "已儲存。正在重新載入，讓助理使用這組設定……",
  "Academy — Open Educator Web": "學院 — Open Educator Web",
  "Knowledge — Open Educator Web": "知識庫 — Open Educator Web",
  "Studio — Open Educator Web": "設計工作室 — Open Educator Web",
  "My Growth — Open Educator Web": "我的成長 — Open Educator Web",
  "About — Open Educator Web": "關於 — Open Educator Web",
  "AI Settings — Open Educator Web": "AI 設定 — Open Educator Web",
  "Open Educator Web — Empowering every educator to become a better educator":
    "Open Educator Web — 讓每一位教育者，都能成為更好的教育者",
  "Your next steps": "你的下一步",
  "Step 1 of 3 · Teacher ownership": "第 1／3 步 · 教師主導",
  "Where do you think the problem might be?": "你覺得問題可能出在哪？",
  "Classroom bottleneck:": "課堂瓶頸：", "Evidence snapshot": "課堂觀察紀錄",
  "Select and edit one working hypothesis": "選擇並修改一個可能原因",
  "Say it in your own words": "用你自己的話改一改",
  "Initial classroom note (optional — de-identified only, no names or keys)":
    "初步課堂筆記（選填——只寫去識別化內容，不要姓名或金鑰）",
  "Continue to Peer Consent Card →": "繼續到合作網站同意卡 →",
  "Step 2 of 3 · Cross-Origin Consent Card": "第 2／3 步 · 跨來源同意卡",
  "Inspect & approve what leaves Origin A": "檢查並核准什麼會離開Open Educator Web",
  "See exactly what would be shared before anything is sent. Nothing leaves this browser until you consent, and consent covers one attempt only.":
    "在任何東西送出前，先看清楚會分享什麼。未經你同意，什麼都不會離開這個瀏覽器；同意只涵蓋這一次嘗試。",
  "Open Stack Library URL (Origin B)": "開放教材庫網址（Open Stack）",
  "Approve & Build Learning Map": "核准並建立教學建議",
  "Decline (zero fetch)": "拒絕（不送出任何請求）",
  "← Back to Step 1": "← 回到第 1 步", "← Change my pick": "← 回去改我選的原因",
  "Your bottleneck, hypothesis, and notes stay on this device only. You can revise Step 1 or approve later.":
    "你的瓶頸、假設與筆記只留在這台裝置上。你可以修改第 1 步，或稍後再核准。",
  "Peer request declined — zero network requests were sent.": "已拒絕同儕請求——未送出任何網路請求。",
  "Fetching peer resources…": "正在取得合作網站資源……",
  "Peer fetch unavailable — your draft is preserved locally.": "無法取得合作網站資源——你的草稿已保存在本機。",
  "Card 1 · A ready-made resource": "卡片 1 · 一份現成教材",
  "Card 3 · Try this next lesson": "卡片 3 · 下一堂課先試這個",
  "Open this resource": "打開這份教材",
  "Describe it again": "重新描述",
  "Pick the one that sounds most like your class": "選一個最像你班上情況的",
  "Materials library address (advanced)": "教材庫網址（進階）",
  "No matching material in our library yet for this problem. We would rather say so than hand you something off-topic — Card 3 still gives you a small step to try.": "教材庫裡還沒有對應這個問題的教材。我們寧可明說，也不硬塞一份文不對題的給你——卡片 3 還是會給你下一堂課能試的一小步。",
  "We looked, and there is no matching material yet. Nothing was made up to fill this card.": "我們查過了，目前還沒有對應的教材。這張卡不會用編造的內容充數。",
  "None of these fit? Pick another type:": "都不像？換一個類型看看：",
  "Card 2 · From our materials library": "卡片 2 · 教材庫裡找到的",
  "Open Stack Librarian": "Open Stack 開放書庫圖書館員",
  "Card 3 · Next-Lesson Experiment": "卡片 3 · 下一堂課實驗",
  "Open micro-module in Academy": "在學院開啟短課程", "Open experiment designer": "開啟實驗設計",
  "Export Markdown": "下載成文件", "Export JSON": "匯出 JSON",
  "AI does not decide for you.": "AI 不替你做決定。",
  "Deterministic Peer Protocol Demo (No API Key Required)": "本機示範建議（不需 AI 使用鑰匙）",
  "BYOK Session Key Detected · Deterministic Peer Protocol Preview":
    "偵測到 你自己的 AI 使用鑰匙 · 規則式同儕協定預覽",
  "Your AI (BYOK) · Live diagnosis generated for your input":
    "你的 AI· 依你的輸入即時產生的診斷",
  "Free AI diagnosis (Cloudflare Workers AI) · Generated for your input":
    "免費 AI 診斷（Cloudflare Workers AI）· 依你的輸入產生",
  "Diagnosing your bottleneck": "正在診斷你的瓶頸",
  "Preset case (GUIDED_DEMO) · Illustrative aggregate evidence: 24/28 (86%) multiple-choice accuracy vs. 32% free-writing accuracy.": "預設案例（GUIDED_DEMO）· 示意彙總證據：選擇題正確率 24/28（86%）對自由寫作正確率 32%。",
  "My students pass grammar multiple-choice tests (24/28, 86%), but accurate use of the target grammar drops to 32% in free writing.": "我的學生文法選擇題考得很好（24/28，86%），但自由寫作中目標文法的正確使用降到 32%。",
  "24/28 learners (86%) answered grammar multiple-choice items correctly.": "24/28 位學習者（86%）答對文法選擇題。",
  "9/28 attempted the target structure more than once; most avoided it.": "9/28 位學習者嘗試該結構超過一次；多數人迴避。",
  "The free-writing task removes the cues present in multiple-choice items and provides no planning or language scaffold, so cognitive load and avoidance suppress accurate target-grammar use.": "寫作時沒有線索，乾脆避開：選擇題有選項可看，寫作時沒有提示，也沒有時間先想。",
  "Keep the writing goal, add brief planning time and a removable sentence-frame scaffold, then compare attempt rate and accurate use with the baseline.": "保留寫作目標，加入短暫規劃時間與可移除的句子框架支架，再與基線比較嘗試率與正確使用率。",
  "Guided sentence-combining with a removable writing frame": "引導式合併句子，附可移除的寫作框架",
  "Offer a removable two-sentence frame during a 10-minute free-writing task so learners plan content and form together.": "在 10 分鐘自由寫作任務中提供可移除的兩句框架，讓學習者同時規劃內容與形式。",
  "Compare baseline (24/28 = 86% multiple-choice vs. 32% free writing) against next-lesson attempt rate and accurate-use rate on a fresh prompt with the frame removed — no AI needed.": "在新題目、移除框架下，比較基線（24/28＝86% 選擇題對 32% 自由寫作）與下一堂課的嘗試率和正確使用率——不需要 AI。",
  "My students won't speak in pair work — Silence in pair work, or the same few voices every time.": "我的學生配對練習不開口——配對時沉默，或每次都是同樣幾個人說話。",
  "Deterministic scaffold derived from NEEDS (students-not-speaking).": "由 NEEDS（students-not-speaking）衍生的確定性支架。",
  "Assign Speaker A / Listener-Summarizer B roles with a 2-minute switch and tally active target-language pairs.": "分成說的人和摘要的人，兩分鐘後交換，數一數有幾組真的用英語說。",
  "Count how many pairs sustain target-language turns for two full minutes without teacher prompting, then remove sentence starters on a fresh prompt in the next lesson — no AI needed.": "數一數有幾組不用老師提醒，就能用英語說滿兩分鐘。下一堂換新題目、拿掉句子開頭，再數一次。不需要 AI。",
  "My feedback changes nothing — Learners check the grade and move on without revising.": "我的回饋沒有效果——學習者看完分數就走，不訂正。",
  "My students stay quiet in group work — Silence in pair work, or the same few voices every time.": "分組活動時，學生不開口——配對時沉默，或每次都是同樣幾個人說話。",
  "My students ignore my feedback — Learners check the grade and move on without revising.": "回饋沒人看——學習者看完分數就走，不訂正。",
  "Deterministic scaffold derived from NEEDS (feedback-ignored).": "由 NEEDS（feedback-ignored）衍生的確定性支架。",
  "Limit written feedback to one priority pattern with one action prompt and track accurate revisions.": "每份只寫一個最該改的地方，說明怎麼改，再看幾個人改對。",
  "Prewritten diagnosis tree (Lesson preparation & materials) · Deterministic local keyword matching, no AI called — change any of these to fit your class.": "預寫診斷樹（備課與教材）· 本機確定性關鍵詞比對，未呼叫 AI——都可以改成符合你班上的說法。",
  "Language class described by the teacher in their own words.": "老師以自己的話描述的語言班級。",
  "Teacher-described bottleneck only; no classroom measurements were supplied with this input.": "僅有老師描述的瓶頸；此輸入未附課堂量測資料。",
  "Preparation starts from activities or textbook pages instead of the evidence that would show the lesson goal was met, so materials multiply without a stopping rule.": "備課從活動或課本頁面開始，而不是從能顯示達成課程目標的證據開始，教材不斷增加、沒有停止規則。",
  "Consistent with the bottleneck as described; verify against your class.": "與所述瓶頸一致；請對照你的班級驗證。",
  "May not fit if your learners or setting differ — edit or pick another cause.": "若你的學習者或情境不同可能不適用——請修改或改選其他原因。",
  "Write the exit evidence first for one lesson and cut any activity that does not feed it; time your prep.": "先為一堂課寫下結尾證據，刪掉不餵養它的活動；計時你的備課。",
  "Every lesson is prepared from a blank page, so formatting and routine decisions are re-made each time instead of reused.": "每堂課都從空白頁備起，格式與例行決定每次重做而非重用。",
  "Reuse one fixed lesson template for a week and compare prep time with the previous week.": "一週重用同一個固定教案模板，與前一週比較備課時間。",
  "One lesson tries to cover too many goals, so preparation spreads thin and learners practise each goal too little.": "一堂課想涵蓋太多目標，備課分散、每個目標練習太少。",
  "Pick one goal for the next lesson, move the rest, and check exit-task completion.": "下一堂課只選一個目標，其餘移走，檢查結尾任務完成情形。",
  "Evidence-first prep with a reusable template": "證據優先備課，附可重用模板",
  "Write one sentence: what learners will produce by the end, and how you will see it.": "寫一句話：學習者結束時要產出什麼，你如何看見。",
  "Choose at most two activities that feed that evidence; reuse last lesson's template and routines.": "最多選兩個餵養該證據的活動；重用上一堂課的模板與例行流程。",
  "Time the preparation and note what you deliberately left out.": "計時備課，記下你刻意捨棄的內容。",
  "Next week, plan a new topic the same way without AI help and compare prep time and exit evidence quality.": "下週以同樣方式規劃新主題、不靠 AI，比較備課時間與結尾證據品質。",
  "Another possibility is that prep feels endless because the goal is coverage, not learning: a shorter lesson with one visible outcome can feel unfinished even when learners learned more.": "另一種可能是備課無止境因為目標是涵蓋而非學習：較短、只有一個可見成果的課，即使學習者學得更多，也可能感覺未完成。",
  "One-goal lesson canvas": "單一目標課程畫布",
  "Goal evidence at the top, two activities under it, one exit check at the bottom — nothing else enters the plan.": "目標證據在上、兩個活動在中、一個結尾檢核在下——其他都不進教案。",
  "Teachers whose preparation expands to fill every evening.": "備課膨脹到佔滿每個晚上的老師。",
  "Prewritten diagnosis tree (Mixed levels in one class) · Deterministic local keyword matching, no AI called — change any of these to fit your class.": "預寫診斷樹（同班程度落差）· 本機確定性關鍵詞比對，未呼叫 AI——都可以改成符合你班上的說法。",
  "Tasks have one entry point pitched at the middle, so stronger learners finish and wait while weaker learners cannot start.": "任務只有一個對準中間程度的入口，程度好的做完等待、程度弱的無法開始。",
  "Offer the same task with a support version and an extension version; count who starts within one minute.": "同一任務提供支援版與延伸版；計算誰在一分鐘內開始。",
  "The actual spread of levels is guessed rather than measured, so grouping and pacing miss both ends.": "程度落差是猜的而非量測的，分組與節奏兩端都錯失。",
  "Run a 5-item diagnostic across levels and compare the spread with your assumption.": "做 5 題跨程度診斷，比較落差與你的假設。",
  "Fast finishers have no meaningful next step, so their waiting becomes disruption and slows everyone else.": "先做完的學生沒有有意義的下一步，等待變成干擾、拖慢所有人。",
  "Add a standing extension task and tally disruptions during independent work.": "加入常設延伸任務，統計獨立作業時的干擾次數。",
  "One task, three entry points": "一個任務，三個入口",
  "Take tomorrow's main task and add a sentence-frame support version and an open extension version.": "拿明天的重點任務，加上句子框架支援版與開放延伸版。",
  "Let learners choose, but require everyone to attempt the core item first.": "讓學習者選擇，但要求所有人先嘗試核心題。",
  "Record who chose which version and whether they completed the core.": "記錄誰選了哪一版、是否完成核心題。",
  "On a new topic without AI-prepared versions, check whether learners still start promptly and fast finishers stay on task.": "在沒有 AI 預備版本的新主題上，檢查學習者是否仍迅速開始、先做完的是否專注。",
  "Another possibility is that the gap is partly a pacing problem: everyone doing the same thing at the same speed manufactures both boredom and falling behind.": "另一種可能是落差部分是節奏問題：所有人同時做同一件事，製造了無聊與落後。",
  "Core + support + stretch": "核心＋支援＋延伸",
  "One shared core task, optional scaffolds below it, optional stretch above it, all visible on one page.": "一個共享核心任務、下方選用支架、上方選用延伸，全部在一頁上可見。",
  "Classes spanning several proficiency levels in one room.": "同一教室跨多個程度的班級。",
  "Prewritten diagnosis tree (Classroom management & routines) · Deterministic local keyword matching, no AI called — change any of these to fit your class.": "預寫診斷樹（班級經營與例行流程）· 本機確定性關鍵詞比對，未呼叫 AI——都可以改成符合你班上的說法。",
  "Transitions and start-of-task moments have no taught routine, so each one is renegotiated and noise fills the gap.": "轉換與任務開始時刻沒有教過的例行流程，每次都要重新協商，噪音填滿空檔。",
  "Teach one 30-second start routine, practise it twice, and time how long settling takes.": "教一個 30 秒開始流程，練習兩次，計時安定下來要多久。",
  "Instructions are given while learners are still moving or talking, so half the class misses the first step and improvises.": "指示在學習者還在移動或說話時給出，半班錯過第一步、即興發揮。",
  "Give instructions only after a silent signal, then have one learner repeat step one; count on-task starts.": "等安靜訊號後才給指示，請一位學習者複述第一步；計算專注開始的人數。",
  "Rules are enforced differently day to day, so learners test boundaries to find today's line.": "規則每天執行不一，學習者試探界線找今天的底線。",
  "Pick one rule, state the consequence in advance, apply it identically for a week, and log incidents.": "選一條規則、事先說明後果、連續一週一致執行，記錄事件。",
  "One taught routine for task starts": "一個教過的任務開始流程",
  "Choose the noisiest transition and define a visible 3-step routine for it.": "選最吵的轉換時刻，為它定義可見的 3 步驟流程。",
  "Practise it once at low stakes, naming what 'ready' looks like.": "在低風險下練習一次，說清楚「準備好」長什麼樣。",
  "Use the same signal every lesson this week and time settling.": "本週每堂課用同一訊號，計時安定時間。",
  "Next week, drop the verbal reminders and see whether the routine holds on signal alone, without AI prompts.": "下週拿掉口頭提醒，看流程能否只靠訊號維持、不靠 AI 提示。",
  "Another possibility is that the behaviour is feedback about task difficulty or wait time: disruption often spikes exactly where learners are stuck or idle.": "另一種可能是行為是對任務難度或等待時間的回饋：干擾常在學習者卡住或閒置處激增。",
  "Signal, steps, start": "訊號、步驟、開始",
  "One silent signal, three posted steps, a visible timer for the first minute of work.": "一個安靜訊號、三個張貼步驟、第一分鐘工作的可見計時器。",
  "Classes where transitions and task starts dissolve into noise.": "轉換與任務開始溶解成噪音的班級。",
  "Prewritten diagnosis tree (Motivation & engagement) · Deterministic local keyword matching, no AI called — change any of these to fit your class.": "預寫診斷樹（動機與投入）· 本機確定性關鍵詞比對，未呼叫 AI——都可以改成符合你班上的說法。",
  "Learners cannot see their own progress, so effort feels pointless even when they are improving.": "學習者看不見自己的進步，即使在進步，努力也感覺沒意義。",
  "Show learners a before/after sample of their own work and ask what changed; note who re-engages.": "給學習者看自己作品的前後對照，問什麼改變了；記下誰重新投入。",
  "Tasks offer no choice of topic, product, or partner, so learners comply without investing.": "任務不提供主題、產出或夥伴選擇，學習者服從但不投入。",
  "Offer a choice between two equivalent tasks and compare completion and quality.": "提供兩個等值任務選擇，比較完成率與品質。",
  "Mistakes are corrected publicly and immediately, so the safe move is to attempt as little as possible.": "錯誤被公開立即糾正，安全做法是盡量少嘗試。",
  "Delay correction to a private written note for one task and count voluntary attempts.": "把糾正延後為私人書面筆記做一個任務，計算自願嘗試次數。",
  "Choice plus visible progress": "選擇加可見進步",
  "Offer two equivalent versions of the main task and let learners choose.": "提供重點任務的兩個等值版本讓學習者選擇。",
  "End with learners comparing today's output with an earlier one and naming one improvement.": "結尾讓學習者比較今天產出與先前產出，說出一個進步。",
  "Count voluntary attempts and completions against last lesson.": "與上一堂課比較自願嘗試與完成次數。",
  "On a fresh topic with no AI-made materials, repeat the choice and progress check and see if attempts stay up.": "在沒有 AI 製作教材的新主題上，重複選擇與進步檢核，看嘗試是否維持。",
  "Another possibility is that 'no motivation' is really 'no entry point': learners who cannot start look identical to learners who will not start.": "另一種可能是「沒動機」其實是「沒入口」：無法開始的學習者與不願開始的看起來一模一樣。",
  "Two doors, one mirror": "兩扇門，一面鏡子",
  "Two equivalent task doors to choose from, and a one-minute mirror moment comparing today's work with last month's.": "兩扇等值任務門可選，加一分鐘鏡子時刻比較今天與上個月的作品。",
  "Classes that have gone flat or avoidant.": "變得平淡或迴避的班級。",
  "General classroom diagnosis": "一般課堂診斷",
  "Prewritten diagnosis tree (General classroom diagnosis) · Deterministic local keyword matching, no AI called — change any of these to fit your class.": "預寫診斷樹（一般課堂診斷）· 本機確定性關鍵詞比對，未呼叫 AI——都可以改成符合你班上的說法。",
  "The goal learners are aiming at may be unclear to them, so effort scatters even when they try.": "學習者瞄準的目標對他們可能不清楚，即使努力也分散。",
  "Ask three learners what success looks like today and compare answers.": "問三位學習者今天成功長什麼樣，比較答案。",
  "There may be no quick evidence during the lesson, so problems surface only after the lesson ends.": "課堂中可能沒有快速證據，問題只在下課後浮現。",
  "Add one 2-minute mid-lesson check and note what it reveals.": "加入一個 2 分鐘課中檢核，記下它揭露什麼。",
  "Support may arrive at the wrong moment — too early to think, or too late to help.": "支援可能在錯誤時刻到來——太早無法思考，或太晚幫不上忙。",
  "Delay help by 60 seconds on one task and observe who self-starts.": "在一個任務延後幫助 60 秒，觀察誰自己開始。",
  "One small observable change": "一個小的可觀察改變",
  "State the bottleneck in one sentence and pick one possible cause above.": "用一句話陳述瓶頸，選上面一個可能原因。",
  "Change exactly one thing next lesson and decide in advance what you will count.": "下一堂課只改一件事，事先決定要計算什麼。",
  "Record the count and one counterexample after class.": "課後記錄計數與一個反例。",
  "Repeat the check on a new topic without AI assistance and compare counts.": "在新主題上不靠 AI 重複檢核，比較計數。",
  "Another possibility is that the bottleneck is a symptom of an earlier step in the lesson — look one step upstream before changing the moment where it hurts.": "另一種可能是瓶頸是課堂較早步驟的症狀——改痛點之前先看上游一步。",
  "Count one thing": "計算一件事",
  "Pick a single observable count tied to your bottleneck and track it for three lessons before redesigning.": "選一個與瓶頸相關的單一可觀察計數，追蹤三堂課再重新設計。",
  "Any bottleneck that does not fit a preset pattern yet.": "任何尚不符合預設模式的瓶頸。",
  "1. Teacher Diagnosis": "1. 教師診斷",
  "2. Consent Card (Origin A → Origin B)": "2. 同意卡（Open Educator Web → Open Stack）",
  "3. 60-Second Learning Map": "3. 60 秒教學建議",
  "Step 1 of 3 · Teacher ownership": "第 1 步，共 3 步 · 教師主導",
  "Thinking": "思考中",
  "No prewritten pattern matched — generating a diagnosis for your exact input…":
    "沒有預寫情境符合——正在依你的原文產生診斷……",
  "Asking your configured AI first; the free AI is the fallback.":
    "先詢問你設定的 AI；免費 AI 為備援。",
  "Asking the free AI (Cloudflare Workers AI). Only this bottleneck text is sent; no names or keys.":
    "正在詢問免費 AI（Cloudflare Workers AI）。只送出這段瓶頸文字；不含姓名或金鑰。",
  "Pick the closest type yourself:": "請自己選最接近的類型：",
  "Not the right type? Pick another diagnosis tree:": "類型不對？改選其他診斷樹：",
  "Lesson preparation & materials": "備課與教材",
  "Mixed levels in one class": "班上程度落差",
  "Classroom management & routines": "班級經營與常規",
  "Motivation & engagement": "學習動機與投入",
  "Grammar transfer to free writing": "文法遷移到自由寫作",
  "Silent pair work & speaking participation": "配對口說沉默與參與",
  "Actionable feedback & learner revision": "可行動的回饋與學生訂正",
  "Based only on the bottleneck you typed — add your own counts in the note below.":
    "只根據你輸入的瓶頸——請在下方筆記補上你自己的數據。",
  "Peer network executes in Caller Browser Runtime · API keys never sent to Peer origin":
    "同儕網路在呼叫端瀏覽器環境中執行 · API 金鑰絕不送往合作網站",
  "Trust & Interop Inspector": "信任與互通檢查器",
  "Open to verify Origin A & B manifests and Privacy Guard": "開啟以驗證Open Educator Web 與 B 的 manifest 與隱私防護",
  "Re-check Origin A & B manifests": "重新檢查Open Educator Web 與 B 的 manifest",
  "Test Privacy Guard": "測試隱私防護",
  "Fetching Origin A and Origin B agent-manifest.json…": "正在取得Open Educator Web 與 B 的 agent-manifest.json……",
  "Blocked locally before network fetch": "已在本機阻擋，未送出網路請求", "Approved": "已核准",
  "One Small Step Next Lesson | Experiment Design": "下一堂課的一小步｜實驗設計",
  "← Back to learning map": "← 回到教學建議",
  "What I think might be going on": "我覺得問題可能出在", "One Change This Lesson": "這堂課只改一件事",
  "What I'll Observe": "我要觀察什麼", "No-AI Transfer Check": "不用 AI 的遷移檢核",
  "After-Class Report": "課後紀錄",
  "Fill in after class: note what you observed, including counterexamples.":
    "課後填寫：記下你觀察到的，包括反例。",
  "Rule-based prefill · Prewritten suggestions, not live AI.": "規則式預填 · 預寫建議，不是即時 AI。",
  "Generate suggestions with my AI": "用我的 AI 產生建議",
  "Download experiment Markdown": "下載實驗文件", "Print / Save PDF": "列印／儲存 PDF",
  "If you use AI, only the bottleneck and hypothesis shown below are sent to your configured model service, never to the peer site. Do not enter names, schools, or other identifying information.":
    "若使用 AI，只有下方顯示的瓶頸與假設會送往你設定的模型服務，絕不送往合作網站。請勿輸入姓名、學校或其他可識別資訊。",
  "Please check the suggestions fit your classroom.": "請確認這些建議符合你的課堂。",
  "Waiting for your configured model to reply; fields remain editable.":
    "等待你設定的模型回覆；欄位仍可編輯。",
  "BYOK live suggestion · Model suggestion received; your edits and after-class report are kept.":
    "你自己的 AI 即時建議 · 已收到模型建議；你的修改與課後紀錄都會保留。",
  "No usable live AI suggestion was available; your fields and answers are unchanged, and you can finish or export as is.":
    "沒有可用的即時 AI 建議；你的欄位與答案未被更動，可以直接完成或匯出。",
  "A live model suggestion could not be verified.": "即時模型建議無法驗證。",
  "AI suggestion did not match the planning fields.": "AI 建議與規劃欄位不符。",
  "Active BYOK provider is not ready.": "目前的 AI 服務尚未就緒。",
  "Add 30 seconds of silent rehearsal before the same pair task; keep prompts and pairings unchanged.":
    "在同一個配對任務前加 30 秒靜默預演；題目與配對不變。",
  "Add one removable sentence frame to the same writing task; keep its prompt and time limit unchanged.":
    "在同一個寫作任務加一個可移除的句型支架；題目與時限不變。",
  "Assign explicit speaker/listener roles during the same pair task, without changing the prompt.":
    "在同一個配對任務中明確指派說話者／聆聽者角色，題目不變。",
  "Count how many learners identify and revise the marked pattern without additional prompting.":
    "計算有多少學習者在沒有額外提示下，找出並修正被標記的句型。",
  "Count independent target-language turns during the same time window.":
    "在相同時間窗內，計算獨立使用目標語言的發言次數。",
  "Let pairs rehearse one summary line before the usual whole-class reporting.":
    "讓配對在慣常的全班報告前，先預演一句摘要。",
  "Limit written feedback to one priority pattern; keep the usual assignment and timing.":
    "書面回饋只聚焦一個優先句型；作業與時間安排不變。",
  "On a new task with no prompt or AI assistance, observe whether learners use the target skill independently.":
    "在一個沒有提示、不用 AI 的新任務中，觀察學習者是否能獨立使用目標技能。",
  "On a new writing prompt, remove the model or sentence frame. Without AI, note whether learners attempt and accurately use the target form.":
    "換一個新的寫作題目，移除範例或句型支架。不用 AI，記下學習者是否嘗試並正確使用目標形式。",
  "Record one independent response or aggregate count relevant to the hypothesis.":
    "記錄一個與假設相關的獨立回應或整體計數。",
  "Replace one recognition exercise with one guided sentence-combining exercise; keep the feedback routine unchanged.":
    "把一個辨識練習換成一個引導式合併句子練習；回饋流程不變。",
  "Replace one recognition item with an uncued sentence-production item on the same target form.":
    "把一個辨識題換成同一目標形式的無提示造句題。",
  "Reserve eight minutes for learners to revise the same work using their existing feedback.":
    "保留八分鐘，讓學習者用既有回饋修改同一份作業。",
  "Show comments first and delay the numerical grade until the learner records one revision.":
    "先顯示評語，延後數字成績，直到學習者記錄一次修改。",
  "Tally how many learners attempt the target form, and how many attempts are accurate.":
    "統計有多少學習者嘗試目標形式，以及其中多少次正確。",
  "Use a new piece of work without the previous comments or AI. Check whether learners independently apply the same revision principle.":
    "用一份新的作業，不附先前評語、不用 AI。檢查學習者是否能獨立運用同一個修改原則。",
  "Grammar transfer to free writing": "文法遷移到自由寫作",
  "Silent pair work & speaking participation": "配對沉默與口說參與",
  "feedback learners can act on": "學習者能付諸行動的回饋",
  "They know the grammar. But can they use it?": "他們懂文法。但他們用得出來嗎？",
  "Multiple-choice accuracy was 86%, while accurate free-writing use was 32%.":
    "選擇題正確率 86%，自由寫作中的正確使用率卻只有 32%。",
  "24 of 28 learners (86%) answered the target-grammar multiple-choice items correctly.":
    "28 位學習者中有 24 位（86%）答對目標文法的選擇題。",
  "32% accurate use of attempted target structures in 15-minute free writing.":
    "15 分鐘自由寫作中，嘗試的目標結構有 32% 使用正確。",
  "Only 9 of 28 learners attempted the target structure more than once.":
    "28 位學習者中只有 9 位嘗試目標結構超過一次。",
  "Most learners avoided the target structure or fell back on simpler patterns.":
    "多數學習者避開目標結構，或退回較簡單的句型。",
  "Learners have declarative recognition knowledge of the target grammar, but practice has not yet converted it into procedural knowledge they can retrieve while writing.":
    "認得文法，但寫的時候想不起來：平常的練習，還沒讓學生練到能在寫作時用出來。",
  "Free writing also adds planning demands, so the gap may partly reflect task load rather than knowledge type alone.":
    "自由寫作也增加了規劃負荷，所以落差可能部分來自任務負荷，而不只是知識類型。",
  "Some attempted structures were inaccurate even in short sentences, which support alone may not explain.":
    "有些嘗試的結構即使在短句中也不正確，這不是支架不足就能解釋的。",
  "Practice and feedback may reward choosing the right option more than producing and revising accurate sentences.":
    "練習與回饋可能更獎勵選對選項，而不是產出與修改正確的句子。",
  "Selected-response success may show recognition knowledge that has not yet become procedural, usable knowledge.":
    "選擇題答對可能只顯示辨識知識，尚未成為程序性、能實際運用的知識。",
  "In a 10-minute pair speaking task, most pairs go quiet within two minutes or revert to L1 while the same few learners speak during whole-class reporting.":
    "在 10 分鐘配對口說任務中，多數配對兩分鐘內就安靜下來或改用母語，全班報告時也總是同樣幾位學習者發言。",
  "Only the same few confident learners volunteer when whole-class sharing is open-ended.":
    "全班開放分享時，只有同樣幾位有自信的學習者自願發言。",
  "Pairs stall or fall silent after the first exchange.": "配對在第一次交換後就停滯或沉默。",
  "The same few voices carry whole-class turns.": "全班發言總是由同樣幾位學習者承擔。",
  "Quiet pairs may be unsure about task instructions rather than anxious about whole-class sharing.":
    "安靜的配對可能是不確定任務指示，而不是害怕全班分享。",
  "Learners check the final grade when work is returned, rarely act on written margin comments, and repeat the same error patterns on the next assignment.":
    "作業發回時學習者只看最後成績，很少依書面評語行動，下一次作業又重複同樣的錯誤型態。",
  "Learners check the grade and move on without revising.": "學習者看完成績就翻過去，沒有修改。",
  "Recurring error patterns persist across consecutive tasks.": "重複的錯誤型態在連續任務中持續出現。",
  "Some learners check grades due to school reporting pressure rather than indifference to comments.":
    "有些學習者看成績是因為學校報告的壓力，而不是不在乎評語。",
  "These are falsifiable hypotheses, not a verdict on the teacher. Accept, edit, or reject each one.":
    "這些是可推翻的假設，不是對教師的判決。逐一接受、修改或推翻。",
  "Accept": "接受", "Edit": "修改", "Reject": "推翻", "accepted": "已接受", "edited": "已修改",
  "rejected": "已推翻", "pending": "待決定",
  "Search courses": "搜尋課程", "All topics 全部學科": "全部學科", "All skills 全部技能": "全部技能",
  "Any length 不限時間": "不限時間", "Up to 30 minutes": "30 分鐘以內", "Up to 35 minutes": "35 分鐘以內",
  "Topic 學科": "學科", "Skill 技能": "技能", "Time 時間": "時間",
  "Browse all courses": "瀏覽全部課程", "Show featured only": "只顯示精選",
  "No course matches yet. Try a broader search or filter.": "目前沒有符合的課程。試試更廣的搜尋或篩選。",
  "Grammar teaching": "文法教學", "Mixed-ability classes": "混程度班級", "Course design": "課程設計",
  "Feedback": "回饋", "Short courses": "短課程",
  "Eight short questions about your teaching. This is a self-reflection guide to help you choose where to start — not a validated assessment, and it produces no score, ranking, or certification. Your answers stay on this page; nothing is saved or sent, and no account is needed. You can retake it or ignore the result.":
    "八個關於你教學的短問題。這是幫助你選擇起點的自我反思指引——不是經效度驗證的評量，不產生分數、排名或證書。你的答案只留在本頁；不會儲存或送出，也不需要帳號。你可以重做，或忽略結果。",
  "See courses for me": "看適合我的課程", "Retake": "重做", "Ignore and browse instead": "忽略，改為自行瀏覽",
  "Areas worth exploring first": "值得先探索的領域",
  "These are starting points from your own answers, not a judgement of your teaching. Change any answer and check again, retake from scratch, or ignore the result entirely.":
    "這些是依你自己的答案得出的起點，不是對你教學的評斷。改任一答案再檢查、從頭重做，或完全忽略結果都可以。",
  "No problem — browse the Academy topics or search courses there. Nothing was saved.":
    "沒問題——瀏覽學院主題或在那裡搜尋課程。什麼都沒有儲存。",
  "Answer at least one question, or ignore this guide and browse the Academy.":
    "至少回答一題，或忽略這份指引、直接瀏覽學院。",
  "For your own growth this term, you most need…": "這學期為了自己的成長，你最需要……",
  "A clearer picture of my shortfalls before choosing": "在選擇前，先更清楚看見自己的缺口",
  "One small, finishable step instead of a big plan": "一個小而能完成的步驟，而不是大計畫",
  "A way to investigate one puzzle in my own classroom": "一個方法，探究自己課堂裡的一個謎題",
  "Learners choose the right grammar form in exercises but rarely use it in free writing. Your first move is usually…":
    "學習者在練習中選對文法形式，自由寫作卻很少用。你的第一步通常是……",
  "Reteach the rule more clearly": "把規則講得更清楚、再教一次",
  "Add guided production before free writing": "在自由寫作前加引導式產出",
  "Check whether my goals, evidence, and activities actually align": "檢查我的目標、證據與活動是否真的對齊",
  "You are starting a new unit. You usually begin by…": "你要開始一個新單元。通常你會先……",
  "Following the textbook order": "照課本順序走", "Collecting activities and materials": "蒐集活動與教材",
  "Writing the end-of-unit test": "寫單元結束的測驗",
  "Several learners stay silent in pair work. You most want to understand…":
    "好幾位學習者在配對活動中沉默。你最想理解的是……",
  "What silence can mean in language development": "沉默在語言發展中可能代表什麼",
  "How participation structures decide who gets to speak": "參與結構如何決定誰能開口",
  "How my questions open or close thinking time": "我的提問如何開啟或關閉思考時間",
  "After you return marked work, learners mostly…": "批改作業發回後，學習者大多……",
  "Look at the grade and move on": "看完成績就翻過去",
  "Ask what to fix, and I am not sure how to answer briefly": "問要改什麼，而我不確定怎麼簡短回答",
  "Use feedback and revise": "運用回饋並修改",
  "Your class spans a wide range of levels. Planning feels hardest when…":
    "你的班級程度落差很大。規劃最困難的時候是……",
  "One task has to work for everyone at once": "一個任務要同時適合所有人",
  "One task has to work for everyone at once.": "一個任務要同時適合所有人。",
  "Learners need more than one way into the same task": "學習者需要不只一種進入同一任務的方式",
  "Fine — my bigger gap is elsewhere": "還好——我更大的缺口在別處",
  "An AI tool drafts a worksheet for tomorrow's lesson. You…": "AI 工具為明天的課草擬了一份學習單。你會……",
  "Use it after a quick skim": "快速瀏覽後就用", "Avoid AI materials altogether": "完全不用 AI 教材",
  "Pronunciation work in your lessons is mostly…": "你的課堂發音練習大多是……",
  "Repeat-after-me drills": "跟讀練習", "Opening the course…": "正在開啟課程……",
  "Choose a course from the Academy, the Library, or the course search above, and it opens here as a full lesson: outcomes, sections, a practice task, and reflection.":
    "從學院、圖書館或上方課程搜尋選一門課，它會在這裡開啟為完整課程：學習成果、章節、練習任務與反思。",
  "That course could not be found. Choose one from the Academy or Library.":
    "找不到那門課程。請從學院或圖書館選一門。",
  "The course could not be loaded. Please reload the page.": "課程無法載入。請重新整理頁面。",
  "Course navigation": "課程導覽", "← Previous course": "← 上一門課", "Next course →": "下一門課 →",
  "Start here: check your prior knowledge": "從這裡開始：檢查你的先備知識",
  "Learning outcomes": "學習成果", "What you will be able to do": "你將能夠做到的事",
  "Key concepts": "關鍵概念", "Core concepts": "核心概念", "Teaching case": "教學案例",
  "Guided practice": "引導練習", "Practice task for your next lesson": "下一堂課的練習任務",
  "Independent practice": "獨立練習", "Reflection questions": "反思問題",
  "Course information": "課程資訊", "Further reading": "延伸閱讀",
  "Related concepts": "相關概念", "Explore in Knowledge": "在知識庫探索",
  "Your progress in this course (saved on this device)": "你在這門課的進度（存在這台裝置上）",
  "I read the outcomes and essential question": "我讀了學習成果與核心問題",
  "I worked through the core sections": "我讀完了核心章節",
  "I compared the teaching case with my classroom": "我把教學案例與我的課堂做了對照",
  "I did the practice task in a real lesson": "我在真實課堂中做了練習任務",
  "I answered the reflection questions": "我回答了反思問題", "Course complete": "課程完成",
  "Course complete. Take the practice evidence into a growth cycle.":
    "課程完成。把練習證據帶進一個成長循環吧。",
  "Design one unit backwards: results first, evidence second, activities last. You write every word; ask the assistant for a second opinion only if you want one.":
    "逆向設計一個單元：先成果、再證據、後活動。每個字都由你寫；想要第二意見時再問助理。",
  "Your design": "你的設計", "Stage 1 — Desired results": "階段 1 — 期望成果",
  "Stage 2 — Evidence": "階段 2 — 證據", "Stage 3 — Learning plan": "階段 3 — 學習計畫",
  "Unit or lesson title": "單元或課程標題", "Untitled unit design": "未命名的單元設計",
  "Transfer goal — what learners will do independently": "遷移目標——學習者能獨立做到的事",
  "Enduring understanding": "持久理解", "Essential question": "核心問題",
  "Essential questions (one per line)": "核心問題（每行一個）",
  "Knowledge and skills learners need": "學習者需要的知識與技能",
  "Performance evidence — what will show the goal is met": "表現證據——什麼能顯示目標達成",
  "Other evidence (checks during learning)": "其他證據（學習過程中的檢核）",
  "Rubric — how you will judge quality, dimension by dimension": "評量規準——你如何逐面向判斷品質",
  "Learning plan — sequence of activities and scaffolds": "學習計畫——活動與鷹架的順序",
  "Alignment check": "一致性檢查",
  "Stage 1: name the transfer goal — what learners will do independently.":
    "階段 1：寫下遷移目標——學習者能獨立做到的事。",
  "Stage 1: state the enduring understanding behind the goal.": "階段 1：陳述目標背後的持久理解。",
  "Stage 1: essential questions help learners see why this matters.":
    "階段 1：核心問題幫助學習者看見為什麼這件事重要。",
  "Stage 2: define performance evidence before choosing activities.":
    "階段 2：在選擇活動前，先定義表現證據。",
  "Stage 2: add rubric dimensions so quality is judgeable before teaching.":
    "階段 2：加入規準面向，讓品質在教學前就能判斷。",
  "Stage 3: sketch the learning sequence that produces the Stage 2 evidence.":
    "階段 3：勾勒能產出階段 2 證據的學習順序。",
  "Stage 3: say how scaffolds fade, or support may become a ceiling.":
    "階段 3：說明鷹架如何撤除，否則支持可能變成天花板。",
  "No missing links found. Judge quality against your rubric and classroom evidence.":
    "未發現缺漏的連結。請依你的規準與課堂證據判斷品質。",
  "New design": "新設計", "Save draft in this browser": "把草稿存在這個瀏覽器",
  "Saved designs on this device": "這台裝置上儲存的設計", "Open": "開啟",
  "Design reopened for editing.": "設計已重新開啟，可編輯。",
  "None yet. Save a draft and it will be listed here and in My Growth.":
    "目前還沒有。儲存一份草稿，它會列在這裡與「我的成長」中。",
  "Draft saved in this browser. It appears in your My Growth record.":
    "草稿已存在這個瀏覽器，會出現在你的「我的成長」紀錄中。",
  "Refresh dashboard": "重新整理儀表板",
  "Export my record (Markdown)": "下載我的紀錄",
  "Export my record (JSON)": "匯出我的紀錄（JSON）",
  "Delete everything on this device": "刪除這台裝置上的全部資料",
  "Dashboard refreshed from this device's records.": "儀表板已依這台裝置的紀錄重新整理。",
  "Nothing here yet — and nothing is invented to fill the space. Save a growth cycle, start a course, or draft a unit design, and your own record will appear here, on this device only.":
    "這裡目前還沒有東西——也不會捏造內容來填滿。儲存一個成長循環、開始一門課程，或草擬一個單元設計，你自己的紀錄就會出現在這裡，只在這台裝置上。",
  "Your timeline": "你的時間軸", "Next actions": "下一步行動",
  "Shortfalls and progress by dimension": "各面向的缺口與進步", "No records yet.": "目前還沒有紀錄。",
  "Delete all learning records, inquiries, drafts, progress and current chat from this browser? AI provider settings are separate.":
    "要刪除這個瀏覽器中全部學習紀錄、探究、草稿、進度與目前對話嗎？AI 服務設定是分開的。",
  "All local learning records deleted from this browser.": "這個瀏覽器中的本機學習紀錄已全部刪除。",
  "Delete cancelled; your records were kept.": "已取消刪除；你的紀錄已保留。",
  "No saved learning records to export.": "沒有已儲存的學習紀錄可匯出。",
  "Design one unit backwards in the Studio": "在設計工作室逆向設計一個單元",
  "Work through the example case, then save your first growth cycle":
    "走完範例個案，然後儲存你的第一個成長循環",
  "Continue learning": "繼續學習", "Continue your growth cycle": "繼續你的成長循環",
  "Resume your design": "接續你的設計", "Saved growth cycle": "已儲存的成長循環",
  "Growth cycle": "成長循環", "Studio design": "設計工作室作品",
  "Inquiry in progress": "探究進行中", "Inquiry draft": "探究草稿",
  "Diagnosis in progress": "診斷進行中", "Review classroom evidence and reflect.": "檢視課堂證據並反思。",
  "Your saved cycle is in My Growth. Compare new evidence with your baseline.":
    "你儲存的循環在「我的成長」中。用新證據與你的基準對照。",
  "My students won't speak": "我的學生不開口",
  "Silence in pair work, or the same few voices every time.": "配對活動一片沉默，或每次都是同樣幾位發言。",
  "They pass the grammar test but can't use it": "文法測驗答得對，卻用不出來",
  "Correct in exercises, inaccurate in free writing or speaking.":
    "練習中正確，自由寫作或口說卻不正確。",
  "My lessons feel unstructured": "我的課感覺沒有結構",
  "Activities happen, but goals, evidence, and activities don't line up.":
    "活動都有在進行，但目標、證據與活動對不起來。",
  "I don't know if they're really learning": "我不知道他們是否真的有學到",
  "Scores arrive too late to change anything in the lesson.": "分數來得太晚，來不及改變課堂中的任何事。",
  "Learners check the grade and move on without revising.": "學習者看完成績就翻過去，沒有修改。",
  "My class spans too many levels": "我的班級程度落差太大",
  "I'm unsure about AI-made materials": "我對 AI 製作的教材不放心",
  "Worksheets look polished; you want a routine to judge them.":
    "學習單看起來很精美；你想要一套判斷它們的流程。",
  "I'm not sure where my gap is": "我不確定自己的缺口在哪裡",
  "Answer eight short questions and get a starting point.": "回答八個短問題，取得一個起點。",
  "I have a specific challenge of my own": "我有一個自己具體的挑戰",
  "Bring de-identified evidence from your classroom and work it through.":
    "帶來你課堂的去識別化證據，把它處理完。",
  "Solve a teaching problem": "解決教學問題", "Deepen professional knowledge": "深化教育專業",
  "Design better courses": "設計更好的課程", "Reflect and keep growing": "持續反思與成長",
  "Grammar and language knowledge 文法與語言知識": "文法與語言知識",
  "How languages are learned 語言如何習得": "語言如何習得",
  "Teaching methods and questioning 教學法與提問": "教學法與提問",
  "Classroom participation 課室參與": "課室參與",
  "Assessment and feedback 評量與回饋": "評量與回饋",
  "Curriculum design 課程設計": "課程設計",
  "Differentiation and inclusion 差異化與融合": "差異化與融合",
  "Digital tools and AI 數位工具與 AI": "數位工具與 AI",
  "Pronunciation and skills teaching 發音與技能教學": "發音與技能教學",
  "Professional growth and inquiry 專業成長與探究": "專業成長與探究",
  "Writing pedagogy": "寫作教學", "Scaffolding": "鷹架支持", "Task design": "任務設計",
  "Cognitive load": "認知負荷", "Assessment alignment": "評量一致性",
  "Declarative and procedural knowledge": "陳述性與程序性知識",
  "No matching concepts. Try another word.": "沒有符合的概念。換個詞試試。",
  "Concepts could not be loaded. You can still use the courses below.":
    "概念無法載入。你仍可使用下方課程。",
  "Connected concepts": "相連的概念",
  "Taught in short courses you can open in the Library below.":
    "有短課程教這個概念，可在下方圖書館開啟。",
  "Open a related concept below to keep exploring.": "開啟下方相關概念，繼續探索。",
  "Evidence": "證據", "Hypotheses — you confirm": "假設——由你確認",
  "Learn and practise": "學習與練習", "Reflect and progress": "反思與進步",
  "Example case": "範例個案", "Challenge": "挑戰",
  "Taiwan junior-high English group class, ages 13–15, CEFR A2, 28 students.":
    "台灣國中英語團體班，13–15 歲，CEFR A2，28 位學生。",
  "Baseline evidence": "基準證據",
  "Observations — de-identified aggregates": "觀察——去識別化整體資料",
  "Interpretations — not facts": "詮釋——不是事實",
  "Supporting evidence": "支持證據", "Opposing evidence": "反對證據",
  "Missing information": "缺少的資訊",
  "Use as primary hypothesis": "設為主要假設", "Primary hypothesis selected.": "已選定主要假設。",
  "First skill selected.": "已選定第一項技能。",
  "Diagnosis hypotheses": "診斷假設", "Hypothesis statement": "假設陳述",
  "Priority competencies": "優先能力", "Skill to work on first": "先著力的技能",
  "Skills this touches": "涉及的技能",
  "Confirm diagnosis": "確認診斷", "Confirm the diagnosis to continue.": "確認診斷以繼續。",
  "Review every hypothesis before confirming the diagnosis.": "確認診斷前，請檢視每一個假設。",
  "Choose an accepted or edited hypothesis as the primary hypothesis.":
    "選一個已接受或已修改的假設作為主要假設。",
  "Choose one skill linked to the main hypothesis.": "選一項與主要假設相關的技能。",
  "Diagnosis confirmed by the teacher.": "教師已確認診斷。",
  "Diagnosis confirmed. Learning-path generation is the next step in the growth cycle.":
    "診斷已確認。產生學習路徑是成長循環的下一步。",
  "Build my learning path": "建立我的學習路徑", "Generate learning path": "產生學習路徑",
  "Learning-path generation stays blocked until the teacher confirms the diagnosis.":
    "在教師確認診斷前，學習路徑產生功能保持鎖定。",
  "Next: a short course and a practice task": "下一步：一門短課程與一個練習任務",
  "Open as a course": "以課程開啟", "Second evidence": "第二次證據",
  "Second evidence — same measures, after the experiment": "第二次證據——實驗後用相同測量",
  "Record the second evidence (de-identified aggregates) to continue.":
    "記錄第二次證據（去識別化整體資料）以繼續。",
  "Your reflection (de-identified)": "你的反思（去識別化）", "Save reflection": "儲存反思",
  "Reflection saved for this example case. Review your shortfalls and progress below.":
    "反思已為此範例個案儲存。請檢視下方的缺口與進步。",
  "Your shortfalls and progress": "你的缺口與進步",
  "Cycle complete. Save it from your My Growth tools below to keep it in this browser.":
    "循環完成。從下方「我的成長」工具儲存它，保留在這個瀏覽器中。",
  "Back": "上一步", "Next": "下一步", "Finish — review and save below": "完成——在下方檢視並儲存",
  "Working on your own classroom evidence instead? Start with the assistant":
    "想處理你自己的課堂證據？從助理開始",
  "My Growth — saved cycles, export, and deletion": "我的成長 — 已儲存的循環、匯出與刪除",
  "No saved cycle in this browser yet. Saving asks for confirmation first; API keys and identifiers are excluded.":
    "這個瀏覽器中還沒有已儲存的循環。儲存前會先要求確認；API 金鑰與識別資訊會被排除。",
  "No saved cycle loaded.": "未載入已儲存的循環。",
  "Save growth cycle": "儲存成長循環",
  "Save this growth cycle in this browser's local storage?": "要把這個成長循環存在這個瀏覽器的本機儲存空間嗎？",
  "Growth cycle saved in this browser.": "成長循環已存在這個瀏覽器。",
  "Save cancelled; nothing was stored.": "已取消儲存；什麼都沒有存。",
  "Delete all local data": "刪除全部本機資料",
  "Delete cancelled; local data was kept.": "已取消刪除；本機資料已保留。",
  "Library — short courses you can read now": "圖書館 — 現在就能讀的短課程",
  "Community — get another viewpoint": "社群 — 取得另一個觀點",
  "Preview what would be shared": "預覽會分享什麼",
  "No payload previewed yet.": "尚未預覽任何內容。",
  "Preview the exact peer payload before consenting.": "同意前，先預覽確切的同儕傳送內容。",
  "Preview ready. Nothing has been sent; consent is still required.":
    "預覽已就緒。尚未送出任何東西；仍需要你的同意。",
  "Consent and get the viewpoint": "同意並取得觀點",
  "Alternative viewpoint (another perspective, not a replacement diagnosis)":
    "替代觀點（另一個角度，不是取代診斷）",
  "Accept peer viewpoint": "接受另一種教學觀點", "Ignore peer viewpoint": "忽略另一種教學觀點",
  "Edited peer viewpoint": "修改後的另一種教學觀點", "Save edited viewpoint": "儲存修改後的觀點",
  "Edit the peer viewpoint here before choosing “Save edited viewpoint”.":
    "在選擇「儲存修改後的觀點」前，先在這裡修改另一種教學觀點。",
  "Peer viewpoint accepted as an additional perspective.": "另一種教學觀點已接受為額外角度。",
  "Peer viewpoint ignored; your diagnosis is unchanged.": "已忽略另一種教學觀點；你的診斷不變。",
  "Edited peer viewpoint saved as an additional perspective.":
    "修改後的另一種教學觀點已儲存為額外角度。",
  "No peer viewpoint to decide on yet.": "目前還沒有另一種教學觀點需要決定。",
  "Peer call cancelled; consent was not granted and the draft is preserved.":
    "同儕呼叫已取消；未給予同意，草稿已保留。",
  "Assessment — check a diagnosis before you use it": "評量 — 使用診斷前先檢查",
  "Advanced — check a structured diagnosis (technical)": "進階 — 檢查結構化診斷（技術性）",
  "Check this diagnosis": "檢查這個診斷",
  "Got a diagnosis from the assistant? Paste it here to check it before it enters your cycle. Anything invalid is rejected and your draft is kept.":
    "從助理取得了診斷？貼在這裡，在它進入你的循環前先檢查。任何無效內容都會被拒絕，你的草稿會保留。",
  "Your real de-identified challenge": "你真實的去識別化挑戰",
  "Live baseline evidence": "即時基準證據",
  "Structured diagnosis JSON from the live model": "來自即時模型的結構化診斷 JSON",
  "Assistant connected to this page.": "助理已連接到本頁。",
  "Assistant startup failed": "助理啟動失敗",
  "Assistant needs your AI provider key. Open Assistant settings to add it.":
    "助理需要你的 AI 服務金鑰。開啟助理設定來加入。",
  "The assistant could not load. You can still use the page directly.":
    "助理無法載入。你仍可直接使用本頁。",
  "Save this growth cycle?": "要儲存這個成長循環嗎？",
  "This saves the challenge, de-identified evidence summary, and priority competencies in this browser's local storage.":
    "這會把挑戰、去識別化證據摘要與優先能力存在這個瀏覽器的本機儲存空間。",
  "Do not save": "不要儲存",
  "I can help you turn one real classroom challenge into an evidence-based growth cycle. Share de-identified evidence, and we will form testable hypotheses before choosing a small experiment.":
    "我可以協助你把一個真實的課堂挑戰，轉化為以證據為本的成長循環。分享去識別化證據，我們會先形成可檢驗的假設，再選擇一個小實驗。",
  "New chat": "新對話",
  "儲存草稿 · Save draft": "儲存草稿", "儲存本輪 · Save cycle": "儲存本輪",
  "匯出 · Export JSON": "匯出 JSON",
  "已儲存在本機 · Saved on this device": "已儲存在本機",
  "儲存失敗，輸入仍在 · Save failed. Your entries are still here.": "儲存失敗，輸入仍在",
  "確認已去識別化，儲存在這台裝置？Save anonymized evidence on this device?":
    "確認已去識別化，儲存在這台裝置？",
  "請移除聯絡資訊與憑證，限 2000 字。Remove identifiers or credentials. Limit 2,000 characters.":
    "請移除聯絡資訊與憑證，限 2000 字。",
  "切換會清除未儲存的輸入。Discard unsaved edits and switch?": "切換會清除未儲存的輸入。要捨棄未儲存的修改並切換嗎？",
  "接續本機紀錄 · Resume a local record": "接續本機紀錄",
  "讀取失敗 · Could not load record": "讀取失敗",
  "無法讀取本機紀錄 · Local storage unavailable": "無法讀取本機紀錄",
  "請重新選課 · Choose an approved course": "請重新選課",
  "選一門核准課程 · Choose an approved course": "選一門核准課程",
  "閱讀選課 · Read selected course": "閱讀選課",
  "想改善哪個可觀察的表現？ · What should change?": "想改善哪個可觀察的表現？",
  "起點日期與整體證據 · Baseline date and group evidence": "起點日期與整體證據",
  "暫時的解釋（可修改或推翻） · Tentative hypothesis": "暫時的解釋（可修改或推翻）",
  "什麼結果會推翻它？ · What could contradict it?": "什麼結果會推翻它？",
  "還有哪些可能解釋？ · Other possible explanations or unknowns": "還有哪些可能解釋？",
  "下次只改哪一件事？ · One change to try in the next lesson": "下次只改哪一件事？",
  "如何觀察？寫下任務、條件與判準 · Task, conditions and measure": "如何觀察？寫下任務、條件與判準",
  "證據支持什麼、不能說明什麼？ · What can and can’t you conclude?": "證據支持什麼、不能說明什麼？",
  "用相同判準再次觀察，記下日期與結果 · Follow-up date and comparable evidence":
    "用相同判準再次觀察，記下日期與結果",
  "下一步要保留、調整、停止或改寫假設？ · Keep, adjust, stop or revise? Why?":
    "下一步要保留、調整、停止或改寫假設？為什麼？",
  "Save edit": "儲存修改", "in progress": "進行中", "attempt rate": "嘗試率",
  "How to test it": "如何檢驗", "Error from tool": "工具錯誤",
  "Practice design": "練習設計", "multiple choice": "選擇題",
  "API key required": "需要 API 金鑰", "Formative rubric": "形成性評量規準",
  "Success evidence": "成功證據", "Technical details": "技術細節",
  "Validation design": "驗證設計", "next-step feedback": "下一步回饋",
  "Intervention design": "介入設計", "Practice reflection": "練習反思",
  "status not supplied": "未提供狀態", "Teacher confirmation": "教師確認",
  "version not supplied": "未提供版本", "Assessment indicators": "評量指標",
  "Work through the case": "走完這個個案",
  "學習科學 Learning Sciences": "學習科學", "課程設計 Curriculum Design": "課程設計",
  "Authentic teaching task": "真實教學任務", "Theory: backward design": "理論：逆向設計",
  "a four-week growth plan": "四週成長計畫", "How to judge your design": "如何判斷你的設計",
  "Theory and research link": "理論與研究連結", "Junior-high English class": "國中英語班",
  "Origin B (Open Stack Library)": "Open Stack（開放教材庫）",
  "Origin A (Teacher Workspace)": "Open Educator Web（教師工作區）",
  "timely formative evidence": "及時的形成性證據",
  "教學設計 Instructional Design": "教學設計", "英語語言學 English Linguistics": "英語語言學",
  "Recent practice task types": "近期的練習任務類型", "Skipped when time is short": "時間不足時跳過",
  "starting from the evidence": "從證據出發", "accurate target-grammar use": "目標文法的正確使用",
  "micro-inquiry in one lesson": "一堂課的微型探究",
  "教育評量 Educational Assessment": "教育評量", "Sentence length distribution": "句子長度分布",
  "Workspace integration failed": "工作區整合失敗", "hearing the difference first": "先聽出差異",
  "教育心理學 Educational Psychology": "教育心理學",
  "Diagnostic hypothesis quality": "診斷假設品質", "Memory and retrieval practice": "記憶與提取練習",
  "Spacing of productive practice": "產出練習的間隔",
  "a decision routine you control": "由你掌控的決策流程",
  "choosing one small growth step": "選擇一個小的成長步驟",
  "教育學基礎 Foundations of Education": "教育學基礎",
  "Writing prompt and instructions": "寫作題目與指示",
  "many entry points in one lesson": "一堂課多個入口",
  "structuring pair and group work": "結構化配對與小組活動",
  "turning a strength into inquiry": "把優勢轉化為探究",
  "Checking Origin A & B manifests…": "正在檢查Open Educator Web 與 B 的 manifest……",
  "Learning evidence interpretation": "學習證據詮釋",
  "goals, evidence, then activities": "先目標、再證據、後活動",
  "how language learning progresses": "語言學習如何進展",
  "Example case below, step by step.": "下方範例個案，一步步走。",
  "One-target comment-first revision": "單一目標、評語優先的修改",
  "questions that give thinking room": "給思考空間的提問",
  "英語學科教學專業 English Subject Pedagogy": "英語學科教學專業",
  "Licensing information not supplied": "未提供授權資訊",
  "Think-write, role-switch pair talk": "思考—書寫、角色互換配對對話",
  "第二語言習得 Second Language Acquisition": "第二語言習得",
  "choosing the tool after the purpose": "先定目的、再選工具",
  "教育研究方法 Educational Research Methods": "教育研究方法",
  "語言教學法 Language Teaching Methodology": "語言教學法",
  "Planning time and supports available": "可用的規劃時間與支持",
  "designing from the evidence you want": "從你想要的證據出發設計",
  "How support fades toward independence": "支持如何逐步撤除、邁向獨立",
  "Actionable feedback & learner revision": "可行動的回饋與學習者修改",
  "auditing AI output before you delegate": "委派前先稽核 AI 產出",
  "seeing the learner behind the evidence": "看見證據背後的學習者",
  "Revise — feedback is a strength of mine": "修改——回饋是我的優勢",
  "Wait for the current attempt to finish.": "請等待目前的嘗試完成。",
  "grammar taught as choice, not rule list": "文法教成選擇，不是規則表",
  "語言測驗與評量 Language Testing and Assessment": "語言測驗與評量",
  "Discarded response to a deleted request.": "已捨棄對已刪除請求的回應。",
  "One-lesson productive grammar experiment": "一堂課的產出型文法實驗",
  "designing more than one door into a task": "為任務設計不只一個入口",
  "evidence during learning, not only after": "學習過程中的證據，不只是結束後",
  "De-identified aggregate baseline evidence": "去識別化整體基準證據",
  "Feedback focus and revision opportunities": "回饋焦點與修改機會",
  "Backward-design draft saved on this device": "逆向設計草稿已存在這台裝置",
  "What would you change in your next lesson?": "你的下一堂課會改變什麼？",
  "教育哲學與倫理 Philosophy and Ethics of Education": "教育哲學與倫理",
  "Pick tools first, then work out the purpose": "先挑工具，再想目的",
  "sound-contrast activities that fit a lesson": "適合一堂課的聲音對比活動",
  "Transfer: try an unfamiliar skill or context": "遷移：在不熟悉的技能或情境中試試",
  "Choose the skill to work on first, then save.": "先選要著力的技能，再儲存。",
  "guided sentence-combining before free writing": "自由寫作前的引導式合併句子",
  "Accuracy in untimed guided sentence production": "不限時引導造句的正確率",
  "班級經營與課室互動 Classroom Management and Interaction": "班級經營與課室互動",
  "Synthetic test payload with email and secret key.": "含電子郵件與密鑰的合成測試內容。",
  "Your backward-design draft, saved on this device.": "你的逆向設計草稿，存在這台裝置上。",
  "差異化與融合教育 Differentiation and Inclusive Education": "差異化與融合教育",
  "教材設計與資源發展 Materials Design and Resource Development": "教材設計與資源發展",
  "教學實習與反思實踐 Teaching Practicum and Reflective Practice": "教學實習與反思實踐",
  "Correct on the grammar test, inaccurate in free writing": "文法測驗正確，自由寫作不正確",
  "Role-assigned pair work with 30-second silent rehearsal": "指派角色的配對活動，含 30 秒靜默預演",
  "That course is not available yet. Choose another skill.": "那門課程尚不可用。請選另一項技能。",
  "數位教育與人工智慧 Digital Education and Artificial Intelligence": "數位教育與人工智慧",
  "Learners look at the grade and move on without revising.": "學習者看完成績就翻過去，沒有修改。",
  "Whether learners can explain the rule in their own words": "學習者能否用自己的話解釋規則",
  "教育政策、法規與學生權益 Educational Policy, Law, and Student Rights": "教育政策、法規與學生權益",
  "Not exposed to JS (same-origin or CORS-restricted header)": "未暴露給 JS（同來源或 CORS 限制的標頭）",
  "Turn marked work into a next step learners actually take.":
    "把批改過的作業變成學習者真的會走的下一步。",
  "No short course matches that skill yet. Try another skill.":
    "目前沒有符合該技能的短課程。請試另一項技能。",
  "Short courses could not be loaded. Please reload the page.": "短課程無法載入。請重新整理頁面。",
  "learners cannot understand the writing task after modelling": "示範後學習者仍不理解寫作任務",
  "Fresh teacher consent is required for this exact peer payload.":
    "這份確切的同儕傳送內容需要教師重新同意。",
  "Look for small evidence during the lesson, not only at the end":
    "在課堂過程中找小證據，不只是結束時",
  "attempt rate rises but accurate use does not after two lessons":
    "兩堂課後嘗試率上升，但正確使用率沒有",
  "Your teaching challenge (blank, separate from the example case)":
    "你的教學挑戰（空白，與範例個案分開）",
  "教師語言能力與課堂語言 Teacher Language Proficiency and Classroom Language":
    "教師語言能力與課堂語言",
  "I am not sure what evidence would show progress for each learner":
    "我不確定什麼證據能顯示每位學習者的進步",
  "One-target comment-only feedback with 8-minute in-class revision":
    "單一目標、只有評語的回饋，含 8 分鐘課堂修改",
  "Plan one lesson that learners at different levels can all enter.":
    "規劃一堂不同程度的學習者都能進入的課。",
  "Help learners choose a form for a meaning, not only repeat a rule.":
    "幫助學習者依意義選擇形式，而不只是重複規則。",
  "Learners check the number first and skip reading explanatory comments.":
    "學習者先看分數，跳過說明性評語。",
  "教師專業關係、職涯與福祉 Professional Relationships, Career, and Teacher Wellbeing":
    "教師專業關係、職涯與福祉",
  "Teacher defines attempt rate and accurate-use rate before the experiment.":
    "教師在實驗前定義嘗試率與正確使用率。",
  "Diagnosis confirmed by the teacher. Learning-path generation is now unlocked.":
    "教師已確認診斷。學習路徑產生功能已解鎖。",
  "Group language classes where pair work stalls or the same few voices dominate.":
    "配對活動停滯、或總是同樣幾位發言的團體語言班。",
  "Have pairs rehearse one shared takeaway before inviting whole-class reporting.":
    "邀請全班報告前，讓配對先預演一個共同重點。",
  "Ask learners to underline the exact change made before submitting the revision.":
    "請學習者在繳交修改前，劃出確切改了什麼。",
  "Higher-proficiency learners might prefer broader feedback across multiple areas.":
    "程度較高的學習者可能偏好跨多個面向的廣泛回饋。",
  "Language classes where marked work is glanced at for the score without revision.":
    "批改作業只被瞄一眼分數、沒有修改的語言班。",
  "No parallel-task difficulty check yet, so change cannot be read as causal proof.":
    "尚未做平行任務難度檢核，所以變化不能解讀為因果證明。",
  "Immediate cold-start speaking demands planning ideas and language simultaneously.":
    "立即冷啟動口說要求同時規劃想法與語言。",
  "Learners may also misunderstand the comments even when revision time is provided.":
    "即使提供修改時間，學習者也可能誤解評語。",
  "Stage 2 evidence is defined; check it shows independent use, not only recognition.":
    "階段 2 證據已定義；檢查它顯示的是獨立使用，而不只是辨識。",
  "Collect one short exit paragraph and tally both attempt rate and accurate-use rate.":
    "蒐集一段短的離堂段落，統計嘗試率與正確使用率。",
  "Confirm the diagnosis first; then complete the module practice task and reflection.":
    "先確認診斷；再完成模組練習任務與反思。",
  "Recognition accuracy is high while productive accurate use and attempt rate are low.":
    "辨識正確率高，產出型正確使用與嘗試率卻低。",
  "Teacher links the recognition–production gap to procedural knowledge and writing load.":
    "教師把辨識—產出落差連結到程序性知識與寫作負荷。",
  "Assign explicit Speaker A and Listener-Summarizer B roles with a timed 2-minute switch.":
    "明確指派說話者 A 與聆聽—摘要者 B 角色，計時 2 分鐘互換。",
  "Silence sets in quickly when pairs share identical prompts with no role accountability.":
    "當配對共用相同題目、又沒有角色責任時，沉默很快出現。",
  "Build an 8-minute in-class revision window for learners to rewrite two target sentences.":
    "安排 8 分鐘課堂修改時間，讓學習者重寫兩個目標句子。",
  "Fluent learners may not need starters, while task motivation could be the larger factor.":
    "流利的學習者可能不需要句型開頭，任務動機可能是更大的因素。",
  "Design a unit whose goals, evidence, and activities align — then test it in a real lesson.":
    "設計一個目標、證據與活動一致的單元——再到真實課堂中驗證。",
  "Request an alternative diagnostic viewpoint and one practice from another teaching context.":
    "請求一個替代診斷觀點，以及一個來自不同教學情境的練習。",
  "Language group class where marked assignments and written comments are returned to learners.":
    "批改作業與書面評語會發回給學習者的語言團體班。",
  "Language group class where pair and group speaking stalls or relies on a few vocal learners.":
    "配對與小組口說停滯、或依賴少數敢說的學習者的語言團體班。",
  "Transfer case still needs stronger use of opposing evidence before choosing an intervention.":
    "遷移個案在選擇介入前，仍需要更充分運用反對證據。",
  "Some learners may still stay quiet even with assigned roles if the language load is too high.":
    "若語言負荷太高，即使指派角色，有些學習者仍可能保持沉默。",
  "Dense corrections overload learners and rarely translate into self-correction on the next draft.":
    "密集的糾正讓學習者負荷過重，很少轉化為下一稿的自我修正。",
  "Free writing may overload planning and language control, so learners avoid the target structure.":
    "自由寫作可能讓規劃與語言控制負荷過重，學習者因此避開目標結構。",
  "Reserve 8 minutes of class time to revise two targeted sentences before recording a final score.":
    "課堂上留八分鐘，請學生改兩個句子，改完再打最後的分數。",
  "Sharing blocked. Only a de-identified OEW peer summary is supported. Decline to continue locally.":
    "分享已被阻擋。只支援去識別化的 OEW 同儕摘要。拒絕即可在本機繼續。",
  "Example case with illustrative aggregate data — not measured results and not current student data.":
    "範例個案使用示意性整體資料——不是測量結果，也不是目前的學生資料。",
  "Give 30 seconds of silent note-taking plus two optional sentence starters before pair work begins.":
    "配對活動開始前，給 30 秒靜默做筆記，加上兩個可選的句型開頭。",
  "Send this example summary once for a rule-based alternative viewpoint and practice. No model call.":
    "把這份範例摘要送出一次，換取規則式的替代觀點與練習。不呼叫模型。",
  "Errors persist in longer sentences, where feedback on final answers may not have required revision.":
    "錯誤在較長句子中持續存在；對最終答案的回饋可能未曾要求修改。",
  "Exported from this device. Dimensions are against my own baseline — not a ranking or a total score.":
    "從這台裝置匯出。各面向以我自己的基準為準——不是排名或總分。",
  "Limit written feedback to one priority pattern and track accurate revisions.":
    "書面回饋只聚焦一個優先句型，並追蹤正確的修改。",
  "Research evidence and applicability conditions have not yet been checked against an approved source.":
    "研究證據與適用條件尚未對照核准來源查核。",
  "Replace one 5-minute multiple-choice exercise with guided sentence-combining using the target grammar.":
    "把一個 5 分鐘選擇題練習，換成使用目標文法的引導式合併句子。",
  "When work is already closed and graded, learners treat comments as retrospective rather than actionable.":
    "當作業已經結案評分，學習者把評語當回顧，而不是可行動的指引。",
  "Return drafts with one prioritized, actionable comment and hold the numerical grade until after revision.":
    "發回草稿時只給一個優先、可行動的評語，數字成績延到修改後。",
  "In a 15-minute free-writing task, accurate use of the target grammar was 32% of attempted target structures.":
    "在 15 分鐘自由寫作任務中，目標文法的正確使用占嘗試目標結構的 32%。",
  "Return comment-only drafts for one lesson cycle and release grades after learners log one concrete revision.":
    "這次先只發評語，等學生寫下自己改了什麼，再公布分數。",
  "The baseline does not show what feedback learners actually received or whether they revised earlier writing.":
    "基準資料未顯示學習者實際收到什麼回饋，或是否修改了先前的寫作。",
  "Your draft is preserved. Try again later with a new consent preview, or continue without the peer viewpoint.":
    "你的草稿已保留。稍後用新的同意預覽再試，或不使用另一種教學觀點繼續。",
  "Common aggregate error patterns were verb-form errors after time markers and missing agreement in longer sentences.":
    "常見的整體錯誤型態是時間標記後的動詞形式錯誤，以及長句中缺少一致性。",
  "Let pairs rehearse one shared summary line before nominating any report and note whether quieter pairs participate.":
    "點人發表前，先讓兩人一起練一句摘要，留意平常安靜的組有沒有參與。",
  "Preset case (derived from NEEDS: feedback-ignored) · Deterministic classroom hypotheses — edit to match your class.":
    "預設個案（源自需求：回饋被忽略）· 規則式課堂假設——請修改以符合你的班級。",
  "Multiple-choice items supplied four options; free writing required simultaneous content planning and language control.":
    "選擇題提供四個選項；自由寫作要求同時規劃內容與控制語言。",
  "Preset case (derived from NEEDS: students-not-speaking) · Deterministic classroom hypotheses — edit to match your class.":
    "預設個案（源自需求：學生不開口）· 規則式課堂假設——請修改以符合你的班級。",
  "Give pairs a new prompt without sentence starters or AI. Observe who takes an independent turn using the target language.":
    "給配對一個新題目，不提供句型開頭、不用 AI。觀察誰能獨立用目標語言發言。",
  "Strengthen diagnostic transfer: require opposing evidence and a parallel-task check before selecting the next intervention.":
    "強化診斷遷移：選擇下一個介入前，要求反對證據與平行任務檢核。",
  "Only 9 of 28 learners attempted the target structure more than once; most others avoided it or used a simpler known pattern.":
    "28 位學習者中只有 9 位嘗試目標結構超過一次；多數其他人避開它，或使用較簡單的已知句型。",
  "Add 30 seconds of silent keyword jotting plus two optional starters, then compare speaking duration with the previous lesson.":
    "先給 30 秒安靜寫關鍵字，附兩個可用可不用的句子開頭，再和上一堂比說了多久。",
  "Read a short course here, then do its practice task in your next lesson. Further-reading links are at the end of each course.":
    "在這裡讀一門短課程，再到你的下一堂課做它的練習任務。延伸閱讀連結在每門課的結尾。",
  "Teacher now separates selected-response accuracy from free-writing accurate use instead of treating the test score as mastery.":
    "教師現在把選擇題正確率與自由寫作正確使用分開看，不再把測驗分數當成精熟。",
  "Illustrative example case. The two figures have different denominators: learners in the first, attempted target structures in the second.":
    "示意性範例個案。兩個數字分母不同：第一個是學習者人數，第二個是嘗試的目標結構數。",
  "Request another viewpoint on this challenge and one practice from a different teaching context. Nothing leaves this browser in this preview.":
    "請求另一個觀點看這個挑戰，以及一個來自不同教學情境的練習。此預覽中，什麼都不會離開這個瀏覽器。",
  "Fetch the peer public catalog (14 approved micro-modules) and request one alternative diagnostic viewpoint using only the de-identified summary below.":
    "取得同儕公開目錄（14 個核准短課程），並只用下方去識別化摘要請求一個替代診斷觀點。",
  "Tally how many learners produce an accurate targeted revision in class and check whether the same error drops on the next ungraded draft — no AI needed.":
    "數一數課堂上有幾個人改對，再看下一份還沒評分的草稿，同樣的錯有沒有變少。不需要 AI。",
  "Return drafts with a single actionable comment, hold the numerical grade until after an 8-minute in-class revision, and have learners underline their change.":
    "發回草稿時只給一個可行動評語，數字成績延到 8 分鐘課堂修改後，並讓學習者劃出自己的修改。",
  "For structured output from a model: paste the challenge, de-identified evidence, and the structured diagnosis. Invalid output is rejected and your draft is kept.":
    "用於模型的結構化輸出：貼上挑戰、去識別化證據與結構化診斷。無效輸出會被拒絕，你的草稿會保留。",
  "No exact keyword match; using the open grammar-transfer preset as a deterministic starting scaffold (no LLM called). Edit any hypothesis below to fit your class.":
    "沒有完全符合的關鍵字；使用公開的文法遷移預設情境作為規則式起始鷹架（未呼叫 LLM）。修改下方任一假設以符合你的班級。",
  "Give 30 seconds to jot two keywords, assign Speaker A and Summarizer B roles with a 2-minute switch, and let pairs rehearse one line before any whole-class sharing.":
    "給 30 秒寫兩個關鍵字，指派說話者 A 與摘要者 B 角色、2 分鐘互換，讓配對在全班分享前預演一句話。",
  "Task conditions differed: multiple-choice items gave four options and no time pressure; free writing required learners to plan content and language at the same time.":
    "任務條件不同：選擇題給四個選項且無時間壓力；自由寫作要求學習者同時規劃內容與語言。",
  "Replace one recognition exercise with guided sentence-combining, focused feedback, and immediate revision; compare accurate use and attempt rate in a parallel free-writing task.":
    "把一個辨識練習換成引導式合併句子、聚焦回饋與立即修改；在平行自由寫作任務中比較正確使用率與嘗試率。",
  "Parallel free-writing sample (illustrative): accurate target-grammar use rose from 32% to 54% of attempted structures, and 17 of 28 learners attempted the structure more than once.":
    "平行自由寫作樣本（示意）：目標文法正確使用從嘗試結構的 32% 上升到 54%，28 位學習者中有 17 位嘗試該結構超過一次。",
  "Practice and feedback design mainly train and reward selected-response recognition, with too little productive retrieval, revision, and feedback on accurate grammar use in writing.":
    "平常只練選，很少練寫和改：練習和回饋多半針對選擇題，很少針對寫作裡的文法。",
  "Compare the same learners on multiple-choice, guided sentence-combining, and short free writing; if guided production is much stronger than free writing, procedural retrieval under writing load is implicated.":
    "比較同一批學習者在選擇題、引導式合併句子與短自由寫作的表現；若引導產出遠強於自由寫作，問題可能在寫作負荷下的程序性提取。",
  "24 of 28 learners (86%) answered target-grammar multiple-choice items correctly; accurate use in 15-minute free writing was 32% of attempted structures; only 9 of 28 attempted the target structure more than once.":
    "28 位學習者中有 24 位（86%）答對目標文法選擇題；15 分鐘自由寫作的正確使用占嘗試結構的 32%；28 位中只有 9 位嘗試目標結構超過一次。",
  "Another possibility is that learners ignore written comments because grades close the task and too many edits compete for attention — shifting to one prioritized comment plus an in-class revision window tests whether timing and scope are the bottleneck.":
    "另一個可能是學習者忽略書面評語，因為成績讓任務結案、太多修改又爭奪注意力——改成一個優先評語加課堂修改時間，可以檢驗時機與範圍是否為瓶頸。",
  "Learners answer grammar multiple-choice items correctly, but cannot use the same target grammar accurately in free writing. The teacher needs to work out whether the gap reflects knowledge that is only recognisable, task conditions, or practice and feedback design — without treating the selected-response score as proof of usable grammar.":
    "學習者答對文法選擇題，卻無法在自由寫作中正確使用同一目標文法。教師需要釐清落差反映的是只能辨識的知識、任務條件，還是練習與回饋設計——而不把選擇題分數當成能運用文法的證明。",
};
Object.assign(ZH, {
  "Select and edit one working hypothesis": "你覺得問題可能出在哪？選擇並修改",
  "Refine your chosen hypothesis (your wording)": "用自己的話修改你選的可能原因",
  "Card 2 · From our materials library": "卡片 2 · 教材庫裡找到的",
  "Open Stack Librarian": "Open Stack 開放書庫圖書館員",
  "Example only — not your classroom data.": "示範數據，不是你的班級。",
  "Example only — not your classroom data. Check these possible causes against your students.": "示範數據，不是你的班級。請對照自己的學生檢查這些可能原因。",
  "My students cannot remember vocabulary": "我的學生背不起來單字",
  "Remembering and using vocabulary": "記住並運用單字",
  "Language lessons with vocabulary learning and practice.": "有單字學習與練習的語言課堂。",
  "No classroom measurements were supplied. Ask the teacher to add their own observations.": "尚未提供課堂數據，請加入自己的觀察。",
  "No classroom measurements were supplied. Add a classroom observation below.": "你尚未提供課堂數據，請在下方加入自己的課堂觀察。",
  "No classroom measurements supplied; example data is not the teacher's classroom data.": "尚未提供課堂數據；示範數據不是你的班級。",
  "Possible cause, not an observed result.": "可能原因，尚未經課堂觀察證實。",
  "Check whether learners already recall words independently.": "檢查學生是否已能獨立回想單字。",
  "Check how often learners already review across days.": "檢查學生是否已跨日複習。",
  "Check whether learners can use the words in unfamiliar sentences.": "檢查學生能否在陌生句子中運用單字。",
  "Hide the word list and ask learners to recall five meanings or forms before showing the answers.": "遮住單字表，先讓學生回想五個字義或拼法，再公布答案。",
  "Repeat a short closed-list recall check the next day and one week later.": "隔天考一次，一週後再考一次，都不看單字表。",
  "Ask learners to use five target words in new personal sentences without copying the textbook.": "選五個單字，請學生不抄課本，各寫一句跟自己有關的句子。",
  "A word may be familiar when students see it but unavailable when they need it. Compare recognition, unaided recall, and use in a new sentence before choosing a remedy.": "學生看到單字可能認得，真正需要時卻想不起來。先比較辨識、不看答案回想及新句子運用，再決定如何教。",
  "Recall, space, and use": "回想、間隔複習、情境運用",
  "Use five target words: recall without the list, check answers, then use the words in a meaningful sentence. Repeat on later days.": "挑選五個目標單字，不看表回想、核對答案，再放進有意義的句子。隔幾天重做。",
  "Vocabulary lessons where learners recognize words but forget or cannot retrieve them.": "學生認得單字，卻容易忘記或無法回想的課堂。",
  "Five-word recall and spaced practice": "五個單字的回想與間隔練習",
  "Choose five target words and check unaided recall before practice.": "挑選五個目標單字，先檢查學生不看答案能記得多少。",
  "Use each word in a meaningful new sentence, then check against the list.": "用每個單字造一個有意義的新句子，再核對單字表。",
  "Repeat an unaided recall check the next day and one week later; record actual counts.": "隔天與一週後重做不看答案的回想練習，記錄實際答對數。",
  "Compare your own initial recall count with the delayed recall and use in new sentences. Do not use example numbers as your baseline.": "記下第一次想得起幾個字，再和之後幾次比，也看看新句子裡用不用得出來。請用自己班上的數字。",
  "This is not my problem / describe it again": "這不是我的問題／重新描述",
  "Choose how to get teaching suggestions": "選擇如何取得教學建議",
  "Similar saved suggestions — check whether they fit before reuse.": "相似的已存建議（候選池）——先確認是否適合你的班級再使用。",
  "Allow once: ask AI for new suggestions": "同意這一次：請 AI 產生新建議",
  "Your configured AI provider (free Cloudflare Workers AI if unavailable)": "你設定的 AI 服務（無法使用時改用免費 Cloudflare Workers AI）",
  "Only the following problem description will be sent to the named AI service. Check that it has no names or identifying information.": "只會將以下問題描述傳送給所列的 AI 服務。請確認沒有姓名或可識別身分的資訊。",
  "Continue without sending anything": "不傳送資料，繼續使用本機建議",
  "Local suggestions only — no AI request was sent.": "僅使用本機建議，未送出 AI 請求。",
  "Cache hit · Reusing a similar saved suggestion on this device. No AI request was sent.": "快取命中：重新使用這個裝置上相似的已存建議，未送出 AI 請求。",
  "Review and save this suggestion on this device": "檢查並把這份建議存到此裝置",
  "Save only this de-identified problem and AI suggestion for later matching. No notes, keys or classroom records. Check for names and identifiers.": "只儲存去識別化的問題描述與 AI 建議，供日後配對。不儲存備註、鑰匙或課堂紀錄。請確認沒有姓名或身分資訊。",
  "I checked — save locally": "我已檢查，確定存到本機",
  "Do not save": "不要儲存",
  "Saved locally for future matching.": "已存到本機，供日後相似問題配對。",
  "Could not save locally.": "無法寫入本機。",
  "Privacy check failed. Nothing was saved.": "隱私檢查未通過，沒有儲存資料。",
  "Privacy check failed. Remove identifying information before continuing.": "隱私檢查未通過，請移除可識別資訊再繼續。",
  "Review before visiting the partner website": "前往合作網站前，請確認資料",
  "The browser will request only public course and website information. Your problem and notes stay on this device for this step.": "這一步只向合作網站取得公開課程及網站資訊。你的問題和備註留在此裝置。",
  "Partner website address": "合作網站網址",
  "Partner website": "合作網站",
  "Website address": "網站網址",
  "Purpose": "用途",
  "Read public course information; prepare an example suggestion locally.": "讀取公開課程資訊；在本機產生示範教學建議。",
  "Your problem": "你的問題",
  "Classroom observation": "課堂觀察紀錄",
  "Your possible cause": "你覺得問題可能出在哪",
  "Teaching setting": "教學情境",
  "Learner context": "學習者背景",
  "Focus skills": "重點教學能力",
  "One Lesson, Many Entry Points: Planning for Mixed-Ability Language Classes": "一堂課，多種切入方式：規劃程度不同的語言課堂",
  "Seeing the Learner Behind the Silence: How Language Learning Actually Progresses": "看見沉默背後的學習者：語言學習如何真正進步",
  "Grammar as a Choice, Not a Rule List: Teaching Form, Meaning, and Use Together": "文法是選擇，不是規則清單：一起教形式、意義與用法",
  "Hearing the Difference First: Pronunciation Teaching Built on Sound Contrasts": "先聽出差異：以語音對比為基礎的發音教學",
  "Start from the Evidence: Aligning Goals, Assessment, and Activities": "從證據開始：讓目標、評量與活動一致",
  "Designing More Than One Door into a Language Task": "為語言任務設計不只一種參與方式",
  "Questions That Give Thinking Room to Happen": "用提問留出思考空間",
  "Structuring Pair and Group Work So Everyone Speaks": "讓每個人都說話：規劃配對與小組活動",
  "Small Evidence, Timely Decisions: Formative Assessment in Language Lessons": "小證據、即時決定：語言課的形成性評量",
  "Feedback Learners Can Act On": "讓學習者能採取行動的回饋",
  "Decide Before You Delegate: Auditing AI Output in the Language Classroom": "先決定再委託：檢查語言課堂的 AI 產出",
  "Choose the Tool After the Purpose: A Digital Resource Decision Routine": "先確認目的再選工具：數位資源決策流程",
  "Own One Small Step: A Four-Week Professional Growth Plan": "掌握一個小步驟：四週教師成長計畫",
  "One Puzzle, One Lesson, One Decision: Micro-Inquiry for Language Teachers": "一個疑問、一堂課、一個決定：語言教師的小型探究",
  "d01-linguistic-knowledge.grammar": "文法",
  "d01-linguistic-knowledge.phonology": "語音",
  "d01-linguistic-knowledge.discourse": "篇章與語用",
  "d02-second-language-acquisition.declarative-procedural-knowledge": "陳述性與程序性知識",
  "d02-second-language-acquisition.input-interaction-output": "輸入、互動與產出",
  "d02-second-language-acquisition.learner-development": "學習者發展",
  "d03-learning-sciences.motivation-affect": "動機與情意",
  "d03-learning-sciences.cognitive-load": "認知負荷",
  "d03-learning-sciences.memory-retrieval": "記憶與提取練習",
  "d04-teacher-language-proficiency.target-language-proficiency": "目標語言能力",
  "d04-teacher-language-proficiency.classroom-language": "課堂語言",
  "d04-teacher-language-proficiency.academic-language": "學術語言",
  "d05-curriculum-design.curriculum-alignment": "課程對齊",
  "d05-curriculum-design.backward-design": "逆向設計",
  "d05-curriculum-design.sequencing": "課程排序",
  "d06-instructional-design.task-design": "任務設計",
  "d06-instructional-design.scaffolding": "支架",
  "d06-instructional-design.lesson-structure": "課堂結構",
  "d07-language-teaching-methodology.practice-design": "練習設計",
  "d07-language-teaching-methodology.questioning": "提問",
  "d07-language-teaching-methodology.explanation-modeling": "說明與示範",
  "d08-language-skills-pedagogy.writing-pedagogy": "寫作教學",
  "d08-language-skills-pedagogy.speaking-pedagogy": "口說教學",
  "d08-language-skills-pedagogy.pronunciation-pedagogy": "發音教學",
  "d09-materials-and-resources.materials-selection": "教材選擇",
  "d09-materials-and-resources.materials-adaptation": "教材改編",
  "d09-materials-and-resources.resource-evaluation": "資源評估",
  "d10-assessment-and-feedback.assessment-alignment": "評量對齊",
  "d10-assessment-and-feedback.formative-assessment": "形成性評量",
  "d10-assessment-and-feedback.feedback": "有效回饋",
  "d11-classroom-management.classroom-management": "班級經營",
  "d11-classroom-management.participation-structures": "參與結構",
  "d11-classroom-management.pacing": "節奏與時間",
  "d12-differentiation-and-inclusion.learner-variability": "學習者差異",
  "d12-differentiation-and-inclusion.differentiation": "差異化",
  "d12-differentiation-and-inclusion.inclusion": "融合與無障礙",
  "d13-intercultural-and-multilingual-education.intercultural-communication": "跨文化溝通",
  "d13-intercultural-and-multilingual-education.multilingual-resources": "多語資源",
  "d13-intercultural-and-multilingual-education.sociocultural-context": "社會文化脈絡",
  "d14-digital-and-ai-pedagogy.ai-output-evaluation": "AI 輸出判讀",
  "d14-digital-and-ai-pedagogy.digital-resources": "數位資源",
  "d14-digital-and-ai-pedagogy.privacy-safety": "隱私與安全",
  "d15-professional-development.reflection": "反思",
  "d15-professional-development.teacher-inquiry": "教學探究",
  "d15-professional-development.professional-growth": "持續專業成長",
  "Continue →": "繼續 →",
  "group": "團體課堂",
  "individual": "個別學習",
  "one-to-one": "一對一教學",
  "CC BY 4.0 (proposed)": "CC BY 4.0（擬議）",
  "Technical JSON (optional)": "技術資料 JSON（選看）",
  "Privacy check: passed. Your data has not been sent.": "隱私檢查：通過，你的資料沒有送出",
  "Unverified partner website": "尚未驗證的合作網站",
  "Classroom practice": "課堂做法",
  "Compare your own baseline with the next-lesson attempt and accurate-use rates on a fresh prompt. Do not use example numbers.": "用自己的課堂基準比較下堂課新題目的嘗試率及正確使用率，不要使用示範數字。",
  "Learning Map": "教學建議",
  "Peer request declined — zero network requests were sent.": "已拒絕：這一步未送出任何請求。",
  "No classroom measurements supplied; example data is not the teacher's classroom data.": "尚未提供課堂數據。示範數據不是你的班級。",
  "Website trust checks": "網站信任檢查",
  "Request one alternative teaching perspective.": "取得另一種教學觀點。",
  "Ask the Open Stack librarian on your behalf?": "是否同意請教材庫圖書館員幫你找教材？",
  "Contacting the partner website after your confirmation.": "依照你的同意，正在聯絡合作網站。",
  "Optional: use the AI setup above to connect your own provider. You can use the main website without AI.": "選填：使用上方 AI 設定連接你的服務。即使不用 AI，也能使用主要網站。",
  "Open Educator Web Assistant": "Open Educator Web 教學助教",
  "Turn one real classroom challenge into an evidence-based professional growth cycle.": "把實際課堂問題轉為有證據的教師成長計畫。",
  "Cache hit · Saved AI suggestion (not a new call)": "快取命中：已存 AI 建議（沒有再次呼叫 AI）",
  "This suggestion was prepared locally, not a report from a teacher or a live partner response.": "這份建議在本機產生，並非其他老師的實測回報或合作網站即時回答。",
  "Avoid names and identifying information. Your de-identified input is kept in this browser when you return.": "請勿輸入姓名或可識別身分的資訊。離開後再回來，去識別化的輸入仍會保留在此瀏覽器。",
  "No API key required": "不需要 AI 使用鑰匙",
  "Assistant needs your AI provider key. Open Assistant settings to add it.": "如需使用 AI 助教，請在上方填入你自己的 AI 使用鑰匙（選填）。",
  "Assistant connected to this page.": "AI 助教已連線。",
  "Assistant could not load.": "無法載入 AI 助教。",
  "Agents working for you": "正在協助你的 Agent",
  "New chat": "開始新對話",
  "Type a request…": "輸入你的問題…",
  "Send": "送出",
  "Update": "補充",
  "Allow once": "同意這一次",
  "Decline": "拒絕",
  "Confirm actions": "確認操作",
  "Review actions": "檢查操作",
  "Waiting for your approval": "等待你同意",
  "Request": "請求", "Load network": "載入網站", "Model call": "呼叫模型", "Tool": "工具",
  "Load peer network": "讀取合作網站", "Peer delegation": "委派合作網站", "MCP request": "MCP 請求",
  "Service request": "服務請求", "External authorization": "外部授權", "Website action review": "檢查網站操作",
  "Website action": "網站操作", "Running": "執行中", "Completed": "完成", "Approved": "已同意",
  "Declined — not run": "已拒絕，未執行", "Cancelled — not run": "已取消，未執行", "Refused": "已拒絕",
  "Outcome unknown — check before retrying": "結果不明，重試前應檢查",
  "Response received — business outcome unverified": "已收到回應，實際結果尚未驗證",
  "Failed": "失敗", "Interrupted": "已中斷", "Recorded": "已記錄",
  "Save this growth cycle?": "要儲存這份成長計畫嗎？",
  "Save growth cycle": "儲存成長計畫",
  "Keep current draft": "保留原草稿",
  "Do not save": "不要儲存",
  "⚙ Developer": "⚙ 開發者紀錄",
  "Clear saved key": "清除已存的 AI 使用鑰匙",
  "Other teachers' classroom evidence": "其他老師回報的課堂證據",
  "Internal settings controls": "內部設定控制項",
  "You review and approve draft changes and saves before they happen. Agent activity and your decisions stay visible in the assistant.": "草稿修改或儲存前會請你確認。助教會顯示 Agent 執行過程及你的決定。",
  "Agent activity & approvals": "Agent 執行紀錄與授權",
  "Agent execution activity": "Agent 執行紀錄",
  "Export activity log": "下載執行紀錄",
  "Update this growth cycle draft?": "要更新這份成長計畫草稿嗎？",
  "This changes the current draft in your browser, but does not save a growth cycle. Review all values before allowing the change.": "這只修改瀏覽器中的草稿，不會正式儲存成長計畫。請核對所有內容再同意。",
  "Update draft": "更新草稿",
  "Keep current draft": "保留原草稿",
  "Exact destination and arguments": "完整目的地與操作資料",
  "Another possibility is that silence in pair work reflects a missing information gap or unclear turn roles rather than low motivation — adding a brief silent think-write step and concrete speaker/listener roles tests whether structure unlocks talk.": "另一種可能是配對活動缺少資訊差或角色分工不清，不一定是動機低落。先讓學生安靜思考、寫關鍵字，再分配說話者和聽者角色，觀察是否增加口語參與。",
  "Think-write, role-switch pair talk": "先想、先寫，再交換角色對話",
  "Give 30 seconds to jot two keywords, assign Speaker A and Summarizer B roles with a 2-minute switch, and let pairs rehearse one line before any whole-class sharing.": "給 30 秒寫兩個關鍵字，指定 A 說話、B 摘要，每兩分鐘交換；全班分享前讓兩人先練習一句。",
  "Group language classes where pair work stalls or the same few voices dominate.": "配對活動容易停滯，或總是少數學生發言的團體語言課。",
  "Another possibility is that learners ignore written comments because grades close the task and too many edits compete for attention — shifting to one prioritized comment plus an in-class revision window tests whether timing and scope are the bottleneck.": "另一種可能是分數讓學生覺得任務已結束，加上修改項目太多。只提供一項優先建議並安排課堂修改時間，觀察時間與範圍是否是問題。",
  "One-target comment-first revision": "先看一項回饋，再修改",
  "Return drafts with a single actionable comment, hold the numerical grade until after an 8-minute in-class revision, and have learners underline their change.": "發回只有一項可執行回饋的草稿，保留分數至 8 分鐘課堂修改後再公布，請學生畫線標記修改處。",
  "Language classes where marked work is glanced at for the score without revision.": "學生只看分數、不修改作業的語言課堂。",
  "Another possibility is that selected-response success shows recognition under heavy cueing, while free writing removes those cues and adds planning load, so the gap may reflect task support and procedural practice rather than missing declarative knowledge.": "另一種可能是選擇題提供大量線索，學生只需辨識；自由寫作移除線索，還增加構思負擔，因此落差可能來自任務支持與實作練習不足，而非完全不懂文法。",
  "Fade the cue, then revise": "逐步移除線索，再修改",
  "Provide a removable sentence frame, guided sentence-combining practice, focused feedback, and immediate revision before a parallel free-writing task.": "提供可逐步移除的句型框架、引導合併句子、聚焦回饋與立即修改，再做難度相近的自由寫作。",
  "Group language classes where learners recognize a grammar form in exercises but do not yet use it accurately in free writing.": "學生能在練習中辨識文法，但尚無法於自由寫作正確運用的團體語言課。",
  "Think, write, then speak": "先想、再寫、最後說",
  "Another possibility is that the learner has too little silent formulation time before being expected to answer, so short responses may reflect processing load rather than lack of knowledge.": "另一種可能是學生回答前沒有充分的安靜思考時間；簡短回答可能反映處理負擔，而非知識不足。",
  "Give the learner 20 seconds to write key words, provide one sentence starter, wait five seconds after the prompt, and then invite a spoken answer.": "給學生 20 秒寫關鍵字，提供一句開頭，提問後等五秒再請他口頭回答。",
  "One-to-one language tutoring with a learner who answers accurately in writing but briefly in speech.": "書面回答正確、口頭回答簡短的一對一語言課。",
  "Unit navigation": "單元導覽",
  "Course units": "課程單元",
  "← Previous unit": "← 上一單元",
  "Next unit →": "下一單元 →",
  "Start here: check your prior knowledge": "從這裡開始：檢查先備知識",
  "Theory: backward design": "理論：逆向設計",
  "Key concepts": "核心概念",
  "Teaching case": "教學案例",
  "Guided practice": "引導練習",
  "Independent practice": "獨立練習",
  "Formative rubric": "形成性評量規準",
  "Use feedback and revise": "依回饋修改",
  "Transfer: try an unfamiliar skill or context": "遷移：在新技能或情境中試用",
  "Essential question": "核心問題",
  "What you will be able to do": "你學完能做到什麼",
  "Enduring understandings": "長久理解",
  "How the example works, step by step": "逐步看懂範例",
  "Success evidence": "成功的證據",
  "Reflection questions": "反思問題",
  "Variability is information, not a ranking": "差異是資訊，不是排名",
  "Same destination, different scaffolding": "目標相同，鷹架不同",
  "Tier the process before tiering the product": "先調整學習過程，再調整成果要求",
  "Participation has more than one shape": "參與不只一種形式",
  "Understanding grows before speaking": "理解先於開口",
  "Input must be understandable and slightly stretching": "輸入要能理解，也要略有挑戰",
  "Interaction turns input into learning": "互動讓輸入變成學習",
  "Output consolidates, it does not just display": "輸出能鞏固學習，不只是展示",
  "Form, meaning, and use are three different questions": "形式、意義與用法是三個不同問題",
  "Contrast teaches faster than definition": "對比比定義更快幫助理解",
  "Errors are diagnostic, not just wrong": "錯誤是診斷線索，不只是答錯",
  "Grammar lives in discourse": "文法存在於語篇中",
  "Intelligibility before accent": "先求聽得懂，不必追求口音",
  "Perception leads production": "先辨識聲音，再練習發音",
  "The chart is a map, not a test": "音標表是地圖，不是考試",
  "Small doses, often": "少量、多次練習",
  "Coverage is not a goal": "教完範圍不是學習目標",
  "Evidence before activities": "先想證據，再設計活動",
  "Alignment is a chain, and it breaks at the weakest link": "目標、評量與活動環環相扣",
  "Less, but connected": "少而相互連結",
  "Barriers live in the task, not only in learners": "障礙也可能在任務設計，不只在學生",
  "Choice with a common destination": "提供選擇，但目標一致",
  "Scaffolds are temporary bridges": "鷹架是暫時的橋梁",
  "Anticipate variation before the lesson": "課前預想學生的差異",
  "Two kinds of questions": "兩種提問方式",
  "Wait time is thinking time": "等待時間就是思考時間",
  "Nomination shapes participation": "點名方式影響參與",
  "Follow up, do not just evaluate": "追問，不只判斷對錯",
  "Collaboration needs a reason": "合作需要真正的理由",
  "Roles distribute airtime": "角色分工讓每個人都有發言時間",
  "Language support before group work": "小組活動前提供語言支持",
  "A safe route to the whole class": "安全地過渡到全班分享",
  "Evidence is only formative if it changes something": "證據能帶來改變，才是形成性評量",
  "Match the check to the goal": "讓檢核對準學習目標",
  "Low burden, high frequency": "低負擔、高頻率",
  "Read aggregates, respect limits": "看整體資料，也尊重限制",
  "Specific beats encouraging-but-vague": "具體回饋勝過模糊鼓勵",
  "Less, but prioritised": "減少回饋，排出優先順序",
  "Feedback needs a next attempt": "回饋之後需要再試一次",
  "Tone protects risk-taking": "語氣保護學生嘗試的勇氣",
  "The five-gate audit": "五道檢查關卡",
  "Fluent is not the same as true": "流暢不等於正確",
  "Agency audit": "檢查決定權",
  "Data minimisation": "只提供必要資料",
  "The exit ramp": "保留退出方式",
  "Purpose before features": "目的優先，功能其次",
  "The barrier scan": "檢查學習障礙",
  "Rights and data check": "權利與資料檢查",
  "The analogue rival": "不用數位工具的替代方案",
  "Fallback in one line": "用一句話寫好備案",
  "Problem before course": "先找問題，再選課程",
  "One step, fully owned": "自己決定一個小步驟",
  "Evidence at both ends": "前後都收集證據",
  "The review appointment": "預先安排檢視時間",
  "Shortfall without shame": "看見不足，不自責",
  "Puzzle to question": "把困惑轉成問題",
  "Evidence you already touch": "善用你已有的課堂證據",
  "One variable discipline": "一次只改一個變項",
  "Same ruler twice": "前後用同一把尺",
  "Decide, with limits": "在證據限制內做決定"
});
export const ZH_PATTERNS = [
  [/^Source: (.+) · Licen[cs]e: (.+)$/, (m) => '來源：' + translateText(m[1]) + ' · 授權：' + m[2]],
  [/^(Request|Load network|Agent|Model call|Tool|Load peer network|Peer delegation|MCP request|Service request|External authorization|Website action review|Website action) · (.+)$/, (m) => [translateText(m[1]), ...m[2].split(" · ").map(translateText)].join(" · ")],
  [/^Unit (\d+) of (\d+)$/, "第 $1／$2 單元"],
  [/^← Previous unit: (.+)$/, (m) => "← 上一單元：" + translateText(m[1])],
  [/^Next unit: (.+) →$/, (m) => "下一單元：" + translateText(m[1]) + " →"],
  [/^Step 3 of 3 · (.+)$/, "第 3／3 步 · $1"],
  [/^Verified (.+) \((\d+) approved micro-modules in public catalog\)\. AI does not decide for you\.$/, "已確認 $1（公開目錄共 $2 門短課程）。AI 不替你做決定。"],
  [/^Use saved suggestion: (.+) \((\d+)%\)$/, (m) => "使用已存建議：" + translateText(m[1]) + "（相似度 " + m[2] + "%）"],
  [/^Context: (.+)$/, (m) => "適用情境：" + translateText(m[1])],
  [/^Source: (.+)$/, "來源：$1"],
  [/^No-AI Transfer Check: (.+)$/, (m) => "不用 AI 的學習成效檢查：" + translateText(m[1])],
  [/^Teacher initial note: (.+)$/, "教師課堂觀察：$1"],
  [/^Thinking… usually about 10 seconds\. \((\d+)s\)$/, "思考中…通常約 10 秒。（$1 秒）"],
  [/^Still thinking… \((\d+)s\)$/, "還在思考…（$1 秒）"],
  [/^(\d+) courses? found\.$/, "找到 $1 門課程。"],
  [/^(\d+) of (\d+) steps (completed|done)\.?$/, "已完成 $1／$2 步。"],
  [/^Step (\d+) of (\d+): (.+)$/, (m) => `第 ${m[1]}／${m[2]} 步：${translateText(m[3])}`],
  [/^About (\d+) min(utes)?$/, "約 $1 分鐘"],
  [/^About (\d+) min · (.+)\. Why this one: (.+)\.$/, (m) => `約 ${m[1]} 分鐘 · ${translateText(m[2])}。推薦原因：${translateText(m[3])}。`],
  [/^(.+) · about (\d+) min · (.+)$/, (m) => `${translateText(m[1])} · 約 ${m[2]} 分鐘 · ${m[3].split(" · ").map(translateText).join(" · ")}`],
  [/^(.+) — about (\d+) min(utes)?\.? ?(.*)$/, (m) => `${m[1]} — 約 ${m[2]} 分鐘。${m[4] ? translateText(m[4]) : ""}`],
  [/^Featured courses are shown above\. Search or filter to explore all (\d+) courses\.$/,
    "上方顯示精選課程。搜尋或篩選即可瀏覽全部 $1 門課程。"],
  [/^(\d+) saved growth cycle\(s\) · (\d+) course\(s\) started · (\d+) Studio design\(s\)\. Stored only in this browser\.$/,
    "已儲存 $1 個成長循環 · 已開始 $2 門課程 · $3 份 Studio 設計。只存在這個瀏覽器。"],
  [/^Continue “(.+)” \((\d+) of (\d+) steps done\)$/, "繼續「$1」（已完成 $2／$3 步）"],
  [/^Saved (.+)$/, "儲存於 $1"],
  [/^Decision recorded: (.+)\.$/, (m) => `已記錄決定：${translateText(m[1])}。`],
  [/^Hypothesis marked (.+)\.$/, (m) => `假設已標記為${translateText(m[1])}。`],
  [/^Exact de-identified JSON preview for (.+):$/, "即將送往 $1 的去識別化 JSON 完整預覽："],
  [/^Keyword-routed to nearest open preset \((.+)\) — deterministic local matching \(no LLM called\)\. Edit any hypothesis below to fit your class\.$/,
    "已依關鍵字對應到最接近的公開預設情境（$1）——本機規則配對（未呼叫 LLM）。可修改下方任一假設以符合你的班級。"],
  [/^Keyword-routed to the prewritten "(.+)" tree \(matched: (.+)\) — deterministic local matching, no AI called\. Edit any hypothesis below to fit your class\.$/,
    (m) => `已依關鍵字對應到預寫診斷樹「${translateText(m[1])}」（命中：${m[2]}）——本機規則配對，未呼叫 AI。可修改下方任一假設以符合你的班級。`],
  [/^AI-generated diagnosis \(free Cloudflare Workers AI\) for your input: "(.+)"\.( Your AI was unavailable, so the free AI was used instead\.)? Check each hypothesis against your class\.$/,
    (m) => `AI 產生的診斷（免費 Cloudflare Workers AI），依你的輸入：「${m[1]}」。${m[2] ? "你的 AI 無法使用，改用免費 AI。" : ""}請逐一對照你的班級檢視假設。`],
  [/^Generated by your own AI \(BYOK\) for your input: "(.+)" — check each hypothesis against your class\.$/,
    "由你的 AI依你的輸入產生：「$1」——請逐一對照你的班級檢視假設。"],
  [/^No keyword match, and AI diagnosis was unavailable \((.+)\)\. Showing a general diagnosis for "(.+)" — or pick the closest type below\.$/,
    "沒有關鍵字命中，AI 診斷也無法使用（$1）。先顯示「$2」的通用診斷——或在下方自己選最接近的類型。"],
  [/^You selected this diagnosis type \((.+)\) · Prewritten hypotheses, no AI called\. Edit any hypothesis below to fit your class\.$/,
    (m) => `你選擇了這個診斷類型（${translateText(m[1])}）· 預寫假設，未呼叫 AI。可修改下方任一假設以符合你的班級。`],
  [/^For your bottleneck: "(.+)"$/, "針對你的瓶頸：「$1」"],
  [/^Your bottleneck: "(.+)"$/, "你的瓶頸：「$1」"],
  [/^Your words: "(.+)"$/, "你的原文：「$1」"],
  [/^A saved cycle was reloaded from this browser \(saved (.+)\)\. Your earlier decisions are restored where compatible\.$/,
    "已從這個瀏覽器重新載入儲存的循環（儲存於 $1）。先前的決定已在相容範圍內還原。"],
  [/^Baseline (\S+) → revised (\S+) \(change ([^)]+)\); independent transfer (\S+)\.(.*)$/,
    (m) => `基準 ${m[1]} → 修訂後 ${m[2]}（變化 ${m[3]}）；獨立遷移 ${m[4]}。${m[5] ? translateText(m[5].trim()) : ""}`],
  [/^Essential question: (.+)$/, (m) => `核心問題：${translateText(m[1])}`],
  [/^Estimated Time: (\d+) min$/, "預估時間：$1 分鐘"],
  [/^License: (.+)$/, (m) => `授權：${translateText(m[1])}`],
  [/^Your summary is matched against the public catalog in your browser — it is not sent out\. \(Our materials library is called Open Stack: (.+)\)$/, (m) => "你的摘要只在瀏覽器裡和公開目錄比對，不會送出。（我們的教材庫叫 Open Stack："+m[1]+"）"],
  [/^Why: find a ready-made resource for your problem\. Your summary is matched against the public catalog in your browser — it is not sent out\. \(Library: Open Stack, (.+)\)$/, (m) => '為什麼查：幫你找一份現成教材。你的摘要只在瀏覽器裡和公開目錄比對，不會送出。（教材庫：Open Stack，' + m[1] + '）'],
  [/^Focus skills: (.+)$/, (m) => "重點教學能力：" + m[1].split(", ").map(translateText).join("、")],
  [/^(\d+)\. (.+)$/, (m) => `${m[1]}. ${translateText(m[2])}`],
  [/^Will send: (.+) \/ (.+)$/, (m) => `將送出：${translateText(m[1])}／${translateText(m[2])}`],
  [/^Connected\. This key works with (.+)\.$/, "已連線。這把金鑰可以用於 $1。"],
  [/^The service rejected this key \(HTTP (\d+)\)\. Check the key and try again\.$/,
    "服務拒絕了這把金鑰（HTTP $1）。請檢查金鑰後再試。"],
  [/^The service answered HTTP (\d+)\. The key may still work; you can save and try\.$/,
    "服務回應 HTTP $1。金鑰可能仍可使用；你可以先儲存再試。"],
  [/^Service: (.+) · Model: (.+)$/, (m) => `服務：${translateText(m[1])} · 模型：${m[2]}`],
  [/^(.+): (.+)$/, (m) => { const key = translateText(m[1]); return key === m[1] ? m[0] : key + "：" + translateText(m[2]); }],
];

export function translateText(text) {
  const trimmed = String(text).trim();
  if (!trimmed) return text;
  if (Object.hasOwn(ZH, trimmed)) return ZH[trimmed];
  for (const [pattern, replacement] of ZH_PATTERNS) {
    const match = pattern.exec(trimmed);
    if (!match) continue;
    return typeof replacement === "function"
      ? replacement(match)
      : trimmed.replace(pattern, replacement);
  }
  return text;
}

export function getLang(storage = globalThis.localStorage, browserLanguage = globalThis.navigator?.language) {
  try {
    const saved = storage?.getItem(LANG_KEY);
    if (saved === "zh-Hant" || saved === "en") return saved;
  } catch { /* fall back to the browser setting */ }
  return /^zh(?:-|$)/i.test(browserLanguage || "") ? "zh-Hant" : "en";
}

export function setLang(lang, storage = globalThis.localStorage) {
  try { storage?.setItem(LANG_KEY, lang === "zh-Hant" ? "zh-Hant" : "en"); }
  catch { /* private mode: language simply does not persist */ }
  return getLang(storage);
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE"]);

export function translateTree(root) {
  if (!root) return;
  const doc = root.ownerDocument || root;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest("[data-no-i18n]")) continue;
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed || !/[A-Za-z]/.test(trimmed)) continue;
    const translated = translateText(trimmed);
    if (translated !== trimmed) {
      node.nodeValue = raw.replace(trimmed, () => translated);
    }
  }
  // Prefilled field values (experiment designer) translate when they are
  // exactly a known UI string; teacher-typed text matches no entry.
  for (const el of root.querySelectorAll?.("textarea, input[type='text'], input:not([type])") || []) {
    if (!el.closest?.("[data-no-i18n]") && el.value && Object.hasOwn(ZH, el.value.trim())) el.value = ZH[el.value.trim()];
  }
  for (const el of root.querySelectorAll?.("[placeholder], [aria-label], [title]") || []) {
    for (const attr of ["placeholder", "aria-label", "title"]) {
      const value = el.getAttribute?.(attr);
      if (value && /[A-Za-z]/.test(value)) {
        const translated = translateText(value);
        if (translated !== value) el.setAttribute(attr, translated);
      }
    }
  }
}

function mountToggle(doc, lang) {
  const nav = doc.querySelector("#siteNav");
  if (!nav || nav.querySelector(".lang-toggle")) return;
  const wrap = doc.createElement("span");
  wrap.className = "lang-toggle";
  wrap.setAttribute("role", "group");
  wrap.setAttribute("aria-label", "Language / 語言");
  for (const [value, label] of [["en", "EN"], ["zh-Hant", "繁中"]]) {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "lang-btn";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(lang === value));
    button.addEventListener("click", () => {
      if (getLang() === value) return;
      setLang(value);
      // Reload so every module renders (or restores) in the chosen language.
      globalThis.location?.reload();
    });
    wrap.append(button);
  }
  nav.append(wrap);
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  const lang = getLang();
  document.documentElement.lang = lang;
  mountToggle(document, lang);
  if (lang === "zh-Hant") {
    document.title = translateText(document.title);
    translateTree(document.body);
    let applying = false;
    const observer = new MutationObserver(() => {
      if (applying) return;
      applying = true;
      observer.disconnect();
      translateTree(document.body);
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      applying = false;
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}
