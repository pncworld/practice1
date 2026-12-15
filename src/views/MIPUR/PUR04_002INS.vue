<!-- /*--############################################################################
# Filename : PUR04_002INS.vue
# Description : 구매관리2 > 단가 관리 > 판매 단가 등록
#               (구 오피스 MiPlatform PUR04_002INS 이관, 기본 틀은 PUR04_001INS 매입 단가 등록)
#               판매 단가는 매장유형(mstSubLease) 단위, 테이블 stkSalesPriceHistory
# Date : 2026-12-14
################################################################################*/ -->
<template>
  <div class="flex h-full min-h-0 flex-col">
    <div class="flex shrink-0 justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">
          조회
        </button>
        <button
          v-if="canCopy"
          @click="openCopyPopup"
          class="button copy w-auto excel">
          복사
        </button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div
      class="pur402-search-panel z-10 mt-3 w-full min-h-0 shrink-0 rounded-lg bg-gray-200 px-8 py-3 md:px-12">
      <div class="pur402-wire-grid pur402-wire-grid--search min-w-0">
        <div class="pur402-wire-cell">
          <div class="pur402-wire-label">매장유형</div>
          <div class="pur402-wire-field">
            <select
              v-model="subLease"
              class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @change="onChangeSubLease">
              <option v-if="subLeaseList.length === 0" :value="null">선택</option>
              <option
                v-for="i in subLeaseList"
                :key="i.lngSubLeaseCode"
                :value="i.lngSubLeaseCode">
                {{ i.strSubLeaseName }}
              </option>
            </select>
          </div>
        </div>
        <div class="pur402-wire-cell">
          <div class="pur402-wire-label">자재코드</div>
          <div class="pur402-wire-field">
            <input
              v-model="cond"
              type="text"
              class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              @keydown="stockIdDigits.onKeydown"
              @beforeinput="stockIdDigits.onBeforeInput"
              @paste="stockIdDigits.onPaste"
              @compositionstart="stockIdDigits.onCompositionStart"
              @compositionupdate="stockIdDigits.onCompositionUpdate"
              @compositionend="stockIdDigits.onCompositionEnd"
              @input="stockIdDigits.onInput" />
          </div>
        </div>
        <div class="pur402-wire-cell">
          <div class="pur402-wire-label">자재명</div>
          <div class="pur402-wire-field">
            <input
              v-model="cond2"
              type="text"
              class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2">
      <!-- 1번 그리드: 자재 목록 -->
      <div class="flex min-h-0 min-w-0 flex-col">
        <div class="relative min-h-0 flex-1">
          <Realgrid
            :progname="'PUR04_002INS_VUE'"
            :progid="1"
            :rowData="filteredStockList"
            :setStateBar="false"
            :checkRenderEditable="true"
            :rowStateeditable="false"
            :headerCheckBar="'lngCheck'"
            :setAllCheck="clearStockCheckSignal"
            @updatedRowData="updatedStockRows"
            @clickedRowData="clickedStockRow">
          </Realgrid>
        </div>
      </div>

      <!-- 오른쪽: 입력 + 2번 그리드(단가 이력) -->
      <div class="flex min-h-0 min-w-0 flex-col">
        <div class="shrink-0 flex flex-col gap-2 pb-2">
          <div
            class="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-2.5 md:px-6">
            <p class="min-w-0 text-sm font-bold text-red-500">
              ※판매단가 : 반품/이동 단위 금액
              <span v-if="selectedStockName" class="ml-2 text-gray-700">
                [{{ selectedStockId }}] {{ selectedStockName }}
              </span>
            </p>
            <div class="flex shrink-0 flex-wrap justify-end gap-2">
              <button type="button" class="pnc-sub-btn" @click="addButton">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 3.2v9.6M3.2 8h9.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                </svg>
                신규
              </button>
              <button type="button" class="pnc-sub-btn" @click="saveButton">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.2 8.4 6.4 11.4 12.8 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                저장
              </button>
              <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="deleteButton">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                삭제
              </button>
            </div>
          </div>

          <div class="pur402-search-panel pur402-form rounded-lg bg-gray-100 px-5 py-2.5 md:px-6">
            <div class="pur402-wire-grid pur402-wire-grid--form min-w-0">
              <div class="pur402-wire-cell">
                <div class="pur402-wire-label">적용일</div>
                <div class="pur402-wire-field">
                  <input
                    v-model="applyDate"
                    type="date"
                    class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-1.5 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div class="pur402-wire-cell">
                <div class="pur402-wire-label">부가세 구분</div>
                <div class="pur402-wire-field">
                  <label
                    class="flex cursor-pointer items-center gap-2.5 text-sm text-gray-800"
                    for="pur402-vat">
                    <input
                      id="pur402-vat"
                      v-model="vatIncluded"
                      type="checkbox"
                      class="h-5 w-5 shrink-0 cursor-pointer rounded border-gray-400 text-blue-600 focus:ring-blue-500" />
                    <span>포함</span>
                  </label>
                </div>
              </div>
              <div class="pur402-wire-cell">
                <div class="pur402-wire-label">단가</div>
                <div class="pur402-wire-field">
                  <input
                    v-model="unitPrice"
                    type="text"
                    :disabled="vatIncluded"
                    class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-1.5 text-right text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200"
                    @keydown="priceDigits.onKeydown"
                    @beforeinput="priceDigits.onBeforeInput"
                    @paste="priceDigits.onPaste"
                    @compositionstart="priceDigits.onCompositionStart"
                    @compositionupdate="priceDigits.onCompositionUpdate"
                    @compositionend="priceDigits.onCompositionEnd"
                    @input="priceDigits.onInput" />
                </div>
              </div>
              <div class="pur402-wire-cell">
                <div class="pur402-wire-label">단가(VAT포함)</div>
                <div class="pur402-wire-field">
                  <input
                    v-model="unitPriceVat"
                    type="text"
                    :disabled="!vatIncluded"
                    class="pur402-input h-8 w-full min-w-0 rounded-md border border-solid bg-white px-1.5 text-right text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200"
                    @keydown="priceVatDigits.onKeydown"
                    @beforeinput="priceVatDigits.onBeforeInput"
                    @paste="priceVatDigits.onPaste"
                    @compositionstart="priceVatDigits.onCompositionStart"
                    @compositionupdate="priceVatDigits.onCompositionUpdate"
                    @compositionend="priceVatDigits.onCompositionEnd"
                    @input="priceVatDigits.onInput" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="relative mt-1 min-h-0 flex-1">
          <Realgrid
            :progname="'PUR04_002INS_VUE'"
            :progid="2"
            :rowData="priceList"
            :rowStateeditable="false"
            @clickedRowData="clickedPriceRow">
          </Realgrid>
        </div>
      </div>
    </div>
  </div>

  <!-- 복사 팝업: 원본 매장유형 → 체크한 대상 매장유형 (1번 그리드에서 체크한 자재만) -->
  <Teleport to="body">
    <div v-if="openCopy" class="pur402-overlay" @mousedown.self.prevent>
      <!-- 제목 줄을 끌어 이동, 오른쪽 아래 모서리로 크기 조절 (공통 useFloatPopup) -->
      <div class="pur402-modal" :style="copyPop.style" @mousedown.stop>
        <div class="pur402-modal-bar" @mousedown="copyPop.startDrag">
          <h2 class="pur402-modal-title">판매 단가 복사</h2>
          <div class="flex justify-end gap-2" @mousedown.stop>
            <button type="button" class="pnc-sub-btn" :disabled="copying" @click="copyButton">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <rect x="5" y="5" width="8" height="9" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.5" />
                <path d="M3 11V3.2C3 2.5 3.5 2 4.2 2H10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              복사
            </button>
            <button
              type="button"
              class="pnc-sub-btn pnc-sub-btn--gray"
              :disabled="copying"
              @click="openCopy = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5" />
                <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              닫기
            </button>
          </div>
        </div>
        <div class="mt-3 flex items-center gap-3">
          <div class="pur402-wire-label pur402-sub-label pur402-sub-label--inline">
            <!-- 주는 쪽: 상자에서 나가는 화살표 (복사 대상 아이콘과 짝) -->
            <svg class="pur402-sub-label__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 9.4V2M5 5 8 2l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M2.4 9.6v3.2c0 .7.5 1.2 1.2 1.2h8.8c.7 0 1.2-.5 1.2-1.2V9.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            원본 매장유형
          </div>
          <!-- 원본 매장유형 = 화면에서 고른 매장유형으로 고정 (자재 체크가 그 매장유형 기준이므로) -->
          <select
            v-model="copyFromSubLease"
            disabled
            class="pur402-input h-8 w-56 min-w-0 rounded-md border border-solid bg-gray-100 px-2 text-sm text-gray-700">
            <option
              v-for="i in subLeaseList"
              :key="i.lngSubLeaseCode"
              :value="i.lngSubLeaseCode">
              {{ i.strSubLeaseName }}
            </option>
          </select>
          <span class="text-sm text-gray-600">
            <!-- 누르면 선택한 자재만 따로 보는 팝업 -->
            <button
              type="button"
              class="pur402-picked-link"
              title="선택한 자재 보기"
              :disabled="checkedStockIds.length === 0"
              @mousedown.stop
              @click="openPicked = true">
              선택 자재 {{ checkedStockIds.length }}건
            </button>
            → 아래에서 복사 대상 매장유형을 체크하세요.
          </span>
        </div>
        <div class="mt-3 grid min-h-0 flex-1 grid-cols-[6fr,5fr] gap-3">
          <div class="flex min-h-0 min-w-0 flex-col">
            <div class="pur402-sub-label">
              <!-- 받는 쪽: 상자 안으로 들어오는 화살표 -->
              <svg class="pur402-sub-label__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.8v7.4M5 6.4 8 9.4l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2.4 9.6v3.2c0 .7.5 1.2 1.2 1.2h8.8c.7 0 1.2-.5 1.2-1.2V9.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              복사 대상 매장유형
            </div>
            <div class="relative min-h-0 w-full flex-1">
              <Realgrid
                :progname="'PUR04_002INS_VUE'"
                :progid="3"
                :rowData="copyTargetList"
                :rowStateeditable="false"
                :checkRenderEditable="true"
                :setStateBar="false"
                @updatedRowData="updatedCopyTargets"></Realgrid>
            </div>
          </div>
          <div class="flex min-h-0 min-w-0 flex-col">
            <div class="pur402-sub-label">
              <!-- 진행: 순서대로 처리되는 목록 -->
              <svg class="pur402-sub-label__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 4h7.5M6 8h7.5M6 12h7.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
                <path d="M2.2 3.2 3.6 4 2.2 4.8M2.2 7.2 3.6 8 2.2 8.8M2.2 11.2 3.6 12 2.2 12.8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              복사 진행 목록
            </div>
            <div class="relative min-h-0 w-full flex-1">
              <Realgrid
                :progname="'PUR04_002INS_VUE'"
                :progid="4"
                :rowData="copyQueue"
                :rowStateeditable="false"
                :setStateBar="false"></Realgrid>
            </div>
          </div>
        </div>
        <div class="pur402-modal-resize" title="크기 조절" @mousedown.stop="copyPop.startResize"></div>
      </div>
    </div>

    <!-- 선택 자재 보기 팝업: 복사 팝업 위에 뜸 (보기 전용) -->
    <div v-if="openPicked" class="pur402-overlay pur402-overlay--top" @mousedown.self.prevent>
      <div class="pur402-modal" :style="pickedPop.style" @mousedown.stop>
        <div class="pur402-modal-bar" @mousedown="pickedPop.startDrag">
          <h2 class="pur402-modal-title">선택 자재 ({{ pickedStockList.length }}건)</h2>
          <div class="flex justify-end gap-2" @mousedown.stop>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="openPicked = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5" />
                <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              닫기
            </button>
          </div>
        </div>
        <p class="mt-3 shrink-0 text-sm text-gray-600">
          원본 매장유형에 지금 적용 중인 단가와 그 적용일입니다. (단가가 없는 자재는 빈칸)
        </p>
        <div class="relative mt-2 min-h-0 w-full flex-1">
          <Realgrid
            :progname="'PUR04_002INS_VUE'"
            :progid="5"
            :rowData="pickedStockList"
            :rowStateeditable="false"
            :setStateBar="false"></Realgrid>
        </div>
        <div class="pur402-modal-resize" title="크기 조절" @mousedown.stop="pickedPop.startResize"></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import {
  copySalesPrice,
  deleteSalesPriceHistory,
  getSalesPriceDetailList,
  getSalesPriceStockList,
  getSalesPriceSubLeaseList,
  saveSalesPriceHistory,
} from "@/api/mipur";
import PageName from "@/components/pageName.vue";
import Realgrid from "@/components/realgrid.vue";
import { formatLocalDate, insertPageLog } from "@/customFunc/customFunc";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { useFloatPopup } from "@/utils/floatPopup";
import { makeDigitsOnlyHandlers } from "@/utils/inputRestrict";
import Swal from "sweetalert2";
import { computed, onMounted, ref, watch } from "vue";
import { useStore } from "vuex";

const store = useStore();

/** 구 오피스와 같이 로그인 계정의 매장그룹 기준 */
const groupCd = computed(() => store.state.userData.lngStoreGroup);
/** 구 오피스: lngPositionType 0 이면 복사 버튼 숨김 */
const canCopy = computed(
  () => String(store.state.userData.lngPositionType) !== "0"
);

const warn = (text) =>
  Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });

/* ── 조회 조건 ── */
const subLeaseList = ref([]);
const subLease = ref(null);
const cond = ref("");
const cond2 = ref("");

const stockIdDigits = makeDigitsOnlyHandlers({
  setValue: (v) => {
    cond.value = v;
  },
});

/* ── 1번 그리드: 자재 목록 (조회는 그룹 전체, 자재코드·자재명은 화면에서 바로 거름) ── */
const stockList = ref([]);
const afterSearch = ref(false);

const filteredStockList = computed(() => {
  const code = String(cond.value ?? "").trim();
  const name = String(cond2.value ?? "").trim();
  return stockList.value.filter(
    (r) =>
      (code === "" || String(r.lngStockID ?? "").includes(code)) &&
      matchNameWithChoseong(r.strStockName, name)
  );
});

const selectedStockId = ref("");
const selectedStockName = ref("");

/** 단가가 없으면("") 숫자 열에 0.0 대신 빈칸이 나오도록 null 로 넘긴다 */
const blankIfEmpty = (v) => (v === "" || v === undefined ? null : v);

const searchButton = async () => {
  try {
    store.state.loading = true;
    resetSelection();
    const res = await getSalesPriceStockList(
      groupCd.value,
      0,
      "",
      store.state.userData.strLanguage,
      subLease.value ?? 0
    );
    if (res.data.RESULT_CD !== "00") {
      throw new Error(res.data.RESULT_NM);
    }
    stockList.value = (res.data.List || []).map((r) => ({
      ...r,
      curUnitPrice: blankIfEmpty(r.curUnitPrice),
    }));
    checkedStockRows.value = [];
    clearStockCheckSignal.value = !clearStockCheckSignal.value;
    afterSearch.value = true;
  } catch (error) {
    afterSearch.value = false;
    Swal.fire({
      title: "실패",
      text: "자재 목록을 불러오지 못했습니다.",
      icon: "error",
      confirmButtonText: "확인",
    });
  } finally {
    store.state.loading = false;
  }
};

const resetSelection = () => {
  selectedStockId.value = "";
  selectedStockName.value = "";
  priceList.value = [];
  selectedPrice.value = null;
};

/** 체크 상태 (복사 대상 자재) */
const checkedStockRows = ref([]);
const updatedStockRows = (e) => {
  checkedStockRows.value = Array.isArray(e) ? e : [];
};
const isChecked = (v) => v === true || v === 1 || v === "1" || v === "true";
const checkedStockIds = computed(() =>
  checkedStockRows.value
    .filter((r) => isChecked(r.lngCheck))
    .map((r) => r.lngStockID)
);

/** 조회·저장·삭제·수정 등 서버 호출 동안 항상 로딩 표시 */
const withLoading = async (fn) => {
  store.state.loading = true;
  try {
    return await fn();
  } finally {
    store.state.loading = false;
  }
};

/** 단가 이력 + 품목 리스트 현재 단가 다시 불러오기 (로딩 표시) */
const reloadPrices = () =>
  withLoading(() => Promise.all([loadPriceList(), refreshCurrentPrices()]));

const clickedStockRow = (e) => {
  const row = filteredStockList.value[e?.index];
  if (!row) return;
  selectedStockId.value = row.lngStockID;
  selectedStockName.value = row.strStockName;
  // 품목 클릭은 자주 하므로 로딩 표시 없이 (깜빡임 방지, 사용자 요청 2026-12-15)
  loadPriceList();
};

/* ── 2번 그리드: 매장유형별 단가 이력 ── */
const priceList = ref([]);
const selectedPrice = ref(null);

const loadPriceList = async () => {
  selectedPrice.value = null;
  if (!selectedStockId.value || subLease.value === null) {
    priceList.value = [];
    return;
  }
  try {
    const res = await getSalesPriceDetailList(
      groupCd.value,
      subLease.value,
      selectedStockId.value
    );
    priceList.value = res.data.RESULT_CD === "00" ? res.data.List : [];
  } catch (error) {
    priceList.value = [];
  }
};

/**
 * 1번 그리드 현재 단가만 고른 매장유형 기준으로 다시 채운다
 * (자재 목록·체크 상태·선택 자재는 그대로 두고 curUnitPrice 만 바꿈)
 */
/** 1번 그리드 헤더 전체선택 + 행 체크 해제 신호 (Realgrid setAllCheck watch, 값만 뒤집음) */
const clearStockCheckSignal = ref(false);

const refreshCurrentPrices = async ({ clearChecks = false } = {}) => {
  if (!afterSearch.value) return;
  // 매장유형 변경·복사 완료 때는 체크를 모두 푼다 (체크는 그 매장유형 기준 선택이므로)
  if (clearChecks) {
    checkedStockRows.value = [];
    clearStockCheckSignal.value = !clearStockCheckSignal.value;
  }
  try {
    const res = await getSalesPriceStockList(
      groupCd.value,
      0,
      "",
      store.state.userData.strLanguage,
      subLease.value ?? 0
    );
    if (res.data.RESULT_CD !== "00") return;
    // 현재 단가와 그 적용일 (선택 자재 팝업의 적용일·적용단가)
    const priceById = new Map(
      (res.data.List || []).map((r) => [String(r.lngStockID), r])
    );
    const checkById = new Map(
      checkedStockRows.value.map((r) => [String(r.lngStockID), r.lngCheck])
    );
    stockList.value = stockList.value.map((r) => ({
      ...r,
      lngCheck: clearChecks
        ? "0"
        : checkById.get(String(r.lngStockID)) ?? r.lngCheck,
      curUnitPrice: blankIfEmpty(priceById.get(String(r.lngStockID))?.curUnitPrice),
      dtmFromDate: priceById.get(String(r.lngStockID))?.dtmFromDate ?? "",
    }));
  } catch (error) {
    // 현재 단가 갱신 실패는 화면 작업을 막지 않는다
  }
};

const onChangeSubLease = () =>
  withLoading(() =>
    Promise.all([loadPriceList(), refreshCurrentPrices({ clearChecks: true })])
  );

const clickedPriceRow = (e) => {
  selectedPrice.value = priceList.value[e?.index] ?? null;
};

/* ── 입력 (구 오피스: 정수, VAT = 단가 + 반올림(단가×0.1), 역산 = 반올림(VAT÷1.1)) ── */
const applyDate = ref(formatLocalDate(new Date()));
const vatIncluded = ref(false);
const unitPrice = ref("");
const unitPriceVat = ref("");

const calcVat = (v) => {
  if (v === "") return "";
  const p = Number(v);
  return String(p + Math.round(p * 0.1));
};
const calcNoVat = (v) => {
  if (v === "") return "";
  return String(Math.round(Number(v) / 1.1));
};

const priceDigits = makeDigitsOnlyHandlers({
  setValue: (v) => {
    unitPrice.value = v;
  },
  onCommit: (v) => {
    unitPriceVat.value = calcVat(v);
  },
});
const priceVatDigits = makeDigitsOnlyHandlers({
  setValue: (v) => {
    unitPriceVat.value = v;
  },
  onCommit: (v) => {
    unitPrice.value = calcNoVat(v);
  },
});

const resetForm = () => {
  applyDate.value = formatLocalDate(new Date());
  unitPrice.value = "";
  unitPriceVat.value = "";
};

const addButton = () => {
  resetForm();
};

const saveButton = async () => {
  if (!afterSearch.value) return warn("조회를 먼저해주세요.");
  if (!selectedStockId.value) return warn("자재를 먼저 선택해주세요.");
  if (subLease.value === null) return warn("매장유형을 선택해주세요.");
  const ymd = String(applyDate.value ?? "").replaceAll("-", "");
  if (ymd.length < 8) return warn("적용일을 입력하십시오.");
  if (String(unitPrice.value ?? "") === "") return warn("단가를 입력하십시오.");

  // 적용일이 마지막 적용일 이하이면 이전 단가의 종료일이 시작일보다 앞서게 되므로 막는다
  const lastFrom = (priceList.value || [])
    .map((r) => String(r.dtmFromDate ?? "").replace(/\D/g, ""))
    .filter((d) => d.length === 8)
    .sort()
    .pop();
  if (lastFrom && ymd <= lastFrom) {
    return warn(
      `적용일은 마지막 적용일(${lastFrom.slice(0, 4)}-${lastFrom.slice(4, 6)}-${lastFrom.slice(6, 8)})보다 뒤여야 합니다.`
    );
  }

  try {
    store.state.loading = true;
    const res = await saveSalesPriceHistory(
      groupCd.value,
      subLease.value,
      selectedStockId.value,
      ymd,
      unitPrice.value,
      store.state.userData.lngSequence
    );
    store.state.loading = false;
    if (res.data.RESULT_CD === "00") {
      await Swal.fire({
        title: "성공",
        text: "저장되었습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
      resetForm();
    } else {
      await Swal.fire({
        title: "실패",
        // 프로시저 적용일 검사(RAISERROR) 문구는 그대로 보여 주고, 그 밖의 오류는 기본 문구
        text: String(res.data.RESULT_NM ?? "").includes("마지막 적용일")
          ? res.data.RESULT_NM
          : "저장에 실패하였습니다.",
        icon: "error",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
    store.state.loading = false;
  } finally {
    await reloadPrices();
  }
};

const deleteButton = async () => {
  if (!afterSearch.value) return warn("조회를 먼저해주세요.");
  if (!selectedPrice.value) return warn("삭제할 단가를 선택해주세요.");
  if (String(selectedPrice.value.dtmToDate) !== "99991231") {
    return warn("마지막일자 단가만 삭제 가능합니다.");
  }

  const ok = await Swal.fire({
    title: "삭제",
    text: `적용일 ${selectedPrice.value.dtmFromDate} 단가를 삭제할까요?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!ok.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await deleteSalesPriceHistory(
      groupCd.value,
      subLease.value,
      selectedStockId.value,
      selectedPrice.value.dtmFromDate,
      selectedPrice.value.dtmToDate
    );
    store.state.loading = false;
    if (res.data.RESULT_CD === "00") {
      await Swal.fire({
        title: "성공",
        text: "삭제되었습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      await Swal.fire({
        title: "실패",
        text:
          res.data.RESULT_CD === "97"
            ? res.data.RESULT_NM
            : "삭제에 실패하였습니다.",
        icon: "error",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
    store.state.loading = false;
  } finally {
    await reloadPrices();
  }
};

/* ── 복사 팝업 ── */
const openCopy = ref(false);
// 복사 팝업: 제목 줄로 이동, 오른쪽 아래 모서리로 크기 조절 (열 때마다 가운데·기본 크기)
const copyPop = useFloatPopup({
  width: 832,
  height: 576,
  minWidth: 560,
  minHeight: 360,
});
watch(openCopy, (shown) => {
  if (shown) copyPop.place();
  else openPicked.value = false;
});

/* 선택 자재 보기 팝업 (복사 팝업의 '선택 자재 N건' 클릭) */
const openPicked = ref(false);
const pickedPop = useFloatPopup({
  width: 640,
  height: 420,
  minWidth: 420,
  minHeight: 260,
});
watch(openPicked, (shown) => {
  if (shown) pickedPop.place();
});
const pickedStockList = computed(() => {
  const ids = new Set(checkedStockIds.value.map((v) => String(v)));
  return stockList.value.filter((r) => ids.has(String(r.lngStockID)));
});
const copying = ref(false);
const copyFromSubLease = ref(null);
const copyTargetList = ref([]);
const copyTargetRows = ref([]);
const copyQueue = ref([]);

const openCopyPopup = () => {
  if (!afterSearch.value) return warn("조회를 먼저해주세요.");
  copyFromSubLease.value = subLease.value;
  // 복사 대상에서 원본 매장유형은 뺀다
  copyTargetList.value = subLeaseList.value
    .filter((r) => String(r.lngSubLeaseCode) !== String(subLease.value))
    .map((r) => ({ ...r, lngCheck: "0" }));
  copyTargetRows.value = [];
  copyQueue.value = [];
  openCopy.value = true;
};

const updatedCopyTargets = (e) => {
  copyTargetRows.value = Array.isArray(e) ? e : [];
};

const copyButton = async () => {
  const stockIds = checkedStockIds.value;
  const targets = copyTargetRows.value.filter(
    (r) =>
      isChecked(r.lngCheck) &&
      String(r.lngSubLeaseCode) !== String(copyFromSubLease.value)
  );
  if (stockIds.length === 0 || targets.length === 0) {
    return warn("복사하려는 자재 또는 매장유형을 선택하십시오.");
  }
  if (stockIds.length === stockList.value.length) {
    const ok = await Swal.fire({
      title: "확인",
      text: "모든 자재를 선택하면 실행하는데 시간이 많이 걸립니다. 그래도 실행하시겠습니까?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "실행",
      cancelButtonText: "취소",
    });
    if (!ok.isConfirmed) return;
  }

  copying.value = true;
  store.state.loading = true;
  copyQueue.value = targets.map((r) => ({
    lngSubLeaseCode: r.lngSubLeaseCode,
    strSubLeaseName: r.strSubLeaseName,
  }));
  let failed = "";
  try {
    for (const t of targets) {
      const res = await copySalesPrice(
        groupCd.value,
        copyFromSubLease.value,
        t.lngSubLeaseCode,
        stockIds.join(";")
      );
      if (res.data.RESULT_CD !== "00") {
        failed = t.strSubLeaseName;
        break;
      }
      copyQueue.value = copyQueue.value.filter(
        (q) => String(q.lngSubLeaseCode) !== String(t.lngSubLeaseCode)
      );
    }
  } catch (error) {
    failed = failed || "알 수 없음";
  } finally {
    copying.value = false;
    store.state.loading = false;
  }

  if (failed) {
    await Swal.fire({
      title: "실패",
      text: `판매단가 복사에 실패하였습니다. (매장유형: ${failed})`,
      icon: "error",
      confirmButtonText: "확인",
    });
    return;
  }
  await Swal.fire({
    title: "성공",
    text: "복사가 완료되었습니다.",
    icon: "success",
    confirmButtonText: "확인",
  });
  openCopy.value = false;
  await withLoading(() =>
    Promise.all([loadPriceList(), refreshCurrentPrices({ clearChecks: true })])
  );
};

/* ── 화면 Load ── */
const loadSubLeaseList = async () => {
  try {
    const res = await getSalesPriceSubLeaseList(groupCd.value);
    subLeaseList.value = res.data.RESULT_CD === "00" ? res.data.List : [];
  } catch (error) {
    subLeaseList.value = [];
  }
  subLease.value =
    subLeaseList.value.length > 0 ? subLeaseList.value[0].lngSubLeaseCode : null;
};

watch(groupCd, async () => {
  stockList.value = [];
  afterSearch.value = false;
  resetSelection();
  await withLoading(loadSubLeaseList);
});

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
  await withLoading(loadSubLeaseList);
  // 구 오피스와 같이 화면을 열면 자재 목록을 바로 조회
  await searchButton();
});
</script>

<style scoped>
/* 조회 AREA·입력 AREA — PUR04_001INS 기본 틀, 반응형(minmax(0,1fr)) */
.pur402-search-panel {
  --pur402-border: #cbd5e1;
  --pur402-label-col: 6.25rem;
}

.pur402-wire-grid {
  display: grid;
  width: 100%;
  min-width: 0;
  align-items: center;
  column-gap: 1.125rem;
  row-gap: 0.625rem;
}

.pur402-wire-grid--search {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.pur402-wire-grid--form {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.pur402-wire-cell {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
}

.pur402-wire-label {
  flex: 0 0 var(--pur402-label-col, 6.25rem);
  width: var(--pur402-label-col, 6.25rem);
  min-width: 0;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(17 24 39);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pur402-wire-field {
  display: flex;
  min-width: 0;
  width: 100%;
  max-width: 14rem;
  flex: 1 1 auto;
  align-items: center;
}

.pur402-form .pur402-wire-field {
  max-width: 11rem;
}

.pur402-input {
  box-sizing: border-box;
  height: 2rem !important;
  min-height: 2rem;
  border: 1px solid var(--pur402-border, #cbd5e1) !important;
}

.pur402-input:focus {
  border-color: #3b82f6 !important;
}

/* 복사 팝업 */
.pur402-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(0 0 0 / 0.5);
}

.pur402-modal {
  --pur402-border: #cbd5e1;
  --pur402-label-col: 7rem;
  position: fixed;
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  padding: 0 1.5rem 1.25rem;
  border-radius: 1rem;
  background: #fff;
  box-shadow: 0 10px 30px rgb(15 23 42 / 0.25);
}

/* 팝업 안 그리드 소제목: 팝업 제목(파란 세로 바)보다 한 단계 아래 → 뜻을 나타내는 남회색 아이콘,
   글자는 같은 단계인 '원본 매장유형' 레이블(pur402-wire-label)과 동일 */
.pur402-sub-label {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.375rem;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(17 24 39);
}

/* 원본 매장유형: 같은 줄 콤보 앞 레이블, 아래 여백 없이 고정 폭 유지 */
.pur402-sub-label--inline {
  flex: 0 0 auto;
  width: auto;
  overflow: visible;
  margin-bottom: 0;
  justify-content: flex-start;
  text-align: left;
}

.pur402-sub-label__icon {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  color: #475569;
}

/* 선택 자재 보기 팝업은 복사 팝업 위 */
.pur402-overlay--top {
  z-index: 10060;
  background: rgb(0 0 0 / 0.25);
}

/* '선택 자재 N건' — 누르면 선택 자재 팝업 (밑줄 글자 링크) */
.pur402-picked-link {
  padding: 0;
  border: 0;
  background: none;
  font-weight: 700;
  color: #c2410c;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.pur402-picked-link:hover:not(:disabled) {
  color: #9a3412;
}

.pur402-picked-link:disabled {
  color: rgb(107 114 128);
  text-decoration: none;
  cursor: default;
}

/* 제목 줄: 끌어서 이동 */
.pur402-modal-bar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin: 0 -1.5rem;
  padding: 1rem 1.5rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  cursor: move;
  user-select: none;
}

/* 오른쪽 아래 모서리: 끌어서 크기 조절 */
.pur402-modal-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
  background: linear-gradient(
    135deg,
    transparent 50%,
    #94a3b8 50%,
    #94a3b8 62%,
    transparent 62%,
    transparent 74%,
    #94a3b8 74%
  );
}

.pur402-modal-title {
  position: relative;
  padding-left: 0.75rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: rgb(17 24 39);
}

.pur402-modal-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.2rem;
  bottom: 0.2rem;
  width: 4px;
  border-radius: 2px;
  background: #2563eb;
}
</style>
