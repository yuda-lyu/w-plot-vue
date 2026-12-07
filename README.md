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
| WBar | [opt] |  |
| WPie | [opt] |  |
| WPlot2d | [options] |  |
| WRose | [opt] |  |
| WSetMulti | [opt] |  |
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

## Documentation
To view documentation or get support, visit [docs](https://yuda-lyu.github.io/w-plot-vue/global.html).