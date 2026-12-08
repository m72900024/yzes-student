# 億載國小學生學習入口（暫放）

原本放在 `https://www0.yzes.tn.edu.tw/student/`（舊 IIS 主機，2026-12-08 從線上原樣抓下）。
舊主機（Windows Server 2012）要退役，新虛擬機架好前先暫放 GitHub Pages。

- `student/`：入口網站本體（純靜態，連結清單在 `student/links.json`）
- `images/mainlogo.png`：首頁引用的學校 logo（原本在舊站 `/images/`）
- `index.html`：根目錄轉到 `student/`，取代舊站的 `index.asp`

搬回新主機：把整個資料夾原樣複製到新主機的網站根目錄即可，路徑不用改。
