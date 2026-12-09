/*--############################################################################
# Filename : MST37_076INS.vue
# Description : 마스터관리 > 테이블POS 주문 조건 설정
#               slsTabletMenuProperty lngType 0 strValue01 최소 주문 수량 (02~07 은 다른 기능이라 건드리지 않음)
#               slsTabletMenuProperty lngType 2 : 01 인분 / 02 필요주문금액 / 03 금액제외 / 04 기준범위
#                                                 06 구매조건(2 한 주문에 1개만, 6 이벤트) / 07 객수기준 / 08 최대수량 / 09 상위메뉴
#               고객 화면에서만 검사 (관리자 태블릿 · POS 주문은 검사 안 함)
#               2026-12-09 상위 메뉴는 태블릿 메뉴 배치(slsKeyMenu_New intPosNo 99 + 묶음 메뉴)에 있는 메뉴만 (가이드 7장)
#                          한 주문에 1개만 + 최소 수량 2 이상 저장 막기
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
      <select v-model="bulkNumField" class="tp-input w-36">
        <option v-for="f in NUM_FIELDS" :key="f.key" :value="f.key">{{ f.label }}</option>
      </select>
      <input v-model.trim="bulkNumValue" type="text" inputmode="numeric" class="tp-input w-24 text-right" placeholder="빈 값=지움" />
      <button type="button" class="tp-btn" @click="applyBulkNum">적용</button>
      <span class="tp-sep"></span>
      <select v-model="bulkChkField" class="tp-input w-40">
        <option v-for="f in CHK_FIELDS" :key="f.key" :value="f.key">{{ f.label }}</option>
      </select>
      <button type="button" class="tp-btn" @click="applyBulkChk(true)">켜기</button>
      <button type="button" class="tp-btn" @click="applyBulkChk(false)">끄기</button>
      <span class="flex-1"></span>
      <span v-if="changedCount > 0" class="tp-changed">변경 {{ changedCount }}개 (저장 전)</span>
    </div>

    <div class="tp-table-wrap">
      <table class="tp-table">
        <thead>
          <tr>
            <th class="w-10"><input type="checkbox" :checked="allChecked" @change="toggleAll($event.target.checked)" /></th>
            <th class="w-24">메뉴코드</th>
            <th>메뉴명</th>
            <th class="w-20">판매가</th>
            <th class="w-20" title="이 수량보다 적게 담으면 주문 버튼에서 막음. 장바구니만 셈">최소 수량</th>
            <th class="w-20" title="한 주문에 담을 수 있는 최대 수량. 인원과 무관">최대 수량</th>
            <th class="w-16" title="이 메뉴 1개가 몇 인분인지. 매장 설정 '주문당 최소 인분'과 함께 쓰임">인분</th>
            <th class="w-28" title="주문금액이 이 금액 이상이어야 이 메뉴를 주문할 수 있음">필요 주문금액</th>
            <th class="w-44" title="필요 주문금액을 무엇으로 셀지">금액 기준</th>
            <th class="w-16" title="이 메뉴 금액은 필요 주문금액 계산에 넣지 않음 (예: 주류)">금액<br />제외</th>
            <th class="w-16" title="한 주문(장바구니)에 1개만">1개만</th>
            <th class="w-16" title="이벤트 메뉴끼리는 테이블당 한 가지만">이벤트</th>
            <th class="w-20" title="n인당 1개. 좌석 인원 ÷ n (이전 주문 포함)">객수 n</th>
            <th class="w-72" title="이 메뉴를 먼저(또는 함께) 주문해야 주문 가능. 리필·추가 사리 등">상위 메뉴</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="viewRows.length === 0">
            <td colspan="14" class="tp-empty">
              {{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
            </td>
          </tr>
          <tr v-for="row in viewRows" :key="row.menuCd" :class="{ 'is-changed': isChanged(row), 'is-checked': row.checked }">
            <td><input type="checkbox" v-model="row.checked" /></td>
            <td>{{ row.menuCd }}</td>
            <td class="text-left">
              {{ row.menuNm }}<span v-if="row.inactive" class="tp-off">미사용</span>
              <div v-if="rowError(row)" class="text-[0.7rem] text-red-600">{{ rowError(row) }}</div>
            </td>
            <td class="text-right">{{ formatPrice(row.lngPrice) }}</td>
            <td><input v-model.trim="row.minQty" v-bind="numAttr(row.minQty, maxError(row) || onlyOneError(row))" /></td>
            <td><input v-model.trim="row.maxQty" v-bind="numAttr(row.maxQty, maxError(row))" /></td>
            <td><input v-model.trim="row.serving" v-bind="numAttr(row.serving)" /></td>
            <td><input v-model.trim="row.needAmt" v-bind="numAttr(row.needAmt)" class="!w-24" /></td>
            <td>
              <select v-model="row.amtScope" class="tp-input w-40" :disabled="!numVal(row.needAmt)">
                <option value="">이전 주문+장바구니</option>
                <option value="1">장바구니만</option>
              </select>
            </td>
            <td><input type="checkbox" v-model="row.excludeAmt" /></td>
            <td><input type="checkbox" v-model="row.onlyOne" /></td>
            <td><input type="checkbox" v-model="row.event" /></td>
            <td><input v-model.trim="row.perPerson" v-bind="numAttr(row.perPerson)" /></td>
            <td>
              <select
                v-model="row.parent"
                class="tp-input w-[17rem]"
                :class="{ 'is-error': parentError(row) }"
                :title="row.parent ? menuLabelOf(row.parent) : ''">
                <option value="">-</option>
                <option v-if="row.parent && !parentOptionsOf(row).some((m) => m.menuCd === row.parent)" :value="row.parent">
                  {{ menuLabelOf(row.parent) }} ({{ placedSet ? "배치에 없음" : "목록에 없음" }})
                </option>
                <option v-for="m in parentOptionsOf(row)" :key="m.menuCd" :value="m.menuCd">
                  {{ m.menuCd }} {{ m.menuNm }}
                </option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="tp-foot">
      전체 {{ rows.length }}개 중 {{ viewRows.length }}개 표시 · 칸에 마우스를 올리면 설명이 나옵니다. 안내 문구는 앱에 들어 있어 따로 입력하지 않습니다.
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
import { tpGetOrder, tpSaveOrder } from "@/api/master";
import { filterTpMenus, formatPrice, isRealStore, isTpNumber, loadTpMenus } from "./MST37_tpCommon";

const NUM_FIELDS = [
  { key: "minQty", label: "최소 수량" },
  { key: "maxQty", label: "최대 수량" },
  { key: "serving", label: "인분" },
  { key: "needAmt", label: "필요 주문금액" },
  { key: "perPerson", label: "객수 n" },
];
const CHK_FIELDS = [
  { key: "excludeAmt", label: "금액 계산 제외" },
  { key: "onlyOne", label: "한 주문에 1개만" },
  { key: "event", label: "이벤트 메뉴" },
];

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
const mainGroups = ref([]);
const subGroups = ref([]);
const searched = ref(false);
const menuMap = computed(() => new Map(rows.value.map((r) => [r.menuCd, r])));
/**
 * 태블릿 메뉴 배치(slsKeyMenu_New intPosNo 99 + 묶음 메뉴)에 있는 메뉴코드 (가이드 7장)
 * null 이면 서버가 아직 예전 판이라 배치 검사를 하지 않음
 */
const placedSet = ref(null);
/** 배치 메뉴 [{ menuCd, menuNm }] (메뉴 목록에 없는 메뉴도 배치돼 있으면 후보가 됨) */
const placedMenus = ref([]);
/** 상위 메뉴 후보 : 메뉴코드 0 은 저장 시 "없음"으로 바뀌므로 뺌. 배치 정보가 있으면 배치 메뉴만 */
const parentOptions = computed(() =>
  (placedSet.value ? placedMenus.value : rows.value).filter((r) => r.menuCd !== "0")
);
/** 행별 상위 메뉴 목록 : 자기 자신은 아예 안 보이게 */
const parentOptionsOf = (row) => parentOptions.value.filter((m) => m.menuCd !== row.menuCd);
const menuLabelOf = (cd) => {
  const m = menuMap.value.get(cd) || placedMenus.value.find((p) => p.menuCd === cd);
  return m ? `${m.menuCd} ${m.menuNm}` : cd;
};

const numVal = (s) => (isTpNumber(s) ? Number(String(s ?? "").trim() || 0) : 0);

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
    const [menu, res] = await Promise.all([loadTpMenus(groupCd.value, storeCd.value), tpGetOrder(storeCd.value)]);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "주문 조건 조회 실패");
    const placed = Array.isArray(res.data.placed) ? res.data.placed : null;
    placedMenus.value = (placed || []).map((a) => ({
      menuCd: String(a.lngMenuCode),
      menuNm: String(a.strMenuName ?? ""),
    }));
    placedSet.value = placed ? new Set(placedMenus.value.map((m) => m.menuCd)) : null;
    mainGroups.value = menu.mainGroups;
    subGroups.value = menu.subGroups;

    const minMap = new Map((res.data.minQty || []).map((a) => [String(a.lngMenuCode), String(a.strMinQty ?? "")]));
    const condMap = new Map((res.data.cond || []).map((a) => [String(a.lngMenuCode), a]));
    rows.value = menu.menus.map((m) => {
      const c = condMap.get(m.menuCd) || {};
      const codes = String(c.strV06 ?? "")
        .split("-")
        .map((x) => x.trim())
        .filter((x) => x !== "");
      const row = {
        ...m,
        checked: false,
        minQty: minMap.get(m.menuCd) ?? "",
        serving: String(c.strV01 ?? ""),
        needAmt: String(c.strV02 ?? ""),
        excludeAmt: String(c.strV03) === "1",
        amtScope: String(c.strV04) === "1" ? "1" : "",
        onlyOne: codes.includes("2"),
        event: codes.includes("6"),
        otherCodes: codes.filter((x) => x !== "2" && x !== "6"), // 예약 코드는 그대로 둠
        perPerson: String(c.strV07 ?? ""),
        maxQty: String(c.strV08 ?? ""),
        parent: String(c.strV09 ?? "").trim(),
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
const hasValue = (r) =>
  numVal(r.minQty) > 0 ||
  numVal(r.maxQty) > 0 ||
  numVal(r.serving) > 0 ||
  numVal(r.needAmt) > 0 ||
  numVal(r.perPerson) > 0 ||
  r.excludeAmt ||
  r.onlyOne ||
  r.event ||
  r.parent !== "";
const viewRows = computed(() =>
  filterTpMenus(rows.value, { main: filterMain.value, sub: filterSub.value, text: filterText.value }).filter(
    (r) => !filterOnlySet.value || hasValue(r)
  )
);

/* ---------- 값 정리 · 검사 ---------- */
const clean = (s) => (numVal(s) > 0 ? String(numVal(s)) : "");
const purchaseCodes = (r) => {
  const set = [...r.otherCodes];
  if (r.onlyOne) set.push("2");
  if (r.event) set.push("6");
  return [...new Set(set)].sort((a, b) => Number(a) - Number(b)).join("-");
};
const toSave = (r) => [
  r.menuCd,
  clean(r.minQty),
  clean(r.serving),
  clean(r.needAmt),
  r.excludeAmt ? "1" : "",
  numVal(r.needAmt) > 0 && r.amtScope === "1" ? "1" : "",
  purchaseCodes(r),
  clean(r.perPerson),
  clean(r.maxQty),
  r.parent,
];
// 숫자가 아닌 값이 들어가면 '변경'으로 잡아 저장 때 막히게 함
const snapshot = (r) =>
  toSave(r).join("|") +
  ["minQty", "maxQty", "serving", "needAmt", "perPerson"].map((k) => (isTpNumber(r[k]) ? "" : "x" + r[k])).join("");
const isChanged = (r) => snapshot(r) !== r.orig;

const numAttr = (v, extraError = false) => ({
  type: "text",
  inputmode: "numeric",
  placeholder: "-",
  class: ["tp-input", "w-16", "text-right", { "is-error": !isTpNumber(v) || extraError }],
});
const maxError = (r) => numVal(r.maxQty) > 0 && numVal(r.minQty) > 0 && numVal(r.maxQty) < numVal(r.minQty);
/** 한 주문에 1개만 = 최대 수량 1 과 같은 제한 (가이드 3.3절). 최소 수량이 2 이상이면 주문할 수 없음 (가이드 7장) */
const onlyOneError = (r) => r.onlyOne && numVal(r.minQty) >= 2;
const parentSelf = (r) => r.parent !== "" && r.parent === r.menuCd;
/** 상위 메뉴가 태블릿 배치에 없음 → 그 메뉴는 주문할 수 없는 메뉴가 됨 (가이드 7장) */
const parentNotPlaced = (r) => r.parent !== "" && !!placedSet.value && !placedSet.value.has(r.parent);
const parentError = (r) => parentSelf(r) || parentNotPlaced(r);
const rowError = (r) => {
  const bad = ["minQty", "maxQty", "serving", "needAmt", "perPerson"].find((k) => !isTpNumber(r[k]));
  if (bad) return "숫자만 입력하세요 (쉼표·단위 없이)";
  if (maxError(r)) return "최대 수량이 최소 수량보다 작으면 주문할 수 없는 메뉴가 됩니다";
  if (onlyOneError(r)) return "한 주문에 1개만인 메뉴는 최소 수량을 2 이상으로 둘 수 없습니다 (주문할 수 없는 메뉴가 됨)";
  if (parentSelf(r)) return "상위 메뉴를 자기 자신으로 지정할 수 없습니다";
  if (parentNotPlaced(r)) return "상위 메뉴가 태블릿 메뉴 배치에 없습니다 (주문할 수 없는 메뉴가 됨)";
  return "";
};

/* ---------- 선택 · 일괄 ---------- */
const changedCount = computed(() => rows.value.filter(isChanged).length);
const checkedCount = computed(() => rows.value.filter((r) => r.checked).length);
const allChecked = computed(() => viewRows.value.length > 0 && viewRows.value.every((r) => r.checked));
const toggleAll = (on) => viewRows.value.forEach((r) => (r.checked = on));

const bulkNumField = ref("minQty");
const bulkNumValue = ref("");
const bulkChkField = ref("excludeAmt");
const checkedRows = () => {
  const list = rows.value.filter((r) => r.checked);
  if (list.length === 0) warn("적용할 메뉴를 먼저 체크하세요.");
  return list;
};
const applyBulkNum = () => {
  if (!isTpNumber(bulkNumValue.value)) return warn("숫자만 입력하세요.");
  checkedRows().forEach((r) => (r[bulkNumField.value] = bulkNumValue.value));
};
const applyBulkChk = (on) => checkedRows().forEach((r) => (r[bulkChkField.value] = on));

/* ---------- 저장 ---------- */
const saveButton = async () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  const changed = rows.value.filter(isChanged);
  if (changed.length === 0) return warn("변경된 사항이 없습니다.");
  const bad = changed.find((r) => rowError(r));
  if (bad) return warn(`[${bad.menuCd} ${bad.menuNm}] ${rowError(bad)}`);

  const r = await Swal.fire({
    title: "저장",
    text: `메뉴 ${changed.length}개의 주문 조건을 저장하시겠습니까?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await tpSaveOrder(groupCd.value, loadedStoreCd.value, changed.map(toSave));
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
.tp-table {
  min-width: 96rem; /* 칸이 많아 좁은 화면에서는 가로 스크롤 */
}
.tp-table td {
  padding: 0.3rem 0.35rem;
}
</style>
