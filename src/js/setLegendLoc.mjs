import getOptReader from 'wsemi/src/getOptReader.mjs'
import isbol from 'wsemi/src/isbol.mjs'
import getPlainOpt from './getPlainOpt.mjs'


/**
 * 使用繪圖設定物件針對Highcharts物件處理圖例位置
 *
 * 取用opt.chart內之邊界(marginLeft等)與留白(spacingLeft等)計算圖例位置，可給數字或數字字串(有效數字，isenum)，未給或非有效數字者以0計
 *
 * @param {Object} [opt={}] 輸入Highcharts設定物件，須為一般物件，其legend會被寫入位置，非一般物件之opt、opt.chart、opt.legend皆視同未給，預設{}
 * @param {Object} [optPic={}] 輸入繪圖設定物件，須為一般物件，非一般物件者整個視同未給，各鍵給了而無效者取預設，預設{}
 * @param {String} [optPic.legendPosition='topright'] 輸入圖例位置字串，可為'topleft'、'topright'、'bottomleft'、'bottomright'，預設'topright'
 * @param {Boolean} [optPic.legendIgnoreMargin=false] 輸入圖例位置是否不計邊界布林值，預設false
 * @param {Boolean} [optPic.legendIgnoreSpacing=false] 輸入圖例位置是否不計留白布林值，預設false
 * @returns {Object} 回傳Highcharts設定物件，opt為一般物件時為原物件
 */
function setLegendLoc(opt, optPic = {}) {

    //opt
    opt = getPlainOpt(opt)

    //rdPic, 非一般物件之optPic視同未給, 各鍵給了而無效者取預設
    let rdPic = getOptReader('w-plot-vue setLegendLoc', optPic)

    //legendPosition
    let legendPosition = rdPic.enum('legendPosition', 'topright', ['topleft', 'topright', 'bottomleft', 'bottomright'])

    //rdChart, chart內之邊界與留白經rdChart.num取得數字
    let rdChart = getOptReader('w-plot-vue setLegendLoc', opt.chart)

    let ml = rdChart.num('marginLeft', 0) || rdChart.num('margin-left', 0)
    let mr = rdChart.num('marginRight', 0) || rdChart.num('margin-right', 0)
    let mt = rdChart.num('marginTop', 0) || rdChart.num('margin-top', 0)
    let mb = rdChart.num('marginBottom', 0) || rdChart.num('margin-bottom', 0)
    // console.log('ml', ml)
    // console.log('mr', mr)
    // console.log('mt', mt)
    // console.log('mb', mb)

    //legendIgnoreMargin
    let legendIgnoreMargin = rdPic('legendIgnoreMargin', false, isbol, 'a boolean')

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
    let legendIgnoreSpacing = rdPic('legendIgnoreSpacing', false, isbol, 'a boolean')

    if (legendIgnoreSpacing) {
        sl = 0
        sr = 0
        st = 0
        sb = 0
    }

    opt.legend = getPlainOpt(opt.legend) //若無, 則先給予空物件, 避免後續無法直接鏈式給予值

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
