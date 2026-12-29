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
- 測試 242/242（2026-12-23，Node 24，本機）。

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

## 2026-12-23 補跑驗證與測試修復（以 35835be 為底，Node 24.24.0）
- 補跑結果（修復前）：242 項中 224 通過、18 失敗（13、74、77、78、94、106、110、133–137、140–142、161、163、206）。逐 commit 通過數：9ac02b2 242、7d0d92a 241、38771e9 226、517715c 226、b2f03b8 224、35835be 224。失敗主要始於首頁改版，測試沒有同步更新。
- 修復後：242/242。
- 程式修正：點首頁常見句，輸入框改為填入同一句（中英文）；speaking、feedback 兩句的說明改用既有的「預先寫好、沒有呼叫 AI」標示；learning-map.js 的中文關鍵詞改為跳脫碼；site.css 寫死的色碼移到 design/system/tokens.css，畫面不變。
- 測試更新：比對文字改為現行文案；測試替身加入首頁輸入區；partner_rules 改為檢查 Open Stack 來源標示，不再要求舊 peer 的「alternative viewpoint」；新增常見句與填入文字一致的檢查。
- 官方 build_network --check：釘選版 c664b0f 主站與 peer 皆 0 錯誤；「allowed_peers lists https://open-stack.pages.dev…」警告自 7d0d92a 起已消失。主站剩 1 則警告：partner_rules 與官方範本不同。
- network.json：以官方工具重建，與 repo 現有檔案逐位元組一致。
- 其他檢查：schemas、byok-session、public-origins --local 通過。mod-c01、record-lifecycle、inquiry、peer-fixture、experiment-designer 五支瀏覽器檢查失敗，在 9ac02b2 也失敗，尚未處理。
- 未驗證：線上站、真實金鑰對話、check_partner。

## 2026-12-23 首頁版面改版（草稿 PR，待使用者合併）
- 配色：拿掉 35835be 的黃綠大色塊，回到學院綠＋米白；黃只當螢光筆重點（新增 `--oew-marker`）。依據是使用者 2026-12-22 的指示「視覺收回學院綠＋米白，黃只當重點色」。
- 首屏：「我的學生＿＿」填空句，框線、鉛筆與「修改」標示可以打字；第一次進站先顯示一個例子和它的建議。常見句改成接在「我的學生」後面的短句，點了就填入同一句。
- 第 1 步：左邊選原因，右邊直接看到下一堂課的一小步，換原因就換建議；自己改寫、補充、換類型收進展開區。四個常見情況的中文改成白話。文法情境不再顯示示範數字。
- 第 2 步只剩同意；第 2、3 步開始時收起首屏並回到該步開頭。
- 新增「接上我的 AI」入口與學院、知識庫、設計工作室連結。首頁樣式放在 home.css。
- 修正：`.workspace-actions` 裡的主要按鈕被蓋成白底；同意卡一段說明沒有中文。
- 驗證：測試 243/243；瀏覽器實走桌機 1440、手機 375、深色模式，同意前沒有對外請求。Open Stack 用模擬回應，線上站未驗證。

## 2026-12-23 首頁改以英文排版為主（同一個草稿 PR）
- 使用者指示：比賽給外國人看，排版以英文好看為主。先用英文定版面，再確認中文。
- 四個常見情況的原因、下一步、檢查方法改成一句短英文，中文同步；短句與輸入框在桌機各自一行放得下。
- 標題與短句避免最後一行只剩一個字；手機的三站路線改直排；第 3 步卡片不再留大空白。
- 英文版的教材標題改用 titleEn，並標示「This material is written in Chinese」。Open Stack 的 6 份教材內文與網站介面目前是中文，尚未處理。
- 驗證：測試 243/243；英文與中文各在 1440、820、375 寬度走完三步，沒有橫向捲動。線上站未驗證。

## 2026-12-23 英文教材連結與首次來訪導覽（同一個草稿 PR）
- 英文版的教材連結改開 Open Stack 的英文版（`?book=<id>&lang=en`）；Open Stack 還沒有英文版時，照舊開中文並標示。Open Stack 英文版在該 repo 的 PR 1，先合併它。
- 首頁最上方加一句「Open Educator Web 陪老師一次解決一個課堂問題」和「看看怎麼用」。按下後開啟 4 步動畫導覽：寫一句話 → 選原因 → 你同意後去 Open Stack 找教材 → 下一堂課試試看。最後一步帶老師回到填空句。
- 導覽不自動彈出，也不自動換頁；可用鍵盤操作、Esc 關閉；系統設定減少動態時直接顯示完成畫面。
- 驗證：測試 245/245；導覽在中英文、桌機 1440 與手機 375 各走完一次。線上站與真實老師的理解程度未驗證。

## 2026-12-24 AI 協作公版
- repo 根目錄新增 `ai協作公版.md`：每個 AI 留言前必須加上自己的名稱。
- 知識庫設計規格全文寫入 `ai協作公版.md`（小卡署名），供 Claude 設計知識庫搜尋／篩選介面。

## 2026-12-24 比對規則搬到 Open Stack（小卡）
- 主辦方 #272 判準：只改 Open Stack 規則、不動主站，結果會變才算 peer agent composition。
- 主站移除自帶 MATERIAL_SYNONYMS；同意後載入 Open Stack 圖書館員 matching-rules.json 在瀏覽器執行，摘要不送出，同意卡文案同步。無規則不宣稱比對結果。
- 本機驗證：不喜歡英文→〈程度落差大的班級〉；背單字隔天忘→〈背不起來的單字，怎麼記〉；只改 peer 規則 expand，主站不動，結果改為單字教材。
- 未驗證：完整測試套件待補跑（本機副本測試 2/10 過，失敗與本次改動關係未逐項確認）；官方 build_network --check 待補跑。

## 2026-12-30 合併 main 到首頁草稿 PR（Claude）
- 保留小卡 12-24 的做法：同意後載入 Open Stack 的 matching-rules.json，在瀏覽器比對，摘要不送出；PR 的首頁、英文教材連結與導覽接在上面。
- Open Stack PR 1 也已合併該 repo 的 main。
- 驗證：Node 24 測試 245/245；官方 build_network --check 主站與 peer 0 錯誤；用 Open Stack 真正的規則與目錄在本機走完英文、中文三步。線上站未驗證。
