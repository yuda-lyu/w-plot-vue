# 規則帳本

本檔為套件設計與開發階段之規則帳本(藍圖),為要求程式碼須長成什麼樣,或由規格產出之測試(項目/說明/流程)有哪些,包含軸、單一擁有者、已知限制、破壞性變更紀錄,以及對應是哪些測試檔案或指令等,由agent自行編列、擴充與維護.當前已做到哪些記於`sgud/state/state.md`.過長時依類型拆為`rulebook_<類型>.md`,本檔只留索引.

## R01 數值鍵與圖寬高一律收有效數字

- **規則**:
  1. 使用端給予之數值鍵以有效數字(wsemi `isenum`:有限數字,或去頭尾空白後為十進位寫法之數字字串)判定,通過者轉為數字後才使用或相加;檢測之值即使用之值.
  2. 給了而非有效數字者(`'0x10'`、`'1e400'`、`±Infinity`、`NaN`、`'abc'`、`''`、布林、陣列、包裝物件等)與 `null` 皆視同未給,取該鍵之預設.
  3. 判定與轉換不得用 `isnum`、`cdbl`(收 `'0x10'` 與 `Infinity`,非數字回 0)、lodash `isNumber`(忽略數字字串,放行 `NaN` 與 `Infinity`)、`parseFloat`.
  4. 圖寬高之預設為 400,與 `WPlot2d` 相同:`opt.width`、`opt.height` 未給與非有效數字(含 `null`、`'50%'`、`'300px'`)皆取 400;明確給 0 者為 0.
  5. `WPlot2d` 之 `options.chart.width` 給了而非有效數字者(`v !== undefined && !isenum(v)`),與 `options.chart.height` 像數字而非有效數字者(`isnum(v) && !isenum(v)`),須自傳給 Highcharts 之設定移除,否則 Highcharts 自行轉型,圖與外框尺寸不符.`height` 之 `'50%'` 等其餘寫法不動,由 Highcharts 依圖寬換算;百分比只適用於 `height`,Highcharts 之 `width` 不收百分比(算成 `NaN`).不得改動使用端給予之物件.
  6. `opt` 與 `options.chart` 須為一般物件(原型為 `Object.prototype` 或 `null`):類別實例與繼承之數值鍵視同未給(`getOptReader` 之規則).
- **單一擁有者**:選項之讀取為 wsemi `getOptReader` 之 `num`;四個元件之圖寬高為 `src/js/getPicSize.mjs`.
- **盤點**(可重跑):
  - `git grep -nE "\.num\('" -- src`:34 行(`genBarOpt`、`genPieOpt`、`genRoseOpt` 各 4;`getDefChart` 10;`setLegendLoc` 8;`WPlot2d` 4).
  - `git grep -nE "getPicSize\(vo" -- src/components`:8 行(`WBar`、`WPie`、`WRose`、`WSetMulti` 各 2).
  - `git grep -nE "cdbl|isNumber|isnum\(|parseFloat" -- src/js src/components`:1 行(`WPlot2d` 之 `optionsEff`,本身即判定「像數字而非有效數字」).
- **站點**:

| 站點 | 鍵 | 未給與無效時 |
|---|---|---|
| `getDefChart.mjs` | `marginLeftShift`、`marginRightShift`、`marginTopShift`、`marginBottomShift` | 60、0、10、60 |
| 同上 | `space`、`plotBorderWidth` | 5、1 |
| 同上 | `spacingLeft`、`spacingRight`、`spacingTop`、`spacingBottom` | 0 |
| `genBarOpt.mjs`、`genPieOpt.mjs`、`genRoseOpt.mjs`(12 站) | `marginLeft`、`marginRight`、`marginTop`、`marginBottom` | 沿用該圖型之預設邊界:長條圖為 `space` 加偏移量;圓餅圖為 `space`;玫瑰圖固定 40 |
| `setLegendLoc.mjs`(8 值) | `chart` 內之邊界與留白(駝峰寫法優先,其為 0 或無效時取短橫寫法如 `margin-left`) | 0 |
| `WBar.vue`、`WPie.vue`、`WRose.vue`、`WSetMulti.vue` 之 `picWidth`、`picHeight` | `opt.width`、`opt.height` | 400 |
| `WPlot2d.vue` 之 `widthInp`、`heightInp` | `options.chart.width`、`height`,其次組件 `width`、`height` | 400 |

- **未套**(原樣傳給 Highcharts,無效值不檢):`barGroupWidthRatio`、`barWidthRatio`、`barBorderWidth`、`barBorderRadius`、`pieThicknessRatio`(給非數字時內徑為 `NaN%`)、`pieBorderRadius`、`pieBorderWidth`、`roseWidthRatio`、`roseBorderWidth`、`softMax`、`vDig`.
- **刻意不套**:`rds` 內之數據值(由 Highcharts 處理);字級、顏色等字串鍵.
- **已知限制**:
  - `opt.width`、`opt.height` 以 lodash `get` 讀取,`opt` 為類別實例或寬高為繼承者仍讀得到,與同一 `opt` 之其餘數值鍵不同.
  - `options.chart` 為類別實例或寬高為繼承者,外框視同未給寬高,而該 `chart` 仍原樣傳給 Highcharts,圖與外框尺寸可能不符.
  - `options.chart.height` 為 `'50%'` 時,外框高取組件 `height` 或 400,圖高由 Highcharts 換算,兩者可不同.
- **測試**:`test/unit-numeric.test.mjs`(node 執行,不起瀏覽器;`.vue` 由 `test/tools/loadVue.mjs` 編為 ESM,`w-highcharts-vue` 與 `w-component-vue` 之元件以替身取代,以真 Vue 建立實例後讀算出之樣式與傳給子元件之設定).

| 案 | 驗 |
|---|---|
| NB1、NB2 | `getDefChart` 十鍵 × 有效值 10 種、無效值 20 種、未給 2 種 |
| NB3、NB4 | 三函數 × 四邊界鍵(12 站)× 同上各值;無效時沿用該圖型之預設邊界 |
| NB5 | 三函數 × 四個圖例位置:全部數值鍵給數字字串與給數字之設定物件完全相同 |
| NB6 | 百分比堆疊之左邊界另加 11 為數值相加 |
| NB7、NB8 | 圖例位置;`setLegendLoc` 八值 × 兩種寫法 × 同上各值 |
| NB9～NB11 | `getPicSize`(未給與無效為 400、給 0 為 0);四個元件之圖寬高、外框樣式與傳給 `WPlot2d` 之值;`WSetOne` 將 `opt` 原樣傳給 `WSetMulti` |
| NB12 | 橫向長條圖內嵌標籤之位置 |
| NB13～NB15 | `WPlot2d` 之寬高取用順序;傳給 Highcharts 之設定(寬:有效值 10 種、無效值 20 種與 `null`;高:百分比等保留,像數字而無效者移除) |
| NB16 | `opt` 與 `options.chart` 為類別實例或繼承物件者,數值鍵視同未給;凍結與無原型之一般物件照讀 |

## 破壞性變更紀錄

| 版本 | 變更 | 規則 |
|---|---|---|
| 晚於 1.0.119 | 數值鍵收數字字串並轉為數字(原為字串相接或忽略);非有效數字與 `null` 取預設.一般物件且其值為有限數字或省略時,輸出不變(下列各項除外) | R01 |
| 晚於 1.0.119 | `opt.width`、`opt.height` 未給時由 0 改為 400;給了而非有效數字時為 400(`opt.height` 之 `'50%'`、`'300px'` 原由 Highcharts 換算) | R01 |
| 晚於 1.0.119 | `WPlot2d` 之 `options.chart.width` 給了而非有效數字者、`options.chart.height` 為 `'0x10'`、`Infinity` 等者不再傳給 Highcharts;百分比只適用於 `height` | R01 |
| 晚於 1.0.119 | `opt` 與 `options.chart` 須為一般物件,類別實例與繼承之數值鍵視同未給 | R01 |
