<template>
    <div
        style="display:inline-block;"
    >

        <div style="padding-bottom:5px;">

            <div style="display:flex; align-items:flex-end;">

                <div :style="``">
                    <slot name="head"></slot>
                </div>

                <div style="display:flex; align-items:center;">

                    <div style="padding-right:10px; font-size:0.85rem; color:#666;">
                        {{textPlotType}}:
                    </div>

                    <WTextSelect
                        :style="`width:${widthSelect}px;`"
                        :paddingStyle="{v:3,h:10}"
                        :borderRadius="4"
                        :items="typeItems"
                        :value="typeSelect"
                        @input="updateTypeSelectAndEmitKeySelect"
                    ></WTextSelect>

                </div>

            </div>

        </div>

        <div
            name="tarp"
            v-if="hasOptTar"
        >

            <component
                :is="cmp"
                :opt="optTar"
            ></component>

        </div>

    </div>
</template>

<script>
import get from 'lodash-es/get.js'
import each from 'lodash-es/each.js'
import find from 'lodash-es/find.js'
import size from 'lodash-es/size.js'
import values from 'lodash-es/values.js'
import isEqual from 'lodash-es/isEqual.js'
import capitalize from 'lodash-es/capitalize.js'
import cloneDeep from 'lodash-es/cloneDeep.js'
import haskey from 'wsemi/src/haskey.mjs'
import iseobj from 'wsemi/src/iseobj.mjs'
import isbol from 'wsemi/src/isbol.mjs'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import WTextSelect from 'w-component-vue/src/components/WTextSelect.vue'
import WBar from './WBar.vue'
import WPie from './WPie.vue'
import WRose from './WRose.vue'
import getPicSize from '../js/getPicSize.mjs'
import getPlainOpt from '../js/getPlainOpt.mjs'


/**
 * @vue-prop {String} [mode='multi'] 輸入模式字串，'one'為單組模式(只畫opt.rds之第一組，可選圓餅圖)，其餘為多組模式，預設'multi'
 * @vue-prop {Object} [opt={}] 輸入設定物件，併入所選圖型之設定後傳給該圖型之元件(WBar、WPie、WRose)，各鍵之規則同該元件，opt為類別實例等非一般物件者整個視同未給，預設{}
 * @vue-prop {Boolean} [opt.showLabels=true] 輸入是否顯示標籤布林值，為barShowLabels、pieShowLabels、roseShowLabels未給或非布林時所用之值，預設true
 * @vue-prop {Boolean} [opt.barShowLabels] 輸入長條圖是否顯示標籤布林值，優先於opt.showLabels，預設無
 * @vue-prop {Boolean} [opt.pieShowLabels] 輸入圓餅圖是否顯示標籤布林值，優先於opt.showLabels，預設無
 * @vue-prop {Boolean} [opt.roseShowLabels] 輸入玫瑰圖是否顯示標籤布林值，優先於opt.showLabels，預設無
 * @vue-prop {Boolean} [opt.showLegend=false] 輸入是否顯示圖例布林值，預設false
 * @vue-prop {Number} [opt.width=400] 輸入圖寬數字，單位px，須大於0，亦可給數字字串，未給或無效者(如0、負數、'0x10'、'50%'、NaN、Infinity)使用400，預設400
 * @vue-prop {Number} [opt.height=400] 輸入圖高數字，單位px，規則同opt.width('50%'、'300px'亦使用400)，預設400
 * @vue-prop {String} [textPlotType='Plot type'] 輸入圖型選單之標題字串，預設'Plot type'
 * @vue-prop {Number} [widthSelect=260] 輸入圖型選單之寬度數字，單位px，預設260
 * @vue-prop {String} [keySelect='bar-v-normal'] 輸入圖型鍵字串，多組模式可為'bar-v-normal'、'bar-v-stack-normal'、'bar-v-stack-percent'、'bar-h-normal'、'bar-h-normal-dense'、'bar-h-stack-normal'、'bar-h-stack-percent'、'rose-normal'，單組模式可為'bar-v-normal'、'bar-h-normal'、'bar-h-normal-dense'、'pie-normal'、'rose-normal'，不在可選清單內者顯示清單之第一項，值改變時改顯示新值，預設'bar-v-normal'
 * @vue-prop {Object} [kpSelectText={}] 輸入圖型鍵與選單文字之對照物件，未給或為空物件者列出全部圖型，否則只列出有給者，皆不屬可選圖型者不畫圖，內容相同之新物件不視為改變，只改文字者不影響目前所選，預設{}
 * @vue-event {String} update:keySelect 使用者選擇圖型時觸發，傳出圖型鍵字串
 */
export default {
    components: {
        WTextSelect,
        WBar,
        WPie,
        WRose,
    },
    props: {
        mode: {
            type: String,
            default: 'multi',
        },
        opt: {
            type: Object,
            default: () => ({}),
        },
        textPlotType: {
            type: String,
            default: 'Plot type',
        },
        widthSelect: {
            type: Number,
            default: 260,
        },
        keySelect: {
            type: String,
            default: 'bar-v-normal',
        },
        kpSelectText: {
            type: Object,
            default: () => ({}),
        },
    },
    data: function() {
        return {

            typeItemsDefOne: [

                {
                    key: 'bar-v-normal',
                    type: 'bar',
                    text: 'Vertical bars',
                    optExt: {},
                },

                {
                    key: 'bar-h-normal',
                    type: 'bar',
                    text: 'Horizontal bars',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                    },
                },
                {
                    key: 'bar-h-normal-dense',
                    type: 'bar',
                    text: 'Horizontal bars with dense',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                        barUseInnerLabelsForHorizontal: true,
                    },
                },

                {
                    key: 'pie-normal',
                    type: 'pie',
                    text: 'Pies',
                    optExt: {},
                },

                {
                    key: 'rose-normal',
                    type: 'rose',
                    text: 'Roses',
                    optExt: {},
                },

            ],

            typeItemsDefMulti: [

                {
                    key: 'bar-v-normal',
                    type: 'bar',
                    text: 'Vertical bars',
                    optExt: {},
                },
                {
                    key: 'bar-v-stack-normal',
                    type: 'bar',
                    text: 'Vertical bars with normal stack',
                    optExt: {
                        barDisplay: 'stackNormal',
                    },
                },
                {
                    key: 'bar-v-stack-percent',
                    type: 'bar',
                    text: 'Vertical bars with percent stack',
                    optExt: {
                        barDisplay: 'stackPercent',
                    },
                },

                {
                    key: 'bar-h-normal',
                    type: 'bar',
                    text: 'Horizontal bars',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                    },
                },
                {
                    key: 'bar-h-normal-dense',
                    type: 'bar',
                    text: 'Horizontal bars with dense',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                        barUseInnerLabelsForHorizontal: true,
                        barGroupWidthRatio: 0.25,
                    },
                },
                {
                    key: 'bar-h-stack-normal',
                    type: 'bar',
                    text: 'Horizontal bars with normal stack',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                        barDisplay: 'stackNormal',
                    },
                },
                {
                    key: 'bar-h-stack-percent',
                    type: 'bar',
                    text: 'Horizontal bars with percent stack',
                    optExt: {
                        direction: 'horizontal',
                        marginLeft: 80,
                        legendPosition: 'bottomright',
                        barDisplay: 'stackPercent',
                    },
                },

                {
                    key: 'rose-normal',
                    type: 'rose',
                    text: 'Roses',
                    optExt: {},
                },

            ],

            typeItems: [],

            keySelectTrans: null,

        }
    },
    watch: {

        //typeItemsNew, 須列於keySelect之前: 同時改變時先換清單, 再依新值選擇
        typeItemsNew: {
            immediate: true,
            handler: function(typeItems) {
                let vo = this

                //check, 父層以物件字面值給kpSelectText時每次重繪皆為新物件, 內容相同者不視為改變
                if (isEqual(typeItems, vo.typeItems)) {
                    return
                }

                //save
                vo.typeItems = typeItems

                //updateTypeSelectByKey, 目前所選仍在新清單內者不變, 否則改為新清單之第一項
                vo.updateTypeSelectByKey(vo.keySelectTrans)

            },
        },

        keySelect: {
            immediate: true,
            handler: function(keySelect) {
                let vo = this

                //updateTypeSelectByKey
                vo.updateTypeSelectByKey(keySelect)

            },
        },

    },
    computed: {

        //optPlain, 非一般物件之opt整個視同未給, 其後只使用此結果
        optPlain: function() {
            let vo = this
            return getPlainOpt(vo.opt)
        },

        typeItemsDef: function() {
            let vo = this
            if (vo.mode === 'one') {
                return vo.typeItemsDefOne
            }
            return vo.typeItemsDefMulti
        },

        typeItemsNew: function() {
            let vo = this

            //typeItems
            let typeItems = []
            if (!iseobj(vo.kpSelectText)) {
                typeItems = vo.typeItemsDef
            }
            else {
                each(vo.typeItemsDef, (v) => {
                    if (!haskey(vo.kpSelectText, v.key)) {
                        return true //跳出換下一個
                    }
                    let text = vo.kpSelectText[v.key]
                    typeItems.push({
                        ...v,
                        text,
                    })
                })
            }
            // console.log('kpSelectText', vo.kpSelectText)
            // console.log('typeItems', typeItems)

            return typeItems
        },

        //typeSelect, 目前所選之圖型, 清單為空時為null
        typeSelect: function() {
            let vo = this
            return find(vo.typeItems, { key: vo.keySelectTrans }) || null
        },

        picWidth: function() {
            let vo = this
            let w = getPicSize(vo.optPlain, 'width')
            return w
        },

        picHeight: function() {
            let vo = this
            let h = getPicSize(vo.optPlain, 'height')
            return h
        },

        ks: function() {
            let vo = this
            let ks = get(vo, 'optPlain.keys', [])
            return ks
        },

        hasOptTar: function() {
            let vo = this
            let b = iseobj(vo.optTar)
            return b
        },

        cmp: function() {
            let vo = this
            if (!vo.typeSelect) {
                return ''
            }
            let type = capitalize(vo.typeSelect.type)
            return `W${type}`
        },

        optTar: function() {
            // console.log('computed optTar')

            let vo = this

            //check
            if (!vo.typeSelect) {
                return null
            }

            //rdOpt, 各鍵給了而無效者取預設
            let rdOpt = getOptReader('w-plot-vue WSetMulti', vo.optPlain)

            //showLabels, 個別鍵優先, 其次為共用鍵
            let showLabels = rdOpt('showLabels', true, isbol, 'a boolean')
            let barShowLabels = rdOpt('barShowLabels', showLabels, isbol, 'a boolean')
            let pieShowLabels = rdOpt('pieShowLabels', showLabels, isbol, 'a boolean')
            let roseShowLabels = rdOpt('roseShowLabels', showLabels, isbol, 'a boolean')

            //showLegend
            let showLegend = rdOpt('showLegend', false, isbol, 'a boolean')

            //rds
            let rds = get(vo, 'optPlain.rds', [])

            //nrds
            let nrds = size(rds)

            //check
            if (nrds === 0) {
                console.log('no data, size(opt.rds)=0')
                return null
            }
            else if (vo.mode === 'one' && nrds > 1) {
                console.log('size(opt.rds)>1')
                rds = [values(rds)[0]]
            }

            //opt, 不改動使用端給予之物件
            let opt = null
            try {
                opt = {
                    ...cloneDeep({
                        ...vo.optPlain,
                        rds,
                    }),
                    ...vo.typeSelect.optExt,
                    barShowLabels,
                    pieShowLabels,
                    roseShowLabels,
                    showLegend,
                }
                // console.log('opt', opt)
            }
            catch (err) {
                console.log(err)
            }

            return opt
        },

    },
    methods: {

        updateTypeSelectByKey: function(keySelect) {
            let vo = this

            //typeSelect, 不在清單內者取清單之第一項
            let typeSelect = find(vo.typeItems, { key: keySelect }) || vo.typeItems[0]

            //save keySelectTrans, 清單為空時保留原值, 待清單有項目時再選
            vo.keySelectTrans = get(typeSelect, 'key', keySelect)

        },

        updateTypeSelectAndEmitKeySelect: function(typeSelect) {
            let vo = this

            //keySelect
            let keySelect = get(typeSelect, 'key', '')
            // console.log('keySelect', keySelect)

            //updateTypeSelectByKey
            vo.updateTypeSelectByKey(keySelect)

            //emit
            vo.$emit('update:keySelect', keySelect)

        },

    },
}
</script>

<style scoped>
</style>
