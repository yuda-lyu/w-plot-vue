<template>
    <div
        style="display:inline-block;"
        v-if="hasOptRose"
    >

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="top"
                :opt="optRose"
            ></slot>
        </div>

        <WPlot2d
            :options="optRose"
        ></WPlot2d>

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="bottom"
                :opt="optRose"
            ></slot>
        </div>

    </div>
</template>

<script>
import get from 'lodash-es/get.js'
// import map from 'lodash-es/map.js'
// import cloneDeep from 'lodash-es/cloneDeep.js'
// import isestr from 'wsemi/src/isestr.mjs'
import iseobj from 'wsemi/src/iseobj.mjs'
import WPlot2d from './WPlot2d.vue'
import genRoseOpt from '../js/genRoseOpt.mjs'
import getPicSize from '../js/getPicSize.mjs'
import getPlainOpt from '../js/getPlainOpt.mjs'


/**
 * @vue-prop {Object} [opt={}] 輸入設定物件，須為一般物件，其內邊界與留白之數值鍵(marginLeft、spacingLeft等)可給數字或數字字串，各鍵給了而無效者取預設，opt為類別實例等非一般物件者整個視同未給，預設{}
 * @vue-prop {Array} [opt.keys=[]] 輸入類別名陣列，預設[]
 * @vue-prop {Array} [opt.rds=[]] 輸入各組數據陣列，各元素為{name,color,data}，data之各鍵為類別名(整個當一個鍵，不解析點號與括號)，值為數字或資料點物件{value,color}，資料點物件缺value者視同該類別無資料，預設[]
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

        hasOptRose: function() {
            //console.log('computed hasOptRose')

            let vo = this

            let b = iseobj(vo.optRose)

            return b
        },

        optRose: function() {
            // console.log('computed optRose')

            let vo = this

            let r = null
            try {
                let rds = get(vo, 'optPlain.rds', [])
                r = genRoseOpt(vo.picWidth, vo.picHeight, vo.ks, rds, vo.optPlain)
            }
            catch (err) {
                console.log(err)
            }

            return r
        },

    },
    methods: {

    }
}
</script>

<style scoped>
</style>
