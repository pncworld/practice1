/*--############################################################################
# Filename : MST37_078INS.vue
# Description : 마스터관리 > 테이블POS 추천 그룹
#               그룹 : slsConTable (번호 80001~89999 를 추천 그룹으로 씀. blnMustSel · intMultiple = 0)
#                      2026-12-09 9001 이상 → 80001~89999 변경. 선택연결에 걸린 그룹은 목록에서 빠지고 수정·삭제 막힘(프로시저)
#                      제목 번역은 mstMultilingual lngType 5
#               연결 : slsTabletMenuProperty lngType 3 strValue01~20 (칸 하나에 그룹 하나, 앞 칸부터 화면 순서)
#               slsConChain(선택연결)에는 걸지 않음. 테마2 고객 화면에서만 보임
# Date : 2026-12-04
################################################################################*/
<template>
  <div class="tp">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton()" class="button search md:w-auto w-14">조회</button>
        <button @click="saveLinks" class="button save md:w-auto w-14">저장</button>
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
      <span class="tp-note">
        왼쪽에서 추천 그룹을 만들고, 오른쪽에서 메뉴에 붙인 뒤 위의 저장을 누르세요.
      </span>
    </div>

    <div class="tp-body">
      <!-- ===== 추천 그룹 ===== -->
      <div class="tp-panel">
        <div class="tp-panel__head">
          <span class="font-bold">추천 그룹</span>
          <button type="button" class="tp-btn tp-btn--sm" @click="newGroup">+ 새 그룹</button>
        </div>
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-16">코드</th>
              <th>제목</th>
              <th class="w-14">메뉴</th>
              <th class="w-16">붙인 메뉴</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="groups.length === 0">
              <td colspan="4" class="tp-empty">{{ searched ? "추천 그룹이 없습니다." : "조회 버튼을 눌러 주세요." }}</td>
            </tr>
            <tr
              v-for="g in groups"
              :key="g.code"
              class="cursor-pointer"
              :class="{ 'is-selected': gform.code === g.code }"
              @click="pickGroup(g)">
              <td>{{ g.code }}</td>
              <td class="text-left"><span class="tp-ellipsis" :title="g.ko">{{ g.ko }}</span></td>
              <td>{{ g.menus.length }}</td>
              <td>{{ linkCount(g.code) }}</td>
            </tr>
          </tbody>
        </table>

        <!-- 그룹 입력 -->
        <div v-if="searched" class="tp-gform">
          <div class="font-bold mb-2">{{ gform.code ? `그룹 ${gform.code} 수정` : "새 그룹" }}</div>
          <div v-for="l in TP_LANGS" :key="l.key" class="tp-row">
            <label class="tp-row__label">제목 {{ l.label }}<span v-if="l.key === 'ko'" class="text-red-500"> *</span></label>
            <input
              v-model="gform[l.key]"
              type="text"
              maxlength="50"
              class="tp-input flex-1"
              :placeholder="l.key === 'ko' ? '예) 함께 드시면 좋아요' : '없으면 비워 두세요'" />
          </div>
          <div class="tp-row items-start">
            <label class="tp-row__label">추천 메뉴<br /><span class="tp-note">{{ gform.menus.length }}/21</span></label>
            <div class="flex-1">
              <div v-for="(mc, i) in gform.menus" :key="mc + '_' + i" class="tp-mrow">
                <span class="w-6 text-gray-500">{{ i + 1 }}</span>
                <span class="flex-1 min-w-0 truncate" :title="menuLabel(mc)">{{ menuLabel(mc) }}</span>
                <span v-if="hiddenReason(mc)" class="tp-warn" :title="'태블릿에서 숨겨집니다: ' + hiddenReason(mc)">
                  숨겨짐: {{ hiddenReason(mc) }}
                </span>
                <button type="button" class="tp-btn tp-btn--sm" :disabled="i === 0" @click="moveMenu(i, -1)">▲</button>
                <button type="button" class="tp-btn tp-btn--sm" @click="gform.menus.splice(i, 1)">빼기</button>
              </div>
              <div class="flex gap-1 mt-1">
                <select v-model="addMenuCd" class="tp-input flex-1">
                  <option value="">메뉴 고르기</option>
                  <option v-for="m in menus" :key="m.menuCd" :value="m.menuCd" :disabled="gform.menus.includes(m.menuCd)">
                    {{ m.menuCd }} {{ m.menuNm }}{{ hiddenReason(m.menuCd) ? ` (숨겨짐: ${hiddenReason(m.menuCd)})` : "" }}
                  </option>
                </select>
                <button type="button" class="tp-btn" @click="addMenu">추가</button>
              </div>
            </div>
          </div>
          <div class="flex gap-2 justify-end mt-3">
            <button v-if="gform.code" type="button" class="tp-btn" @click="deleteGroup">그룹 삭제</button>
            <button type="button" class="tp-btn tp-btn--primary" @click="saveGroup">그룹 저장</button>
          </div>
          <ul class="tp-help">
            <li>필요 주문금액 · 상위 메뉴 · 이벤트 메뉴 · 안내 팝업 문구가 있는 메뉴는 넣어도 태블릿에 보이지 않습니다.</li>
            <li>태블릿 메뉴 화면에 배치되지 않은 메뉴도 보이지 않습니다 (이 화면에서는 검사하지 않음, 테이블POS 메뉴 등록 관리 화면에서 확인).</li>
            <li>옵션이 있는 메뉴는 손님이 옵션을 골라 담고, 고른 수량만큼 별도 메뉴로 담깁니다.</li>
            <li>한 메뉴에 붙인 그룹끼리 같은 메뉴가 있으면 앞 그룹에만 보이고, 보이는 메뉴가 없는 그룹은 나오지 않습니다.</li>
            <li>추천 그룹은 선택연결(선택메뉴 등록)에 걸지 마세요. 걸면 POS 선택 창에 나오고 일반 옵션으로 주문됩니다.</li>
          </ul>
        </div>
      </div>

      <!-- ===== 메뉴에 붙이기 ===== -->
      <div class="tp-panel">
        <div class="tp-panel__head">
          <span class="font-bold">메뉴에 붙이기</span>
          <input v-model="filterText" type="text" class="tp-input w-44" placeholder="메뉴코드 / 메뉴명" />
          <label class="tp-check text-sm"><input type="checkbox" v-model="filterOnlySet" />붙인 메뉴만</label>
          <span class="flex-1"></span>
          <span v-if="changedCount > 0" class="tp-changed">변경 {{ changedCount }}개 (저장 전)</span>
        </div>
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-24">메뉴코드</th>
              <th class="w-48">메뉴명</th>
              <th>추천 그룹 (앞부터 화면 순서, 최대 20개)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="viewRows.length === 0">
              <td colspan="3" class="tp-empty">{{ searched ? "조회된 메뉴가 없습니다." : "매장을 고르고 조회 버튼을 눌러 주세요." }}</td>
            </tr>
            <tr v-for="row in viewRows" :key="row.menuCd" :class="{ 'is-changed': isChanged(row) }">
              <td>{{ row.menuCd }}</td>
              <td class="text-left">{{ row.menuNm }}<span v-if="row.inactive" class="tp-off">미사용</span></td>
              <td class="text-left">
                <div class="flex flex-wrap items-center gap-1">
                  <span
                    v-for="(gc, i) in row.groups"
                    :key="gc"
                    class="tp-chip"
                    :class="{ 'is-missing': !groupMap.has(gc) }"
                    :title="overlapOf(row, i).length ? '앞 그룹에 있어 이 그룹에서 빠지는 메뉴: ' + overlapOf(row, i).map(menuLabel).join(', ') : groupMap.get(gc)?.ko ?? ''">
                    {{ i + 1 }}. <span class="tp-ellipsis">{{ groupMap.get(gc)?.ko ?? gc + " (없는 그룹)" }}</span>
                    <span v-if="overlapOf(row, i).length" class="tp-warn">겹침 {{ overlapOf(row, i).length }}</span>
                    <button type="button" class="ml-1" title="빼기" @click="row.groups.splice(i, 1)">✕</button>
                  </span>
                  <select
                    v-if="row.groups.length < 20 && groups.length > row.groups.length"
                    class="tp-input w-36 !h-7"
                    value=""
                    @change="
                      addLink(row, $event.target.value);
                      $event.target.value = '';
                    ">
                    <option value="">+ 그룹 붙이기</option>
                    <option v-for="g in groups" :key="g.code" :value="g.code" :disabled="row.groups.includes(g.code)">
                      {{ g.ko }}
                    </option>
                  </select>
                  <span v-if="selfIncluded(row)" class="tp-warn">자기 자신은 추천에서 빠짐</span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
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
import { tpDeleteGroup, tpGetGroups, tpSaveGroup, tpSaveLinks } from "@/api/master";
import { TP_LANGS, checkTpText, filterTpMenus, isRealStore, loadTpMenus, textStoreOf } from "./MST37_tpCommon";

const store = useStore();
const userData = store.state.userData;
const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });
const fail = (title, e) => Swal.fire({ title, text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 매장 · 조회 ---------- */
const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const loaded = ref({ store: null, groupStore: null });
const menus = ref([]);
const groups = ref([]);
const hidden = ref(new Map()); // 메뉴코드 → 숨겨지는 이유
const rows = ref([]);
const searched = ref(false);

const menuMap = computed(() => new Map(menus.value.map((m) => [m.menuCd, m])));
const groupMap = computed(() => new Map(groups.value.map((g) => [String(g.code), g])));
const menuLabel = (mc) => {
  const m = menuMap.value.get(String(mc));
  return m ? `${m.menuCd} ${m.menuNm}` : `${mc} (메뉴 목록에 없음)`;
};
const hiddenReason = (mc) => {
  const k = String(mc);
  const why = [];
  // 이 그룹을 붙인 메뉴 자신은 그 메뉴에서 빠짐 (2-7)
  const code = String(gform.value.code || "");
  if (code && rows.value.find((r) => r.menuCd === k)?.groups.includes(code)) why.push("이 그룹을 붙인 메뉴 자신(그 메뉴에서는 빠짐)");
  if (hidden.value.get(k)) why.push(hidden.value.get(k));
  return why.join(", ");
};

const onStore = async (e) => {
  const next = String(e);
  if (next === String(storeCd.value)) return;
  storeCd.value = next;
  if (changedCount.value > 0) {
    const r = await Swal.fire({
      title: "저장하지 않은 연결이 있습니다.",
      text: `변경 ${changedCount.value}개를 버릴까요? 취소하면 표는 이전 매장 그대로 둡니다.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "버리기",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) return;
  }
  rows.value = [];
  groups.value = [];
  searched.value = false;
};

const searchButton = async (keepChanges = false) => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  if (!keepChanges && changedCount.value > 0) {
    const r = await Swal.fire({
      title: "저장하지 않은 연결이 있습니다.",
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
    const gs = textStoreOf(userData, storeCd.value);
    const [menu, res] = await Promise.all([loadTpMenus(groupCd.value, storeCd.value), tpGetGroups(groupCd.value, gs, storeCd.value)]);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "조회 실패");
    menus.value = menu.menus;

    const names = new Map();
    (res.data.groupName || []).forEach((n) => {
      const lang = TP_LANGS.find((l) => l.id === Number(n.lngLanguageID));
      if (!lang) return;
      if (!names.has(String(n.lngCode))) names.set(String(n.lngCode), {});
      names.get(String(n.lngCode))[lang.key] = n.strManageName ?? "";
    });
    groups.value = (res.data.group || []).map((g) => {
      const n = names.get(String(g.lngCode)) || {};
      const ms = [];
      for (let i = 1; i <= 21; i++) {
        const v = Number(g["m" + i]) || 0;
        if (v > 0) ms.push(String(v));
      }
      return { code: String(g.lngCode), ko: g.strName ?? "", en: n.en ?? "", zh: n.zh ?? "", ja: n.ja ?? "", menus: ms };
    });

    const h = new Map();
    (res.data.hidden || []).forEach((x) => {
      const k = String(x.lngMenuCode);
      h.set(k, h.has(k) ? h.get(k) + ", " + x.strReason : x.strReason);
    });
    hidden.value = h;

    const linkMap = new Map(
      (res.data.link || []).map((l) => {
        const gsList = [];
        for (let i = 1; i <= 20; i++) {
          const v = String(l["v" + String(i).padStart(2, "0")] ?? "").trim();
          if (/^\d+$/.test(v) && Number(v) > 0) gsList.push(String(Number(v)));
        }
        return [String(l.lngMenuCode), gsList];
      })
    );
    const prev = new Map(rows.value.map((r) => [r.menuCd, r]));
    rows.value = menus.value.map((m) => {
      const saved = linkMap.get(m.menuCd) || [];
      const p = keepChanges ? prev.get(m.menuCd) : null;
      return { ...m, groups: p ? [...p.groups] : [...saved], orig: saved.join(",") };
    });
    loaded.value = { store: storeCd.value, groupStore: gs };
    searched.value = true;

    const cur = groups.value.find((g) => g.code === String(gform.value.code));
    gform.value = cur ? cloneGroup(cur) : emptyGroup();
  } catch (e) {
    fail("조회 실패", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 그룹 편집 ---------- */
const emptyGroup = () => ({ code: "", ko: "", en: "", zh: "", ja: "", menus: [] });
const cloneGroup = (g) => ({ ...g, menus: [...g.menus] });
const gform = ref(emptyGroup());
const addMenuCd = ref("");

const pickGroup = (g) => {
  gform.value = cloneGroup(g);
  gAck.value = new Set();
};
const newGroup = () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  gform.value = emptyGroup();
};
/* 그룹 f 를 붙인 메뉴에서 다른 그룹과 겹치는 메뉴 (1-4) */
const gAck = ref(new Set());
const groupClashes = (f, only = f.menus) => {
  const out = [];
  if (!f.code) return out;
  rows.value
    .filter((r) => r.groups.includes(String(f.code)))
    .forEach((r) =>
      r.groups.forEach((other) => {
        if (other === String(f.code)) return;
        const both = only.filter((x) => (groupMap.value.get(other)?.menus || []).includes(x));
        if (both.length)
          out.push({
            keys: both.map((x) => `${r.menuCd}|${other}|${x}`),
            text: `${r.menuNm}: '${groupMap.value.get(other)?.ko ?? other}'와 ${both.map(menuLabel).join(", ")}`,
          });
      })
    );
  return out;
};
const askClash = async (clash, tail, confirmButtonText) =>
  (
    await Swal.fire({
      title: "같은 메뉴에 붙은 다른 그룹과 겹칩니다",
      text:
        clash.slice(0, 5).map((c) => c.text).join(" / ") +
        (clash.length > 5 ? ` 외 ${clash.length - 5}건` : "") +
        ". 같은 메뉴는 앞 그룹에만 보이고 뒤 그룹에서는 빠집니다. " + tail,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText,
      cancelButtonText: "취소",
    })
  ).isConfirmed;
const addMenu = async () => {
  if (!addMenuCd.value) return;
  if (gform.value.menus.includes(addMenuCd.value)) return warn("이미 넣은 메뉴입니다. 같은 메뉴는 한 번만 넣을 수 있습니다.");
  if (gform.value.menus.length >= 21) return warn("추천 메뉴는 21개까지 넣을 수 있습니다.");
  const clash = groupClashes(gform.value, [addMenuCd.value]);
  if (clash.length) {
    if (!(await askClash(clash, "그래도 넣을까요?", "넣기"))) return;
    clash.forEach((c) => c.keys.forEach((k) => gAck.value.add(k)));
  }
  gform.value.menus.push(addMenuCd.value);
  addMenuCd.value = "";
};
const moveMenu = (i, d) => {
  const list = gform.value.menus;
  const j = i + d;
  if (j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
};

const saveGroup = async () => {
  const f = gform.value;
  if (!String(f.ko).trim()) return warn("제목(한국어)을 입력하세요.");
  for (const l of TP_LANGS) {
    const msg = checkTpText(f[l.key], { max: 50 });
    if (msg) return warn(`제목 ${l.label}: ${msg}`);
  }
  if (f.menus.length === 0) return warn("추천 메뉴를 하나 이상 넣으세요.");
  if (new Set(f.menus).size !== f.menus.length) return warn("같은 메뉴가 두 번 들어 있습니다. 한 번만 넣으세요.");
  // 1-4 이 그룹을 붙인 메뉴에서 다른 그룹과 메뉴가 겹치면 알림 (넣을 때 이미 알린 것은 빼고)
  const clash = groupClashes(f).filter((c) => c.keys.some((k) => !gAck.value.has(k)));
  if (clash.length && !(await askClash(clash, "그래도 저장할까요?", "저장"))) return;
  const allHidden = f.menus.every((mc) => hidden.value.get(String(mc)));
  if (allHidden) {
    const r = await Swal.fire({
      title: "모든 메뉴가 숨겨집니다",
      text: "이 그룹의 메뉴가 전부 태블릿에서 숨겨지는 메뉴라 그룹이 보이지 않습니다. 그래도 저장할까요?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "저장",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) return;
  }
  try {
    store.state.loading = true;
    const res = await tpSaveGroup(groupCd.value, loaded.value.groupStore, f.code || 0, f, f.menus);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    gform.value.code = String(res.data.CODE);
    await searchButton(true);
    Swal.fire({ title: "그룹이 저장 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

const deleteGroup = async () => {
  const f = gform.value;
  if (!f.code) return;
  const affected = rows.value.filter((r) => r.groups.includes(String(f.code)));
  const r = await Swal.fire({
    title: `추천 그룹 '${f.ko}' 삭제`,
    text: affected.length ? `이 매장에서 이 그룹을 붙인 메뉴 ${affected.length}개에서도 뺍니다. 삭제할까요?` : "삭제할까요?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  try {
    store.state.loading = true;
    const res = await tpDeleteGroup(groupCd.value, loaded.value.groupStore, f.code);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "삭제 실패");
    if (affected.length) {
      const linkRows = affected.map((x) => {
        const saved = x.orig.split(",").filter((c) => c && c !== String(f.code));
        return [x.menuCd, saved.join(",")];
      });
      const res2 = await tpSaveLinks(groupCd.value, loaded.value.store, linkRows);
      if (res2.data.RESULT_CD !== "00") throw new Error(res2.data.RESULT_NM || "연결 정리 실패");
    }
    gform.value = emptyGroup();
    await searchButton(true);
    rows.value.forEach((x) => {
      const i = x.groups.indexOf(String(f.code));
      if (i >= 0) x.groups.splice(i, 1);
    });
    Swal.fire({ title: "삭제 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("삭제가 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};

/* ---------- 메뉴 연결 ---------- */
const filterText = ref("");
const filterOnlySet = ref(false);
const viewRows = computed(() =>
  filterTpMenus(rows.value, { text: filterText.value }).filter((r) => !filterOnlySet.value || r.groups.length > 0)
);
const isChanged = (r) => r.groups.join(",") !== r.orig;
const changedCount = computed(() => rows.value.filter(isChanged).length);
const linkCount = (code) => rows.value.filter((r) => r.groups.includes(String(code))).length;
/* 1-4 row 의 i 번째 그룹 메뉴 중 앞 그룹에 이미 있는 메뉴 */
const overlapOf = (row, i) => {
  const before = new Set(row.groups.slice(0, i).flatMap((c) => groupMap.value.get(c)?.menus || []));
  return (groupMap.value.get(row.groups[i])?.menus || []).filter((mc) => before.has(mc));
};
const addLink = async (row, code) => {
  if (!code || row.groups.includes(String(code))) return;
  if (row.groups.length >= 20) return warn("추천 그룹은 메뉴당 20개까지 붙일 수 있습니다.");
  const over = overlapOf({ groups: [...row.groups, String(code)] }, row.groups.length);
  if (over.length) {
    const r = await Swal.fire({
      title: "앞 그룹과 겹치는 메뉴가 있습니다",
      text: `${over.map(menuLabel).join(", ")} 은(는) 이미 붙인 그룹에 있어 이 그룹에서는 보이지 않습니다. 그래도 붙일까요?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "붙이기",
      cancelButtonText: "취소",
    });
    if (!r.isConfirmed) return;
  }
  row.groups.push(String(code));
};
const selfIncluded = (row) => row.groups.some((gc) => groupMap.value.get(gc)?.menus.includes(row.menuCd));

const saveLinks = async () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  const changed = rows.value.filter(isChanged);
  if (changed.length === 0) return warn("변경된 연결이 없습니다. (그룹 내용은 왼쪽의 그룹 저장으로 저장합니다)");
  const r = await Swal.fire({
    title: "저장",
    text: `메뉴 ${changed.length}개의 추천 그룹 연결을 저장하시겠습니까?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  try {
    store.state.loading = true;
    const res = await tpSaveLinks(
      groupCd.value,
      loaded.value.store,
      changed.map((x) => [x.menuCd, x.groups.join(",")])
    );
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM || "저장 실패");
    changed.forEach((x) => (x.orig = x.groups.join(",")));
    Swal.fire({ title: "저장 되었습니다.", text: `메뉴 ${changed.length}개`, icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    fail("저장이 실패되었습니다.", e);
  } finally {
    store.state.loading = false;
  }
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 1rem;
  margin-top: 0.75rem;
}
.tp-panel {
  height: 70vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}
.tp-panel__head {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}
.tp-panel .tp-table th {
  top: 2.9rem;
}
.tp-gform {
  padding: 0.75rem;
  border-top: 2px solid #e5e7eb;
}
.tp-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.45rem;
}
.tp-row__label {
  width: 6.5rem;
  font-weight: 600;
  font-size: 0.85rem;
}
.tp-mrow {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  padding: 0.15rem 0;
  border-bottom: 1px dashed #f1f5f9;
}
.tp-warn {
  font-size: 0.7rem;
  color: #b45309;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  border-radius: 0.25rem;
  padding: 0 0.3rem;
  white-space: nowrap;
}
.tp-chip {
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  background: #eff6ff;
  border: 1px solid #93c5fd;
  color: #1e40af;
  border-radius: 9999px;
  padding: 0.05rem 0.5rem;
  white-space: nowrap;
}
.tp-chip.is-missing {
  background: #f3f4f6;
  border-color: #d1d5db;
  color: #6b7280;
}
.tp-btn--primary {
  background: #1d4ed8;
  border-color: #1d4ed8;
  color: #fff;
}
.tp-btn--primary:hover {
  background: #1e40af;
}
.tp-help {
  margin-top: 0.75rem;
  padding-left: 1rem;
  list-style: disc;
  font-size: 0.72rem;
  color: #6b7280;
  line-height: 1.6;
}
</style>
