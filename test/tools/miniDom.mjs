//miniDom: 供 Vue 於 node 掛載元件之最小 DOM, 只實作 Vue 執行期更新節點所需之操作, 不做版面與事件傳遞
//- 須先於 vue 載入: vue 於載入當下以 window 是否存在決定是否更新節點
//- 用途為以真父元件驗「父層重繪、就地改動、切換」後傳給子元件之值; 真正之繪圖由 e2e 測試以真瀏覽器驗


//genStyle, 樣式物件: 任何樣式名皆視為支援
function genStyle() {
    return new Proxy({}, {
        has: () => true,
        get: (t, k) => {
            if (k === 'setProperty') {
                return (name, v) => {
                    t[name] = v
                }
            }
            return t[k] ?? ''
        },
    })
}


class MiniNode {

    constructor(nodeType, tagName, text = '') {
        this.nodeType = nodeType
        this.tagName = tagName
        this.text = text
        this.parentNode = null
        this.childNodes = []
        this.attrs = {}
        this.style = genStyle()
    }

    get nextSibling() {
        let ns = this.parentNode ? this.parentNode.childNodes : []
        return ns[ns.indexOf(this) + 1] ?? null
    }

    get textContent() {
        return this.nodeType === 1 ? this.childNodes.filter((n) => n.nodeType !== 8).map((n) => n.textContent).join('') : this.text
    }

    set textContent(v) {
        if (this.nodeType !== 1) {
            this.text = String(v)
            return
        }
        this.childNodes = []
        if (v !== '') {
            this.appendChild(new MiniNode(3, undefined, String(v)))
        }
    }

    insertBefore(node, ref) {
        if (node.parentNode) {
            node.parentNode.removeChild(node)
        }
        let i = ref ? this.childNodes.indexOf(ref) : this.childNodes.length
        if (i < 0) {
            throw new Error('can not find the reference node')
        }
        this.childNodes.splice(i, 0, node)
        node.parentNode = this
        return node
    }

    appendChild(node) {
        return this.insertBefore(node, null)
    }

    removeChild(node) {
        let i = this.childNodes.indexOf(node)
        if (i < 0) {
            throw new Error('can not find the child node')
        }
        this.childNodes.splice(i, 1)
        node.parentNode = null
        return node
    }

    setAttribute(k, v) {
        this.attrs[k] = v
    }

    removeAttribute(k) {
        delete this.attrs[k]
    }

    addEventListener() {}

    removeEventListener() {}

}


if (typeof globalThis.window === 'undefined') {
    globalThis.document = {
        createElement: (tag) => new MiniNode(1, String(tag).toUpperCase()),
        createElementNS: (ns, tag) => new MiniNode(1, tag),
        createTextNode: (text) => new MiniNode(3, undefined, String(text)),
        createComment: (text) => new MiniNode(8, undefined, String(text)),
        addEventListener() {},
        removeEventListener() {},
    }
    globalThis.window = {
        navigator: { userAgent: 'node' },
        addEventListener() {},
        removeEventListener() {},
    }
}
