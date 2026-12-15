<template>
  <div class="br12 po-page">
    <div class="page-scroll">
      <!--
        ≤1440px layout.css [data-fixed]{flex:none} → 높이 소실 → 빈 흰 화면.
        매출 분석은 data-fixed 없이 sa-dash-fill + 별도 host(스크롤)로 확정 높이 유지.
      -->
      <div v-if="isHomeSalesAnalysisDashboard" class="pd24 pt0 mt30 grid-area sa-dash-fill">
        <div class="sa-dash-host">
          <SalesAnalysisDashboard
            ref="salesAnalysisDashboardRef"
            @refresh="onSalesAnalysisDashboardRefresh"
          />
        </div>
      </div>

      <div v-else class="pd24 pt0 mt30 grid-area" data-fixed>
        <!-- grid-area: 남은 화면 높이 전체 채움 / grid-fixed: 콘텐츠 높이만큼만 출력 -->
        <!-- 2026-11-25 배치: 왼쪽 열 전체 = AI 매출 도우미(첫 화면에 KPI·과거vs현재), 오른쪽 = 전년 월누계 그래프 / 공지사항. 게시판 제거
             AI 를 쓸 수 없는 계정은 왼쪽 열에 KPI·과거vs현재만 그대로 보인다 -->
        <div class="hp-dash">
          <section class="hp-dash-ai">
            <DashboardSalesAiInline>
              <template #home>
            <!-- KPI 2x2 -->
            <div class="kpi-area">
              <div class="kpi-card">
                <div class="f14 kpi-title">매출</div>
                <div class="kpi-num">
                  <div class="f30 kpi-value">{{ formatNumber(kpiData.sales) }}</div>
                  <div class="f14 kpi-rate" :class="kpiData.salesRateClass">{{ kpiData.salesRate }}</div>
                </div>
              </div>
              <div class="kpi-card">
                <div class="f14 kpi-title">고객수</div>
                <div class="kpi-num">
                  <div class="f30 kpi-value">{{ formatNumber(kpiData.customers) }}</div>
                  <div class="f14 kpi-rate" :class="kpiData.customersRateClass">{{ kpiData.customersRate }}</div>
                </div>
              </div>
              <div class="kpi-card">
                <div class="f14 kpi-title">고객 AVG</div>
                <div class="kpi-num">
                  <div class="f30 kpi-value">{{ formatNumber(kpiData.customerAvg) }}</div>
                  <div class="f14 kpi-rate" :class="kpiData.customerAvgRateClass">{{ kpiData.customerAvgRate }}</div>
                </div>
              </div>
              <div class="kpi-card">
                <div class="f14 kpi-title">영수증수</div>
                <div class="kpi-num">
                  <div class="f30 kpi-value">{{ formatNumber(kpiData.receipts) }}</div>
                  <div class="f14 kpi-rate" :class="kpiData.receiptsRateClass">{{ kpiData.receiptsRate }}</div>
                </div>
              </div>
            </div>

              </template>
            </DashboardSalesAiInline>
          </section>

          <!-- 전년 월누계 대비실적 -->
          <section class="board-box chart-box-wrap grid-area hp-dash-chart">
            <div class="title-section-wrap">
              <div class="title-section">
                <div class="icon"></div>
                <div class="f20 text">전년 월누계 대비실적</div>
              </div>
              <!-- 2026-12-14 요청: 그래프를 팝업으로 크게 보기 -->
              <button type="button" class="pnc-sub-btn" @click="openChartZoom">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                크게보기
              </button>
            </div>
            <div class="chart-box">
              <Chart
                class="!h-full !w-full"
                :type="'line'"
                :labels="labels"
                :label="label"
                :datas="datas"
                :showDataLabel="false"
              ></Chart>
            </div>
          </section>

            <!-- 과거(이전달) vs 현재 매출현황: 2026-12-09 AI 창 밖, 공지사항 위로 이동 -->
            <div class="board-box hp-dash-prev">
              <div class="title-section-wrap">
                <div class="title-section">
                  <div class="icon"></div>
                  <div class="f20 text">과거(이전달) vs 현재 매출현황</div>
                </div>
              </div>
              <div ref="prevGridBox" class="rg-grid-area hp-prev-grid">
                <Realgrid
                  :progname="'MainDashBoard_VUE'"
                  :progid="2"
                  :rowData="rowData2"
                  :rowStateeditable="false"
                  :setStateBar="false"
                  @realgridname="onPrevGridName"
                ></Realgrid>
              </div>
            </div>

            <!-- 공지사항 (게시판 자리로 이동) -->
            <div class="board-box grid-area hp-dash-notice">
              <div class="title-section-wrap">
                <div class="title-section">
                  <div class="icon"></div>
                  <div class="f20 text">공지사항</div>
                </div>
                <a href="#" class="f13 btn-more" @click.prevent="moveNoticePage">
                  더보기 <i class="ic-more"></i>
                </a>
              </div>
              <div class="rg-grid-area">
                <Realgrid
                  :progname="'MainDashBoard_VUE'"
                  :progid="3"
                  :newBadgeColId="'strSubject'"
                  :newBadgeField="'strNewYn'"
                  :rowStateeditable="false"
                  :setStateBar="false"
                  @clickedRowData="openNoticeDetail"
                  @clickedRowData2="openNoticeDetail"
                  @dblclickedRowData="openNoticeDetail"
                  :rowData="rowData3"
                ></Realgrid>
              </div>
            </div>
          <!-- 게시판(progid 4)은 2026-11-25 대시보드 배치 변경으로 제거 (조회 데이터 rowData4 는 그대로 둠) -->
        </div>
      </div>
      <!-- grid-area, grid-fixed -->
    </div>
    <!-- page-scroll -->

    <!-- 2026-12-14 요청: 전년 월누계 대비실적 그래프 크게 보기 팝업 -->
    <Teleport to="body">
      <div
        v-if="showChartZoom"
        class="fixed inset-0 bg-black bg-opacity-50 z-[10050]">
        <!-- 제목 줄을 끌어 옮기고, 오른쪽 아래 모서리를 끌어 크기를 바꾼다 -->
        <div
          ref="chartZoomEl"
          class="hp-chart-zoom"
          :style="{ left: chartZoomPos.x + 'px', top: chartZoomPos.y + 'px' }">
          <div class="hp-notice-modal-header hp-chart-zoom-head" @pointerdown="startChartZoomDrag">
            <div class="title-section !mb-0">
              <div class="icon"></div>
              <div class="f20 text">전년 월누계 대비실적</div>
            </div>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="showChartZoom = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
                <path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              닫기
            </button>
          </div>
          <div class="hp-chart-zoom-body">
            <Chart
              class="!h-full !w-full"
              :type="'line'"
              :labels="labels"
              :label="label"
              :datas="datas"
              :showDataLabel="false"
            ></Chart>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 2026-12-10: 본문(po-content, z-index 1) 안에 있으면 상단 메뉴·왼쪽 메뉴가 팝업 위로 올라와 눌림 → body 로 옮겨 맨 앞에 -->
    <Teleport to="body">
    <div
      v-if="showNoticeDetail"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[10050]">
      <div class="hp-notice-modal">
        <div class="hp-notice-modal-header">
          <div class="title-section !mb-0">
            <div class="icon"></div>
            <div class="f20 text">공지사항 상세조회</div>
          </div>
          <button class="button primary" @click="closeNoticeDetail">닫기</button>
        </div>

        <div class="hp-notice-meta">
          <div class="hp-notice-meta-label">작성자</div>
          <div class="hp-notice-meta-value">{{ noticeDetailWriter }}</div>
          <div class="hp-notice-meta-label">작성일자</div>
          <div class="hp-notice-meta-value">{{ noticeDetailDate }}</div>
          <div class="hp-notice-meta-label">제목</div>
          <div class="hp-notice-meta-value hp-notice-meta-value--subject">
            {{ noticeDetailSubject }}
          </div>
        </div>

        <div class="hp-notice-body content-wrapper" v-html="noticeDetailBody"></div>
      </div>
    </div>
    </Teleport>

    <!-- 2026-12-10 로그인 후 팝업공지 (공지 등록 때 '팝업공지 사용' + 기간 안 + 공지 대상인 글, MiPlatform 로그인 팝업과 같은 조건) -->
    <Teleport to="body">
      <div v-if="popupNoticeOpen && popupNotices.length" class="hp-pop-overlay">
        <!-- 팝업공지는 공지마다 창을 따로 띄운다. 각 창은 따로 옮기고, 크기를 바꾸고, 닫는다 -->
        <div
          v-for="n in popupNotices"
          :key="n.lngSeqID"
          :ref="(el) => setPopupEl(n.lngSeqID, el)"
          class="hp-pop"
          :style="popupWinStyle(n.lngSeqID)"
          role="dialog"
          :aria-label="n.strSubject"
          @pointerdown="raisePopup(n.lngSeqID)">
          <div class="hp-pop-head" @pointerdown="startPopupDrag($event, n.lngSeqID)">
            <svg class="hp-pop-bell" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9z" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
            <div class="hp-pop-titlebox">
              <!-- 구분이 중요인 공지에만 "중요"를 붙인다 (프로시저가 strImportant 를 주지 않으면 "공지안내") -->
              <div class="hp-pop-tag">{{ String(n.strImportant) === "1" ? "중요 공지안내" : "공지안내" }}</div>
              <div class="hp-pop-title">{{ n.strSubject }}</div>
              <div class="hp-pop-meta">{{ n.strWriteName }}</div>
            </div>
            <button class="hp-pop-x" aria-label="닫기" @click="closePopupNotice(n)">
              <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div class="hp-pop-body content-wrapper" v-html="popupHtml(n)"></div>
          <div class="hp-pop-foot">
            <button class="hp-pop-link" @click="hidePopupToday(n)">오늘 하루 보지 않기</button>
            <div class="hp-pop-foot-right">
              <button class="pnc-sub-btn" @click="openPopupNoticeDetail(n)">자세히 보기</button>
              <button class="pnc-sub-btn pnc-sub-btn--gray" @click="closePopupNotice(n)">닫기</button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
  <!-- po-page -->
</template>

<script setup>
import { MainDashBoard, MainDashBoard2, MainDashBoard3 } from "@/api/common";
import { getNoticeList2, getNoticeUnreadCount, setNoticeUserRead } from "@/api/minotice";
import { getNoticeDocDetail, getPopupNotice } from "@/api/minotice";
import SalesAnalysisDashboard from "@/components/SalesAnalysisDashboard.vue";
import DashboardSalesAiInline from "@/components/salesAi/DashboardSalesAiInline.vue";
import { USER_ADMIN_ID_SUPPLIER_ACCOUNT } from "@/constants/sessionUser";
import { matchesSalesAnalysisHomeTempBypass } from "@/constants/salesAnalysisDashboardApi.js";
import Chart from "@/components/chart.vue";
import Realgrid from "@/components/realgrid.vue";
import { rgGetInstance } from "@/components/realgridInstanceRegistry.js";
import { computed, nextTick, onActivated, onBeforeUnmount, onMounted, reactive, ref } from "vue";

/**
 * 과거(이전달) vs 현재 그리드 다시 그리기 (2026-11-26: 다른 화면에 갔다가 홈으로 오면 그리드가 빈 회색 칸으로 보임)
 *  - 그리드 칸 크기가 0 이었다가 다시 보이면(숨김·탭 이동·AI 창 안 스크롤) 그 그리드만 resetSize
 *  - 홈으로 돌아올 때(keep-alive onActivated)도 한 번 더
 *  공통 그리드(realgrid.vue)는 고치지 않고 이 화면 그리드만 맞춘다
 */
const prevGridBox = ref(null);
const prevGridName = ref("");
let prevGridObserver = null;
const onPrevGridName = (name) => {
  prevGridName.value = name;
};
const redrawPrevGrid = () => {
  nextTick(() => {
    requestAnimationFrame(() => {
      try {
        const el = prevGridBox.value;
        if (!el || !el.isConnected) return;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        rgGetInstance(prevGridName.value)?.gridView?.resetSize?.();
      } catch (_) {
        /* ignore */
      }
    });
  });
};
onMounted(() => {
  if (typeof ResizeObserver !== "undefined" && prevGridBox.value) {
    prevGridObserver = new ResizeObserver(() => redrawPrevGrid());
    prevGridObserver.observe(prevGridBox.value);
  }
});
onActivated(redrawPrevGrid);
onBeforeUnmount(() => {
  prevGridObserver?.disconnect();
  prevGridObserver = null;
});

/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";
import { fixNoticeHtml, hideLocalImages } from "@/utils/noticeAssetUrl";

const store = useStore();

/** 전년 월누계 대비실적 그래프 크게 보기 팝업 (2026-12-14) */
const showChartZoom = ref(false);
const chartZoomEl = ref(null);
const chartZoomPos = reactive({ x: 0, y: 0 });
/** 열 때마다 화면 가운데·기본 크기로 (크기는 스타일의 기본값과 같은 계산) */
const openChartZoom = () => {
  const w = Math.min(window.innerWidth * 0.94, 1500);
  const h = Math.min(window.innerHeight * 0.88, 820);
  chartZoomPos.x = Math.max((window.innerWidth - w) / 2, 0);
  chartZoomPos.y = Math.max((window.innerHeight - h) / 2, 0);
  showChartZoom.value = true;
};
/** 제목 줄을 끌어 팝업을 옮긴다 (팝업공지 startPopupDrag 와 같은 방식) */
const startChartZoomDrag = (e) => {
  if (e.button !== 0 || e.target.closest("button")) return;
  const el = chartZoomEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const ox = e.clientX - rect.left;
  const oy = e.clientY - rect.top;
  const move = (ev) => {
    chartZoomPos.x = Math.min(Math.max(ev.clientX - ox, 80 - rect.width), window.innerWidth - 80);
    chartZoomPos.y = Math.min(Math.max(ev.clientY - oy, 0), window.innerHeight - 48);
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  e.preventDefault();
};

/** 홈 매출 분석 대시보드 노출은 `matchesSalesAnalysisHomeTempBypass` (`salesAnalysisDashboardApi.js`)만 따름 */
/** @param {Record<string, unknown>|unknown} u userData */
function isSalesAnalysisDashboardHome(u) {
  if (!u || typeof u !== "object" || Array.isArray(u)) return false;
  return matchesSalesAnalysisHomeTempBypass(u);
}

const isHomeSalesAnalysisDashboard = computed(() =>
  isSalesAnalysisDashboardHome(store.state.userData)
);

/** KPI·매출그리드·전년 월누계 차트 — 동일 미조회 조건 */
function shouldSkipMainDashBoardSalesChart(userdata) {
  if (!userdata) return true;
  if (Number(userdata.lngSupplierID) > 0) return true;
  if (userdata.lngStoreGroup == "3033" && userdata.lngPositionType == 0) return true;
  if (userdata.lngStoreGroup == "7650" && userdata.lngPositionType == 0) return true;
  if (userdata.lngStoreGroup == "7639" && userdata.lngPositionType == 0) return true;
  if (userdata.lngStoreGroup == "7838" && userdata.lngPositionType == 0) return true;
  if (userdata.lngStoreGroup == "7208" && userdata.lngPositionType == 0) return true;
  if (userdata.lngUserAdminID == userdata.lngStoreGroup) return true;
  return false;
}

const salesAnalysisDashboardRef = ref(null);

function onSalesAnalysisDashboardRefresh() {
  /* SalesAnalysisDashboard 가 새로고침 시 API까지 처리한 뒤 emit 함 — 부모에서 추가 연동 시 여기 작성 */
}

/**
 * 	화면 Load시 실행 스크립트
 */

const rowData = ref([]);
const rowData2 = ref([]);
const rowData3 = ref([]);
const rowData4 = ref([]);

const datas = ref([]);
const labels = ref([]);
const label = ref([]);
const showNoticeDetail = ref(false);
const noticeDetailSubject = ref("");
const noticeDetailWriter = ref("");
const noticeDetailDate = ref("");
const noticeDetailBody = ref("");

// KPI 데이터
const kpiData = ref({
  sales: 0,
  salesRate: '0%',
  salesRateClass: 'up',
  customers: 0,
  customersRate: '0%',
  customersRateClass: 'up',
  customerAvg: 0,
  customerAvgRate: '0%',
  customerAvgRateClass: 'up',
  receipts: 0,
  receiptsRate: '0%',
  receiptsRateClass: 'up'
});
onMounted(async () => {
  console.log(store.state.userData);
  const userdata = store.state.userData;
  if (isSalesAnalysisDashboardHome(userdata)) {
    /* 신규 매출 분석 대시보드: `SalesAnalysisDashboard` 가 API 구간에서 로딩 처리 */
    return;
  }
  /* 구 대시보드 공통: 매장 그룹과 무관, 공급사(60)이면 MainDashBoard·2·3 미호출 */
  if (Number(userdata.lngUserAdminID) === USER_ADMIN_ID_SUPPLIER_ACCOUNT) {
    store.dispatch("convertLoading", false);
    return;
  }

  store.dispatch("convertLoading", true);
  try {
    let lngStoreCode = "";

    if (userdata.lngSubLease == "0") {
      lngStoreCode = 0;
    } else {
      lngStoreCode = userdata.lngPosition;
    }

    let res = "";
    if (
      userdata.lngSupplierID <= 1 &&
      userdata.lngUserAdminID !== userdata.lngStoreGroup &&
      !shouldSkipMainDashBoardSalesChart(userdata)
    ) {
      res = await MainDashBoard(
        userdata.lngStoreGroup,
        lngStoreCode,
        userdata.lngSubLease,
        userdata.lngSequence,
        userdata.lngLanguage
      );

      rowData.value = res.data.List;

      rowData2.value = res.data.List2;

      // 각 타이틀에 맞게 currentMonth와 strAchieveRate 데이터 추출
      if (rowData2.value && rowData2.value.length > 0) {
        // 매출 (인덱스 0)
        const salesItem = rowData2.value[0];
        const salesCurrentMonth = salesItem ? parseInt(parseFloat(salesItem.currentMonth || salesItem.currenMonth || 0)) : 0;
        const salesAchieveRate = salesItem?.strAchieveRate || '0%';

        // 고객수 (인덱스 1)
        const customersItem = rowData2.value[1];
        const customersCurrentMonth = customersItem ? parseInt(parseFloat(customersItem.currentMonth || customersItem.currenMonth || 0)) : 0;
        const customersAchieveRate = customersItem?.strAchieveRate || '0%';

        // 고객 AVG. (인덱스 2)
        const customerAvgItem = rowData2.value[2];
        const customerAvgCurrentMonth = customerAvgItem ? parseInt(parseFloat(customerAvgItem.currentMonth || customerAvgItem.currenMonth || 0)) : 0;
        const customerAvgAchieveRate = customerAvgItem?.strAchieveRate || '0%';

        // 영수증수 (인덱스 3)
        const receiptsItem = rowData2.value[3];
        const receiptsCurrentMonth = receiptsItem ? parseInt(parseFloat(receiptsItem.currentMonth || receiptsItem.currenMonth || 0)) : 0;
        const receiptsAchieveRate = receiptsItem?.strAchieveRate || '0%';

        // KPI 데이터 업데이트
        kpiData.value.sales = salesCurrentMonth;
        kpiData.value.salesRate = salesAchieveRate;
        kpiData.value.salesRateClass = salesAchieveRate && salesAchieveRate.startsWith('-') ? 'down' : 'up';

        kpiData.value.customers = customersCurrentMonth;
        kpiData.value.customersRate = customersAchieveRate;
        kpiData.value.customersRateClass = customersAchieveRate && customersAchieveRate.startsWith('-') ? 'down' : 'up';

        kpiData.value.customerAvg = customerAvgCurrentMonth;
        kpiData.value.customerAvgRate = customerAvgAchieveRate;
        kpiData.value.customerAvgRateClass = customerAvgAchieveRate && customerAvgAchieveRate.startsWith('-') ? 'down' : 'up';

        kpiData.value.receipts = receiptsCurrentMonth;
        kpiData.value.receiptsRate = receiptsAchieveRate;
        kpiData.value.receiptsRateClass = receiptsAchieveRate && receiptsAchieveRate.startsWith('-') ? 'down' : 'up';
      }
    }

    if (
      (userdata.lngSupplierID <= 0 || userdata.lngStoreGroup == "1260") &&
      userdata.lngUserAdminID != userdata.lngStoreGroup
    ) {
      const res2 = await MainDashBoard2(
        userdata.lngStoreGroup,
        userdata.lngPosition,
        userdata.lngSequence
      );
      // ////console.log(res2);
      rowData3.value = res2.data.List;
      markHomeNoticeUnread();
      rowData4.value = res2.data.List2;
    }

    if (!shouldSkipMainDashBoardSalesChart(userdata)) {
      res = await MainDashBoard3(userdata.lngStoreGroup, lngStoreCode);
      datas.value = [
        res.data.List.map((item) => parseInt(item.lastTotAmt)),
        res.data.List.map((item) => parseInt(item.nowTotAmt)),
      ];

      ////console.log(datas.value);
      labels.value = res.data.List.map((item) => item.dtmDay);
      ////console.log(res);
      const today = new Date();
      label.value = [
        today.getFullYear() - 1 + "-" + (today.getMonth() + 1),
        today.getFullYear() + "-" + (today.getMonth() + 1),
      ];
    }
  } catch (e) {
    console.error("[homePage2] dashboard load", e);
  } finally {
    store.dispatch("convertLoading", false);
  }
});

/* 공지사항 표의 안 읽은 공지 N 뱃지 (2026-12-11)
 * 표 조회(MainDashBoard2)가 돌려주는 공지 번호(lngSeqID)로 안 읽은 공지를 찾는다.
 * 공지 번호가 없으면(예전 API) 뱃지를 붙이지 않는다 — 제목으로 짐작해 다른 줄에 붙이지 않기 위해
 * 안 읽은 공지는 strNewYn = "1" → 그리드가 제목 뒤에 N 뱃지를 그린다 (realgrid newBadgeColId·newBadgeField) */
const markHomeNoticeUnread = async () => {
  try {
    const u = store.state.userData || {};
    const rows = Array.isArray(rowData3.value) ? rowData3.value : [];
    if (!rows.length || !u.lngStoreGroup || !u.lngSequence) return;
    const res = await getNoticeUnreadCount(
      String(u.lngStoreGroup),
      String(u.lngPosition ?? ""),
      String(u.lngUserAdminID ?? ""),
      String(u.lngSequence)
    );
    if (res?.data?.RESULT_CD !== "00") return;
    const unread = new Set(
      String(res.data.List?.[0]?.strUnreadSeqs ?? "").split(",").map((x) => x.trim()).filter(Boolean)
    );
    if (!unread.size) return;
    rowData3.value = rows.map((row) => {
      const seq = String(row?.lngSeqID ?? "").trim();
      if (!seq) return row;
      return { ...row, strNewYn: unread.has(seq) ? "1" : "0" };
    });
  } catch (e) {
    /* 표시만 못 하는 것이므로 무시 */
  }
};
/** 표에서 공지를 읽은 뒤: 계정 읽음 기록 → 상단 공지 버튼 숫자 다시 세기, 그 줄의 N 뱃지 지우기 */
const markHomeNoticeRead = (seqNo) => {
  const u = store.state.userData || {};
  setNoticeUserRead(String(u.lngStoreGroup), String(u.lngPosition ?? ""), String(seqNo), String(u.lngSequence ?? ""))
    .then(() => window.dispatchEvent(new Event("pnc-notice-read")))
    .catch(() => {});
  rowData3.value = (rowData3.value || []).map((row) =>
    String(row?.lngSeqID ?? "") === String(seqNo) && row.strNewYn === "1" ? { ...row, strNewYn: "0" } : row
  );
};

const getNoticeSeq = (row) => {
  if (!row || typeof row !== "object") return "";

  if (Array.isArray(row)) {
    const seqFromArray = [...row]
      .reverse()
      .find((item) => item !== null && item !== undefined && /^\d+$/.test(String(item)));
    return seqFromArray ? String(seqFromArray) : "";
  }

  const key = Object.keys(row).find((k) => k.toLowerCase().includes("seq"));
  if (key && row[key] !== undefined && row[key] !== null && row[key] !== "") {
    return String(row[key]);
  }

  return (
    row.lngSeqID ??
    row.lngSeqId ??
    row.lngSEQID ??
    row.seqID ??
    row.seqId ??
    row.noticeSeq ??
    row.noticeSEQ ??
    row.lngNoticeSeq ??
    row.SEQID ??
    row.SEQNO ??
    row.lngSeqNo ??
    ""
  );
};

const resolveNoticeRow = (payload) => {
  if (typeof payload === "number") {
    return rowData3.value[payload] ?? null;
  }

  if (payload && typeof payload === "object" && "dataRow" in payload) {
    const idx = Number(payload.dataRow);
    if (!Number.isNaN(idx) && idx >= 0) {
      return rowData3.value[idx] ?? payload;
    }
  }

  return payload;
};

const getRowValue = (row, keys) => {
  if (!row || typeof row !== "object") return "";
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null && row[key] !== "") {
      return String(row[key]).trim();
    }
  }
  return "";
};

const normalizeDateText = (value) => {
  if (!value) return "";
  return String(value).replace(/[.\s]/g, "").slice(0, 10);
};

const findNoticeSeqByList = async (row) => {
  const userData = store.state.userData;
  const subject = getRowValue(row, ["strSubject", "SUBJECT", "subject"]);
  const writer = getRowValue(row, ["strWriter", "WRITER", "writer"]);
  const writeDate = normalizeDateText(
    getRowValue(row, ["dtmWriteDate", "WRITE_DATE", "writeDate", "strDate"])
  );

  const res = await getNoticeList2(
    userData.lngStoreGroup,
    userData.lngPosition,
    userData.lngUserAdminID,
    1,
    "00",
    "",
    userData.lngLanguage
  );

  const list = Array.isArray(res?.data?.List) ? res.data.List : [];
  const matched = list.find((item) => {
    const itemSubject = String(item?.strSubject ?? "").trim();
    const itemWriter = String(item?.strWriter ?? "").trim();
    const itemDate = normalizeDateText(item?.dtmWriteDate ?? "");

    if (!itemSubject || !subject) return false;
    if (itemSubject !== subject) return false;
    if (writer && itemWriter && writer !== itemWriter) return false;
    if (writeDate && itemDate && writeDate !== itemDate) return false;
    return true;
  });

  return matched?.lngSeqID ? String(matched.lngSeqID) : "";
};

const openNoticeDetail = async (payload) => {
  const row = resolveNoticeRow(payload);
  let seqNo = getNoticeSeq(row);
  if (!seqNo) {
    seqNo = await findNoticeSeqByList(row);
  }
  if (!seqNo) {
    moveNoticePage();
    return;
  }

  try {
    store.dispatch("convertLoading", true);
    const userData = store.state.userData;
    const res = await getNoticeDocDetail(
      userData.lngStoreGroup,
      userData.lngPosition,
      userData.lngUserAdminID,
      seqNo
    );

    const detail = res?.data?.List?.[0];
    if (!detail) {
      return;
    }

    noticeDetailSubject.value = detail.strSubject ?? "";
    noticeDetailWriter.value = detail.strWriter ?? "";
    noticeDetailDate.value = detail.dtmWriteDate ?? "";
    noticeDetailBody.value = detail.strBody ?? "";
    showNoticeDetail.value = true;
    markHomeNoticeRead(seqNo);
  } catch (error) {
    console.error("[homePage2] notice detail load", error);
  } finally {
    store.dispatch("convertLoading", false);
  }
};

const closeNoticeDetail = () => {
  showNoticeDetail.value = false;
};

/* ------------------------------------------------------------------
 * 2026-12-10 로그인 후 팝업공지
 * - 로그인(브라우저 탭 세션)당 한 번만 조회해서 띄움
 * - [오늘 하루 보지 않기]: 이 계정·이 공지는 오늘 다시 띄우지 않음 (localStorage)
 * - [자세히 보기]: 공지사항 화면을 열고 그 글 상세로 (sessionStorage 로 번호 전달)
 * ------------------------------------------------------------------ */
const popupNotices = ref([]);
/* 팝업공지는 한 건씩 따로 띄운다. 닫으면 다음 공지가 뜬다 (여러 건을 한 번에 닫고 지나치지 않게) */
const popupNoticeOpen = ref(false);
const popupHtml = (n) => hideLocalImages(fixNoticeHtml(n?.strBody));
const popupTodayKey = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const popupHideKey = (seq) =>
  `pnc.notice.popupHide.${store.state.userData?.lngSequence ?? ""}.${seq}`;

const loadPopupNotice = async () => {
  const u = store.state.userData;
  if (!u?.lngStoreGroup || !u?.lngPosition || u?.lngUserAdminID == null) return;
  // 홈 화면이 다시 만들어져도(탭 이동 등) 팝업은 한 번만 불러온다. 새로 고침하면 아직 안 닫은 공지가 다시 뜬다
  const loadedFor = String(u.lngSequence ?? "");
  if (window.__pncNoticePopupLoadedFor === loadedFor) return;
  window.__pncNoticePopupLoadedFor = loadedFor;
  const seenList = readPopupSeen(); // 이번 접속에서 이미 닫은 공지는 다시 띄우지 않는다
  try {
    const res = await getPopupNotice(u.lngStoreGroup, u.lngPosition, u.lngUserAdminID);
    const today = popupTodayKey();
    const seen = new Set();
    popupNotices.value = (res?.data?.List || []).filter((n) => {
      const key = String(n.lngSeqID);
      if (seen.has(key)) return false;
      seen.add(key);
      if (seenList.includes(key)) return false;
      try {
        return localStorage.getItem(popupHideKey(key)) !== today;
      } catch {
        return true;
      }
    });
    layoutPopups();
    popupNoticeOpen.value = popupNotices.value.length > 0;
  } catch (error) {
    console.error("[homePage2] popup notice load", error);
  }
};

/* 팝업공지 창: 공지마다 따로 뜬다.
 * - 처음 배치: 3건까지는 가로로 나란히(창 폭을 화면에 맞춰 줄임), 그보다 많거나 화면이 좁으면 계단식으로 겹쳐 놓음
 * - 이동: 색 있는 머리띠를 끈다. 크기: 창 오른쪽 아래 모서리를 끈다 (CSS resize). 누른 창이 맨 앞으로 온다 */
const popupWin = reactive({}); // 공지 번호 → { x, y, w, z, moved }
const popupEls = {};
let popupZ = 10;
const setPopupEl = (seq, el) => {
  if (el) popupEls[seq] = el;
  else delete popupEls[seq];
};
const layoutPopups = () => {
  const list = popupNotices.value;
  const n = list.length;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const GAP = 24;
  const rowW = Math.min(704, Math.floor((W - GAP * (n + 1)) / n));
  // 2026-12-15 요청: 팝업공지 크기 통일 — 본문 길이와 상관없이 모든 창을 같은 높이로 (본문이 길면 창 안에서 스크롤)
  const POP_H = 640;
  const fitH = (top) => Math.max(224, Math.min(POP_H, H - top - 24));
  Object.keys(popupWin).forEach((k) => delete popupWin[k]);
  if (n <= 3 && rowW >= 420) {
    const left0 = Math.round((W - (n * rowW + (n - 1) * GAP)) / 2);
    const top = Math.max(24, Math.round(H * 0.1));
    const h = fitH(top);
    list.forEach((it, i) => {
      popupWin[it.lngSeqID] = { x: left0 + i * (rowW + GAP), y: top, w: rowW, h, z: ++popupZ, moved: false };
    });
    return;
  }
  const w = Math.min(704, W - 32);
  const STEP = 44; // 뒤 창의 머리띠(제목)가 보일 만큼 어긋나게
  const x0 = Math.max(16, Math.round((W - w) / 2 - (STEP * (n - 1)) / 2));
  const y0 = Math.max(16, Math.round(H * 0.06));
  const h = fitH(y0 + STEP * (n - 1)); // 맨 뒤(가장 아래) 창까지 화면 안에 들어오는 높이로 모두 같게
  popupZ += n;
  list.forEach((it, i) => {
    // 첫 공지가 맨 앞
    popupWin[it.lngSeqID] = { x: x0 + i * STEP, y: y0 + i * STEP, w, h, z: popupZ - i, moved: false };
  });
};
const popupWinStyle = (seq) => {
  const p = popupWin[seq];
  if (!p) return {};
  return {
    left: p.x + "px",
    top: p.y + "px",
    width: p.w + "px",
    height: p.h + "px",
    zIndex: p.z,
  };
};
const raisePopup = (seq) => {
  const p = popupWin[seq];
  if (p && p.z !== popupZ) p.z = ++popupZ;
};
const startPopupDrag = (e, seq) => {
  if (e.button !== 0 || e.target.closest("button")) return;
  const el = popupEls[seq];
  const p = popupWin[seq];
  if (!el || !p) return;
  const rect = el.getBoundingClientRect();
  const ox = e.clientX - rect.left;
  const oy = e.clientY - rect.top;
  // 모서리로 바꾼 크기를 그대로 두고 옮긴다 (옮길 때 처음 크기로 돌아가지 않게)
  p.w = Math.round(rect.width);
  p.h = Math.round(rect.height);
  p.moved = true;
  const move = (ev) => {
    p.x = Math.min(Math.max(ev.clientX - ox, 80 - rect.width), window.innerWidth - 80);
    p.y = Math.min(Math.max(ev.clientY - oy, 0), window.innerHeight - 48);
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  e.preventDefault();
};

const popupSeenKey = () => `pnc.notice.popupSeen.${store.state.userData?.lngSequence ?? ""}`;
const readPopupSeen = () => {
  try {
    const v = JSON.parse(sessionStorage.getItem(popupSeenKey()) || "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return [];
  }
};
/** 그 공지 창을 닫는다: 이번 접속에서 본 것으로 기록하고 목록에서 뺀다. 다른 공지 창은 그대로 둔다 */
const finishPopup = (n) => {
  const seq = n?.lngSeqID;
  if (seq == null) return;
  try {
    sessionStorage.setItem(popupSeenKey(), JSON.stringify([...new Set([...readPopupSeen(), String(seq)])]));
  } catch {
    /* ignore */
  }
  popupNotices.value = popupNotices.value.filter((it) => String(it.lngSeqID) !== String(seq));
  delete popupWin[seq];
  if (!popupNotices.value.length) popupNoticeOpen.value = false;
};
const closePopupNotice = (n) => finishPopup(n);
/** 오늘 하루 보지 않기: 그 공지 한 건에만 적용 */
const hidePopupToday = (n) => {
  try {
    if (n?.lngSeqID != null) localStorage.setItem(popupHideKey(n.lngSeqID), popupTodayKey());
  } catch {
    /* ignore */
  }
  finishPopup(n);
};
const openPopupNoticeDetail = (n) => {
  const seq = n?.lngSeqID;
  if (!seq) return;
  try {
    sessionStorage.setItem("pnc.notice.openSeq", String(seq));
  } catch {
    /* ignore */
  }
  // 이 공지 창만 닫는다. 남은 팝업공지 창은 그대로 떠 있다
  finishPopup(n);
  moveNoticePage();
  // 공지 화면이 이미 열려 있는 경우에도 그 공지 상세를 열도록 알린다 (NOT01_001INS 가 받음)
  window.dispatchEvent(new Event("pnc-notice-open"));
};

onMounted(() => {
  loadPopupNotice();
});
// 자세히 보기로 공지 화면에 다녀온 뒤 홈으로 돌아오면, 아직 안 본 팝업공지를 이어서 띄운다
onActivated(() => {
  if (popupNotices.value.length && !popupNoticeOpen.value) popupNoticeOpen.value = true;
});

const moveNoticePage = (e) => {
  store.state.moveOtherTab = {
    strUrl: "MINOTICE::NOT01_001INS.xml",
    lngProgramID: 800101,
    strTitle: "공지사항 목록",
    reuseExisting: true, // 이미 열려 있으면 안내 창 없이 그 탭으로
  };
};

// 숫자 포맷팅 (천단위 콤마)
const formatNumber = (num) => {
  if (!num && num !== 0) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
</script>

<style scoped>
/* 2026-11-25 기본 대시보드 배치 — 왼쪽 열 전체: AI 매출 도우미(첫 화면 KPI·과거vs현재) / 오른쪽: 전년 월누계 그래프(위)·공지사항(아래)
   main.css 공통 대시보드 규칙(.dashboard-*)은 건드리지 않고 이 화면 안에서만 배치한다 */
.hp-dash {
  display: grid;
  /* 2026-12-09: 좌우 같은 폭(오른쪽이 좁다는 요청으로 1.25:1 에서 되돌림), 오른쪽은 그래프(줄임)·과거 vs 현재·공지사항 */
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  /* 그래프를 크게, 과거 vs 현재·공지사항은 빈 자리를 줄임 (2026-12-09 요청) */
  grid-template-rows: minmax(0, 1.5fr) auto minmax(0, 0.8fr);
  gap: 16px 30px;
  height: 100%;
  min-height: 640px;
}
.hp-dash-ai {
  grid-column: 1;
  grid-row: 1 / 4;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.hp-dash .hp-dash-chart {
  grid-column: 2;
  grid-row: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
/* 2026-12-15 요청: 그래프가 가끔 카드 밖(과거 vs 현재·공지사항 위)으로 넘치던 문제
   - 원인: 흰 그래프 상자(.chart-box)가 내용 높이만큼 커질 수 있어서, 그래프(Chart.js)가 커진 크기로 다시 그려지며 카드 밖으로 나감
   - 처리: 흰 상자는 카드에 남은 높이까지만 쓰고(넘치면 잘라냄), 그래프는 그 상자 안을 꽉 채우게 고정 */
.hp-dash .hp-dash-chart .chart-box {
  flex: 1 1 0;
  min-height: 0;
  position: relative;
  overflow: hidden;
}
.hp-dash .hp-dash-chart .chart-box :deep(.chart-container) {
  position: absolute;
  inset: 0;
}
.hp-dash .hp-dash-prev {
  grid-column: 2;
  grid-row: 2;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.hp-dash .hp-dash-notice {
  grid-column: 2;
  grid-row: 3;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
/* 5행(매출·고객수·고객AVG·영수증수·영수증AVG)만 보이면 되므로 빈 아래 여백을 줄인다 (2026-11-26 요청) */
.hp-prev-grid {
  flex: none;
  height: 150px;
}
/* 과거 vs 현재·공지사항 상자의 위아래 여백을 줄인다 (main.css 공통 .board-box 는 그대로) */
.hp-dash .hp-dash-prev,
.hp-dash .hp-dash-notice {
  padding-top: 12px;
  padding-bottom: 12px;
}
.hp-dash .hp-dash-prev :deep(.title-section-wrap),
.hp-dash .hp-dash-notice :deep(.title-section-wrap) {
  margin-bottom: 8px;
}
/* KPI 4칸: 한 줄에 4칸, 칸마다 위에 이름·증감률, 아래에 값 (2026-12-09 요청: 줄여서 AI 대화 자리를 넓힘)
   main.css 공통 .kpi-* 는 그대로 두고 이 화면 안에서만 바꾼다 */
.hp-dash-ai .kpi-area {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.hp-dash-ai .kpi-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  column-gap: 6px;
  padding: 7px 12px 6px;
  border: 1px solid #dbeafe;
}
.hp-dash-ai .kpi-num {
  display: contents;
}
.hp-dash-ai .kpi-title {
  grid-column: 1;
  grid-row: 1;
  font-size: 0.75rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.hp-dash-ai .kpi-rate {
  grid-column: 2;
  grid-row: 1;
  margin-top: 0;
  font-size: 0.75rem;
}
.hp-dash-ai .kpi-value {
  grid-column: 1 / 3;
  grid-row: 2;
  font-size: 1.125rem;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* AI 를 쓸 수 없는 계정: 왼쪽 열에 KPI 만 남으므로 KPI 를 맨 위 한 줄로 두고, 아래 왼쪽에 과거 vs 현재·공지사항, 오른쪽에 그래프 */
.hp-dash:has(.dai-fallback) {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: auto auto minmax(0, 1fr);
}
.hp-dash:has(.dai-fallback) .hp-dash-ai {
  grid-column: 1 / 3;
  grid-row: 1;
}
.hp-dash:has(.dai-fallback) .hp-dash-chart {
  grid-column: 2;
  grid-row: 2 / 4;
}
.hp-dash:has(.dai-fallback) .hp-dash-prev {
  grid-column: 1;
  grid-row: 2;
}
.hp-dash:has(.dai-fallback) .hp-dash-notice {
  grid-column: 1;
  grid-row: 3;
}
@media (max-width: 1440px) {
  .hp-dash {
    height: auto;
    grid-template-rows: 320px auto 220px;
    gap: 16px 20px;
  }
  .hp-dash:has(.dai-fallback) {
    grid-template-rows: auto auto 320px;
  }
}
@media (max-width: 1100px) {
  .hp-dash,
  .hp-dash:has(.dai-fallback) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    grid-auto-rows: auto;
  }
  .hp-dash .hp-dash-ai,
  .hp-dash .hp-dash-chart,
  .hp-dash .hp-dash-prev,
  .hp-dash .hp-dash-notice {
    grid-column: 1;
    grid-row: auto;
  }
  .hp-dash-ai {
    height: 720px;
  }
  .hp-dash:has(.dai-fallback) .hp-dash-ai {
    height: auto;
  }
  .hp-dash .hp-dash-chart {
    height: 300px;
  }
  .hp-dash .hp-dash-notice {
    height: 320px;
  }
  .hp-dash-ai .kpi-area {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* layout.css [data-fixed]{flex:none} 보다 우선 — 매출 분석 전용 확정 높이 */
.sa-dash-fill {
  flex: 1 1 0 !important;
  min-height: 0 !important;
  display: flex !important;
  flex-direction: column !important;
}

/* 스크롤포트는 여기만 — sa-root 와 분리 (같은 노드 병합 시 높이 0 접힘 방지) */
.sa-dash-host {
  flex: 1 1 0;
  min-height: 0;
  min-width: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
}

.hp-notice-modal {
  width: min(90vw, 1080px);
  max-height: 88vh;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18);
  padding: 1rem;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  gap: 0.75rem;
}

/* 2026-12-14 전년 월누계 대비실적 그래프 크게 보기 팝업 */
.hp-chart-zoom {
  position: fixed;
  width: min(94vw, 1500px);
  height: min(88vh, 820px);
  min-width: 22rem;
  min-height: 16rem;
  max-width: 100vw;
  max-height: 100vh;
  resize: both;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 0.75rem;
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.18);
  padding: 1rem;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 0.75rem;
}

.hp-chart-zoom-head {
  cursor: move;
  user-select: none;
}

.hp-chart-zoom-body {
  position: relative;
  min-width: 0;
  min-height: 0;
}

.hp-notice-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.hp-notice-meta {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr) 7rem minmax(0, 1fr);
  border-top: 1px solid #d1d5db;
  border-left: 1px solid #d1d5db;
}

.hp-notice-meta-label,
.hp-notice-meta-value {
  border-right: 1px solid #d1d5db;
  border-bottom: 1px solid #d1d5db;
  padding: 0.5rem 0.75rem;
  display: flex;
  align-items: center;
}

.hp-notice-meta-label {
  justify-content: center;
  background: #f3f4f6;
  font-weight: 600;
}

.hp-notice-meta-value--subject {
  grid-column: span 3;
}

.hp-notice-body {
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  padding: 0.75rem;
  overflow: auto;
  min-height: 24rem;
}

/* 2026-12-10 로그인 후 팝업공지 (body 로 Teleport) */
.hp-pop-overlay {
  position: fixed;
  inset: 0;
  z-index: 10060;
  background: rgba(15, 23, 42, 0.45);
}
.hp-pop {
  position: fixed;
  display: flex;
  flex-direction: column;
  max-width: calc(100vw - 1rem);
  min-width: 20rem;
  min-height: 14rem;
  background: #fff;
  border: 2px solid var(--theme-from, #318cec);
  border-radius: 0.75rem;
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.4);
  overflow: hidden;
  resize: both;
  color: #0f172a;
  animation: hp-pop-in 0.22s ease-out;
}
@keyframes hp-pop-in {
  from {
    opacity: 0;
    transform: translateY(14px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.hp-pop-head {
  flex: none; /* 창 크기를 바꿔도 머리띠 높이는 그대로 */
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.85rem 0.75rem 0.85rem 1.1rem;
  background: var(--theme-from, #318cec);
  color: #fff;
}
.hp-pop-tag {
  margin-bottom: 0.1rem;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  opacity: 0.85;
}
.hp-pop-x {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.4rem;
  color: #fff;
}
.hp-pop-x:hover {
  background: rgba(255, 255, 255, 0.2);
}
.hp-pop-x svg {
  width: 1.1rem;
  height: 1.1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
/* 머리띠를 끌어서 창을 옮긴다 */
.hp-pop-head {
  cursor: move;
  user-select: none;
  touch-action: none;
}
.hp-pop-titlebox {
  flex: 1 1 auto;
  min-width: 0;
}
.hp-pop-bell {
  flex: none;
  width: 1.35rem;
  height: 1.35rem;
  margin-top: 0.1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.hp-pop-title {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.4;
  word-break: keep-all;
}
.hp-pop-meta {
  margin-top: 0.15rem;
  font-size: 0.85rem;
  opacity: 0.85;
}
.hp-pop-body {
  flex: 1 1 auto;
  min-height: 10rem;
  padding: 1rem 1.25rem;
  overflow: auto;
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.hp-pop-body :deep(img) {
  max-width: 100%;
  height: auto;
}
.hp-pop-foot {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.75rem 1rem;
  border-top: 1px solid #e2e8f0;
}
.hp-pop-foot-right {
  display: flex;
  gap: 0.4rem;
}
.hp-pop-link {
  font-size: 0.85rem;
  color: #64748b;
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
