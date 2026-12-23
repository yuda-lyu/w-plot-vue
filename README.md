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
| WBar | [opt], [opt.width], [opt.height] |  |
| WPie | [opt], [opt.width], [opt.height] |  |
| WPlot2d | [options], [options.chart.width], [options.chart.height], [width], [height] |  |
| WRose | [opt], [opt.width], [opt.height] |  |
| WSetMulti | [opt], [opt.width], [opt.height] |  |
| WSetOne | [opt] |  |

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

`Vue.use` 註冊全部元件後畫長條圖(取自 `src/AppZoneWBar.vue`,只留三個鍵)。注意:`Vue.use` 註冊之 2D 圖標籤為 `w-plot-2-d`,不是 `w-plot-2d`。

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

## Breaking changes

版本晚於 1.0.119:

- **邊界與留白之數值鍵改收有效數字**(`marginLeft`、`marginRight`、`marginTop`、`marginBottom`,各邊之 `marginLeftShift` 等偏移量,`space`,各邊之 `spacingLeft` 等留白,`plotBorderWidth`):可給有限數字,或去頭尾空白後為十進位寫法之數字字串(wsemi `isenum`),並轉為數字後使用。原本 `marginLeftShift: '70'` 與 `space` 相加得 `'570'`,現為 `75`;原本 `marginLeft: '70'` 被忽略,現為 `70`。`'0x10'`、`'1e400'`、`NaN`、`±Infinity`、`'abc'` 等非有效數字視同未給,取預設值。
- **上列數值鍵給 `null` 時視同未給,取預設值**(偏移量與 `space` 原以 0 計,留白與 `plotBorderWidth` 原將 `null` 傳給 Highcharts)。
- **`WBar`、`WPie`、`WRose`、`WSetOne`、`WSetMulti` 之 `opt.width` 與 `opt.height` 未給時由 0 改為 400**:原本未給即看不到圖,現以 400 繪製;`WBar`、`WPie`、`WRose` 未給 `opt` 者亦同,資料備妥前不要顯示者請以 `v-if` 控制。明確給 `0` 者仍為 0。
- **`opt.width` 與 `opt.height` 給了而非有效數字時一律為 400**:`'0x10'` 原得 16,`Infinity`、`'1e400'` 原得極大值;`opt.height` 給 `'50%'`、`'300px'` 者原由 Highcharts 換算圖高(圖寬 500 時分別為 250、300),現皆為 400,請改給數字。
- **`WPlot2d` 之圖寬高改收有效數字**:`options.chart.width`(`height`)非有效數字時,外框取組件之 `width`(`height`),該屬性亦非有效數字時取 400。`options.chart.width` 給了而非有效數字者(`'50%'`、`'500px'`、`'0x10'`、`Infinity` 等)不再傳給 Highcharts,圖寬與外框相同;`options.chart.height` 為 `'0x10'`、`Infinity` 等者亦不再傳給 Highcharts,為 `'50%'` 等百分比者仍由 Highcharts 依圖寬換算。百分比只適用於 `height`。
- **`opt` 與 `WPlot2d` 之 `options.chart` 須為一般物件**:為類別實例,或數值鍵係繼承而來(如以 `Object.create` 給預設值)者,第一條所列之數值鍵與 `options.chart` 之寬高視同未給,取預設值;原本可讀到。

一般物件且其值為有限數字或省略時,輸出與先前相同(`opt.width`、`opt.height` 省略者除外,見上)。

## Documentation
To view documentation or get support, visit [docs](https://yuda-lyu.github.io/w-plot-vue/global.html).