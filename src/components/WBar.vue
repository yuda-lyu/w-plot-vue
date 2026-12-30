<template>
    <div
        style="display:inline-block;"
        v-if="hasOptBar"
    >

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="top"
                :opt="optBar"
            ></slot>
        </div>

        <div style="position:relative;">

            <WPlot2d
                :options="optBar"
            ></WPlot2d>

            <template v-if="useInnerLabels">
                <div
                    :style="`position:absolute; left:${locLeft}px; top:${tk.y}px; font-family:${hTickLableFontFamily}; font-size:${hTickLableFontSize}; color:${hTickLableColor};`"
                    :key="'ktk-'+ktk"
                    v-for="(tk,ktk) in hTickLabels"
                >
                    {{tk.name}}
                </div>
            </template>

        </div>

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="bottom"
                :opt="optBar"
            ></slot>
        </div>

    </div>
</template>

<script>
import get from 'lodash-es/get.js'
import map from 'lodash-es/map.js'
import size from 'lodash-es/size.js'
// import cloneDeep from 'lodash-es/cloneDeep.js'
// import isestr from 'wsemi/src/isestr.mjs'
import iseobj from 'wsemi/src/iseobj.mjs'
import WPlot2d from './WPlot2d.vue'
import genBarOpt from '../js/genBarOpt.mjs'
import getPicSize from '../js/getPicSize.mjs'
import getPlainOpt from '../js/getPlainOpt.mjs'


/**
 * @vue-prop {Object} [opt={}] 輸入設定物件，須為一般物件，其內邊界與留白之數值鍵(marginLeft、marginLeftShift、space、spacingLeft等)可給數字或數字字串，各鍵給了而無效者取預設，opt為類別實例等非一般物件者整個視同未給，預設{}
 * @vue-prop {Array} [opt.keys=[]] 輸入類別名陣列，預設[]
 * @vue-prop {Array} [opt.rds=[]] 輸入各組數據陣列，各元素為{name,color,data}，data之各鍵為類別名(整個當一個鍵，不解析點號與括號)，值為數字或資料點物件{value,color}，資料點物件缺value者視同該類別無資料，預設[]
 * @vue-prop {Number} [opt.marginLeft] 輸入左邊界數字，單位px，opt.direction為'horizontal'且opt.barUseInnerLabelsForHorizontal為true時不採用(類別名顯示於圖內，左邊界固定為40)，預設無
 * @vue-prop {Number} [opt.width=400] 輸入圖寬數字，單位px，須大於0，亦可給數字字串，未給或無效者(如0、負數、'0x10'、'50%'、NaN、Infinity)使用400，預設400
 * @vue-prop {Number} [opt.height=400] 輸入圖高數字，單位px，規則同opt.width('50%'、'300px'亦使用400)，預設400
 */
export default {
    components: {
        WPlot2d,
    },
    props: {
        opt: {
            type: Object,
            default: () => ({}),
        },
    },
    data: function() {
        return {
        }
    },
    computed: {

        //optPlain, 非一般物件之opt整個視同未給, 其後只使用此結果
        optPlain: function() {
            let vo = this
            return getPlainOpt(vo.opt)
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

        hasOptBar: function() {
            //console.log('computed hasOptBar')

            let vo = this

            let b = iseobj(vo.optBar)

            return b
        },

        optBar: function() {
            // console.log('computed optBar')

            let vo = this

            let r = null
            try {
                let rds = get(vo, 'optPlain.rds', [])
                r = genBarOpt(vo.picWidth, vo.picHeight, vo.ks, rds, vo.optPlain)
            }
            catch (err) {
                console.log(err)
            }

            return r
        },

        useInnerLabels: function() {
            let vo = this
            let b = get(vo, 'optBar.xAxis.labels.enabled') === false //genBarOpt只於橫向且使用內嵌標籤時關閉類別軸標籤, 由其結果判定以使兩處一致
            return b
        },

        locLeft: function() {
            let vo = this
            let r = get(vo, 'optBar.chart.marginLeft', 0)
            return r
        },

        locTop: function() {
            let vo = this
            let r = get(vo, 'optBar.chart.marginTop', 0)
            return r
        },

        locBottom: function() {
            let vo = this
            let r = get(vo, 'optBar.chart.marginBottom', 0)
            return r
        },

        hTickLableFontFamily: function() {
            let vo = this
            let r = get(vo, 'optBar.xAxis.labels.style.fontFamily', '')
            return r
        },

        hTickLableFontSize: function() {
            let vo = this
            let r = get(vo, 'optBar.xAxis.labels.style.fontSize', '')
            return r
        },

        hTickLableColor: function() {
            let vo = this
            let r = get(vo, 'optBar.xAxis.labels.style.color', '')
            return r
        },

        hAxisMin: function() {
            let vo = this
            let r = get(vo, 'optBar.xAxis.min', 0)
            return r
        },

        // hAxisMax: function() {
        //     let vo = this
        //     let r = get(vo, 'optBar.xAxis.max', 0)
        //     return r
        // },

        hTickLabels: function() {
            let vo = this

            //h
            let h = vo.picHeight - vo.locTop - vo.locBottom
            h = Math.max(h, 0)
            // console.log('h', h)

            //n
            let n = size(vo.ks)
            // console.log('n', n)

            //rng
            let rng = n - vo.hAxisMin
            // console.log('rng', rng)

            //yd
            let yd = 0
            if (rng > 0) {
                yd = h / rng
            }
            // console.log('yd', yd)

            //tks
            let tks = map(vo.ks, (v, k) => {
                let y = vo.locTop + yd * (k - vo.hAxisMin)
                return {
                    name: v,
                    y,
                }
            })
            // console.log('tks', tks)

            return tks
        },

    },
    methods: {

    }
}
</script>

<style scoped>
</style>
