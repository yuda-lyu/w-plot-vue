# 回饋

本檔記錄執行工作時發現、需交由自有套件、全域技能或全域設定主責處理之調整提案(一條一列),僅為紀錄與提案,不因此自行修改他套件、全域技能或全域設定.內容以`#N`起首,給定後不變.

| 日期 | 類別 | 對象 | 內容 | 依據 |
|---|---|---|---|---|
| 2026-12-30 | 自有套件 | w-geo-vue | #1 有同形之元件與函數(`WPlot2d.vue`、`getDefAxis`、`getDefChart`、`getDefLegend`、`getDefOpt`、`setLegendLoc`),本輪所修各項可逐條比照查核:①圖例樣式四鍵拼為`legned`起首;②物件型屬性預設寫`() => {}`共8處;③`gMergeComps.mjs`產生之標籤為`w-plot-2-d`;④`WPlot2d`只給組件寬高時圖高固定400;⑤軸標籤之格式函數每次新建,父層重繪即重建圖表.可直接沿用本套件之`labelFormatters.mjs`、`getPlainOpt.mjs`、`WPlot2d.vue`之`optionsEff`、`gMergeComps.mjs`之標籤名規則,與`e2e-setup.mjs`、`loadVue.mjs`、`miniDom.mjs` | w-geo-vue之`src/js/getDefLegend.mjs`(四鍵);`git grep -nE "default: \(\) => \{\}" -- src/components`;`toolg/gMergeComps.mjs`(④⑤由同形程式推得,未於該套件實測) |
| 2026-12-30 | 自有套件 | w-package-tools | #2 `toolg/gMergeComps.mjs`為各`w-*-vue`套件共有之手寫產生器:①`kebabCase`把`2d`拆成`2-d`,元件名含`2d`、`3d`者之標籤與README所寫不符;②以CRLF串接而模板字串為LF,輸出之工作檔為混合換行.建議收為共用函數,一次改齊標籤名規則與換行 | 本套件`toolg/gMergeComps.mjs`;`git ls-files --eol src/components/WPlotVue.vue`於產生後為`w/mixed` |
| 2026-12-30 | 自有套件 | w-package-tools(或w-package-tools-e2e) | #3 `.vue`於node掛載(載入掛鉤、替身、最小DOM)與單檔元件之無頭瀏覽器測試(編譯、攔下請求、收錯誤與警告)於各`w-*-vue`套件各寫一份,建議抽為共用之測試輔助;w-echarts-vue已提同項 | 本套件`test/tools/loadVue.mjs`、`miniDom.mjs`、`e2e-setup.mjs` |
| 2026-12-30 | 自有套件 | wsemi | #4 `getOptReader`之JSDoc建議補一句:讀取器會留存讀過之值,設定物件於兩次讀取間被就地改動者讀到舊值,故不可做成跨計算共用之計算屬性 | 本套件規則帳本R01〈讀取器不可跨計算共用〉;`unit-components`之CR3 |
| 2026-12-30 | 全域技能 | role-coder-for-vue-ui §6 | #5 第1點(父層以物件字面值給屬性)建議補反面:為此改以內容比對者,①交給比對之設定內不得有每次新建之函數;②元件補值而新建之設定須為深複本,與使用端共用內層者,使用端就地改動後新舊內容相等而不更新 | 本套件規則帳本R01之6、R05之2;`e2e-WPlotVue`之E4、E9 |
| 2026-12-30 | 自有套件、全域技能 | (處置,承接 #1～#5) | 皆採:#1 併入 w-geo-vue 之修正輪;#2、#3 立項評估收為共用;#4 於 wsemi 下一次改版補 JSDoc;#5 技能已增補 | 主控 2026-12-30 |
