<!-- /*--############################################################################
# Filename : CRM05_007INS.vue                                                  
# Description : 고객관리 > 고객 포인트 관리> 보너스포인트                      
# Date :2025-06-18                                                             
# Author : 권맑음                     
################################################################################*/ -->
<template>
  <div class="flex h-full min-h-0 flex-col" @click="handleParentClick">
    <div
      class="flex shrink-0 items-center justify-between gap-3 overflow-y-hidden">
      <PageName></PageName>
      <div class="flex shrink-0 items-center justify-end space-x-2 pr-5">
        <button type="button" class="button save md:w-auto w-14" @click="saveButton">
          저장
        </button>
      </div>
    </div>

    <div
      class="crm05-search-panel z-10 mt-3 w-full max-w-[min(100%,1680px)] min-w-0 shrink-0 self-center overflow-x-auto rounded-lg bg-gray-200 px-5 py-3 sm:px-8 md:px-12 lg:px-14 xl:px-16 xl:py-3.5 2xl:px-20">
      <div
        class="crm05-wire-grid min-w-0"
        :style="{
          '--crm05-control-border': crm05ControlBorder,
          '--crm05-col-gutter': crm05ColGutter,
          '--crm05-row-gap': crm05RowGap,
          '--crm05-label-col': crm05LabelCol,
        }">
        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">고객카드번호</div>
          <div class="crm05-wire-field min-w-0 crm05-field-with-btn">
            <input
              id="crm05-card"
              v-model="pcond"
              type="text"
              disabled
              class="crm05-sg-input h-8 min-h-8 min-w-0 flex-1 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700"
              autocomplete="off" />
            <button type="button" class="crm05-secondary-btn shrink-0" @click="showPopup = true">
              조회
            </button>
          </div>
        </div>

        <div
          class="crm05-wire-cell crm05-bonus-required rounded-lg border-2 border-amber-400 bg-amber-50 px-2 py-1 shadow-sm ring-2 ring-amber-300/70 sm:px-2.5">
          <div class="crm05-wire-label text-amber-950">보너스포인트</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-bonus-edit"
              ref="bonusPointInputRef"
              type="text"
              inputmode="numeric"
              lang="en"
              autocomplete="off"
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border-2 border-amber-500 bg-white px-2 text-sm text-gray-800 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400"
              @focus="onBonusPointFocus"
              @beforeinput="onBonusPointBeforeInput"
              @compositionend="onBonusPointCompositionEnd"
              @compositionupdate="onBonusPointCompositionUpdate"
              @keydown="onBonusPointKeydown"
              @keyup="onBonusPointKeyup"
              @paste="onBonusPointPaste"
              @input="onBonusPointInput" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">고객명</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-name"
              v-model="pcond3"
              type="text"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">전화번호</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-phone"
              v-model="pcond5"
              type="text"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">방문횟수</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-visit"
              v-model="pcond6"
              type="text"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">실매출액</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-act"
              v-model="pcond7"
              type="text"
              inputmode="decimal"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">누적포인트</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-sale-pt"
              v-model="pcond8"
              type="text"
              inputmode="decimal"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">보너스포인트</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-bonus-cur"
              v-model="pcond9"
              type="text"
              inputmode="decimal"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">사용포인트</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-used"
              v-model="pcond10"
              type="text"
              inputmode="decimal"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell">
          <div class="crm05-wire-label">잔여포인트</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-rem"
              v-model="pcond11"
              type="text"
              inputmode="decimal"
              disabled
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-slate-100 px-2 text-sm text-slate-700" />
          </div>
        </div>

        <div class="crm05-wire-cell crm05-span-full">
          <div class="crm05-wire-label">적립사유</div>
          <div class="crm05-wire-field min-w-0">
            <input
              id="crm05-earn-reason"
              v-model="pcond12"
              type="text"
              class="crm05-sg-input h-8 min-h-8 w-full min-w-0 rounded-md border border-solid bg-white px-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
      </div>
    </div>

    <div
      class="mx-auto mt-2 flex min-h-0 min-w-0 max-w-[min(100%,1680px)] flex-1 flex-col overflow-hidden px-1 pb-1 w-full">
      <div class="relative min-h-0 w-full flex-1 basis-0">
        <Realgrid
          :progname="'CRM05_007INS_VUE'"
          :progid="1"
          :rowData="rowData"
          :reload="reload"
          :rowStateeditable="false">
        </Realgrid>
      </div>
    </div>
  </div>

  <CustomerSearch
    v-if="showPopup"
    @strCCardID="strCCardID"
    @strCustName="strCustName"
    @strMobile="strMobile"
    @strHomeAddr1="strHomeAddr1"
    @lngVisitCnt="lngVisitCnt"
    @lngActAmt="lngActAmt"
    @lngSalePoint="lngSalePoint"
    @lngBonusPoint="lngBonusPoint"
    @lngUsedPoint="lngUsedPoint"
    @lngRemPoint="lngRemPoint"
    @lngStoreCode="lngStoreCode"
    @lngCustNo="lngCustNo"
    @closePopUp="showPopup = false"></CustomerSearch>
</template>
<script setup>
import {
  getCardChangeInfo,
  getPointHistoryList,
  updateBonusPoint,
} from "@/api/micrm";
import CustomerSearch from "@/components/customerSearch.vue";
/**
 *  매출 일자 세팅 컴포넌트
 *  */

/**
 *  페이지명 자동 입력 컴포넌트
 *  */

import PageName from "@/components/pageName.vue";
/**
 * 	매장 단일 선택 컴포넌트
 */
/**
 * 	그리드 생성
 */

import Realgrid from "@/components/realgrid.vue";
/**
 *  페이지로그 자동 입력
 *  */

import { insertPageLog } from "@/customFunc/customFunc";
import Swal from "sweetalert2";
/**
 *  경고창 호출 라이브러리
 *  */

/*
 * 공통 표준  Function
 */

import { computed, nextTick, onMounted, ref, watch } from "vue";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";
/**
 * 	화면 Load시 실행 스크립트
 */

onMounted(async () => {
  const pageLog = await insertPageLog(store.state.activeTab2);
});

const reload = ref(false);
const rowData = ref([]);
const rowData2 = ref([]);
const afterSearch = ref(false);

const rowData3 = ref([]);
const rowData4 = ref([]);
const condValue = ref(0);
const store = useStore();

/** 보너스포인트 폼 — CRM01_008 카드교체와 동일 톤 */
const crm05ControlBorder = "#cbd5e1";
const crm05ColGutter = "1.25rem";
const crm05RowGap = "0.6875rem";
const crm05LabelCol = "8rem";

const cond = ref(0);
const cond2 = ref("");
const datepicker = ref(null);
const closePopUp = ref(false);

const pcond = ref();
/** 보너스포인트 입력값 — 숫자만(문자열). 표시는 비제어 input에 콤마 마스킹으로 반영 */
const pcond2 = ref("");
const pcond3 = ref();
const pcond4 = ref(0);
const pcond5 = ref();
const pcond6 = ref();
const pcond7 = ref();
const pcond8 = ref();
const pcond9 = ref();
const pcond10 = ref();
const pcond11 = ref();
const pcond12 = ref();

const showPopup = ref(false);

/** 비제어 input과 동기 — Vue는 IME 조합 중 :value를 갱신하지 않아 한글이 남는 문제가 있음 */
const bonusPointInputRef = ref(null);

/** 2026-12-15 요청: 마이너스(차감) 다시 허용 — 맨 앞의 '-' 하나만 받고 나머지는 숫자만 */
const toBonusValue = (raw) => {
  const s = String(raw ?? "");
  const neg = s.includes("-"); // '-' 는 맨 앞에만 들어가므로, 있으면 차감
  const digits = s.replace(/\D/g, "");
  return (neg ? "-" : "") + digits;
};

const bonusPointDisplay = computed(() => {
  const v = toBonusValue(pcond2.value);
  const neg = v.startsWith("-");
  const d = neg ? v.slice(1) : v;
  if (!d) return neg ? "-" : "";
  return (neg ? "-" : "") + d.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
});

const applyBonusInputFromDom = (el) => {
  if (!el) return;
  pcond2.value = toBonusValue(el.value);
  const formatted = bonusPointDisplay.value;
  if (el.value !== formatted) {
    el.value = formatted;
  }
};

const onBonusPointFocus = (e) => {
  const el = e.target;
  el.value = bonusPointDisplay.value;
};

const onBonusPointInput = (e) => {
  applyBonusInputFromDom(e.target);
};

const onBonusPointKeyup = (e) => {
  applyBonusInputFromDom(e.target);
};

/** 표시 문자열 기준 커서 위치 → 숫자만 있는 문자열에서의 인덱스 */
const displayCaretToDigitIndex = (display, caret) => {
  let n = 0;
  const upto = Math.min(Math.max(0, caret), display.length);
  for (let i = 0; i < upto; i++) {
    if (display[i] >= "0" && display[i] <= "9") n++;
  }
  return n;
};

const mergeBonusPaste = (el, pasteText) => {
  const pasteDigits = String(pasteText ?? "").replace(/\D/g, "");
  const display = bonusPointDisplay.value;
  const start = el.selectionStart ?? 0;
  const end = el.selectionEnd ?? start;
  const cur = toBonusValue(pcond2.value);
  let neg = cur.startsWith("-");
  // 맨 앞에 '-' 로 시작하는 값을 붙여 넣으면 차감으로 본다
  if (start === 0 && /^\s*-/.test(String(pasteText ?? ""))) neg = true;
  if (!pasteDigits && !neg) return;
  const d = neg && cur.startsWith("-") ? cur.slice(1) : cur;
  const a = displayCaretToDigitIndex(display, start);
  const b = displayCaretToDigitIndex(display, end);
  pcond2.value = (neg ? "-" : "") + d.slice(0, a) + pasteDigits + d.slice(b);
  nextTick(() => {
    if (el) el.value = bonusPointDisplay.value;
  });
};

const onBonusPointBeforeInput = (e) => {
  const t = e.inputType || "";
  if (t === "deleteCompositionText") {
    return;
  }
  /** 숫자 전용: IME 조합으로 들어오는 텍스트는 모두 차단(숫자만 insertCompositionText는 사실상 없음) */
  if (t === "insertCompositionText") {
    e.preventDefault();
    return;
  }
  if (t === "insertText" && e.data != null && /[^\d-]/.test(e.data)) {
    e.preventDefault();
    return;
  }
  // '-' 앞(맨 앞)에는 아무것도 넣지 않는다
  const el = e.target;
  if (
    t === "insertText" &&
    String(el.value ?? "").startsWith("-") &&
    (el.selectionStart ?? 0) === 0 &&
    (el.selectionEnd ?? 0) === 0
  ) {
    e.preventDefault();
  }
};

const onBonusPointCompositionEnd = (e) => {
  applyBonusInputFromDom(e.target);
};

/** 조합 중에도 DOM을 직접 덮어 한글 조합이 화면에 남지 않게 함 */
const onBonusPointCompositionUpdate = (e) => {
  applyBonusInputFromDom(e.target);
};

const onBonusPointKeydown = (e) => {
  /** isComposing일 때 return 하면 한글 조합 키가 그대로 통과함 */
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const passKeys = new Set([
    "Tab",
    "Backspace",
    "Delete",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    "Escape",
    "Enter",
  ]);
  if (passKeys.has(e.key)) return;
  if (e.key.length === 1 && e.key >= "0" && e.key <= "9") {
    // '-' 앞에는 숫자를 넣지 않는다 (예: 커서가 맨 앞인 '-100' 에서 5 → '5-100' 방지)
    const el = e.target;
    const v = String(el.value ?? "");
    if (v.startsWith("-") && (el.selectionStart ?? 0) === 0 && (el.selectionEnd ?? 0) === 0) e.preventDefault();
    return;
  }
  // '-' 는 맨 앞에서 한 번만 (차감)
  if (e.key === "-") {
    const el = e.target;
    if ((el.selectionStart ?? 0) === 0 && !String(el.value ?? "").slice(el.selectionEnd ?? 0).includes("-")) return;
  }
  e.preventDefault();
};

const onBonusPointPaste = (e) => {
  e.preventDefault();
  const raw =
    e.clipboardData?.getData("text/plain") ??
    (typeof window !== "undefined" ? window.clipboardData?.getData("Text") : "") ??
    "";
  mergeBonusPaste(e.target, String(raw));
};

watch(pcond2, () => {
  nextTick(() => {
    const el = bonusPointInputRef.value;
    if (!el || document.activeElement === el) return;
    const f = bonusPointDisplay.value;
    if (el.value !== f) el.value = f;
  });
});

/**
 * 매출 일자 안 라디오박스 닫기 위한 외부 클릭 감지 함수
 */

const handleParentClick = (e) => {
  const datepickerEl = datepicker.value?.$el;
  if (datepickerEl && datepickerEl.contains(e.target)) {
    return;
  }
  closePopUp.value = !closePopUp.value;
};

const searchNum = ref(0);

/**
 *  조회 함수
 */

const searchButton = async () => {
  try {
    store.state.loading = true;
    initGrid();
    let res;
    if (cond.value == 0) {
      res = await getCardChangeInfo(
        store.state.userData.lngStoreGroup,
        null,
        cond2.value,
        null
      );
    } else if (cond.value == 1) {
      res = await getCardChangeInfo(
        store.state.userData.lngStoreGroup,
        null,
        null,
        cond2.value
      );
    } else {
      res = await getCardChangeInfo(
        store.state.userData.lngStoreGroup,
        null,
        null,
        null,
        "1",
        cond2.value
      );
    }
    ////console.log(res);

    rowData2.value = res.data.List;
    ////console.log(res);
    afterSearch.value = true;
  } catch (error) {
    afterSearch.value = false;
    //comsole.log(error);
  } finally {
    store.state.loading = false;
  }
};

const selectedStoreCd = ref();
const selectedCustNo = ref();

const strCCardID = (e) => {
  pcond.value = e;
};
const strCustName = (e) => {
  pcond3.value = e;
};
const strMobile = (e) => {
  pcond5.value = e;
};
const lngVisitCnt = (e) => {
  pcond6.value = e;
};
const lngActAmt = (e) => {
  pcond7.value = e;
};
const lngSalePoint = (e) => {
  pcond8.value = e;
};
const lngBonusPoint = (e) => {
  pcond9.value = e;
};
const lngUsedPoint = (e) => {
  pcond10.value = e;
};
const lngRemPoint = (e) => {
  pcond11.value = e;
};
const lngStoreCode = (e) => {
  selectedStoreCd.value = e;
};
const lngCustNo = async (e) => {
  selectedCustNo.value = e;

  try {
    store.state.loading = true;
    const res = await getPointHistoryList(
      store.state.userData.lngStoreGroup,
      selectedCustNo.value,
      pcond.value
    );

    rowData.value = res.data.List;
  } catch (error) {
  } finally {
    store.state.loading = false;
  }
};

const checkCard = ref(false);

const saveButton = async () => {
  if (selectedCustNo.value == null || String(selectedCustNo.value).trim() === "") {
    Swal.fire({
      title: "경고",
      text: "조회를 먼저해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });

    return;
  }

  // 정수만 (마이너스 = 차감). 소수점·0 은 저장하지 않는다
  const bonusVal = toBonusValue(pcond2.value);
  const point = /^-?\d+$/.test(bonusVal) ? Number(bonusVal) : NaN;
  if (!Number.isInteger(point) || point === 0 || Math.abs(point) > 2147483647) {
    Swal.fire({
      title: "경고",
      text: "보너스포인트를 먼저 입력해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });

    return;
  }

  if (saving.value) return; // 저장 중 다시 눌러 두 번 들어가는 것을 막는다

  const pointText = Math.abs(point).toLocaleString();
  if (point < 0) {
    // 차감은 잔여포인트를 넘을 수 없다 (잔여포인트가 마이너스가 되지 않게)
    const remText = String(pcond11.value ?? "").replace(/,/g, "").trim();
    const remPoint = Number(remText);
    if (remText !== "" && Number.isFinite(remPoint) && remPoint + point < 0) {
      Swal.fire({
        title: "경고",
        text: `잔여포인트(${remPoint.toLocaleString()}점)보다 많이 차감할 수 없습니다.`,
        icon: "warning",
        confirmButtonText: "확인",
      });
      return;
    }
  }
  // 적립·차감 모두 저장 전에 확인 (숫자 잘못 입력 방지)
  const ok = await Swal.fire({
    title: point < 0 ? "포인트 차감" : "포인트 적립",
    // 차감은 글자를 빨강으로 강조 (2026-12-15 요청). pointText 는 숫자·쉼표만이라 html 로 넣어도 안전
    html: `보너스포인트 ${pointText}점을 ${
      point < 0 ? '<span style="color:#dc2626;font-weight:700">차감</span>' : "적립"
    }합니다. 저장할까요?`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: point < 0 ? "차감" : "적립",
    cancelButtonText: "취소",
  });
  if (!ok.isConfirmed) return;

  saving.value = true;
  let saved = false;
  try {
    store.state.loading = true;
    const res = await updateBonusPoint(
      store.state.userData.lngStoreGroup,
      selectedStoreCd.value ?? "",
      selectedCustNo.value,
      store.state.userData.lngSequence,
      point,
      // 2026-12-15: 적립사유를 한 번도 안 건드리면 값이 undefined 라 요청에서 POINT_RSN 이 빠지고,
      // ASMX 가 "매개변수 누락"으로 거절해 첫 저장이 항상 실패했다 (두 번째는 화면 초기화로 "" 가 되어 성공) → 빈 문자열로 보낸다
      pcond12.value ?? ""
    );

    // 2026-12-15: 서버 결과(RESULT_CD)가 00 일 때만 성공으로 본다 (예전에는 실패해도 성공 창이 떠서 두 번 등록하는 일이 있었음)
    if (res?.data?.RESULT_CD === "00") {
      saved = true;
      Swal.fire({
        title: "성공",
        text: point < 0 ? `보너스포인트 ${pointText}점을 차감했습니다.` : `보너스포인트 ${pointText}점을 적립했습니다.`,
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      Swal.fire({
        title: "저장 실패",
        text: `저장되지 않았습니다. ${res?.data?.RESULT_NM || ""}`.trim(),
        icon: "error",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
    // 응답을 못 받은 경우: 서버에는 저장됐을 수도 있으므로 아래에서 다시 조회한 이력을 보고 판단하게 안내
    Swal.fire({
      title: "확인 필요",
      text: "저장 결과를 받지 못했습니다. 아래 포인트 이력에 방금 입력한 내용이 있는지 먼저 확인한 뒤, 없을 때만 다시 저장해 주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
  } finally {
    // 화면을 비우지 않고 같은 고객의 포인트·이력을 다시 불러와 저장 결과를 바로 보이게 한다
    await reloadCustomerPoint();
    if (saved) {
      pcond2.value = "";
      pcond12.value = "";
    }
    store.state.loading = false;
    saving.value = false;
  }
};

const saving = ref(false);

/** 저장 뒤 같은 고객의 포인트(적립·보너스·사용·잔여)와 포인트 이력을 다시 조회 */
const reloadCustomerPoint = async () => {
  const custNo = selectedCustNo.value;
  if (custNo == null || custNo === "") return;
  const group = store.state.userData.lngStoreGroup;
  try {
    const [info, hist] = await Promise.all([
      getCardChangeInfo(group, custNo, "", "", "1", ""),
      getPointHistoryList(group, custNo, pcond.value),
    ]);
    const row = (info?.data?.List || []).find((r) => String(r.lngCustNo) === String(custNo));
    if (row) {
      pcond8.value = row.lngSalePoint;
      pcond9.value = row.lngBonusPoint;
      pcond10.value = row.lngUsedPoint;
      pcond11.value = row.lngRemPoint;
    }
    rowData.value = hist?.data?.List || [];
  } catch (error) {
    // 다시 조회 실패는 저장 결과와 무관하므로 화면 값만 그대로 둔다
  }
};
/**
 * 페이지 매장 코드 세팅
 */

/**
 * 그리드 초기화
 */

const initGrid = () => {
  if (rowData.value.length > 0) {
    rowData.value = [];
  }
  pcond.value = "";
  pcond2.value = "";
  pcond3.value = "";
  pcond4.value = "0";
  pcond5.value = "";
  pcond6.value = "";
  pcond7.value = "";
  pcond8.value = "";
  pcond9.value = "";
  pcond10.value = "";
  pcond11.value = "";
  pcond12.value = "";
  nextTick(() => {
    const el = bonusPointInputRef.value;
    if (el) el.value = "";
  });
};

//엑셀 버튼 처리 함수
const exportExcel = ref(false);
/**
 * 엑셀 내보내기 함수
 */

const excelButton = () => {
  documentSubTitle.value = selectedDate.value + "\n" + selectedExcelList.value;

  //documentSubTitle.value += "\n";
  exportExcel.value = !exportExcel.value;
};

// 엑셀 추출
const documentSubTitle = ref("");
const selectedExcelList = ref("");

const selectedExcelStore = ref("");
/**
 * 엑셀용 매장 세팅 함수
 */

const excelStore = (e) => {
  selectedExcelStore.value = e;
  //comsole.log(e);
};
const excelList = (e) => {
  selectedExcelList.value = e;
  //comsole.log(e);
};
</script>

<style scoped>
.crm05-wire-grid {
  display: grid;
  width: 100%;
  min-width: 0;
  align-items: center;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: var(--crm05-col-gutter);
  row-gap: var(--crm05-row-gap);
}

.crm05-wire-cell {
  display: flex;
  min-width: 0;
  flex-direction: row;
  align-items: center;
  gap: 0.5rem;
}

.crm05-wire-cell.crm05-span-full {
  grid-column: 1 / -1;
}

.crm05-wire-label {
  flex: 0 0 var(--crm05-label-col);
  width: var(--crm05-label-col);
  min-width: 0;
  max-width: var(--crm05-label-col);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(17 24 39);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.crm05-wire-field {
  display: flex;
  min-width: 0;
  max-width: 100%;
  flex: 1 1 auto;
  align-items: center;
}

.crm05-wire-field:not(.crm05-field-with-btn) > * {
  min-width: 0;
  width: 100%;
}

.crm05-field-with-btn {
  flex-wrap: nowrap;
  gap: 0.5rem;
}

.crm05-field-with-btn > .crm05-sg-input {
  width: auto;
  flex: 1 1 0%;
  min-width: 0;
}

.crm05-sg-select {
  box-sizing: border-box;
}

.crm05-search-panel select.crm05-sg-select {
  border: 1px solid var(--crm05-control-border) !important;
}

.crm05-search-panel select.crm05-sg-select:focus {
  border-color: #3b82f6 !important;
}

.crm05-search-panel .crm05-sg-input {
  border: 1px solid var(--crm05-control-border) !important;
  box-sizing: border-box;
}

.crm05-search-panel .crm05-sg-input:focus {
  border-color: #3b82f6 !important;
}

.crm05-secondary-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  border: 1px solid rgb(203 213 225);
  background-color: #fff;
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(55 65 81);
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  transition: background-color 0.15s ease;
}

.crm05-secondary-btn:hover {
  background-color: rgb(248 250 252);
}

@media (max-height: 900px) {
  .crm05-search-panel {
    padding-top: 0.5rem !important;
    padding-bottom: 0.5rem !important;
    margin-top: 0.25rem !important;
  }

  .crm05-search-panel .crm05-wire-grid {
    row-gap: 0.4375rem;
  }
}
</style>
