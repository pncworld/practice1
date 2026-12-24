/*--############################################################################
# Filename : MST37_077INS.vue
# Description : 마스터관리 > 테이블POS 메뉴 설명·원산지
#               mstMultilingual lngType 9 요약 설명 / 10 안내 팝업 문구 / 11 영양정보 / 13 원산지
#               언어 0 한국어 / 1 영어 / 2 중국어 / 4 일본어. 글 하나 10,000자 (줄바꿈 포함, 2026-12-23 510자 → 10,000자, 칸 NVARCHAR(MAX))
#               고른 영업그룹 · 매장(lngStoreGroup, lngStoreCode)으로 조회 · 저장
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
        <select v-model="filterMain" class="tp-input w-36" @change="filterSub = ''">
          <option value="">전체</option>
          <option v-for="g in mainGroups" :key="g.GroupCd" :value="String(g.GroupCd)">{{ g.majorGroupNm }}</option>
        </select>
      </div>
      <div class="tp-cond__item">
        <span class="tp-label">중분류</span>
        <select v-model="filterSub" class="tp-input w-36">
          <option value="">전체</option>
          <option v-for="g in subGroupsOfMain" :key="g.sublngMajor + '_' + g.GroupCd" :value="String(g.GroupCd)">
            {{ g.subGroupNm }}
          </option>
        </select>
      </div>
      <div class="tp-cond__item">
        <span class="tp-label">메뉴</span>
        <input v-model="filterText" type="text" class="tp-input w-44" placeholder="메뉴코드 / 메뉴명" />
      </div>
      <label class="tp-check"><input type="checkbox" v-model="filterOnlySet" />입력된 메뉴만</label>    </div>

    <div class="tp-body">
      <!-- 메뉴 목록 -->
      <div class="tp-list">
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-24">메뉴코드</th>
              <th>메뉴명</th>
              <th class="w-12" title="요약 설명">요약</th>
              <th class="w-12" title="안내 팝업 문구">안내</th>
              <th class="w-12" title="원산지">원산지</th>
              <th class="w-12" title="영양정보">영양</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="viewMenus.length === 0">
              <td colspan="6" class="tp-empty">
                {{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}
              </td>
            </tr>
            <tr
              v-for="m in viewMenus"
              :key="m.menuCd"
              class="cursor-pointer"
              :class="{ 'is-selected': cur && cur.menuCd === m.menuCd }"
              @click="pickMenu(m)">
              <td>{{ m.menuCd }}</td>
              <td class="text-left">{{ m.menuNm }}<span v-if="m.inactive" class="tp-off">미사용</span></td>
              <td v-for="t in TYPES" :key="t.type">
                <span v-if="hasText(m.menuCd, t.type)" class="tp-dot">●</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 입력 -->
      <div class="tp-editor">
        <div v-if="!cur" class="tp-empty text-center">왼쪽에서 메뉴를 고르세요.</div>
        <template v-else>
          <div class="tp-editor__head">
            <div class="font-bold">{{ cur.menuCd }} {{ cur.menuNm }}</div>
            <span v-if="dirty" class="tp-changed">저장 전</span>
          </div>
          <div class="tp-tabs">
            <button
              v-for="l in TP_LANGS"
              :key="l.id"
              type="button"
              class="tp-tab"
              :class="{ 'is-active': lang === l.id }"
              @click="lang = l.id">
              {{ l.label }}<span v-if="langHasText(l.id)" class="tp-dot ml-1">●</span>
            </button>
          </div>
          <p class="tp-note mb-2">
            손님이 고른 언어 → 영어 → 한국어 순으로 보입니다. 한국어는 꼭 넣고, 번역은 있는 언어만 넣으면 됩니다.
          </p>

          <!-- 9 요약 설명 -->
          <section class="tp-sec">
            <div class="tp-sec__title">
              요약 설명 <span class="tp-note">메뉴 목록의 메뉴명 아래 최대 2줄 (20~30자 권장)</span>
              <span class="tp-count">{{ ed[lang][9].length }}자</span>
            </div>
            <textarea v-model="ed[lang][9]" rows="2" class="tp-input w-full" :class="{ 'is-error': errOf(9) }"></textarea>
            <div v-if="errOf(9)" class="tp-err">{{ errOf(9) }}</div>
          </section>

          <!-- 10 안내 팝업 -->
          <section class="tp-sec">
            <div class="tp-sec__title">
              안내 팝업 문구 <span class="tp-note">값이 있으면 이 메뉴를 누를 때마다 안내 창이 뜹니다</span>
              <span class="tp-count">{{ ed[lang][10].length }}자</span>
            </div>
            <textarea v-model="ed[lang][10]" rows="3" class="tp-input w-full" :class="{ 'is-error': errOf(10) }"></textarea>
            <div v-if="errOf(10)" class="tp-err">{{ errOf(10) }}</div>
          </section>

          <!-- 13 원산지, 11 영양정보 -->
          <section v-for="t in [13, 11]" :key="t" class="tp-sec">
            <div class="tp-sec__title">
              {{ t === 13 ? "원산지" : "영양정보" }}
              <span class="tp-note">항목을 비우면 표가 아닌 한 줄 안내 글로 보입니다 (이때 값에는 : 를 넣을 수 없음)</span>
              <span class="tp-count">{{ joinRows(ed[lang][t]).length }}자</span>
            </div>
            <div v-for="(r, i) in ed[lang][t]" :key="i" class="tp-kv">
              <input v-model="r.k" type="text" class="tp-input w-40" :placeholder="t === 13 ? '돼지고기(등심)' : '열량'" />
              <span>:</span>
              <input v-model="r.v" type="text" class="tp-input flex-1" :placeholder="t === 13 ? '국내산' : '450kcal'" />
              <button type="button" class="tp-btn tp-btn--sm" @click="moveRow(t, i, -1)" :disabled="i === 0">▲</button>
              <button type="button" class="tp-btn tp-btn--sm" @click="ed[lang][t].splice(i, 1)">삭제</button>
            </div>
            <button type="button" class="tp-btn tp-btn--sm mt-1" @click="ed[lang][t].push({ k: '', v: '' })">+ 줄 추가</button>
            <button
              v-if="lang !== 0 && ed[lang][t].length === 0 && ed[0][t].length > 0"
              type="button"
              class="tp-btn tp-btn--sm mt-1 ml-1"
              @click="ed[lang][t] = ed[0][t].map((x) => ({ k: x.k, v: '' }))">
              한국어 항목 복사
            </button>
            <div v-if="errOf(t)" class="tp-err">{{ errOf(t) }}</div>
          </section>
          <p class="tp-note">원산지·영양정보가 있으면 테마2 주문 팝업에 "원산지·영양정보" 버튼이 생깁니다.</p>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { tpGetText, tpSaveText } from "@/api/master";
import { TP_LANGS, checkTpText, filterTpMenus, isRealStore, loadTpMenus, textStoreOf } from "./MST37_tpCommon";

// 글 하나 최대 길이 (mstMultilingual.strManageName NVARCHAR(MAX), 저장 ASMX MST37_077INS.saveText 와 같은 값)
const TEXT_MAX = 10000;

const TYPES = [
  { type: 9, label: "요약 설명" },
  { type: 10, label: "안내 팝업 문구" },
  { type: 13, label: "원산지" },
  { type: 11, label: "영양정보" },
];
const store = useStore();
const userData = store.state.userData;
const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 매장 · 목록 ---------- */
const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const loadedTextStore = ref(null);
const menus = ref([]);
const mainGroups = ref([]);
const subGroups = ref([]);
const searched = ref(false);
const texts = ref(new Map()); // key `${type}_${menu}_${lang}` → 글

const key = (type, menu, l) => `${type}_${menu}_${l}`;
const hasText = (menu, type) => TP_LANGS.some((l) => (texts.value.get(key(type, menu, l.id)) || "") !== "");

const confirmDiscard = async () => {
  if (!dirty.value) return true;
  const r = await Swal.fire({
    title: "저장하지 않은 변경이 있습니다.",
    text: `${cur.value.menuNm}의 입력 내용을 버릴까요?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "버리기",
    cancelButtonText: "취소",
  });
  return r.isConfirmed;
};

const onStore = (e) => {
  storeCd.value = String(e);
  menus.value = [];
  searched.value = false;
  cur.value = null;
};

const searchButton = async () => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  if (!(await confirmDiscard())) return;
  try {
    store.state.loading = true;
    const ts = textStoreOf(userData, storeCd.value);
    const [menu, res] = await Promise.all([loadTpMenus(groupCd.value, storeCd.value), tpGetText(groupCd.value, ts)]);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "조회 실패");
    menus.value = menu.menus;
    mainGroups.value = menu.mainGroups;
    subGroups.value = menu.subGroups;
    const map = new Map();
    (res.data.text || []).forEach((t) => map.set(key(t.lngType, t.lngMenuCode, t.lngLanguageID), String(t.strText ?? "")));
    texts.value = map;
    loadedTextStore.value = ts;
    searched.value = true;
    if (cur.value) {
      const again = menus.value.find((m) => m.menuCd === cur.value.menuCd);
      cur.value = null;
      if (again) pickMenu(again, true);
    }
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
const viewMenus = computed(() =>
  filterTpMenus(menus.value, { main: filterMain.value, sub: filterSub.value, text: filterText.value }).filter(
    (m) => !filterOnlySet.value || TYPES.some((t) => hasText(m.menuCd, t.type))
  )
);

/* ---------- 편집 ---------- */
const cur = ref(null);
const lang = ref(0);
const blankLang = () => ({ 9: "", 10: "", 11: [], 13: [] });
const ed = reactive({ 0: blankLang(), 1: blankLang(), 2: blankLang(), 4: blankLang() });
const origKey = ref("");

const splitRows = (s) =>
  String(s || "")
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const i = line.indexOf(":");
      return i < 0 ? { k: "", v: line.trim() } : { k: line.slice(0, i).trim(), v: line.slice(i + 1).trim() };
    });
const joinRows = (rows) =>
  rows
    .filter((r) => String(r.k).trim() !== "" || String(r.v).trim() !== "")
    .map((r) => (String(r.k).trim() ? `${String(r.k).trim()}: ${String(r.v).trim()}` : String(r.v).trim()))
    .join("\n");

const finalText = (l, type) => (type === 9 || type === 10 ? String(ed[l][type]).trim() : joinRows(ed[l][type]));
const editorKey = () => TP_LANGS.map((l) => TYPES.map((t) => finalText(l.id, t.type)).join("\u0001")).join("\u0002");
const dirty = computed(() => cur.value !== null && editorKey() !== origKey.value);
const langHasText = (l) => TYPES.some((t) => finalText(l, t.type) !== "");

const pickMenu = async (m, force = false) => {
  if (cur.value && cur.value.menuCd === m.menuCd && !force) return;
  if (!force && !(await confirmDiscard())) return;
  cur.value = m;
  TP_LANGS.forEach((l) => {
    ed[l.id][9] = texts.value.get(key(9, m.menuCd, l.id)) || "";
    ed[l.id][10] = texts.value.get(key(10, m.menuCd, l.id)) || "";
    ed[l.id][11] = splitRows(texts.value.get(key(11, m.menuCd, l.id)));
    ed[l.id][13] = splitRows(texts.value.get(key(13, m.menuCd, l.id)));
  });
  origKey.value = editorKey();
};

const moveRow = (t, i, d) => {
  const list = ed[lang.value][t];
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
};

const errFor = (l, type) => {
  if (type === 11 || type === 13) {
    if (ed[l][type].some((r) => String(r.k).includes(":"))) return "항목에는 : (콜론)을 넣을 수 없습니다. 값에는 넣어도 됩니다.";
    if (ed[l][type].some((r) => String(r.k).trim() === "" && String(r.v).includes(":")))
      return "항목을 비운 줄의 값에는 : (콜론)을 넣을 수 없습니다 (태블릿이 콜론 앞을 항목으로 나눠 보입니다). 항목 칸에 콜론 앞 글을 넣으세요.";
    if (ed[l][type].some((r) => /[\r\n]/.test(r.k + r.v))) return "한 칸에 줄바꿈을 넣을 수 없습니다. 줄을 추가하세요.";
    if (ed[l][type].some((r) => String(r.k).trim() !== "" && String(r.v).trim() === "")) return "항목만 있고 값이 비어 있는 줄이 있습니다. 값을 입력하거나 그 줄을 삭제하세요.";
  }
  return checkTpText(finalText(l, type), { max: TEXT_MAX });
};
const errOf = (type) => errFor(lang.value, type);

/* ---------- 저장 ---------- */
const saveButton = async () => {
  if (!searched.value || !cur.value) return warn("메뉴를 먼저 고르세요.");
  if (!dirty.value) return warn("변경된 사항이 없습니다.");

  for (const l of TP_LANGS) {
    for (const t of TYPES) {
      const msg = errFor(l.id, t.type);
      if (msg) {
        lang.value = l.id;
        return warn(`${l.label} · ${t.label}: ${msg}`);
      }
    }
  }
  const noKo = TYPES.filter((t) => finalText(0, t.type) === "" && TP_LANGS.some((l) => l.id !== 0 && finalText(l.id, t.type) !== ""));
  const r = await Swal.fire({
    title: "저장",
    html:
      `${cur.value.menuNm}의 설명·원산지를 저장하시겠습니까?` +
      (noKo.length
        ? `<br><br><span style="color:#b45309">${noKo.map((t) => t.label).join(", ")}에 한국어가 없습니다. 한국어로 보는 손님에게는 영어가 보이고, 영어도 없으면 아무것도 보이지 않습니다.</span>`
        : ""),
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;

  const rows = [];
  TP_LANGS.forEach((l) => TYPES.forEach((t) => rows.push([t.type, l.id, finalText(l.id, t.type)])));
  try {
    store.state.loading = true;
    const res = await tpSaveText(groupCd.value, loadedTextStore.value, cur.value.menuCd, rows);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    const map = new Map(texts.value);
    rows.forEach(([type, l, text]) => map.set(key(type, cur.value.menuCd, l), text));
    texts.value = map;
    origKey.value = editorKey();
    Swal.fire({ title: "저장 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    Swal.fire({ title: "저장이 실패되었습니다.", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 1rem;
  margin-top: 0.75rem;
}
.tp-list {
  height: 68vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}
.tp-editor {
  height: 68vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
}
.tp-editor__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}
.tp-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid #d1d5db;
  margin-bottom: 0.5rem;
}
.tp-tab {
  padding: 0.35rem 0.9rem;
  border: 1px solid transparent;
  border-bottom: none;
  border-radius: 0.375rem 0.375rem 0 0;
  font-size: 0.875rem;
  color: #4b5563;
}
.tp-tab.is-active {
  border-color: #d1d5db;
  background: #fff;
  color: #111827;
  font-weight: 700;
  margin-bottom: -1px;
}
.tp-sec {
  margin-bottom: 0.9rem;
}
.tp-sec__title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-weight: 700;
  font-size: 0.9rem;
  margin-bottom: 0.3rem;
}
.tp-count {
  margin-left: auto;
  font-weight: 400;
  font-size: 0.75rem;
  color: #6b7280;
}
.tp-kv {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.3rem;
}
.tp-err {
  color: #dc2626;
  font-size: 0.75rem;
  margin-top: 0.2rem;
}
.tp-dot {
  color: #2563eb;
  font-size: 0.65rem;
}
</style>
