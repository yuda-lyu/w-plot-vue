# 規則帳本

本檔為套件設計與開發階段之規則帳本(藍圖),為要求程式碼須長成什麼樣,或由規格產出之測試(項目/說明/流程)有哪些,包含軸、單一擁有者、已知限制、破壞性變更紀錄,以及對應是哪些測試檔案或指令等,由agent自行編列、擴充與維護.當前已做到哪些記於`sgud/state/state.md`.過長時依類型拆為`rulebook_<類型>.md`,本檔只留索引.

盤點指令皆於套件根目錄執行;有新檔尚未納入版控時加`--untracked`.

| 條 | 主題 |
|---|---|
| R01 | 數值鍵與圖寬高 |
| R02 | 設定物件須為一般物件,於入口判一次 |
| R03 | 布林、列舉、文字鍵 |
| R04 | 使用端給予之鍵名:只認自有鍵,整個當一個鍵 |
| R05 | 軸標籤:只作用於數值軸,格式函數為固定參考 |
| R06 | 圖型之選擇 |
| R07 | 單組模式與標籤開關 |
| R08 | 屬性預設值與標籤名 |
| R09 | 名稱與標題之顯示 |
| R10 | 測試之分層與 e2e 映射 |

## R01 數值鍵與圖寬高一律收有效數字

- **規則**:
  1. 使用端給予之數值鍵以有效數字(wsemi `isenum`:有限數字,或去頭尾空白後為十進位寫法之數字字串)判定,通過者轉為數字後才使用或相加;檢測之值即使用之值.
  2. 給了而非有效數字者(`'0x10'`、`'1e400'`、`±Infinity`、`NaN`、`'abc'`、`''`、布林、陣列、包裝物件等)、超出該鍵範圍者與 `null` 皆視同未給,取該鍵之預設;不夾到邊界值.
  3. 判定與轉換不得用 `isnum`、`cdbl`(收 `'0x10'` 與 `Infinity`,非數字回 0)、lodash `isNumber`(忽略數字字串,放行 `NaN` 與 `Infinity`)、`parseFloat`.
  4. 圖寬高須大於 0,預設 400:`opt.width`、`opt.height`、`WPlot2d` 之組件 `width`、`height` 未給與無效(含 0、負數、`null`、`'50%'`、`'300px'`)皆取 400.
  5. `WPlot2d` 之外框取 `options.chart` 之寬高,其次組件之寬高;傳給 Highcharts 之 `chart.width`、`chart.height` 一律為實際使用之值,使圖等於外框,不留給 Highcharts 自行取容器尺寸(未給高時得 400)或轉型.例外:`chart.height` 為大於 0 之百分比字串者原樣保留,由 Highcharts 依圖寬換算(`width` 不收百分比,會算成 `NaN`).
  6. 補寬高時不得改動使用端給予之物件,且以深複本傳出:與使用端共用內層者,就地改動(`series.push`)後新舊設定之內容相等,圖表不更新.寬高皆可用者傳出 `options` 本身.
- **單一擁有者**:選項之讀取為 wsemi `getOptReader` 之 `num`、`int`;四個元件之圖寬高為 `src/js/getPicSize.mjs`.
- **讀取器不可跨計算共用**:讀取器會留存讀過之值,做成計算屬性共用者,就地改動後仍為舊值;每次計算各取一份.
- **盤點**(可重跑):
  - `git grep -nE "\.(num|int)\('" -- src`:47 行(`genBarOpt` 9,其中 1 行為停用之註解;`genPieOpt` 7;`genRoseOpt` 6;`getDefAxis` 2;`getDefChart` 10;`setLegendLoc` 8;`WPlot2d` 5).
  - `git grep -n "getPicSize(vo" -- src/components`:8 行(`WBar`、`WPie`、`WRose`、`WSetMulti` 各 2).
  - `git grep -nE "cdbl|isNumber|isnum\(|parseFloat" -- src/js src/components`:0 行.
- **站點**:

| 站點 | 鍵 | 範圍 | 未給與無效時 |
|---|---|---|---|
| `getDefChart.mjs` | `marginLeftShift`、`marginRightShift`、`marginTopShift`、`marginBottomShift` | 有限數字 | 60、0、10、60 |
| 同上 | `space`、`plotBorderWidth` | 有限數字 | 5、1 |
| 同上 | `spacingLeft`、`spacingRight`、`spacingTop`、`spacingBottom` | 有限數字 | 0 |
| `genBarOpt.mjs`、`genPieOpt.mjs`、`genRoseOpt.mjs`(12 站) | `marginLeft`、`marginRight`、`marginTop`、`marginBottom` | 有限數字 | 沿用該圖型之預設邊界:長條圖為 `space` 加偏移量;圓餅圖為 `space`;玫瑰圖固定 40 |
| `genBarOpt.mjs` | `barGroupWidthRatio`、`barWidthRatio` | 0 至 1 | 0.2 |
| 同上 | `barBorderWidth`、`barBorderRadius` | 不小於 0 | 1、4 |
| `genPieOpt.mjs` | `pieThicknessRatio` | 0 至 1 | 0.6 |
| 同上 | `pieBorderWidth`、`pieBorderRadius` | 不小於 0 | 1、4 |
| `genRoseOpt.mjs` | `roseWidthRatio` | 0 至 1 | 0.25 |
| 同上 | `roseBorderWidth` | 不小於 0 | 1 |
| `getDefAxis.mjs` | `softMax` | 有限數字 | 未設定 |
| 同上 | `vDig` | 0 至 100 之整數 | 0(顯示原值) |
| `setLegendLoc.mjs`(8 值) | `chart` 內之邊界與留白(駝峰寫法優先,其為 0 或無效時取短橫寫法如 `margin-left`) | 有限數字 | 0 |
| `WBar.vue`、`WPie.vue`、`WRose.vue`、`WSetMulti.vue` 之 `picWidth`、`picHeight` | `opt.width`、`opt.height` | 大於 0 | 400 |
| `WPlot2d.vue` 之 `widthInp`、`heightInp`、`optionsEff` | `options.chart.width`、`height`,其次組件 `width`、`height` | 大於 0(`height` 另收百分比) | 400 |

- **範圍之依據**:比例為各側留白占類別寬(或環厚占半徑)之比例,小於 0 或大於 1 無意義;`barGroupWidthRatio`、`barWidthRatio`、`roseWidthRatio` 於 Highcharts 為兩側各扣一次,大於 0.5 者算出之長條寬不為正,仍原樣交出,不另限為 0.5(原可給之值不改結果).`vDig` 之上限為 `Number.prototype.toFixed` 之上限.
- **刻意不套**:`rds` 內之數據值(由 Highcharts 處理).
- **已知限制**:`options.chart.height` 為 `'50%'` 時,外框高取組件 `height` 或 400,圖高由 Highcharts 換算,兩者可不同(真瀏覽器:圖寬 500 時圖高 250、外框高 400).
- **測試**:`unit-numeric`(NB1～NB16)、`unit-options`(ON1～ON3)、`e2e-WPlotVue`(E1、E3).

## R02 設定物件須為一般物件,於入口判一次

- **規則**:`opt`、`WPlot2d` 之 `options.chart`、各產生函數之設定物件,須為一般物件(原型為 `Object.prototype` 或 `null`);類別實例、以 `Object.create` 繼承者、陣列、`null` 等整個視同未給.於各入口以 `getPlainOpt` 判一次,其後只使用其結果:先展開(`{ ...opt }`)再判者,類別實例已變成一般物件而有一部分鍵被採用.
- **單一擁有者**:`src/js/getPlainOpt.mjs`.只以 `getOptReader` 讀取者由讀取器判定,不需另呼叫.
- **盤點**:`git grep -n "getPlainOpt(" -- src`:11 行(定義 1;`WBar`、`WPie`、`WRose`、`WSetMulti` 之 `optPlain` 各 1;`WPlot2d` 1;三個產生函數各 1;`setLegendLoc` 2).
- **判準**:元件內不得再出現 `vo.opt` 之直接讀取.`git grep -nE "vo\.opt\b|vo, 'opt[.']" -- src/components`:4 行,皆為 `getPlainOpt(vo.opt)`.
- **刻意不套**:`WPlot2d` 之 `options` 本身原樣交給 Highcharts;`WSetOne` 只轉交 `opt`,由 `WSetMulti` 判.
- **測試**:`unit-options`(OP1～OP3)、`unit-components`(CO5)、`unit-numeric`(NB16).

## R03 布林、列舉、文字鍵

- **規則**:布林鍵只收 `true`、`false`,列舉鍵只收所列之值,文字鍵(標題、字型、字級、顏色)只收字串(含空字串);其餘與 `null` 皆取預設,不依真假值判斷.
- **提示**:`opt.debug` 為 `true` 時,各類鍵(含 R01 之數值鍵)給了而無效者提示一則,以 `[w-plot-vue <函數名>] invalid opt.<鍵>:` 開頭並寫明應有之種類,不含傳入之值;未給 `debug` 者不提示.讀取器之名稱與種類說明(`'a boolean'`、`'a string'`)為提示之內容,不可省略.
- **盤點**:
  - `git grep -n "isbol, 'a boolean'" -- src`:16 行(`genBarOpt` 3;`genPieOpt`、`genRoseOpt`、`getDefOpt`、`setLegendLoc` 各 2;`WSetMulti` 5).
  - `git grep -n "isstr, 'a string'" -- src`:20 行(`genBarOpt` 2;`genRoseOpt`、`getDefAxis` 各 6;`getDefLegend` 5;`getDefChart` 1).
  - `git grep -n "\.enum(" -- src`:3 行(`direction`、`barDisplay`、`legendPosition`).
  - `git grep -nE "get\((optPlot|optPic|opt)," -- src/js`:0 行(不以路徑讀設定鍵).
- **圖例樣式之鍵名**為 `legendFontFamily`、`legendFontSize`、`legendColor`、`legendBackgroundColor`、`legendBorderColor`.`git grep -n "legned" -- src toolg`:0 行.
- **測試**:`unit-options`(OB1～OB4、OE1、OE2、OS1～OS4、ON3)、`unit-components`(CO2、CO3、CO6).

## R04 使用端給予之鍵名:只認自有鍵,整個當一個鍵

- **規則**:
  1. 以類別名、組序讀取資料、資料點與顏色對照時,只認自有鍵,且鍵名整個當一個鍵:不讀繼承成員(`constructor`、`toString`),不把點號與括號解析為路徑(`'A.value'`、`'a[0]'`).不以 lodash `get` 讀取.顏色對照之鍵有三種寫法:類別名、組序加點號加類別名(`'0.USA'`,整個當一個自有鍵)、組序(其值為以類別名為鍵之物件);示範頁之多組案例用第二種.
  2. 資料無該類別者為 `null`;資料點物件缺 `value` 者視同該類別無資料,其餘照畫,同一次計算只於主控台提示一次,訊息固定而不含使用端之內容.
  3. 顏色依序取共用色(只有長條圖)、該組之 `color`、類別對照、組序加點號加類別名、組序再以類別名、資料點之 `color`,無效者由下一個遞補.有效者為非空字串、非空字串之陣列(一色為單色,多色為漸層)、具 `linearGradient`、`radialGradient`、`pattern`、`patternIndex` 之一之一般物件;物件取複本,理由同 R01 之 6.
  4. 對照物件可同時以類別名與組序為鍵:類別名恰為組序(如 `'0'`)者,該組之對照物件不是顏色,不當成顏色.
- **單一擁有者**:`src/js/genSeries.mjs`,三個產生函數共用.
- **盤點**:`git grep -n "genSeries(keys" -- src/js`:4 行(定義 1,三個產生函數各 1);`git grep -nE "get\((_data|vo|kpColor|barKpColor|pieKpColor|roseKpColor)," -- src/js`:0 行.
- **測試**:`unit-options`(OK1～OK9、OK3b;鍵名含 `constructor`、`toString`、`__proto__`、`A.value`、`a[0]`,三種圖型各跑一次)、`unit-components`(CR6)、`e2e-WPlotVue`(E2).

## R05 軸標籤:只作用於數值軸,格式函數為固定參考

- **規則**:
  1. `vDig` 與 `softMax` 只作用於數值軸;類別軸之標籤為類別名,原樣顯示,範圍為類別之個數.`getDefAxis` 單獨使用時照給予者.
  2. 傳給 Highcharts 之函數一律為模組層之固定參考(相同小數位數恆為同一函數):`w-highcharts-vue` 以內容比對新舊設定而函數比參考,每次新建者使父層每次重繪都重建整張圖.
  3. 內容相同之輸入,每次產生之設定須以 `isEqual` 判為相等:不得含每次不同之函數、時刻、亂數或序號.
- **單一擁有者**:`src/js/labelFormatters.mjs`.
- **盤點**:`git grep -nE "formatter( =|:)" -- src/js src/components`:3 行(`getDefAxis` 1,`genBarOpt` 之百分比堆疊 1,`genBarOpt` 停用之註解 1);設定內之函數只前兩處.
- **測試**:`unit-options`(OF1～OF3、ON2)、`unit-components`(CR1～CR3)、`e2e-WPlotVue`(E4、E7、E9).

## R06 圖型之選擇

- **規則**:
  1. 目前所選只因下列三者改變:使用者自選單選擇、`keySelect` 之值改變、目前所選不在新的可選清單內(改為清單之第一項).清單還原時不跳回先前所選.
  2. 可選清單以內容比對:父層以物件字面值給 `kpSelectText` 時每次重繪皆為新物件,內容相同者不視為改變;只改文字者更新選單文字而不改所選.
  3. `keySelect` 不在清單內者顯示清單之第一項,不自行發 `update:keySelect`(只於使用者選擇時發).
  4. 清單為空(`kpSelectText` 所列皆不屬該模式之圖型)時不畫圖、不建立圖型元件,無 Vue 警告;保留 `keySelect` 所給之值,清單有項目時再選.
  5. 換清單之 watcher(`typeItemsNew`)須列於 `keySelect` 之 watcher 之前:Vue 依建立順序執行,兩者同時改變時先換清單再依新值選擇.
- **盤點**:`git grep -nE "keySelectTrans =|emit\('update:keySelect'" -- src/components`:`keySelectTrans` 只於 `updateTypeSelectByKey` 寫入 1 處;`update:keySelect` 只於 `updateTypeSelectAndEmitKeySelect` 發出 1 處.
- **測試**:`unit-components`(CS1～CS8)、`e2e-WPlotVue`(E5、E6).

## R07 單組模式與標籤開關

- **規則**:
  1. `mode` 為 `'one'` 時只取 `opt.rds` 之第一組傳給圖型元件;不改動使用端給予之 `opt`.
  2. 標籤之顯示依序取個別鍵(`barShowLabels`、`pieShowLabels`、`roseShowLabels`)、`showLabels`、`true`.
  3. `barUseInnerLabelsForHorizontal` 為 `true` 且為橫向時,左邊界固定 40 而不採用 `marginLeft`:內嵌標籤之位置依此計算.刻意如此,寫明於 README 與 `WBar` 之說明.
  4. 內嵌標籤是否顯示由 `genBarOpt` 之結果判定(類別軸標籤已關閉者),不於元件內另判一次.
- **測試**:`unit-components`(CO1、CO2、CO4、CR5)、`unit-options`(OB2)、`e2e-WPlotVue`(E2).

## R08 屬性預設值與標籤名

- **規則**:
  1. 物件型屬性之預設值寫 `() => ({})`,不寫 `() => {}`(後者回傳 `undefined`).
  2. `WPlot2d` 之 `options` 未給時不渲染,給空物件時渲染:預設值為固定之 `OPTIONS_ABSENT`,以參考區分.
  3. `Vue.use` 註冊之標籤名由 `toolg/gMergeComps.mjs` 產生:kebab-case,惟數字後接單一字母者不拆(`WPlot2d` 為 `w-plot-2d`).`src/components/WPlotVue.vue` 為其輸出,不手改.
  4. README 所列之標籤(`<w-…>`)須與註冊者完全相同.
  5. 示範頁(`src/AppZone*.vue`)之每個 `demolink` 須有 `casename`,同頁內不重複:案名即範例檔之檔名.
- **盤點**:`git grep -nE "default: \(\) => \{\}" -- src`:0 行.
- **測試**:`unit-components`(CD1、CT1～CT3、CR4)、`e2e-WPlotVue`(E1、E3、E6).

## R09 名稱與標題之顯示

- **規則**:類別名、組名與標題依 HTML 規則顯示(標題常用上下標);要顯示 `<`、`&` 字元本身者由使用端寫成 `&lt;`、`&amp;`.README 只寫顯示規則.
- **刻意之例外**:橫向內嵌標籤由元件以文字顯示(Vue 之文字內插),不解析標記.
- **測試**:`e2e-WPlotVue`(E8).

## R10 測試之分層與 e2e 映射

- **分層**:
  - `unit-numeric`、`unit-options`、`unit-components` 於 node 執行,不起瀏覽器:`test/tools/loadVue.mjs` 將 `.vue` 編為 ESM,`w-highcharts-vue` 與 `w-component-vue` 之元件以替身取代;`unit-components` 以 `test/tools/miniDom.mjs` 之最小 DOM 掛載真父元件,驗父層重繪、就地改動、掛載後改變.
  - 不含於 unit 者:Highcharts 實際畫出之圖、圖表是否重建、選單之真滑鼠操作、HTML 之顯示,由 `e2e-WPlotVue` 以無頭瀏覽器驗.
- **比對圖表、元素、元件是否為同一物件**:用 `assert.ok(a === b)`,不用 `assert.equal`:不相等時會展開整個互相參照之物件而耗盡記憶體.
- **改動範圍 → e2e 檔**:`src/components/*.vue`、`src/js/*.mjs`、`test/tools/e2e-setup.mjs`,以及 `w-highcharts-vue`、`w-component-vue` 之升版,皆跑 `e2e-WPlotVue`(全套件只有此檔).

| e2e 契約 | 本套件之落地 |
|---|---|
| 啟動瀏覽器 | `e2e-setup.mjs` 之 `createE2e`,經 `w-playwright` 之 `launchChromium`(無頭,受管之瀏覽器);每案全新瀏覽器 |
| 服務與埠 | 不適用:頁面以 `setContent` 載入本機檔,不起伺服器;一切網路請求攔下並斷言為 0 |
| 被測之碼 | 由現行 `src` 之 `WPlotVue.vue` 編譯至 `test/_tmp/`,測完刪除;`E2E_SRC_DIR` 可改指他版 `src` 以確認測試會失敗 |
| 操作 | 真滑鼠操作圖型選單;父層資料之改變以執行父層之賦值代表使用端之程式,非使用者操作 |
| 標準圖 | 不設:圖面由 Highcharts 繪製,本套件以畫面上之資料形狀數、尺寸、文字與圖表實例斷言 |
| 頁面之錯誤與警告 | 每案斷言為 0;Highcharts 未載入無障礙模組之提示除外 |

- **unit 各案**:

| 檔 | 案 | 驗 |
|---|---|---|
| `unit-numeric` | NB1～NB8 | `getDefChart` 十鍵、三個產生函數之四邊界鍵、`setLegendLoc` 八值 × 有效值與無效值 |
| 同上 | NB9～NB12 | `getPicSize`;四個元件之圖寬高與外框樣式;橫向內嵌標籤之位置 |
| 同上 | NB13～NB16 | `WPlot2d` 寬高之取用順序、傳給 Highcharts 之設定、非一般物件之 `chart` |
| `unit-options` | OB、OE、OS | 布林、列舉、文字鍵(圖例四鍵之更名含舊鍵不採用) |
| 同上 | ON、OF | 數值鍵之範圍;`vDig` 與 `softMax` 只用於數值軸;設定每次產生皆相等 |
| 同上 | OK、OP | 鍵名、顏色、缺 `value`;非一般物件、不改動輸入 |
| `unit-components` | CS、CO | 圖型之選擇;單組模式、標籤開關、無資料 |
| 同上 | CR、CD、CT | 父層重繪與就地改動;預設值;標籤名 |

## 破壞性變更紀錄

| 版本 | 變更 | 規則 |
|---|---|---|
| 晚於 1.0.122 | 圖例樣式四鍵 `legnedFontFamily`、`legnedFontSize`、`legnedColor`、`legnedBorderColor` 更名為 `legend` 起首 | R03 |
| 晚於 1.0.122 | `Vue.use` 註冊之標籤 `w-plot-2-d` 改為 `w-plot-2d` | R08 |
| 晚於 1.0.122 | 圖寬高須大於 0(0 與負數改取 400);`WPlot2d` 之圖一律等於外框 | R01 |
| 晚於 1.0.122 | 比例、框寬、圓角、`softMax`、`vDig` 限範圍;布林與文字鍵限型別 | R01、R03 |
| 晚於 1.0.122 | 非一般物件之設定物件整個視同未給(原仍採用部分鍵) | R02 |
| 晚於 1.0.122 | 類別名整個當一個鍵;資料點物件缺 `value` 者視為無資料(原整張不畫) | R04 |
| 晚於 1.0.122 | `vDig`、`softMax` 不再套用至類別軸 | R05 |
| 晚於 1.0.122 | 使用者所選圖型不因父層重繪而還原;`keySelect` 無效者顯示第一項 | R06 |
| 晚於 1.0.122 | 單組模式只畫第一組;個別標籤鍵優先於 `showLabels` | R07 |
| 晚於 1.0.119 | 數值鍵收數字字串並轉為數字(原為字串相接或忽略);非有效數字與 `null` 取預設.一般物件且其值為有限數字或省略時,輸出不變(下列各項除外) | R01 |
| 晚於 1.0.119 | `opt.width`、`opt.height` 未給時由 0 改為 400;給了而非有效數字時為 400(`opt.height` 之 `'50%'`、`'300px'` 原由 Highcharts 換算) | R01 |
| 晚於 1.0.119 | `WPlot2d` 之 `options.chart.width` 給了而非有效數字者、`options.chart.height` 為 `'0x10'`、`Infinity` 等者不再傳給 Highcharts;百分比只適用於 `height` | R01 |
| 晚於 1.0.119 | `opt` 與 `options.chart` 須為一般物件,類別實例與繼承之數值鍵視同未給 | R02 |
