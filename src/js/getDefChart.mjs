import getOptReader from 'wsemi/src/getOptReader.mjs'
import isstr from 'wsemi/src/isstr.mjs'


/**
 * 產生預設Highcharts圖物件
 *
 * 數值鍵可給數字或數字字串(有效數字，isenum)並一律轉為數字後使用，未給或非有效數字者取預設；四邊界為space加上該邊之marginXxxShift
 *
 * @param {Object} [opt={}] 輸入設定物件，須為一般物件，非一般物件者整個視同未給，預設{}
 * @param {Number} [opt.marginLeftShift=60] 輸入左邊界偏移量數字，單位px，預設60
 * @param {Number} [opt.marginRightShift=0] 輸入右邊界偏移量數字，單位px，預設0
 * @param {Number} [opt.marginTopShift=10] 輸入上邊界偏移量數字，單位px，預設10
 * @param {Number} [opt.marginBottomShift=60] 輸入下邊界偏移量數字，單位px，預設60
 * @param {Number} [opt.space=5] 輸入四邊共用之最小邊距數字，單位px，預設5
 * @param {Number} [opt.spacingLeft=0] 輸入左留白數字，單位px，預設0
 * @param {Number} [opt.spacingRight=0] 輸入右留白數字，單位px，預設0
 * @param {Number} [opt.spacingTop=0] 輸入上留白數字，單位px，預設0
 * @param {Number} [opt.spacingBottom=0] 輸入下留白數字，單位px，預設0
 * @param {Number} [opt.plotBorderWidth=1] 輸入繪圖區邊框寬度數字，單位px，預設1
 * @param {String} [opt.plotBorderColor='#666'] 輸入繪圖區邊框顏色字串，預設'#666'
 * @returns {Object} 回傳物件
 */
function getDefChart(opt = {}) {

    //rdOpt, 數值鍵經rdOpt.num取得數字, 避免數字字串於相加時變為字串相接
    let rdOpt = getOptReader('w-plot-vue getDefChart', opt)

    //marginLeftShift, marginRightShift, marginTopShift, marginBottomShift
    let marginLeftShift = rdOpt.num('marginLeftShift', 60)
    let marginRightShift = rdOpt.num('marginRightShift', 0)
    let marginTopShift = rdOpt.num('marginTopShift', 10)
    let marginBottomShift = rdOpt.num('marginBottomShift', 60)

    //spacingLeft
    let spacingLeft = rdOpt.num('spacingLeft', 0)
    let spacingRight = rdOpt.num('spacingRight', 0)
    let spacingTop = rdOpt.num('spacingTop', 0)
    let spacingBottom = rdOpt.num('spacingBottom', 0)

    //plotBorderColor
    let plotBorderColor = rdOpt('plotBorderColor', '#666', isstr, 'a string')

    //plotBorderWidth
    let plotBorderWidth = rdOpt.num('plotBorderWidth', 1)

    //sp, 邊緣最少5px以上, 否則曲線圖標貼框時會被裁切
    let sp = rdOpt.num('space', 5)

    let obj = {
        animation: false, //關閉動畫
        plotBorderColor,
        plotBorderWidth,
        marginLeft: sp + marginLeftShift,
        marginRight: sp + marginRightShift,
        marginTop: sp + marginTopShift,
        marginBottom: sp + marginBottomShift,
        spacingLeft,
        spacingRight,
        spacingTop,
        spacingBottom,
    }

    return obj
}


export default getDefChart
