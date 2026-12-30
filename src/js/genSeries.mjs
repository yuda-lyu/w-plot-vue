import get from 'lodash-es/get.js'
import map from 'lodash-es/map.js'
import each from 'lodash-es/each.js'
import size from 'lodash-es/size.js'
import cloneDeep from 'lodash-es/cloneDeep.js'
import isobj from 'wsemi/src/isobj.mjs'
import isearr from 'wsemi/src/isearr.mjs'
import isestr from 'wsemi/src/isestr.mjs'
import isPlainObj from 'wsemi/src/isPlainObj.mjs'


//COLOR_KEYS, Highcharts之顏色物件(漸層、圖樣)所具之鍵
let COLOR_KEYS = ['linearGradient', 'radialGradient', 'pattern', 'patternIndex']


//hasOwn, 是否有自有鍵
let hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k)


//getOwn, 以使用端給予之鍵名取值, 只認自有鍵且鍵名整個當一個鍵: 不讀繼承成員(如constructor), 不把點號與括號解析為路徑; 取不到者為undefined
let getOwn = (o, k) => {
    if (o === null || typeof o !== 'object' || !hasOwn(o, k)) {
        return undefined
    }
    return o[k]
}


//getColor, 取得Highcharts之顏色: 非空字串原樣; 非空字串之陣列為由上而下等分之漸層(只一個元素者取該元素); 顏色物件取其複本, 不與使用端共用參考, 使就地改動者看得出改變; 其餘視同未給而為undefined
let getColor = (v) => {
    if (isearr(v) && size(v) === 1) {
        v = v[0]
    }
    if (isestr(v)) {
        return v
    }
    if (isearr(v) && v.every(isestr)) {
        let n = size(v)
        return {
            linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
            stops: map(v, (c, kc) => {
                return [kc / (n - 1), c]
            }),
        }
    }
    if (isPlainObj(v) && COLOR_KEYS.some((k) => hasOwn(v, k))) {
        return cloneDeep(v)
    }
    return undefined
}


/**
 * 由類別與各組數據產生Highcharts之series，供長條、圓餅、玫瑰圖共用
 *
 * 數據、資料點與顏色皆以類別名讀取，只認自有鍵且類別名整個當一個鍵；資料無該類別者其值為null，資料點物件缺value者視同無該類別，並於主控台提示一次
 *
 * @param {Array} keys 輸入類別名陣列
 * @param {Array} rds 輸入各組數據陣列，各元素為{name,color,data}，data之各鍵為類別名，值為數字或資料點物件{value,color}
 * @param {Object} [opt={}] 輸入設定物件，預設{}
 * @param {String|Array|Object} [opt.color=undefined] 輸入全部資料點共用之顏色，預設undefined
 * @param {Object} [opt.kpColor=undefined] 輸入顏色對照物件，鍵為類別名，或為組序加點號加類別名(如'0.USA')，或為組序而值為以類別名為鍵之物件，組序自0起，預設undefined
 * @returns {Array} 回傳series陣列，各元素為{name,data,color}，顏色依序取共用色、該組之color、類別對照、組序與類別對照、資料點之color
 */
function genSeries(keys, rds, opt = {}) {

    //color, kpColor
    let { color: colorAll, kpColor } = opt

    //lack, 是否有資料點物件缺value
    let lack = false

    //ds
    let ds = []
    each(rds, (rd, krd) => {

        //name
        let name = get(rd, 'name', '')

        //colorRd
        let colorRd = get(rd, 'color')

        //kpColorRd
        let kpColorRd = getOwn(kpColor, krd)

        //_data
        let _data = get(rd, 'data')

        //data
        let colorFirst = null
        let data = []
        each(keys, (k) => {

            //vo, 資料值或資料點物件
            let vo = getOwn(_data, k)
            if (isobj(vo) && !hasOwn(vo, 'value')) {
                lack = true
                vo = undefined
            }

            //v
            let v = isobj(vo) ? vo.value : vo
            if (v === undefined) {
                v = null
            }

            //color, 指定各資料點顏色
            let color = getColor(colorAll) ||
                getColor(colorRd) ||
                getColor(getOwn(kpColor, k)) ||
                getColor(getOwn(kpColor, `${krd}.${k}`)) ||
                getColor(getOwn(kpColorRd, k)) ||
                getColor(getOwn(vo, 'color'))

            if (colorFirst === null) {
                colorFirst = color
            }

            //push
            data.push({
                name: k,
                y: v,
                color,
            })

        })

        //push
        ds.push({
            name,
            data,
            color: colorFirst,
        })

    })

    //lack
    if (lack) {
        console.log('invalid data point: must have value, treated as no data')
    }

    return ds
}


export default genSeries
