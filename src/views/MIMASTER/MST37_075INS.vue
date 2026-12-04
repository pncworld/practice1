/*--############################################################################
# Filename : MST37_075INS.vue
# Description : 마스터관리 > 테이블POS 메뉴 표시 설정
#               slsTabletMenuProperty lngType 1 : 01 맵기(0~5) / 02 태그('1-3', 순서대로) / 03 19세('1') / 05 정가
#               태그 만들기는 MST37_074INS 태그 관리. 테마2 고객 화면에만 보이고 주문·금액에는 영향 없음
# Date : 2026-12-04
################################################################################*/
<template>
  <div class="tp">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
        <button @click="saveButton" class="button save md:w-auto w-14">저장</button>
      </div>
    </div>

    <div class="tp-cond">
      <div class="tp-cond__store">
        <PickStore
          compactSearchBar
          main-name="매장명"
          :hidesub="true"
          :hideAttr="true"
          :compactStoreComboMaxRem="18"
          :storeDropdownMinWidthRem="18"
          dynamicStoreClass3="!w-[8rem]"
          @update:storeGroup="(e) => (groupCd = e)"
          @update:storeCd="onStore"></PickStore>
      </div>
      <div class="tp-cond__item">
        <span class="tp-label">대분류</span>
        <select v-model="filterMain" class="tp-input w-40" @change="filterSub = ''">
          <option value="">전체</option>
          <option v-for="g in mainGroups" :key="g.GroupCd" :value="String(g.GroupCd)">{{ g.majorGroupNm }}</option>
        </select>
      </div>
      <div class="tp-cond__item">
        <span class="tp-label">중분류</span>
        <select v-model="filterSub" class="tp-input w-40">
          <option value="">전체</option>
          <option v-for="g in subGroupsOfMain" :key="g.sublngMajor + '_' + g.GroupCd" :value="String(g.GroupCd)">
            {{ g.subGroupNm }}
          </option>
        </select>
      </div>
      <div class="tp-cond__item">
        <span class="tp-label">메뉴</span>
        <input v-model="filterText" type="text" class="tp-input w-48" placeholder="메뉴코드 / 메뉴명" />
      </div>
      <label class="tp-check"><input type="checkbox" v-model="filterOnlySet" />설정된 메뉴만</label>
    </div>

    <!-- 일괄 적용 -->
    <div class="tp-bulk">
      <span class="font-semibold">선택 {{ checkedCount }}개</span>
      <span class="tp-sep"></span>
      <span class="tp-label">맵기</span>
      <select v-model.number="bulkSpicy" class="tp-input w-24">
        <option v-for="n in SPICY" :key="n" :value="n">{{ n === 0 ? "없음" : n + "단계" }}</option>
      </select>
      <button type="button" class="tp-btn" @click="applyBulk((r) => (r.spicy = bulkSpicy))">적용</button>
      <span class="tp-sep"></span>
      <span class="tp-label">태그</span>
      <select v-model="bulkTag" class="tp-input w-36">
        <option value="">태그 선택</option>
        <option v-for="t in tags" :key="t.code" :value="String(t.code)">{{ t.name }}</option>
      </select>
      <button type="button" class="tp-btn" @click="applyBulkTag(true)">달기</button>
      <button type="button" class="tp-btn" @click="applyBulkTag(false)">빼기</button>
      <span class="tp-sep"></span>
      <span class="tp-label">19세</span>
      <button type="button" class="tp-btn" @click="applyBulk((r) => (r.adult = true))">표시</button>
      <button type="button" class="tp-btn" @click="applyBulk((r) => (r.adult = false))">해제</button>
      <span class="flex-1"></span>
      <span v-if="changedCount > 0" class="tp-changed">변경 {{ changedCount }}개 (저장 전)</span>
    </div>

    <div class="tp-table-wrap">
      <table class="tp-table">
        <thead>
          <tr>
            <th class="w-10"><input type="checkbox" :checked="allChecked" @change="toggleAll($event.target.checked)" /></th>
            <th class="w-28">대분류</th>
            <th class="w-28">중분류</th>
            <th class="w-24">메뉴코드</th>
            <th>메뉴명</th>
            <th class="w-24">판매가</th>
            <th class="w-28">맵기</th>
            <th class="w-16">19세</th>
            <th class="w-32">정가</th>
            <th>태그 (누른 순서대로 표시)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="viewRows.length === 0">
            <td colspan="10" class="tp-empty">
              {{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
            </td>
          </tr>
          <tr v-for="row in viewRows" :key="row.menuCd" :class="{ 'is-changed': isChanged(row), 'is-checked': row.checked }">
            <td><input type="checkbox" v-model="row.checked" /></td>
            <td>{{ row.majorGroupNm }}</td>
            <td>{{ row.subGroupNm }}</td>
            <td>{{ row.menuCd }}</td>
            <td class="text-left">
              {{ row.menuNm }}<span v-if="row.inactive" class="tp-off">미사용</span>
            </td>
            <td class="text-right">{{ formatPrice(row.lngPrice) }}</td>
            <td>
              <select v-model.number="row.spicy" class="tp-input w-24" :class="{ 'is-on': row.spicy > 0 }">
                <option v-for="n in SPICY" :key="n" :value="n">{{ n === 0 ? "-" : n + "단계" }}</option>
              </select>
            </td>
            <td><input type="checkbox" v-model="row.adult" /></td>
            <td>
              <input
                v-model.trim="row.listPrice"
                type="text"
                inputmode="numeric"
                class="tp-input w-28 text-right"
                :class="{ 'is-error': !isTpNumber(row.listPrice) }"
                placeholder="-" />
              <div v-if="listPriceHidden(row)" class="text-[0.7rem] text-amber-600">판매가 이하라 안 보임</div>
            </td>
            <td class="text-left">
              <div class="tp-tags">
                <button
                  v-for="t in tags"
                  :key="t.code"
                  type="button"
                  class="tp-tag"
                  :class="{ 'is-on': row.tags.includes(t.code) }"
                  :title="t.storeOnly ? '이 매장 전용 태그' : '공통 태그'"
                  @click="toggleTag(row, t.code)">
                  <span v-if="row.tags.includes(t.code)" class="tp-tag__no">{{ row.tags.indexOf(t.code) + 1 }}</span>
                  {{ t.name }}
                </button>
                <button
                  v-for="c in unknownTags(row)"
                  :key="'u' + c"
                  type="button"
                  class="tp-tag is-unknown"
                  title="이름이 없는 태그 코드라 태블릿에 보이지 않습니다. 누르면 뺍니다."
                  @click="toggleTag(row, c)">
                  #{{ c }} 이름없음 ✕
                </button>
                <span v-if="tags.length === 0" class="text-xs text-gray-400">등록된 태그가 없습니다 (태그 관리에서 등록)</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="tp-foot">
      전체 {{ rows.length }}개 중 {{ viewRows.length }}개 표시 · 맵기는 고추 아이콘 수, 정가는 판매가보다 클 때만 취소선으로 보입니다 (테마2 고객 화면).
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { tpGetDisplay, tpSaveDisplay } from "@/api/master";
import { filterTpMenus, formatPrice, isRealStore, isTpNumber, loadTpMenus, textStoreOf } from "./MST37_tpCommon";

const SPICY = [0, 1, 2, 3, 4, 5];
const store = useStore();
const userData = store.state.userData;
const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 매장 ---------- */
const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const loadedStoreCd = ref(null);

const onStore = async (e) => {
  const next = String(e);
  if (next === String(storeCd.value)) return;
  storeCd.value = next;
  if (changedCount.value > 0) {
    const r = await Swal.fire({
      title: "저장하지 않은 변경이 있습니다.",
      text: `변경 ${changedCount.value}개를 버릴까요? 취소하면 표는 이전 매장 그대로 두고, 저장도 이전 매장으로 합니다.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "버리기",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) return;
  }
  rows.value = [];
  searched.value = false;
  loadedStoreCd.value = null;
};

/* ---------- 목록 ---------- */
const rows = ref([]);
const tags = ref([]);
const mainGroups = ref([]);
const subGroups = ref([]);
const searched = ref(false);

const parseTags = (s) =>
  String(s || "")
    .split("-")
    .map((x) => Number(x))
    .filter((x) => x > 0);

const searchButton = async () => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  if (changedCount.value > 0) {
    const r = await Swal.fire({
      title: "저장하지 않은 변경이 있습니다.",
      text: `변경 ${changedCount.value}개를 버리고 다시 조회할까요?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "다시 조회",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) return;
  }
  try {
    store.state.loading = true;
    const [menu, res] = await Promise.all([
      loadTpMenus(groupCd.value, storeCd.value),
      tpGetDisplay(groupCd.value, storeCd.value, textStoreOf(userData, storeCd.value)),
    ]);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "메뉴 표시 조회 실패");

    // 공통(그룹) 태그 + 이 매장 태그 (같은 코드면 매장 것)
    tags.value = (res.data.tag || []).map((t) => ({
      code: Number(t.lngTagCode),
      name: t.strName,
      storeOnly: t.strScope === "STORE",
    }));
    mainGroups.value = menu.mainGroups;
    subGroups.value = menu.subGroups;

    const attr = new Map((res.data.menu || []).map((a) => [String(a.lngMenuCode), a]));
    rows.value = menu.menus.map((m) => {
      const a = attr.get(m.menuCd) || {};
      const row = {
        ...m,
        checked: false,
        spicy: Math.min(5, Math.max(0, parseInt(a.strSpicy, 10) || 0)),
        tags: parseTags(a.strTags),
        adult: String(a.strAdult) === "1",
        listPrice: String(a.strListPrice ?? ""),
      };
      row.orig = snapshot(row);
      return row;
    });
    loadedStoreCd.value = storeCd.value;
    searched.value = true;
  } catch (e) {
    Swal.fire({ title: "조회 실패", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 필터 ---------- */
const filterMain = ref("");
const filterSub = ref("");
const filterText = ref("");
const filterOnlySet = ref(false);
const subGroupsOfMain = computed(() =>
  filterMain.value === "" ? subGroups.value : subGroups.value.filter((g) => String(g.sublngMajor) === filterMain.value)
);
const hasValue = (r) => r.spicy > 0 || r.tags.length > 0 || r.adult || String(r.listPrice).trim() !== "";
const viewRows = computed(() =>
  filterTpMenus(rows.value, { main: filterMain.value, sub: filterSub.value, text: filterText.value }).filter(
    (r) => !filterOnlySet.value || hasValue(r)
  )
);

/* ---------- 변경 · 선택 ---------- */
const snapshot = (r) => [r.spicy, r.tags.join("-"), r.adult ? 1 : 0, String(r.listPrice).trim()].join("|");
const isChanged = (r) => snapshot(r) !== r.orig;
const changedCount = computed(() => rows.value.filter(isChanged).length);
const checkedCount = computed(() => rows.value.filter((r) => r.checked).length);
const allChecked = computed(() => viewRows.value.length > 0 && viewRows.value.every((r) => r.checked));
const toggleAll = (on) => viewRows.value.forEach((r) => (r.checked = on));

const tagCodes = computed(() => new Set(tags.value.map((t) => t.code)));
const unknownTags = (row) => row.tags.filter((c) => !tagCodes.value.has(c));
const toggleTag = (row, code) => {
  const i = row.tags.indexOf(code);
  if (i >= 0) row.tags.splice(i, 1);
  else row.tags.push(code);
};
const listPriceHidden = (r) => {
  const v = Number(String(r.listPrice).trim());
  return String(r.listPrice).trim() !== "" && isTpNumber(r.listPrice) && v > 0 && v <= r.lngPrice;
};

const bulkSpicy = ref(1);
const bulkTag = ref("");
const applyBulk = (fn) => {
  const list = rows.value.filter((r) => r.checked);
  if (list.length === 0) return warn("적용할 메뉴를 먼저 체크하세요.");
  list.forEach(fn);
};
const applyBulkTag = (on) => {
  if (bulkTag.value === "") return warn("태그를 선택하세요.");
  const c = Number(bulkTag.value);
  applyBulk((r) => {
    const has = r.tags.includes(c);
    if (on && !has) r.tags.push(c);
    if (!on && has) r.tags.splice(r.tags.indexOf(c), 1);
  });
};

/* ---------- 저장 ---------- */
const saveButton = async () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  const changed = rows.value.filter(isChanged);
  if (changed.length === 0) return warn("변경된 사항이 없습니다.");

  const bad = changed.find((r) => !isTpNumber(r.listPrice));
  if (bad) return warn(`[${bad.menuNm}] 정가는 숫자만 입력하세요. (쉼표·원 없이)`);
  const hidden = changed.filter(listPriceHidden);

  const r = await Swal.fire({
    title: "저장",
    html:
      `메뉴 ${changed.length}개의 표시 설정을 저장하시겠습니까?` +
      (hidden.length
        ? `<br><br><span style="color:#b45309">정가가 판매가 이하인 메뉴 ${hidden.length}개는 저장되지만 태블릿에 정가가 보이지 않습니다.</span>`
        : ""),
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await tpSaveDisplay(
      groupCd.value,
      loadedStoreCd.value,
      changed.map((x) => [x.menuCd, x.spicy || "", x.tags.join("-"), x.adult ? "1" : "", String(x.listPrice).trim()])
    );
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    changed.forEach((x) => (x.orig = snapshot(x)));
    Swal.fire({ title: "저장 되었습니다.", text: `메뉴 ${changed.length}개`, icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    Swal.fire({ title: "저장이 실패되었습니다.", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.tp-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  border-radius: 9999px;
  padding: 0.05rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
  background: #fff;
  color: #9ca3af;
  border: 1px dashed #d1d5db;
}
.tp-tag.is-on {
  color: #e4002b;
  border: 1px solid #e4002b;
}
.tp-tag.is-unknown {
  color: #6b7280;
  border: 1px solid #9ca3af;
  background: #f3f4f6;
}
.tp-tag__no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1rem;
  height: 1rem;
  border-radius: 9999px;
  background: #e4002b;
  color: #fff;
  font-size: 0.65rem;
}
</style>
