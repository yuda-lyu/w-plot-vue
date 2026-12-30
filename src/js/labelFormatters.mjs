import dig from 'wsemi/src/dig.mjs'


//軸標籤之格式函數, 皆為模組層之固定參考: 每次產生設定時若新建函數, 內容相同之設定會被判為已變更而重建整張圖


//fmtsDig, 依小數位數快取之格式函數, 位數已由vDig之讀取限為1至100之整數
let fmtsDig = {}


/**
 * 軸標籤之格式函數，顯示原值
 *
 * @param {Object} hc 輸入Highcharts傳入之標籤物件
 * @returns {*} 回傳標籤原值
 */
function fmtRaw(hc) {
    return hc.value
}


/**
 * 軸標籤之格式函數，顯示原值加百分號
 *
 * @param {Object} hc 輸入Highcharts傳入之標籤物件
 * @returns {String} 回傳標籤字串
 */
function fmtPercent(hc) {
    return `${hc.value}%`
}


/**
 * 取得固定小數位數之格式函數，相同位數恆為同一函數
 *
 * @param {Integer} n 輸入小數位數整數，須為0至100，為0時為顯示原值之函數
 * @returns {Function} 回傳格式函數
 */
function getFmtDig(n) {
    if (n === 0) {
        return fmtRaw
    }
    if (!fmtsDig[n]) {
        fmtsDig[n] = (hc) => dig(hc.value, n)
    }
    return fmtsDig[n]
}


export {
    fmtRaw,
    fmtPercent,
    getFmtDig
}
