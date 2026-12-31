# w-plot-vue
A plot component for vue(vue2).

![language](https://img.shields.io/badge/language-JavaScript-orange.svg) 
[![language](https://img.shields.io/badge/vue-2.x-brightgreen.svg)](https://github.com/vuejs/vue) 
[![npm version](http://img.shields.io/npm/v/w-plot-vue.svg?style=flat)](https://npmjs.org/package/w-plot-vue) 
[![license](https://img.shields.io/npm/l/w-plot-vue.svg?style=flat)](https://npmjs.org/package/w-plot-vue) 
[![npm download](https://img.shields.io/npm/dt/w-plot-vue.svg)](https://npmjs.org/package/w-plot-vue) 
[![npm download](https://img.shields.io/npm/dm/w-plot-vue.svg)](https://npmjs.org/package/w-plot-vue) 
[![jsdelivr download](https://img.shields.io/jsdelivr/npm/hm/w-plot-vue.svg)](https://www.jsdelivr.com/package/npm/w-plot-vue)

## 定位

長條、圓餅、玫瑰圖與圖型切換之Vue2統計圖元件

## 何時用 / 不適用

- 適用:用精簡的 `opt`(`keys`、`rds`)畫長條(`WBar`)、圓餅(`WPie`)、玫瑰圖(`WRose`),不必寫完整 Highcharts 設定
- 適用:同一份資料讓使用者切換圖型(`WSetOne`、`WSetMulti`),或直接給 Highcharts 設定畫 2D 圖(`WPlot2d`)
- 不適用:要完整控制 Highcharts 或做時間序列與股價圖者,請用 w-highcharts-vue
- 不適用:ECharts 或 3D 圖表請用 w-echarts-vue;土柱圖與液化分析請用 w-geo-vue

## API 一覽

<!-- wpt:api:start files=components/WPlotVue.vue -->

| 名稱 | 參數 | 說明 |
| --- | --- | --- |
| WBar | [opt], [opt.keys], [opt.rds], [opt.marginLeft], [opt.width], [opt.height] |  |
| WPie | [opt], [opt.keys], [opt.rds], [opt.width], [opt.height] |  |
| WPlot2d | [options], [options.chart.width], [options.chart.height], [width], [height] |  |
| WRose | [opt], [opt.keys], [opt.rds], [opt.width], [opt.height] |  |
| WSetMulti | [mode], [opt], [opt.showLabels], [opt.barShowLabels], [opt.pieShowLabels], [opt.roseShowLabels], [opt.showLegend], [opt.width], [opt.height], [textPlotType], [widthSelect], [keySelect], [kpSelectText] | 事件:update:keySelect |
| WSetOne | [opt], [textPlotType], [widthSelect], [keySelect], [kpSelectText] | 事件:update:keySelect |

<!-- wpt:api:end -->

## Example
To view some examples for more understanding, visit examples:

> **all components:** [web](//yuda-lyu.github.io/w-plot-vue/examples/app.html) [[source code](https://github.com/yuda-lyu/w-plot-vue/blob/master/docs/examples/app.html)]

## Installation

### Using npm(ES6 module):
```alias
npm i w-plot-vue
```
Import all components:
```alias
//choose component
<w-plot-2d
    ...
></w-plot-2d>

//import
import Vue from 'vue'
import WPlotVue from 'w-plot-vue'

//use
Vue.use(WPlotVue)
```
Import one component:
```alias
//choose component
<w-plot-2d
    ...
></w-plot-2d>

//import
import Vue from 'vue'
import WPlot2d from 'w-plot-vue/src/components/WPlot2d.vue'

//component
Vue.component('w-plot-2d',WPlot2d)
//or
export default {
    components: {
        WPlot2d,
        //or
        'w-plot-2d': WPlot2d,
    },
    ...
}
```

### In a browser(UMD module):

Add script for w-plot-vue.
```alias
<script src="https://yuda-lyu.github.io/w-plot-vue/dist/w-plot-vue.umd.js"></script>
```

Directly use:
```alias
//app and component
<div id="app">
    <w-plot-2d
        ...
    ></w-plot-2d>
</div>

//use
Vue.use(window['w-plot-vue'])

//new
new Vue({
    el: '#app',
    data: {
        ...
    }
})
```

## 用法

`Vue.use` 註冊全部元件後畫長條圖(取自 `src/AppZoneWBar.vue`,只留數個鍵)。註冊之標籤為 `<w-bar>`、`<w-pie>`、`<w-plot-2d>`、`<w-rose>`、`<w-set-multi>`、`<w-set-one>`。

```vue
<template>
    <w-bar :opt="opt"></w-bar>
</template>

<script>
import Vue from 'vue'
import WPlotVue from 'w-plot-vue'

Vue.use(WPlotVue)

export default {
    data: function() {
        return {
            opt: {
                width: 400,
                height: 400,
                keys: ['USA', 'China', 'Brazil'],
                rds: [{ name: 'Corn', data: { USA: 406.292, China: 260, Brazil: 107 } }],
            },
        }
    },
}
</script>
```

注意:

- **名稱與標題依 HTML 規則顯示**:類別名(`keys`)、組名(`rds[].name`)、`xTitle`、`yTitle` 內可用標記(如 `H<sub>2</sub>O`)。要顯示 `<`、`&` 字元本身者請寫成 `&lt;`、`&amp;`。
- **指定各類別、各組之顏色**:`barKpColor`、`pieKpColor`、`roseKpColor` 以類別名為鍵(`{ USA: '#f00' }`);多組要各自指定者,鍵為組序加點號加類別名(`{ '0.USA': '#f00', '1.USA': '#00f' }`),組序自 0 起。值可為顏色字串,或字串陣列(由上而下之漸層)。
- **橫向長條圖之類別名顯示於圖內時不採用 `marginLeft`**:`direction` 為 `'horizontal'` 且 `barUseInnerLabelsForHorizontal` 為 `true` 者,左邊界固定為 40。
- **`WSetOne`、`WSetMulti` 之標籤開關**:`barShowLabels`、`pieShowLabels`、`roseShowLabels` 優先於 `showLabels`,皆未給時為 `true`。
- **`WPlot2d` 之資料量大時,請自給 `options.chart.width` 與 `options.chart.height`**:兩者皆有效(大於 0;圖高亦可為 `'50%'` 等百分比)時,`options` 直接交給圖表;缺任一者由組件補上,須先複製整份 `options`,每次 `options` 改變時執行一次(10 萬點約 7～98 毫秒,依資料點之寫法與電腦而定)。
- **數值鍵之可用範圍**(超出範圍視同未給,取預設值):

| 鍵 | 範圍 | 預設 |
| --- | --- | --- |
| `width`、`height` | 大於 0 | 400 |
| `barGroupWidthRatio`、`barWidthRatio` | 0 至 1 | 0.2 |
| `roseWidthRatio` | 0 至 1 | 0.25 |
| `pieThicknessRatio` | 0 至 1 | 0.6 |
| `barBorderWidth`、`pieBorderWidth`、`roseBorderWidth` | 不小於 0 | 1 |
| `barBorderRadius`、`pieBorderRadius` | 不小於 0 | 4 |
| `vDig`(數值軸標籤之小數位數,0 為顯示原值) | 0 至 100 之整數 | 0 |
| `softMax` | 有限數字 | 未設定 |

## Breaking changes

版本晚於 1.0.122:

- **圖例樣式之四個鍵更正拼字**,舊鍵不再採用(`legendBackgroundColor` 原已正確):

| 改前 | 改後 |
| --- | --- |
| `legnedFontFamily` | `legendFontFamily` |
| `legnedFontSize` | `legendFontSize` |
| `legnedColor` | `legendColor` |
| `legnedBorderColor` | `legendBorderColor` |

- **`Vue.use` 註冊之 2D 圖標籤由 `w-plot-2-d` 改為 `w-plot-2d`**:使用舊標籤者請改名。
- **`width` 與 `height` 須大於 0**:原本 0 與負數照用而看不到圖,現在取 400(`WPlot2d` 之 `options.chart` 內者先取組件之 `width`、`height`)。要隱藏圖者請以 `v-if` 控制。
- **`WPlot2d` 之圖一律填滿外框**:原本只給組件之 `width`、`height` 時,圖高固定為 400 而與外框不符,現在與外框相同。`options.chart.height` 為 `'50%'` 等百分比者不變,仍由 Highcharts 依圖寬換算。
- **`WSetOne` 只畫 `rds` 之第一組**:原本給多組者全部畫出。要畫多組者請改用 `WSetMulti`。
- **`WSetOne`、`WSetMulti` 採用 `barShowLabels`、`pieShowLabels`、`roseShowLabels`**:原本一律被 `showLabels` 蓋過。有給而不想採用者請移除該鍵。
- **`keySelect` 不在可選清單內時顯示第一項**:原本選單為空並出現元件未註冊之警告。此時不觸發 `update:keySelect`;可選清單為空時不畫圖。
- **使用者選擇之圖型不再因父層重繪而還原**:原本父層以物件字面值給 `kpSelectText` 時,每次重繪都回到 `keySelect`。現在只於使用者選擇、`keySelect` 之值改變、或目前所選不在新清單內時改變;要由父層指定圖型者請改變 `keySelect` 之值。
- **資料點物件缺 `value` 者視為該類別無資料**:原本整張圖不畫,現在其餘照畫,並於主控台提示一次。
- **`vDig` 與 `softMax` 只作用於數值軸**:原本也套用至類別軸,使文字類別名消失、數字類別名被加上小數。
- **類別名整個當一個鍵**:原本 `'A.value'`、`'a[0]'` 會被解析為路徑,`'constructor'` 等名稱會讀到非資料之內容。資料以巢狀物件配合路徑寫法給予者,請改為以類別名為鍵之單層物件。
- **`opt` 與 `options.chart` 為類別實例等非一般物件者,整個視同未給**:原本仍採用其中部分鍵。請改給一般物件(如 `{ ...opt }`)。
- **布林鍵只收 `true`、`false`**(`showLabels`、`barShowLabels`、`pieShowLabels`、`roseShowLabels`、`showLegend`、`barUseInnerLabelsForHorizontal`、`useTooltip`、`useLegend`、`legendIgnoreMargin`、`legendIgnoreSpacing`):原本 `'false'`、`1` 等被當成真、`0` 與空字串被當成假,現在皆取預設值。
- **長條、圓餅、玫瑰圖之比例、框寬、圓角與 `softMax`、`vDig` 須在〈用法〉所列範圍內**:超出範圍或非有效數字者取預設值,原本原樣交給 Highcharts。圓角給 `'50%'` 或物件者不再採用,請改給數字。
- **標題、字型、字級、顏色等文字鍵只收字串**:其他型別取預設值。長條、圓餅、玫瑰圖之顏色可給字串、字串陣列(漸層)或 Highcharts 之漸層與圖樣物件,其他值視同未給。

版本晚於 1.0.119:

- **邊界與留白之數值鍵改收有效數字**(`marginLeft`、`marginRight`、`marginTop`、`marginBottom`,各邊之 `marginLeftShift` 等偏移量,`space`,各邊之 `spacingLeft` 等留白,`plotBorderWidth`):可給有限數字,或去頭尾空白後為十進位寫法之數字字串(wsemi `isenum`),並轉為數字後使用。原本 `marginLeftShift: '70'` 與 `space` 相加得 `'570'`,現為 `75`;原本 `marginLeft: '70'` 被忽略,現為 `70`。`'0x10'`、`'1e400'`、`NaN`、`±Infinity`、`'abc'` 等非有效數字視同未給,取預設值。
- **上列數值鍵給 `null` 時視同未給,取預設值**(偏移量與 `space` 原以 0 計,留白與 `plotBorderWidth` 原將 `null` 傳給 Highcharts)。
- **`WBar`、`WPie`、`WRose`、`WSetOne`、`WSetMulti` 之 `opt.width` 與 `opt.height` 未給時由 0 改為 400**:原本未給即看不到圖,現以 400 繪製;`WBar`、`WPie`、`WRose` 未給 `opt` 者亦同,資料備妥前不要顯示者請以 `v-if` 控制。明確給 `0` 者自晚於 1.0.122 之版本起亦為 400(見上)。
- **`opt.width` 與 `opt.height` 給了而非有效數字時一律為 400**:`'0x10'` 原得 16,`Infinity`、`'1e400'` 原得極大值;`opt.height` 給 `'50%'`、`'300px'` 者原由 Highcharts 換算圖高(圖寬 500 時分別為 250、300),現皆為 400,請改給數字。
- **`WPlot2d` 之圖寬高改收有效數字**:`options.chart.width`(`height`)非有效數字時,外框取組件之 `width`(`height`),該屬性亦非有效數字時取 400。`options.chart.width` 給了而非有效數字者(`'50%'`、`'500px'`、`'0x10'`、`Infinity` 等)不再傳給 Highcharts,圖寬與外框相同;`options.chart.height` 為 `'0x10'`、`Infinity` 等者亦不再傳給 Highcharts,為 `'50%'` 等百分比者仍由 Highcharts 依圖寬換算。百分比只適用於 `height`。
- **`opt` 與 `WPlot2d` 之 `options.chart` 須為一般物件**:為類別實例,或數值鍵係繼承而來(如以 `Object.create` 給預設值)者,第一條所列之數值鍵與 `options.chart` 之寬高視同未給,取預設值;原本可讀到。

一般物件且其值為有限數字或省略時,輸出與先前相同(`opt.width`、`opt.height` 省略者除外,見上)。

## Documentation
To view documentation or get support, visit [docs](https://yuda-lyu.github.io/w-plot-vue/global.html).