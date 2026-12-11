# 同盟土法 V3

同盟法規即時查閱系統。由 Gemini Canvas 分享版重建為靜態網站，可直接部署到 Vercel。

## 功能
- 9 章、12 條及附則
- 關鍵字搜尋、篩選標籤、搜尋高亮
- 章節快速導航
- 一鍵複製文字版
- 管理員本機編輯（密碼首次自行設定，修改只儲存在該瀏覽器）

## 部署到 Vercel
1. 把此資料夾推送到 GitHub repository。
2. 在 Vercel 選擇 **Add New → Project**，匯入該 repository。
3. Framework Preset 選 **Other**，無需 Build Command，Output Directory 留空／根目錄。
4. 按 **Deploy**。

之後每次推送到 GitHub，Vercel 會自動重新部署。

## 修改法規
直接修改 `index.html` 內的 `DEFAULT_DATA`，提交到 GitHub 即可。

注意：第 11 條第一項在原分享版中句子未完整，結尾停在「由盟主、副盟、土地官三人」，重建版保留原文，未自行補寫。
