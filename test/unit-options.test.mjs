import assert from 'node:assert/strict'
import each from 'lodash-es/each.js'
import get from 'lodash-es/get.js'
import isEqual from 'lodash-es/isEqual.js'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import genBarOpt from '../src/js/genBarOpt.mjs'
import genPieOpt from '../src/js/genPieOpt.mjs'
import genRoseOpt from '../src/js/genRoseOpt.mjs'
import getDefOpt from '../src/js/getDefOpt.mjs'
import getDefChart from '../src/js/getDefChart.mjs'
import getDefAxis from '../src/js/getDefAxis.mjs'
import getDefLegend from '../src/js/getDefLegend.mjs'
import getPicSize from '../src/js/getPicSize.mjs'
import setLegendLoc from '../src/js/setLegendLoc.mjs'


//規則帳本 R01(數值鍵之範圍)、R02(opt 於入口判一次)、R03(布林、列舉、字串鍵)、R04(資料與顏色只認自有鍵)、R05(軸標籤之格式)


//GENS, 三種圖型之設定產生函數
let GENS = { genBarOpt, genPieOpt, genRoseOpt }


//KPCOLOR, 各圖型之顏色對照鍵
let KPCOLOR = { genBarOpt: 'barKpColor', genPieOpt: 'pieKpColor', genRoseOpt: 'roseKpColor' }


//KEYS, RDS, 圖之數據
let KEYS = ['USA', 'China', 'Brazil']
let RDS = [
    { name: 'Corn', data: { USA: 406.292, China: 260, Brazil: 107 } },
    { name: 'Wheat', data: { USA: 51.086, China: 136, Brazil: 5.5 } },
]


//NOT_BOL, NOT_STR, NOT_ENUM, 給了而非該種類之值
let NOT_BOL = ['false', 'true', '', 0, 1, NaN, [], {}, new Boolean(false)] // eslint-disable-line no-new-wrappers
let NOT_STR = [0, 12, true, false, NaN, [], ['red'], {}, new String('red')] // eslint-disable-line no-new-wrappers
let NOT_ENUM = ['', 'VERTICAL', 'other', 'toString', 0, 1, true, [], {}]


//run, 以同一份數據產生設定
let run = (fun, o, keys = KEYS, rds = RDS) => fun(500, 300, keys, rds, o)


//silent, 執行期間收下主控台訊息, 回傳[結果, 訊息]
function silent(f) {
    let msgs = []
    let bk = {}
    each(['log', 'warn', 'error'], (k) => {
        bk[k] = console[k]
        console[k] = (...args) => {
            msgs.push(args)
        }
    })
    try {
        return [f(), msgs]
    }
    finally {
        Object.assign(console, bk)
    }
}


//hints, 以 debug 為 true 之設定執行, 回傳提示之文字; 同一鍵每行程只提示一次, 故先清除紀錄
function hints(fun, o) {
    getOptReader.resetWarned()
    let msgs = silent(() => fun({ debug: true, ...o }))[1]
    getOptReader.resetWarned()
    return msgs.map((args) => args.map(String).join(' '))
}


describe('unit-options:設定鍵之讀取與資料之對應', function() {

    describe('布林鍵(R03)', function() {

        //[函數, 鍵, 預設, 輸出位置, 函數名]
        let cases = [
            [(o) => run(genBarOpt, o), 'barShowLabels', true, 'plotOptions.series.dataLabels.enabled', 'genBarOpt'],
            [(o) => run(genBarOpt, o), 'showLegend', false, 'legend.enabled', 'genBarOpt'],
            [(o) => run(genPieOpt, o), 'pieShowLabels', true, 'plotOptions.series.dataLabels.enabled', 'genPieOpt'],
            [(o) => run(genPieOpt, o), 'showLegend', true, 'legend.enabled', 'genPieOpt'],
            [(o) => run(genPieOpt, o), 'showLegend', true, 'plotOptions.series.showInLegend', 'genPieOpt'],
            [(o) => run(genRoseOpt, o), 'roseShowLabels', false, 'plotOptions.series.dataLabels.enabled', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'showLegend', false, 'legend.enabled', 'genRoseOpt'],
            [getDefOpt, 'useTooltip', true, 'tooltip.enabled', 'getDefOpt'],
            [getDefOpt, 'useLegend', true, 'legend.enabled', 'getDefOpt'],
        ]

        it('OB1 給布林者用其值, 未給、null 與非布林者用預設', function() {
            each(cases, ([fun, key, def, path], i) => {
                each([true, false], (v) => {
                    assert.equal(get(fun({ [key]: v }), path), v, `${i} ${key} ${v}`)
                })
                each([undefined, null, ...NOT_BOL], (v, k) => {
                    assert.equal(get(fun({ [key]: v }), path), def, `${i} ${key} invalid ${k}`)
                })
                assert.equal(get(fun({}), path), def, `${i} ${key} absent`)
            })
        })

        it('OB2 barUseInnerLabelsForHorizontal 只於 true 且橫向時隱藏軸標籤並固定左邊界 40', function() {
            let r = run(genBarOpt, { direction: 'horizontal', barUseInnerLabelsForHorizontal: true, marginLeft: 90 })
            assert.equal(r.chart.marginLeft, 40)
            assert.equal(r.xAxis.labels.enabled, false)
            assert.equal(r.xAxis.min, -0.25)
            each([undefined, null, false, ...NOT_BOL], (v, k) => {
                let t = run(genBarOpt, { direction: 'horizontal', barUseInnerLabelsForHorizontal: v, marginLeft: 90 })
                assert.equal(t.chart.marginLeft, 90, `invalid ${k}`)
                assert.equal(t.xAxis.labels.enabled, undefined, `invalid ${k}`)
            })
            assert.equal(run(genBarOpt, { barUseInnerLabelsForHorizontal: true, marginLeft: 90 }).chart.marginLeft, 90)
        })

        it('OB3 legendIgnoreMargin、legendIgnoreSpacing 只於 true 時不計', function() {
            let loc = (o) => {
                let { x, y } = setLegendLoc({ chart: { marginLeft: 30, marginTop: 40, spacingLeft: 3, spacingTop: 4 } }, { legendPosition: 'topleft', ...o }).legend
                return [x, y]
            }
            assert.deepEqual(loc({}), [32, 41])
            assert.deepEqual(loc({ legendIgnoreMargin: true }), [2, 1])
            assert.deepEqual(loc({ legendIgnoreSpacing: true }), [35, 45])
            assert.deepEqual(loc({ legendIgnoreMargin: true, legendIgnoreSpacing: true }), [5, 5])
            each(['legendIgnoreMargin', 'legendIgnoreSpacing'], (key) => {
                each([null, false, ...NOT_BOL], (v, k) => {
                    assert.deepEqual(loc({ [key]: v }), [32, 41], `${key} ${k}`)
                })
            })
        })

        it('OB4 debug 為 true 時, 非布林者提示一則: 函數名、鍵名、須為布林; 未給 debug 者不提示', function() {
            let more = [
                [(o) => run(genBarOpt, o), 'barUseInnerLabelsForHorizontal', 'genBarOpt'],
                [(o) => setLegendLoc({}, o), 'legendIgnoreMargin', 'setLegendLoc'],
                [(o) => setLegendLoc({}, o), 'legendIgnoreSpacing', 'setLegendLoc'],
            ]
            each([...cases.map((v) => [v[0], v[1], v[4]]), ...more], ([fun, key, tag]) => {
                assert.deepEqual(hints(fun, { [key]: 'false' }), [`[w-plot-vue ${tag}] invalid opt.${key}: must be a boolean, using the default`])
                assert.deepEqual(hints(fun, { [key]: 'false', debug: undefined }), [], `${tag} ${key}`)
                assert.deepEqual(hints(fun, { [key]: true }), [], `${tag} ${key}`)
            })
        })

    })

    describe('列舉鍵(R03)', function() {

        it('OE1 direction、barDisplay、legendPosition 不在清單內者用預設', function() {
            let type = (v) => run(genBarOpt, { direction: v }).chart.type
            assert.deepEqual([type('vertical'), type('horizontal'), type(undefined), type(null)], ['column', 'bar', 'column', 'column'])
            let st = (v) => run(genBarOpt, { barDisplay: v }).plotOptions.series.stacking
            assert.deepEqual([st('separate'), st('stackNormal'), st('stackPercent'), st(undefined), st(null)], [undefined, 'normal', 'percent', undefined, undefined])
            let loc = (v) => {
                let { align, verticalAlign } = run(genBarOpt, { legendPosition: v }).legend
                return `${verticalAlign}${align}`
            }
            each(['topleft', 'topright', 'bottomleft', 'bottomright'], (v) => {
                assert.equal(loc(v), v)
            })
            assert.equal(loc(null), 'topright')
            each(NOT_ENUM, (v, k) => {
                assert.equal(type(v), 'column', `direction ${k}`)
                assert.equal(st(v), undefined, `barDisplay ${k}`)
                assert.equal(loc(v), 'topright', `legendPosition ${k}`)
            })
        })

        it('OE2 debug 為 true 時, 不在清單內者提示一則: 函數名、鍵名、可用之值與採用之預設', function() {
            each([
                [(o) => run(genBarOpt, o), 'genBarOpt', 'direction', ['vertical', 'horizontal'], 'vertical'],
                [(o) => run(genBarOpt, o), 'genBarOpt', 'barDisplay', ['separate', 'stackNormal', 'stackPercent'], 'separate'],
                [(o) => setLegendLoc({}, o), 'setLegendLoc', 'legendPosition', ['topleft', 'topright', 'bottomleft', 'bottomright'], 'topright'],
            ], ([fun, tag, key, vs, def]) => {
                let msg = `[w-plot-vue ${tag}] invalid opt.${key}: must be one of ${vs.map((v) => `'${v}'`).join(', ')}, using default '${def}'`
                assert.deepEqual(hints(fun, { [key]: 'other' }), [msg])
                assert.deepEqual(hints(fun, { [key]: vs[1] }), [], key)
            })
        })

    })

    describe('字串鍵(R03)', function() {

        //[函數, 鍵, 預設, 輸出位置, 函數名]
        let cases = [
            [getDefAxis, 'titleFontFamily', '微軟正黑體', 'title.style.fontFamily', 'getDefAxis'],
            [getDefAxis, 'titleFontSize', '12pt', 'title.style.fontSize', 'getDefAxis'],
            [getDefAxis, 'titleColor', '#000', 'title.style.color', 'getDefAxis'],
            [getDefAxis, 'labelFontFamily', '微軟正黑體', 'labels.style.fontFamily', 'getDefAxis'],
            [getDefAxis, 'labelFontSize', '9pt', 'labels.style.fontSize', 'getDefAxis'],
            [getDefAxis, 'labelColor', '#222', 'labels.style.color', 'getDefAxis'],
            [getDefLegend, 'legendFontFamily', '微軟正黑體', 'itemStyle.fontFamily', 'getDefLegend'],
            [getDefLegend, 'legendFontSize', '9pt', 'itemStyle.fontSize', 'getDefLegend'],
            [getDefLegend, 'legendColor', '#222', 'itemStyle.color', 'getDefLegend'],
            [getDefLegend, 'legendBackgroundColor', 'rgba(255,255,255,0.75)', 'backgroundColor', 'getDefLegend'],
            [getDefLegend, 'legendBorderColor', '#aaa', 'borderColor', 'getDefLegend'],
            [getDefChart, 'plotBorderColor', '#666', 'plotBorderColor', 'getDefChart'],
            [(o) => run(genBarOpt, o), 'xTitle', '', 'xAxis.title.text', 'genBarOpt'],
            [(o) => run(genBarOpt, o), 'yTitle', '', 'yAxis.title.text', 'genBarOpt'],
            [(o) => run(genRoseOpt, o), 'yTitle', '', 'yAxis.title.text', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'xLabelFontSize', '10pt', 'xAxis.labels.style.fontSize', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'yTitleFontSize', '10pt', 'yAxis.title.style.fontSize', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'yTitleColor', '#444', 'yAxis.title.style.color', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'yLabelFontSize', '8pt', 'yAxis.labels.style.fontSize', 'genRoseOpt'],
            [(o) => run(genRoseOpt, o), 'yLabelColor', '#888', 'yAxis.labels.style.color', 'genRoseOpt'],
        ]

        it('OS1 給字串者用其值(含空字串), 未給、null 與非字串者用預設', function() {
            each(cases, ([fun, key, def, path], i) => {
                each(['abc', ''], (v) => {
                    assert.equal(get(fun({ [key]: v }), path), v, `${i} ${key} '${v}'`)
                })
                each([undefined, null, ...NOT_STR], (v, k) => {
                    assert.equal(get(fun({ [key]: v }), path), def, `${i} ${key} invalid ${k}`)
                })
                assert.equal(get(fun({}), path), def, `${i} ${key} absent`)
            })
        })

        it('OS3 debug 為 true 時, 非字串者提示一則: 函數名、鍵名、須為字串', function() {
            each(cases, ([fun, key, def, loc, tag]) => {
                assert.deepEqual(hints(fun, { [key]: 12 }), [`[w-plot-vue ${tag}] invalid opt.${key}: must be a string, using the default`])
                assert.deepEqual(hints(fun, { [key]: 'abc' }), [], `${tag} ${key}`)
            })
        })

        it('OS4 軸標題與軸標籤之字型、字級、顏色於長條圖兩軸皆採用; 玫瑰圖之字型亦同', function() {
            let o = { titleFontFamily: 'Arial', titleFontSize: '20pt', titleColor: 'red', labelFontFamily: 'Tahoma', labelFontSize: '7pt', labelColor: 'blue' }
            let rb = run(genBarOpt, o)
            each(['xAxis', 'yAxis'], (axis) => {
                assert.deepEqual(rb[axis].title.style, { fontFamily: 'Arial', fontSize: '20pt', color: 'red' }, axis)
                assert.deepEqual(rb[axis].labels.style, { fontFamily: 'Tahoma', fontSize: '7pt', color: 'blue' }, axis)
            })
            let rr = run(genRoseOpt, o)
            each(['xAxis', 'yAxis'], (axis) => {
                assert.equal(rr[axis].title.style.fontFamily, 'Arial', axis)
                assert.equal(rr[axis].labels.style.fontFamily, 'Tahoma', axis)
            })
            assert.equal(rr.xAxis.labels.style.color, 'blue')
        })

        it('OS2 圖例之四個鍵名為 legend 起首, 舊拼寫不採用; 三種圖型皆傳到圖例', function() {
            let style = { legendFontFamily: 'Arial', legendFontSize: '11pt', legendColor: 'red', legendBorderColor: 'blue' }
            let old = Object.fromEntries(Object.entries(style).map(([k, v]) => [k.replace('legend', 'legned'), v]))
            let pick = (r) => [r.itemStyle.fontFamily, r.itemStyle.fontSize, r.itemStyle.color, r.borderColor]
            assert.deepEqual(pick(getDefLegend(old)), ['微軟正黑體', '9pt', '#222', '#aaa'])
            each(GENS, (fun, name) => {
                assert.deepEqual(pick(run(fun, style).legend), ['Arial', '11pt', 'red', 'blue'], name)
            })
        })

    })

    describe('圖型專屬之數值鍵(R01)', function() {

        //RATIO, NONNEG, 比例與非負兩類之值: [輸入, 應得之數字], 無效者
        let RATIO = [[0, 0], [1, 1], [0.35, 0.35], ['0.35', 0.35]]
        let NOT_RATIO = [-0.01, 1.01, 50, '50%', NaN, Infinity, 'abc', '', true, [0.3], null, undefined]
        let NONNEG = [[0, 0], [3, 3], [2.5, 2.5], ['7', 7]]
        let NOT_NONNEG = [-1, '-1', '3px', '50%', NaN, Infinity, 'abc', '', false, {}, null, undefined]

        //[函數, 鍵, 預設, 輸出位置, 有效值, 無效值, 由設定值推得之輸出]
        let cases = [
            [genBarOpt, 'barGroupWidthRatio', 0.2, 'plotOptions.series.groupPadding', RATIO, NOT_RATIO],
            [genBarOpt, 'barWidthRatio', 0.2, 'plotOptions.series.pointPadding', RATIO, NOT_RATIO],
            [genBarOpt, 'barBorderWidth', 1, 'plotOptions.series.borderWidth', NONNEG, NOT_NONNEG],
            [genBarOpt, 'barBorderRadius', 4, 'plotOptions.series.borderRadius', NONNEG, NOT_NONNEG],
            [genPieOpt, 'pieThicknessRatio', 0.6, 'plotOptions.series.innerSize', RATIO, NOT_RATIO, (n) => `${(1 - n) * 100}%`],
            [genPieOpt, 'pieBorderRadius', 4, 'plotOptions.series.borderRadius', NONNEG, NOT_NONNEG],
            [genPieOpt, 'pieBorderWidth', 1, 'plotOptions.series.borderWidth', NONNEG, NOT_NONNEG],
            [genRoseOpt, 'roseWidthRatio', 0.25, 'plotOptions.series.pointPadding', RATIO, NOT_RATIO],
            [genRoseOpt, 'roseBorderWidth', 1, 'plotOptions.series.borderWidth', NONNEG, NOT_NONNEG],
        ]

        it('ON1 有效且在範圍內者轉為數字, 其餘用預設', function() {
            each(cases, ([fun, key, def, path, good, bad, cv = (n) => n]) => {
                each(good, ([v, n]) => {
                    assert.equal(get(run(fun, { [key]: v }), path), cv(n), `${key} ${v}`)
                })
                each(bad, (v, k) => {
                    assert.equal(get(run(fun, { [key]: v }), path), cv(def), `${key} invalid ${k}`)
                })
                assert.equal(get(run(fun, {}), path), cv(def), `${key} absent`)
            })
        })

        it('ON2 softMax 收任意有效數字並只用於數值軸', function() {
            each([[10, 10], ['10', 10], [0, 0], [-5, -5]], ([v, n]) => {
                assert.equal(getDefAxis({ softMax: v }).softMax, n)
                each([genBarOpt, genRoseOpt], (fun) => {
                    let r = run(fun, { softMax: v })
                    assert.equal(r.yAxis.softMax, n)
                    assert.equal(r.xAxis.softMax, undefined)
                })
            })
            each([NaN, Infinity, 'abc', null, true], (v) => {
                assert.equal(getDefAxis({ softMax: v }).softMax, undefined)
            })
        })

        it('ON3 debug 為 true 時, 無效之數值提示一則, 以讀取該鍵之函數名與鍵名開頭', function() {
            each([
                [(o) => run(genBarOpt, o), 'genBarOpt', 'barBorderWidth'],
                [(o) => run(genPieOpt, o), 'genPieOpt', 'pieThicknessRatio'],
                [(o) => run(genRoseOpt, o), 'genRoseOpt', 'roseWidthRatio'],
                [getDefAxis, 'getDefAxis', 'vDig'],
                [getDefChart, 'getDefChart', 'spacingLeft'],
                [(o) => getPicSize(o, 'width'), 'getPicSize', 'width'],
                [(o) => setLegendLoc({ chart: o }, {}), 'setLegendLoc', 'marginLeft'],
            ], ([fun, tag, key]) => {
                let rs = hints(fun, { [key]: 'abc' })
                assert.equal(rs.length, 1, `${tag} ${key}`)
                assert.ok(rs[0].startsWith(`[w-plot-vue ${tag}] invalid opt.${key}: must be `), rs[0])
                assert.deepEqual(hints(fun, { [key]: 1 }), [], `${tag} ${key}`)
            })
        })

    })

    describe('軸標籤之格式(R05)', function() {

        let text = (axis, value) => axis.labels.formatter({ value })

        it('OF1 vDig 為 1 至 100 之整數時固定小數位數, 0、未給與無效時顯示原值', function() {
            each([[2, '1.23'], ['1', '1.2'], [3, '1.235']], ([v, r]) => {
                assert.equal(text(getDefAxis({ vDig: v }), 1.23456), r, `${v}`)
            })
            assert.equal(text(getDefAxis({ vDig: 100 }), 1).length, 102)
            each([0, undefined, null, -1, 1.5, 101, NaN, 'abc', true], (v) => {
                assert.equal(text(getDefAxis({ vDig: v }), 1.23456), 1.23456, `${v}`)
            })
        })

        it('OF2 vDig 只格式數值軸, 類別軸之文字原樣顯示', function() {
            let keys = ['USA', '2020', 'C']
            let rds = [{ name: 'S', data: { USA: 1.5, 2020: 2, C: 3 } }]
            let cases = [
                [genBarOpt, { vDig: 2 }],
                [genBarOpt, { vDig: 2, direction: 'horizontal' }],
                [genRoseOpt, { vDig: 2 }],
            ]
            each(cases, ([fun, o], i) => {
                let r = run(fun, o, keys, rds)
                assert.deepEqual(r.xAxis.categories.map((value) => text(r.xAxis, value)), keys, `${i}`)
                assert.equal(text(r.yAxis, 1.5), '1.50', `${i}`)
            })
            //百分比堆疊之數值軸為原值加百分號
            assert.equal(text(run(genBarOpt, { vDig: 2, barDisplay: 'stackPercent' }).yAxis, 25), '25%')
        })

        it('OF3 內容相同之設定每次產生皆相等(格式函數為固定參考)', function() {
            let sets = [{}, { vDig: 2 }, { vDig: '3' }, { barDisplay: 'stackPercent' }, { direction: 'horizontal', barUseInnerLabelsForHorizontal: true }]
            each(GENS, (fun, name) => {
                each(sets, (o, i) => {
                    assert.ok(isEqual(run(fun, { ...o }), run(fun, { ...o })), `${name} ${i}`)
                })
            })
            let [f2, f2Again, f3] = [2, 2, 3].map((vDig) => getDefAxis({ vDig }).labels.formatter)
            assert.ok(f2 === f2Again, '同一位數應為同一函數')
            assert.ok(f2 !== f3, '不同位數應為不同函數')
        })

    })

    describe('資料與顏色只認自有鍵, 鍵名整個當一個鍵(R04)', function() {

        //NAMES, 類別名: 與物件內建成員同名者, 與含點號、括號者
        let NAMES = ['constructor', 'toString', '__proto__', 'A.value', 'a[0]']

        //own, 建立以 name 為自有鍵之物件
        let own = (name, v) => Object.fromEntries([[name, v]])

        //DECOY, 若把鍵名解析為路徑即會讀到之值
        let DECOY = { A: { value: 7, color: 'pink' }, a: [8] }

        it('OK1 資料無該鍵者為 null 且無顏色', function() {
            each(GENS, (fun, nameFun) => {
                each(NAMES, (name) => {
                    let r = run(fun, { [KPCOLOR[nameFun]]: { ...DECOY, 0: { ...DECOY } } }, [name, 'B'], [{ name: 'S', data: { ...DECOY, B: 2 } }])
                    let ps = r.series[0].data
                    assert.deepEqual([ps[0].name, ps[0].y, ps[0].color], [name, null, undefined], `${nameFun} ${name}`)
                    assert.equal(ps[1].y, 2, `${nameFun} ${name}`)
                })
            })
        })

        it('OK2 資料有該鍵者取其值, 含資料點物件與其顏色', function() {
            each(GENS, (fun, nameFun) => {
                each(NAMES, (name) => {
                    let rds = [{ name: 'S0', data: DECOY }, { name: 'S1', data: own(name, 5) }, { name: 'S2', data: own(name, { value: 6, color: 'red' }) }]
                    let ps = run(fun, {}, [name], rds).series.map((s) => s.data[0])
                    assert.deepEqual(ps.map((p) => [p.y, p.color]), [[null, undefined], [5, undefined], [6, 'red']], `${nameFun} ${name}`)
                })
            })
        })

        it('OK3 顏色對照以類別名, 或組序加點號加類別名, 或組序再以類別名取得', function() {
            each(GENS, (fun, nameFun) => {
                each([...NAMES, 'plain'], (name) => {
                    let rds = [{ name: 'S0', data: own(name, 1) }, { name: 'S1', data: own(name, 2) }]
                    let colors = (kp) => run(fun, { [KPCOLOR[nameFun]]: kp }, [name], rds).series.map((s) => s.data[0].color)
                    assert.deepEqual(colors(own(name, 'red')), ['red', 'red'], `${nameFun} ${name}`)
                    assert.deepEqual(colors({ 0: own(name, 'red'), 1: own(name, 'blue') }), ['red', 'blue'], `${nameFun} ${name}`)
                    assert.deepEqual(colors([own(name, 'red'), own(name, 'blue')]), ['red', 'blue'], `${nameFun} ${name}`)
                    //'<組序>.<類別名>' 為該組該類別之色, 不及於他組
                    assert.deepEqual(colors(own(`0.${name}`, 'red')), ['red', undefined], `${nameFun} ${name}`)
                    assert.deepEqual(colors(own(`1.${name}`, 'blue')), [undefined, 'blue'], `${nameFun} ${name}`)
                })
            })
        })

        it('OK3b 顏色對照以組序加點號加類別名為鍵: 各組各自取色, 整個當一個鍵', function() {
            each(GENS, (fun, nameFun) => {
                let key = KPCOLOR[nameFun]
                let colors = (kp, keys = KEYS, rds = RDS) => run(fun, { [key]: kp }, keys, rds).series.map((s) => s.data.map((p) => p.color))
                let flat = { '0.USA': 'red', '1.USA': 'blue', '0.China': ['c1', 'c2'], '1.Brazil': 'green' }
                let grad = { linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 }, stops: [[0, 'c1'], [1, 'c2']] }
                assert.deepEqual(colors(flat), [['red', grad, undefined], ['blue', undefined, 'green']], nameFun)
                assert.deepEqual(run(fun, { [key]: flat }).series.map((s) => s.color), ['red', 'blue'], `${nameFun} 代表色`)

                //類別名含點號、括號者亦整個當一個鍵
                let rds = [{ name: 'S', data: { 'A.b': 1, 'c[0]': 2 } }]
                assert.deepEqual(colors({ '0.A.b': 'red', '0.c[0]': 'blue' }, ['A.b', 'c[0]'], rds), [['red', 'blue']], nameFun)

                //順序: 類別對照、組序加類別名、組序再以類別名; 無效者由下一個遞補
                assert.deepEqual(colors({ 'USA': 'c0', '0.USA': 'c1', '0': { USA: 'c2' } }, ['USA']), [['c0'], ['c0']], nameFun)
                assert.deepEqual(colors({ '0.USA': 'c1', '0': { USA: 'c2' }, '1': { USA: 'c3' } }, ['USA']), [['c1'], ['c3']], nameFun)
                assert.deepEqual(colors({ '0.USA': 12, '0': { USA: 'c2' } }, ['USA']), [['c2'], [undefined]], nameFun)

                //只認自有鍵
                assert.deepEqual(colors(Object.create({ '0.USA': 'red' }), ['USA']), [[undefined], [undefined]], nameFun)
            })
        })

        it('OK4 類別名與組序相同時不把該組之對照當成顏色', function() {
            each(GENS, (fun, nameFun) => {
                let ps = run(fun, { [KPCOLOR[nameFun]]: { 0: { 0: 'red', 1: 'blue' } } }, ['0', '1'], [{ name: 'S', data: { 0: 1, 1: 2 } }]).series[0].data
                assert.deepEqual(ps.map((p) => p.color), ['red', 'blue'], nameFun)
            })
        })

        it('OK5 數字類別、陣列資料與 0、null 之值照用', function() {
            each(GENS, (fun, nameFun) => {
                let r = run(fun, {}, [0, 1, 2], [{ name: 'S', data: [3, 0, null] }, { name: 'T', data: { 0: 4, 1: undefined } }, { name: 'U' }, { name: 'V', data: null }, { name: 'W', data: 'abc' }, null])
                assert.deepEqual(r.series.map((s) => s.data.map((p) => p.y)), [[3, 0, null], [4, null, null], [null, null, null], [null, null, null], [null, null, null], [null, null, null]], nameFun)
                assert.deepEqual(r.series.map((s) => s.name), ['S', 'T', 'U', 'V', 'W', ''], nameFun)
            })
        })

        it('OK6 顏色之優先順序: 共用色(只有長條圖)、該組之色、類別對照、組序與類別對照、資料點之色; 無效者由下一個遞補', function() {
            let rd = { name: 'S', color: 'c2', data: { A: { value: 1, color: 'c5' } } }
            each(GENS, (fun, nameFun) => {
                let key = KPCOLOR[nameFun]
                let color = (o, r = rd) => run(fun, o, ['A'], [r]).series[0].data[0].color
                let rdNo = { ...rd, color: undefined }
                assert.equal(color({ barColor: 'c1', [key]: { A: 'c3' } }), nameFun === 'genBarOpt' ? 'c1' : 'c2', nameFun)
                assert.equal(color({ [key]: { A: 'c3' } }), 'c2', nameFun)
                assert.equal(color({ [key]: { A: 'c3', 0: { A: 'c4' } } }, rdNo), 'c3', nameFun)
                assert.equal(color({ [key]: { 0: { A: 'c4' } } }, rdNo), 'c4', nameFun)
                assert.equal(color({}, rdNo), 'c5', nameFun)
                each([null, '', 12, true, [], {}, [1], ['red', 2]], (v, k) => {
                    assert.equal(color({ barColor: v, [key]: { A: v, 0: { A: v } } }, { ...rd, color: v }), 'c5', `${nameFun} invalid ${k}`)
                })
            })
        })

        it('OK7 顏色陣列: 一色為單色, 多色為由上而下等分之漸層; Highcharts 之顏色物件照用且不與輸入共用參考', function() {
            let grad = { linearGradient: { x1: 0, x2: 1, y1: 0, y2: 0 }, stops: [[0, 'red'], [1, 'blue']] }
            each(GENS, (fun, nameFun) => {
                let color = (v) => run(fun, {}, ['A'], [{ name: 'S', color: v, data: { A: 1 } }]).series[0].data[0].color
                assert.equal(color(['red']), 'red', nameFun)
                assert.deepEqual(color(['red', 'green', 'blue']), { linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 }, stops: [[0, 'red'], [0.5, 'green'], [1, 'blue']] }, nameFun)
                assert.deepEqual(color(grad), grad, nameFun)
                assert.ok(color(grad).stops !== grad.stops, `${nameFun} 就地改動顏色物件時須看得出改變`)
                each(['radialGradient', 'pattern', 'patternIndex'], (k) => {
                    assert.deepEqual(color({ [k]: 1 }), { [k]: 1 }, `${nameFun} ${k}`)
                })
            })
        })

        it('OK8 每組之代表色為其第一個類別之色', function() {
            each(GENS, (fun, nameFun) => {
                let r = run(fun, { [KPCOLOR[nameFun]]: { B: 'blue' } }, ['A', 'B'], [{ name: 'S', data: { A: 1, B: 2 } }, { name: 'T', data: { A: { value: 1, color: 'red' }, B: 2 } }])
                assert.deepEqual(r.series.map((s) => s.color), [undefined, 'red'], nameFun)
                assert.deepEqual(run(fun, {}, [], RDS).series.map((s) => [s.data, s.color]), [[[], null], [[], null]], nameFun)
            })
        })

        it('OK9 資料點物件缺 value 者視同該類別無資料, 其餘照畫, 同一次計算只提示一次', function() {
            let rds = [
                { name: 'S', data: { A: { color: 'red' }, B: 2, C: {} } },
                { name: 'T', data: { A: 1, B: { val: 3 }, C: { value: 4 }, D: Object.create({ value: 5 }) } },
            ]
            each(GENS, (fun, nameFun) => {
                let [r, msgs] = silent(() => run(fun, {}, ['A', 'B', 'C', 'D'], rds))
                assert.deepEqual(r.series.map((s) => s.data.map((p) => p.y)), [[null, 2, null, null], [1, null, 4, null]], nameFun)
                assert.equal(r.series[0].data[0].color, undefined, nameFun)
                assert.deepEqual(msgs, [['invalid data point: must have value, treated as no data']], nameFun)
                let [, msgs2] = silent(() => run(fun, {}, ['A', 'B'], RDS))
                assert.deepEqual(msgs2, [], nameFun)
                //有 value 鍵而其值為 undefined 或 null 者亦為無資料, 不提示
                let [r3, msgs3] = silent(() => run(fun, {}, ['A', 'B'], [{ name: 'S', data: { A: { value: undefined, color: 'red' }, B: { value: null } } }]))
                assert.deepEqual([r3.series[0].data.map((p) => p.y), r3.series[0].data[0].color, msgs3], [[null, null], 'red', []], nameFun)
            })
        })

    })

    describe('opt 須為一般物件, 不合者整個視同未給(R02)', function() {

        class Opt {
            constructor(o) {
                Object.assign(this, o)
            }
        }

        //FULL, 各類鍵皆給與預設不同之值
        let FULL = {
            width: 700,
            height: 600,
            space: 50,
            marginLeft: 71,
            marginLeftShift: 7,
            spacingLeft: 9,
            plotBorderWidth: 3,
            plotBorderColor: 'red',
            direction: 'horizontal',
            barDisplay: 'stackNormal',
            barColor: 'red',
            barKpColor: { USA: 'red' },
            pieKpColor: { USA: 'red' },
            roseKpColor: { USA: 'red' },
            barShowLabels: false,
            pieShowLabels: false,
            roseShowLabels: true,
            showLegend: true,
            useTooltip: false,
            useLegend: false,
            xTitle: 'x',
            yTitle: 'y',
            vDig: 2,
            softMax: 10,
            titleColor: 'red',
            labelColor: 'red',
            legendColor: 'red',
            legendPosition: 'bottomleft',
            legendIgnoreMargin: true,
            legendIgnoreSpacing: true,
            barBorderWidth: 5,
            pieBorderWidth: 5,
            roseBorderWidth: 5,
        }

        //NOT_PLAIN, 非一般物件
        let NOT_PLAIN = [null, undefined, 'abc', 5, true, [], [1], () => {}, new Opt(FULL), Object.create(FULL), new Map([['space', 50]])]

        //FUNS, 收 opt 之函數
        let FUNS = {
            genBarOpt: (o) => run(genBarOpt, o),
            genPieOpt: (o) => run(genPieOpt, o),
            genRoseOpt: (o) => run(genRoseOpt, o),
            getDefOpt,
            getDefChart,
            getDefAxis,
            getDefLegend,
            setLegendLoc: (o) => setLegendLoc({ chart: { marginLeft: 30, spacingLeft: 3 } }, o),
            getPicSize: (o) => [getPicSize(o, 'width'), getPicSize(o, 'height')],
        }

        it('OP1 各函數給非一般物件之結果與給 {} 相同, 給一般物件者採用其值', function() {
            each(FUNS, (fun, name) => {
                let def = fun({})
                each(NOT_PLAIN, (o, i) => {
                    assert.ok(isEqual(fun(o), def), `${name} ${i}`)
                })
                each([{ ...FULL }, Object.freeze({ ...FULL }), Object.assign(Object.create(null), FULL)], (o, i) => {
                    assert.ok(!isEqual(fun(o), def), `${name} plain ${i}`)
                    assert.ok(isEqual(fun(o), fun({ ...FULL })), `${name} plain ${i}`)
                })
            })
        })

        it('OP2 setLegendLoc 之 opt 或其 legend、chart 非一般物件者視同未給', function() {
            let DEF = { align: 'left', verticalAlign: 'top', x: 5, y: 5 }
            each([null, undefined, [], 'abc', new Opt({ chart: { marginLeft: 30 } })], (opt, i) => {
                assert.deepEqual(setLegendLoc(opt, { legendPosition: 'topleft' }), { legend: DEF }, `opt ${i}`)
            })
            each([null, undefined, [], 'abc', new Opt({ enabled: true })], (legend, i) => {
                assert.deepEqual(setLegendLoc({ legend }, { legendPosition: 'topleft' }), { legend: DEF }, `legend ${i}`)
            })
            each([null, [], new Opt({ marginLeft: 30 })], (chart, i) => {
                assert.deepEqual(setLegendLoc({ chart }, { legendPosition: 'topleft' }).legend, DEF, `chart ${i}`)
            })
            //一般物件者寫入並回傳原物件
            let opt = { legend: { enabled: true } }
            assert.ok(setLegendLoc(opt) === opt, '應回傳原物件')
            assert.deepEqual(opt.legend, { enabled: true, align: 'right', verticalAlign: 'top', x: -5, y: 5 })
        })

        it('OP3 不改動使用端給予之物件', function() {
            let deepFreeze = (o) => {
                each(o, (v) => {
                    if (typeof v === 'object' && v !== null) deepFreeze(v)
                })
                return Object.freeze(o)
            }
            let opt = deepFreeze({ ...FULL, barUseInnerLabelsForHorizontal: true, barKpColor: { USA: ['red', 'blue'] } })
            let rds = deepFreeze([{ name: 'S', color: ['red'], data: { USA: { value: 1 }, China: 2 } }])
            each(GENS, (fun) => {
                run(fun, opt, deepFreeze([...KEYS]), rds)
            })
        })

    })

})
