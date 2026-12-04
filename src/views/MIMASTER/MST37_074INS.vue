/*--############################################################################
# Filename : MST37_074INS.vue
# Description : 마스터관리 > 테이블POS 태그 관리
#               mstMultilingual lngType 12 (태그 코드별 이름 · 번역). 메뉴에 다는 것은 MST37_075INS 메뉴 표시 설정
#               고른 영업그룹 · 매장(lngStoreGroup, lngStoreCode)으로 조회 · 저장
#               태그 코드는 영업그룹 안에서 겹치지 않게 매김
# Date : 2026-12-04
################################################################################*/
<template>
  <div class="tp">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">조회</button>
        <button @click="newTag" class="button new md:w-auto w-14">신규</button>
        <button @click="saveButton" class="button save md:w-auto w-14">저장</button>
        <button @click="deleteButton" class="button delete md:w-auto w-14">삭제</button>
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
      <span class="tp-note">태그는 메뉴 사진 왼쪽 위에 흰 알약 모양으로 보입니다 (테마2). 메뉴당 2개 안팎을 권합니다.</span>
    </div>

    <div class="tp-body">
      <!-- 목록 -->
      <div class="tp-list">
        <table class="tp-table">
          <thead>
            <tr>
              <th class="w-14">코드</th>
              <th>한국어</th>
              <th>English</th>
              <th>中文</th>
              <th>日本語</th>
              <th class="w-20">사용 메뉴</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="tags.length === 0">
              <td colspan="6" class="tp-empty">{{ searched ? "등록된 태그가 없습니다. 신규를 눌러 만드세요." : "조회 버튼을 눌러 주세요." }}</td>
            </tr>
            <tr
              v-for="t in tags"
              :key="t.code"
              class="cursor-pointer"
              :class="{ 'is-selected': form.code === t.code }"
              @click="selectTag(t)">
              <td>{{ t.code }}</td>
              <td class="text-left font-semibold">{{ t.ko }}</td>
              <td class="text-left">{{ t.en }}</td>
              <td class="text-left">{{ t.zh }}</td>
              <td class="text-left">{{ t.ja }}</td>
              <td>{{ t.usage }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 입력 -->
      <div class="tp-form" :class="'is-' + mode">
        <div class="tp-form__title">
          <span v-if="mode === 'none'">태그 입력</span>
          <span v-else-if="mode === 'new'" class="tp-mode tp-mode--new">신규 등록 중</span>
          <span v-else class="tp-mode tp-mode--edit">태그 {{ form.code }} 수정 중</span>
        </div>
        <div v-if="mode === 'none'" class="tp-form__guide">
          위의 <b>신규</b> 버튼을 누르거나<br />왼쪽 목록에서 태그를 고르세요.
        </div>
        <div v-for="l in TP_LANGS" :key="l.key" class="tp-form__row">
          <label class="tp-form__label">
            {{ l.label }}<span v-if="l.key === 'ko'" class="text-red-500"> *</span>
          </label>
          <input
            :ref="(el) => l.key === 'ko' && (koInput = el)"
            v-model="form[l.key]"
            type="text"
            maxlength="30"
            class="tp-input flex-1"
            :disabled="mode === 'none'"
            :placeholder="mode === 'none' ? '' : l.key === 'ko' ? '예) NEW, 강력추천' : '없으면 비워 두세요'" />
        </div>
        <div v-if="mode !== 'none'" class="tp-form__row">
          <label class="tp-form__label">미리보기</label>
          <span class="tp-pill">{{ form.ko || "태그" }}</span>
        </div>
        <ul class="tp-help">
          <li>한국어는 꼭 넣어야 합니다. 번역이 없으면 영어, 그다음 한국어로 보입니다.</li>
          <li>이모지(🔥 등)와 | 문자는 쓸 수 없습니다. ★ ♥ ✔ 같은 기호는 됩니다.</li>
          <li>태그를 지우면 그 태그를 단 메뉴에서도 함께 빠집니다.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onMounted, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";

import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { tpDeleteTag, tpGetTags, tpSaveTag } from "@/api/master";
import { TP_LANGS, checkTpText, isRealStore } from "./MST37_tpCommon";

const store = useStore();
const userData = store.state.userData;

const groupCd = ref(userData.lngStoreGroup);
const storeCd = ref("-1");
const tags = ref([]);
const searched = ref(false);
const emptyForm = () => ({ code: 0, ko: "", en: "", zh: "", ja: "" });
const form = ref(emptyForm());
// none : 아무것도 안 고름(입력 막힘) / new : 신규 등록 중 / edit : 목록에서 고른 태그 수정 중
const mode = ref("none");
const koInput = ref(null);

const warn = (text) => Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });
const loadedTagStore = ref(null); // 지금 목록이 어느 매장 기준인지 (저장 · 삭제도 이 매장으로)

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

const resetList = () => {
  tags.value = [];
  searched.value = false;
  loadedTagStore.value = null;
  form.value = emptyForm();
  mode.value = "none";
};

const onStore = (e) => {
  storeCd.value = String(e);
  resetList();
};

const searchButton = async () => {
  if (!isRealStore(storeCd.value)) return warn("매장을 선택하세요.");
  try {
    store.state.loading = true;
    const ts = Number(storeCd.value);
    const res = await tpGetTags(groupCd.value, ts);
    loadedTagStore.value = ts;
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const usage = new Map((res.data.usage || []).map((u) => [Number(u.lngTagCode), Number(u.intMenuCount) || 0]));
    const map = new Map();
    (res.data.tags || []).forEach((r) => {
      const code = Number(r.lngTagCode);
      if (!map.has(code)) map.set(code, { code, ko: "", en: "", zh: "", ja: "", usage: usage.get(code) || 0 });
      const lang = TP_LANGS.find((l) => l.id === Number(r.lngLanguageID));
      if (lang) map.get(code)[lang.key] = r.strManageName ?? "";
    });
    tags.value = [...map.values()].sort((a, b) => a.code - b.code);
    searched.value = true;
    const cur = mode.value === "edit" ? tags.value.find((t) => t.code === form.value.code) : null;
    form.value = cur ? { ...cur } : emptyForm();
    mode.value = cur ? "edit" : "none";
  } catch (e) {
    Swal.fire({ title: "조회 실패", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

const selectTag = (t) => {
  form.value = { ...t };
  mode.value = "edit";
};
const newTag = async () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  form.value = emptyForm();
  mode.value = "new";
  await nextTick();
  koInput.value?.focus();
};

const saveButton = async () => {
  if (!searched.value) return warn("조회를 먼저 진행해주세요.");
  if (mode.value === "none") return warn("신규 버튼을 누르거나 목록에서 태그를 고르세요.");
  const f = form.value;
  if (!String(f.ko).trim()) return warn("한국어 이름을 입력하세요.");
  for (const l of TP_LANGS) {
    const msg = checkTpText(f[l.key], { max: 30 });
    if (msg) return warn(`${l.label}: ${msg}`);
  }
  const dup = tags.value.find((t) => t.code !== f.code && t.ko.trim() === f.ko.trim());
  if (dup) return warn(`같은 이름의 태그가 이미 있습니다. (코드 ${dup.code})`);

  try {
    store.state.loading = true;
    const res = await tpSaveTag(groupCd.value, loadedTagStore.value, f.code, f);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    form.value.code = Number(res.data.TAG_CD);
    mode.value = "edit"; // 저장한 태그를 계속 고른 상태로
    await searchButton();
    Swal.fire({ title: "저장 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    Swal.fire({ title: "저장이 실패되었습니다.", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

const deleteButton = async () => {
  const f = form.value;
  if (mode.value !== "edit" || !f.code) return warn("지울 태그를 목록에서 고르세요.");
  const cur = tags.value.find((t) => t.code === f.code);
  const r = await Swal.fire({
    title: `태그 '${cur?.ko ?? f.code}' 삭제`,
    text: cur?.usage ? `이 태그를 단 메뉴 ${cur.usage}개에서도 빠집니다. 삭제할까요?` : "삭제할까요?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  try {
    store.state.loading = true;
    const res = await tpDeleteTag(groupCd.value, loadedTagStore.value, f.code);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    form.value = emptyForm();
    mode.value = "none";
    await searchButton();
    Swal.fire({ title: "삭제 되었습니다.", icon: "success", confirmButtonText: "확인" });
  } catch (e) {
    Swal.fire({ title: "삭제가 실패되었습니다.", text: e?.message || String(e), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};
</script>

<style scoped>
@import "./MST37_tp.css";
.tp-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 26rem;
  gap: 1rem;
  margin-top: 0.75rem;
}
.tp-list {
  height: 66vh;
  overflow: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
}
.tp-form {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
  align-self: start;
}
.tp-form.is-new {
  border-color: #16a34a;
  box-shadow: 0 0 0 2px #dcfce7;
}
.tp-form.is-edit {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px #dbeafe;
}
.tp-form__title {
  font-weight: 700;
  margin-bottom: 0.75rem;
}
.tp-form__guide {
  margin-bottom: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.375rem;
  background: #f9fafb;
  color: #6b7280;
  font-size: 0.85rem;
  text-align: center;
  line-height: 1.6;
}
.tp-mode {
  display: inline-block;
  padding: 0.1rem 0.6rem;
  border-radius: 9999px;
  font-size: 0.85rem;
  color: #fff;
}
.tp-mode--new {
  background: #16a34a;
}
.tp-mode--edit {
  background: #2563eb;
}
.tp-input:disabled {
  background: #f3f4f6;
  cursor: not-allowed;
}
.tp-form__row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
}
.tp-form__label {
  width: 5rem;
  font-weight: 600;
  font-size: 0.875rem;
}
.tp-pill {
  display: inline-block;
  background: #fff;
  color: #e4002b;
  font-weight: 800;
  font-size: 0.75rem;
  border-radius: 9999px;
  padding: 0.15rem 0.7rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
}
.tp-help {
  margin-top: 0.75rem;
  padding-left: 1rem;
  list-style: disc;
  font-size: 0.75rem;
  color: #6b7280;
  line-height: 1.6;
}
</style>
