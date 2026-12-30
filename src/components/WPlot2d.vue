<template>
    <div
        :style="`display:inline-block; width:${widthInp}px; min-width:${widthInp}px; height:${heightInp}px; overflow-y:hidden;`"
        v-if="hasOptions"
    >

        <WHighchartsVue
            :options="optionsEff"
        ></WHighchartsVue>

    </div>
</template>

<script>
import get from 'lodash-es/get.js'
import cloneDeep from 'lodash-es/cloneDeep.js'
import isestr from 'wsemi/src/isestr.mjs'
import isenum from 'wsemi/src/isenum.mjs'
import getOptReader from 'wsemi/src/getOptReader.mjs'
import WHighchartsVue from 'w-highcharts-vue/src/components/WHighchartsVue.vue'
import getPlainOpt from '../js/getPlainOpt.mjs'


//OPTIONS_ABSENT, options未給時之預設空物件, 供與使用端給予之空物件區分: 未給者不渲染, 給空物件者渲染
let OPTIONS_ABSENT = Object.freeze({})


//isPercent, 是否為大於0之百分比字串(如'50%'), 只適用於圖高
let isPercent = (v) => isestr(v) && v.endsWith('%') && isenum(v.slice(0, -1), { gt: 0 })


//getRdChart, 取得options.chart之讀取器, 非一般物件之chart視同未給; 讀取器會留存讀過之值, 故各計算屬性每次計算各取一份, 不可共用, 否則就地改動寬高後仍為舊值
let getRdChart = (vo) => getOptReader('w-plot-vue WPlot2d', get(vo, 'options.chart'))


/**
 * @vue-prop {Object} [options={}] 輸入Highcharts設定物件，需有給予才會渲染繪圖，未給或null者不渲染，其chart須為一般物件，非一般物件者(如類別實例)整個視同未給，預設{}
 * @vue-prop {Number} [options.chart.width] 輸入圖寬數字，單位px，須大於0，優先於組件width，亦可給數字字串，未給或無效者(如0、負數、'0x10'、'50%'、'500px'、NaN、Infinity)圖與外框皆使用組件width，不收百分比，預設無
 * @vue-prop {Number} [options.chart.height] 輸入圖高數字，單位px，須大於0，優先於組件height，亦可給數字字串，未給或無效者(如0、負數、'0x10'、'300px'、NaN、Infinity)圖與外框皆使用組件height；給'50%'等大於0之百分比(只適用於height)者由Highcharts依圖寬換算圖高，外框仍使用組件height，預設無
 * @vue-prop {Number} [width=400] 輸入圖寬數字，單位px，須大於0，無效時使用400，預設400
 * @vue-prop {Number} [height=400] 輸入圖高數字，單位px，須大於0，無效時使用400，預設400
 * @vue-computed {Boolean} hasOptions 回傳是否有給予options布林值
 * @vue-computed {Number} widthInp 回傳實際使用之圖寬數字
 * @vue-computed {Number} heightInp 回傳實際使用之圖高數字
 * @vue-computed {Object} optionsEff 回傳實際傳給Highcharts之設定物件，chart之寬高皆可用者為options本身，否則為其複本並補上實際使用之寬高
 */
export default {
    components: {
        WHighchartsVue,
    },
    props: {
        options: {
            type: Object,
            default: () => OPTIONS_ABSENT,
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

        hasOptions: function() {
            let vo = this
            return !!vo.options && vo.options !== OPTIONS_ABSENT
        },

        widthInp: function() {
            //console.log('computed widthInp')

            let vo = this

            //w, 優先使用options內寬度, 其次為組件width
            let wDef = getOptReader('w-plot-vue WPlot2d', vo.$props).num('width', 400, { gt: 0 })
            let w = getRdChart(vo).num('width', wDef, { gt: 0 })

            return w
        },

        heightInp: function() {
            //console.log('computed heightInp')

            let vo = this

            //h, 優先使用options內高度, 其次為組件height
            let hDef = getOptReader('w-plot-vue WPlot2d', vo.$props).num('height', 400, { gt: 0 })
            let h = getRdChart(vo).num('height', hDef, { gt: 0 })

            return h
        },

        //optionsEff, chart之寬高未給或無效者補上實際使用之值, 否則Highcharts會自行取用容器尺寸或轉型而與外框不符
        //圖高為百分比者保留, 由Highcharts依圖寬換算; 百分比只適用於height, Highcharts之width不收百分比(會算成NaN)
        //補值時用深複本而不與options共用內層: 就地改動options內容(如series.push)後, 新舊設定之內容才比得出不同而更新圖表; 不改動使用端給予之物件
        optionsEff: function() {
            let vo = this
            let rdChart = getRdChart(vo)
            let w = rdChart.num('width', null, { gt: 0 })
            let h = rdChart('height', null, (v) => isenum(v, { gt: 0 }) || isPercent(v), 'a positive number or percent')
            if (w !== null && h !== null) {
                return vo.options
            }
            return cloneDeep({
                ...vo.options,
                chart: {
                    ...getPlainOpt(get(vo, 'options.chart')),
                    width: vo.widthInp,
                    height: h !== null ? h : vo.heightInp,
                },
            })
        },

    },
    methods: {

    },
}
</script>

<style scoped>
</style>
