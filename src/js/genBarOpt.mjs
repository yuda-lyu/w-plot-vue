import merge from 'lodash-es/merge.js'
// import range from 'lodash-es/range.js'
// import cloneDeep from 'lodash-es/cloneDeep.js'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import isbol from 'wsemi/src/isbol.mjs'
import isstr from 'wsemi/src/isstr.mjs'
import getPlainOpt from './getPlainOpt.mjs'
import genSeries from './genSeries.mjs'
import getDefOpt from './getDefOpt.mjs'
import getDefChart from './getDefChart.mjs'
import getDefAxis from './getDefAxis.mjs'
import getDefLegend from './getDefLegend.mjs'
import setLegendLoc from './setLegendLoc.mjs'
import { fmtPercent } from './labelFormatters.mjs'


/**
 * 產生長條圖之Highcharts設定物件
 *
 * @param {Number} width 輸入圖寬數字，單位px
 * @param {Number} height 輸入圖高數字，單位px
 * @param {Array} keys 輸入類別名陣列
 * @param {Array} rds 輸入各組數據陣列，詳見genSeries
 * @param {Object} [optPlot={}] 輸入繪圖設定物件，須為一般物件，非一般物件者整個視同未給，各鍵給了而無效者取預設，預設{}
 * @param {String} [optPlot.direction='vertical'] 輸入方向字串，可為'vertical'、'horizontal'，預設'vertical'
 * @param {String} [optPlot.barDisplay='separate'] 輸入多組之排列字串，可為'separate'、'stackNormal'、'stackPercent'，預設'separate'
 * @param {String} [optPlot.xTitle=''] 輸入類別軸標題字串，預設''
 * @param {String} [optPlot.yTitle=''] 輸入數值軸標題字串，預設''
 * @param {String|Array|Object} [optPlot.barColor=undefined] 輸入全部長條共用之顏色，字串陣列為漸層，預設undefined
 * @param {Object} [optPlot.barKpColor=undefined] 輸入顏色對照物件，鍵為類別名，或為組序加點號加類別名(如'0.USA')，或為組序而值為以類別名為鍵之物件，組序自0起，預設undefined
 * @param {Number} [optPlot.barGroupWidthRatio=0.2] 輸入各類別兩側留白比例數字，須為0至1，預設0.2
 * @param {Number} [optPlot.barWidthRatio=0.2] 輸入各長條兩側留白比例數字，須為0至1，預設0.2
 * @param {Number} [optPlot.barBorderWidth=1] 輸入長條邊框寬數字，單位px，須不小於0，預設1
 * @param {Number} [optPlot.barBorderRadius=4] 輸入長條圓角數字，單位px，須不小於0，預設4
 * @param {Boolean} [optPlot.barShowLabels=true] 輸入是否顯示數值標籤布林值，預設true
 * @param {Boolean} [optPlot.barUseInnerLabelsForHorizontal=false] 輸入橫向時是否將類別名顯示於圖內布林值，為true時左邊界固定為40而不採用marginLeft，預設false
 * @param {Boolean} [optPlot.showLegend=false] 輸入是否顯示圖例布林值，預設false
 * @returns {Object} 回傳Highcharts設定物件
 */
function genBarOpt(width, height, keys, rds, optPlot = {}) {

    //optPlot, 非一般物件者整個視同未給
    optPlot = getPlainOpt(optPlot)

    //rdOpt, 各鍵給了而無效者取預設, 數值鍵經rdOpt.num取得數字
    let rdOpt = getOptReader('w-plot-vue genBarOpt', optPlot)

    //marginLeft, marginRight, marginTop, marginBottom, 未給或非有效數字為null, 沿用getDefChart之邊界
    let marginLeft = rdOpt.num('marginLeft', null)
    let marginRight = rdOpt.num('marginRight', null)
    let marginTop = rdOpt.num('marginTop', null)
    let marginBottom = rdOpt.num('marginBottom', null)

    //direction
    let direction = rdOpt.enum('direction', 'vertical', ['vertical', 'horizontal'])

    //xTitle
    let xTitle = rdOpt('xTitle', '', isstr, 'a string')

    //yTitle
    let yTitle = rdOpt('yTitle', '', isstr, 'a string')

    //barGroupWidthRatio
    let barGroupWidthRatio = rdOpt.num('barGroupWidthRatio', 0.2, { min: 0, max: 1 })

    //barWidthRatio
    let barWidthRatio = rdOpt.num('barWidthRatio', 0.2, { min: 0, max: 1 })

    // //barPointWidth
    // let barPointWidth = rdOpt.num('barPointWidth', 13)

    //barBorderWidth
    let barBorderWidth = rdOpt.num('barBorderWidth', 1, { min: 0 })

    //barDisplay
    let barDisplay = rdOpt.enum('barDisplay', 'separate', ['separate', 'stackNormal', 'stackPercent'])

    //barStacking
    let barStacking
    if (barDisplay === 'stackNormal') {
        barStacking = 'normal'
    }
    else if (barDisplay === 'stackPercent') {
        barStacking = 'percent'
    }

    //barBorderRadius
    let barBorderRadius = rdOpt.num('barBorderRadius', 4, { min: 0 })

    //barShowLabels
    let barShowLabels = rdOpt('barShowLabels', true, isbol, 'a boolean')

    //barUseInnerLabelsForHorizontal
    let barUseInnerLabelsForHorizontal = rdOpt('barUseInnerLabelsForHorizontal', false, isbol, 'a boolean')

    //showLegend
    let showLegend = rdOpt('showLegend', false, isbol, 'a boolean')

    //categories
    let categories = keys
    // console.log('categories', categories)

    //ds
    let ds = genSeries(keys, rds, { color: optPlot.barColor, kpColor: optPlot.barKpColor })
    // console.log('ds', ds)

    //dopt
    let dopt = getDefOpt(optPlot)

    //dct
    let dct = getDefChart(optPlot)

    //dax, 類別軸不採用vDig與softMax: 標籤為類別名須原樣顯示, 範圍為類別之個數
    let _dax1 = getDefAxis({
        ...optPlot,
        vDig: undefined,
        softMax: undefined,
    })
    let _dax2 = {
        categories,
        // crosshair: true,
        // panningEnabled: false,
        // tickmarkPlacement: 'on',
        labels: {
            allowOverlap: true,
            // autoRotationLimit: 0,
            // rotation: 50,
        },
    }
    let dax = merge(_dax1, _dax2)
    dax.title.text = xTitle
    // dax.min = xmin
    // dax.max = xmax
    // if (!isestr(xtitle)) {
    //     dax.labels.formatter = function (hc) {
    //         return ''
    //     }
    // }
    // console.log('dax', dax)

    //day
    let _day1 = getDefAxis(optPlot)
    let _day2 = {
        // tickmarkPlacement: 'on',
    }
    let day = merge(_day1, _day2)
    day.title.text = yTitle
    day.min = 0 //從0開始
    // console.log('day', day)

    //dlg
    let dlg = getDefLegend(optPlot)
    // console.log('dlg', dlg)

    //optHc
    let optHc = {
        ...dopt,

        chart: {
            ...dct,
            type: direction === 'vertical' ? 'column' : 'bar',
            width,
            height,
        },

        xAxis: dax,

        yAxis: day,

        legend: dlg,

        series: ds,

    }

    // optHc.tooltip = {
    //     headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
    //     pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
    // '<td style="padding:0"><b>{point.y:.1f} mm</b></td></tr>',
    //     footerFormat: '</table>',
    //     shared: true,
    //     useHTML: true
    // }

    //margin
    if (true) {
        if (marginLeft !== null) {
            optHc.chart.marginLeft = marginLeft
        }
        if (marginRight !== null) {
            optHc.chart.marginRight = marginRight
        }
        if (marginTop !== null) {
            optHc.chart.marginTop = marginTop
        }
        if (marginBottom !== null) {
            optHc.chart.marginBottom = marginBottom
        }
        // console.log('optHc(margin)', optHc)
    }

    //stackPercent
    if (barDisplay === 'stackPercent') {
        if (direction === 'vertical') {
            optHc.chart.marginLeft += 11
        }
        optHc.yAxis.labels.formatter = fmtPercent
    }

    //horizontal, 會影響marginLeft故放margin後面; 內嵌標籤之位置依左邊界40計算, 故不採用使用端給予之marginLeft
    if (direction === 'horizontal' && barUseInnerLabelsForHorizontal) {
        optHc.chart.marginLeft = 40
        optHc.xAxis.title.margin = 21
        optHc.xAxis.labels.enabled = false
        // optHc.xAxis.startOnTick = true
        // optHc.xAxis.endOnTick = true
        optHc.xAxis.tickWidth = 0
        // optHc.xAxis.gridLineWidth = 0
        // optHc.xAxis.minorGridLineWidth = 0
        optHc.xAxis.min = -0.25
        // optHc.xAxis.max = size(categories) - 1 - 0.25
        optHc.xAxis.tickInterval = 1
        // optHc.xAxis.tickAmount = size(categories)
        // optHc.xAxis.tickPositions = range(-1, size(categories))
        // optHc.xAxis.tickPosition = 'outside'
        optHc.xAxis.plotLines = [ //因highcharts的tick是between, 且min設定-0.25, 故無法繪製位置-0.5的gridLine, 得另外補畫
            {
                color: optHc.xAxis.gridLineColor,
                width: optHc.xAxis.gridLineWidth,
                value: -0.5,
                // dashStyle: 'LongDash',
                // zIndex: 1,
            },
        ]
    }

    //column
    if (true) {
        optHc.plotOptions = {
            ...optHc.plotOptions,

            series: {
                groupPadding: barGroupWidthRatio,
                pointPadding: barWidthRatio,
                // pointWidth: barPointWidth,
                borderWidth: barBorderWidth,
                // crisp: false,
                // centerInCategory: false,
                grouping: true,
                borderRadius: barBorderRadius,
                // dataSorting: {
                //     enabled: true,
                // },
                stacking: barStacking, //undefined, "normal", "overlap", "percent", "stream"
                dataLabels: {
                    enabled: barShowLabels,
                    allowOverlap: true,
                    // align: 'center',
                },
            },

        }
        // console.log('optHc(column)', optHc)
    }

    //legend, 會使用margin故放最後
    if (true) {

        //setLegendLoc
        optHc = setLegendLoc(optHc, optPlot)

        //showLegend
        optHc.legend.enabled = showLegend

        // console.log('optHc(legend)', optHc)
    }

    return optHc
}


export default genBarOpt
