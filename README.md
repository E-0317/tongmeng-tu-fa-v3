# 同盟土法 V3

同盟法規即時查閱系統。由 Gemini Canvas 分享版重建為靜態網站，可直接部署到 Vercel。

## 功能
- 手機／平板／電腦響應式版面，查詢與編輯均適配；字體大小可用滑桿自由調節
- 9 章、11 條及附則
- 關鍵字搜尋、篩選標籤、搜尋高亮
- 章節快速導航
- 一鍵複製文字版
- 管理員編輯即時同步：經 `/api/data` 儲存到 Vercel Blob，全盟打開連結即見最新版本。可改網站標題／小標題、生效日期、適用地區、公告、土地官、著作人、附則標題及內容；章節標題可直接在章節列修改；可新增／刪除／排序章節與條例，條號自動順延；最後更新時間只在管理員編輯內顯示

## 部署到 Vercel
1. 把此資料夾推送到 GitHub repository。
2. 在 Vercel 選擇 **Add New → Project**，匯入該 repository。
3. Framework Preset 選 **Other**，無需 Build Command，Output Directory 留空／根目錄。
4. 按 **Deploy**。

之後每次推送到 GitHub，Vercel 會自動重新部署。

## 修改法規
直接修改 `index.html` 內的 `DEFAULT_DATA`，提交到 GitHub 即可。

注意：第 11 條第一項在原分享版中句子未完整，結尾停在「由盟主、副盟、土地官三人」，重建版保留原文，未自行補寫。

- `styles.html`：四款設計風格預覽頁，供管理員選擇後再套用
