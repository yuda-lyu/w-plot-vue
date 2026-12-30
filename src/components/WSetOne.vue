<template>
    <WSetMulti
        v-bind="{...$props,mode:'one'}"
        v-on="$listeners"
    >
        <template v-slot:head>
            <slot name="head"></slot>
        </template>
    </WSetMulti>
</template>

<script>
import WSetMulti from './WSetMulti.vue'


/**
 * @vue-prop {Object} [opt={}] 輸入設定物件，原樣傳給WSetMulti，規則同WSetMulti之opt，其rds只畫第一組，預設{}
 * @vue-prop {String} [textPlotType='Plot type'] 輸入圖型選單之標題字串，預設'Plot type'
 * @vue-prop {Number} [widthSelect=215] 輸入圖型選單之寬度數字，單位px，預設215
 * @vue-prop {String} [keySelect='bar-v-normal'] 輸入圖型鍵字串，可為'bar-v-normal'、'bar-h-normal'、'bar-h-normal-dense'、'pie-normal'、'rose-normal'，規則同WSetMulti之keySelect，預設'bar-v-normal'
 * @vue-prop {Object} [kpSelectText={}] 輸入圖型鍵與選單文字之對照物件，規則同WSetMulti之kpSelectText，預設{}
 * @vue-event {String} update:keySelect 使用者選擇圖型時觸發，傳出圖型鍵字串
 */
export default {
    components: {
        WSetMulti,
    },
    props: {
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
            default: 215,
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
        }
    },
    computed: {
    },
    methods: {
    },
}
</script>

<style scoped>
</style>
