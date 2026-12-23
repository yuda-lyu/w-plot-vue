import fs from 'node:fs'
import module from 'node:module'
import { fileURLToPath } from 'node:url'
import { parse, compileTemplate } from 'vue/compiler-sfc'


//於 node 直接載入本套件 src/components 之 .vue(不起瀏覽器, 不需建置 dist): 以載入掛鉤將 .vue 編成 ESM
//其他套件之 .vue(w-highcharts-vue、w-component-vue)以只收屬性之替身取代, 使測試只驗本套件算出並傳出之值


//REG_STUB, 以替身取代之 .vue
let REG_STUB = /\/node_modules\/(w-highcharts-vue|w-component-vue)\/.+\/([^/]+)\.vue$/


//genStub, 替身: 不宣告 props, 傳入之屬性留於 vnode 之 data.attrs
function genStub(name) {
    return `export default { name: ${JSON.stringify('Stub' + name)}, render: function(h) { return h('div') } }\n`
}


//cvVue, 將單檔元件轉為 ESM 原始碼, 樣式不處理
function cvVue(fp) {
    let source = fs.readFileSync(fp, 'utf8')
    let d = parse({ source, filename: fp })
    let t = compileTemplate({ source: d.template.content, filename: fp })
    if (t.errors.length > 0) {
        throw new Error(`can not compile template of ${fp}: ${t.errors.join('; ')}`)
    }
    let n = d.script.content.split('export default {').length - 1
    if (n !== 1) {
        throw new Error(`can not find the only one "export default {" in ${fp}`)
    }
    let script = d.script.content.replace('export default {', () => 'const __cmp = {')
    return `${script}\n${t.code}\n__cmp.render = render\n__cmp.staticRenderFns = staticRenderFns\nexport default __cmp\n`
}


module.registerHooks({
    load(url, context, nextLoad) {
        if (!url.startsWith('file:') || !url.endsWith('.vue')) {
            return nextLoad(url, context)
        }
        let m = REG_STUB.exec(url)
        let source = m ? genStub(m[2]) : cvVue(fileURLToPath(url))
        return { format: 'module', source, shortCircuit: true }
    },
})


/**
 * 載入本套件之元件
 *
 * @param {String} name 輸入元件檔名字串(不含副檔名)，例如'WBar'
 * @returns {Promise} 回傳Promise，resolve回傳元件設定物件
 */
async function loadVue(name) {
    let r = await import(new URL(`../../src/components/${name}.vue`, import.meta.url).href)
    return r.default
}


export default loadVue
