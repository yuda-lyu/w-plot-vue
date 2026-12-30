import getOptReader from 'wsemi/src/getOptReader.mjs'
import isstr from 'wsemi/src/isstr.mjs'
import { getFmtDig } from './labelFormatters.mjs'


/**
 * 產生預設Highcharts軸物件
 *
 * @param {Object} [opt={}] 輸入設定物件，須為一般物件，非一般物件者整個視同未給，各鍵給了而無效者取預設，預設{}
 * @param {Number} [opt.softMax=undefined] 輸入軸之軟性最大值數字，資料最大值小於此值時軸範圍延伸至此值，預設undefined
 * @param {Integer} [opt.vDig=0] 輸入軸標籤之小數位數整數，須為0至100，為0時顯示原值，預設0
 * @param {String} [opt.titleFontFamily='微軟正黑體'] 輸入軸標題字型字串，預設'微軟正黑體'
 * @param {String} [opt.titleFontSize='12pt'] 輸入軸標題字級字串，預設'12pt'
 * @param {String} [opt.titleColor='#000'] 輸入軸標題顏色字串，預設'#000'
 * @param {String} [opt.labelFontFamily='微軟正黑體'] 輸入軸標籤字型字串，預設'微軟正黑體'
 * @param {String} [opt.labelFontSize='9pt'] 輸入軸標籤字級字串，預設'9pt'
 * @param {String} [opt.labelColor='#222'] 輸入軸標籤顏色字串，預設'#222'
 * @returns {Object} 回傳物件
 */
function getDefAxis(opt = {}) {
    //預設軸物件

    //rdOpt, 非一般物件之opt視同未給, 各鍵給了而無效者取預設
    let rdOpt = getOptReader('w-plot-vue getDefAxis', opt)

    let softMax = rdOpt.num('softMax', undefined)
    let vDig = rdOpt.int('vDig', 0, { min: 0, max: 100 })

    let titleFontFamily = rdOpt('titleFontFamily', '微軟正黑體', isstr, 'a string')
    let titleFontSize = rdOpt('titleFontSize', '12pt', isstr, 'a string')
    let titleColor = rdOpt('titleColor', '#000', isstr, 'a string')

    let labelFontFamily = rdOpt('labelFontFamily', '微軟正黑體', isstr, 'a string')
    let labelFontSize = rdOpt('labelFontSize', '9pt', isstr, 'a string')
    let labelColor = rdOpt('labelColor', '#222', isstr, 'a string')

    let obj = {

        crosshair: true,

        title: {
            useHTML: true,
            text: '',
            style: {
                fontFamily: titleFontFamily,
                fontSize: titleFontSize,
                color: titleColor,
            },
        },

        softMax,

        labels: {
            autoRotation: false,
            style: {
                fontFamily: labelFontFamily,
                fontSize: labelFontSize,
                color: labelColor,
            },
            formatter: getFmtDig(vDig),
        },

        lineColor: '#666',
        lineWidth: 1,

        //tickInterval: 0.2,
        gridLineColor: '#eeeeee',
        gridLineWidth: 1,

        //minorTickInterval: 0.1,
        minorGridLineColor: '#eeeeee',
        minorGridLineWidth: 1,

        tickPosition: 'inside',
        tickColor: '#222222',
        tickWidth: 1,
        tickLength: 5,

        minorTickPosition: 'inside',
        minorTickColor: '#222222',
        minorTickWidth: 1,
        minorTickLength: 5,

        //opposite: false,

    }

    return obj
}


export default getDefAxis
