<!-- /*--############################################################################
# Filename : QR01_004INS.vue
# Description : QR ORDER > 배너 관리 (손님 메뉴 화면 위 큰 배너·띠 배너)
#   QR DB 전용 마스터 mstQrBanner / mstQrBannerLang / mstQrBannerStore, 이미지는 QR 서버(upload/banner·popup·post)
#   매장 0 = 브랜드 공통 배너 (전체 매장 또는 고른 매장), 매장 > 0 = 매장 전용 배너
# Date : 2026-12-23
################################################################################*/ -->
<template>
  <div class="qr014-page flex h-full min-h-0 flex-col pl-5">
    <div class="flex shrink-0 items-center justify-between w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center space-x-2 pr-5">
        <button class="button search md:w-auto w-14" @click="searchButton">조회</button>
        <button class="button new w-auto" @click="newBanner">신규</button>
        <button class="button save w-auto" @click="saveBanner">저장</button>
        <button class="button delete w-auto" @click="deleteBanner">삭제</button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div class="qr014-search-panel mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
      <div class="qr014-search-grid min-w-0">
        <div class="qr014-cell">
          <div class="qr014-label">매장</div>
          <div class="qr014-cell-field qr014-pick-slot min-w-0">
            <PickStore
              compact-search-bar
              :compact-store-combo-max-rem="96"
              main-name=""
              :defaultStore="true"
              defaultStoreNm="브랜드 공통"
              :setDynamicStoreClass="'!h-8 !p-0'"
              @update:storeGroup="onGroup"
              @update:storeCd="onStore"
              @storeNm="(v) => (pickStoreNm = v)"></PickStore>
          </div>
        </div>
        <div class="qr014-cell">
          <div class="qr014-label">상태</div>
          <div class="qr014-cell-field min-w-0">
            <div class="qr014-seg">
              <button v-for="s in STATE_FILTERS" :key="s.id" type="button" :class="{ on: stateFilter === s.id }" @click="stateFilter = s.id">
                {{ s.name }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="qr014-body mt-3 min-h-0 flex-1">
      <!-- 목록 -->
      <div class="qr014-left">
        <div class="qr014-title">
          배너 <span class="qr014-count">{{ viewList.length }}개</span>
          <span class="qr014-hint ml-2">{{ loaded.cd ? `${loaded.nm} 기준` : "" }}</span>
        </div>
        <div class="qr014-grid">
          <Realgrid
            :progname="'QR01_004INS_VUE'"
            :progid="1"
            :rowData="viewRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="listFocus"
            :documentTitle="'QR01_004INS'"
            @selectedIndex="onRow"></Realgrid>
        </div>
        <p class="qr014-hint mt-1">
          매장을 고르면 그 매장 전용 배너와 그 매장에 보이는 브랜드 공통 배너가 나옵니다. 브랜드 공통을 고르면 브랜드 전체 배너가 나옵니다.
        </p>
      </div>

      <!-- 편집 -->
      <div class="qr014-right">
        <div class="qr014-title">
          {{ form.lngBannerNo ? `배너 ${form.lngBannerNo}` : "새 배너" }}
          <span class="qr014-badge">{{ targetNm }}</span>
          <span v-if="dirty" class="qr014-dirty">수정 중</span>
        </div>

        <div class="qr014-scroll">
          <section class="qr014-sec">
            <h3 class="qr014-sec-title">기본</h3>
            <div class="qr014-form">
              <label class="qr014-flabel" for="qr014-title">제목 (관리용)</label>
              <input id="qr014-title" v-model="form.strTitle" class="qr014-input" maxlength="100" placeholder="손님에게는 보이지 않음" />

              <div class="qr014-flabel">크기</div>
              <div class="qr014-radio">
                <label><input v-model="form.lngSize" type="radio" :value="1" /> 큰 배너 (1080 × 400)</label>
                <label><input v-model="form.lngSize" type="radio" :value="2" /> 띠 배너 (1080 × 180)</label>
              </div>

              <template v-if="form.lngStoreCode === 0">
                <div class="qr014-flabel">보여 줄 매장</div>
                <div class="qr014-radio">
                  <label><input v-model="form.blnAllStore" type="radio" :value="1" /> 브랜드 전체 매장</label>
                  <label><input v-model="form.blnAllStore" type="radio" :value="0" /> 고른 매장만</label>
                </div>
                <template v-if="!form.blnAllStore">
                  <div></div>
                  <div class="qr014-stores">
                    <label v-for="s in storeChoices" :key="s.lngStoreCode" class="qr014-check">
                      <input v-model="form.stores" type="checkbox" :value="s.lngStoreCode" />
                      {{ s.strStoreName || "(이름 없음)" }}({{ s.lngStoreCode }})
                    </label>
                    <span v-if="!storeChoices.length" class="qr014-hint">QR 설정이 저장된 매장이 없습니다.</span>
                  </div>
                </template>
              </template>

              <div class="qr014-flabel">노출 기간</div>
              <div class="qr014-row">
                <input v-model="form.dtmShowFrom" type="datetime-local" class="qr014-input qr014-dt" aria-label="노출 시작 일시" />
                <span>~</span>
                <input v-model="form.dtmShowTo" type="datetime-local" class="qr014-input qr014-dt" aria-label="노출 종료 일시" />
              </div>

              <label class="qr014-flabel" for="qr014-sort">정렬 순서</label>
              <div class="qr014-row">
                <input id="qr014-sort" v-model="form.intSortSeq" class="qr014-input qr014-num" inputmode="numeric" maxlength="4" v-on="sortDigits" />
                <span class="qr014-hint">작은 숫자가 먼저 (같은 크기 배너끼리)</span>
              </div>

              <div class="qr014-flabel">사용</div>
              <label class="qr014-check"><input v-model="form.blnUse" type="checkbox" /> 사용 (끄면 기간 안이라도 보이지 않음)</label>
            </div>
          </section>

          <section class="qr014-sec">
            <h3 class="qr014-sec-title">누르면 하는 동작</h3>
            <div class="qr014-form">
              <div class="qr014-flabel">동작</div>
              <div class="qr014-radio qr014-radio--wrap">
                <label v-for="a in ACTIONS" :key="a.id"><input v-model="form.lngAction" type="radio" :value="a.id" /> {{ a.name }}</label>
              </div>

              <template v-if="form.lngAction !== 1 && form.lngAction !== 5">
                <label class="qr014-flabel" for="qr014-url">{{ form.lngAction === 4 ? "상세 URL" : "자세히 보기 URL" }}</label>
                <input id="qr014-url" v-model="form.strLinkUrl" class="qr014-input" maxlength="500" placeholder="https://..." />
              </template>
              <p v-if="form.lngAction === 4" class="qr014-hint qr014-span2">
                인스타그램·네이버처럼 다른 사이트 안에서 열리는 것을 막은 사이트는 손님 화면에서 새 탭으로 열립니다.
              </p>

              <template v-if="form.lngAction !== 1 && form.lngAction !== 4">
                <div class="qr014-flabel">{{ form.lngAction === 5 ? "이동할 메뉴" : "메뉴 보기 버튼" }}</div>
                <div class="qr014-row">
                  <span class="qr014-menu">{{ menuLabel }}</span>
                  <button type="button" class="pnc-sub-btn" @click="openMenuPick">
                    <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M10.5 10.5 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                    메뉴 고르기
                  </button>
                  <button v-if="form.lngMenuCode" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="form.lngMenuCode = 0">빼기</button>
                </div>
              </template>
            </div>
          </section>

          <section class="qr014-sec">
            <h3 class="qr014-sec-title">이미지·내용 (언어별)</h3>
            <div class="qr014-langtabs">
              <button
                v-for="l in LANGS"
                :key="l.id"
                type="button"
                :class="{ on: langId === l.id, has: hasLangContent(l.id) }"
                @click="switchLang(l.id)">
                {{ l.name }}
              </button>
            </div>
            <p v-if="langId !== 0" class="qr014-hint px-3 pt-2">비워 두면 이 언어 손님에게도 한국어 내용을 보여 줍니다.</p>
            <div class="qr014-form">
              <div class="qr014-flabel">배너 이미지</div>
              <div class="qr014-imgrow">
                <div class="qr014-img" :class="form.lngSize === 2 ? 'qr014-img--strip' : 'qr014-img--big'">
                  <img v-if="langData.img" :src="qrImageUrl(langData.img)" alt="배너 이미지" />
                  <span v-else class="qr014-hint">{{ form.lngSize === 2 ? "1080 × 180" : "1080 × 400" }}</span>
                </div>
                <div class="qr014-imgbtns">
                  <label class="pnc-sub-btn qr014-btn-add">
                    <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                    올리기
                    <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="(e) => upload(e, 'banner', 'img')" />
                  </label>
                  <button v-if="langData.img" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="langData.img = ''">빼기</button>
                </div>
              </div>

              <template v-if="form.lngAction === 2">
                <div class="qr014-flabel">안내 이미지</div>
                <div class="qr014-imgrow">
                  <div class="qr014-img qr014-img--popup">
                    <img v-if="langData.popup" :src="qrImageUrl(langData.popup)" alt="안내 이미지" />
                    <span v-else class="qr014-hint">세로로 긴 이미지 (가로 1080 권장)</span>
                  </div>
                  <div class="qr014-imgbtns">
                    <label class="pnc-sub-btn qr014-btn-add">
                      <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                      올리기
                      <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="(e) => upload(e, 'popup', 'popup')" />
                    </label>
                    <button v-if="langData.popup" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="langData.popup = ''">빼기</button>
                  </div>
                </div>
              </template>

              <template v-if="form.lngAction === 3">
                <label class="qr014-flabel" for="qr014-ptitle">게시글 제목</label>
                <input id="qr014-ptitle" v-model="langData.title" class="qr014-input" maxlength="200" />
                <div class="qr014-flabel">게시글 본문</div>
                <div class="qr014-editor">
                  <div class="qr014-edbar">
                    <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" title="굵게" @mousedown.prevent="fmt('bold')"><b>B</b></button>
                    <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" title="글머리 목록" @mousedown.prevent="fmt('insertUnorderedList')">• 목록</button>
                    <label class="pnc-sub-btn pnc-sub-btn--gray" title="이미지 넣기" @mousedown="saveRange">
                      이미지 넣기
                      <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="insertPostImage" />
                    </label>
                    <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" title="서식 지우기" @mousedown.prevent="fmt('removeFormat')">서식 지우기</button>
                  </div>
                  <div
                    ref="editorEl"
                    class="qr014-edbody"
                    contenteditable="true"
                    role="textbox"
                    aria-multiline="true"
                    aria-label="게시글 본문"
                    @input="onEditorInput"
                    @blur="saveRange"
                    @paste="onEditorPaste"></div>
                </div>
              </template>
            </div>
          </section>

          <section v-if="form.lngBannerNo" class="qr014-sec">
            <h3 class="qr014-sec-title">기록</h3>
            <div class="qr014-form">
              <div class="qr014-flabel">등록</div>
              <div class="qr014-text">{{ meta.dtmInsert || "-" }} {{ meta.strInsertUser || "" }}</div>
              <div class="qr014-flabel">수정</div>
              <div class="qr014-text">{{ meta.dtmUpdate || "-" }} {{ meta.strUpdateUser || "" }}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>

  <!-- 메뉴 고르기 -->
  <Teleport to="body">
    <div v-if="menuPickOpen" class="qr014-backdrop" @mousedown.self.prevent>
      <div class="qr014-pop" role="dialog" aria-modal="true" aria-label="메뉴 고르기" :style="menuPop.style" @mousedown.stop>
        <div class="qr014-pop-head" @mousedown="menuPop.startDrag">
          <h2 class="qr014-pop-title">메뉴 고르기 {{ form.lngStoreCode === 0 ? "(브랜드 공통 메뉴)" : "" }}</h2>
          <div class="qr014-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn qr014-btn-add" @click="pickMenu">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              고르기
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="menuPickOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr014-pop-bar">
          <input
            class="qr014-input qr014-find"
            placeholder="메뉴명·코드 (초성 가능)"
            :value="menuKeyword"
            @compositionstart="onMenuKeyword"
            @compositionupdate="onMenuKeyword"
            @compositionend="onMenuKeyword"
            @input="onMenuKeyword" />
          <span class="qr014-hint">행을 고르고 [고르기] 또는 두 번 누르세요.</span>
        </div>
        <div class="qr014-pop-grid">
          <Realgrid
            :progname="'QR01_004INS_VUE'"
            :progid="2"
            :rowData="menuRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :documentTitle="'QR01_004INS'"
            @selectedIndex="(i) => (menuSel = i)"
            @dblclickedRowData="pickMenu"></Realgrid>
        </div>
        <div class="qr014-resize" @mousedown.stop="menuPop.startResize"></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import Realgrid from "@/components/realgrid.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { useFloatPopup } from "@/utils/floatPopup";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { makeDigitsOnlyHandlers } from "@/utils/inputRestrict";
import {
  qrDeleteBanner,
  qrGetBanner,
  qrGetBannerList,
  qrGetBannerMenuList,
  qrGetBannerStoreList,
  qrImageUrl,
  qrSaveBanner,
  qrUploadImage,
} from "@/api/qrorder";

const store = useStore();
onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

const LANGS = [
  { id: 0, name: "한국어" },
  { id: 1, name: "영어" },
  { id: 2, name: "중국어" },
  { id: 4, name: "일본어" },
];
const ACTIONS = [
  { id: 1, name: "동작 없음" },
  { id: 2, name: "이미지 안내" },
  { id: 3, name: "게시글 안내" },
  { id: 4, name: "상세 URL" },
  { id: 5, name: "메뉴 이동" },
];
const STATE_FILTERS = [
  { id: "all", name: "전체" },
  { id: 2, name: "노출 중" },
  { id: 1, name: "예정" },
  { id: 3, name: "끝남" },
  { id: 0, name: "사용 안 함" },
];
const STATE_NM = { 0: "사용 안 함", 1: "예정", 2: "노출 중", 3: "끝남" };

const isOk = (res) => res?.data?.RESULT_CD === "00";
const msgOf = (res) => res?.data?.RESULT_NM || "처리하지 못했습니다.";
const dataOf = (res) => res?.data?.DATA || {};
const warn = (text) => Swal.fire({ icon: "warning", title: "확인", text, confirmButtonText: "확인" });
const done = (text) => Swal.fire({ icon: "success", title: "완료", text, confirmButtonText: "확인" });
const ask = async (text, yes = "확인", no = "취소") =>
  (await Swal.fire({ icon: "question", text, showCancelButton: true, confirmButtonText: yes, cancelButtonText: no })).isConfirmed;
const askLeave = () => ask("이동하면 수정한 내용이 초기화됩니다. 이동할까요?", "이동", "계속 수정");
const run = async (fn) => {
  store.state.loading = true;
  try {
    return await fn();
  } catch (e) {
    Swal.fire({ icon: "error", title: "오류", text: "서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.", confirmButtonText: "확인" });
    return null;
  } finally {
    store.state.loading = false;
  }
};
const sortHandlers = makeDigitsOnlyHandlers({ setValue: (v) => (form.value.intSortSeq = v) });
const sortDigits = {
  keydown: sortHandlers.onKeydown,
  beforeinput: sortHandlers.onBeforeInput,
  paste: sortHandlers.onPaste,
  compositionstart: sortHandlers.onCompositionStart,
  compositionupdate: sortHandlers.onCompositionUpdate,
  compositionend: sortHandlers.onCompositionEnd,
  input: sortHandlers.onInput,
};
/** "YYYY-MM-DD HH:mm" ↔ datetime-local "YYYY-MM-DDTHH:mm" */
const toLocal = (s) => (s ? String(s).slice(0, 16).replace(" ", "T") : "");
const fromLocal = (s) => (s ? String(s).replace("T", " ").slice(0, 16) : "");
const pad = (n) => String(n).padStart(2, "0");
const localOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

/* ---------- 매장 ---------- */
const groupCd = ref(store.state.userData?.lngStoreGroup ?? 0);
const storeCd = ref(0);
const pickStoreNm = ref("");
const loaded = ref({ cd: 0, nm: "", searched: false });
const clearAll = () => {
  banners.value = [];
  loaded.value = { cd: 0, nm: "", searched: false };
  menus.value = null;
  resetForm(0);
};
const onGroup = (v) => {
  if (Number(v) !== Number(groupCd.value)) {
    groupCd.value = Number(v) || 0;
    storeChoices.value = [];
    clearAll();
  }
};
const onStore = (v) => {
  if (Number(v) !== Number(storeCd.value)) {
    storeCd.value = Number(v) || 0;
    clearAll();
  }
};

/* ---------- 목록 ---------- */
const banners = ref([]);
const stateFilter = ref("all");
const listFocus = ref(-1);
const listSel = ref(-1);
const viewList = computed(() =>
  stateFilter.value === "all" ? banners.value : banners.value.filter((b) => Number(b.lngShowState) === stateFilter.value)
);
const langIdsNm = (s) =>
  String(s || "")
    .split(",")
    .map((x) => ({ 1: "영", 2: "중", 4: "일" })[x.trim()] || "")
    .filter(Boolean)
    .join("·");
const targetOf = (b) => {
  if (Number(b.lngStoreCode) > 0) return `${b.strStoreName || ""}(${b.lngStoreCode}) 전용`;
  return Number(b.blnAllStore) ? "브랜드 공통 · 전체 매장" : `브랜드 공통 · ${b.intStoreCnt}개 매장`;
};
const viewRows = computed(() =>
  viewList.value.map((b) => ({
    lngBannerNo: b.lngBannerNo,
    strSizeNm: Number(b.lngSize) === 2 ? "띠" : "큰",
    strTitle: b.strTitle,
    strTargetNm: targetOf(b),
    strShowTerm: `${b.dtmShowFrom} ~ ${b.dtmShowTo}`,
    strStateNm: STATE_NM[Number(b.lngShowState)] || "",
    intSortSeq: b.intSortSeq,
    strActionNm: (ACTIONS.find((a) => a.id === Number(b.lngAction)) || {}).name || "",
    strLangNm: langIdsNm(b.strLangIds),
    dtmUpdate: b.dtmUpdate || "",
    strUpdateUser: b.strUpdateUser || "",
  }))
);
watch(stateFilter, () => {
  listSel.value = -1;
});

const refocus = async (i) => {
  listFocus.value = -1;
  await nextTick();
  listFocus.value = i;
};

const loadList = async () => {
  const res = await run(() => qrGetBannerList(groupCd.value, storeCd.value));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  banners.value = dataOf(res).banners || [];
  loaded.value = { cd: storeCd.value, nm: storeCd.value ? pickStoreNm.value : "브랜드 공통", searched: true };
  return true;
};

const loadStoreChoices = async () => {
  if (storeChoices.value.length) return;
  const res = await run(() => qrGetBannerStoreList(groupCd.value));
  if (res && isOk(res)) storeChoices.value = dataOf(res).stores || [];
};

const searchButton = async () => {
  if (dirty.value && !(await askLeave())) return;
  if (!(await loadList())) return;
  if (storeCd.value === 0) await loadStoreChoices();
  const no = form.value.lngBannerNo;
  const idx = no ? viewList.value.findIndex((b) => b.lngBannerNo === no) : -1;
  if (idx >= 0) {
    await openBanner(viewList.value[idx]);
    listSel.value = idx;
    await refocus(idx);
  } else {
    resetForm(storeCd.value);
  }
};

/* ---------- 편집 ---------- */
const storeChoices = ref([]);
const emptyLang = () => ({ img: "", popup: "", title: "", body: "" });
const emptyForm = (storeCode) => {
  const from = new Date();
  from.setSeconds(0, 0);
  const to = new Date(from.getTime());
  to.setMonth(to.getMonth() + 1);
  return {
    lngBannerNo: 0,
    lngStoreCode: Number(storeCode) || 0,
    blnAllStore: 1,
    stores: [],
    strTitle: "",
    lngSize: 1,
    dtmShowFrom: localOf(from),
    dtmShowTo: localOf(to),
    intSortSeq: "0",
    blnUse: true,
    lngAction: 1,
    strLinkUrl: "",
    lngMenuCode: 0,
    strMenuName: "",
    content: { 0: emptyLang(), 1: emptyLang(), 2: emptyLang(), 4: emptyLang() },
  };
};
const form = ref(emptyForm(0));
const meta = ref({});
const snap = ref(JSON.stringify(form.value));
const dirty = computed(() => JSON.stringify(form.value) !== snap.value);
const langId = ref(0);
const langData = computed(() => form.value.content[langId.value]);
const hasLangContent = (id) => {
  const c = form.value.content[id];
  return !!(c.img || c.popup || c.title || c.body);
};

const targetNm = computed(() => {
  const f = form.value;
  if (f.lngStoreCode > 0) {
    const b = banners.value.find((x) => x.lngBannerNo === f.lngBannerNo);
    const nm = b ? b.strStoreName : loaded.value.cd === f.lngStoreCode ? loaded.value.nm : "";
    return `${nm || ""}(${f.lngStoreCode}) 전용`;
  }
  return "브랜드 공통";
});

const resetForm = (storeCode) => {
  form.value = emptyForm(storeCode);
  meta.value = {};
  langId.value = 0;
  snap.value = JSON.stringify(form.value);
  listSel.value = -1;
  syncEditor();
};

const openBanner = async (row) => {
  const res = await run(() => qrGetBanner(groupCd.value, storeCd.value, row.lngBannerNo));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  const d = dataOf(res);
  const b = d.banner || {};
  const f = emptyForm(b.lngStoreCode);
  f.lngBannerNo = b.lngBannerNo;
  f.blnAllStore = Number(b.blnAllStore) ? 1 : 0;
  f.stores = (d.stores || []).map((s) => Number(s.lngStoreCode));
  f.strTitle = b.strTitle || "";
  f.lngSize = Number(b.lngSize) === 2 ? 2 : 1;
  f.dtmShowFrom = toLocal(b.dtmShowFrom);
  f.dtmShowTo = toLocal(b.dtmShowTo);
  f.intSortSeq = String(b.intSortSeq ?? 0);
  f.blnUse = Number(b.blnUse) === 1;
  f.lngAction = Number(b.lngAction) || 1;
  f.strLinkUrl = b.strLinkUrl || "";
  f.lngMenuCode = Number(b.lngMenuCode) || 0;
  f.content[0] = { img: b.strImageFile || "", popup: b.strPopupImageFile || "", title: b.strPostTitle || "", body: b.strPostBody || "" };
  for (const id of [1, 2, 4]) {
    const l = (d.langs || {})[id];
    if (l) f.content[id] = { img: l.strImageFile || "", popup: l.strPopupImageFile || "", title: l.strPostTitle || "", body: l.strPostBody || "" };
  }
  // 고른 매장 중 QR 설정 목록에 없는 매장도 체크 칸에 보이게
  for (const s of d.stores || []) {
    if (!storeChoices.value.some((x) => Number(x.lngStoreCode) === Number(s.lngStoreCode))) {
      storeChoices.value = [...storeChoices.value, { lngStoreCode: Number(s.lngStoreCode), strStoreName: s.strStoreName }];
    }
  }
  form.value = f;
  meta.value = { dtmInsert: b.dtmInsert, strInsertUser: b.strInsertUser, dtmUpdate: b.dtmUpdate, strUpdateUser: b.strUpdateUser };
  langId.value = 0;
  snap.value = JSON.stringify(form.value);
  if (f.lngMenuCode) await ensureMenus(f.lngStoreCode);
  syncEditor();
  return true;
};

const onRow = async (index) => {
  const row = viewList.value[index];
  if (!row || (row.lngBannerNo === form.value.lngBannerNo && !dirty.value)) return;
  if (dirty.value && !(await askLeave())) {
    await refocus(listSel.value);
    return;
  }
  if (Number(row.lngStoreCode) === 0) await loadStoreChoices();
  if (await openBanner(row)) listSel.value = index;
};

const newBanner = async () => {
  if (!loaded.value.searched) return warn("매장을 골라 조회해 주세요.");
  if (dirty.value && !(await askLeave())) return;
  if (loaded.value.cd === 0) await loadStoreChoices();
  resetForm(loaded.value.cd);
  await refocus(-1);
};

/* 언어 탭 + 게시글 편집기 */
const editorEl = ref(null);
let savedRange = null;
const syncEditor = async () => {
  await nextTick();
  if (editorEl.value) editorEl.value.innerHTML = langData.value.body || "";
};
const switchLang = (id) => {
  langId.value = id;
  syncEditor();
};
watch(
  () => form.value.lngAction,
  () => syncEditor()
);
const onEditorInput = () => {
  const html = editorEl.value ? editorEl.value.innerHTML : "";
  langData.value.body = html === "<br>" ? "" : html;
};
const saveRange = () => {
  const sel = window.getSelection();
  if (sel && sel.rangeCount && editorEl.value && editorEl.value.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
};
const fmt = (cmd) => {
  editorEl.value?.focus();
  document.execCommand(cmd, false, null);
  onEditorInput();
};
/** 붙여넣기는 글자만 (다른 사이트 서식·스크립트가 들어오지 않게) */
const onEditorPaste = (e) => {
  e.preventDefault();
  const text = e.clipboardData?.getData("text/plain") || "";
  document.execCommand("insertText", false, text);
  onEditorInput();
};
const insertPostImage = async (e) => {
  const path = await uploadFile(e, "post");
  if (!path || !editorEl.value) return;
  editorEl.value.focus();
  const sel = window.getSelection();
  if (savedRange && sel) {
    sel.removeAllRanges();
    sel.addRange(savedRange);
  }
  document.execCommand("insertHTML", false, `<img src="${qrImageUrl(path)}" alt="" style="max-width:100%"><br>`);
  onEditorInput();
};

/* 이미지 올리기 */
const uploadFile = async (e, kind) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return "";
  if (file.size > 2 * 1024 * 1024) {
    warn("이미지는 2MB 이하만 올릴 수 있습니다.");
    return "";
  }
  const res = await run(() => qrUploadImage(groupCd.value, form.value.lngStoreCode, kind, file));
  if (!res) return "";
  if (!isOk(res)) {
    warn(msgOf(res));
    return "";
  }
  return dataOf(res).path || "";
};
const upload = async (e, kind, field) => {
  const target = langData.value;
  const path = await uploadFile(e, kind);
  if (path) target[field] = path;
};

/* 메뉴 고르기 */
const menus = ref(null); // { storeCode, list }
const ensureMenus = async (storeCode) => {
  if (menus.value && menus.value.storeCode === storeCode) return true;
  const res = await run(() => qrGetBannerMenuList(groupCd.value, storeCode));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  menus.value = { storeCode, list: dataOf(res).menus || [] };
  return true;
};
const menuLabel = computed(() => {
  const code = form.value.lngMenuCode;
  if (!code) return "고르지 않음";
  const m = menus.value?.list.find((x) => Number(x.lngCode) === Number(code));
  return m ? `${m.strName} (${code})` : `메뉴 ${code} (지금 쓰지 않는 메뉴)`;
});
const menuPickOpen = ref(false);
const menuPop = useFloatPopup({ width: 680, height: 520, minWidth: 420, minHeight: 300 });
watch(menuPickOpen, (v) => v && menuPop.place());
const menuKeyword = ref("");
const menuSel = ref(-1);
const onMenuKeyword = (e) => {
  menuKeyword.value = e.target.value;
  menuSel.value = -1;
};
const menuList = computed(() => {
  const k = menuKeyword.value.trim();
  const list = menus.value?.list || [];
  return k ? list.filter((m) => String(m.lngCode).includes(k) || matchNameWithChoseong(m.strName || "", k)) : list;
});
const menuRows = computed(() =>
  menuList.value.map((m) => ({ lngCode: m.lngCode, strName: m.strName, lngPrice: m.lngPrice, strLayoutNm: Number(m.blnInLayout) ? "O" : "" }))
);
const openMenuPick = async () => {
  if (!(await ensureMenus(form.value.lngStoreCode))) return;
  menuKeyword.value = "";
  menuSel.value = -1;
  menuPickOpen.value = true;
};
const pickMenu = () => {
  const m = menuList.value[menuSel.value];
  if (!m) return warn("메뉴를 골라 주세요.");
  form.value.lngMenuCode = Number(m.lngCode);
  menuPickOpen.value = false;
};

/* ---------- 저장·삭제 ---------- */
const saveBanner = async () => {
  if (!loaded.value.searched) return warn("매장을 골라 조회해 주세요.");
  const f = form.value;
  const ko = f.content[0];
  if (!f.strTitle.trim()) return warn("제목(관리용)을 입력해 주세요.");
  if (!ko.img) return warn("한국어 배너 이미지를 올려 주세요.");
  if (!f.dtmShowFrom || !f.dtmShowTo) return warn("노출 기간을 입력해 주세요.");
  if (f.dtmShowFrom >= f.dtmShowTo) return warn("노출 종료 일시가 시작 일시보다 뒤여야 합니다.");
  const sort = Number(f.intSortSeq);
  if (!Number.isInteger(sort) || sort < 0 || sort > 9999) return warn("정렬 순서는 0~9999 로 입력해 주세요.");
  if (f.lngStoreCode === 0 && !f.blnAllStore && !f.stores.length) return warn("배너를 보여 줄 매장을 하나 이상 골라 주세요.");
  if (f.strLinkUrl && !/^https?:\/\/\S+$/i.test(f.strLinkUrl.trim())) return warn("URL 은 http:// 또는 https:// 로 시작해야 합니다.");
  if (f.lngAction === 2 && !ko.popup) return warn("한국어 안내 이미지를 올려 주세요.");
  if (f.lngAction === 3 && !ko.title.trim()) return warn("한국어 게시글 제목을 입력해 주세요.");
  if (f.lngAction === 4 && !f.strLinkUrl.trim()) return warn("상세 URL 을 입력해 주세요.");
  if (f.lngAction === 5 && !f.lngMenuCode) return warn("이동할 메뉴를 골라 주세요.");
  if (f.lngBannerNo && !dirty.value) return warn("바뀐 내용이 없습니다.");
  if (!(await ask("저장할까요? 저장하면 손님 화면에 바로 반영됩니다.", "저장", "취소"))) return;

  const banner = {
    lngBannerNo: f.lngBannerNo,
    lngStoreCode: f.lngStoreCode,
    blnAllStore: f.lngStoreCode === 0 ? f.blnAllStore : 1,
    strTitle: f.strTitle.trim(),
    lngSize: f.lngSize,
    strImageFile: ko.img,
    dtmShowFrom: fromLocal(f.dtmShowFrom),
    dtmShowTo: fromLocal(f.dtmShowTo),
    intSortSeq: sort,
    blnUse: f.blnUse ? 1 : 0,
    lngAction: f.lngAction,
    strPopupImageFile: ko.popup,
    strPostTitle: ko.title.trim(),
    strPostBody: ko.body,
    strLinkUrl: f.strLinkUrl.trim(),
    lngMenuCode: f.lngMenuCode || 0,
  };
  const langs = {};
  for (const id of [1, 2, 4]) {
    const c = f.content[id];
    if (c.img || c.popup || c.title || c.body) {
      langs[id] = { strImageFile: c.img, strPopupImageFile: c.popup, strPostTitle: c.title.trim(), strPostBody: c.body };
    }
  }
  const stores = f.lngStoreCode === 0 && !f.blnAllStore ? f.stores : [];
  const res = await run(() => qrSaveBanner(groupCd.value, storeCd.value, banner, langs, stores));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const no = dataOf(res).bannerNo;
  await loadList();
  const idx = viewList.value.findIndex((b) => b.lngBannerNo === no);
  if (idx >= 0) {
    await openBanner(viewList.value[idx]);
    listSel.value = idx;
    await refocus(idx);
  } else {
    // 목록 조건(상태·매장)에 안 걸리면 편집 화면만 다시 불러옴
    await openBanner({ lngBannerNo: no });
  }
  done("저장했습니다.");
};

const deleteBanner = async () => {
  const f = form.value;
  if (!f.lngBannerNo) return warn("지울 배너를 골라 주세요.");
  if (!(await ask(`배너 "${f.strTitle}"(${f.lngBannerNo}) 를 지울까요? 손님 화면에서 바로 빠지고 되돌릴 수 없습니다.`, "삭제", "취소"))) return;
  const res = await run(() => qrDeleteBanner(groupCd.value, storeCd.value, f.lngBannerNo));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  resetForm(loaded.value.cd);
  await loadList();
  done("삭제했습니다.");
};
</script>

<style scoped>
.qr014-search-panel {
  --qr014-pad: 7rem;
  --qr014-label-w: 4rem;
  --qr014-gap: 3rem;
  padding: 0.6rem var(--qr014-pad);
  border: 1px solid #cbd5e1;
}
.qr014-search-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--qr014-gap);
  align-items: center;
}
@media (max-width: 1280px) {
  .qr014-search-panel {
    --qr014-pad: 2rem;
    --qr014-gap: 1.5rem;
  }
}
.qr014-cell {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 2rem;
}
.qr014-label {
  flex: 0 0 var(--qr014-label-w);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
}
.qr014-cell-field {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
}
.qr014-pick-slot > *,
.qr014-pick-slot :deep(> div) {
  width: 100%;
  min-width: 0;
}
.qr014-seg {
  display: inline-flex;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  overflow: hidden;
  background: #fff;
  max-width: 100%;
}
.qr014-seg button {
  height: 2rem;
  padding: 0 0.8rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #475569;
  border-right: 1px solid #cbd5e1;
  white-space: nowrap;
}
.qr014-seg button:last-child {
  border-right: 0;
}
.qr014-seg button.on {
  background: #fff7ed;
  color: #c2410c;
  box-shadow: inset 0 -2px 0 #f97316;
}

.qr014-body {
  display: grid;
  grid-template-columns: minmax(0, 11fr) minmax(0, 9fr);
  gap: 1rem;
  padding-right: 1.25rem;
}
.qr014-left,
.qr014-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.qr014-grid {
  flex: 1 1 auto;
  height: 62vh;
  min-height: 16rem;
}
.qr014-scroll {
  flex: 1 1 auto;
  min-height: 0;
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 0.25rem;
}
.qr014-title {
  position: relative;
  padding-left: 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 2rem;
}
.qr014-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 3px;
  border-radius: 2px;
  background: #2563eb;
}
.qr014-count {
  margin-left: 0.35rem;
  font-weight: 500;
  color: #64748b;
  font-size: 0.8rem;
}
.qr014-badge {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
}
.qr014-dirty {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #c2410c;
  background: #fff7ed;
  border: 1px solid #fdba74;
  border-radius: 999px;
}
.qr014-sec {
  margin-bottom: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.qr014-sec-title {
  padding: 0.45rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #334155;
  border-bottom: 1px solid #e2e8f0;
}
.qr014-sec-title::before {
  content: "•";
  margin-right: 0.35rem;
  color: #2563eb;
}
.qr014-form {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr);
  gap: 0.45rem 0.75rem;
  align-items: center;
  padding: 0.6rem 0.75rem;
}
.qr014-span2 {
  grid-column: 1 / -1;
}
.qr014-flabel {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}
.qr014-text {
  font-size: 0.85rem;
  color: #1e293b;
}
.qr014-input {
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
  width: 100%;
}
.qr014-num {
  width: 5rem;
  text-align: right;
}
.qr014-dt {
  width: 13rem;
}
.qr014-find {
  width: 16rem;
}
.qr014-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.qr014-radio {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1.25rem;
  font-size: 0.85rem;
}
.qr014-radio label,
.qr014-check {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.85rem;
  cursor: pointer;
}
.qr014-stores {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 0.25rem 0.75rem;
  max-height: 9rem;
  overflow-y: auto;
  padding: 0.4rem 0.5rem;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
}
.qr014-hint {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 400;
}
.qr014-menu {
  font-size: 0.85rem;
  color: #1e293b;
  min-width: 8rem;
}
.qr014-langtabs {
  display: flex;
  gap: 0.25rem;
  padding: 0.5rem 0.75rem 0;
  border-bottom: 1px solid #e2e8f0;
}
.qr014-langtabs button {
  padding: 0.3rem 0.8rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #475569;
  border: 1px solid #cbd5e1;
  border-bottom: 0;
  border-radius: 0.375rem 0.375rem 0 0;
  background: #f1f5f9;
}
.qr014-langtabs button.has::after {
  content: " ●";
  font-size: 0.6rem;
  color: #65a30d;
}
.qr014-langtabs button.on {
  background: #fff7ed;
  color: #c2410c;
  box-shadow: inset 0 2px 0 #f97316;
}
.qr014-imgrow {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.qr014-imgbtns {
  display: flex;
  gap: 0.35rem;
}
.qr014-img {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 24rem;
  background: #fff;
  border: 1px dashed #cbd5e1;
  border-radius: 0.375rem;
  overflow: hidden;
}
.qr014-img--big {
  aspect-ratio: 1080 / 400;
}
.qr014-img--strip {
  aspect-ratio: 1080 / 180;
}
.qr014-img--popup {
  max-width: 10rem;
  aspect-ratio: 3 / 4;
}
.qr014-img img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.qr014-editor {
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
}
.qr014-edbar {
  display: flex;
  gap: 0.3rem;
  flex-wrap: wrap;
  padding: 0.3rem;
  border-bottom: 1px solid #e2e8f0;
}
.qr014-edbar .pnc-sub-btn {
  height: 1.75rem;
  min-height: 1.75rem;
  padding: 0 0.5rem;
}
.qr014-edbody {
  min-height: 9rem;
  max-height: 22rem;
  overflow-y: auto;
  padding: 0.5rem 0.6rem;
  font-size: 0.875rem;
  line-height: 1.5;
  outline: none;
}
.qr014-edbody :deep(img) {
  max-width: 100%;
}
.qr014-edbody :deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
}
.qr014-btn-add {
  color: #3f6212;
  border-color: #bef264;
  background-color: #f7fee7;
}
.qr014-btn-add:hover:not(:disabled) {
  background-color: #ecfccb;
  border-color: #a3e635;
}

.qr014-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgb(15 23 42 / 0.35);
}
.qr014-pop {
  position: fixed;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 20px 40px rgb(15 23 42 / 0.25);
  overflow: hidden;
}
.qr014-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: move;
}
.qr014-pop-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
}
.qr014-pop-actions {
  display: flex;
  gap: 0.35rem;
  cursor: default;
}
.qr014-pop-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.5rem 0.75rem;
}
.qr014-pop-grid {
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 0.75rem 0.75rem;
}
.qr014-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
}
</style>
