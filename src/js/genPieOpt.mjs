// import merge from 'lodash-es/merge.js'
// import cloneDeep from 'lodash-es/cloneDeep.js'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import isbol from 'wsemi/src/isbol.mjs'
import getPlainOpt from './getPlainOpt.mjs'
import genSeries from './genSeries.mjs'
import getDefOpt from './getDefOpt.mjs'
import getDefChart from './getDefChart.mjs'
// import getDefAxis from './getDefAxis.mjs'
import getDefLegend from './getDefLegend.mjs'
import setLegendLoc from './setLegendLoc.mjs'


/**
 * 產生圓餅圖之Highcharts設定物件
 *
 * @param {Number} width 輸入圖寬數字，單位px
 * @param {Number} height 輸入圖高數字，單位px
 * @param {Array} keys 輸入類別名陣列
 * @param {Array} rds 輸入各組數據陣列，詳見genSeries
 * @param {Object} [optPlot={}] 輸入繪圖設定物件，須為一般物件，非一般物件者整個視同未給，各鍵給了而無效者取預設，預設{}
 * @param {Object} [optPlot.pieKpColor=undefined] 輸入顏色對照物件，鍵為類別名，或為組序加點號加類別名(如'0.USA')，或為組序而值為以類別名為鍵之物件，組序自0起，預設undefined
 * @param {Number} [optPlot.pieThicknessRatio=0.6] 輸入環厚占半徑之比例數字，須為0至1，1為無內孔，預設0.6
 * @param {Number} [optPlot.pieBorderWidth=1] 輸入扇形邊框寬數字，單位px，須不小於0，預設1
 * @param {Number} [optPlot.pieBorderRadius=4] 輸入扇形圓角數字，單位px，須不小於0，預設4
 * @param {Boolean} [optPlot.pieShowLabels=true] 輸入是否顯示標籤布林值，預設true
 * @param {Boolean} [optPlot.showLegend=true] 輸入是否顯示圖例布林值，預設true
 * @returns {Object} 回傳Highcharts設定物件
 */
function genPieOpt(width, height, keys, rds, optPlot = {}) {

    //optPlot, 非一般物件者整個視同未給
    optPlot = getPlainOpt(optPlot)

    //rdOpt, 各鍵給了而無效者取預設, 數值鍵經rdOpt.num取得數字
    let rdOpt = getOptReader('w-plot-vue genPieOpt', optPlot)

    //marginLeft, marginRight, marginTop, marginBottom, 未給或非有效數字為null, 沿用getDefChart之邊界
    let marginLeft = rdOpt.num('marginLeft', null)
    let marginRight = rdOpt.num('marginRight', null)
    let marginTop = rdOpt.num('marginTop', null)
    let marginBottom = rdOpt.num('marginBottom', null)

    //pieThicknessRatio
    let pieThicknessRatio = rdOpt.num('pieThicknessRatio', 0.6, { min: 0, max: 1 })

    //pieBorderRadius
    let pieBorderRadius = rdOpt.num('pieBorderRadius', 4, { min: 0 })

    //pieBorderWidth
    let pieBorderWidth = rdOpt.num('pieBorderWidth', 1, { min: 0 })

    //pieShowLabels
    let pieShowLabels = rdOpt('pieShowLabels', true, isbol, 'a boolean')

    //showLegend
    let showLegend = rdOpt('showLegend', true, isbol, 'a boolean')

    //ds
    let ds = genSeries(keys, rds, { kpColor: optPlot.pieKpColor })
    // console.log('ds', ds)

    //dopt
    let dopt = getDefOpt(optPlot)

    //dct
    let dct = getDefChart({
        ...optPlot,
        marginLeftShift: 0,
        marginRightShift: 0,
        marginTopShift: 0,
        marginBottomShift: 0,
        plotBorderColor: 'transparent',
    })
    // console.log('dct', dct)

    //dlg
    let dlg = getDefLegend(optPlot)
    // console.log('dlg', dlg)

    //optHc
    let optHc = {
        ...dopt,

        chart: {
            ...dct,
            type: 'pie',
            width,
            height,
        },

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

    //pie
    if (true) {
        optHc.plotOptions = {
            ...optHc.plotOptions,

            series: {
                borderWidth: pieBorderWidth,
                dataLabels: {
                    enabled: pieShowLabels,
                    allowOverlap: true,
                    // distance: 10,
                    format: `
                        <div style="width:50px;">
                            <div style="font-weight:bold;">{point.name}</div>
                            <div style="opacity:0.6;">{point.percentage:.1f}%</div>
                        </div>
                    `,
                },
                innerSize: `${(1 - pieThicknessRatio) * 100}%`,
                borderRadius: pieBorderRadius,
                showInLegend: showLegend,
            },

        }
        // console.log('optHc(pie)', optHc)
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


export default genPieOpt
