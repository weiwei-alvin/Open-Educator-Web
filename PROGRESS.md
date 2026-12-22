# Open Educator Web 進度

更新：2026-12-22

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
