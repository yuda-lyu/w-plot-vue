import get from 'lodash-es/get.js'
import isenum from 'wsemi/src/isenum.mjs'


/**
 * 由設定物件取得圖寬或圖高
 *
 * 只接受有效數字(isenum：有限數字，或去頭尾空白後為十進位寫法之數字字串)並轉為數字，
 * 未給或非有效數字者(如'0x10'、'50%'、NaN、Infinity、null、空字串)取400，與WPlot2d之預設寬高相同；
 * 明確給0者為0
 *
 * @param {Object} opt 輸入設定物件
 * @param {String} key 輸入鍵名字串，為'width'或'height'
 * @returns {Number} 回傳圖寬或圖高數字，單位px
 */
function getPicSize(opt, key) {
    let v = get(opt, key)
    return isenum(v) ? Number(v) : 400
}


export default getPicSize
