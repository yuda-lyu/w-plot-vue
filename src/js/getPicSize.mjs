import getOptReader from 'wsemi/src/getOptReader.mjs'


/**
 * 由設定物件取得圖寬或圖高
 *
 * 只接受大於0之有效數字(isenum：有限數字，或去頭尾空白後為十進位寫法之數字字串)並轉為數字，
 * 未給、0、負數或非有效數字者(如'0x10'、'50%'、NaN、Infinity、null、空字串)取400，與WPlot2d之預設寬高相同；
 * opt須為一般物件，非一般物件者視同未給
 *
 * @param {Object} opt 輸入設定物件
 * @param {String} key 輸入鍵名字串，為'width'或'height'
 * @returns {Number} 回傳圖寬或圖高數字，單位px
 */
function getPicSize(opt, key) {
    return getOptReader('w-plot-vue getPicSize', opt).num(key, 400, { gt: 0 })
}


export default getPicSize
