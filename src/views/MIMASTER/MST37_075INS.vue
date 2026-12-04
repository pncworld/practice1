/*--############################################################################
# Filename : MST37_075INS.vue
# Description : 마스터관리 > 메뉴별 맵기·뱃지 설정
#               (탭오더 관리자 '상품 특성 > 맵기', '뱃지' 이식. 뱃지 만들기는 MST37_074INS 뱃지 관리)
# Date : 2026-12-03
################################################################################*/
<template>
  <div class="mst375">
    <!-- 상단: 화면명 + 버튼 -->
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
        <button @click="saveButton" class="button save md:w-auto w-14">저장</button>
      </div>
    </div>

    <!-- 조회 조건 -->
    <div class="mst375-cond">
      <div class="mst375-cond__store">
        <PickStore
          compactSearchBar
          main-name="매장명"
          :hidesub="true"
          :hideAttr="true"
          :compactStoreComboMaxRem="18"
          :storeDropdownMinWidthRem="18"
          dynamicStoreClass3="!w-[8rem]"
          @update:storeGroup="onGroup"
          @update:storeCd="onStore"></PickStore>
      </div>
      <div class="mst375-cond__item">
        <span class="mst375-cond__label">대분류</span>
        <select v-model="filterMain" class="mst375-input w-40" @change="filterSub = ''">
          <option value="">전체</option>
          <option v-for="g in mainGroups" :key="g.GroupCd" :value="String(g.GroupCd)">{{ g.majorGroupNm }}</option>
        </select>
      </div>
      <div class="mst375-cond__item">
        <span class="mst375-cond__label">중분류</span>
        <select v-model="filterSub" class="mst375-input w-40">
          <option value="">전체</option>
          <option v-for="g in subGroupsOfMain" :key="g.sublngMajor + '_' + g.GroupCd" :value="String(g.GroupCd)">
            {{ g.subGroupNm }}
          </option>
        </select>
      </div>
      <div class="mst375-cond__item">
        <span class="mst375-cond__label">메뉴</span>
        <input v-model="filterText" type="text" class="mst375-input w-48" placeholder="메뉴코드 / 메뉴명" />
      </div>
      <label class="mst375-check">
        <input type="checkbox" v-model="filterOnlySet" />맵기·뱃지 설정된 메뉴만
      </label>
    </div>

    <!-- 일괄 적용 -->
    <div class="mst375-bulk">
      <span class="mst375-bulk__count">선택 {{ checkedCount }}개</span>
      <span class="mst375-bulk__sep"></span>
      <span class="mst375-cond__label">맵기</span>
      <select v-model="bulkSpicy" class="mst375-input w-28">
        <option :value="0">없음</option>
        <option :value="1">1단계</option>
        <option :value="2">2단계</option>
        <option :value="3">3단계</option>
      </select>
      <button type="button" class="mst375-btn" @click="applyBulkSpicy">적용</button>
      <span class="mst375-bulk__sep"></span>
      <span class="mst375-cond__label">뱃지</span>
      <select v-model="bulkBadge" class="mst375-input w-40">
        <option value="">뱃지 선택</option>
        <option v-for="b in badges" :key="b.lngBadgeCode" :value="String(b.lngBadgeCode)">
          {{ b.strName }}{{ b.strDispYN === "N" ? " (비노출)" : "" }}
        </option>
      </select>
      <button type="button" class="mst375-btn" @click="applyBulkBadge(true)">달기</button>
      <button type="button" class="mst375-btn" @click="applyBulkBadge(false)">빼기</button>
      <span class="flex-1"></span>
      <span v-if="changedCount > 0" class="mst375-changed">변경 {{ changedCount }}개 (저장 전)</span>
    </div>

    <!-- 메뉴 목록 -->
    <div class="mst375-table-wrap">
      <table class="mst375-table">
        <thead>
          <tr>
            <th class="w-10">
              <input type="checkbox" :checked="allChecked" @change="toggleAll($event.target.checked)" />
            </th>
            <th class="w-32">대분류</th>
            <th class="w-32">중분류</th>
            <th class="w-28">메뉴코드</th>
            <th>메뉴명</th>
            <th class="w-24">판매가</th>
            <th class="w-32">맵기</th>
            <th>뱃지</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="viewRows.length === 0">
            <td colspan="8" class="mst375-empty">
              {{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
            </td>
          </tr>
          <tr
            v-for="row in viewRows"
            :key="row.menuCd"
            :class="{ 'is-changed': isChanged(row), 'is-checked': row.checked }">
            <td><input type="checkbox" v-model="row.checked" /></td>
            <td>{{ row.majorGroupNm }}</td>
            <td>{{ row.subGroupNm }}</td>
            <td>{{ row.menuCd }}</td>
            <td class="text-left">
              {{ row.menuNm }}
              <span v-if="row.inactive" class="mst375-off">미사용</span>
            </td>
            <td class="text-right">{{ formatPrice(row.lngPrice) }}</td>
            <td>
              <select v-model.number="row.spicy" class="mst375-input w-24" :class="{ 'is-on': row.spicy > 0 }">
                <option :value="0">-</option>
                <option :value="1">1단계</option>
                <option :value="2">2단계</option>
                <option :value="3">3단계</option>
              </select>
            </td>
            <td class="text-left">
              <div class="mst375-badges">
                <button
                  v-for="b in badges"
                  :key="b.lngBadgeCode"
                  type="button"
                  class="mst375-badge"
                  :class="{ 'is-hidden': b.strDispYN === 'N' }"
                  :style="badgeStyle(b, row.badges.includes(Number(b.lngBadgeCode)))"
                  :title="b.strDispYN === 'N' ? '비노출 뱃지' : ''"
                  @click="toggleBadge(row, b.lngBadgeCode)">
                  {{ b.strName }}
                </button>
                <span v-if="badges.length === 0" class="text-xs text-gray-400">
                  등록된 뱃지가 없습니다 (뱃지 관리에서 등록)
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="mst375-foot">
      전체 {{ rows.length }}개 중 {{ viewRows.length }}개 표시 · 뱃지를 누르면 달기/빼기가 바뀝니다.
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
import { getMenuAttrList, getMenuCodeEnroll, getMenuList, saveMenuAttrList } from "@/api/master";

const store = useStore();
const userData = store.state.userData;

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 매장 ---------- */
const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const loadedStoreCd = ref(null); // 지금 표에 있는 데이터의 매장

const onGroup = (e) => {
  groupCd.value = e;
};
const onStore = async (e) => {
  const next = String(e);
  if (next === String(storeCd.value)) return;
  if (changedCount.value > 0) {
    const r = await Swal.fire({
      title: "저장하지 않은 변경이 있습니다.",
      text: `변경 ${changedCount.value}개를 버리고 매장을 바꿀까요? (매장 선택은 이미 바뀌었습니다. 취소하면 표는 이전 매장 그대로 두고, 저장할 때 이전 매장으로 저장합니다.)`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "버리고 바꾸기",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) {
      storeCd.value = next;
      return;
    }
  }
  storeCd.value = next;
  clearTable();
};

/* ---------- 목록 ---------- */
const rows = ref([]);
const badges = ref([]);
const mainGroups = ref([]);
const subGroups = ref([]);
const searched = ref(false);

const clearTable = () => {
  rows.value = [];
  badges.value = [];
  mainGroups.value = [];
  subGroups.value = [];
  loadedStoreCd.value = null;
  searched.value = false;
};

const parseBadges = (s) =>
  String(s || "")
    .split(",")
    .map((x) => Number(x))
    .filter((x) => x > 0);

const searchButton = async () => {
  if (storeCd.value === "-1" || storeCd.value === "" || storeCd.value == null) {
    Swal.fire({ title: "경고", text: "매장을 선택하세요.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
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
    // 메뉴 목록은 메뉴코드관리(MST01_003INS)와 같은 getMenuCodeEnroll, 분류명은 getMenuList
    const [resCode, resMenu, resAttr] = await Promise.all([
      getMenuCodeEnroll(groupCd.value, storeCd.value),
      getMenuList(groupCd.value, storeCd.value),
      getMenuAttrList(groupCd.value, storeCd.value),
    ]);
    if (resAttr.data.RESULT_CD !== "00") throw new Error(resAttr.data.RESULT_NM || "맵기·뱃지 조회 실패");

    const attrMap = new Map();
    (resAttr.data.attr || []).forEach((a) => {
      attrMap.set(String(a.lngMenuCode), { spicy: Number(a.intSpicy) || 0, badges: parseBadges(a.strBadges) });
    });

    badges.value = resAttr.data.badge || [];
    mainGroups.value = resMenu.data.menuGroup || [];
    subGroups.value = resMenu.data.submenuGroup || [];

    const mainNm = new Map(mainGroups.value.map((g) => [String(g.GroupCd), g.majorGroupNm]));
    const subNm = new Map(subGroups.value.map((g) => [String(g.sublngMajor) + "_" + String(g.GroupCd), g.subGroupNm]));

    const seen = new Set();
    rows.value = (resCode.data.MENULIST || [])
      .filter((m) => {
        const k = String(m.lngCode ?? "");
        if (!k || seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .map((m) => {
        const a = attrMap.get(String(m.lngCode)) || { spicy: 0, badges: [] };
        const main = String(m.lngMainGroup ?? "");
        const sub = String(m.lngSubGroup ?? "");
        return {
          menuCd: String(m.lngCode),
          menuNm: m.strName,
          lngPrice: m.lngPrice,
          inactive: ["1", "true"].includes(String(m.blnInactive).toLowerCase()),
          majorGroupCd: main,
          majorGroupNm: mainNm.get(main) ?? main,
          subGroupCd: sub,
          subGroupNm: subNm.get(main + "_" + sub) ?? sub,
          checked: false,
          spicy: a.spicy,
          badges: [...a.badges],
          origSpicy: a.spicy,
          origBadges: [...a.badges].sort((x, y) => x - y).join(","),
        };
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
  filterMain.value === ""
    ? subGroups.value
    : subGroups.value.filter((g) => String(g.sublngMajor) === filterMain.value)
);

const viewRows = computed(() => {
  const t = filterText.value.trim().toLowerCase();
  return rows.value.filter((r) => {
    if (filterMain.value !== "" && r.majorGroupCd !== filterMain.value) return false;
    if (filterSub.value !== "" && r.subGroupCd !== filterSub.value) return false;
    if (t && !r.menuCd.toLowerCase().includes(t) && !String(r.menuNm || "").toLowerCase().includes(t)) return false;
    if (filterOnlySet.value && r.spicy === 0 && r.badges.length === 0) return false;
    return true;
  });
});

/* ---------- 변경 · 선택 ---------- */
const badgeKey = (arr) => [...arr].sort((x, y) => x - y).join(",");
const isChanged = (r) => r.spicy !== r.origSpicy || badgeKey(r.badges) !== r.origBadges;
const changedCount = computed(() => rows.value.filter(isChanged).length);
const checkedCount = computed(() => rows.value.filter((r) => r.checked).length);
const allChecked = computed(() => viewRows.value.length > 0 && viewRows.value.every((r) => r.checked));
const toggleAll = (on) => viewRows.value.forEach((r) => (r.checked = on));

const toggleBadge = (row, code) => {
  const c = Number(code);
  const i = row.badges.indexOf(c);
  if (i >= 0) row.badges.splice(i, 1);
  else row.badges.push(c);
};

const bulkSpicy = ref(1);
const bulkBadge = ref("");
const needChecked = () => {
  if (checkedCount.value === 0) {
    Swal.fire({ title: "경고", text: "적용할 메뉴를 먼저 체크하세요.", icon: "warning", confirmButtonText: "확인" });
    return false;
  }
  return true;
};
const applyBulkSpicy = () => {
  if (!needChecked()) return;
  rows.value.filter((r) => r.checked).forEach((r) => (r.spicy = Number(bulkSpicy.value) || 0));
};
const applyBulkBadge = (on) => {
  if (!needChecked()) return;
  if (bulkBadge.value === "") {
    Swal.fire({ title: "경고", text: "뱃지를 선택하세요.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  const c = Number(bulkBadge.value);
  rows.value
    .filter((r) => r.checked)
    .forEach((r) => {
      const has = r.badges.includes(c);
      if (on && !has) r.badges.push(c);
      if (!on && has) r.badges.splice(r.badges.indexOf(c), 1);
    });
};

/* ---------- 저장 ---------- */
const saveButton = async () => {
  if (!searched.value) {
    Swal.fire({ title: "경고", text: "조회를 먼저 진행해주세요.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  const changed = rows.value.filter(isChanged);
  if (changed.length === 0) {
    Swal.fire({ title: "경고", text: "변경된 사항이 없습니다.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  const r = await Swal.fire({
    title: "저장",
    text: `메뉴 ${changed.length}개의 맵기·뱃지를 저장하시겠습니까?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await saveMenuAttrList(
      groupCd.value,
      loadedStoreCd.value,
      changed.map((x) => x.menuCd),
      changed.map((x) => x.spicy),
      changed.map((x) => badgeKey(x.badges)),
      userData.lngSequence
    );
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    changed.forEach((x) => {
      x.origSpicy = x.spicy;
      x.origBadges = badgeKey(x.badges);
    });
    Swal.fire({ title: "저장 되었습니다.", text: `메뉴 ${changed.length}개`, icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    Swal.fire({ title: "저장이 실패되었습니다.", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 표시 ---------- */
const formatPrice = (v) => String(v ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const badgeStyle = (b, on) => {
  if (!on) return { background: "#ffffff", color: "#9ca3af", border: "1px dashed #d1d5db" };
  const color = b.strColor;
  if (!color || color === "BRAND") {
    return { background: "#374151", color: "#ffffff", border: "1px solid #374151" };
  }
  const light = ["#ffe600", "#FFC0CB", "#FFA500"].includes(color);
  return { background: color, color: light ? "#222222" : "#ffffff", border: "1px solid " + color };
};
</script>

<style scoped>
.mst375-cond {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.5rem;
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
  background: #e5e7eb;
  border-radius: 0.5rem;
}
.mst375-cond__store {
  width: 42rem;
  max-width: 100%;
}
.mst375-cond__item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.mst375-cond__label {
  font-weight: 600;
  white-space: nowrap;
}
.mst375-check {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  white-space: nowrap;
}
.mst375-input {
  height: 2rem;
  border: 1px solid #9ca3af;
  border-radius: 0.375rem;
  padding: 0 0.5rem;
  background: #fff;
  font-size: 0.875rem;
}
.mst375-input.is-on {
  border-color: #dc2626;
  color: #b91c1c;
  font-weight: 600;
}
.mst375-bulk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
}
.mst375-bulk__count {
  font-weight: 600;
}
.mst375-bulk__sep {
  width: 1px;
  height: 1.25rem;
  background: #d1d5db;
  margin: 0 0.25rem;
}
.mst375-btn {
  height: 2rem;
  padding: 0 0.85rem;
  border: 1px solid #9ca3af;
  border-radius: 0.375rem;
  background: #f9fafb;
  white-space: nowrap;
}
.mst375-btn:hover {
  background: #e5e7eb;
}
.mst375-changed {
  color: #b45309;
  font-weight: 600;
}
.mst375-table-wrap {
  margin-top: 0.5rem;
  height: 62vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}
.mst375-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}
.mst375-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f3f4f6;
  padding: 0.6rem 0.5rem;
  font-weight: 600;
  border-bottom: 1px solid #d1d5db;
  white-space: nowrap;
}
.mst375-table td {
  text-align: center;
  padding: 0.4rem 0.5rem;
  border-bottom: 1px solid #f1f5f9;
}
.mst375-table tbody tr:hover {
  background: #f9fafb;
}
.mst375-table tr.is-checked {
  background: #eff6ff;
}
.mst375-table tr.is-changed {
  background: #fffbeb;
}
.mst375-table tr.is-changed td:first-child {
  box-shadow: inset 3px 0 0 #f59e0b;
}
.mst375-empty {
  color: #9ca3af;
  padding: 2.5rem 0 !important;
}
.mst375-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.mst375-badge {
  border-radius: 9999px;
  padding: 0.05rem 0.6rem;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}
.mst375-badge.is-hidden {
  opacity: 0.55;
}
.mst375-off {
  margin-left: 0.35rem;
  padding: 0 0.4rem;
  border-radius: 0.25rem;
  background: #e5e7eb;
  color: #6b7280;
  font-size: 0.7rem;
}
.mst375-foot {
  margin-top: 0.35rem;
  font-size: 0.75rem;
  color: #6b7280;
}
</style>
