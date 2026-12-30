import './miniDom.mjs' //須先於 vue 載入
import fs from 'node:fs'
import module from 'node:module'
import { fileURLToPath } from 'node:url'
import Vue from 'vue'
import { parse, compileTemplate } from 'vue/compiler-sfc'


//於 node 直接載入本套件 src/components 之 .vue(不起瀏覽器, 不需建置 dist): 以載入掛鉤將 .vue 編成 ESM
//其他套件之 .vue(w-highcharts-vue、w-component-vue)以只收屬性之替身取代, 使測試只驗本套件算出並傳出之值
//測試檔之 Vue 一律由本檔取得, 使其於 miniDom 之後載入而能以真父元件掛載


//REG_STUB, 以替身取代之 .vue
let REG_STUB = /\/node_modules\/(w-highcharts-vue|w-component-vue)\/.+\/([^/]+)\.vue$/


//genStub, 替身: 不宣告 props, 傳入之屬性留於 vnode 之 data.attrs
function genStub(name) {
    return `export default { name: ${JSON.stringify('Stub' + name)}, render: function(h) { return h('div') } }\n`
}


//cvVue, 將單檔元件轉為 ESM 原始碼, 樣式不處理; 無模板者(彙整全部元件之 WPlotVue.vue)只取其腳本
function cvVue(fp) {
    let source = fs.readFileSync(fp, 'utf8')
    let d = parse({ source, filename: fp })
    if (!d.template) {
        return d.script.content
    }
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


Vue.config.productionTip = false
Vue.config.devtools = false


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


/**
 * 以真父元件掛載子元件
 *
 * 父元件每次重繪皆重新呼叫genVnodeData，於其內寫物件字面值者即等同模板內之物件字面值(每次重繪皆為新物件)
 *
 * @param {Object} cmp 輸入子元件設定物件
 * @param {Object} data 輸入父元件之響應式資料物件，genVnodeData須取用n使rerender觸發重繪(由本函數代為取用)
 * @param {Function} genVnodeData 輸入函數，傳入父元件實例，回傳子元件之{props,on}
 * @returns {Object} 回傳物件{vm,child,warns,rerender,close}，vm為父元件，child()取得當下之子元件，warns為Vue之警告訊息，rerender()使父元件重繪一次
 */
function mountParent(cmp, data, genVnodeData) {
    let warns = []
    Vue.config.warnHandler = (msg) => {
        warns.push(msg)
    }
    Vue.config.errorHandler = (err) => {
        warns.push(`error: ${err.message}`)
    }
    let vm = new Vue({
        data: () => ({ n: 0, ...data }),
        render: function(h) {
            return h('div', [String(this.n), h(cmp, genVnodeData(this))])
        },
    })
    vm.$mount()
    return {
        vm,
        warns,
        child: () => vm.$children[0],
        rerender: async () => {
            vm.n++
            await vm.$nextTick()
        },
        close: () => {
            vm.$destroy()
            Vue.config.warnHandler = undefined
            Vue.config.errorHandler = undefined
        },
    }
}


/**
 * 自元件往下走訪，取得指定名稱之替身或元件
 *
 * @param {Object} vm 輸入元件實例
 * @param {String} name 輸入元件名稱字串，替身為'Stub'加元件檔名，例如'StubWHighchartsVue'
 * @returns {Array} 回傳元件實例陣列
 */
function findChildren(vm, name) {
    let rs = []
    for (let c of vm.$children) {
        if (c.$options.name === name || c.$options._componentTag === name) {
            rs.push(c)
        }
        rs.push(...findChildren(c, name))
    }
    return rs
}


export {
    Vue,
    mountParent,
    findChildren
}
export default loadVue
