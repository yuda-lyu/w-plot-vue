# 狀態(現況)

本檔為當前已開發功能之最新狀態:各功能做到哪裡,對應之規則帳本條目與測試檔,已知缺口與待辦,最近一次驗證或發布之版本.只記現況,不寫過程(過程寫入`sgud/exp/experience.md`).接續工作先讀本檔.

## 版本

- 套件版本`1.0.123`(`package.json`).
- 標「晚於 1.0.122」者自該版之後起算(即 1.0.123 起);其破壞性變更見 README〈Breaking changes〉與規則帳本〈破壞性變更紀錄〉.

## 功能與狀態

| 功能 | 狀態 | 規則帳本 | 測試 |
|---|---|---|---|
| 邊界、偏移量、留白、邊框寬之數值鍵收數字與數字字串,無效者取預設;圖例位置依其計算 | 完成(晚於 1.0.119) | R01 | `unit-numeric`(NB1～NB8) |
| 圖寬高須大於 0,預設 400;`WPlot2d` 之圖等於外框 | 完成(晚於 1.0.122) | R01 | `unit-numeric`(NB9～NB15)、`e2e-WPlotVue`(E1、E3) |
| 比例、框寬、圓角、`softMax`、`vDig` 限範圍 | 完成(晚於 1.0.122) | R01 | `unit-options`(ON) |
| 設定物件須為一般物件,於入口判一次 | 完成(晚於 1.0.122) | R02 | `unit-options`(OP)、`unit-components`(CO5)、`unit-numeric`(NB16) |
| 布林、列舉、文字鍵;圖例樣式四鍵更名為 `legend` 起首 | 完成(晚於 1.0.122) | R03 | `unit-options`(OB、OE、OS) |
| 資料與顏色以類別名讀取,只認自有鍵;資料點缺 `value` 者其餘照畫 | 完成(晚於 1.0.122) | R04 | `unit-options`(OK)、`unit-components`(CR6)、`e2e-WPlotVue`(E2) |
| 軸標籤:`vDig`、`softMax` 只用於數值軸;父層重繪不重建圖表 | 完成(晚於 1.0.122) | R05 | `unit-options`(OF、ON2)、`unit-components`(CR1～CR3)、`e2e-WPlotVue`(E4、E7、E9) |
| 圖型之選擇(`WSetOne`、`WSetMulti`) | 完成(晚於 1.0.122) | R06 | `unit-components`(CS)、`e2e-WPlotVue`(E5、E6) |
| 單組模式只畫第一組;個別標籤鍵優先於 `showLabels` | 完成(晚於 1.0.122) | R07 | `unit-components`(CO)、`e2e-WPlotVue`(E2) |
| 屬性預設值;`Vue.use` 之標籤名為 `w-plot-2d` | 完成(晚於 1.0.122) | R08 | `unit-components`(CD、CT) |
| 名稱與標題依 HTML 規則顯示 | 維持原行為,載明於 README | R09 | `e2e-WPlotVue`(E8) |

## 已知缺口與待辦

- `options.chart.height` 為百分比者,圖高依圖寬換算而外框不變,兩者可不同(R01 之已知限制).
- 圖面之外觀(顏色、字型、圖例位置之實際呈現)無標準圖,只驗傳給 Highcharts 之設定.
- `docs/`、`dist/` 為建置產物,於發布流程重產;重產前其範例檔名仍含舊拼字 `legned`.
- `barBorderRadius`、`pieBorderRadius` 只收不小於 0 之數字(主控 2026-12-30 定案),不收 Highcharts 之百分比與物件寫法;有使用端需要時再放寬.

## 最近一次驗證

- 2027-01-01(so2061,晚於 1.0.123):只改 README,於〈注意〉寫明 `WPlot2d` 之資料量大時自給 `chart.width`、`chart.height` 即不複製 `options`;`src` 未改.全套(含 e2e)78 passing／0 failing(單次;依賴升為 wsemi 1.9.135 後主控另跑一次相同).`readme-lint`、`eol-check`、`private-guard`通過.
- 2026-12-30(晚於 1.0.122):`unit-numeric`、`unit-options`、`unit-components`、`e2e-WPlotVue`(無頭瀏覽器)全數通過.三個產生函數於一般物件且各鍵為有效值時,輸出與 1.0.122 逐欄相同(3 組亂數種子,共 27000 份設定),類別軸不再採用 `vDig`、`softMax` 者除外.`dist` 未重建.
