import assert from 'node:assert/strict'
import { createE2e, frames } from './tools/e2e-setup.mjs'


//以真瀏覽器(無頭)驗元件: 以現行 src 編譯之全部元件掛載於真父元件, 由畫面上之 svg 與文字判定結果; 無標準圖(圖面由 Highcharts 繪製, 本套件只驗畫出之數量、尺寸、文字與更新時機)
//spec: src/components 各元件之 @vue-prop、@vue-event 說明, README〈用法〉, 規則帳本 R01～R08


describe('e2e WPlotVue', function() {

    let e2e = createE2e('e2e-WPlotVue')
    let browser = null
    let c = null

    before(async function() {
        this.timeout(e2e.timeout)
        await e2e.setup()
    })

    after(function() {
        e2e.teardown()
    })

    afterEach(async function() {
        let t = browser
        browser = null
        c = null
        if (t) {
            await t.close()
        }
    })

    //itc, 每案全新瀏覽器, 並另斷言頁面無錯誤、警告與網路請求
    let itc = (name, f) => {
        it(name, async function() {
            browser = await e2e.launch()
            await f()
            assert.deepEqual(c.errors, [], '頁面不應有錯誤或警告')
            assert.deepEqual(c.requests, [], '頁面不應發出網路請求')
        })
    }

    //open, 開啟宿主頁
    let open = async (template, setupInPage) => {
        c = await e2e.open(browser, `<div>${template}</div>`, setupInPage)
    }

    //charts, 逐圖取畫面上之結果: 圖型、各組畫出之資料形狀數、svg 與外框之寬高、類別軸與數值軸之文字、圖例文字
    let charts = () => c.page.evaluate(() => {
        let texts = (e, s) => Array.from(e.querySelectorAll(s)).map((v) => v.textContent)
        let size = (e) => {
            let r = e.getBoundingClientRect()
            return [r.width, r.height]
        }
        return Array.from(document.querySelectorAll('svg.highcharts-root')).map((svg) => {
            let box = svg.parentNode.closest('[style*="min-width"]')
            return {
                shapes: Array.from(svg.querySelectorAll('.highcharts-series-group > .highcharts-series')).map((g) => g.querySelectorAll('.highcharts-point').length),
                svg: size(svg),
                box: size(box),
                x: texts(svg, '.highcharts-xaxis-labels text'),
                y: texts(svg, '.highcharts-yaxis-labels text'),
                legend: texts(box, '.highcharts-legend-item > span'),
            }
        })
    })

    //chartId, 第一張圖之圖表實例是否仍為先前記下者
    let keep = () => c.page.evaluate(() => {
        window.chartKept = window.Highcharts.charts.filter(Boolean)[0]
    })
    let kept = () => c.page.evaluate(() => {
        let cs = window.Highcharts.charts.filter(Boolean)
        return [cs.length, cs[0] === window.chartKept]
    })

    //act, 於父層執行動作後等候重繪
    let act = async (f) => {
        await c.page.evaluate(f)
        await frames(c.page)
    }

    itc('E1 三種圖型皆畫出: 資料形狀數等於資料筆數, 圖之寬高等於外框', async function() {
        await open(`
            <w-bar :opt="opt"></w-bar>
            <w-bar :opt="{ ...opt, direction: 'horizontal' }"></w-bar>
            <w-pie :opt="{ ...opt, rds: [opt.rds[0]] }"></w-pie>
            <w-rose :opt="opt"></w-rose>
        `, () => ({
            data: () => ({
                opt: { width: 450, height: 320, showLegend: true, keys: ['USA', 'China', 'Brazil'], rds: [{ name: 'Corn', data: { USA: 406, China: 260, Brazil: 107 } }, { name: 'Wheat', data: { USA: 51, China: 136, Brazil: 5 } }] },
            }),
        }))
        let rs = await charts()
        assert.deepEqual(rs.map((r) => r.shapes), [[3, 3], [3, 3], [3], [3, 3]])
        assert.deepEqual(rs.map((r) => [r.svg, r.box]), Array(4).fill([[450, 320], [450, 320]]))
        assert.deepEqual(rs[0].x, ['USA', 'China', 'Brazil'])
        assert.deepEqual(rs[0].legend, ['Corn', 'Wheat'])
    })

    itc('E2 單組模式只畫第一組, 多組模式畫全部; 資料點缺 value 者其餘照畫', async function() {
        await open(`
            <w-set-one v-for="k in ['bar-v-normal', 'pie-normal', 'rose-normal']" :key="k" :keySelect="k" :opt="opt"></w-set-one>
            <w-set-multi :opt="opt"></w-set-multi>
            <w-bar :opt="{ width: 400, height: 300, keys: ['A', 'B', 'C'], rds: [{ name: 'S', data: { A: { color: 'red' }, B: 2, C: { value: 3 } } }] }"></w-bar>
        `, () => ({
            data: () => ({
                opt: { width: 400, height: 300, keys: ['A', 'B'], rds: [{ name: 'S', data: { A: 1, B: 2 } }, { name: 'T', data: { A: 3, B: 4 } }] },
            }),
        }))
        assert.deepEqual((await charts()).map((r) => r.shapes), [[2], [2], [2], [2, 2], [2]])
    })

    itc('E3 WPlot2d 只給組件之寬高時圖等於外框, 改變後亦同; 未給、0 與負數為 400; 圖高為百分比時依圖寬換算', async function() {
        await open(`
            <w-plot-2d :options="{ series: [{ data: [1, 2] }] }" :width="w" :height="h"></w-plot-2d>
            <w-plot-2d :options="{ series: [{ data: [1, 2] }] }"></w-plot-2d>
            <w-plot-2d :options="{ chart: { width: 0, height: -5 }, series: [{ data: [1, 2] }] }"></w-plot-2d>
            <w-bar :opt="{ width: 0, height: 0, keys: ['A'], rds: [{ name: 'S', data: { A: 1 } }] }"></w-bar>
            <w-plot-2d :options="{ chart: { width: 500, height: '50%' }, series: [{ data: [1, 2] }] }"></w-plot-2d>
            <w-plot-2d></w-plot-2d>
        `, () => ({ data: () => ({ w: 500, h: 300 }) }))
        let sizes = async () => (await charts()).map((r) => [r.svg, r.box])
        let same = (w, h) => [[w, h], [w, h]]
        assert.deepEqual(await sizes(), [same(500, 300), same(400, 400), same(400, 400), same(400, 400), [[500, 250], [500, 400]]])
        await act(() => {
            window.vm.w = 350
            window.vm.h = 280
        })
        assert.deepEqual((await sizes())[0], same(350, 280))
    })

    itc('E4 父層以物件字面值給 opt 並重繪 5 次, 圖表為同一個; 改了資料或就地改動者更新', async function() {
        await open(`
            <i>{{n}}</i>
            <w-bar :opt="{ width: 400, height: 300, vDig: 1, barDisplay: 'stackPercent', keys: ['A', 'B'], rds: [{ name: 'S', data: { A: v, B: 2 } }, more] }"></w-bar>
        `, () => ({ data: () => ({ n: 0, v: 1, more: { name: 'T', data: { A: 1, B: 1 } } }) }))
        let ys = () => c.page.evaluate(() => window.Highcharts.charts.filter(Boolean)[0].series.map((s) => s.points.map((p) => p.y)))
        await keep()
        for (let i = 0; i < 5; i++) {
            await act(() => {
                window.vm.n++
            })
        }
        assert.equal(await c.page.innerText('i'), '5')
        assert.deepEqual(await kept(), [1, true])
        await act(() => {
            window.vm.v = 8
        })
        assert.deepEqual([await ys(), await kept()], [[[8, 2], [1, 1]], [1, false]])
        await act(() => {
            window.vm.more.data.B = 5
        })
        assert.deepEqual(await ys(), [[8, 2], [1, 5]])
    })

    itc('E5 使用者自選單選擇圓餅圖後, 父層以物件字面值給 kpSelectText 並重繪 3 次, 圖型與圖表不變; 切回後與原先相同', async function() {
        await open(`
            <i>{{n}}</i>
            <w-set-one @update:keySelect="(k) => log.push(k)" :kpSelectText="{ 'bar-v-normal': 'Bars', 'pie-normal': 'Pie chart' }" :opt="{ width: 400, height: 300, keys: ['A', 'B', 'C'], rds: [{ name: 'S', data: { A: 1, B: 2, C: 3 } }] }"></w-set-one>
        `, () => ({ data: () => ({ n: 0, log: [] }) }))
        let type = () => c.page.evaluate(() => window.Highcharts.charts.filter(Boolean).map((v) => v.options.chart.type))
        let log = () => c.page.evaluate(() => [...window.vm.log])
        let r0 = await charts()
        assert.deepEqual(await type(), ['column'])
        let pick = async (from, to) => {
            await c.page.getByText(from, { exact: true }).click()
            await c.page.getByText(to, { exact: true }).click()
            await c.page.getByText(from, { exact: true }).waitFor({ state: 'hidden' })
            await frames(c.page)
        }
        await pick('Bars', 'Pie chart')
        assert.deepEqual([await type(), await log()], [['pie'], ['pie-normal']])
        await keep()
        for (let i = 0; i < 3; i++) {
            await act(() => {
                window.vm.n++
            })
        }
        assert.deepEqual([await type(), await kept()], [['pie'], [1, true]])
        await pick('Pie chart', 'Bars')
        assert.deepEqual([await type(), await log()], [['column'], ['pie-normal', 'bar-v-normal']])
        assert.deepEqual(await charts(), r0)
    })

    itc('E6 可選清單為空、無資料時不畫圖而無警告, 其後可用即畫出; keySelect 無效者畫第一項', async function() {
        await open(`
            <w-set-one :kpSelectText="kp" keySelect="other" :opt="{ width: 400, height: 300, keys: ['A'], rds }"></w-set-one>
        `, () => ({ data: () => ({ kp: { other: 'x' }, rds: null }) }))
        assert.deepEqual(await charts(), [])
        await act(() => {
            window.vm.kp = { 'pie-normal': 'Pie chart' }
        })
        assert.deepEqual(await charts(), [])
        await act(() => {
            window.vm.rds = [{ name: 'S', data: { A: 1 } }]
        })
        assert.deepEqual((await charts()).map((r) => r.shapes), [[1]])
        assert.equal(await c.page.evaluate(() => window.Highcharts.charts.filter(Boolean)[0].options.chart.type), 'pie')
    })

    itc('E7 vDig 只格式數值軸, softMax 只延伸數值軸; 類別名原樣顯示', async function() {
        await open(`
            <w-bar v-for="d in ['vertical', 'horizontal']" :key="d" :opt="{ ...opt, direction: d }"></w-bar>
            <w-rose :opt="opt"></w-rose>
        `, () => ({
            data: () => ({
                opt: { width: 500, height: 400, vDig: 2, softMax: 10, keys: ['USA', '2020', 'C'], rds: [{ name: 'S', data: { USA: 1.5, 2020: 2, C: 3 } }] },
            }),
        }))
        let rs = await charts()
        assert.deepEqual(rs.slice(0, 2).map((r) => r.x), Array(2).fill(['USA', '2020', 'C']))
        //玫瑰圖之類別軸為環狀, 只比對類別名
        assert.deepEqual(['USA', '2020', 'C'].filter((k) => !rs[2].x.includes(k)), [])
        assert.equal(rs[2].x.includes('2020.00'), false)
        for (let r of rs) {
            assert.ok(r.y.length > 1 && r.y.every((t) => /^\d+\.\d\d$/.test(t)), JSON.stringify(r.y))
            assert.ok(r.y.some((t) => Number(t) === 10), JSON.stringify(r.y))
        }
    })

    itc('E8 名稱與標題依 HTML 規則顯示: 標記生效, 寫成 &lt;、&amp; 者顯示該字元', async function() {
        await open(`
            <w-bar :opt="{ width: 500, height: 300, showLegend: true, xTitle: 'H<sub>2</sub>O', yTitle: '&amp;lt;5 &amp;amp; up', keys: ['A &amp;lt; B'], rds: [{ name: 'S &amp;lt; T', data: { 'A &amp;lt; B': 1 } }] }"></w-bar>
        `, () => ({ data: () => ({}) }))
        let [r] = await charts()
        assert.deepEqual([r.x, r.legend], [['A < B'], ['S < T']])
        let titles = await c.page.evaluate(() => Array.from(document.querySelectorAll('.highcharts-axis-title')).map((e) => [e.textContent, e.querySelectorAll('sub').length]))
        assert.deepEqual(titles.sort(), [['<5 & up', 0], ['H2O', 1]])
    })

    itc('E9 WPlot2d 未給寬高時, 就地加入數據者圖隨之更新', async function() {
        await open(`<w-plot-2d :options="options" :width="400" :height="300"></w-plot-2d>`, () => ({ data: () => ({ options: { chart: { type: 'column' }, series: [{ data: [1, 2] }] } }) }))
        assert.deepEqual((await charts()).map((r) => r.shapes), [[2]])
        await act(() => {
            window.vm.options.series[0].data.push(3)
        })
        assert.deepEqual((await charts()).map((r) => r.shapes), [[3]])
        await act(() => {
            window.vm.options.series.push({ data: [4, 5, 6] })
        })
        assert.deepEqual((await charts()).map((r) => r.shapes), [[3, 3]])
    })

})
