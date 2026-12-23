<template>
    <div
        style="display:inline-block;"
        v-if="hasOptPie"
    >

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="top"
                :opt="optPie"
            ></slot>
        </div>

        <WPlot2d
            :options="optPie"
        ></WPlot2d>

        <div :style="`width:${picWidth}px; max-width:${picWidth}px;`">
            <slot
                name="bottom"
                :opt="optPie"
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
import genPieOpt from '../js/genPieOpt.mjs'
import getPicSize from '../js/getPicSize.mjs'


/**
 * @vue-prop {Object} [opt={}] 輸入設定物件，須為一般物件，其內邊界與留白之數值鍵(marginLeft、space、spacingLeft等)可給數字或數字字串，非有效數字者視同未給，opt為類別實例或該鍵為繼承而來者亦視同未給，預設{}
 * @vue-prop {Number} [opt.width=400] 輸入圖寬數字，單位px，亦可給數字字串，未給或非有效數字者(如'0x10'、'50%'、NaN、Infinity)使用400，預設400
 * @vue-prop {Number} [opt.height=400] 輸入圖高數字，單位px，規則同opt.width('50%'、'300px'亦使用400)，預設400
 */
export default {
    components: {
        WPlot2d,
    },
    props: {
        opt: {
            type: Object,
            default: () => {},
        },
    },
    data: function() {
        return {
        }
    },
    computed: {

        picWidth: function() {
            let vo = this
            let w = getPicSize(vo.opt, 'width')
            return w
        },

        picHeight: function() {
            let vo = this
            let h = getPicSize(vo.opt, 'height')
            return h
        },

        ks: function() {
            let vo = this
            let ks = get(vo, 'opt.keys', [])
            return ks
        },

        hasOptPie: function() {
            //console.log('computed hasOptPie')

            let vo = this

            let b = iseobj(vo.optPie)

            return b
        },

        optPie: function() {
            // console.log('computed optPie')

            let vo = this

            let r = null
            try {
                let rds = get(vo, 'opt.rds', [])
                r = genPieOpt(vo.picWidth, vo.picHeight, vo.ks, rds, vo.opt)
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
