import assert from 'node:assert/strict'
import each from 'lodash-es/each.js'
import loadVue, { Vue } from './tools/loadVue.mjs'
import getDefChart from '../src/js/getDefChart.mjs'
import setLegendLoc from '../src/js/setLegendLoc.mjs'
import getPicSize from '../src/js/getPicSize.mjs'
import genBarOpt from '../src/js/genBarOpt.mjs'
import genPieOpt from '../src/js/genPieOpt.mjs'
import genRoseOpt from '../src/js/genRoseOpt.mjs'


//規則帳本 R01: 數值鍵一律收有效數字(有限數字, 或去頭尾空白後為十進位寫法之數字字串)並轉為數字後使用, 給了而非有效數字者視同未給


//VALID, 有效數字: [說明, 輸入, 應得之數字]
let VALID = [
    ['number', 70, 70],
    ['number 0', 0, 0],
    ['negative', -5, -5],
    ['decimal', 2.5, 2.5],
    ['below one', 0.5, 0.5],
    ['string', '70', 70],
    ['string 0', '0', 0],
    ['string negative', '-5', -5],
    ['string decimal', '2.5', 2.5],
    ['string with spaces', ' 70 ', 70],
    ['string exponent', '7e1', 70],
]


//POSITIVE, NOT_POSITIVE, 有效數字中大於 0 者與其餘者(圖寬高只收前者)
let POSITIVE = VALID.filter((v) => v[2] > 0)
let NOT_POSITIVE = VALID.filter((v) => v[2] <= 0)


//INVALID, 給了而非有效數字: [說明, 輸入]
let INVALID = [
    ['hex string', '0x10'],
    ['binary string', '0b11'],
    ['octal string', '0o7'],
    ['overflow string', '1e400'],
    ['Infinity string', 'Infinity'],
    ['Infinity', Infinity],
    ['-Infinity', -Infinity],
    ['NaN', NaN],
    ['text', 'abc'],
    ['empty string', ''],
    ['blank string', '  '],
    ['with unit', '70px'],
    ['percent', '50%'],
    ['true', true],
    ['false', false],
    ['array', [70]],
    ['object', {}],
    ['boxed number', new Number(70)], // eslint-disable-line no-new-wrappers
    ['boxed string', new String('70')], // eslint-disable-line no-new-wrappers
    ['date', new Date(70)],
]


//ABSENT, 未給: [說明, 輸入]
let ABSENT = [
    ['null', null],
    ['undefined', undefined],
]


//GENS, 三種圖型之設定產生函數
let GENS = { genBarOpt, genPieOpt, genRoseOpt }


//KDEFSIDES, 各圖型未給四邊界鍵時之邊界: 長條圖為 space 5 加上偏移量 60、0、10、60; 圓餅圖為 space 5, 玫瑰圖固定為 40, 兩者皆不計偏移量
let KDEFSIDES = {
    genBarOpt: { marginLeft: 65, marginRight: 5, marginTop: 15, marginBottom: 65 },
    genPieOpt: { marginLeft: 5, marginRight: 5, marginTop: 5, marginBottom: 5 },
    genRoseOpt: { marginLeft: 40, marginRight: 40, marginTop: 40, marginBottom: 40 },
}


//KEYS, RDS, 圖之數據
let KEYS = ['USA', 'China', 'Brazil']
let RDS = [{ name: 'Corn', data: { USA: 406.292, China: 260, Brazil: 107 } }]


//genOpt, 元件之 opt
function genOpt(o = {}) {
    return { width: 500, height: 300, keys: KEYS, rds: RDS, ...o }
}


//toText, 比對整個設定物件用: 函數與 undefined 以標記呈現, 非有限數不被 JSON 併為 null
function toText(o) {
    return JSON.stringify(o, (k, v) => {
        if (typeof v === 'function') return '[function]'
        if (v === undefined) return '[undefined]'
        if (typeof v === 'number' && !Number.isFinite(v)) return `[${v}]`
        return v
    }, 1)
}


describe('unit-numeric:數值鍵收有效數字(R01)', function() {

    describe('getDefChart', function() {

        //KDEF, 十個數值鍵: [預設值, 由設定值推得之輸出鍵與輸出值]
        let KDEF = {
            marginLeftShift: [60, (v) => ({ marginLeft: 5 + v })],
            marginRightShift: [0, (v) => ({ marginRight: 5 + v })],
            marginTopShift: [10, (v) => ({ marginTop: 5 + v })],
            marginBottomShift: [60, (v) => ({ marginBottom: 5 + v })],
            space: [5, (v) => ({ marginLeft: v + 60, marginRight: v, marginTop: v + 10, marginBottom: v + 60 })],
            spacingLeft: [0, (v) => ({ spacingLeft: v })],
            spacingRight: [0, (v) => ({ spacingRight: v })],
            spacingTop: [0, (v) => ({ spacingTop: v })],
            spacingBottom: [0, (v) => ({ spacingBottom: v })],
            plotBorderWidth: [1, (v) => ({ plotBorderWidth: v })],
        }

        //DEF, 皆未給時之輸出
        let DEF = {
            animation: false,
            plotBorderColor: '#666',
            plotBorderWidth: 1,
            marginLeft: 65,
            marginRight: 5,
            marginTop: 15,
            marginBottom: 65,
            spacingLeft: 0,
            spacingRight: 0,
            spacingTop: 0,
            spacingBottom: 0,
        }

        it('NB1 有效數字(含數字字串)以其數值計算, 四邊界為相加而非字串相接', function() {
            assert.deepEqual(getDefChart(), DEF)
            assert.deepEqual(getDefChart(null), DEF)
            each(KDEF, ([def, fun], key) => {
                each(VALID, ([name, v, n]) => {
                    assert.deepEqual(getDefChart({ [key]: v }), { ...DEF, ...fun(n) }, `${key} ${name}`)
                })
            })
            //同時給
            assert.deepEqual(getDefChart({ marginLeftShift: '70', space: '5', marginTopShift: 20, marginBottomShift: ' 30 ' }), { ...DEF, marginLeft: 75, marginTop: 25, marginBottom: 35 })
        })

        it('NB2 未給與非有效數字取預設', function() {
            each(KDEF, (d, key) => {
                each([...INVALID, ...ABSENT], ([name, v]) => {
                    assert.deepEqual(getDefChart({ [key]: v }), DEF, `${key} ${name}`)
                })
            })
        })

    })

    describe('genBarOpt、genPieOpt、genRoseOpt', function() {

        //gen, 只給 optPlot 產生設定物件
        let gen = (fun, o) => fun(500, 300, KEYS, RDS, o)

        it('NB3 四邊界鍵(三函數共 12 站)收有效數字並轉為數字', function() {
            each(GENS, (fun, nameFun) => {
                each(KDEFSIDES[nameFun], (def, key) => {
                    each(VALID, ([name, v, n]) => {
                        let chart = gen(fun, { [key]: v }).chart
                        each(KDEFSIDES[nameFun], (d, k) => {
                            assert.equal(chart[k], k === key ? n : d, `${nameFun} ${key} ${name} => ${k}`)
                        })
                    })
                })
            })
        })

        it('NB4 四邊界鍵未給與非有效數字時沿用該圖型之預設邊界', function() {
            //有給偏移量與 space 者之邊界: 長條圖兩者皆計, 圓餅圖只計 space, 玫瑰圖皆不計
            let kpShift = { genBarOpt: 10, genPieOpt: 3, genRoseOpt: 40 }
            each(GENS, (fun, nameFun) => {
                each(KDEFSIDES[nameFun], (def, key) => {
                    each([...INVALID, ...ABSENT], ([name, v]) => {
                        let chart = gen(fun, { [key]: v }).chart
                        each(KDEFSIDES[nameFun], (d, k) => {
                            assert.equal(chart[k], d, `${nameFun} ${key} ${name} => ${k}`)
                        })
                        let chartShift = gen(fun, { [key]: v, [`${key}Shift`]: '7', space: '3' }).chart
                        assert.equal(chartShift[key], kpShift[nameFun], `${nameFun} ${key} ${name} with shift and space`)
                    })
                })
            })
        })

        it('NB5 全部數值鍵給數字字串與給數字之設定物件完全相同', function() {
            let ns = { marginLeftShift: 70, marginRightShift: 3, marginTopShift: 20, marginBottomShift: 30, space: 8, spacingLeft: 1, spacingRight: 2, spacingTop: 3, spacingBottom: 4, plotBorderWidth: 2 }
            let ms = { marginLeft: 71, marginRight: 21, marginTop: 31, marginBottom: 41 }
            let cv = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, String(v)]))
            each(GENS, (fun, nameFun) => {
                each(['topleft', 'topright', 'bottomleft', 'bottomright'], (legendPosition) => {
                    each([ns, ms, { ...ns, ...ms }], (o, i) => {
                        assert.equal(toText(gen(fun, { ...cv(o), legendPosition })), toText(gen(fun, { ...o, legendPosition })), `${nameFun} ${legendPosition} ${i}`)
                    })
                })
            })
        })

        it('NB6 百分比堆疊之左邊界另加 11 為數值相加', function() {
            let cases = [
                [{}, 76],
                [{ marginLeftShift: '70' }, 86],
                [{ space: '5' }, 76],
                [{ marginLeft: '80' }, 91],
                [{ marginLeft: 80 }, 91],
                [{ marginLeft: Infinity }, 76],
                [{ marginLeft: NaN }, 76],
                [{ marginLeftShift: 'abc' }, 76],
            ]
            each(cases, ([o, n]) => {
                assert.equal(gen(genBarOpt, { barDisplay: 'stackPercent', ...o }).chart.marginLeft, n, toText(o))
            })
            //橫向者不加
            assert.equal(gen(genBarOpt, { barDisplay: 'stackPercent', direction: 'horizontal', marginLeft: '80' }).chart.marginLeft, 80)
        })

        it('NB7 圖例位置依轉換後之邊界與留白計算', function() {
            let loc = (fun, o) => {
                let { x, y } = gen(fun, o).legend
                return [x, y]
            }
            //長條圖: 邊界減留白再加 5
            assert.deepEqual(loc(genBarOpt, { legendPosition: 'topleft', marginLeftShift: '70' }), [80, 20])
            assert.deepEqual(loc(genBarOpt, { legendPosition: 'topleft', marginLeft: '70', marginTop: '30', spacingLeft: '4', spacingTop: '6' }), [71, 29])
            assert.deepEqual(loc(genBarOpt, { legendPosition: 'bottomright', marginRight: '20', marginBottom: '30' }), [-25, -35])
            assert.deepEqual(loc(genBarOpt, { legendPosition: 'topleft', marginLeft: Infinity }), [70, 20])
            assert.deepEqual(loc(genBarOpt, { legendPosition: 'topleft', marginLeft: '0x10' }), [70, 20])
            //圓餅圖與玫瑰圖: 圖例不計邊界, 只計留白
            each([genPieOpt, genRoseOpt], (fun) => {
                assert.deepEqual(loc(fun, { legendPosition: 'topleft', marginLeft: '70', spacingLeft: '4' }), [1, 5])
                assert.deepEqual(loc(fun, { legendPosition: 'topleft', spacingLeft: Infinity }), [5, 5])
            })
        })

    })

    describe('setLegendLoc', function() {

        //run, 以 chart 計算指定位置之圖例 x 與 y
        let run = (chart, legendPosition) => {
            let { x, y } = setLegendLoc({ chart }, { legendPosition }).legend
            return { x, y }
        }

        it('NB8 邊界與留白收有效數字, 未給與非有效數字以 0 計', function() {
            //[鍵, 短橫寫法, 圖例位置, 受影響之軸, 由數值推得之位置]
            let cases = [
                ['marginLeft', 'margin-left', 'topleft', 'x', (n) => n + 5],
                ['marginRight', 'margin-right', 'topright', 'x', (n) => -n - 5],
                ['marginTop', 'margin-top', 'topleft', 'y', (n) => n + 5],
                ['marginBottom', 'margin-bottom', 'bottomleft', 'y', (n) => -n - 5],
                ['spacingLeft', 'spacing-left', 'bottomleft', 'x', (n) => -n + 5],
                ['spacingRight', 'spacing-right', 'bottomright', 'x', (n) => n - 5],
                ['spacingTop', 'spacing-top', 'topright', 'y', (n) => -n + 5],
                ['spacingBottom', 'spacing-bottom', 'bottomright', 'y', (n) => n - 5],
            ]
            each(cases, ([key, keyDash, pos, axis, fun]) => {
                each([key, keyDash], (k) => {
                    each(VALID, ([name, v, n]) => {
                        assert.equal(run({ [k]: v }, pos)[axis], fun(n), `${k} ${name}`)
                    })
                    each([...INVALID, ...ABSENT], ([name, v]) => {
                        assert.equal(run({ [k]: v }, pos)[axis], fun(0), `${k} ${name}`)
                    })
                })
                //駝峰寫法優先; 其無效時取短橫寫法
                assert.equal(run({ [key]: '7', [keyDash]: '9' }, pos)[axis], fun(7), `${key} first`)
                assert.equal(run({ [key]: 'abc', [keyDash]: '9' }, pos)[axis], fun(9), `${key} invalid`)
            })
            //無 chart
            assert.deepEqual(setLegendLoc({}, { legendPosition: 'topleft' }).legend, { align: 'left', verticalAlign: 'top', x: 5, y: 5 })
        })

    })

    describe('圖寬高', function() {

        let C = {}

        //mk, 以真 Vue 建立元件實例(不掛載)並取其 vnode, 讀算出之樣式與傳給子元件之屬性
        let mk = (name, propsData) => {
            let vm = new (Vue.extend(C[name]))({ propsData })
            return { vm, vn: vm._render() }
        }

        //findAll, 走訪 vnode
        let findAll = (vn, fun, out = []) => {
            if (!vn) {
                return out
            }
            if (fun(vn)) {
                out.push(vn)
            }
            each(vn.children, (c) => findAll(c, fun, out))
            return out
        }

        //getPlot, 取元件傳給 WPlot2d 之設定物件
        let getPlot = (vn) => {
            let vs = findAll(vn, (v) => v.componentOptions && v.componentOptions.tag === 'WPlot2d')
            assert.equal(vs.length, 1)
            return vs[0].componentOptions.propsData.options
        }

        //getWraps, 取上下兩個插槽外框之樣式
        let getWraps = (vn) => findAll(vn, (v) => v.data && typeof v.data.style === 'string' && v.data.style.includes('max-width:')).map((v) => v.data.style)

        before(async function() {
            for (let name of ['WPlot2d', 'WBar', 'WPie', 'WRose', 'WSetMulti', 'WSetOne']) {
                C[name] = await loadVue(name)
            }
        })

        it('NB9 getPicSize: 大於 0 之有效數字轉為數字, 未給、0、負數與非有效數字為 400', function() {
            each(['width', 'height'], (key) => {
                each(POSITIVE, ([name, v, n]) => {
                    assert.equal(getPicSize({ [key]: v }, key), n, `${key} ${name}`)
                })
                each([...INVALID, ...NOT_POSITIVE, ...ABSENT], ([name, v]) => {
                    assert.equal(getPicSize({ [key]: v }, key), 400, `${key} ${name}`)
                })
                each([{}, undefined, null], (opt) => {
                    assert.equal(getPicSize(opt, key), 400, `${key} absent`)
                })
            })
        })

        it('NB10 WBar、WPie、WRose 之外框與傳給 WPlot2d 之圖寬高皆為同一數字', function() {
            each(['WBar', 'WPie', 'WRose'], (nameCmp) => {
                let chk = (o, w, h, msg) => chkProps({ opt: genOpt(o) }, w, h, msg)
                let chkProps = (propsData, w, h, msg) => {
                    let { vm, vn } = mk(nameCmp, propsData)
                    let chart = getPlot(vn).chart
                    assert.deepEqual([vm.picWidth, vm.picHeight], [w, h], msg)
                    assert.deepEqual([chart.width, chart.height], [w, h], msg)
                    assert.deepEqual(getWraps(vn), Array(2).fill(`width:${w}px; max-width:${w}px;`), msg)
                }
                each(POSITIVE, ([name, v, n]) => {
                    chk({ width: v }, n, 300, `${nameCmp} width ${name}`)
                    chk({ height: v }, 500, n, `${nameCmp} height ${name}`)
                })
                each([...INVALID, ...NOT_POSITIVE, ...ABSENT], ([name, v]) => {
                    chk({ width: v }, 400, 300, `${nameCmp} width ${name}`)
                    chk({ height: v }, 500, 400, `${nameCmp} height ${name}`)
                })
                //未給寬高之鍵; 未給 opt
                chkProps({ opt: { keys: KEYS, rds: RDS } }, 400, 400, `${nameCmp} no width and height`)
                chkProps({}, 400, 400, `${nameCmp} no opt`)
            })
        })

        it('NB11 WSetMulti 之圖寬高規則相同, 且 opt 之值經所選圖型之元件後亦同; WSetOne 將 opt 原樣傳給 WSetMulti', function() {
            let chk = (opt, n, msg) => {
                let vsOne = findAll(mk('WSetOne', { opt }).vn, (v) => v.componentOptions && v.componentOptions.tag === 'WSetMulti')
                assert.equal(vsOne.length, 1)
                assert.equal(vsOne[0].componentOptions.propsData.mode, 'one')
                assert.equal(vsOne[0].componentOptions.propsData.opt, opt, msg)
                each(['one', 'multi'], (mode) => {
                    let { vm } = mk('WSetMulti', { opt, mode })
                    assert.deepEqual([vm.picWidth, vm.picHeight], [n, n], `${msg} ${mode}`)
                    let { vm: vmBar } = mk('WBar', { opt: vm.optTar })
                    assert.deepEqual([vmBar.picWidth, vmBar.picHeight], [n, n], `${msg} ${mode} to WBar`)
                })
            }
            each([...POSITIVE, ...[...INVALID, ...NOT_POSITIVE, ...ABSENT].map(([name, v]) => [name, v, 400])], ([name, v, n]) => {
                chk(genOpt({ width: v, height: v }), n, name)
            })
            chk({ keys: KEYS, rds: RDS }, 400, 'no width and height')
        })

        it('NB12 橫向長條圖之內嵌標籤位置以數字計算', function() {
            let getYs = (o) => {
                let { vm } = mk('WBar', { opt: genOpt({ direction: 'horizontal', barUseInnerLabelsForHorizontal: true, ...o }) })
                return [vm.locLeft, vm.hTickLabels.map((v) => v.y)]
            }
            let r = getYs({ height: 300, marginTopShift: 10, marginBottomShift: 60 })
            //內高 300-15-65=220, 每類 220/3.25, 首個標籤於 15+0.25 類
            assert.equal(r[0], 40)
            each(r[1], (y, i) => {
                assert.ok(Math.abs(y - (15 + 220 / 3.25 * (i + 0.25))) < 1e-9, `y[${i}]=${y}`)
            })
            assert.deepEqual(getYs({ height: '300', marginTopShift: '10', marginBottomShift: '60' }), r)
            assert.deepEqual(getYs({ height: ' 300 ', marginTop: '15', marginBottom: '65' }), r)
        })

        it('NB13 WPlot2d 之寬高依序取 options.chart、組件屬性、400', function() {
            each([['width', 'widthInp'], ['height', 'heightInp']], ([key, keyInp]) => {
                let get = (propsData) => mk('WPlot2d', propsData).vm[keyInp]
                each(POSITIVE, ([name, v, n]) => {
                    assert.equal(get({ options: { chart: { [key]: v } }, [key]: 350 }), n, `chart.${key} ${name}`)
                })
                each([...INVALID, ...NOT_POSITIVE, ...ABSENT], ([name, v]) => {
                    assert.equal(get({ options: { chart: { [key]: v } }, [key]: 350 }), 350, `chart.${key} ${name}, prop`)
                    assert.equal(get({ options: { chart: { [key]: v } } }), 400, `chart.${key} ${name}, default`)
                })
                //組件屬性本身大於 0, 含小於 1 者
                each([320, 1, 0.5], (v) => {
                    assert.equal(get({ options: { chart: {} }, [key]: v }), v, `prop ${key} ${v}`)
                })
                //組件屬性本身非有限數、0 或負數
                each([NaN, Infinity, -Infinity, 0, -5], (v) => {
                    assert.equal(get({ options: { chart: {} }, [key]: v }), 400, `prop ${key} ${v}`)
                    assert.equal(get({ options: { chart: { [key]: '320' } }, [key]: v }), 320, `prop ${key} ${v}, chart`)
                })
                assert.equal(get({ options: {} }), 400)
            })
            //外框樣式
            let { vn } = mk('WPlot2d', { options: { chart: { width: '0x10', height: '1e400' } }, width: 350, height: 250 })
            assert.ok(vn.data.style.includes('width:350px; min-width:350px; height:250px;'), vn.data.style)
        })

        //getHc, 取 WPlot2d 傳給 Highcharts 之設定物件
        let getHc = (options, more = {}) => {
            let { vm, vn } = mk('WPlot2d', { options, ...more })
            let vs = findAll(vn, (v) => v.componentOptions && v.componentOptions.tag === 'WHighchartsVue')
            assert.equal(vs.length, 1)
            return { vm, r: vs[0].data.attrs.options }
        }

        it('NB14 WPlot2d 之 chart 寬高皆可用者原樣傳給 Highcharts; 未給或無效者補上外框之寬高, 不改動使用端給予之物件', function() {
            let formatter = () => 'x'
            each([['width', 350], ['height', 250]], ([key, n]) => {
                let other = key === 'width' ? { height: 300 } : { width: 500 }
                each([...INVALID, ...NOT_POSITIVE, ...ABSENT], ([name, v]) => {
                    if (key === 'height' && name === 'percent') {
                        return true //跳出換下一個, 見 NB15
                    }
                    let options = { chart: { type: 'bar', ...other, [key]: v }, yAxis: { labels: { formatter } } }
                    let { vm, r } = getHc(options, { width: 350, height: 250 })
                    assert.deepEqual(r, { chart: { type: 'bar', ...other, [key]: n }, yAxis: { labels: { formatter } } }, `${key} ${name}`)
                    assert.ok(Object.is(options.chart[key], v), `不得改動使用端給予之物件 ${key} ${name}`)
                    assert.equal(vm[`${key}Inp`], n, `${key} ${name}`)
                })
                each(POSITIVE, ([name, v, n]) => {
                    let options = { chart: { ...other, [key]: v } }
                    let { vm, r } = getHc(options, { width: 350, height: 250 })
                    assert.ok(r === options, `應為同一物件 ${key} ${name}`)
                    assert.equal(vm[`${key}Inp`], n, `${key} ${name}`)
                })
            })
            //未給 chart, 或 chart 非一般物件
            each([{}, { chart: {} }, { chart: null }, { chart: [] }, { chart: 'abc' }], (options, i) => {
                assert.deepEqual(getHc({ ...options, series: [{ data: [1] }] }, { width: 350, height: 250 }).r, { chart: { width: 350, height: 250 }, series: [{ data: [1] }] }, `${i}`)
            })
            assert.deepEqual(getHc({ chart: { type: 'pie' } }).r, { chart: { type: 'pie', width: 400, height: 400 } })
        })

        it('NB15 WPlot2d 之 chart.height 為大於 0 之百分比者原樣傳給 Highcharts; 百分比不適用於 width', function() {
            each(['50%', '62.5%', '100%', '5e1%'], (v) => {
                let options = { chart: { width: 500, height: v } }
                assert.ok(getHc(options).r === options, `應為同一物件 ${v}`)
                assert.deepEqual(getHc({ chart: { height: v } }, { width: 350, height: 250 }).r, { chart: { width: 350, height: v } }, v)
            })
            each(['0%', '-50%', '%', 'abc%', '50%%', '50% ', '0x10%', 'Infinity%'], (v) => {
                assert.deepEqual(getHc({ chart: { width: 500, height: v } }, { height: 250 }).r, { chart: { width: 500, height: 250 } }, v)
            })
            assert.deepEqual(getHc({ chart: { width: '50%', height: '50%' } }, { width: 350 }).r, { chart: { width: 350, height: '50%' } })
        })

        it('NB16 opt 與 options.chart 須為一般物件, 類別實例與繼承之數值鍵視同未給', function() {
            class Opt {
                constructor(o) {
                    Object.assign(this, o)
                }
            }
            let ms = { marginLeft: 71, marginRight: 21, marginTop: 31, marginBottom: 41 }
            let get4 = (chart) => ({ marginLeft: chart.marginLeft, marginRight: chart.marginRight, marginTop: chart.marginTop, marginBottom: chart.marginBottom })
            each(GENS, (fun, nameFun) => {
                let run = (o) => get4(fun(500, 300, KEYS, RDS, o).chart)
                each([new Opt(ms), Object.create(ms)], (o, i) => {
                    assert.deepEqual(run(o), KDEFSIDES[nameFun], `${nameFun} ${i}`)
                })
                each([{ ...ms }, Object.freeze({ ...ms }), Object.assign(Object.create(null), ms)], (o, i) => {
                    assert.deepEqual(run(o), ms, `${nameFun} plain ${i}`)
                })
            })
            let size = { width: 500, height: 200 }
            each([[new Opt(size), 400, 400], [Object.create(size), 400, 400], [{ ...size }, 500, 200], [Object.assign(Object.create(null), size), 500, 200]], ([chart, w, h], i) => {
                let { vm, r } = getHc({ chart })
                assert.deepEqual([vm.widthInp, vm.heightInp], [w, h], `chart ${i}`)
                assert.deepEqual([r.chart.width, r.chart.height], [w, h], `chart ${i}`)
            })
            //chart 非一般物件者整個視同未給, 其餘鍵亦不傳給 Highcharts
            assert.deepEqual(getHc({ chart: new Opt({ type: 'pie', ...size }) }).r, { chart: { width: 400, height: 400 } })
        })

    })

})
