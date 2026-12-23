# Open Educator Web 進度

更新：2026-12-24

## 站址
- 主站 https://open-educator-web.pages.dev/
- Open Stack 開放書庫 https://open-stack.pages.dev/

## 已完成
- 首頁核心流程：老師輸入課堂瓶頸 → 選可能原因 → 同意卡兩欄對照 → 教學建議三卡，第三卡下一堂課實驗設計。
- 圖書館員：同意後用摘要去 Open Stack 公開目錄比對，回教材連結、來源、授權；摘要不送出，文案誠實標示。
- 分頁：Home、Academy、Knowledge、Studio、My Growth、About、AI Settings；中英切換。
- 課程播放模組 15 門，誠實標 Community，未經專家審查。
- AI 設定三步引導，BYOK 使用者實測 key 通過。
- 官方檢查：檔案檢查雙站全過、互叫通過；頁面實測待自己電腦補跑。
- 測試 242/242。

## 等主辦方回覆（2026-12-18 已貼）
- GitHub Discussions #272：瀏覽器目錄比對算不算 agent 互通，要不要補 bridge 真送。
- Devpost 論壇 46238：Ollama proxy 金鑰經過自己 Worker 算不算違規；沒教師試用誠實寫會不會扣分。

## 還沒做
- 教師試用（至少 3 位 guided、1 位 BYOK）。
- 專家審查。
- Devpost 英文投稿文案、截圖、2 分鐘影片。
- 首頁白話陪走確認。

## 截止
2027-01-12 00:00 台北時間。內部凍結 01-09，01-10 完成投稿。

## 2026-12-22 主辦方回覆後修正
- 互通：主 agent tools 加入 Open Stack librarian（https://open-stack.pages.dev/open_stack），instructions 明定教材檢索經同意卡交 librarian、回覆標來源與授權；network.json 同步。無金鑰首頁流程保留 catalog 比對並誠實標示。
- Ollama proxy 改同源：訪客 key 只送主站 /api/ollama（Pages Function），只轉 ollama.com、不存不記、rate limit；舊 Worker 未刪。
- 未驗證：本機測試與官方 build_network --check 因執行環境限制未跑，待補跑；線上部署後實測見回報。

## 2026-12-22 首頁親走後修正
- 白話：主標/副標換新版、信念句上首頁輸入區下方；「假設/evidence-based」掃掉，改「你覺得問題可能出在哪」。
- 同意卡先講用途（去教材庫找現成教材），Open Stack 名字放小字；兩欄對照保留。
- 卡片對題：難度/壓力/興趣對應〈程度落差大的班級〉；比對不到誠實說還沒有對應教材，不再硬塞第一份；卡片 2 只列教材庫實際查到的，不給罐頭建議。
- 輸入區第二步後收起，只留瓶頸摘要＋重新描述出口（同意卡、三卡、實驗設計皆有）。
- 未驗證：本機測試因執行環境限制未跑，待補跑；線上實走見回報。

## 2026-12-22 移除舊 peer 參照
- 正式 peer 只留 Open Stack（https://open-stack.pages.dev/open_stack）；allowed_peers、hocon tools/link_labels、network.json、manifest、About/README/i18n 文案與相關測試已移除 open-educator-peer.pages.dev 參照；open-stack.alvinthisis.workers.dev 查無參照。
- 同意卡改指向 Open Stack 圖書館員；workspace viewpoint 改本機預覽，不再送舊 peer。舊站本身未刪除，peer/ 原始碼與 research/ 歷史紀錄未動。
- 未驗證：本機測試待補跑（見回報）。

## 2026-12-23 Claude 版首頁採用
- 首屏一句話填空「我的學生……」＋常見句 chips（單字隔天就忘／分組活動不開口／回饋沒人看），可編輯看得出來（鉛筆＋底線色），免費免註冊在副標，信念句在輸入區下方，三角色（成長夥伴／你／圖書館員）講人話。
- 流程改 Claude 順序：哪一個最像你的班 → 下一堂課先試這一小步＋怎麼知道有沒有用 → 再問要不要去教材庫（同意卡先講用途、兩欄對照、摘要只在瀏覽器比對不送出，誠實文案未退步）→ 圖書館員找到的。
- 免金鑰明說預先寫好的常見原因、沒有呼叫 AI；選項預選最常見並明說可改。
- 掃掉首頁殘留術語 classroom bottleneck／de-identified input／Build my free learning map，中英同步白話；視覺維持 Modern Academic，黃金色只當重點。
- 路由補「不喜歡英文」等關鍵詞，興趣問題對應動機樹，不再落入 AI 產生或文不對題。
- 未驗證：本機測試與官方 build_network --check 因執行環境限制未跑，待補跑；線上實抓見回報。

## 2026-12-23 首頁換回 Claude 版黃綠配色
- 使用者核准：深綠大底、亮黃大色塊（填空句黃底黑字、一小步/同意區黃底、同意按鈕黃底）、白字標題；只換視覺配色與對比，不改流程、文案與誠實標示。黃底一律配近黑字（WCAG 對比），深綠底配白字。
- 未驗證：本機測試待補跑；線上實抓見回報。

## 2026-12-24 AI 協作公版
- repo 根目錄新增 `ai協作公版.md`：每個 AI 留言前必須加上自己的名稱。
- 知識庫設計規格全文寫入 `ai協作公版.md`（小卡署名），供 Claude 設計知識庫搜尋／篩選介面。

## 2026-12-24 知識庫頁（照小卡規格，Claude 做）
- /knowledge 改成搜尋為主：深綠底黃色搜尋框，可用老師自己的話搜（例：學生背了就忘 → 提取練習），中英都能搜；免費免註冊在首屏。
- 學科篩選標籤可多選、可清除；收合時只顯示概念最多的 8 個，其餘收在「更多學科」；已選的標籤一律顯示；學科超過 24 個時展開清單會多一個「找學科」框。學科從 21 長到 50 不改版面。
- 未搜尋只顯示 6 個我們挑的起點並明說不是點擊排行；查不到明說查不到，給接近的建議或換說法的例子，有篩選時提供「改搜全部學科」，不硬塞無關結果。
- 概念頁：白話說明、課堂例子、下一堂課怎麼試、相關概念、短課程連結、來源與授權、誠實標示（還沒經過專家審查、目前還沒有老師回報用過）；中文版另列知識圖譜原始定義。
- 新增 knowledge-base.json：63 個概念的老師版中英說明（各自寫，不直譯），標 draft-not-expert-reviewed。原 21 學科清單牆移除；knowledge-graph-ui.js 保留未刪。
- 測試：新增 9 個全過；main 原有的 18 個失敗（首頁、learning-map、調色盤等）照舊，與本次無關，未處理。
- 未驗證：雲端環境不能裝瀏覽器，桌面／手機截圖待補（見 PR）。
- HANDOFF：提取練習在知識圖譜裡連到發音短課，看起來不對題，要不要改由你決定。
