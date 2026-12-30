import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import each from 'lodash-es/each.js'
import isEqual from 'lodash-es/isEqual.js'
import cloneDeep from 'lodash-es/cloneDeep.js'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import loadVue, { Vue, mountParent, findChildren } from './tools/loadVue.mjs'


//規則帳本 R02(opt 於入口判一次)、R06(圖型之選擇)、R07(單組模式與標籤開關)、R08(標籤名)
//以真父元件掛載, Highcharts 與下拉選單之元件為替身: 驗父層重繪、就地改動、掛載後改變時傳給子元件之值


let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')


//KEYS, RDS, 圖之數據
let KEYS = ['USA', 'China', 'Brazil']
let RDS = [
    { name: 'Corn', data: { USA: 406, China: 260, Brazil: 107 } },
    { name: 'Wheat', data: { USA: 51, China: 136, Brazil: 5 } },
]


//genOpt, 元件之 opt
let genOpt = (o = {}) => ({ width: 500, height: 300, keys: [...KEYS], rds: cloneDeep(RDS), ...o })


//KEYS_ONE, KEYS_MULTI, 兩種模式之圖型鍵
let KEYS_ONE = ['bar-v-normal', 'bar-h-normal', 'bar-h-normal-dense', 'pie-normal', 'rose-normal']
let KEYS_MULTI = ['bar-v-normal', 'bar-v-stack-normal', 'bar-v-stack-percent', 'bar-h-normal', 'bar-h-normal-dense', 'bar-h-stack-normal', 'bar-h-stack-percent', 'rose-normal']


describe('unit-components:以真父元件驗傳給子元件之值', function() {

    let C = {}
    let c = null
    let bkLog = console.log
    let logs = []

    before(async function() {
        for (let name of ['WPlot2d', 'WBar', 'WPie', 'WRose', 'WSetMulti', 'WSetOne', 'WPlotVue']) {
            C[name] = await loadVue(name)
        }
    })

    beforeEach(function() {
        logs = []
        console.log = (...args) => {
            logs.push(args.map(String).join(' '))
        }
    })

    afterEach(function() {
        console.log = bkLog
        if (c) {
            c.close()
            c = null
        }
    })

    //mount, 以 props 之產生函數掛載; 收下 update:keySelect 事件
    let mount = (name, data, genProps) => {
        let emits = []
        c = mountParent(C[name], data, (p) => ({ props: genProps(p), on: { 'update:keySelect': (v) => emits.push(v) } }))
        c.emits = emits
        return c
    }

    //menu, 下拉選單之替身
    let menu = () => findChildren(c.vm, 'StubWTextSelect')[0]
    let menuKeys = () => menu().$attrs.items.map((v) => v.key)
    let menuKey = () => (menu().$attrs.value ? menu().$attrs.value.key : null)

    //select, 使用者選擇圖型
    let select = async (key) => {
        menu().$listeners.input(menu().$attrs.items.filter((v) => v.key === key)[0])
        await c.vm.$nextTick()
    }

    //hcs, 傳給 Highcharts 之設定物件
    let hcs = () => findChildren(c.vm, 'StubWHighchartsVue').map((v) => v.$attrs.options)

    //kind, 目前畫出之圖型
    let kind = () => {
        let rs = hcs()
        assert.ok(rs.length <= 1, '至多一張圖')
        if (rs.length === 0) {
            return null
        }
        let { type, polar } = rs[0].chart
        return polar ? 'rose' : type
    }

    describe('圖型之選擇(R06)', function() {

        it('CS1 keySelect 有效者照其顯示, 兩種模式之全部圖型皆畫得出, 不自行發 update:keySelect', function() {
            let kp = { bar: 'bar', pie: 'pie', rose: 'rose' }
            each([['one', KEYS_ONE], ['multi', KEYS_MULTI]], ([mode, ks]) => {
                each(ks, (key) => {
                    mount('WSetMulti', {}, () => ({ mode, keySelect: key, opt: genOpt() }))
                    let k = key.startsWith('bar-v') ? 'column' : kp[key.split('-')[0]]
                    assert.deepEqual([menuKeys(), menuKey(), kind()], [ks, key, k], `${mode} ${key}`)
                    assert.deepEqual([c.emits, c.warns], [[], []], `${mode} ${key}`)
                    c.close()
                })
            })
            c = null
        })

        it('CS2 keySelect 無效或不在清單內者顯示清單之第一項, 不發 update:keySelect; 其後改為有效值者照其值顯示', async function() {
            let kpSelectText = { 'pie-normal': 'Pie', 'rose-normal': 'Rose' }
            each([
                [{ keySelect: 'other' }, 'bar-v-normal'],
                [{ keySelect: '' }, 'bar-v-normal'],
                [{ mode: 'multi', keySelect: 'pie-normal' }, 'bar-v-normal'],
                [{ kpSelectText }, 'pie-normal'],
                [{ kpSelectText, keySelect: 'bar-h-normal' }, 'pie-normal'],
            ], ([props, key], i) => {
                mount('WSetMulti', {}, () => ({ mode: 'one', opt: genOpt(), ...props }))
                assert.deepEqual([menuKey(), kind() !== null, c.emits, c.warns], [key, true, [], []], `${i}`)
                c.close()
            })
            mount('WSetMulti', { keySelect: 'other' }, (p) => ({ mode: 'one', opt: genOpt(), keySelect: p.keySelect, kpSelectText }))
            assert.equal(kind(), 'pie')
            c.vm.keySelect = 'rose-normal'
            await c.vm.$nextTick()
            assert.deepEqual([menuKey(), kind(), c.emits, c.warns], ['rose-normal', 'rose', [], []])
        })

        it('CS3 清單為空時不畫圖、不建立圖型元件, 無警告; 清單有項目後顯示第一項', async function() {
            mount('WSetMulti', { kp: { other: 'x' } }, (p) => ({ mode: 'one', opt: genOpt(), kpSelectText: p.kp }))
            assert.deepEqual([menuKeys(), menuKey(), kind(), c.warns], [[], null, null, []])
            assert.deepEqual([c.child().$children.length, c.child().cmp, c.child().optTar], [1, '', null], '只有下拉選單')
            assert.deepEqual(logs, [], '不應有錯誤訊息')
            c.vm.kp = { 'rose-normal': 'R', 'pie-normal': 'P' }
            await c.vm.$nextTick()
            assert.deepEqual([menuKeys(), menuKey(), kind(), c.emits, c.warns], [['pie-normal', 'rose-normal'], 'pie-normal', 'pie', [], []])
        })

        it('CS4 使用者選擇圖型後, 父層以物件字面值給 kpSelectText 並重繪, 所選與圖型不變', async function() {
            mount('WSetOne', {}, () => ({ opt: genOpt(), kpSelectText: { 'bar-v-normal': 'Bar', 'pie-normal': 'Pie' } }))
            assert.equal(kind(), 'column')
            await select('pie-normal')
            assert.deepEqual([menuKey(), kind(), c.emits], ['pie-normal', 'pie', ['pie-normal']])
            let options = hcs()[0]
            for (let i = 0; i < 3; i++) {
                await c.rerender()
                assert.deepEqual([menuKey(), kind()], ['pie-normal', 'pie'], `${i}`)
            }
            assert.ok(isEqual(hcs()[0], options), '重繪後之設定內容應相同')
            assert.deepEqual([c.emits, c.warns], [['pie-normal'], []])
        })

        it('CS5 kpSelectText 只改文字者更新選單文字而不改所選; 所選不在新清單內者改為第一項; 還原清單不改所選', async function() {
            mount('WSetMulti', { kp: { 'bar-v-normal': 'Bar', 'pie-normal': 'Pie', 'rose-normal': 'Rose' } }, (p) => ({ mode: 'one', opt: genOpt(), kpSelectText: p.kp }))
            await select('rose-normal')
            c.vm.kp = { 'bar-v-normal': 'B', 'pie-normal': 'P', 'rose-normal': 'R' }
            await c.vm.$nextTick()
            assert.deepEqual([menu().$attrs.items.map((v) => v.text), menu().$attrs.value.text, kind()], [['B', 'P', 'R'], 'R', 'rose'])
            c.vm.kp['rose-normal'] = 'R2' //就地改動
            await c.vm.$nextTick()
            assert.deepEqual([menu().$attrs.value.text, kind()], ['R2', 'rose'])
            c.vm.kp = { 'pie-normal': 'P', 'bar-h-normal': 'H' }
            await c.vm.$nextTick()
            assert.deepEqual([menuKeys(), menuKey(), kind()], [['bar-h-normal', 'pie-normal'], 'bar-h-normal', 'bar'])
            c.vm.kp = { 'bar-h-normal': 'H', 'rose-normal': 'R' }
            await c.vm.$nextTick()
            assert.deepEqual([menuKey(), kind()], ['bar-h-normal', 'bar'])
            assert.deepEqual([c.emits, c.warns], [['rose-normal'], []])
        })

        it('CS6 keySelect 之值真的改變時照新值顯示, 未改變者不蓋掉使用者之選擇', async function() {
            mount('WSetMulti', { keySelect: 'bar-v-normal' }, (p) => ({ mode: 'one', opt: genOpt(), keySelect: p.keySelect }))
            await select('pie-normal')
            await c.rerender()
            assert.equal(kind(), 'pie')
            c.vm.keySelect = 'rose-normal'
            await c.vm.$nextTick()
            assert.deepEqual([menuKey(), kind(), c.emits], ['rose-normal', 'rose', ['pie-normal']])
        })

        it('CS7 mode 於掛載後改變: 所選於新清單內者保留並採用該模式之設定, 不在者改為第一項; 與 keySelect 同時改變者照新值', async function() {
            mount('WSetMulti', { mode: 'multi', keySelect: 'bar-h-normal-dense' }, (p) => ({ mode: p.mode, opt: genOpt(), keySelect: p.keySelect }))
            let pad = () => hcs()[0].plotOptions.series.groupPadding
            assert.deepEqual([menuKeys(), kind(), hcs()[0].series.length, pad()], [KEYS_MULTI, 'bar', 2, 0.25])
            c.vm.mode = 'one'
            await c.vm.$nextTick()
            assert.deepEqual([menuKeys(), menuKey(), kind(), hcs()[0].series.length, pad()], [KEYS_ONE, 'bar-h-normal-dense', 'bar', 1, 0.2])
            await select('pie-normal')
            c.vm.mode = 'multi'
            await c.vm.$nextTick()
            assert.deepEqual([menuKey(), kind(), hcs()[0].series.length], ['bar-v-normal', 'column', 2])
            c.vm.mode = 'one'
            c.vm.keySelect = 'pie-normal'
            await c.vm.$nextTick()
            assert.deepEqual([menuKey(), kind(), c.warns], ['pie-normal', 'pie', []])
        })

        it('CS8 切換圖型後再切回, 傳給 Highcharts 之設定與原先相同; 每次選擇各發一次 update:keySelect', async function() {
            mount('WSetMulti', {}, () => ({ mode: 'one', opt: genOpt({ showLegend: true }) }))
            let r0 = hcs()[0]
            for (let key of ['bar-h-normal-dense', 'pie-normal', 'rose-normal', 'bar-v-normal']) {
                await select(key)
                assert.equal(menuKey(), key)
            }
            assert.ok(isEqual(hcs()[0], r0), '切回後之設定應相同')
            assert.deepEqual([c.emits, c.warns], [['bar-h-normal-dense', 'pie-normal', 'rose-normal', 'bar-v-normal'], []])
        })

    })

    describe('單組模式與標籤開關(R07)', function() {

        it('CO1 單組模式只畫第一組, 不改動使用端給予之 opt; 多組模式畫全部', function() {
            each(KEYS_ONE, (keySelect) => {
                each([['WSetOne', {}], ['WSetMulti', { mode: 'one' }]], ([name, props]) => {
                    let opt = genOpt()
                    let bk = cloneDeep(opt)
                    mount(name, {}, () => ({ ...props, opt, keySelect }))
                    assert.deepEqual(hcs()[0].series.map((s) => s.name), ['Corn'], `${name} ${keySelect}`)
                    assert.deepEqual(opt, bk, `${name} ${keySelect}`)
                    c.close()
                })
            })
            mount('WSetMulti', {}, () => ({ opt: genOpt() }))
            assert.deepEqual(hcs()[0].series.map((s) => s.name), ['Corn', 'Wheat'])
        })

        it('CO2 個別標籤鍵給布林者優先, 其餘用 showLabels, 皆無者為 true', function() {
            each([['bar-v-normal', 'barShowLabels'], ['pie-normal', 'pieShowLabels'], ['rose-normal', 'roseShowLabels']], ([keySelect, key]) => {
                let run = (o) => {
                    mount('WSetMulti', {}, () => ({ mode: 'one', keySelect, opt: genOpt(o) }))
                    let r = hcs()[0].plotOptions.series.dataLabels.enabled
                    c.close()
                    return r
                }
                assert.equal(run({}), true, key)
                each([true, false], (b) => {
                    assert.equal(run({ [key]: b }), b, `${key} ${b}`)
                    assert.equal(run({ showLabels: b }), b, `${key} showLabels ${b}`)
                    assert.equal(run({ [key]: b, showLabels: !b }), b, `${key} ${b} first`)
                    each([null, 'false', 0, {}], (v) => {
                        assert.equal(run({ [key]: v, showLabels: b }), b, `${key} invalid ${v}, showLabels ${b}`)
                    })
                })
                each([null, 'false', 0, {}], (v) => {
                    assert.equal(run({ [key]: v, showLabels: v }), true, `${key} invalid ${v}`)
                })
            })
            c = null
        })

        it('CO3 showLegend 未給與非布林者不顯示圖例', function() {
            each(['bar-v-normal', 'pie-normal', 'rose-normal'], (keySelect) => {
                each([[undefined, false], [true, true], [false, false], ['true', false], [1, false], [null, false]], ([showLegend, r]) => {
                    mount('WSetMulti', {}, () => ({ mode: 'one', keySelect, opt: genOpt({ showLegend }) }))
                    assert.equal(hcs()[0].legend.enabled, r, `${keySelect} ${showLegend}`)
                    c.close()
                })
            })
            c = null
        })

        it('CO4 rds 為空、null 或未給時不畫圖而選單仍在, 其後給資料即畫出', async function() {
            each([[], null, undefined], (rds, i) => {
                mount('WSetMulti', {}, () => ({ opt: genOpt({ rds }) }))
                assert.deepEqual([kind(), menuKeys(), c.warns], [null, KEYS_MULTI, []], `${i}`)
                c.close()
            })
            mount('WSetMulti', { opt: null }, (p) => ({ opt: p.opt }))
            assert.deepEqual([kind(), c.warns], [null, []])
            c.vm.opt = genOpt({ rds: [] })
            await c.vm.$nextTick()
            assert.equal(kind(), null)
            c.vm.opt.rds.push({ name: 'New', data: { USA: 1 } })
            await c.vm.$nextTick()
            assert.deepEqual([kind(), hcs()[0].series.map((s) => s.name), c.warns], ['column', ['New'], []])
        })

        it('CO5 opt 非一般物件者整個視同未給', function() {
            class Opt {
                constructor(o) {
                    Object.assign(this, o)
                }
            }
            each([new Opt(genOpt()), Object.create(genOpt())], (opt, i) => {
                mount('WSetMulti', {}, () => ({ opt }))
                assert.deepEqual([kind(), c.child().ks, c.warns], [null, [], []], `WSetMulti ${i}`)
                c.close()
                mount('WSetMulti', {}, () => ({ opt: genOpt() }))
                assert.deepEqual([kind(), c.child().ks], ['column', KEYS], `WSetMulti ${i}`)
                c.close()
                each(['WBar', 'WPie', 'WRose'], (name) => {
                    mount(name, {}, () => ({ opt }))
                    let r = hcs()[0]
                    c.close()
                    mount(name, {}, () => ({ opt: {} }))
                    assert.ok(isEqual(r, hcs()[0]), `${name} ${i}`)
                    assert.deepEqual([r.chart.width, r.chart.height, r.series, c.warns], [400, 400, [], []], `${name} ${i}`)
                    c.close()
                })
            })
            c = null
        })

        it('CO6 opt.debug 為 true 時, WSetMulti 之非布林標籤鍵與圖例鍵各提示一則', function() {
            let bk = console.warn
            each(['showLabels', 'barShowLabels', 'pieShowLabels', 'roseShowLabels', 'showLegend'], (key) => {
                let msgs = []
                getOptReader.resetWarned()
                console.warn = (...args) => msgs.push(args.map(String).join(' '))
                try {
                    mount('WSetMulti', {}, () => ({ mode: 'one', opt: genOpt({ debug: true, [key]: 'false' }) }))
                }
                finally {
                    console.warn = bk
                    getOptReader.resetWarned()
                }
                assert.deepEqual(msgs, [`[w-plot-vue WSetMulti] invalid opt.${key}: must be a boolean, using the default`])
                c.close()
            })
            c = null
        })

    })

    describe('父層重繪與就地改動', function() {

        //CASES, 收 opt 之元件
        let CASES = [['WBar', {}], ['WPie', {}], ['WRose', {}], ['WSetOne', {}], ['WSetMulti', {}]]

        it('CR1 父層以物件字面值給 opt 並重繪, 傳給 Highcharts 之設定內容不變; 改了資料者隨之改變', async function() {
            for (let [name, props] of CASES) {
                mount(name, { v: 1 }, (p) => ({ ...props, opt: { width: 500, height: 300, vDig: 2, barColor: ['red', 'blue'], keys: ['A', 'B'], rds: [{ name: 'S', data: { A: p.v, B: 2 } }] } }))
                let r0 = hcs()[0]
                for (let i = 0; i < 3; i++) {
                    await c.rerender()
                    assert.ok(isEqual(hcs()[0], r0), `${name} ${i}`)
                }
                c.vm.v = 9
                await c.vm.$nextTick()
                assert.deepEqual([hcs()[0].series[0].data.map((p) => p.y), c.warns], [[9, 2], []], name)
                assert.ok(!isEqual(hcs()[0], r0), name)
                c.close()
            }
            c = null
        })

        it('CR2 就地改動 opt 之內容者隨之改變, 且與先前之設定內容不等', async function() {
            for (let [name, props] of CASES) {
                let grad = { linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 }, stops: [[0, 'red'], [1, 'blue']] }
                mount(name, { opt: genOpt({ rds: [{ name: 'S', color: grad, data: { USA: 1, China: 2 } }] }) }, (p) => ({ ...props, opt: p.opt }))
                let steps = [
                    (opt) => Object.assign(opt.rds[0].data, { USA: 8 }),
                    (opt) => opt.keys.push('New'),
                    (opt) => opt.rds[0].color.stops.push([2, 'green']),
                    (opt) => Object.assign(opt, { width: 600 }),
                    (opt) => c.vm.$set(opt, 'showLegend', name !== 'WPie'),
                ]
                for (let i = 0; i < steps.length; i++) {
                    let r = hcs()[0]
                    steps[i](c.vm.opt)
                    await c.vm.$nextTick()
                    assert.ok(!isEqual(hcs()[0], r), `${name} ${i}`)
                }
                assert.deepEqual([hcs()[0].series[0].data[0].y, hcs()[0].series[0].data.length, hcs()[0].chart.width, c.warns], [8, 4, 600, []], name)
                c.close()
            }
            c = null
        })

        it('CR3 WPlot2d 未給寬高時, 就地改動 options 者傳給 Highcharts 之設定內容隨之改變; 內容相同之新物件則不變', async function() {
            mount('WPlot2d', { options: { series: [{ data: [1, 2] }] } }, (p) => ({ options: p.options, width: 500, height: 300 }))
            assert.deepEqual(hcs()[0], { chart: { width: 500, height: 300 }, series: [{ data: [1, 2] }] })
            for (let f of [() => c.vm.options.series[0].data.push(3), () => c.vm.options.series.push({ data: [4] })]) {
                let r = hcs()[0]
                f()
                await c.vm.$nextTick()
                assert.ok(!isEqual(hcs()[0], r), '就地改動後內容應不同')
            }
            assert.deepEqual(hcs()[0].series, [{ data: [1, 2, 3] }, { data: [4] }])
            let r = hcs()[0]
            c.vm.options = { series: [{ data: [1, 2, 3] }, { data: [4] }] }
            await c.vm.$nextTick()
            assert.ok(isEqual(hcs()[0], r), '內容相同之新物件')
            //就地改動 chart 之寬高: 外框與圖皆採用新值
            c.vm.options = { chart: { width: 200, height: 100 }, series: [] }
            await c.vm.$nextTick()
            c.vm.options.chart.width = 250
            c.vm.options.chart.height = 0
            await c.vm.$nextTick()
            assert.deepEqual([c.child().widthInp, c.child().heightInp, hcs()[0]], [250, 300, { chart: { width: 250, height: 300 }, series: [] }])
            c.vm.options.chart.width = 260
            await c.vm.$nextTick()
            assert.deepEqual([c.child().widthInp, hcs()[0].chart], [260, { width: 260, height: 300 }])
            assert.deepEqual(c.warns, [])
        })

        it('CR4 WPlot2d 之 options 未給或 null 時不渲染, 給物件(含空物件)即渲染', async function() {
            mount('WPlot2d', { options: undefined }, (p) => ({ options: p.options }))
            assert.equal(hcs().length, 0)
            c.vm.options = {}
            await c.vm.$nextTick()
            assert.deepEqual(hcs(), [{ chart: { width: 400, height: 400 } }])
            c.vm.options = null
            await c.vm.$nextTick()
            assert.equal(hcs().length, 0)
            assert.deepEqual(c.warns, [])
        })

        it('CR5 橫向內嵌標籤只於長條圖為橫向且該鍵為 true 時顯示', function() {
            let run = (o) => {
                mount('WBar', {}, () => ({ opt: genOpt(o) }))
                let r = c.child().useInnerLabels
                let texts = KEYS.filter((k) => c.vm.$el.textContent.includes(k))
                assert.deepEqual(texts, r ? KEYS : [])
                assert.equal(hcs()[0].xAxis.labels.enabled === false, r)
                c.close()
                return r
            }
            assert.equal(run({ direction: 'horizontal', barUseInnerLabelsForHorizontal: true }), true)
            each([{}, { direction: 'horizontal' }, { barUseInnerLabelsForHorizontal: true }, { direction: 'horizontal', barUseInnerLabelsForHorizontal: 'true' }, { direction: 'horizontal', barUseInnerLabelsForHorizontal: 1 }], (o, i) => {
                assert.equal(run(o), false, `${i}`)
            })
            c = null
        })

        it('CR6 資料點物件缺 value 者其餘資料照畫', function() {
            each(CASES, ([name, props]) => {
                mount(name, {}, () => ({ ...props, opt: genOpt({ rds: [{ name: 'S', data: { USA: { color: 'red' }, China: 2, Brazil: { value: 3 } } }] }) }))
                assert.deepEqual([hcs()[0].series[0].data.map((p) => p.y), c.warns], [[null, 2, 3], []], name)
                assert.deepEqual(logs.filter((s) => s.includes('data point')), ['invalid data point: must have value, treated as no data'], name)
                logs = []
                c.close()
            })
            c = null
        })

    })

    describe('屬性預設與標籤名(R08)', function() {

        it('CD1 物件類屬性未給時為空物件', function() {
            let sites = [['WBar', 'opt'], ['WPie', 'opt'], ['WRose', 'opt'], ['WPlot2d', 'options'], ['WSetMulti', 'opt'], ['WSetMulti', 'kpSelectText'], ['WSetOne', 'opt'], ['WSetOne', 'kpSelectText']]
            each(sites, ([name, key]) => {
                mount(name, {}, () => ({}))
                assert.deepEqual([c.child()[key], c.warns], [{}, []], `${name} ${key}`)
                c.close()
            })
            c = null
            //全部元件之物件類屬性皆在上列
            let all = []
            each(['WBar', 'WPie', 'WPlot2d', 'WRose', 'WSetMulti', 'WSetOne'], (name) => {
                each(C[name].props, (p, key) => {
                    if (p.type === Object) all.push(`${name} ${key}`)
                })
            })
            assert.deepEqual(all.sort(), sites.map((v) => v.join(' ')).sort())
        })

        it('CT1 Vue.use 後, README 所列之標籤名皆可解析, 且註冊者皆列於 README', function() {
            let before = Object.keys(Vue.options.components)
            Vue.use(C.WPlotVue)
            let tags = Object.keys(Vue.options.components).filter((k) => !before.includes(k)).sort()
            assert.deepEqual(tags, ['w-bar', 'w-pie', 'w-plot-2d', 'w-rose', 'w-set-multi', 'w-set-one'])
            let readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8')
            let used = [...new Set([...readme.matchAll(/<(w-[a-z0-9-]+)/g)].map((m) => m[1]))].sort()
            assert.deepEqual(used, tags)
            each(used, (tag) => {
                let warns = []
                Vue.config.warnHandler = (msg) => warns.push(msg)
                let vm = new Vue({ render: (h) => h('div', [h(tag, { props: { opt: genOpt(), options: { series: [] } } })]) })
                vm.$mount()
                Vue.config.warnHandler = undefined
                assert.deepEqual([vm.$children.length, warns], [1, []], tag)
                vm.$destroy()
            })
        })

        it('CT2 WPlotVue.vue 為產生器之輸出; 數字後接單一字母者不拆, 其餘依 kebab-case', function() {
            let fd = path.join(root, 'test', '_tmp', 'unit-components')
            let fdCmps = path.join(fd, 'src', 'components')
            let gen = (names) => {
                fs.rmSync(fd, { recursive: true, force: true })
                fs.mkdirSync(fdCmps, { recursive: true })
                each(names, (name) => fs.writeFileSync(path.join(fdCmps, `${name}.vue`), ''))
                let r = spawnSync(process.execPath, [path.join(root, 'toolg', 'gMergeComps.mjs')], { cwd: fd, windowsHide: true, encoding: 'utf8', timeout: 60000 })
                assert.equal(r.status, 0, r.stderr)
                return fs.readFileSync(path.join(fdCmps, 'WPlotVue.vue'), 'utf8')
            }
            try {
                let names = fs.readdirSync(path.join(root, 'src', 'components')).filter((v) => v !== 'WPlotVue.vue').map((v) => v.replace('.vue', ''))
                let lines = (s) => s.split(/\r?\n/)
                assert.deepEqual(lines(gen(names)), lines(fs.readFileSync(path.join(root, 'src', 'components', 'WPlotVue.vue'), 'utf8')))
                let tags = [...gen(['WPlot2d', 'WPlot3dSet', 'WPlot2dx', 'WBar2', 'WMap2Set']).matchAll(/component\('([^']+)'/g)].map((m) => m[1]).sort()
                assert.deepEqual(tags, ['w-bar-2', 'w-map-2-set', 'w-plot-2-dx', 'w-plot-2d', 'w-plot-3d-set'])
            }
            finally {
                fs.rmSync(fd, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 })
                try {
                    fs.rmdirSync(path.dirname(fd))
                }
                catch (err) {} //尚有其他測試檔之中介資料時保留
            }
        })

        it('CT3 示範頁之每個案例皆有案名, 同頁內不重複(案名即範例檔之檔名)', function() {
            let fd = path.join(root, 'src')
            let fns = fs.readdirSync(fd).filter((v) => /^AppZone\w+\.vue$/.test(v))
            assert.ok(fns.length >= 6, `${fns.length}`)
            each(fns, (fn) => {
                let demos = fs.readFileSync(path.join(fd, fn), 'utf8').match(/<demolink\b[\s\S]*?<\/demolink>/g) || []
                assert.ok(demos.length > 0, fn)
                let names = demos.map((s) => (s.match(/:casename="'([^']+)'"/) || [])[1])
                assert.ok(names.every((v) => typeof v === 'string'), `${fn} 有案例缺案名`)
                assert.equal(new Set(names).size, names.length, `${fn} 案名重複`)
            })
        })

    })

})
