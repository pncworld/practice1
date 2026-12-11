<!-- /*--############################################################################
                  # Date :2025-05-14                                            
                 # Author : 권맑음                     
################################################################################*/ -->
<template>
  <div class="flex-col po-layout" @click="closeOtherTab">
    <Loading style="z-index: 100" />

    <div class="w100 po-gradient"></div>

    <!-- ===============================
        Header
    =============================== -->
    <div v-if="showMenu" class="po-header flex-between">
      <div class="w-left h-left">
        <div
          class="h-logo h-logo-nav-home hidden md:block"
          role="button"
          tabindex="0"
          title="대시보드로 이동"
          @click="goToDashboard"
          @keydown.enter.prevent="goToDashboard"
          @keydown.space.prevent="goToDashboard"
        >
          <!-- <img src="@/assets/images/logo.jpg" class="w100"> -->
          <img
            :key="strLogoUrl"
            :src="strLogoUrl"
            @error="handleError2"
            class="w100"
            alt=""
          />
        </div>
      </div>

      <div class="pd20 pt0 pb0 flex-between w-right h-right">
        <!-- GNB -->
        <nav class="flex items-center h-gnb">
          <a
            v-for="item in mainCategoryList"
            :key="item.lngCode"
            @click="selectCategory(item.lngCode)"
            :class="{ active: selectCategoryId === item.lngCode }"
          >
            {{ item.strTitle }}
          </a>
        </nav>

        <!-- Header Buttons -->
        <div class="h-controller">
          <button type="button" class="btn-action close" @click="deleteAllTabs">
            <i class="ico ico-close"></i>
          </button>
          <button type="button" class="btn-action refresh" @click="reLoadToolbar">
            <i class="ico ico-refresh"></i>
          </button>
          <button type="button" class="btn-action menu" @click.stop="showMenus">
            <i class="ico ico-menu"></i>
          </button>
        </div>

        <button class="bd-white-40 br5 f15 fw700 fc-white trs btn-logout" @click="logout">
          <!-- <img src="/src/assets/images/logout.svg"> -->
          <img src="@/assets/images/logout.svg">
          <span>로그아웃</span>
        </button>
      </div>
    </div>

    <!-- ===============================
        GNB Dropdown
    =============================== -->
    <div class="gnb-dropdown" v-show="showmenus">
      <a
        v-for="item in mainCategoryList"
        :key="item.lngCode"
        @click="selectCategory(item.lngCode)"
        :class="{ active: selectCategoryId === item.lngCode }"
      >
        {{ item.strTitle }}
      </a>
    </div>

    <!-- ===============================
        Content
    =============================== -->
    <div class="po-content">
      <!-- ===============================
          Left Menu
      =============================== -->
      <aside
        v-show="isMenu && showMenu"
        class="w-left sidemenu"
      >
        <BasicMenu
          v-if="showMenu"
          class="w100 h100"
          @emittab="emittab"
          @activeTab="activeTab"
          :selectCategoryId="selectCategoryId"
          :tabs="tabs"
          :triggerNow="triggerNow"
        />
      </aside>

      <!-- ===============================
          Right Content
      =============================== -->
      <div class="pd20 pl0 pt0 w-right">
        <!-- Tabs -->
        <div class="flex-between po-tabs">
          <div
            class="flex po-tabs-inner"
            :class="{ 'fade-left': tabsCanLeft, 'fade-right': tabsCanRight }"
            ref="scrollContainer"
            @wheel="onTabsWheel"
            @scroll.passive="updateTabsOverflow"
            @mouseenter="onTabsMouseEnter">
            <div
              v-for="tab in tabs"
              :key="tab.lngProgramID"
              class="po-tab-item"
              :class="{ active: currentActiveTab.lngProgramID === tab.lngProgramID, 'has-tint': !!tabTints[tab.lngProgramID] }"
              :style="tabTints[tab.lngProgramID]"
              @click="setActiveTab(tab)"
            >
              <span class="title">{{ tab.strTitle }}</span>
              <!-- 같은 화면 하나 더 열기: 선택된 탭에만 보인다 (2026-12-11, 메뉴 중복 안내 창 대신) -->
              <button
                v-if="currentActiveTab.lngProgramID === tab.lngProgramID"
                class="po-tab-add"
                type="button"
                aria-label="같은 화면 하나 더 열기"
                @click.stop="openSameTab(tab)"
                @mouseenter="showTabAddTip"
                @mouseleave="tabAddTip = null"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /><path d="M14.5 11.5v6M11.5 14.5h6" /></svg>
              </button>
              <button class="btn-close" @click.stop="removeTab(tab)"></button>
            </div>
          </div>

          <!-- 동일 탭 열기 버튼 설명: 오른쪽 아이콘들의 설명과 같은 모양. 탭 줄이 넘치는 부분을 잘라내므로 화면 기준 위치로 띄운다 -->
          <div v-if="tabAddTip" class="po-tab-add-tip" :style="tabAddTip">같은 화면 하나 더 열기</div>
          <div v-if="tabsHintShow" class="po-tabs-hint" role="status" @click="tabsHintShow = false">
            탭이 많으면 탭 줄에서 마우스 휠을 굴리거나 &lt; &gt; 버튼으로 넘길 수 있습니다
          </div>

          <div class="tab-actions">
            <!-- AI 매출 도우미: 대시보드가 아닌 화면에서 언제든 연다. 탭 줄 맨 앞 (2026-11-25) -->
            <button
              v-if="salesAiRef && salesAiRef.enabled && !isDashboardRoute"
              class="btn-action tab-sales-ai"
              type="button"
              aria-label="PnC# AI 도우미"
              @click="salesAiRef.togglePanel()"
            >
              <!-- 아이콘: 도우미 창과 같은 로봇 (2026-11-27 요청, 글자 AI 아이콘이 뭉개져 보여 바꿈) -->
              <SalesAiRobot :size="26" />
            </button>
            <!-- 공지사항 바로 가기 (2026-12-11). 이미 열려 있으면 그 탭으로 이동 -->
            <button class="btn-action tab-notice" type="button" aria-label="공지사항" @click="openNoticeTab">
              <svg viewBox="0 0 24 24" class="tab-notice-ico" aria-hidden="true">
                <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 14 6 9z" />
                <path d="M10 19a2 2 0 0 0 4 0" />
              </svg>
              <span v-if="noticeUnread > 0" class="tab-notice-badge">{{ noticeUnread > 99 ? "99+" : noticeUnread }}</span>
            </button>
            <button class="btn-action prev" :class="{ 'is-off': !tabsCanLeft }" type="button" aria-label="이전 탭" @click="moveleft">
              <i class="ico ico-prev"></i>
            </button>
            <button class="btn-action next" :class="{ 'is-off': !tabsCanRight }" type="button" aria-label="다음 탭" @click="moveright">
              <i class="ico ico-next"></i>
            </button>
            <button class="btn-action close" type="button" aria-label="탭 모두 닫기" @click="deleteAllTabs">
              <i class="ico ico-close"></i>
            </button>
            <button class="btn-action refresh" type="button" aria-label="현재 화면 새로고침" @click="reLoadToolbar">
              <i class="ico ico-refresh"></i>
            </button>
            <div class="btn-menu-group">
              <button class="btn-action menu" type="button" aria-label="열린 탭 목록" @click.stop="showMenus">
                <i class="ico ico-menu"></i>
              </button>
              <div class="tab-menu-popup" :class="{ open: showmenus }">
                <ul class="tab-menu-list">
                  <li
                    v-for="tab in tabs"
                    :key="tab.lngProgramID"
                    @click="setActiveTab(tab); showmenus = false;"
                  >
                    {{ tab.strTitle }}
                  </li>
                </ul>
              </div>
            </div>
            <button class="btn-action expand" type="button" aria-label="화면 크게 보기" @click="hideMenu">
              <i class="ico ico-expand"></i>
            </button>
            <!-- 로그아웃: PC(1025px 이상)에서는 상단 메뉴 줄 대신 여기 (상단 메뉴를 넓게 쓰기 위해, 2026-11-20) -->
            <button class="btn-action tab-logout" type="button" aria-label="로그아웃" @click="logout">
              <img src="@/assets/images/logout.svg" alt="" class="tab-logout-ico" />
            </button>
          </div>
        </div>

        <!-- Router View — flex-1 로 h-full 페이지·그리드 높이 확보 (확대 full-mode 포함) -->
        <div class="po-router-view min-h-0 min-w-0 flex-1 overflow-hidden">
          <router-view v-slot="{ Component, route }" class="h-full min-h-0">
            <keep-alive>
              <component
                :is="Component"
                :key="`${route.path}-${componentKey}`"
                class="h-full min-h-0"
              />
            </keep-alive>
          </router-view>
        </div>
      </div>
    </div>
    <!-- AI 매출 도우미 (전체 화면에 하나, keep-alive 밖이라 화면을 옮겨도 대화가 이어진다) -->
    <DashboardSalesAi ref="salesAiRef" :show-fab="isDashboardRoute && isSalesAnalysisHome" />
  </div>
</template>

<script setup>
import BasicMenu from "@/components/BasicMenu.vue";
import { getNoticeUnreadCount } from "@/api/minotice";
import DashboardSalesAi from "@/components/DashboardSalesAi.vue";
import SalesAiRobot from "@/components/salesAi/SalesAiRobot.vue";
import { matchesSalesAnalysisHomeTempBypass } from "@/constants/salesAnalysisDashboardApi.js";
import Loading from "@/components/loading.vue";
import router from "@/router";
/**
 *  경고창 호출 라이브러리
 *  */

import Swal from "sweetalert2";
import { v4 } from "uuid";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";

/** 로고 로드 실패 시·세션 없음 시 사용 */
import defaultLogoSrc from "@/assets/images/pncoffice_logo.png";
import { rgInstanceRegistry } from "@/components/realgridInstanceRegistry";
import {
  handleLogoImgError,
  resolveSessionLogoUrl,
} from "@/utils/resolveSessionLogoUrl";

const scrollContainer = ref(null);
const moveright = () => {
  if (!scrollContainer.value) return;
  scrollContainer.value.scrollLeft += 200;
};
const moveMaxright = () => {
  if (!scrollContainer.value) return;
  scrollContainer.value.scrollLeft = scrollContainer.value.scrollWidth + 2000;
};
/* 탭 줄: 스크롤 막대 대신 마우스 휠(세로 휠 → 가로 이동)로 넘김 */
const onTabsWheel = (e) => {
  const el = scrollContainer.value;
  if (!el || el.scrollWidth <= el.clientWidth) return;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!d) return;
  e.preventDefault();
  el.scrollLeft += d;
};
const moveleft = () => {
  if (!scrollContainer.value) return;
  scrollContainer.value.scrollLeft -= 200;
};

/* 탭 줄 넘침 표시: 가려진 쪽 끝 흐림 + < > 활성/비활성 + 처음 한 번 안내 */
const tabsCanLeft = ref(false);
const tabsCanRight = ref(false);
const tabsHintShow = ref(false);
const TABS_HINT_KEY = "pncTabsScrollHintSeen";
let tabsHintTimer = null;
const showTabsHintOnce = () => {
  let seen = false;
  try {
    seen = localStorage.getItem(TABS_HINT_KEY) === "1";
  } catch (e) {
    seen = false;
  }
  if (seen || tabsHintShow.value) return;
  tabsHintShow.value = true;
  try {
    localStorage.setItem(TABS_HINT_KEY, "1");
  } catch (e) {
    /* 저장 불가 브라우저: 이번 접속에서만 한 번 */
  }
  clearTimeout(tabsHintTimer);
  tabsHintTimer = setTimeout(() => {
    tabsHintShow.value = false;
  }, 5000);
};
/* 탭이 넘친 상태에서 탭 줄에 마우스를 올리면 잠시 안내 (같은 안내가 연달아 뜨지 않게 20초 간격) */
let tabsHintHoverAt = 0;
const onTabsMouseEnter = () => {
  updateTabsOverflow();
  if (!tabsCanLeft.value && !tabsCanRight.value) return;
  const now = Date.now();
  if (tabsHintShow.value || now - tabsHintHoverAt < 20000) return;
  tabsHintHoverAt = now;
  tabsHintShow.value = true;
  clearTimeout(tabsHintTimer);
  tabsHintTimer = setTimeout(() => {
    tabsHintShow.value = false;
  }, 2500);
};
const updateTabsOverflow = () => {
  const el = scrollContainer.value;
  if (!el) return;
  const max = el.scrollWidth - el.clientWidth;
  tabsCanLeft.value = max > 1 && el.scrollLeft > 1;
  tabsCanRight.value = max > 1 && el.scrollLeft < max - 1;
  if (max > 1) showTabsHintOnce();
};
let tabsResizeObserver = null;
onMounted(() => {
  nextTick(updateTabsOverflow);
  if (typeof ResizeObserver !== "undefined" && scrollContainer.value) {
    tabsResizeObserver = new ResizeObserver(() => updateTabsOverflow());
    tabsResizeObserver.observe(scrollContainer.value);
  }
});
onBeforeUnmount(() => {
  if (tabsResizeObserver) tabsResizeObserver.disconnect();
  clearTimeout(tabsHintTimer);
});
/**
 * 	화면 Load시 실행 스크립트
 */

const closeOtherTab = () => {
  showmenus.value = false;
};
const route = useRoute();
const store = useStore();

/* 공지사항 버튼 숫자: 이 계정이 최근 30일 안에 안 읽은 공지 수 (2026-12-11)
 * 로그인(화면 틀이 뜰 때)·공지를 읽은 직후·10분마다 다시 센다. API 가 없거나 실패하면 숫자를 안 보인다 */
const noticeUnread = ref(0);
let noticeUnreadTimer = null;
const loadNoticeUnread = () => {
  const u = store.state.userData || {};
  if (!u.lngStoreGroup || !u.lngSequence) return;
  getNoticeUnreadCount(
    String(u.lngStoreGroup),
    String(u.lngPosition ?? ""),
    String(u.lngUserAdminID ?? ""),
    String(u.lngSequence)
  )
    .then((res) => {
      if (res?.data?.RESULT_CD !== "00") return;
      const n = Number(res.data.List?.[0]?.lngUnreadCnt);
      noticeUnread.value = Number.isFinite(n) && n > 0 ? n : 0;
    })
    .catch(() => {});
};
onMounted(() => {
  loadNoticeUnread();
  window.addEventListener("pnc-notice-read", loadNoticeUnread);
  noticeUnreadTimer = setInterval(loadNoticeUnread, 10 * 60 * 1000);
});
onBeforeUnmount(() => {
  window.removeEventListener("pnc-notice-read", loadNoticeUnread);
  if (noticeUnreadTimer) clearInterval(noticeUnreadTimer);
});

/* 같은 프로그램을 두 개 이상 열면 그 탭들을 같은 파스텔 색으로 묶어 보여 준다 (2026-12-11)
 * - 하나만 열린 프로그램은 기존 색 그대로
 * - 상단 테마가 파랑 계열이라 파랑은 뺐다. 한 번 정해진 색은 그 묶음이 풀릴 때까지 유지 */
const TAB_TINTS = [
  ["#fde7d3", "#f59e0b"], // 살구
  ["#dcf5e3", "#22c55e"], // 민트
  ["#f3e3fb", "#a855f7"], // 라벤더
  ["#fff3bf", "#eab308"], // 레몬
  ["#fbdde6", "#ec4899"], // 분홍
  ["#d5f3f1", "#14b8a6"], // 청록
];
const tabBaseId = (tab) => String(tab?.lngProgramID ?? "").split("_")[0];
const tabTintIndex = new Map(); // 프로그램 번호 → 색 번호
const tabTints = computed(() => {
  const counts = {};
  tabs.value.forEach((t) => {
    const id = tabBaseId(t);
    counts[id] = (counts[id] || 0) + 1;
  });
  // 묶음이 풀린 프로그램은 색을 돌려준다
  [...tabTintIndex.keys()].forEach((id) => {
    if (!(counts[id] >= 2)) tabTintIndex.delete(id);
  });
  // 새로 묶인 프로그램에는 가장 덜 쓰인 색을 준다
  Object.keys(counts).forEach((id) => {
    if (counts[id] < 2 || tabTintIndex.has(id)) return;
    const used = TAB_TINTS.map(() => 0);
    tabTintIndex.forEach((i) => (used[i] += 1));
    tabTintIndex.set(id, used.indexOf(Math.min(...used)));
  });
  const out = {};
  tabs.value.forEach((t) => {
    const i = tabTintIndex.get(tabBaseId(t));
    if (i === undefined) return;
    out[t.lngProgramID] = { "--tab-tint": TAB_TINTS[i][0], "--tab-tint-strong": TAB_TINTS[i][1] };
  });
  return out;
});

/** 동일 탭 열기 버튼 설명 위치 (버튼 바로 아래, 화면 기준) */
const tabAddTip = ref(null);
const showTabAddTip = (e) => {
  const rc = e.currentTarget.getBoundingClientRect();
  tabAddTip.value = { left: rc.left + rc.width / 2 + "px", top: rc.bottom + 6 + "px" };
};

/** 탭의 + 버튼: 같은 메뉴를 새 탭으로 하나 더 연다 (BasicMenu 의 moveOtherTab 감시가 처리, 탭 10개 제한 그대로) */
const openSameTab = (tab) => {
  tabAddTip.value = null;
  if (!tab || !tab.strUrl) return;
  store.state.moveOtherTab = {
    strUrl: tab.strUrl,
    lngProgramID: String(tab.lngProgramID).split("_")[0],
    strTitle: tab.strTitle,
    forceNew: true,
    afterTabId: tab.lngProgramID, // 원래 탭 바로 오른쪽에 넣는다
  };
  // 탭을 열면 탭 줄이 맨 오른쪽으로 넘어가므로(emittab), 새로 생긴 탭이 보이게 되돌린다
  setTimeout(() => {
    scrollContainer.value
      ?.querySelector(".po-tab-item.active")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, 150);
};

/** 탭 줄 공지사항 버튼: 사용자 메뉴 > 공지사항과 같은 탭 열기 (BasicMenu 의 moveOtherTab 감시가 처리) */
const openNoticeTab = () => {
  store.state.moveOtherTab = {
    strUrl: "MINOTICE::NOT01_001INS.xml",
    lngProgramID: 800101,
    strTitle: "공지사항 목록",
    reuseExisting: true,
  };
};

/** AI 매출 도우미 (DashboardSalesAi)
 *  - 기본 대시보드: 화면 왼쪽에 AI 창이 붙어 있어 버튼 없음
 *  - 1871 매출분석 대시보드: 오른쪽 아래 둥근 버튼
 *  - 그 밖의 화면: 탭 줄 아이콘 */
const salesAiRef = ref(null);
const isDashboardRoute = computed(() => route.name === "homePage" || route.path === "/homePage");
const isSalesAnalysisHome = computed(() => matchesSalesAnalysisHomeTempBypass(store.state.userData));
/** 홈 대시보드로 이동 시 Vuex·insertPageLog 등이 기대하는 최소 탭 형태 (strUrl 없으면 strUrl.split 오류) */
const ROUTE_HOME_TAB = Object.freeze({
  strUrl: "HOME::MainDashBoard_VUE.xml",
  lngProgramID: "",
  strTitle: "대시보드",
});
const userData = computed(() => store.state.userData);

const strLogoUrl = computed(() =>
  resolveSessionLogoUrl(userData.value, defaultLogoSrc)
);

/** getLoginSession: strTopFColor → 시작, strTopTColor → 종료 (없으면 component.css 기본값) */
const applySessionTopGradient = () => {
  const u = store.state.userData;
  const root = document.documentElement;
  if (!u || typeof u !== "object" || Array.isArray(u)) {
    root.style.removeProperty("--gradient-primary");
    root.style.removeProperty("--theme-from");
    return;
  }
  const from = String(u.strTopFColor ?? u.strBackColor ?? "").trim();
  const to = String(u.strTopTColor ?? "").trim();
  if (from && to) {
    root.style.setProperty(
      "--gradient-primary",
      `linear-gradient(90deg, ${from} 0%, ${to} 100%)`
    );
    /* 테마 단색(그라데이션 시작색): 탭처럼 단색이 필요한 곳에서 씀 */
    root.style.setProperty("--theme-from", from);
  } else {
    root.style.removeProperty("--gradient-primary");
    root.style.removeProperty("--theme-from");
  }
};

watch(() => store.state.userData, applySessionTopGradient, { deep: true });

onMounted(() => {
  applySessionTopGradient();
});

const handleError2 = (e) => handleLogoImgError(e, defaultLogoSrc);

const mobileShowMenu = ref(false);
const showMenu = ref(route.path != "/"); // Initialize based on current route
const componentKey = ref(null);
// Watch for route changes

watch(
  () => route.path,
  (newPath) => {
    showMenu.value = newPath != "/"; // Update based on new route
  }
);
store.dispatch("convertLoading", false);
const deleteAllTabs = () => {
  Swal.fire({
    title: "확인",
    text: "열린화면을 모두 닫으시겠습니까?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "확인",
    cancelButtonText: "취소",
  }).then((result) => {
    if (result.isConfirmed) {
      //store.dispatch("closeAllTabs");
      tabs.value = [];
      currentActiveTab.value = { ...ROUTE_HOME_TAB };
      store.dispatch("saveActiveTab", { ...ROUTE_HOME_TAB });
      componentKey.value = null;
      router.push("/homePage");
    } else {
    }
  });
};

const showmenus = ref(false);

const showMenus = () => {
  showmenus.value = !showmenus.value;
};
const selectCategoryId = ref(1);
const triggerNow = ref(false);

const selectCategory = (category) => {
  //store.dispatch("selectCategory", category);\
  selectCategoryId.value = category;
  isMenu.value = true;
  syncBodyFullMode(true);
  mobileShowMenu.value = true;
  triggerNow.value = !triggerNow.value;
};

const logout = () => {
  store.dispatch("logout");
  //localStorage.clear();
  sessionStorage.clear();
  window.location.href = "/";

  //comsole.log(store.state);
};

const isMenu = ref(true);
const mainCategoryList = computed(() => store.state.mainCategory);
const clickFirstCategory = () => {
  const buttons = document.querySelectorAll('button[name="categorys"]'); // 모든 버튼 선택
  if (buttons.length > 0) {
    buttons[0].click(); // 첫 번째 버튼 클릭
  }
};
watch(mainCategoryList, (newCategories) => {
  if (newCategories.length > 0) {
    clickFirstCategory(); // 카테고리 목록이 변경되면 첫 번째 카테고리 클릭
  }
});

/**
 * 우측 상단 확대 — 좌측 메뉴 접기/펼치기.
 * body.full-mode + isMenu 를 같이 맞춤 (layout.css: 메뉴 display:none, w-right 100%).
 * public/js/common.js 의 jQuery full-mode toggle 은 제거함 (이중 토글 방지).
 * reLoad() 는 그리드 데이터가 사라져서 호출하지 않음.
 *
 * keep-alive 로 숨겨진 그리드까지 resetSize 하면 컨테이너 0px → 이후 탭 이동 시
 * 헤더·그리드가 안 보임. 보이는 그리드만 리사이즈하고, 탭 복귀는 realgrid onActivated.
 */
const syncBodyFullMode = (menuVisible) => {
  if (typeof document === "undefined") return;
  document.body.classList.toggle("full-mode", !menuVisible);
};

const isGridContainerVisible = (el) => {
  if (!el || !el.isConnected) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
};

const resetVisibleRealgridsSize = () => {
  try {
    for (const [id, inst] of rgInstanceRegistry.entries()) {
      const el = document.getElementById(id);
      if (!isGridContainerVisible(el)) continue;
      inst?.gridView?.resetSize?.();
    }
  } catch (_) {
    /* ignore */
  }
};

const scheduleVisibleGridsResize = () => {
  nextTick(() => {
    window.dispatchEvent(new Event("resize"));
    requestAnimationFrame(() => {
      resetVisibleRealgridsSize();
      // 신규 화면 그리드 비동기 생성 직후에도 한 번 더
      setTimeout(() => resetVisibleRealgridsSize(), 120);
    });
  });
};

const hideMenu = () => {
  isMenu.value = !isMenu.value;
  syncBodyFullMode(isMenu.value);
  scheduleVisibleGridsResize();
};

onMounted(() => {
  syncBodyFullMode(isMenu.value);
});

watch(
  () => [route.path, route.query?.index],
  () => {
    scheduleVisibleGridsResize();
  }
);

const tabs = ref([]);
watch(
  () => tabs.value.length,
  () => nextTick(updateTabsOverflow)
);
const emittab = async (e) => {
  tabs.value = e;
  await nextTick();
  moveMaxright();
};

const activeTab = (e) => {
  //comsole.log(e);
  //store.state.activeTab2 = e;
  store.dispatch("saveActiveTab", e);
  currentActiveTab.value = e;
  if (e?.lngProgramID) {
    componentKey.value = e.lngProgramID;
  }
};

const removedtabId = ref();
const removeTab = (tab) => {
  //comsole.log(tab);
  //comsole.log(tabs.value);
  tabs.value = tabs.value.filter(
    (item) => item.lngProgramID != tab.lngProgramID
  );
  const currentTab = tabs.value;
  if (currentTab.length > 0) {
    // @click.stop 안해서 상위 이벤트 전파때문에 안됬었음.

    currentActiveTab.value = tabs.value[tabs.value.length - 1];
    store.dispatch("saveActiveTab", currentActiveTab.value);
    const insteadProgramID = tabs.value[tabs.value.length - 1].lngProgramID;
    const insteadstrUrl = tabs.value[tabs.value.length - 1].strUrl;
    componentKey.value = insteadProgramID;
    // isActive(insteadtab);
    router.push({
      path:
        "/" + insteadstrUrl.split("::")[0] + "/" + insteadstrUrl.split("::")[1],
      query: { index: insteadProgramID },
    });
  } else {
    currentActiveTab.value = { ...ROUTE_HOME_TAB };
    store.dispatch("saveActiveTab", { ...ROUTE_HOME_TAB });
    componentKey.value = null;
    router.push("/homePage");
  }
};

//ref 는 기존의 변수까지 전부 병렬적으로 바꾸는거 같고 computed는 직렬적으로 바꾸는 것 같음

const reLoad = () => {
  // window.location.reload(); // 페이지 새로 고침
  //comsole.log(currentActiveTab.value);
  //comsole.log(tabs.value);
  if (!currentActiveTab.value || tabs.value.length == 0) {
    return;
  }
  const prevId = currentActiveTab.value.lngProgramID;
  if (prevId === "" || prevId == null) {
    return;
  }

  const baseId = String(prevId).split("_")[0];
  // 탭 객체 참조가 어긋난 경우(기존화면 이동 등)에도 같은 프로그램 탭을 찾는다
  let a = tabs.value.find((item) => item.lngProgramID == prevId);
  if (!a) {
    a = tabs.value.find(
      (item) =>
        String(item.lngProgramID).split("_")[0] === baseId &&
        item.strUrl === currentActiveTab.value.strUrl
    );
  }
  if (!a) {
    return;
  }

  const c = `${baseId}_${v4()}`;
  a.lngProgramID = c;
  // currentActiveTab 이 tabs 항목과 다른 객체여도 ID를 맞춘다
  currentActiveTab.value = { ...a };
  store.dispatch("saveActiveTab", currentActiveTab.value);
  componentKey.value = c;
  // query.index 와 componentKey 불일치 시 keep-alive 키가 되돌아가 리프레시가 무효화되는 문제 방지
  router
    .replace({
      path:
        "/" + a.strUrl.split("::")[0] + "/" + a.strUrl.split("::")[1],
      query: { index: c },
    })
    .catch(() => {});
};

/** 상단 리프레시 아이콘 전용 — 홈(매출분석·KPI)만 추가 갱신. 메뉴 토글 등 기존 reLoad 경로는 유지 */
const reLoadToolbar = () => {
  if (
    !currentActiveTab.value ||
    tabs.value.length == 0 ||
    currentActiveTab.value.lngProgramID == ""
  ) {
    componentKey.value = v4();
    return;
  }
  reLoad();
};

const currentActiveTab = ref({ ...ROUTE_HOME_TAB });

/** 다른 탭이 열려 있어도 홈 대시보드(homePage2)로 이동 — KPI·매출분석 대시보드 동일 경로 */
const goToDashboard = () => {
  currentActiveTab.value = { ...ROUTE_HOME_TAB };
  store.dispatch("saveActiveTab", { ...ROUTE_HOME_TAB });
  componentKey.value = null;
  router.push({ name: "homePage" }).catch(() => {});
};

const setActiveTab = (tab) => {
  // showmenus.value = false ;
  //store.dispatch("changeActiveTab", tab);
  currentActiveTab.value = tab;
  store.dispatch("saveActiveTab", tab);
  componentKey.value = tab.lngProgramID;
  //isActive(tab);
  router.push({
    path: "/" + tab.strUrl.split("::")[0] + "/" + tab.strUrl.split("::")[1],
    query: { index: tab.lngProgramID },
  });
};

watch(
  () => route.query,
  (newQuery) => {
    if (newQuery.index) {
      componentKey.value = newQuery.index;
    }
  }
);

watch(
  () => store.state.currentTabs,
  (newTabs) => {
    store.dispatch("changeActiveTab", newTabs);
    const activeTab = store.state.activeTab;
    componentKey.value = activeTab;
  }
);
</script>

<style scoped>
/* 탭 줄 AI 매출 도우미 아이콘 — 'AI' 글자 아이콘. 옆 아이콘과 같은 18px 상자, 흰 테두리·흰 글자. 이전 탭 버튼과 간격 */
.tab-sales-ai {
  color: #ffffff;
  margin-right: 6px;
}
/* 선택된 탭의 + (같은 화면 하나 더 열기) — 닫기 X 바로 앞 */
.po-tab-add {
  margin-left: auto;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.po-tab-add svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: var(--theme-from, #318cec); /* 상단 테마색 */
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.po-tab-add:hover {
  background: color-mix(in srgb, var(--theme-from, #318cec) 16%, #fff);
}
/* 동일 탭 열기 버튼 설명 — layout.css 의 .tab-actions .btn-action 설명과 같은 색·크기 */
.po-tab-add-tip {
  position: fixed;
  z-index: 60;
  transform: translateX(-50%);
  padding: 5px 9px;
  border-radius: 6px;
  background: #111827;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2);
}
/* 같은 프로그램 탭 묶음 색: 선택 안 된 탭은 파스텔 바탕, 선택된 탭은 흰 바탕 + 위쪽 색 줄 */
.po-tab-item.has-tint {
  background: var(--tab-tint);
}
.po-tab-item.has-tint:hover {
  background: color-mix(in srgb, var(--tab-tint) 70%, #fff);
}
.po-tab-item.has-tint.active,
.po-tab-item.has-tint.active:hover {
  background: var(--white, #fff);
  box-shadow: inset 0 3px 0 var(--tab-tint-strong);
}
/* 공지사항 버튼 숫자 (안 읽은 공지 수) */
.tab-notice-badge {
  position: absolute;
  top: -3px;
  right: -5px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 8px;
  background: #ef4444;
  color: #ffffff;
  /* 상단 테마가 빨강 계열이어도 묻히지 않게 흰 테두리를 두른다 */
  box-shadow: 0 0 0 1.5px #ffffff;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
  pointer-events: none;
  box-sizing: border-box;
}
/* 탭 줄 공지사항(종) 아이콘 — 옆 아이콘과 같은 20px, 흰 선 */
.tab-notice-ico {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: #ffffff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.layout {
  display: flex;
  height: 100vh;
  overflow: hidden; /* 화면 밖으로 나가는 애니메이션 방지 */
}

.sidebar {
  width: 20%;
  position: relative;
  background: blue;
  opacity: 0.6;
}

.main-content {
  width: 80%;
  position: relative;
  background: white;
  padding: 20px;
  overflow: hidden; /* 화면 밖으로 나가는 애니메이션 방지 */
}
.header-style-0 {
  background-color: #545876 !important;
  color: white !important;
}
.header-style-1 {
  background-color: #545876 !important;
  color: white !important;
}
.header-style-2 {
  background-color: #545876 !important;
  color: white !important;
}
.header-style-3 {
  background-color: #545876 !important;
  color: white !important;
}
.h-logo-nav-home {
  cursor: pointer;
  transition: box-shadow 0.18s, opacity 0.18s;
}
.h-logo-nav-home:hover {
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.6), 0 4px 14px rgba(0, 0, 0, 0.18);
  opacity: 0.92;
}
.h-logo-nav-home:active {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.4);
  opacity: 0.85;
}
.h-logo-nav-home:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.85);
  outline-offset: 2px;
}
</style>
