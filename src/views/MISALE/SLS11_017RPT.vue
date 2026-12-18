 /*--############################################################################
# Filename : SLS11_017RPT.vue                                                  
# Description : 매출관리 > 상세 매출 현황 > 할인 세부 내역(메뉴별).                   
# Date :2026-06-09                                                             
# Author : 권지안                     
################################################################################*/
<template>
  <!-- 조회조건 -->
  <div class="flex h-full min-h-0 flex-col pl-5" @click="handleParentClick">
    <div
      class="flex w-full shrink-0 items-center justify-between overflow-y-hidden">
      <PageName></PageName>
      <div class="mr-9 flex justify-center space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">
          조회
        </button>
        <button @click="excelButton" class="button save w-auto excel">
          엑셀
        </button>
      </div>
    </div>
    <!-- 조회 AREA: STK05_013RPT·STK32_001INS 확정 스타일
         (칸 크기 숫자 고정·통일, 앞 공백 = 뒤 공백, 열마다 시작선 일치) -->
    <div class="sls1117-search-panel z-10 mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
      <div class="sls1117-search-grid min-w-0">
        <!-- 1열: 일자 / 할인코드 -->
        <div class="sls1117-col">
          <div class="sls1117-sg-label">일자</div>
          <div class="sls1117-cell-field sls1117-range-slot min-w-0">
            <Datepicker2
              ref="datepicker"
              omit-main-label
              filter-bar-align
              :closePopUp="closePopUp"
              :mainName="'일자'"
              :initToday="1"
              @startDate="startDate"
              @endDate="endDate"
              @excelDate="excelDate" />
          </div>

          <div class="sls1117-sg-label">할인코드</div>
          <!-- 할인코드 다중 선택: 칸을 누르면 선택 팝업 (끝선 = 일자 끝선) -->
          <div class="sls1117-cell-field min-w-0">
            <div
              class="sls1117-discount-field"
              role="button"
              tabindex="0"
              :title="discountSelectedTitle"
              @click.stop="openDiscountPop"
              @keydown.enter.prevent="openDiscountPop">
              <span
                class="sls1117-discount-text"
                :class="{ 'is-empty': selectedDiscountCodes.length === 0 }">
                {{ discountSelectedText }}
              </span>
              <button
                v-if="selectedDiscountCodes.length > 0"
                type="button"
                class="sls1117-discount-clear"
                title="선택 해제 (전체)"
                @click.stop="clearDiscountCodes">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                </svg>
              </button>
              <svg class="sls1117-discount-icon" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6" />
                <path d="M10.2 10.2 13.5 13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <!-- 2열: 매장명 (직/가맹 줄 = 일자 줄, 팀/SC 줄 = 할인코드 줄) -->
        <div class="sls1117-col">
          <div class="sls1117-sg-label sls1117-sg-label--top">매장명</div>
          <div class="sls1117-cell-field sls1117-pick-slot min-w-0">
            <PickStoreSingle2
              @lngStoreCode="lngStoreCodes"
              @lngStoreGroup="lngStoreGroup"
              @excelStore="excelStore"
              @changeInit="changeInit"
              @lngSupervisor="lngSupervisor"
              @lngStoreTeam="lngStoreTeam"
              @lngStoreAttrs="lngStoreAttrs">
            </PickStoreSingle2>
          </div>
        </div>
      </div>
    </div>
    <!-- 조회조건 -->
    <!-- 그리드 영역-->
    <div class="mt-3 min-h-0 w-full flex-1">
      <Realgrid
        class="h-full min-h-0 w-full"
        :progname="'SLS11_017RPT_VUE'"
        :progid="1"
        :rowData="rowData"
        :reload="reload"
        :setFooter="false"
        :setMergeMode="false"
        :setGroupSumCustomColumnId2="setGroupSumCustomColumnId2"
        :setGroupCustomLevel="2"
        :setGroupFooter="false"
        :setGroupColumnId="setGroupColumnId"
        :selectionStyle="'group'"
        :rowStateeditable="false"
        :setFooterCustomColumnId="['strStoreName']"
        :setFooterCustomText="['총합계']"
        :setRowGroupSpan2="'lngStoreCode,strStoreName,dtmDate,intRegNo,lngReceipt,strEndTime,intCustCnt,lngTotAmount,lngTotDisAmount,lngTotActAmt,strAmtCodeName'"
        :mergeMask="'strRcptKey'"
        :documentTitle="'SLS11_017RPT'"
        :documentSubTitle="documentSubTitle"
        :exporttoExcel="exportExcel">
      </Realgrid>
    </div>
  </div>
  <!-- 그리드 영역-->

  <!-- 할인코드 선택 팝업: 왼쪽 할인 목록(초성 검색) → 오른쪽 선택한 할인
       (body Teleport, z-index 10050, 제목 줄 이동·모서리 크기 조절 — PUR04_002INS 복사 팝업과 같은 형태) -->
  <Teleport to="body">
    <div v-if="showDiscountPop" class="sls1117-overlay" @mousedown.self.prevent>
      <div class="sls1117-modal" :style="dcPop.style" @mousedown.stop @keydown.esc="closeDiscountPop">
        <div class="sls1117-modal-bar" @mousedown="dcPop.startDrag">
          <h2 class="sls1117-modal-title">할인코드 선택</h2>
          <div class="flex justify-end gap-2" @mousedown.stop>
            <button type="button" class="pnc-sub-btn" @click="applyDiscountPop">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              적용
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="closeDiscountPop">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" stroke-width="1.5" />
                <path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
              닫기
            </button>
          </div>
        </div>

        <!-- 초성 검색: 왼쪽 할인 목록만 거름 -->
        <div class="sls1117-pop-cond">
          <span class="sls1117-pop-lbl">할인명</span>
          <input
            ref="dcKeywordRef"
            :value="dcKeyword"
            type="text"
            class="sls1117-pop-input"
            placeholder="할인명 또는 코드 (초성 가능)"
            autocomplete="off"
            @compositionstart="onDcKeyword"
            @compositionupdate="onDcKeyword"
            @compositionend="onDcKeyword"
            @input="onDcKeyword" />
          <span v-if="isAllStore" class="sls1117-pop-note is-warn">
            매장 전체는 브랜드 공통 할인명 기준입니다. 같은 코드를 다른 할인으로 쓰는 매장은 조회에서 빠집니다.
          </span>
          <span v-else class="sls1117-pop-note">선택하지 않으면 전체 할인으로 조회합니다.</span>
        </div>

        <div class="sls1117-pop-body">
          <!-- 왼쪽: 할인 목록 -->
          <div class="flex min-h-0 min-w-0 flex-col">
            <div class="sls1117-sub-label">
              할인 목록
              <span class="sls1117-sub-count">{{ dcLeftGridRows.length }}건</span>
            </div>
            <div class="relative min-h-0 w-full flex-1">
              <Realgrid
                :progname="'SLS11_017RPT_VUE'"
                :progid="2"
                :rowData="dcLeftGridRows"
                :rowStateeditable="false"
                :checkRenderEditable="true"
                :setStateBar="false"
                @updatedRowData="updatedDcLeft"
                @dblclickedRowData="addDiscountOne"></Realgrid>
            </div>
          </div>

          <!-- 가운데: 추가 / 삭제 -->
          <div class="sls1117-pop-move">
            <button type="button" class="pnc-sub-btn" @click="addDiscountChecked">
              추가
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="removeDiscountChecked">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              삭제
            </button>
          </div>

          <!-- 오른쪽: 선택한 할인 -->
          <div class="flex min-h-0 min-w-0 flex-col">
            <div class="sls1117-sub-label">
              선택한 할인
              <span class="sls1117-sub-count">{{ dcRightGridRows.length }}건</span>
            </div>
            <div class="relative min-h-0 w-full flex-1">
              <Realgrid
                :progname="'SLS11_017RPT_VUE'"
                :progid="3"
                :rowData="dcRightGridRows"
                :rowStateeditable="false"
                :checkRenderEditable="true"
                :setStateBar="false"
                @updatedRowData="updatedDcRight"
                @dblclickedRowData="removeDiscountOne"></Realgrid>
            </div>
          </div>
        </div>
        <p class="sls1117-pop-help">줄을 두 번 누르면 바로 추가·삭제됩니다.</p>
        <div class="sls1117-modal-resize" title="크기 조절" @mousedown.stop="dcPop.startResize"></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import {
  getDiscountCodes,
  getDiscountRecordsByMenu,
  getDiscountRecordsByMenuMulti,
} from "@/api/misales";
/**
 *  매출 일자 세팅 컴포넌트
 *  */

import Datepicker2 from "@/components/Datepicker2.vue";
/**
 *  페이지명 자동 입력 컴포넌트
 *  */

import PageName from "@/components/pageName.vue";
/**
 *  매장  단일 선택 컴포넌트
 *  */

import PickStoreSingle2 from "@/components/pickStoreSingle.vue";
/**
 * 	그리드 생성
 */

import Realgrid from "@/components/realgrid.vue";
/**
 *  페이지로그 자동 입력
 *  */

import { insertPageLog } from "@/customFunc/customFunc";
/*
 * 공통 표준  Function
 */

import { computed, nextTick, onMounted, ref, watch } from "vue";
import Swal from "sweetalert2";
/**
 *  팝업 이동·크기 조절, 초성 필터 공통 유틸
 */

import { useFloatPopup } from "@/utils/floatPopup";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";

const progid = ref(1);
const setRowGroupSpan = ref("");
const reload = ref(false);
const rowData = ref([]);
const afterSearch = ref(false);
const selectedstartDate = ref();
const selectedendDate = ref();
const hideColumnNow = ref(true);
const setGroupSumCustomColumnId2 = ref(["lngStoreCode"]);
const setGroupColumnId = ref("lngStoreCode");
const hideColumnsId = ref(["strStore", "dtmDate"]);
/**
 * 선택한 매출 시작일자
 */

const startDate = (e) => {
  //comsole.log(e);
  selectedstartDate.value = e;
};
/**
 * 선택한 매출 종료일자
 */

const endDate = (e) => {
  selectedendDate.value = e;
};

const setGroupFooter = ref(false);

const store = useStore();

/**
 * 	화면 Load시 실행 스크립트
 */

onMounted(async () => {
  const pageLog = await insertPageLog(store.state.activeTab2);
});

/**
 *  조회 함수
 */

const searchButton = async () => {
  store.state.loading = true;
  try {
    initGrid();
    // 할인코드 0개(전체)·1개는 기존 API, 여러 개는 코드 목록을 넘기는 API (DB 에서 고른 할인만 읽음)
    const picked = selectedDiscountCodes.value;
    reload.value = !reload.value;

    const args = [
      selectedGroup.value,
      selectedStoreAttrs.value,
      selectedStoreTeam.value,
      selectedStoreSuperVisor.value,
      selectedStores.value,
      selectedstartDate.value,
      selectedendDate.value,
    ];
    const res =
      picked.length > 1
        ? await getDiscountRecordsByMenuMulti(
            ...args,
            [...new Set(picked.map((c) => String(c.lngCode)))].join(",")
          )
        : await getDiscountRecordsByMenu(
            ...args,
            picked.length === 1 ? picked[0].lngCode : 0
          );
    // 같은 코드라도 매장마다 다른 할인일 수 있어 코드+할인명이 같은 행만 남김
    // 영수증 병합 키 = 매장코드|일자|포스번호|영수번호 (그리드 숨은 열 strRcptKey, 폭 0) — 같은 영수증만 병합
    rowData.value = filterByPickedDiscount(res.data.List ?? [], picked).map(
      (r) => ({
        ...r,
        strRcptKey: [r.lngStoreCode, r.dtmDate, r.intRegNo, r.lngReceipt].join("|"),
      })
    );

    afterSearch.value = true;
  } catch (error) {
    afterSearch.value = false;
  } finally {
    store.state.loading = false;
  }
};

const selectedGroup = ref();
const selectedStores = ref();
const selectedStoreAttrs = ref();
const selectedStoreTeam = ref();
const selectedStoreSuperVisor = ref();
/**
 * 페이지 매장 그룹 세팅
 */

const lngStoreGroup = (e) => {
  //comsole.log(e);
  selectedGroup.value = e;
};
/**
 * 페이지 매장 코드 세팅
 */

const lngStoreCodes = async (e) => {
  selectedStores.value = e;
  //comsole.log(e);

  const res = await getDiscountCodes(selectedGroup.value, selectedStores.value);
  discountCodeList.value = uniqueDiscountList(res.data.List ?? []);
  selectedDiscountCodes.value = [];
};

/**
 * 페이지 매장 분류 세팅
 */

const lngStoreAttrs = (e) => {
  selectedStoreAttrs.value = e;
  //comsole.log(e);
};
/**
 * 페이지 매장 슈퍼바이저 세팅
 */

const lngSupervisor = (e) => {
  selectedStoreSuperVisor.value = e;
  //comsole.log(e);
};
/**
 * 페이지 매장 팀 세팅
 */

const lngStoreTeam = (e) => {
  selectedStoreTeam.value = e;
  //comsole.log(e);
};

/**
 * 그리드 초기화
 */

const initGrid = () => {
  if (rowData.value.length > 0) {
    rowData.value = [];
  }
};

const exportExcel = ref(false);

/**
 * 엑셀 내보내기 함수
 */

const excelButton = () => {
  let condition2 = "할인코드 : ";
  if (selectedDiscountCodes.value.length === 0) {
    condition2 += "전체";
  } else {
    condition2 += selectedDiscountCodes.value
      .map((c) => `${c.strName}(${c.lngCode})`)
      .join(", ");
  }

  //condition2 = condition2.substring(0,condition2.length-1)

  documentSubTitle.value =
    selectedExcelDate.value +
    "\n" +
    selectedExcelStore.value +
    "\n" +
    condition2;

  exportExcel.value = !exportExcel.value;
};

/* ── 할인코드 다중 선택 ──────────────────────────────────────────
 * 같은 할인코드라도 매장마다 다른 할인일 수 있음 (매장별 할인명 vewAmount).
 * 그래서 선택은 「코드 + 할인명」 한 쌍으로 하고, 조회 결과도 코드와 할인명(strAmtCodeName)이
 * 둘 다 같은 행만 남긴다. 쿠폰 할인(1199)은 결과의 할인내역이 쿠폰명이라 코드만 본다.
 * 매장 '전체'이면 목록은 브랜드 공통 할인명(usp_VUE_SLS11_004RPT_GET_AMOUNTCODE 매장 0)이다.
 */
const COUPON_AMT_CODE = "1199";
const discountCodeList = ref([]);
const selectedDiscountCodes = ref([]); // [{ lngCode, strName }]

const normName = (v) => String(v ?? "").trim();
const codeKey = (c) => `${String(c?.lngCode ?? "")}\u0001${normName(c?.strName)}`;

/** 목록에서 코드+이름이 같은 줄 하나로 */
const uniqueDiscountList = (list) => {
  const seen = new Set();
  const out = [];
  for (const c of list) {
    const k = codeKey(c);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
};

/**
 * 조회 결과를 고른 할인(코드+이름)이 들어간 영수증만 남김. 고른 게 없으면 그대로
 * 2026-12-18 프로시저가 메뉴당 한 줄로 바뀌어 lngAmtCode 에 영수증 할인 목록이 옴
 *   '코드 \u001f 이름' 을 '\u001e' 로 이은 값 → 하나라도 고른 할인(코드+이름)과 같으면 남김
 *   멤버십 쿠폰(1199)은 이름이 쿠폰명이라 코드만 비교
 */
const filterByPickedDiscount = (rows, picked) => {
  if (!picked || picked.length === 0) return rows;
  const pairSet = new Set(picked.map((c) => codeKey(c)));
  const couponPicked = picked.some(
    (c) => String(c.lngCode) === COUPON_AMT_CODE
  );
  const matchPair = (code, name) => {
    if (code === COUPON_AMT_CODE) return couponPicked;
    return pairSet.has(codeKey({ lngCode: code, strName: name }));
  };
  return rows.filter((r) => {
    const raw = String(r.lngAmtCode ?? "");
    if (!raw.includes("\u001f")) {
      // 이전 형식 (할인 1건 = 1줄)
      return matchPair(raw, r.strAmtCodeName);
    }
    return raw.split("\u001e").some((pair) => {
      const [code, ...nameParts] = pair.split("\u001f");
      return matchPair(code, nameParts.join("\u001f"));
    });
  });
};

const isAllStore = computed(
  () => selectedStores.value == null || String(selectedStores.value) === "0"
);

const discountSelectedText = computed(() => {
  const list = selectedDiscountCodes.value;
  if (list.length === 0) return "전체";
  if (list.length === 1) return list[0].strName;
  return `${list[0].strName} 외 ${list.length - 1}건`;
});
const discountSelectedTitle = computed(() =>
  selectedDiscountCodes.value.length === 0
    ? "할인코드 선택 (전체)"
    : selectedDiscountCodes.value
        .map((c) => `${c.lngCode} ${c.strName}`)
        .join("\n")
);
const clearDiscountCodes = () => {
  selectedDiscountCodes.value = [];
  initGrid();
};

/* 팝업 (이동·크기 조절: 공통 useFloatPopup) */
const showDiscountPop = ref(false);
const dcKeywordRef = ref(null);
const dcPop = useFloatPopup({
  width: 960,
  height: 620,
  minWidth: 640,
  minHeight: 360,
  maxWidthRatio: 0.96,
  maxHeightRatio: 0.9,
});
const dcDraft = ref([]); // 오른쪽에 둔 할인 key (적용 전)
// 그리드 체크 key. 목록이 바뀌면(검색·추가·삭제) 비움 — 체크마다 목록을 다시 그리면 스크롤이 처음으로 감
const dcLeftCheckedKeys = ref(new Set());
const dcRightCheckedKeys = ref(new Set());
const dcKeyword = ref("");
// 초성 필터 (choseong-name-filter): 한글 조합 중에도 걸리게 event.target.value 로 바로 반영
const onDcKeyword = (event) => {
  dcKeyword.value = event?.target?.value ?? "";
};

// 경고창: 팝업(z-index 10050) 위에 뜨게 container 클래스 지정
const dcWarn = (text) =>
  Swal.fire({
    icon: "warning",
    text,
    confirmButtonText: "확인",
    customClass: { container: "sls1117-swal-top" },
  });

const isChecked = (v) => v === true || v === 1 || v === "1" || v === "true";
const dcDraftSet = computed(() => new Set(dcDraft.value));

/** 왼쪽: 아직 추가하지 않은 할인 + 검색어 */
const dcLeftGridRows = computed(() => {
  const k = String(dcKeyword.value ?? "").trim();
  return discountCodeList.value
    .filter((c) => !dcDraftSet.value.has(codeKey(c)))
    .filter(
      (c) =>
        !k ||
        String(c.lngCode ?? "").includes(k) ||
        matchNameWithChoseong(c.strName, k)
    )
    .map((c) => ({
      lngCheck: "0",
      lngCode: String(c.lngCode ?? ""),
      strName: c.strName,
    }));
});
/** 오른쪽: 추가한 할인 (왼쪽 목록 순서) */
const dcRightGridRows = computed(() =>
  discountCodeList.value
    .filter((c) => dcDraftSet.value.has(codeKey(c)))
    .map((c) => ({
      lngCheck: "0",
      lngCode: String(c.lngCode ?? ""),
      strName: c.strName,
    }))
);

/** 그리드 체크 → key 모음 (updatedRowData 는 그리드 전체 줄) */
const syncChecked = (setRef, rows) => {
  if (!Array.isArray(rows)) return;
  setRef.value = new Set(
    rows.filter((r) => isChecked(r.lngCheck)).map((r) => codeKey(r))
  );
};
watch(dcLeftGridRows, () => {
  dcLeftCheckedKeys.value = new Set();
});
watch(dcRightGridRows, () => {
  dcRightCheckedKeys.value = new Set();
});
const updatedDcLeft = (rows) => syncChecked(dcLeftCheckedKeys, rows);
const updatedDcRight = (rows) => syncChecked(dcRightCheckedKeys, rows);

const addDiscountKeys = (keys) => {
  if (keys.length === 0) return;
  const next = new Set(dcDraft.value);
  keys.forEach((k) => next.add(k));
  dcDraft.value = [...next];
};
const removeDiscountKeys = (keys) => {
  if (keys.length === 0) return;
  const del = new Set(keys);
  dcDraft.value = dcDraft.value.filter((k) => !del.has(k));
};
const addDiscountChecked = () => {
  const visible = new Set(dcLeftGridRows.value.map(codeKey));
  const keys = [...dcLeftCheckedKeys.value].filter((k) => visible.has(k));
  if (keys.length === 0) {
    dcWarn("추가할 할인을 체크하세요.");
    return;
  }
  addDiscountKeys(keys);
};
const removeDiscountChecked = () => {
  const keys = [...dcRightCheckedKeys.value].filter((k) => dcDraftSet.value.has(k));
  if (keys.length === 0) {
    dcWarn("삭제할 할인을 체크하세요.");
    return;
  }
  removeDiscountKeys(keys);
};
const addDiscountOne = (row) => {
  if (!row || row.lngCode == null) return;
  addDiscountKeys([codeKey(row)]);
};
const removeDiscountOne = (row) => {
  if (!row || row.lngCode == null) return;
  removeDiscountKeys([codeKey(row)]);
};

const openDiscountPop = async () => {
  dcDraft.value = selectedDiscountCodes.value.map(codeKey);
  dcLeftCheckedKeys.value = new Set();
  dcRightCheckedKeys.value = new Set();
  dcKeyword.value = "";
  dcPop.place(); // 열 때마다 화면 가운데·기본 크기
  showDiscountPop.value = true;
  await nextTick();
  dcKeywordRef.value?.focus();
};
const closeDiscountPop = () => {
  showDiscountPop.value = false;
};
const applyDiscountPop = () => {
  const before = selectedDiscountCodes.value.map(codeKey).join("|");
  selectedDiscountCodes.value = discountCodeList.value
    .filter((c) => dcDraftSet.value.has(codeKey(c)))
    .map((c) => ({ lngCode: c.lngCode, strName: c.strName }));
  if (before !== selectedDiscountCodes.value.map(codeKey).join("|")) {
    initGrid();
  }
  showDiscountPop.value = false;
};
const datepicker = ref(null);
const closePopUp = ref(false);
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
const documentSubTitle = ref("");
const selectedExcelDate = ref("");
/**
 * 엑셀용 일자 세팅 함수
 */

const excelDate = (e) => {
  selectedExcelDate.value = e;
};
const selectedExcelStore = ref("");
/**
 * 엑셀용 매장 세팅 함수
 */

const excelStore = (e) => {
  selectedExcelStore.value = e;
};

/**
 *  컴포넌트 변동시 감지 함수
 */

const changeInit = (e) => {
  initGrid();
};
</script>

<style scoped>
/* ── 조회 AREA: STK05_013RPT·STK32_001INS 확정 스타일 ──
 * - 날짜 칸 1개 = 콤보 1개 = --sls1117-ctl-w (숫자 고정·통일)
 * - 일자(기간) 전체 폭 = 할인코드 칸 폭 → 1열 끝선 일치
 * - 항목명 칸 폭 통일(가장 긴 '할인코드' 글자 폭), 가운데 정렬 → 1열·2열 콤보 시작선 일치
 * - 앞 공백(패널 끝 → 첫 항목명) = 뒤 공백(마지막 콤보 끝 → 패널 끝) = --sls1117-pad-x 하나
 *   공간이 모자라면 공백부터 줄어듦(최소 1.5rem), 그래도 모자라면(1280 이하) 2열을 아래로 내림
 */
.sls1117-search-panel {
  --sls1117-control-border: #cbd5e1;
  --sls1117-control-h: 2rem;
  --sls1117-row-gap: 0.625rem;
  --sls1117-item-gap: 1.25rem; /* 항목명 ↔ 콤보 */
  --sls1117-col-gap-min: 2.5rem; /* 1열 ↔ 2열 최소 간격 */
  --sls1117-lbl-w: 3rem; /* '할인코드' 글자 폭 48px (0.875rem·600) → 숨은 앞 여백 없음 */
  --sls1117-ctl-w: 9.6rem; /* 날짜 칸 1개 = 콤보 1개 */
  --sls1117-range-tilde-w: 0.75rem;
  --sls1117-range-btn-w: 2rem;
  --sls1117-range-gap: 0.25rem;
  --sls1117-pick-gap: 0.5rem; /* 매장 콤보 사이 */
  --sls1117-pick-radio-w: 4.25rem; /* '직/가맹 ◉' 칸 */
  --sls1117-store-w: calc(var(--sls1117-ctl-w) * 1.3); /* 매장(3번째) 콤보만 1.3배 */
  /* 일자 전체 폭(계산값) = 할인코드 칸 */
  --sls1117-field-w: calc(
    var(--sls1117-ctl-w) * 2 + var(--sls1117-range-tilde-w) + var(--sls1117-range-btn-w) +
      var(--sls1117-range-gap) * 3
  );
  /* 매장 전체 폭(계산값) = 라디오 칸 + 콤보 3개 */
  --sls1117-pick-w: calc(
    var(--sls1117-pick-radio-w) + var(--sls1117-ctl-w) * 2 + var(--sls1117-store-w) +
      var(--sls1117-pick-gap) * 3
  );
  /* 내용 전체 폭 = 1열 + 최소 간격 + 2열 */
  --sls1117-content-w: calc(
    var(--sls1117-lbl-w) * 2 + var(--sls1117-item-gap) * 2 + var(--sls1117-field-w) +
      var(--sls1117-col-gap-min) + var(--sls1117-pick-w)
  );
  /* 앞·뒤 공백 하나: 남는 폭의 절반, 1.5rem ~ 6.5rem */
  --sls1117-pad-x: clamp(1.5rem, calc((100% - var(--sls1117-content-w)) / 2), 6.5rem);
  box-sizing: border-box;
  padding-block: 0.75rem;
  padding-inline: var(--sls1117-pad-x);
}

.sls1117-search-grid {
  display: grid;
  grid-template-columns: repeat(2, max-content);
  justify-content: space-between;
  column-gap: var(--sls1117-col-gap-min);
  row-gap: var(--sls1117-row-gap);
  align-items: start;
  width: 100%;
  min-width: 0;
}

/* 열 하나 = 항목명 칸 | 입력 칸, 줄 높이 2rem·줄 간격 통일 */
.sls1117-col {
  display: grid;
  grid-template-columns: var(--sls1117-lbl-w) max-content;
  grid-auto-rows: var(--sls1117-control-h);
  column-gap: var(--sls1117-item-gap);
  row-gap: var(--sls1117-row-gap);
  align-items: center;
  min-width: 0;
}

.sls1117-sg-label {
  width: var(--sls1117-lbl-w);
  height: var(--sls1117-control-h);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(17 24 39);
  white-space: nowrap;
}

/* 매장명: 다른 화면처럼 두 줄(직/가맹·팀/SC) 가운데 */
.sls1117-sg-label--top {
  grid-row: span 2;
  align-self: center;
}

.sls1117-cell-field {
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: var(--sls1117-control-h);
}

/* 매장 선택은 두 줄(직/가맹, 팀/SC) */
.sls1117-pick-slot {
  grid-row: span 2;
  align-self: start;
}

/* ── 일자 (Datepicker2) : 날짜 칸 ×2 + ~ + 달력 버튼, 전체 = --sls1117-field-w ── */
.sls1117-range-slot :deep(> div.flex.justify-start.items-center) {
  width: var(--sls1117-field-w) !important;
  max-width: none !important;
  min-width: 0;
  margin: 0 !important;
  gap: 0 !important;
}
.sls1117-range-slot :deep(> div.flex > div.inline-flex.h-8) {
  flex: 0 0 auto;
  width: var(--sls1117-field-w);
  min-width: 0;
  margin: 0 !important;
  padding: 0 !important;
  gap: var(--sls1117-range-gap) !important;
}
.sls1117-range-slot :deep(input[type="date"]) {
  box-sizing: border-box;
  flex: 0 0 var(--sls1117-ctl-w);
  width: var(--sls1117-ctl-w) !important;
  min-width: 0;
  max-width: none !important;
  height: var(--sls1117-control-h) !important;
  margin: 0 !important;
  border: 1px solid var(--sls1117-control-border) !important;
  border-radius: 0.375rem;
  background: #fff;
  padding-left: 0.75rem;
  padding-right: 0.5rem;
  font-size: 0.875rem;
}
.sls1117-range-slot :deep(input[type="date"]:focus) {
  border-color: #3b82f6 !important;
}
.sls1117-range-slot :deep(div.inline-flex.h-8 > span) {
  flex: 0 0 var(--sls1117-range-tilde-w);
  width: var(--sls1117-range-tilde-w);
  margin: 0 !important;
  padding: 0 !important;
  text-align: center;
}
.sls1117-range-slot :deep(div.inline-flex.h-8 > button) {
  flex: 0 0 var(--sls1117-range-btn-w);
  width: var(--sls1117-range-btn-w) !important;
  min-width: var(--sls1117-range-btn-w) !important;
  height: var(--sls1117-control-h) !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* ── 할인코드 칸 (누르면 선택 팝업) : 폭 = 일자 전체 폭 ── */
.sls1117-discount-field {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  width: var(--sls1117-field-w);
  height: var(--sls1117-control-h);
  padding: 0 0.5rem 0 0.75rem;
  border: 1px solid var(--sls1117-control-border);
  border-radius: 0.375rem;
  background: #fff;
  cursor: pointer;
}

.sls1117-discount-field:hover,
.sls1117-discount-field:focus-visible {
  border-color: #3b82f6;
  outline: none;
}

.sls1117-discount-text {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.875rem;
  color: rgb(55 65 81);
}

.sls1117-discount-text.is-empty {
  color: rgb(107 114 128);
}

.sls1117-discount-clear {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 9999px;
  color: rgb(100 116 139);
}

.sls1117-discount-clear:hover {
  background: rgb(241 245 249);
  color: rgb(30 41 59);
}

.sls1117-discount-clear svg,
.sls1117-discount-icon {
  width: 0.875rem;
  height: 0.875rem;
}

.sls1117-discount-icon {
  flex: 0 0 auto;
  color: rgb(100 116 139);
}

/* ── 매장 선택 (pickStoreSingle) : 이 화면에서만 크기 고정 (공통 컴포넌트 수정 없음) ──
 * 자체 '매장명' 글자는 숨기고 화면 항목명 칸을 씀, 콤보 3개 = --sls1117-ctl-w, 줄 간격 = 왼쪽 열과 같음
 */
.sls1117-pick-slot :deep(.pss-root) {
  width: var(--sls1117-pick-w);
  max-width: none;
  gap: 0;
}
.sls1117-pick-slot :deep(.pss-brand) {
  display: none !important;
}
.sls1117-pick-slot :deep(.pss-grid) {
  flex: 0 0 auto;
  width: var(--sls1117-pick-w);
  grid-template-columns:
    var(--sls1117-pick-radio-w)
    var(--sls1117-ctl-w)
    var(--sls1117-ctl-w)
    var(--sls1117-store-w);
  grid-auto-rows: var(--sls1117-control-h);
  column-gap: var(--sls1117-pick-gap);
  row-gap: var(--sls1117-row-gap);
}
.sls1117-pick-slot :deep(.pss-radio) {
  font-size: 0.875rem;
  white-space: nowrap;
}
.sls1117-pick-slot :deep(.pss-col-grp) {
  max-width: none;
}
.sls1117-pick-slot :deep(select) {
  box-sizing: border-box;
  height: var(--sls1117-control-h) !important;
  min-height: var(--sls1117-control-h) !important;
  border: 1px solid var(--sls1117-control-border) !important;
}
/* 매장 콤보(v-select)도 다른 콤보와 같은 높이: 공통 컴포넌트 높이 변수(기본 1.75rem)를 이 화면에서만 2rem 으로 */
.sls1117-pick-slot :deep(.pss-root) {
  --pss-control-h: var(--sls1117-control-h) !important;
}
.sls1117-pick-slot :deep(.vs__dropdown-toggle) {
  border: 1px solid var(--sls1117-control-border) !important;
}

/* 1280 이하: 2열(매장명)을 아래로 내림, 시작선은 항목명 칸 폭이 같아 그대로 맞음 */
@media (max-width: 1280px) {
  .sls1117-search-panel {
    --sls1117-content-w: calc(
      var(--sls1117-lbl-w) + var(--sls1117-item-gap) + var(--sls1117-pick-w)
    );
    /* 한 열일 때는 남는 폭을 앞·뒤에 반씩 (최대값 없음) → 앞 공백 = 뒤 공백 */
    --sls1117-pad-x: max(1.5rem, calc((100% - var(--sls1117-content-w)) / 2));
  }
  .sls1117-search-grid {
    grid-template-columns: max-content;
    justify-content: start;
  }
}

/* ── 할인코드 선택 팝업 (body Teleport, z-index 10050) — PUR04_002INS 복사 팝업과 같은 형태 ── */
.sls1117-overlay {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(0 0 0 / 0.5);
}

/* 위치·크기는 useFloatPopup 이 style 로 줌 */
.sls1117-modal {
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

.sls1117-modal-bar {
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

.sls1117-modal-title {
  position: relative;
  padding-left: 0.75rem;
  font-size: 1.125rem;
  font-weight: 700;
  color: rgb(17 24 39);
}

.sls1117-modal-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.2rem;
  bottom: 0.2rem;
  width: 4px;
  border-radius: 2px;
  background: #2563eb;
}

/* 검색 줄: 화면 조회 AREA 와 같은 회색 패널·2rem 칸 */
.sls1117-pop-cond {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  margin-top: 0.75rem;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  background: rgb(229 231 235);
}

.sls1117-pop-lbl {
  font-size: 1rem;
  font-weight: 600;
  color: rgb(17 24 39);
  white-space: nowrap;
}

.sls1117-pop-input {
  box-sizing: border-box;
  width: 16rem;
  max-width: 100%;
  height: 2rem;
  padding: 0 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.875rem;
  color: rgb(55 65 81);
}

.sls1117-pop-input:focus {
  border-color: #3b82f6;
  outline: none;
  box-shadow: 0 0 0 2px rgb(59 130 246 / 0.35);
}

.sls1117-pop-note {
  font-size: 0.8125rem;
  color: rgb(75 85 99);
}

.sls1117-pop-note.is-warn {
  color: rgb(180 83 9);
}

/* 왼쪽 그리드 | 가운데 버튼 | 오른쪽 그리드 */
.sls1117-pop-body {
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr);
  column-gap: 0.75rem;
  min-height: 0;
  margin-top: 0.75rem;
}

.sls1117-sub-label {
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

/* 소제목 앞 파란 세로 바 */
.sls1117-sub-label::before {
  content: "";
  width: 4px;
  height: 1rem;
  border-radius: 2px;
  background: #2563eb;
}

.sls1117-sub-count {
  font-size: 0.875rem;
  font-weight: 500;
  color: rgb(107 114 128);
}

.sls1117-pop-move {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
}

.sls1117-pop-help {
  flex-shrink: 0;
  margin-top: 0.5rem;
  font-size: 0.8125rem;
  color: rgb(107 114 128);
}

.sls1117-modal-resize {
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
</style>

<style>
/* 팝업(z-index 10050) 위에 뜨는 경고창 — SLS11_017RPT 할인코드 선택 팝업 전용 클래스 */
.swal2-container.sls1117-swal-top {
  z-index: 10100;
}
</style>
