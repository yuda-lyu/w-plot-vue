import isPlainObj from 'wsemi/src/isPlainObj.mjs'


/**
 * 取得設定物件，非一般物件者整個視同未給
 *
 * 一般物件為原型係Object.prototype或null之物件(wsemi isPlainObj)；類別實例、以Object.create繼承而來者、陣列、null等皆視同未給。
 * 於各入口判一次，其後只使用本函數之結果，使物件展開不會把類別實例變成一般物件而採用其值
 *
 * @param {*} opt 輸入設定物件
 * @returns {Object} 回傳物件，opt為一般物件時為原物件，否則為空物件
 */
function getPlainOpt(opt) {
    return isPlainObj(opt) ? opt : {}
}


export default getPlainOpt
