## Agent skills

### Issue tracker

Issues and specs are tracked in GitHub Issues for `weiwei-alvin/Open-Educator-Web`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout. See `docs/agents/domain.md`.

## 工作規則

- 完成工單或一項工作後，自動更新 `PROGRESS.md`，不需使用者提醒；需要使用者裁決的事項寫入 HANDOFF。
- 首頁原則：不是給老師看的內容不上首頁，工程證明放 About；老師輸入必須看得出改變輸出，輸入不改變輸出視同假產品。
- 誠實標示：未經專家審查、無教師 pilot，不得宣稱已驗證；無金鑰層須標示未呼叫 AI，不得假裝診斷。
- 推送、部署、刪除需使用者逐次核准；不碰 `research/`，除非使用者指示；API key 不進 URL、manifest、prompt、log 或 peer 請求。
- 測試全過才推送；部署後實測首頁，確認老師流程真的能走通，不只看測試綠燈。
