<template>
    <div
        :style="`display:inline-block; width:${widthInp}px; min-width:${widthInp}px; height:${heightInp}px; overflow-y:hidden;`"
        v-if="options"
    >

        <WHighchartsVue
            :options="optionsEff"
        ></WHighchartsVue>

    </div>
</template>

<script>
import get from 'lodash-es/get.js'
import omit from 'lodash-es/omit.js'
import isnum from 'wsemi/src/isnum.mjs'
import isenum from 'wsemi/src/isenum.mjs'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import WHighchartsVue from 'w-highcharts-vue/src/components/WHighchartsVue.vue'


/**
 * @vue-prop {Object} [options={}] 輸入Highcharts設定物件，需有給予才會渲染繪圖，其chart須為一般物件(chart為類別實例或寬高為繼承而來者，外框視同未給寬高)，預設{}
 * @vue-prop {Number} [options.chart.width] 輸入圖寬數字，單位px，優先於組件width，亦可給數字字串，非有效數字(如'0x10'、'50%'、'500px'、NaN、Infinity)時圖與外框皆使用組件width，不收百分比，預設無
 * @vue-prop {Number} [options.chart.height] 輸入圖高數字，單位px，優先於組件height，亦可給數字字串，非有效數字時外框使用組件height，其中'50%'等百分比(只適用於height)仍傳給Highcharts由其依圖寬換算圖高，預設無
 * @vue-prop {Number} [width=400] 輸入圖寬數字，單位px，非有效數字時使用400，預設400
 * @vue-prop {Number} [height=400] 輸入圖高數字，單位px，非有效數字時使用400，預設400
 * @vue-computed {Number} widthInp 回傳實際使用之圖寬數字
 * @vue-computed {Number} heightInp 回傳實際使用之圖高數字
 * @vue-computed {Object} optionsEff 回傳實際傳給Highcharts之設定物件，chart.width給了而非有效數字者，與chart.height像數字而非有效數字者(如'0x10'、Infinity)予以移除，其餘與options相同
 */
export default {
    components: {
        WHighchartsVue,
    },
    props: {
        options: {
            type: Object,
            default: () => {},
        },
        width: {
            type: Number,
            default: 400,
        },
        height: {
            type: Number,
            default: 400,
        },
    },
    data: function() {
        return {
        }
    },
    computed: {

        widthInp: function() {
            //console.log('computed widthInp')

            let vo = this

            //w, 優先使用options內寬度, 其次為組件width
            let wDef = getOptReader('w-plot-vue WPlot2d', vo.$props).num('width', 400)
            let w = getOptReader('w-plot-vue WPlot2d', get(vo, 'options.chart')).num('width', wDef)

            return w
        },

        heightInp: function() {
            //console.log('computed heightInp')

            let vo = this

            //h, 優先使用options內高度, 其次為組件height
            let hDef = getOptReader('w-plot-vue WPlot2d', vo.$props).num('height', 400)
            let h = getOptReader('w-plot-vue WPlot2d', get(vo, 'options.chart')).num('height', hDef)

            return h
        },

        //optionsEff, 圖寬給了而非有效數字者, 與圖高像數字而非有效數字者(如'0x10'、Infinity), 自傳給Highcharts之設定移除, 否則Highcharts會自行轉型而與外框尺寸不符; 其餘原樣傳遞
        //圖高保留'50%'等寫法, 由Highcharts依圖寬換算; 百分比只適用於height, Highcharts之width不收百分比(會算成NaN)
        optionsEff: function() {
            let vo = this
            let chart = get(vo, 'options.chart')
            let w = get(chart, 'width')
            let h = get(chart, 'height')
            let ks = []
            if (w !== undefined && !isenum(w)) {
                ks.push('width')
            }
            if (isnum(h) && !isenum(h)) {
                ks.push('height')
            }
            if (ks.length === 0) {
                return vo.options
            }
            return {
                ...vo.options,
                chart: omit(chart, ks),
            }
        },

    },
    methods: {

    },
}
</script>

<style scoped>
</style>
