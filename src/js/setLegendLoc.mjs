import get from 'lodash-es/get.js'
import getOptReader from 'wsemi/src/getOptReader.mjs'


/**
 * 使用繪圖設定物件針對Highcharts物件處理圖例位置
 *
 * 取用opt.chart內之邊界(marginLeft等)與留白(spacingLeft等)計算圖例位置，可給數字或數字字串(有效數字，isenum)，未給或非有效數字者以0計
 *
 * @param {Object} [opt={}] 輸入設定物件，預設{}
 * @param {Object} [optPic={}] 輸入繪圖設定物件，預設{}
 * @returns {Object} 回傳物件
 */
function setLegendLoc(opt, optPic = {}) {

    let legendPosition = get(optPic, 'legendPosition', 'topright')

    //rdChart, chart內之邊界與留白經rdChart.num取得數字
    let rdChart = getOptReader('w-plot-vue setLegendLoc', get(opt, 'chart'))

    let ml = rdChart.num('marginLeft', 0) || rdChart.num('margin-left', 0)
    let mr = rdChart.num('marginRight', 0) || rdChart.num('margin-right', 0)
    let mt = rdChart.num('marginTop', 0) || rdChart.num('margin-top', 0)
    let mb = rdChart.num('marginBottom', 0) || rdChart.num('margin-bottom', 0)
    // console.log('ml', ml)
    // console.log('mr', mr)
    // console.log('mt', mt)
    // console.log('mb', mb)

    //legendIgnoreMargin
    let legendIgnoreMargin = get(optPic, 'legendIgnoreMargin', false)

    if (legendIgnoreMargin) {
        ml = 0
        mr = 0
        mt = 0
        mb = 0
    }

    let sl = rdChart.num('spacingLeft', 0) || rdChart.num('spacing-left', 0)
    let sr = rdChart.num('spacingRight', 0) || rdChart.num('spacing-right', 0)
    let st = rdChart.num('spacingTop', 0) || rdChart.num('spacing-top', 0)
    let sb = rdChart.num('spacingBottom', 0) || rdChart.num('spacing-bottom', 0)
    // console.log('sl', sl)
    // console.log('sr', sr)
    // console.log('st', st)
    // console.log('sb', sb)

    //legendIgnoreSpacing
    let legendIgnoreSpacing = get(optPic, 'legendIgnoreSpacing', false)

    if (legendIgnoreSpacing) {
        sl = 0
        sr = 0
        st = 0
        sb = 0
    }

    let lg = get(opt, 'legend', {})
    opt.legend = lg //若無, 則先給予空物件, 避免後續無法直接鏈式給予值

    //legendPosition
    if (legendPosition === 'topleft') {
        opt.legend.align = 'left'
        opt.legend.verticalAlign = 'top'
        let dx = 5
        let dy = 5
        opt.legend.x = ml - sl + dx
        opt.legend.y = mt - st + dy
    }
    else if (legendPosition === 'bottomleft') {
        opt.legend.align = 'left'
        opt.legend.verticalAlign = 'bottom'
        let dx = 5
        let dy = -5
        opt.legend.x = ml - sl + dx
        opt.legend.y = -mb + sb + dy
    }
    else if (legendPosition === 'bottomright') {
        opt.legend.align = 'right'
        opt.legend.verticalAlign = 'bottom'
        let dx = -5
        let dy = -5
        opt.legend.x = -mr + sr + dx
        opt.legend.y = -mb + sb + dy
    }
    else { //legendPosition==='topright'
        opt.legend.align = 'right'
        opt.legend.verticalAlign = 'top'
        let dx = -5
        let dy = 5
        opt.legend.x = -mr + sr + dx
        opt.legend.y = mt - st + dy
    }
    // console.log('opt.legend', JSON.stringify(opt.legend))

    return opt
}


export default setLegendLoc
