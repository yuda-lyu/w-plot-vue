import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import rollupFiles from 'w-package-tools/src/rollupFiles.mjs'
import wpw from 'w-playwright'


//e2e-setup: 真瀏覽器(無頭)測試之編譯、啟動與開頁
//- 全部元件由現行 src 之 WPlotVue.vue 以 rollup 編譯至 test/_tmp/<代號>/, 不依賴 ./dist; 環境變數 E2E_SRC_DIR 可改指他版 src, 供確認測試於修正前會失敗
//- 頁面以 setContent 載入本機檔案, 不起伺服器故不占埠; 頁面之一切網路請求皆攔下並記錄, 測試不連網


let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')


//NOTICE, Highcharts 未載入無障礙模組時之固定提示, 與本套件之行為無關; 只放行此則, 其餘警告皆記錄
let NOTICE = 'Highcharts warning: Consider including the "accessibility.js" module'


//buildComponent, 編譯全部元件, 回傳 umd 檔之路徑
async function buildComponent(fdTar) {
    await rollupFiles({
        fns: 'WPlotVue.vue',
        fdSrc: path.join(path.resolve(process.env.E2E_SRC_DIR || path.join(root, 'src')), 'components'),
        fdTar,
        format: 'umd',
        nameDistType: 'kebabCase',
        globals: { 'vue': 'Vue' },
        external: ['vue'],
        targets: 'new',
        bMinify: false,
        bSourcemap: false,
        bLog: false,
    })
    let fp = path.join(fdTar, 'w-plot-vue.umd.js')
    if (!fs.existsSync(fp)) {
        throw new Error('build failed, can not find w-plot-vue.umd.js')
    }
    return fp
}


/**
 * 建立 e2e 測試之執行環境
 *
 * @param {String} name 輸入代號字串，中介資料置於test/_tmp/<代號>/
 * @returns {Object} 回傳物件{timeout,setup,teardown,launch,open}，setup編譯元件，teardown刪除中介資料，launch啟動瀏覽器，
 * open(browser,template,setupInPage)以新分頁開啟宿主頁並掛載父層元件，回傳{page,errors,requests}
 */
function createE2e(name) {
    let fd = path.join(root, 'test', '_tmp', name)
    let fpUmd = ''

    let launch = () => wpw.launchChromium({ headless: true })

    //setup, 先啟動一次瀏覽器, 使無法啟動者於 before 即失敗而不占各案之時限
    let setup = async () => {
        let browser = await launch()
        await browser.close()
        fpUmd = await buildComponent(fd)
    }

    let teardown = () => {
        fs.rmSync(fd, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 })
        try {
            fs.rmdirSync(path.dirname(fd))
        }
        catch (err) {} //尚有其他測試檔之中介資料時保留
    }

    //open, 父層元件之資料與方法以函數傳入頁面執行, 使其函數於頁面內建立
    let open = async (browser, template, setupInPage) => {
        let page = await browser.newPage({ viewport: { width: 1000, height: 800 } })
        let errors = []
        let requests = []
        await page.route('**/*', (route) => {
            requests.push(route.request().url())
            return route.abort()
        })
        page.on('pageerror', (err) => {
            errors.push(`pageerror: ${err.message}`)
        })
        page.on('console', (m) => {
            if ((m.type() === 'error' || m.type() === 'warning') && !m.text().startsWith(NOTICE)) {
                errors.push(`${m.type()}: ${m.text().split('\n')[0]}`)
            }
        })
        await page.setContent('<!doctype html><html><body style="margin:0"><div id="app"></div></body></html>')
        await page.addScriptTag({ path: path.join(root, 'node_modules', 'vue', 'dist', 'vue.js') })
        await page.addScriptTag({ path: fpUmd })
        await page.evaluate((template) => {
            let Vue = window.Vue
            Vue.config.productionTip = false
            Vue.config.devtools = false
            let m = window['w-plot-vue']
            Vue.use(m.default || m)
            window.mountHost = (opt) => {
                window.vm = new Vue({ el: '#app', template, ...opt })
            }
        }, template)
        await page.evaluate(`mountHost((${setupInPage.toString()})())`)
        await frames(page)
        return { page, errors, requests }
    }

    return { timeout: wpw.LAUNCH_HOOK_TIMEOUT_MS, setup, teardown, launch, open }
}


//frames, 等候頁面繪製數個影格
async function frames(page, n = 3) {
    await page.evaluate((n) => new Promise((resolve) => {
        let f = () => {
            if (n-- <= 0) {
                resolve()
                return
            }
            requestAnimationFrame(f)
        }
        f()
    }), n)
}


export {
    createE2e,
    frames
}
