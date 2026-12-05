# Netflix 同戶裝置檢查阻擋器

<img src="icon.png" alt="Netflix 同戶裝置檢查阻擋器圖示" width="96">

獨立的 Netflix Userscript，阻擋特定同戶裝置檢查請求，並提供本機控制與除錯功能。不會修改伺服器端帳號權限，也不保證影片可以播放。

## 安裝方式

1. 在瀏覽器安裝 [Tampermonkey](https://www.tampermonkey.net/)。
2. [安裝 Netflix 同戶裝置檢查阻擋器](https://raw.githubusercontent.com/jkgtw/Netflix-Household-Blocker/main/Netflix-Household-Blocker.user.js)。
3. 停用或移除舊版及可能衝突的腳本，重新整理 Netflix 網頁。

## 功能特色

- 本機同戶裝置檢查阻擋開關。
- 除錯模式（預設關閉）、本頁阻擋次數、最近阻擋時間及 Fetch Hook 狀態。
- 英文與繁體中文介面，支援自動偵測瀏覽器語言與手動切換。
- 設定儲存於腳本管理器，本頁立即生效，其他已開啟分頁需重新整理。
- 執行時不載入第三方函式庫，不封鎖日誌、不修改 XHR 或 DRM。
- 使用 GitHub 提供更新與圖示，腳本管理器可能為取得這些資源而連線至 GitHub。

## 使用方法

開啟 Netflix，點選 Tampermonkey 選單中的本腳本，即可切換同戶檢查阻擋、除錯模式、查看狀態、清空本頁統計或切換語言（自動 → English → 繁體中文 → 自動）。若腳本管理器不支援移除選單項目，選單文字會於重新整理後更新。統計資料僅保留於本頁記憶體，重新整理即歸零。除錯資訊僅輸出至瀏覽器主控台，不記錄完整請求內容、Cookie 或 Token。

## 更新與問題回報

若腳本管理器已開啟自動更新，將透過 GitHub Raw 網址檢查及下載新版。歡迎於 [GitHub Issues](https://github.com/jkgtw/Netflix-Household-Blocker/issues) 回報問題，請提供瀏覽器、腳本管理器及腳本版本，並移除任何個人資訊。

## 注意事項

本專案為非官方腳本，與 Netflix 無關。瀏覽器端的請求處理不會修改伺服器端同戶裝置資格或帳號權限。Netflix 可能調整服務，造成腳本失效或影響播放；使用此腳本可能涉及服務條款問題。本版本尚未以實際 Netflix 帳號完成 Safari 播放驗證。

本獨立實作參考 TGSAN 的 [Netflix Plus v5.7](https://greasyfork.org/scripts/478739-netflix-plus/code?version=1959995) 同戶檢查處理方式。此處不宣稱上游授權，公開散布前請確認適用的授權及權利。另見 [版本紀錄](CHANGELOG.md)。
