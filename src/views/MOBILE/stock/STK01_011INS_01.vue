<!-- /*--############################################################################
# Filename : STK01_011INS_01.vue
# Description : 모바일 > 자재관리 > 청구 등록
# Date :2026-09-18
################################################################################*/ -->
<template>
  <!-- min-h-full: 목록이 길어도 바탕이 끝까지 늘어나야 아래 건수·신규·삭제 줄 고정(sticky)이 풀리지 않음 -->
  <div class="min-h-full w-full bg-slate-50 pb-4" @click="resetScreen">
    <!-- 헤더(3.25rem) 자리. 그 아래 조회 바 자리는 고정 줄(stk-list-bar)의 위 여백이 덮음 -->
    <div class="h-[3.25rem] w-full shrink-0"></div>

    <!-- 건수·신규·삭제 줄: 목록을 내려도 위 조회 바 아래에 붙어 있음 (2026-12-09) -->
    <div class="stk-list-bar bg-slate-50">
    <div
      class="mx-3 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <div class="text-base font-bold text-slate-800">
        청구
        <span class="stk-accent">{{ rowData.length.toLocaleString() }}</span>건
      </div>
      <div class="flex gap-2">
        <button
          type="button"
          class="pnc-sub-btn stk-sub-lg"
          :class="{ 'stk-btn-dim': isAllStoreSelected() }"
          :disabled="!canAddDemand"
          @click="addButton">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
          신규
        </button>
        <button type="button" class="pnc-sub-btn stk-sub-lg" @click="deleteButton">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round" />
          </svg>
          삭제
        </button>
      </div>
    </div>
    </div>

    <div
      v-if="rowData.length == 0"
      class="mx-3 mt-2 rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-400">
      조회된 청구가 없습니다.
    </div>

    <div class="relative z-0 px-3 space-y-2">
      <div
        v-for="(i, index) in rowData"
        :key="i.strDemandNo + '-' + index"
        class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm active:scale-[0.99] transition"
        @click="openDetail(i)">
        <div class="flex items-start gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="text-[17px] font-bold text-slate-800 truncate">
                {{ i.strDemandNo }}
              </span>
              <span
                class="shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-bold"
                :class="statusBadgeClass(i)">
                {{ i.strStatus || i.lngStatus }}
              </span>
            </div>
            <div class="mt-1.5 text-[15px] font-medium text-slate-700">
              {{ i.strStoreName || storeNameOf(i.lngStoreCode) }}
              <span class="mx-1 text-slate-400">·</span>
              {{ displayDate(i.dtmDemandDate) }}
            </div>
          </div>
          <label
            class="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center"
            @click.stop>
            <input
              type="checkbox"
              class="stk-list-check h-5 w-5"
              v-model="i.Selected"
              :disabled="!isUnissuedDemand(i)"
              true-value="true"
              false-value="false" />
          </label>
        </div>
        <!-- 금액·입력/수정 시각: 체크박스 칸까지 카드 전체 폭 사용 -->
        <!-- 금액: 세로 목록 (항목 왼쪽, 금액 오른쪽 끝) -->
        <div class="mt-3 rounded-xl bg-slate-50 px-4 py-2.5 text-[15px]">
          <div class="flex items-center justify-between py-1">
            <span class="font-semibold text-slate-600">공급가</span>
            <span class="font-bold text-slate-800">{{ formatAmt(i.curSupply) }}</span>
          </div>
          <div class="flex items-center justify-between py-1">
            <span class="font-semibold text-slate-600">부가세</span>
            <span class="font-bold text-slate-800">{{ formatAmt(i.curTax) }}</span>
          </div>
          <div class="mt-1 flex items-center justify-between border-t border-slate-200 pt-2 pb-0.5">
            <span class="font-bold text-slate-800">합계</span>
            <span class="stk-accent text-[17px] font-bold">
              {{ formatAmt(i.curTotal ?? toNumber(i.curSupply) + toNumber(i.curTax)) }}
            </span>
          </div>
        </div>
        <div class="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-slate-600">
          <span v-if="datetimeOf(i, 'addedDate', 'AddedDate', 'dtmAddedDate')">
            입력 {{ datetimeOf(i, "addedDate", "AddedDate", "dtmAddedDate") }}
          </span>
          <span v-if="datetimeOf(i, 'updatedDate', 'UpdatedDate', 'dtmUpdatedDate')">
            수정 {{ datetimeOf(i, "updatedDate", "UpdatedDate", "dtmUpdatedDate") }}
          </span>
        </div>
      </div>
    </div>
    <div class="!h-[20vh] w-full"></div>
  </div>

  <MobileDateStore
    @click.stop
    class="z-[10]"
    :changeState="changeState"
    @currState="currState"
    @SEARCHNOW="SEARCHNOW"
    @startDate="startDate"
    @endDate="endDate"
    @GROUP_CD="GROUP_CD"
    @STORE_CD="STORE_CD"
    @STORE_NM="STORE_NM"
    select-store-label="선택"></MobileDateStore>

  <!-- 청구 상세: 아래에서 위로 밀려 올라오고, 닫으면 아래로 내려감 -->
  <Transition name="stk-sheet">
  <div
    class="fixed inset-0 z-[70] flex flex-col bg-slate-50"
    style="height: 100dvh"
    v-if="open">
    <div class="flex h-full w-full flex-col overflow-hidden bg-slate-50">
      <!-- ① 머리줄: 제목·청구번호·닫기 + 청구일자·매장 (한 덩어리로 줄여 품목 목록 칸을 넓게). 저장은 아래 고정 줄 -->
      <div class="stk-head">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0 flex items-baseline gap-2">
            <h2 class="shrink-0 leading-tight text-slate-800">청구 등록</h2>
            <span class="stk-head-no">{{ scond3 || "신규 등록" }}</span>
          </div>
          <button
            type="button"
            class="pnc-sub-btn pnc-sub-btn--gray stk-head-close shrink-0"
            @click="open = false">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
            </svg>
            닫기
          </button>
        </div>
        <!-- 청구매장(글자, 남는 폭 전부·두 줄까지) + 청구일자(필요한 폭만) -->
        <div class="stk-head-row2">
          <div class="stk-head-store" :title="storeNameOf(scond2)">
            <font-awesome-icon :icon="['fas', 'location-dot']" class="stk-head-store-ico" />
            <span>{{ storeNameOf(scond2) || "-" }}</span>
          </div>
          <label class="stk-head-date">
            <font-awesome-icon :icon="['far', 'calendar']" class="stk-head-date-ico" />
            <input
              type="date"
              aria-label="청구일자"
              v-model="scond"
              :min="disabled ? undefined : todayDemandDate()"
              :disabled="disabled"
              @change="searchButton2" />
          </label>
        </div>
      </div>

      <!-- ② 품목 검색: 둥근 회색 검색칸(일반 모바일 검색 모양). 한글 조합 중에도 바로 걸러짐(초성 포함), 지우기 버튼 -->
      <div class="stk-search-wrap">
        <label class="stk-search">
          <font-awesome-icon :icon="['fas', 'magnifying-glass']" class="stk-search-ico" />
          <input
            :value="itemKeyword"
            type="text"
            placeholder="품목 이름·초성·코드"
            enterkeyhint="search"
            autocomplete="off"
            @input="onItemKeyword"
            @compositionupdate="onItemKeyword"
            @compositionend="onItemKeyword"
            @keydown.enter.prevent="$event.target.blur()" />
          <button
            v-if="itemKeyword"
            type="button"
            class="stk-search-clear"
            aria-label="검색어 지우기"
            @click.prevent="itemKeyword = ''">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
            </svg>
          </button>
        </label>
      </div>

      <!-- ③ 보기 전환: 전체 / 청구 품목 (건수 포함). 수정할 수 없는 청구는 청구 품목만 보여서 전환 없음 -->
      <div v-if="viewOnly" class="stk-search-result">
        청구 품목 {{ enteredCount.toLocaleString() }}개 · 조회만 가능
      </div>
      <div v-else class="stk-tabs">
        <button
          type="button"
          class="stk-tab"
          :class="{ 'is-on': itemTab === 'all' }"
          @click="itemTab = 'all'">
          전체 <span class="stk-tab-count">{{ (rowData2 || []).length.toLocaleString() }}</span>
        </button>
        <button
          type="button"
          class="stk-tab stk-tab-recent"
          :class="{ 'is-on': itemTab === 'recent' }"
          @click="itemTab = 'recent'">
          <svg class="stk-tab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          최근품목 <span class="stk-tab-count">{{ recentCount.toLocaleString() }}</span>
        </button>
        <button
          type="button"
          class="stk-tab"
          :class="{ 'is-on': itemTab === 'entered' }"
          @click="itemTab = 'entered'">
          청구 품목 <span class="stk-tab-count">{{ enteredCount.toLocaleString() }}</span>
        </button>
      </div>
      <div v-if="itemKeyword" class="stk-search-result">
        검색 결과 {{ visibleItems.length.toLocaleString() }}개
      </div>

      <div class="flex-1 min-h-0 overflow-y-auto bg-white">
        <div
          v-if="visibleItems.length === 0"
          class="py-14 text-center text-sm text-slate-400">
          검색된 품목이 없습니다.
        </div>
        <div
          v-for="(item, idx) in visibleItems"
          :key="item.lngStockID + '-' + idx"
          class="stk-item"
          :class="{ 'is-on': toInt(item.dblDemandQty) > 0, 'is-locked': qtyLocked(item) }">
          <div class="stk-item-top">
            <input
              type="checkbox"
              class="stk-check"
              :checked="toInt(item.dblDemandQty) > 0"
              :disabled="qtyLocked(item)"
              :aria-label="stockNameOf(item) + ' 청구'"
              @change="onItemCheck(item, $event)" />
            <div class="min-w-0 flex-1">
              <div class="stk-name">{{ stockNameOf(item) }}</div>
              <div class="stk-meta">
                <span>{{ stockCodeOf(item) }}</span>
                <span v-if="unitOf(item)"> · 단위 <strong>{{ unitOf(item) }}</strong></span>
                <span v-if="packOf(item)"> · {{ packOf(item) }}</span>
                <span v-if="specOf(item)"> · 규격 {{ specOf(item) }}</span>
                <span v-if="traitOf(item)"> · 특성 {{ traitOf(item) }}</span>
              </div>
            </div>
          </div>
          <div class="stk-item-bottom">
            <div class="min-w-0">
              <div class="stk-price">
                <strong>{{ formatAmt(unitPriceOf(item)) }}</strong>원<span v-if="unitOf(item)" class="stk-price-unit"> / {{ unitOf(item) }}</span>
              </div>
              <div v-if="toInt(item.dblDemandQty) > 0" class="stk-amount">
                금액 <strong>{{ formatAmt(toNumber(item.curSupply) + toNumber(item.curTax)) }}원</strong>
              </div>
              <div v-if="toInt(item.dblDemandQty) > 0" class="stk-amount-sub">
                {{ toNumber(item.curTax) > 0 ? "공급가 " + formatAmt(item.curSupply) + " + 부가세 " + formatAmt(item.curTax) : "면세 (부가세 없음)" }}
              </div>
            </div>
            <div class="stk-stepper">
              <button
                type="button"
                aria-label="수량 1 빼기"
                :disabled="qtyLocked(item) || toInt(item.dblDemandQty) <= 0"
                @click="stepQty(item, -1)">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                </svg>
              </button>
              <input
                type="text"
                inputmode="numeric"
                aria-label="수량"
                :value="toInt(item.dblDemandQty)"
                :disabled="qtyLocked(item)"
                @focus="$event.target.select()"
                @input="onDemandQtyInput(item, $event)" />
              <button
                type="button"
                aria-label="수량 1 더하기"
                :disabled="qtyLocked(item)"
                @click="stepQty(item, 1)">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ④ 아래 고정 줄: [코멘트] [청구 n개 · 합계] [저장] 한 줄. 코멘트는 누르면 입력칸이 열림 -->
      <div
        class="stk-footer"
        style="padding-bottom: calc(0.55rem + env(safe-area-inset-bottom, 0px))">
        <p v-if="!canEditDemand || closeState.banned" class="stk-footer-note">
          {{ !canEditDemand ? "발주·출고가 진행된 청구라 수정할 수 없습니다." : "청구마감 시간이 지나 저장할 수 없습니다." }}
        </p>
        <textarea
          v-if="memoOpen"
          ref="memoRef"
          v-model="scond4"
          rows="2"
          class="stk-memo"
          :disabled="!canEditDemand || closeState.banned"
          placeholder="코멘트를 입력하세요"></textarea>
        <div class="stk-footer-row">
          <button
            type="button"
            class="stk-memo-btn"
            :class="{ 'is-on': memoOpen, 'has-memo': String(scond4 || '').trim() }"
            :aria-label="memoOpen ? '코멘트 닫기' : '코멘트 열기'"
            @click="toggleMemo">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M4 5h16v11H9l-5 4V5z"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round" />
            </svg>
            <span>코멘트</span>
          </button>
          <div class="stk-total">
            <span class="stk-total-cnt">청구 <strong>{{ enteredCount.toLocaleString() }}</strong>개 · 부가세 포함</span>
            <span class="stk-total-amt">{{ formatAmt(enteredTotal) }}원</span>
          </div>
          <button
            type="button"
            class="stk-save-btn"
            :disabled="!canEditDemand || saveBusy || closeState.banned"
            @click="saveButton">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M5 4h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4zM8 4v5h7V4M8 20v-6h8v6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round" />
            </svg>
            저장
          </button>
        </div>
      </div>
    </div>
  </div>
  </Transition>
</template>

<script setup>
import {
  deleteDemandMaster2,
  getDemandStoreList2,
  getStockDemandList22,
  getStockDetail22,
  InsertDemandMasterDetail2,
  UpdateDemandMasterDetail2,
  getCreditBlock2,
  getDemandAudit2,
  getRecentDemandStock2,
} from "@/api/vuepos";
import { formatLocalDate } from "@/customFunc/customFunc";
import { buildCreditNotice } from "@/utils/creditBlock";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import {
  checkDemandClose,
  DEMAND_CLOSE_MESSAGE,
  DEMAND_QTY_LOCK_MESSAGE,
  isDemandAuditPermitted,
  isDemandItemClosed,
} from "@/utils/demandCloseRule";
import Swal from "sweetalert2";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useStore } from "vuex";
import MobileDateStore from "../component/mobileDateStore.vue";

const store = useStore();
const changeState = ref(true);
const resetScreen = async () => {
  changeState.value = false;
  store.state.inActiveBackGround = false;
};

const currState = (e) => {
  changeState.value = e;
};

const selectStartDate = ref(formatLocalDate(new Date()));
const selectEndDate = ref(formatLocalDate(new Date()));
const selectGroupCd = ref("");
const selectStoreCd = ref("0");
const selectStoreName = ref("선택");
const startDate = (e) => {
  selectStartDate.value = e;
};
const endDate = (e) => {
  selectEndDate.value = e;
};
const GROUP_CD = (e) => {
  selectGroupCd.value = e;
};
const STORE_CD = (e) => {
  selectStoreCd.value = e;
};
const STORE_NM = (e) => {
  selectStoreName.value = e;
};

const isAllStoreSelected = () => {
  const name = String(selectStoreName.value ?? "").replace(/\s/g, "");
  const code = String(selectStoreCd.value ?? "").trim();
  if (!name || name === "선택" || name === "전체") return true;
  return code !== "" && Number(code) === 0;
};

/** 여신 차단 매장(옛 POS 청구등록과 같은 기준) — 신규·저장·삭제 막음 */
const creditBlocked = ref(false);
// 매장 미선택은 버튼을 살려 두고 누르면 안내 (addButton), 여신 차단만 비활성
const canAddDemand = computed(() => !creditBlocked.value);

const checkCreditBlock = async () => {
  creditBlocked.value = false;
  if (isAllStoreSelected()) return;
  try {
    const res = await getCreditBlock2(lngStoreGroup(), lngStoreCode());
    const notice = buildCreditNotice(res.data?.List?.[0]);
    creditBlocked.value = notice.blocked;
    if (notice.show) {
      await mAlert({
        title: notice.title,
        html: notice.html,
        icon: notice.blocked ? "error" : "warning",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
    // 여신 조회 실패는 청구를 막지 않음 (옛 화면도 조회 실패 시 팝업 없음)
  }
};
const alertCreditBlocked = () =>
  mAlert({
    title: "청구등록 차단 매장",
    text: "여신 차단 매장이라 청구를 등록·수정·삭제할 수 없습니다.",
    icon: "error",
    confirmButtonText: "확인",
  });

// 매장을 고르면(처음 정해질 때 포함) 그 매장 기준으로 여신 차단 확인
// (매장코드·매장명이 같은 시점에 바뀌므로 둘을 함께 지켜봄 — 한 번만 확인)
watch([selectStoreCd, selectStoreName], () => {
  checkCreditBlock();
});

const optionList = ref([]);
const rowData = ref([]);
const rowData2 = ref([]);
const open = ref(false);
const disabled = ref(false);
const canEditDemand = ref(false);
const scond = ref("");
const scond2 = ref("");
const scond3 = ref("");
const scond4 = ref("");
const itemKeyword = ref("");
const itemTab = ref("all");

const lngStoreGroup = () =>
  selectGroupCd.value || store.state.userData.GROUP_CD;
const lngStoreCode = () =>
  selectStoreCd.value || store.state.userData.STORE_CD;
const lngOperator = () => store.state.userData.USER_NO;

const toNumber = (value) => {
  const num = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(num) ? num : 0;
};

const toInt = (value) => Math.trunc(toNumber(value));

const formatAmt = (value) => toNumber(value).toLocaleString();

const toDateInput = (raw) => {
  if (raw == null || raw === "") return "";
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return formatLocalDate(raw);
  }
  const text = String(raw).trim();
  const msMatch = text.match(/\/Date\((-?\d+)(?:[+-]\d+)?\)\//);
  if (msMatch) return formatLocalDate(new Date(Number(msMatch[1])));
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const digits = text.replace(/\D/g, "");
  if (digits.length >= 8 && digits.length <= 14) {
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }
  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) return formatLocalDate(parsed);
  return "";
};

const displayDate = (raw) => toDateInput(raw) || raw || "";

const pad2 = (value) => String(value).padStart(2, "0");

const formatDateTimeParts = (year, month, day, hour, minute) =>
  `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${pad2(minute)}`;

const fromDateObject = (d) =>
  formatDateTimeParts(
    d.getFullYear(),
    d.getMonth() + 1,
    d.getDate(),
    d.getHours(),
    d.getMinutes()
  );

const displayDateTime = (raw) => {
  if (raw == null || raw === "") return "";
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return fromDateObject(raw);
  }
  const text = String(raw).trim();
  const msMatch = text.match(/\/Date\((-?\d+)(?:[+-]\d+)?\)\//);
  if (msMatch) {
    const d = new Date(Number(msMatch[1]));
    if (!Number.isNaN(d.getTime())) return fromDateObject(d);
  }

  const datePart = toDateInput(text);
  if (!datePart) {
    const parsed = new Date(text.replace(/-/g, "/"));
    return Number.isNaN(parsed.getTime()) ? "" : fromDateObject(parsed);
  }

  /** 오후 4:57:09 / 16:57 / PM 4:57 — 날짜 뒤 시각만 따로 읽어 12시간제 보정 */
  const timePart = text.match(/(\d{1,2}):(\d{2})/);
  if (!timePart) return datePart;

  let hour = Number(timePart[1]);
  const minute = Number(timePart[2]);
  if (/오후|PM/i.test(text) && hour < 12) hour += 12;
  if (/오전|AM/i.test(text) && hour === 12) hour = 0;

  return `${datePart} ${pad2(hour)}:${pad2(minute)}`;
};

const datetimeOf = (row, ...keys) => {
  for (const key of keys) {
    const value = row?.[key];
    if (value != null && String(value).trim() !== "") {
      const formatted = displayDateTime(value);
      if (formatted) return formatted;
    }
  }
  return "";
};

const parseDemandDate = (raw) => toDateInput(raw);

/**
 * 모바일 알림창 — 성공은 아래쪽에 잠깐 떴다 사라지는 알림, 그 밖(경고·오류·안내)은 큰 글씨 모바일 창.
 * 반환값은 Swal.fire 와 같은 Promise (await 하는 곳 그대로 동작)
 */
const mAlert = (opts = {}) => {
  // opts.toast: 경고도 아래쪽 알림으로 잠깐 띄움 (매장 미선택 신규 안내, 2026-12-09)
  if ((opts.icon === "success" || opts.toast) && !opts.showCancelButton) {
    return Swal.fire({
      toast: true,
      position: "bottom",
      icon: opts.icon || "success",
      title: opts.text || opts.title,
      showConfirmButton: false,
      timer: 1600,
      timerProgressBar: false,
      customClass: { popup: "m-swal-toast", title: "m-swal-toast-title" },
    });
  }
  return Swal.fire({
    ...opts,
    width: "min(92vw, 24rem)",
    buttonsStyling: false,
    customClass: {
      popup: "m-swal",
      icon: "m-swal-icon",
      title: "m-swal-title",
      htmlContainer: "m-swal-text",
      actions: "m-swal-actions",
      confirmButton: "m-swal-btn m-swal-btn-ok",
      cancelButton: "m-swal-btn m-swal-btn-cancel",
    },
  });
};

const storeNameOf = (code) =>
  optionList.value.find(
    (item) => String(item.lngStoreCode) === String(code)
  )?.strName || "";

const textOf = (item, ...keys) => {
  for (const key of keys) {
    const value = item?.[key];
    if (value != null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
};

const stockCodeOf = (item) =>
  textOf(item, "strStockCode", "lngStockID", "strItemCode");
const stockNameOf = (item) =>
  textOf(item, "strStockName", "strItemName", "strName") || stockCodeOf(item);
const unitOf = (item) => textOf(item, "strDemandUOMName");
const specOf = (item) =>
  textOf(item, "strStandardName", "strSpec", "strStandard");
const packOf = (item) =>
  textOf(item, "strPackName", "strBoxName", "strInUnitName", "strUnitQtyName");
const traitOf = (item) =>
  textOf(item, "strProperty", "strCharName", "strTraitName", "strClassName");

/** 품목 검색어 — 한글 조합 중인 글자까지 바로 반영 */
const onItemKeyword = (e) => {
  itemKeyword.value = e?.target?.value ?? "";
};

/** 수정할 수 없는 청구(부분출고 이후 상태, 청구마감 지남) — 전체 자재 대신 청구한 품목만 보여 줌 (2026-12-09) */
const viewOnly = computed(() => !canEditDemand.value || closeState.value.banned);

/**
 * 최근품목 탭 — 이 매장이 최근 2개월 안에 청구한 자재 (청구를 열 때 매장별로 받아 둠)
 * 청구 가능한 자재 목록(rowData2) 안에서만 보여 주고, 자재명 가나다순
 */
const recentStockIds = ref(new Set());
const isRecentStock = (item) => recentStockIds.value.has(String(item?.lngStockID ?? ""));
const recentCount = computed(
  () => (rowData2.value || []).filter((item) => isRecentStock(item)).length
);
const loadRecentStock = async (storeCd) => {
  recentStockIds.value = new Set();
  try {
    const res = await getRecentDemandStock2(lngStoreGroup(), storeCd);
    if (res?.data?.RESULT_CD !== "00") return;
    recentStockIds.value = new Set(
      (res.data.List || []).map((row) => String(row.lngStockID ?? "")).filter(Boolean)
    );
  } catch (error) {
    recentStockIds.value = new Set();
  }
};

const visibleItems = computed(() => {
  const word = itemKeyword.value.trim().toLowerCase();
  const enteredOnly = viewOnly.value || itemTab.value === "entered";
  const recentOnly = !viewOnly.value && itemTab.value === "recent";
  const list = (rowData2.value || []).filter((item) => {
    if (enteredOnly && toInt(item.dblDemandQty) <= 0) return false;
    if (recentOnly && !isRecentStock(item)) return false;
    if (!word) return true;
    const blob = [
      stockCodeOf(item),
      stockNameOf(item),
      unitOf(item),
      specOf(item),
      packOf(item),
      traitOf(item),
    ]
      .join(" ")
      .toLowerCase();
    // 코드·단위·규격 등은 그대로 포함 검색, 자재명은 초성도 (예: ㅋㅍ → 커피)
    return blob.includes(word) || matchNameWithChoseong(stockNameOf(item), word);
  });
  if (!recentOnly) return list;
  return list.sort((a, b) =>
    String(stockNameOf(a) || "").localeCompare(String(stockNameOf(b) || ""), "ko")
  );
});

const resetItemFinder = () => {
  itemKeyword.value = "";
  itemTab.value = "all";
};

const stepQty = (item, delta) => {
  if (qtyLocked(item)) return;
  item.dblDemandQty = Math.max(0, toInt(item.dblDemandQty) + delta);
  recalcDemandRow(item);
};

const onItemCheck = (item, event) => {
  if (qtyLocked(item)) return;
  item.dblDemandQty = event.target.checked ? Math.max(1, toInt(item.dblDemandQty)) : 0;
  recalcDemandRow(item);
};

const expectedQtyOf = (item) =>
  toNumber(
    item?.dblExpectedQty ?? item?.dblPreQty ?? item?.dblPreExpectedQty
  );

const unitPriceOf = (item) =>
  toNumber(
    item?.curUnitPrice ?? item?.curPrice ?? item?.curCost ?? item?.curUnitCost
  );

const recalcDemandRow = (item) => {
  if (!item) return;
  const qty = toInt(item.dblDemandQty);
  item.dblDemandQty = qty;
  const unitp = unitPriceOf(item);
  const supply = Math.floor(unitp * qty);
  const taxType = String(item.lngTaxType ?? item.strTaxType ?? "01");
  item.curSupply = supply;
  item.curTax =
    taxType === "01" || taxType === "1" ? Math.floor(supply * 0.1) : 0;
};

const onDemandQtyInput = (item, event) => {
  const digits = String(event.target.value ?? "").replace(/\D/g, "");
  item.dblDemandQty = digits === "" ? 0 : parseInt(digits, 10);
  event.target.value = digits === "" ? "0" : String(item.dblDemandQty);
  recalcDemandRow(item);
};

const applyDetailList = (list) => {
  rowData2.value = (list || []).map((item) => {
    const row = { ...item };
    row.dtmPreExpectedDate = toDateInput(row.dtmPreExpectedDate);
    row.dblDemandQty = toInt(row.dblDemandQty);
    row.originDemandQty = row.dblDemandQty;
    if (unitPriceOf(row) || row.dblDemandQty) {
      recalcDemandRow(row);
    }
    return row;
  });
};

const enteredCount = computed(
  () => (rowData2.value || []).filter((item) => toInt(item.dblDemandQty) > 0).length
);

/** 코멘트 입력칸 — 평소 닫아 두고(목록 칸 확보) 버튼으로 열기. 청구를 열 때마다 닫힌 상태로 */
const memoOpen = ref(false);
const memoRef = ref(null);
const toggleMemo = async () => {
  memoOpen.value = !memoOpen.value;
  if (memoOpen.value) {
    await nextTick();
    memoRef.value?.focus();
  }
};
watch(open, (isOpen) => {
  if (isOpen) memoOpen.value = false;
});

/** 청구 품목 합계 (공급가 + 부가세) — 아래 고정 줄에 표시 */
const enteredTotal = computed(() =>
  (rowData2.value || [])
    .filter((item) => toInt(item.dblDemandQty) > 0)
    .reduce((sum, item) => sum + toNumber(item.curSupply) + toNumber(item.curTax), 0)
);

/** 수정 가능한 청구 — 미발주(01)만 (옛 POS 청구등록과 같음). 부분발주·발주완료·부분출고·출고완료·부분입고·입고완료·강제마감(02~08)은 조회만 (2026-12-09) */
const isEditableDemand = (row) => {
  if (row == null) return false;
  const lng = String(row.lngStatus ?? "").trim();
  const str = String(row.strStatus ?? "").trim();
  if (!lng && !str) return false;
  if (lng) return lng.padStart(2, "0") === "01";
  return str === "미발주";
};

const isUnissuedDemand = (row) => {
  if (row == null) return false;
  const lng = String(row.lngStatus ?? "").trim();
  const str = String(row.strStatus ?? "").trim();
  return (
    lng === "01" ||
    lng === "1" ||
    lng.includes("미발주") ||
    str.includes("미발주")
  );
};

const statusBadgeClass = (row) =>
  isUnissuedDemand(row)
    ? "stk-badge-open"
    : "stk-badge-done";

const ensureSearchDates = (extraDate) => {
  const today = formatLocalDate(new Date());
  const extra = toDateInput(extraDate);
  if (!selectStartDate.value) selectStartDate.value = extra || today;
  if (!selectEndDate.value) selectEndDate.value = extra || today;
  if (extra) {
    if (extra < selectStartDate.value) selectStartDate.value = extra;
    if (extra > selectEndDate.value) selectEndDate.value = extra;
  }
};

const SEARCHNOW = async (extraDate) => {
  if (isAllStoreSelected()) {
    await mAlert({
      title: "알림",
      text: "매장을 선택해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  ensureSearchDates(extraDate);
  try {
    store.state.loading2 = true;
    const res = await getStockDemandList22(
      lngStoreGroup(),
      lngStoreCode(),
      "01",
      String(selectStartDate.value).replaceAll("-", ""),
      String(selectEndDate.value).replaceAll("-", "")
    );
    rowData.value = (res.data.List || []).map((item) => ({
      ...item,
      Selected: false,
    }));
  } catch (error) {
  } finally {
    store.state.loading2 = false;
  }
};

const openDetail = async (e) => {
  // 출고완료(05)만 수정 불가 (MiPlatform 청구등록 팝업과 같은 기준)
  const unissued = isEditableDemand(e);
  disabled.value = true;
  canEditDemand.value = unissued;
  scond.value = parseDemandDate(e.dtmDemandDate);
  scond2.value = e.lngStoreCode;
  scond3.value = e.strDemandNo;
  let closeResult = null;
  try {
    store.state.loading2 = true;
    const res = await getStockDetail22(
      lngStoreGroup(),
      scond2.value,
      "01",
      scond3.value,
      String(e.dtmDemandDate ?? "").replaceAll("-", "")
    );
    applyDetailList(res.data.List || []);
    scond4.value = res.data.List2?.[0]?.strComments || "";
    resetItemFinder();
    if (unissued) await loadRecentStock(scond2.value);
    closeResult = await applyDemandClose();
    open.value = true;
  } catch (error) {
  } finally {
    store.state.loading2 = false;
  }
  await notifyDemandClose(closeResult);
};

const addButton = async () => {
  if (isAllStoreSelected()) {
    mAlert({ icon: "warning", toast: true, text: "매장을 선택해주세요." });
    return;
  }
  if (!canAddDemand.value) return;
  disabled.value = false;
  canEditDemand.value = true;
  scond.value = formatLocalDate(new Date());
  scond2.value = lngStoreCode();
  scond3.value = "";
  scond4.value = "";
  rowData2.value = [];
  let closeResult = null;
  try {
    store.state.loading2 = true;
    const res = await getStockDetail22(
      lngStoreGroup(),
      lngStoreCode(),
      "01",
      "",
      formatLocalDate(new Date()).replaceAll("-", "")
    );
    applyDetailList(res.data.List || []);
    resetItemFinder();
    await loadRecentStock(lngStoreCode());
    closeResult = await applyDemandClose();
    open.value = true;
  } catch (error) {
  } finally {
    store.state.loading2 = false;
  }
  await notifyDemandClose(closeResult);
};

/** 이전 일자로는 청구할 수 없음 (MiPlatform 청구등록과 같은 기준) */
const todayDemandDate = () => formatLocalDate(new Date());
const alertPastDemandDate = () =>
  mAlert({
    title: "알림",
    text: "이전 일자로 청구 할 수 없습니다.",
    icon: "warning",
    confirmButtonText: "확인",
  });

/**
 * 청구마감 규칙 (MiPlatform 청구등록 팝업과 같은 기준, src/utils/demandCloseRule.js)
 * 모바일 세션에는 본사 구분 값(lngSubLease)이 없어 매장 계정 기준으로 본다
 * banned  = 저장 불가(수량 전부 잠금), lockQty = 마감 지난 자재 청구수량 잠금
 */
const closeState = ref({ banned: false, lockQty: false });
/** rows: 검사할 청구 상세 자재 (저장 때는 서버에서 다시 받은 최신 목록) */
const applyDemandClose = async (rows = rowData2.value) => {
  if (!canEditDemand.value) {
    closeState.value = { banned: false, lockQty: false };
    return closeState.value;
  }
  let permitted = false;
  try {
    const res = await getDemandAudit2(
      lngStoreGroup(),
      scond2.value || lngStoreCode()
    );
    permitted = isDemandAuditPermitted(res);
  } catch (error) {
    permitted = false;
  }
  closeState.value = checkDemandClose({
    groupCd: lngStoreGroup(),
    isHq: false,
    demandDate: scond.value,
    rows,
    permitted,
  });
  return closeState.value;
};
const notifyDemandClose = (state) => {
  if (!state || (!state.banned && !state.lockQty)) return;
  return mAlert({
    title: "알림",
    text: state.banned ? DEMAND_CLOSE_MESSAGE : DEMAND_QTY_LOCK_MESSAGE,
    icon: "warning",
    confirmButtonText: "확인",
  });
};
/** 자재 수량 입력 잠금 — 수정 불가 청구, 저장 불가, 또는 마감 지난 자재 */
const qtyLocked = (item) =>
  !canEditDemand.value ||
  closeState.value.banned ||
  (closeState.value.lockQty && isDemandItemClosed(item));

const searchButton2 = async (e) => {
  // 이전 일자를 고르면 안내 후 오늘로 되돌려 오늘 기준 자재로 다시 조회
  if (String(e?.target?.value || "") < todayDemandDate()) {
    await alertPastDemandDate();
    scond.value = todayDemandDate();
    e = { target: { value: scond.value } };
  }
  rowData2.value = [];
  let closeResult = null;
  try {
    store.state.loading2 = true;
    const res = await getStockDetail22(
      lngStoreGroup(),
      lngStoreCode(),
      "01",
      "",
      String(e.target.value).replaceAll("-", "")
    );
    applyDetailList(res.data.List || []);
    scond4.value = res.data.List2?.[0]?.strComments || "";
    closeResult = await applyDemandClose();
  } catch (error) {
  } finally {
    store.state.loading2 = false;
  }
  await notifyDemandClose(closeResult);
};

/** 저장 버튼 연속 클릭 막기 — 확인 창·서버 저장이 끝날 때까지 다시 누를 수 없음 (빠르게 두 번 누르면 두 번 저장되던 문제, 2026-12-09) */
const saveBusy = ref(false);
const saveButton = async () => {
  if (saveBusy.value) return;
  saveBusy.value = true;
  try {
    await saveDemand();
  } finally {
    saveBusy.value = false;
  }
};
const saveDemand = async () => {
  if (!canEditDemand.value) {
    return;
  }
  if (creditBlocked.value) {
    await alertCreditBlocked();
    return;
  }
  const isExistingDemand = String(scond3.value || "").trim() !== "";
  if (!isExistingDemand && String(scond.value || "") < todayDemandDate()) {
    await alertPastDemandDate();
    return;
  }
  // 청구마감 규칙 — 팝업을 띄워 둔 사이 마감 시간이 지났을 수 있어 저장 직전 최신 마감일로 다시 검사
  let latestRows = rowData2.value;
  try {
    const latest = await getStockDetail22(
      lngStoreGroup(),
      scond2.value || lngStoreCode(),
      "01",
      String(scond3.value || ""),
      String(scond.value || "").replaceAll("-", "")
    );
    if ((latest.data.List || []).length) latestRows = latest.data.List;
  } catch (error) {
    latestRows = rowData2.value;
  }
  if ((await applyDemandClose(latestRows)).banned) {
    await notifyDemandClose(closeState.value);
    return;
  }
  // 저장에 성공했을 때만 팝업을 닫고 다시 조회 — 실패하면 입력한 수량을 그대로 둠
  let saved = false;
  try {
    store.state.loading2 = true;
    const saveRows = isExistingDemand
      ? (rowData2.value || []).filter(
          (item) =>
            toInt(item.dblDemandQty) > 0 || toInt(item.originDemandQty) > 0
        )
      : // 신규: 수량 0 인 자재는 보내지 않음 (MiPlatform 과 같음)
        (rowData2.value || []).filter((item) => toInt(item.dblDemandQty) > 0);
    const ddate = saveRows
      .map((item) =>
        String(item.dtmEndDate || "").split(" ")[0].replaceAll("-", "")
      )
      .join("\u200b");
    const edate = saveRows
      .map((item) =>
        String(toDateInput(item.dtmPreExpectedDate) || "").replaceAll("-", "")
      )
      .join("\u200b");
    const lngstocks = saveRows.map((item) => item.lngStockID).join("\u200b");
    const qtys = saveRows.map((item) => toInt(item.dblDemandQty)).join("\u200b");
    const demandDate = scond.value.replaceAll("-", "");
    const res = isExistingDemand
      ? await UpdateDemandMasterDetail2(
          lngStoreGroup(),
          scond2.value,
          demandDate,
          scond3.value,
          scond4.value,
          1,
          ddate,
          edate,
          lngstocks,
          qtys,
          lngOperator(),
          0,
          "",
          ""
        )
      : await InsertDemandMasterDetail2(
          lngStoreGroup(),
          scond2.value,
          demandDate,
          scond4.value,
          1,
          ddate,
          edate,
          lngstocks,
          qtys,
          lngOperator(),
          0,
          "",
          ""
        );
    if (res.data.RESULT_CD == "00") {
      saved = true;
      await mAlert({
        title: "성공",
        text: isExistingDemand
          ? "청구등록이 수정 되었습니다."
          : "신규 청구등록이 저장 되었습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      await mAlert({
        title: "경고",
        text: res.data.RESULT_NM || "청구등록 저장을 실패하였습니다.",
        icon: "warning",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
    await mAlert({
      title: "경고",
      text: "청구등록 저장을 실패하였습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
  } finally {
    store.state.loading2 = false;
    if (saved) {
      open.value = false;
      await SEARCHNOW(scond.value);
    }
  }
};

const deleteButton = async () => {
  const filtered = rowData.value.filter(
    (item) => item.Selected == true || item.Selected === "true"
  );
  if (filtered.length == 0) {
    mAlert({
      title: "경고",
      text: "삭제할 청구 사항을 선택해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (creditBlocked.value) {
    await alertCreditBlocked();
    return;
  }
  try {
    store.state.loading2 = true;
    const storecds = filtered.map((item) => item.lngStoreCode).join("\u200b");
    const demandnos = filtered.map((item) => item.strDemandNo).join("\u200b");
    const demanddates = filtered
      .map((item) => item.dtmDemandDate)
      .join("\u200b");
    const res = await deleteDemandMaster2(
      lngStoreGroup(),
      storecds,
      demandnos,
      demanddates,
      lngOperator()
    );
    if (res.data.RESULT_CD == "00") {
      await mAlert({
        title: "성공",
        text: "청구 사항이 삭제 되었습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      await mAlert({
        title: "경고",
        // 마감된 청구는 서버 안내(청구번호 포함)를 그대로 보여 줌
        text: String(res.data.RESULT_NM || "").includes("마감")
          ? res.data.RESULT_NM
          : "청구 사항이 삭제를 실패하였습니다.",
        icon: "warning",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
  } finally {
    store.state.loading2 = false;
    SEARCHNOW();
  }
};

onMounted(async () => {
  store.state.loading = false;
  store.state.loading2 = false;
  try {
    const res = await getDemandStoreList2(store.state.userData.GROUP_CD, 0);
    const list = res.data.List || [];
    const currentStore = list.filter(
      (item) =>
        String(item.lngStoreCode) === String(store.state.userData.STORE_CD)
    );
    optionList.value =
      currentStore.length > 0
        ? currentStore
        : list.length > 0
        ? list
        : [
            {
              lngStoreCode: store.state.userData.STORE_CD,
              strName: store.state.userData.STORE_NM,
            },
          ];
  } catch (error) {
    optionList.value = [
      {
        lngStoreCode: store.state.userData.STORE_CD,
        strName: store.state.userData.STORE_NM,
      },
    ];
  }
});
</script>

<style>
/* 청구등록(모바일) 어두운 화면 — scoped 블록의 전역 선택자 표기는 뒤 선택자가 버려지므로 여기 전역 블록에 둔다 */
html[data-mtheme="dark"] .stk-badge-open {
  background: rgb(124 156 255 / 0.16);
  color: var(--m-accent, #7c9cff);
}
html[data-mtheme="dark"] .stk-badge-done {
  background: rgb(148 163 184 / 0.16);
  color: #cbd5e1;
}
html[data-mtheme="dark"] .stk-list-check {
  accent-color: var(--m-accent, #7c9cff);
}
html[data-mtheme="dark"] .stk-tab.stk-tab-recent:not(.is-on) {
  background: rgba(124, 156, 255, 0.16);
  color: var(--m-accent, #7c9cff);
}
html[data-mtheme="dark"] .stk-accent,
html[data-mtheme="dark"] .stk-amount strong,
html[data-mtheme="dark"] .stk-tab-count,
html[data-mtheme="dark"] .stk-item.is-on .stk-stepper input {
  color: var(--m-accent, #7c9cff);
}
html[data-mtheme="dark"] .stk-item.is-on .stk-stepper,
html[data-mtheme="dark"] .stk-check:checked {
  border-color: var(--m-accent, #7c9cff);
}

/* 청구등록(모바일) 알림창 — Swal 은 body 에 붙어 scoped 밖에 둔다. 이 화면의 mAlert 가 붙이는 m-swal* 클래스에만 적용 */
/* 모바일 알림창: SweetAlert2 기본 CSS가 나중에 들어와 같은 우선순위 규칙(흰 바탕)을 덮으므로 body .swal2-container 를 앞에 붙여 우선순위를 올림 (2026-12-09, 흰 바탕에 흰 글자 토스트 수정) */
body .swal2-container .swal2-popup.m-swal {
  padding: 1.5rem 1.25rem 1.25rem;
  border-radius: 1.25rem;
  background: var(--m-surface, #fff);
}
body .swal2-container .swal2-icon.m-swal-icon {
  margin: 0.25rem auto 0.75rem;
  transform: scale(0.72);
}
body .swal2-container .swal2-title.m-swal-title {
  padding: 0;
  color: var(--m-text, #0f172a);
  font-size: 1.3rem;
  font-weight: 800;
}
body .swal2-container .swal2-html-container.m-swal-text {
  margin: 0.6rem 0 0;
  padding: 0;
  color: var(--m-text-2, #334155);
  font-size: 1.0625rem;
  line-height: 1.5;
  word-break: keep-all;
}
body .swal2-container .swal2-actions.m-swal-actions {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.5rem;
  width: 100%;
  margin: 1.25rem 0 0;
}
body .swal2-container .m-swal-btn {
  flex: 1 1 0;
  height: 3.25rem;
  margin: 0;
  border-radius: 0.9rem;
  font-size: 1.125rem;
  font-weight: 700;
}
body .swal2-container .m-swal-btn-ok {
  background: #5782ff;
  color: #fff;
}
body .swal2-container .m-swal-btn-cancel {
  background: var(--m-surface-2, #f1f5f9);
  color: var(--m-text-2, #334155);
}
body .swal2-container .swal2-popup.m-swal-toast {
  width: auto;
  max-width: 92vw;
  margin-bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px));
  padding: 0.75rem 1.1rem;
  border-radius: 999px;
  background: #1e293b;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
}
body .swal2-container .swal2-popup.m-swal-toast .swal2-icon {
  margin: 0 0.6rem 0 0;
  transform: scale(0.8);
}
body .swal2-container .swal2-title.m-swal-toast-title {
  margin: 0;
  color: #fff;
  font-size: 1rem;
  font-weight: 700;
}
</style>

<style scoped>
/* 입력: 높이 44px, 글자 16px(iOS 입력 시 화면 확대·밀림 방지) */
.stk-field {
  width: 100%;
  height: 2.75rem;
  border-radius: 0.75rem;
  border: 1px solid var(--m-border-strong, #cbd5e1);
  padding: 0 0.75rem;
  background: var(--m-surface, #fff);
  color: var(--m-text, #1e293b);
  font-size: calc(1rem * var(--m-fs, 1));
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

/* 상단 청구일자·청구매장 — 목록 칸을 넓히려고 낮게 */
.stk-field-sm {
  height: 2.25rem;
  padding: 0 0.5rem;
  border-radius: 0.6rem;
  font-size: calc(0.9375rem * var(--m-fs, 1));
}

.stk-field:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.stk-field:disabled {
  border-color: var(--m-border, #e2e8f0);
  color: var(--m-text-3, #64748b);
  opacity: 1;
}

/* 버튼: 높이 44px, 눌림 표시 */

/* 목록 신규·삭제: 공통 서브 버튼(pnc-sub-btn)을 손가락으로 누르기 좋게 크게 */
.stk-sub-lg {
  height: 2.75rem;
  min-height: 2.75rem;
  padding: 0 1rem;
  border-radius: 0.75rem;
  font-size: calc(0.9375rem * var(--m-fs, 1));
  font-weight: 700;
  gap: 0.35rem;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.stk-sub-lg .pnc-sub-btn__icon {
  width: 1.15rem;
  height: 1.15rem;
}
/* 건수·신규·삭제 줄 고정: 헤더(3.25rem) 바로 아래에 붙이고, 위 여백으로 조회 바(9vh) 자리까지 불투명 바탕(bg-slate-50)으로 덮음.
   조회 바(mds-bar, z-index 45)는 이 바탕 위에 그대로 보이고, 아래로 지나가는 카드는 틈 없이 가려짐 */
.stk-list-bar {
  position: sticky;
  top: 3.25rem;
  z-index: 30;
  /* 조회 바 높이(9vh)만큼만 비워 줄을 조회 바 바로 아래로 붙임 (예전 16vh 여백보다 목록 공간 확보) */
  padding-top: 9vh;
  padding-bottom: 0.375rem;
}
/* 목록 카드 색: 상세 화면과 같은 파랑 하나. 수정 가능한 미발주 = 파랑 배지, 진행된 청구 = 회색 배지 (본문 주황 금지) */
.stk-accent {
  color: #3b63e0;
}
.stk-list-check {
  accent-color: #3b63e0;
}
.stk-badge-open {
  background: #eef2ff;
  color: #3b63e0;
}
.stk-badge-done {
  background: #f1f5f9;
  color: #475569;
}
/* 매장 미선택: 비활성처럼 흐리게만 보이고 누르면 "매장을 선택해주세요." 안내 */
.pnc-sub-btn.stk-btn-dim {
  opacity: 0.45;
}

/* 청구 상세 열기·닫기: 아래에서 밀려 올라오기 */
.stk-sheet-enter-active,
.stk-sheet-leave-active {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.stk-sheet-enter-from,
.stk-sheet-leave-to {
  transform: translateY(100%);
  opacity: 0.6;
}

/* 색: 흰 바탕 + 글자 진한 회색 + 강조 파랑 한 가지 (주황·노랑 안 씀) */

/* ① 머리줄 + 청구일자·매장 */
.stk-head {
  flex-shrink: 0;
  padding: 0.65rem 0.75rem 0.7rem 1rem;
  background: var(--m-surface, #fff);
}

.stk-head h2 {
  font-size: calc(1.2rem * var(--m-fs, 1));
  font-weight: 700;
  letter-spacing: -0.01em;
}

.stk-head-no {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(0.875rem * var(--m-fs, 1));
  font-weight: 500;
  color: var(--m-text-3, #64748b);
}

.stk-head-close {
  height: 2.25rem;
  min-height: 2.25rem;
  padding: 0 0.7rem;
  border-radius: 0.6rem;
  font-size: calc(0.875rem * var(--m-fs, 1));
}

.stk-head-row2 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.45rem;
}

.stk-head-store {
  display: flex;
  flex: 1 1 auto;
  align-items: flex-start;
  gap: 0.35rem;
  min-width: 0;
  color: var(--m-text, #0f172a);
  font-size: calc(1rem * var(--m-fs, 1));
  font-weight: 700;
  line-height: 1.3;
}

.stk-head-store span {
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  word-break: keep-all;
}

.stk-head-store-ico {
  flex-shrink: 0;
  margin-top: 0.2rem;
  color: #3b63e0;
  font-size: 0.9rem;
}

.stk-head-date {
  position: relative;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: 2.25rem;
  padding: 0 0.35rem 0 1.85rem;
  border: 1px solid var(--m-border, #e2e8f0);
  border-radius: 0.6rem;
  background: var(--m-surface, #fff);
}

.stk-head-date-ico {
  position: absolute;
  left: 0.6rem;
  color: var(--m-text-3, #64748b);
  font-size: 0.85rem;
  pointer-events: none;
}

.stk-head-date input {
  width: 7.6rem;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--m-text, #0f172a);
  font-size: calc(0.875rem * var(--m-fs, 1));
  font-weight: 600;
  outline: none;
  opacity: 1;
}

.stk-head-date input::-webkit-calendar-picker-indicator {
  margin: 0;
  padding: 0;
  width: 0.9rem;
  opacity: 0.5;
}

.stk-head-date:focus-within {
  border-color: #3b63e0;
  box-shadow: 0 0 0 3px rgba(59, 99, 224, 0.12);
}

/* ② 품목 검색 — 둥근 회색 검색칸 */
.stk-search-wrap {
  flex-shrink: 0;
  padding: 0 0.75rem 0.6rem;
  background: var(--m-surface, #fff);
}

.stk-search {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  height: 2.75rem;
  padding: 0 0.3rem 0 1rem;
  border: 1.5px solid transparent;
  border-radius: 0.8rem;
  background: var(--m-surface-2, #f1f5f9);
  color: var(--m-text-3, #64748b);
  cursor: text;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.stk-search:focus-within {
  border-color: #3b63e0;
  background: var(--m-surface, #fff);
  color: #3b63e0;
}

.stk-search-ico {
  flex-shrink: 0;
  font-size: 1.05rem;
}

.stk-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--m-text, #0f172a);
  font-size: calc(1.0625rem * var(--m-fs, 1));
  font-weight: 500;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}

.stk-search input::placeholder {
  color: var(--m-text-3, #64748b);
}

.stk-search-clear {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  color: var(--m-text-3, #64748b);
  -webkit-tap-highlight-color: transparent;
}

.stk-search-clear svg {
  width: 1.15rem;
  height: 1.15rem;
}

.stk-search-clear:active {
  background: var(--m-surface-3, #e2e8f0);
}

/* ③ 보기 전환: 회색 바탕 위 흰 선택칸 (세그먼트) */
.stk-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  flex-shrink: 0;
  gap: 0.25rem;
  margin: 0;
  padding: 0.25rem;
  border-bottom: 1px solid var(--m-border, #e2e8f0);
  background: var(--m-surface, #fff);
}

.stk-tabs {
  margin: 0 0.75rem;
  border: 0;
  border-radius: 0.75rem;
  background: var(--m-surface-2, #f1f5f9);
}

.stk-tab {
  height: 2.4rem;
  border-radius: 0.55rem;
  font-size: calc(0.9375rem * var(--m-fs, 1));
  font-weight: 600;
  color: var(--m-text-3, #64748b);
  background: transparent;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.stk-tab.is-on {
  background: var(--m-surface, #fff);
  color: var(--m-text, #0f172a);
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

.stk-tab-count {
  margin-left: 0.25rem;
  color: #3b63e0;
  font-variant-numeric: tabular-nums;
}

/* 탭 3개가 좁은 폭에서도 한 줄로 */
.stk-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0 0.25rem;
  white-space: nowrap;
}

/* 최근품목: 기본 보기는 아니지만 눈에 띄게 — 선택 안 됐을 때도 연한 파랑 바탕·파랑 글자 + 시계 아이콘 */
.stk-tab.stk-tab-recent:not(.is-on) {
  background: #eef2ff;
  color: #3b63e0;
}
.stk-tab-icon {
  width: 1em;
  height: 1em;
  margin-right: 0.2rem;
  flex-shrink: 0;
}

.stk-search-result {
  flex-shrink: 0;
  padding: 0.5rem 1rem 0;
  font-size: calc(0.875rem * var(--m-fs, 1));
  font-weight: 600;
  color: var(--m-text-2, #334155);
}

/* 품목 한 개: 위(선택·이름·코드) / 아래(단가·금액, 수량) — 선택 표시는 둥근 체크와 수량칸 강조로만 */
.stk-item {
  padding: 0.9rem 1rem 0.9rem 0.85rem;
  border-bottom: 1px solid var(--m-border, #e2e8f0);
  background: var(--m-surface, #fff);
}

.stk-item-top {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
}

.stk-check {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0.05rem 0 0;
  border: 2px solid var(--m-border-strong, #cbd5e1);
  border-radius: 999px;
  background: var(--m-surface, #fff) no-repeat center / 0.9rem;
  -webkit-appearance: none;
  appearance: none;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.stk-check:checked {
  border-color: #3b63e0;
  background-color: #3b63e0;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}

.stk-check:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.stk-name {
  font-size: calc(1.0625rem * var(--m-fs, 1));
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: var(--m-text, #0f172a);
  word-break: keep-all;
}

.stk-meta {
  margin-top: 0.15rem;
  font-size: calc(0.875rem * var(--m-fs, 1));
  line-height: 1.4;
  color: var(--m-text-3, #64748b);
}

.stk-meta strong {
  font-weight: 600;
  color: var(--m-text-2, #334155);
}

.stk-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.55rem;
  padding-left: 2.2rem;
}

.stk-price {
  font-size: calc(0.9375rem * var(--m-fs, 1));
  font-weight: 600;
  color: var(--m-text, #0f172a);
}

.stk-price strong {
  font-size: calc(1.1875rem * var(--m-fs, 1));
  font-weight: 800;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}

.stk-price-unit {
  font-size: calc(0.8125rem * var(--m-fs, 1));
  font-weight: 500;
  color: var(--m-text-3, #64748b);
}

.stk-amount {
  margin-top: 0.2rem;
  font-size: calc(0.9375rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
}

.stk-amount strong {
  margin-left: 0.15rem;
  font-weight: 700;
  color: #3b63e0;
  font-variant-numeric: tabular-nums;
}

.stk-amount-sub {
  margin-top: 0.05rem;
  font-size: calc(0.8125rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
}

/* 수량 − / + : 44px, 담은 품목은 테두리·숫자를 강조색으로 */
.stk-stepper {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: 2.5rem;
  border: 1.5px solid var(--m-border-strong, #cbd5e1);
  border-radius: 999px;
  overflow: hidden;
  background: var(--m-surface, #fff);
}

.stk-item.is-on .stk-stepper {
  border-color: #3b63e0;
}

.stk-stepper button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 100%;
  color: var(--m-text, #0f172a);
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.15s ease;
}

.stk-stepper button svg {
  width: 1.2rem;
  height: 1.2rem;
}

.stk-stepper button:not(:disabled):active {
  background: var(--m-surface-2, #f1f5f9);
}

.stk-stepper button:disabled {
  color: var(--m-text-4, #cbd5e1);
}

.stk-stepper input {
  width: 2.6rem;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 0;
  text-align: center;
  font-size: calc(1.0625rem * var(--m-fs, 1));
  font-weight: 700;
  color: var(--m-text, #0f172a);
  background: transparent;
  font-variant-numeric: tabular-nums;
  outline: none;
}

.stk-item.is-on .stk-stepper input {
  color: #3b63e0;
}

.stk-stepper input:focus {
  background: var(--m-surface-2, #f1f5f9);
}

.stk-stepper input:disabled {
  color: var(--m-text-4, #94a3b8);
}

/* ④ 아래 고정 줄: [코멘트] [청구 n개 · 합계] [저장] */
.stk-footer {
  flex-shrink: 0;
  padding: 0.6rem 0.75rem;
  border-top: 1px solid var(--m-border, #e2e8f0);
  background: var(--m-surface, #fff);
}

.stk-footer-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.stk-memo {
  display: block;
  width: 100%;
  height: 4.5rem;
  margin-bottom: 0.55rem;
  padding: 0.6rem 0.8rem;
  border: 1.5px solid #3b63e0;
  border-radius: 0.75rem;
  background: var(--m-surface, #fff);
  color: var(--m-text, #0f172a);
  font-size: calc(1rem * var(--m-fs, 1));
  line-height: 1.4;
  resize: none;
  outline: none;
}

.stk-memo:disabled {
  border-color: var(--m-border, #e2e8f0);
  background: var(--m-surface-2, #f1f5f9);
  color: var(--m-text-3, #64748b);
}

.stk-memo-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.1rem;
  width: 2.9rem;
  height: 2.75rem;
  border-radius: 0.7rem;
  background: var(--m-surface-2, #f1f5f9);
  color: var(--m-text-2, #334155);
  font-size: calc(0.75rem * var(--m-fs, 1));
  font-weight: 600;
  -webkit-tap-highlight-color: transparent;
}

.stk-memo-btn svg {
  width: 1.2rem;
  height: 1.2rem;
}

.stk-memo-btn.is-on {
  color: #3b63e0;
  box-shadow: inset 0 0 0 1.5px #3b63e0;
}

.stk-memo-btn.has-memo::after {
  content: "";
  position: absolute;
  top: 0.35rem;
  right: 0.5rem;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: #3b63e0;
}

.stk-total {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  line-height: 1.2;
}

.stk-total-cnt {
  font-size: calc(0.8125rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
}

.stk-total-cnt strong {
  font-weight: 700;
  color: var(--m-text-2, #334155);
}

.stk-total-amt {
  margin-top: 0.15rem;
  font-size: calc(1.2rem * var(--m-fs, 1));
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--m-text, #0f172a);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stk-footer-note {
  margin: 0 0.1rem 0.45rem;
  font-size: calc(0.875rem * var(--m-fs, 1));
  font-weight: 600;
  color: #dc2626;
}

.stk-save-btn {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 7rem;
  height: 2.75rem;
  border-radius: 0.7rem;
  background: #3b63e0;
  color: #fff;
  font-size: calc(1.0625rem * var(--m-fs, 1));
  font-weight: 700;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.stk-save-btn svg {
  width: 1.2rem;
  height: 1.2rem;
}

.stk-save-btn:not(:disabled):active {
  transform: scale(0.98);
  filter: brightness(0.92);
}

.stk-save-btn:disabled {
  background: var(--m-surface-3, #cbd5e1);
  color: #fff;
}

@media (prefers-reduced-motion: reduce) {
  .stk-sheet-enter-active,
  .stk-sheet-leave-active {
    transition: none;
  }
  .stk-save-btn,
  .stk-tab,
  .stk-field,
  .stk-stepper button {
    transition: none;
  }
  .stk-save-btn:not(:disabled):active {
    transform: none;
  }
}
</style>
