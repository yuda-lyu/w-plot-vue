import merge from 'lodash-es/merge.js'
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


/**
 * 產生玫瑰圖之Highcharts設定物件
 *
 * @param {Number} width 輸入圖寬數字，單位px
 * @param {Number} height 輸入圖高數字，單位px
 * @param {Array} keys 輸入類別名陣列
 * @param {Array} rds 輸入各組數據陣列，詳見genSeries
 * @param {Object} [optPlot={}] 輸入繪圖設定物件，須為一般物件，非一般物件者整個視同未給，各鍵給了而無效者取預設，預設{}
 * @param {String} [optPlot.yTitle=''] 輸入數值軸標題字串，預設''
 * @param {String} [optPlot.yTitleFontSize='10pt'] 輸入數值軸標題字級字串，預設'10pt'
 * @param {String} [optPlot.yTitleColor='#444'] 輸入數值軸標題顏色字串，預設'#444'
 * @param {String} [optPlot.xLabelFontSize='10pt'] 輸入類別軸標籤字級字串，預設'10pt'
 * @param {String} [optPlot.yLabelFontSize='8pt'] 輸入數值軸標籤字級字串，預設'8pt'
 * @param {String} [optPlot.yLabelColor='#888'] 輸入數值軸標籤顏色字串，預設'#888'
 * @param {Object} [optPlot.roseKpColor=undefined] 輸入顏色對照物件，鍵為類別名，或為組序加點號加類別名(如'0.USA')，或為組序而值為以類別名為鍵之物件，組序自0起，預設undefined
 * @param {Number} [optPlot.roseWidthRatio=0.25] 輸入各花瓣兩側留白比例數字，須為0至1，預設0.25
 * @param {Number} [optPlot.roseBorderWidth=1] 輸入花瓣邊框寬數字，單位px，須不小於0，預設1
 * @param {Boolean} [optPlot.roseShowLabels=false] 輸入是否顯示數值標籤布林值，預設false
 * @param {Boolean} [optPlot.showLegend=false] 輸入是否顯示圖例布林值，預設false
 * @returns {Object} 回傳Highcharts設定物件
 */
function genRoseOpt(width, height, keys, rds, optPlot = {}) {

    //optPlot, 非一般物件者整個視同未給
    optPlot = getPlainOpt(optPlot)

    //rdOpt, 各鍵給了而無效者取預設, 數值鍵經rdOpt.num取得數字
    let rdOpt = getOptReader('w-plot-vue genRoseOpt', optPlot)

    //marginLeft, marginRight, marginTop, marginBottom, 未給或非有效數字為null, 沿用getDefChart之邊界
    let marginLeft = rdOpt.num('marginLeft', null)
    let marginRight = rdOpt.num('marginRight', null)
    let marginTop = rdOpt.num('marginTop', null)
    let marginBottom = rdOpt.num('marginBottom', null)

    //xLabelFontSize
    let xLabelFontSize = rdOpt('xLabelFontSize', '10pt', isstr, 'a string')

    //yTitle
    let yTitle = rdOpt('yTitle', '', isstr, 'a string')

    //yTitleFontSize
    let yTitleFontSize = rdOpt('yTitleFontSize', '10pt', isstr, 'a string')

    //yTitleColor
    let yTitleColor = rdOpt('yTitleColor', '#444', isstr, 'a string')

    //yLabelFontSize
    let yLabelFontSize = rdOpt('yLabelFontSize', '8pt', isstr, 'a string')

    //yLabelColor
    let yLabelColor = rdOpt('yLabelColor', '#888', isstr, 'a string')

    //roseWidthRatio
    let roseWidthRatio = rdOpt.num('roseWidthRatio', 0.25, { min: 0, max: 1 })

    //roseBorderWidth
    let roseBorderWidth = rdOpt.num('roseBorderWidth', 1, { min: 0 })

    //roseShowLabels
    let roseShowLabels = rdOpt('roseShowLabels', false, isbol, 'a boolean')

    //showLegend
    let showLegend = rdOpt('showLegend', false, isbol, 'a boolean')

    //categories
    let categories = keys
    // console.log('categories', categories)

    //ds
    let ds = genSeries(keys, rds, { kpColor: optPlot.roseKpColor })
    // console.log('ds', ds)

    //dopt
    let dopt = getDefOpt(optPlot)

    //dct
    let dct = getDefChart({
        ...optPlot,
        space: 40,
        marginLeftShift: 0,
        marginRightShift: 0,
        marginTopShift: 0,
        marginBottomShift: 0,
        plotBorderColor: 'transparent',
    })
    // console.log('dct', dct)

    //dax, 類別軸不採用vDig與softMax: 標籤為類別名須原樣顯示, 範圍為類別之個數
    let _dax1 = getDefAxis({
        ...optPlot,
        labelFontSize: xLabelFontSize,
        vDig: undefined,
        softMax: undefined,
    })
    let _dax2 = {
        categories,
        // crosshair: true,
        // panningEnabled: false,
        labels: {
            allowOverlap: true,
            // autoRotationLimit: 0,
            // rotation: 50,
        },
    }
    let dax = merge(_dax1, _dax2)
    // console.log('dax', dax)

    //day
    let _day1 = getDefAxis({
        ...optPlot,
        titleFontSize: yTitleFontSize,
        titleColor: yTitleColor,
        labelFontSize: yLabelFontSize,
        labelColor: yLabelColor,
    })
    let _day2 = {
        // reversedStacks: false,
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
            polar: true,
            type: 'column',
            width,
            height,
        },

        xAxis: dax,

        yAxis: day,

        legend: dlg,

        series: ds,

    }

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

    //rose
    if (true) {
        optHc.plotOptions = {
            ...optHc.plotOptions,

            series: {
                stacking: 'normal',
                groupPadding: 0,
                pointPadding: roseWidthRatio,
                // pointWidth: rosePointWidth,
                borderWidth: roseBorderWidth,
                dataLabels: {
                    enabled: roseShowLabels,
                    allowOverlap: true,
                    align: 'center',
                    // distance: 50,
                    // crop: false,
                    // inside: false,
                    // overflow: 'allow',
                    // position: 'left',
                    y: -10,
                    // format: `
                    //     <div style="width:50px;">
                    //         <div style="font-weight:bold;">{point.name}</div>
                    //         <div style="opacity:0.6;">{point.y}</div>
                    //     </div>
                    // `,
                },
            },

        }
        // console.log('optHc(rose)', optHc)
    }

    //legend, 會使用margin故放最後
    if (true) {

        //setLegendLoc
        optHc = setLegendLoc(optHc, {
            ...optPlot,
            legendIgnoreMargin: true,
        })

        //showLegend
        optHc.legend.enabled = showLegend

        // console.log('optHc(legend)', optHc)
    }

    return optHc
}


export default genRoseOpt
