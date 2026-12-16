/*--############################################################################
# Filename : MST01_033INS.vue                                                  
# Description : 마스터관리 > 메뉴 마스터 > 메뉴코드등록                        
# Date :2025-05-14                                                             
# Author : 권맑음                     
################################################################################*/
<template>
  <div
    class="m-vh overflow-y-auto"
    @click="resetScreen"
    ref="scrollContainer3">
    <loading></loading>
    <Loading2></Loading2>
    <Inactive></Inactive>
    <MobileVersionNotice />
    <main
      class="m-vh overflow-y-auto bg-slate-50"
      ref="scrollContainer"
      v-show="!(notice || personal || order)">
      <router-view v-slot="{ Component, route }" class="mt-1">
        <component
          :is="Component"
          class="overflow-y-auto"
          id="content"></component>
      </router-view>
    </main>
    <div class="m-panel" v-show="notice && !showDetailNotice">
      <div
        v-show="!showDetailNotice"
        @scroll="handleScroll2"
        ref="scrollArea"
        class="overflow-y-auto">
        <!-- 2026-12-10 목록 위: 정렬 탭 + (검색 중일 때) 검색 결과 줄. 스크롤해도 위에 붙음 -->
        <div class="m-notice-tools">
          <div class="m-sort-tabs" role="tablist" aria-label="정렬">
            <button
              v-for="o in NOTICE_SORTS"
              :key="o.value"
              type="button"
              role="tab"
              class="m-sort-tab"
              :class="{ 'is-on': noticeSortType === o.value }"
              :aria-selected="noticeSortType === o.value"
              @click.stop="changeNoticeSort(o.value)">
              {{ o.label }}
            </button>
          </div>
          <div v-if="noticeSortNote" class="m-notice-note">{{ noticeSortNote }}</div>
          <div v-if="searchNotice" class="m-notice-result">
            <div class="m-notice-result-head">
              <span class="m-notice-result-word"><b>"{{ searchNotice }}"</b> 검색 결과</span>
              <button type="button" class="m-notice-result-clear" @click.stop="clearNoticeSearch">✕ 전체 보기</button>
            </div>
            <div class="m-chip-row">
              <button
                v-for="o in NOTICE_SEARCH_TYPES"
                :key="o.value"
                type="button"
                class="m-chip"
                :class="{ 'is-on': noticeSearchType === o.value }"
                @click.stop="changeNoticeSearchType(o.value)">
                {{ o.label }}
              </button>
            </div>
          </div>
        </div>
        <div class="m-empty" v-if="blnNoticeList">공지사항이 없습니다.</div>

        <div class="m-list" v-if="!blnNoticeList">
          <div
            v-for="I in notices"
            :key="I.NOTICE_ID"
            role="button"
            @click="showNoticeDetail(I.NOTICE_ID)"
            :class="I.READ_YN == 1 ? 'is-read' : ''"
            class="m-notice">
            <div class="m-notice-main">
              <div class="m-notice-title">
                <span v-if="I.IMPORTANT_YN == '1'" class="m-badge">중요</span>
                <span v-if="noticeSortType === '2' && I.TOP_YN == '1'" class="m-badge m-badge--top">상단</span>
                <span class="m-notice-text">{{ I.TITLE_NM }}</span>
                <span v-if="isUnreadNotice(I)" class="m-new-badge m-new-badge--notice" aria-label="안 읽은 새 공지">N</span>
              </div>
              <div class="m-notice-meta">{{ I.WRITER_NM }}</div>
              <div class="m-notice-sub">
                {{ I.WRITE_DT }} · 조회 {{ I.READ_CNT }}
              </div>
            </div>
            <font-awesome-icon
              :icon="['fas', 'chevron-right']"
              class="m-chevron" />
          </div>
        </div>
      </div>
    </div>

    <div v-if="personal" class="m-panel">
      <div class="m-empty" v-if="!(salesMenus && salesMenus.length)">
        조회할 수 있는 매출조회 메뉴가 없습니다.
      </div>
      <div class="m-list">
        <button
          v-for="(i, index) in salesMenus"
          :key="i.code || index"
          type="button"
          class="m-menu"
          @click="movePage(i.code, i.name)">
          <span>
            {{ i.name }}
            <span v-if="isNewProgram(i.code)" class="m-new-badge" aria-label="신규">N</span>
          </span>
          <font-awesome-icon :icon="['fas', 'chevron-right']" />
        </button>
      </div>
    </div>
    <div v-if="order" class="m-panel">
      <div class="m-empty" v-if="!(orderMenus && orderMenus.length)">
        사용할 수 있는 발주관리 메뉴가 없습니다.
      </div>
      <div class="m-list">
        <button
          v-for="(i, index) in orderMenus"
          :key="i.code || index"
          type="button"
          class="m-menu"
          @click="movePage(i.code, i.name)">
          <span>{{ i.name }}</span>
          <font-awesome-icon :icon="['fas', 'chevron-right']" />
        </button>
      </div>
    </div>
    <div v-if="showDetailNotice" class="m-detail">
      <h1>{{ DetailNotice.TITLE_NM }}</h1>
      <div class="m-detail-meta">
        <div>작성자 {{ DetailNotice.WRITER_NM }}</div>
        <div class="m-detail-row">
          <span>{{ DetailNotice.WRITE_DT }} · 조회 {{ DetailNotice.READ_CNT }}</span>
          <button
            type="button"
            class="m-attach"
            :class="{ 'is-none': downloadFileLeng == 0 }"
            @click="downloadFile">
            <font-awesome-icon :icon="['fas', 'paperclip']" />
            첨부 {{ downloadFileLeng }}
          </button>
        </div>
        <!-- 첨부가 여러 개면 파일 이름 목록을 보여 주고, 누르면 PC 와 같이 링크로 연다 -->
        <ul v-if="showFileList && downloadFiles.length > 1" class="m-attach-list">
          <li v-for="(f, idx) in downloadFiles" :key="idx">
            <a :href="f.url" target="_blank" rel="noopener noreferrer">{{ f.name }}</a>
          </li>
        </ul>
      </div>
      <div class="m-detail-body">
        <div v-html="hideLocalImages(fixNoticeHtml(DetailNotice.NOTICE_CT))"></div>
      </div>
    </div>
  </div>
  <MobileTotalMenu
    v-show="showTotalMenu"
    @MenuState="MenuState"
    @showNotice="showNotice2"
    :noticeUnread="noticeUnreadCnt"
    @SalesMenus="SalesMenus"
    @OrderMenus="OrderMenus"></MobileTotalMenu>
  <MobileMenu
    ref="stickyElement"
    id="stickyElement"
    v-if="showMobileMenu"
    @showNotice="showNotice"
    :noticeUnread="noticeUnreadCnt"
    @showpersonal="showpersonal"
    @showorder="showorder"
    @showMenu3="showMenu3"
    @changeIconValue="changeIconValue"
    @searchword="searchword"
    @searchNow="searchNow"
    @reSearch="reSearch"
    @click.stop
    :changeIcon="changeIcon"
    :changeSalesIconState="changeSalesIconState"
    :changeMenuState="changeMenuState"
    :changeBottomMenu="changeBottomMenu"
    :class="{ hidden: !isStickyVisible }"></MobileMenu>
</template>

<script setup>
import Inactive from "@/components/inactive.vue";
import Loading from "@/components/loading.vue";
import Loading2 from "@/components/loading2.vue";
import MobileMenu from "@/components/MenuComponent/mobileMenu.vue";
import router from "@/router";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";
import MobileTotalMenu from "../MOBILE/component/mobileTotalMenu.vue";
import MobileVersionNotice from "../MOBILE/component/mobileVersionNotice.vue";
import { isNewProgram } from "../MOBILE/component/mobileNewProgram";
/* 모바일 색 테마 (밝게/어둡게) — 웹 화면에는 영향 없음 */
import "../MOBILE/mobileTheme.css";
import { disposeMobileTheme, initMobileTheme } from "../MOBILE/mobileTheme";
import { getNoticeDetail, getNoticeList, getNoticeListSorted } from "@/api/mobile";
import { getNoticeUnreadCount } from "@/api/minotice";
import { insertMobilePageLog } from "@/customFunc/customFunc";
import { fixNoticeHtml, fixNoticeUrl, hideLocalImages } from "@/utils/noticeAssetUrl";
const store = useStore();

const notice = ref(false);
const isMenu2 = ref(false);
const personal = ref(false);
const order = ref(false);
const showMobileMenu = ref(true);
const clickthismenu = ref([]);
const route = useRoute();
const blnNoticeList = ref(true);
const salesMenus = ref([]);
const orderMenus = ref([]);
const SalesMenus = (e) => {
  //comsole.log(e);
  salesMenus.value = e;
};
const OrderMenus = (e) => {
  orderMenus.value = e;
};

const changeMenuState = ref(false);
const MenuState = (e) => {
  showTotalMenu.value = e;
  notice.value = e;
  personal.value = e;
  order.value = e;
};
/* ------------------------------------------------------------------
 * 2026-12-10 공지 목록 정렬·검색 항목
 * - 정렬 1: 상단게시 먼저(기존) / 2: 등록순(최신 글 먼저). 마지막 선택을 기억
 * - 검색 항목 1 제목 / 2 본문 / 3 작성자 / 4 유형 (검색어가 있을 때만 적용)
 * - 새 API 가 아직 없거나 오류면 기존 목록 API 로 조회
 * ------------------------------------------------------------------ */
const NOTICE_SORTS = [
  { value: "1", label: "상단게시 먼저" },
  { value: "2", label: "등록순" },
];
const NOTICE_SEARCH_TYPES = [
  { value: "1", label: "제목" },
  { value: "2", label: "본문" },
  { value: "3", label: "작성자" },
  { value: "4", label: "유형" },
];
const NOTICE_SORT_KEY = "pnc.m.notice.sortType";
const noticeSortType = ref(
  (() => {
    try {
      return localStorage.getItem(NOTICE_SORT_KEY) === "2" ? "2" : "1";
    } catch {
      return "1";
    }
  })()
);
const noticeSearchType = ref("1");

// 공통 api 모듈은 오류 시 응답을 끝내지 않으므로 시간 제한을 둔다. 한 번 실패하면 이번 접속 동안 기존 API 만 사용
const noticeSortedApiOk = ref(true);
const withTimeout = (p, ms = 5000) =>
  Promise.race([p, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);

const fetchNotices = async (index, word) => {
  const u = store.state.userData;
  const st = word ? noticeSearchType.value : 0;
  if (noticeSortedApiOk.value) {
    try {
      const res = await withTimeout(
        getNoticeListSorted(u.GROUP_CD, u.STORE_CD, u.USER_NO, index, pageIndex2.value, st, word, noticeSortType.value)
      );
      if (res?.data?.RESULT_CD === "00") return res.data.List || [];
    } catch {
      /* 아래 기존 조회로 */
    }
    noticeSortedApiOk.value = false;
  }
  const old = await getNoticeList(u.GROUP_CD, u.STORE_CD, u.USER_NO, index, pageIndex2.value, st, word);
  return old.data.List || [];
};

const reloadNotices = async () => {
  pageIndex.value = 0;
  const list = await fetchNotices(0, searchNotice.value);
  blnNoticeList.value = list.length == 0;
  notices.value = list;
  if (scrollContainer3.value) scrollContainer3.value.scrollTop = 0;
};

const changeNoticeSort = (v) => {
  if (noticeSortType.value === v) return;
  noticeSortType.value = v;
  try {
    localStorage.setItem(NOTICE_SORT_KEY, v);
  } catch {
    /* ignore */
  }
  reloadNotices();
};
// 새 정렬 API 가 아직 없어 기존 목록으로 조회한 경우, 등록순을 골라도 기존 순서임을 밝힌다
const noticeSortNote = computed(() =>
  !noticeSortedApiOk.value && noticeSortType.value === "2" ? "등록순은 서버 반영 후 적용됩니다. 지금은 상단게시 먼저 순서입니다." : ""
);
/* 검색 결과 줄: 검색 범위(제목/본문/작성자/유형)를 바꾸면 같은 검색어로 다시 조회, [전체 보기] 로 검색 해제 */
const changeNoticeSearchType = (v) => {
  if (noticeSearchType.value === v) return;
  noticeSearchType.value = v;
  reloadNotices();
};
const clearNoticeSearch = () => {
  searchNotice.value = "";
  noticeSearchType.value = "1";
  reloadNotices();
};

/* 안 읽은 공지 (2026-12-11): 웹 상단 공지 버튼과 같은 기준(최근 30일, 이 계정이 안 읽은 공지)
 * 하단 공지사항 탭·왼쪽 메뉴에 숫자, 목록에 N. 권한 그룹은 모바일 로그인 정보에 없어 0 으로 넘기면 프로시저가 사용자 번호로 찾는다.
 * 실패하면 숫자·N 을 안 보인다 */
const noticeUnreadCnt = ref(0);
const noticeUnreadSeqs = ref(new Set());
const isUnreadNotice = (row) => noticeUnreadSeqs.value.has(String(row?.NOTICE_ID ?? ""));
const loadNoticeUnread = async () => {
  const u = store.state.userData || {};
  if (!u.GROUP_CD || !u.USER_NO) return;
  try {
    const res = await withTimeout(
      getNoticeUnreadCount(String(u.GROUP_CD), String(u.STORE_CD ?? ""), "0", String(u.USER_NO))
    );
    if (res?.data?.RESULT_CD !== "00") return;
    const row = res.data.List?.[0] || {};
    const n = Number(row.lngUnreadCnt);
    noticeUnreadCnt.value = Number.isFinite(n) && n > 0 ? n : 0;
    noticeUnreadSeqs.value = new Set(String(row.strUnreadSeqs ?? "").split(",").map((x) => x.trim()).filter(Boolean));
  } catch {
    /* 표시만 못 하는 것이므로 무시 */
  }
};

const showNotice = async (value) => {
  if (value) loadNoticeUnread();
  notice.value = value;
  showDetailNotice.value = false;

  pageIndex.value = 0;
  const list = await fetchNotices(pageIndex.value, "");

  if (list.length == 0) {
    blnNoticeList.value = true;
  } else {
    blnNoticeList.value = false;
  }
  notices.value = list;
};

const showNotice2 = (e) => {
  notice.value = e;
  showDetailNotice.value = false;
};
const showpersonal = (value) => {
  personal.value = value;
};
const showorder = (value) => {
  order.value = value;
};

const showTotalMenu = ref(false);
const showMenu3 = (e) => {
  //comsole.log(e);
  if (e == true) {
    showTotalMenu.value = true;
    store.state.inActiveBackGround = true;
  } else {
    showTotalMenu.value = false;
    store.state.inActiveBackGround = false;
  }
};

const resetScreen = (e) => {
  showTotalMenu.value = false;
  store.state.inActiveBackGround = false;
};

// const goRouter = (value) => {
//   switch (value) {
//     case 2:
//       router.push("/m/MISALES/SLS06_003RPT.xml");
//       break;

//     case 3:
//       router.push("/m/MISALES/SLS06_004RPT.xml");
//       break;

//     case 4:
//       router.push("/m/MISALES/SLS06_005RPT.xml");
//       break;

//     default:
//       break;
//   }

//   personal.value = false;
//   isMenu.value = false;
// };

watch(notice, async () => {
  //comsole.log(store.state.userData);
  if (notice.value == true) {
    const list = await fetchNotices(pageIndex.value, "");

    if (list.length == 0) {
      blnNoticeList.value = true;
    } else {
      blnNoticeList.value = false;
    }
    notices.value = list;
  }
});

const changeIconValue = (e) => {
  changeIcon.value = e;
};
// const showsubMenu = (value) => {
//   const index = clickthismenu.value.indexOf(value);
//   if (index == -1) {
//     clickthismenu.value.push(value);
//   } else {
//     clickthismenu.value.splice(index, 1);
//   }
// };
// const showornotsubMenu = (value) => {
//   return clickthismenu.value.includes(value);
// };
const pageIndex = ref(0);
const pageIndex2 = ref(15);
const DetailNotice = ref([]);
const showDetailNotice = ref(false);
const downloadFileUrl = ref("");
const downloadFileName = ref("");
const downloadFileLeng = ref(0);
const showNoticeDetail = async (e) => {
  showDetailNotice.value = true;
  changeIcon.value = 4;

  const res = await getNoticeDetail(
    store.state.userData.GROUP_CD,
    store.state.userData.STORE_CD,
    store.state.userData.USER_NO,
    e
  );
  DetailNotice.value = res.data.List[0];
  // 상세 조회가 계정 읽음 기록을 남긴다 → 숫자·N 다시 받기
  loadNoticeUnread();
  showFileList.value = false;
  if (res.data.List2.length > 0) {
    downloadFileLeng.value = res.data.List2.length;
    downloadFileUrl.value = fixNoticeUrl(res.data.List2[0].FILE_URL);
    downloadFileName.value = res.data.List2[0].FILE_NM;
    downloadFiles.value = res.data.List2.map((f) => ({
      url: fixNoticeUrl(f.FILE_URL),
      name: f.FILE_NM,
    }));
  } else {
    downloadFileLeng.value = 0;
    downloadFileUrl.value = "";
    downloadFileName.value = "";
    downloadFiles.value = [];
  }

  //comsole.log(res);
  scrollContainer3.value.scrollTop = 0;
};

const downloadFiles = ref([]);
const showFileList = ref(false);

/**
 * 2026-12-16: 모바일 첨부 다운로드 오류 수정
 * 예전에는 fetch 로 파일을 받아 blob 으로 저장했는데, 파일 서버(pncapi.kr)가 다른 주소(www.pncoffice.co.kr)에서
 * 읽어 가는 것을 허용하지 않아(CORS 헤더 없음) 브라우저가 막았다. PC(NOT01_001INS)처럼 링크로 바로 연다.
 * 첨부가 여러 개면 파일 이름 목록을 펼친다 (예전에는 첫 번째 파일만 받을 수 있었음).
 */
const downloadFile = () => {
  if (downloadFileLeng.value <= 0) return;
  if (downloadFiles.value.length > 1) {
    showFileList.value = !showFileList.value;
    return;
  }
  const link = document.createElement("a");
  link.href = downloadFileUrl.value;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
const categories = ref([]);
const selectedCategoryId = computed(() => store.state.selectedCategoryId);

const mainCategoryList = computed(() => store.state.mainCategory);
const subCategoryList = computed(() => store.state.subCategory);
const minorCategoryList = computed(() => store.state.minorCategory);

const hierarchicalCategories = computed(() => {
  return mainCategoryList.value.map((main) => {
    const subCategories = subCategoryList.value
      .filter((sub) => sub.lngCode === main.lngCode)
      .map((sub) => {
        const minorCategories = minorCategoryList.value.filter(
          (minor) =>
            minor.lngCode === sub.lngCode &&
            minor.lngProgramSub == sub.lngProgramSub
        );
        return { ...sub, minorCategories };
      });

    return { ...main, subCategories };
  });
});
watch(selectedCategoryId, (newCategory) => {
  // cMenu= store.state.mainCategory.filter(item => item.lngCode == newCategory).map(item=> item.strTitle)[0];

  const subCategory = store.state.subCategory;
  const minorCategory = store.state.minorCategory;
  let category = [];

  category = subCategory.filter((item) => item.lngCode == newCategory);
  category.forEach((element) => {
    const matchedMinorCategory = minorCategory.filter(
      (item) => item.lngProgramSub == element.lngProgramSub
    );
    element.subcategories = matchedMinorCategory;
  });

  categories.value = category;
  //comsole.log(hierarchicalCategories.value);
});
const activeCategory = ref([]);
const activesubCategory = ref([]);

// watch(
//   () => route.path,
//   (newPath) => {
//     showMobileMenu.value = newPath !== "/"; // Update based on new route
//   }
// );

const isStickyVisible = ref(true); // 요소가 화면에 보이는지 여부
const stickyElement = ref(null);

const changeBottomMenu = ref(true);

const lastScrollY = ref(0); // 마지막 스크롤 위치
const lastScrollY3 = ref(0); // 마지막 스크롤 위치
const scrollContainer = ref(null);
const scrollContainer3 = ref(null);

const scrollArea = ref(null);

// const handleScroll2 = () => {
//   const el = scrollArea.value;
//   const threshold = 10; // 10px 여유 두고 바닥 처리

//   if (el.scrollTop + el.clientHeight >= el.scrollHeight - threshold) {
//     //comsole.log("⬇ 바닥에 도달했어요!");
//     // 여기에 API 더 불러오거나 알림 띄우거나 원하는 액션 실행
//   }
// };

const handleScroll2 = () => {
  if (scrollArea.value.scrollTop > lastScrollY.value) {
    // 아래로 스크롤하면 메뉴 숨기기
  } else {
    // 위로 스크롤하면 메뉴 보이기
  }

  lastScrollY.value = scrollArea.value.scrollTop;
};

/*
 * 하단 탭 숨김·표시 (포털 앱과 같은 방식)
 * - 같은 방향으로 NAV_DELTA px 이상 움직였을 때만 바꾼다 (손 떨림·관성 스크롤 끝 흔들림에 들락날락하지 않게)
 * - 맨 위 근처, 맨 아래 끝, 스크롤할 내용이 거의 없을 때는 항상 보인다
 * - iOS 탄성 스크롤(맨 위·맨 아래 튕김) 구간에서는 판정하지 않는다
 */
const NAV_DELTA = 24;
const NAV_TOP_KEEP = 56;
const navTrack = { last: 0, anchor: 0, dir: 0 };
const updateBottomNav = (el) => {
  if (!el) return;
  const y = el.scrollTop;
  const max = el.scrollHeight - el.clientHeight;
  if (max <= NAV_DELTA * 2 || y <= NAV_TOP_KEEP) {
    changeBottomMenu.value = true;
    navTrack.last = navTrack.anchor = Math.max(0, y);
    navTrack.dir = 0;
    return;
  }
  if (y > max) return;
  if (y >= max - 2) {
    changeBottomMenu.value = true;
    navTrack.last = navTrack.anchor = y;
    navTrack.dir = 0;
    return;
  }
  const dir = y > navTrack.last ? 1 : y < navTrack.last ? -1 : 0;
  if (dir === 0) return;
  if (dir !== navTrack.dir) {
    navTrack.dir = dir;
    navTrack.anchor = navTrack.last;
  }
  if (dir > 0 && y - navTrack.anchor >= NAV_DELTA) changeBottomMenu.value = false;
  if (dir < 0 && navTrack.anchor - y >= NAV_DELTA) changeBottomMenu.value = true;
  navTrack.last = y;
};

const handleScroll = () => {
  updateBottomNav(scrollContainer.value);
  lastScrollY.value = scrollContainer.value?.scrollTop || 0;
};
const handleScroll3 = async (e) => {
  const target = scrollContainer3.value;
  const scrollTop = target.scrollTop; // 현재 스크롤 위치
  const scrollHeight = target.scrollHeight; // 전체 스크롤 높이
  const clientHeight = target.clientHeight; // 보이는 영역 높이

  if (scrollTop + clientHeight >= scrollHeight - 1) {
    pageIndex.value = pageIndex.value + 1;
    //pageIndex2.value = pageIndex2.value + 15;
    const more = await fetchNotices(pageIndex.value, searchNotice.value);

    notices.value.push(...more);
  }

  // 하단 탭: 본문과 같은 방식 (updateBottomNav)
  updateBottomNav(scrollContainer3.value);

  lastScrollY3.value = scrollContainer3.value.scrollTop;
};

const searchNotice = ref("");
/**
 *  그리드 검색어 세팅
 */

const searchword = (e) => {
  searchNotice.value = e;
};

const searchNow = async (e) => {
  pageIndex.value = 0;
  pageIndex2.value = 15;
  //comsole.log(searchNotice.value);
  const list = await fetchNotices(pageIndex.value, searchNotice.value);
  blnNoticeList.value = list.length == 0;
  notices.value = list;
};
const notices = ref([]);
/**
 * 	화면 Load시 실행 스크립트
 */

onMounted(async () => {
  initMobileTheme(); /* 저장된 밝게/어둡게 적용 */
  loadNoticeUnread();
  if (scrollContainer.value) {
    scrollContainer.value.addEventListener("scroll", handleScroll); // 스크롤 컨테이너에 이벤트 등록
    lastScrollY.value = scrollContainer.value.scrollTop;
  }
  if (scrollContainer3.value) {
    scrollContainer3.value.addEventListener("scroll", handleScroll3); // 스크롤 컨테이너에 이벤트 등록
    lastScrollY3.value = scrollContainer3.value.scrollTop;
  }
  if (scrollArea.value) {
    scrollArea.value.addEventListener("scroll", handleScroll2); // 스크롤 컨테이너에 이벤트 등록
    lastScrollY3.value = scrollArea.value.scrollTop;
  }

  store.state.inActiveBackGround = false;
});

onBeforeUnmount(() => {
  disposeMobileTheme(); /* 웹 화면으로 갈 때 테마 표시 해제 */
  if (scrollContainer.value) {
    scrollContainer.value.removeEventListener("scroll", handleScroll);
  }
  if (scrollContainer3.value) {
    scrollContainer3.value.removeEventListener("scroll", handleScroll3);
  }
});

// 컴포넌트가 마운트될 때 IntersectionObserver 설정

const changeSalesIconState = ref(true);
const changeIcon = ref(0);
const movePage = async (e, e2) => {
  //comsole.log(e2);
  //store.state.mobileSelectProgName = e2;

  const checkSession = await insertMobilePageLog({
    strUrl: e2,
    lngProgramID: e,
  });

  store.dispatch("saveMobileProgName", e2);
  changeIcon.value = 0;
  personal.value = false;
  order.value = false;
  changeSalesIconState.value = !changeSalesIconState.value;
  notice.value = false;
  router.push(`/m/${e}`);
};
</script>

<style scoped>
/* 주소창이 접히고 펴질 때 높이가 흔들리지 않도록 dvh 사용 (미지원 브라우저는 vh) */
.m-vh {
  height: 100vh;
  height: 100dvh;
}

.m-panel {
  min-height: 100%;
  padding: 4.2rem 0.75rem calc(5.5rem + env(safe-area-inset-bottom, 0px));
  background: var(--m-bg, #f8fafc);
  -webkit-tap-highlight-color: transparent;
}

.m-empty {
  padding: 4rem 1rem;
  text-align: center;
  font-size: calc(0.875rem * var(--m-fs, 1));
  color: var(--m-text-4, #94a3b8);
}

.m-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.m-notice,
.m-menu {
  border: 1px solid var(--m-border, #e2e8f0);
  border-radius: 1rem;
  background: var(--m-surface, #fff);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.04);
}

.m-notice {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.5rem;
  padding: 0.9rem 1rem;
  text-align: left;
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color 0.15s ease;
}

.m-notice:active,
.m-menu:active {
  background: var(--m-surface-2, #eef2f7);
}

.m-notice-main {
  flex: 1;
  min-width: 0;
}

.m-notice.is-read .m-notice-main {
  opacity: 0.55;
}

.m-chevron {
  flex-shrink: 0;
  color: var(--m-text-4, #cbd5e1);
  font-size: calc(0.75rem * var(--m-fs, 1));
}

.m-notice-title {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: calc(0.95rem * var(--m-fs, 1));
  font-weight: 700;
  color: var(--m-text, #0f172a);
}

.m-notice-text {
  min-width: 0;
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.m-badge {
  flex-shrink: 0;
  padding: 0.05rem 0.4rem;
  border-radius: 999px;
  background: #ea580c; /* 중요 = 주황. 빨강은 유형 긴급에만 */
  color: #fff;
  font-size: calc(0.65rem * var(--m-fs, 1));
}
.m-badge--top {
  background: #64748b;
}
/* 안 읽은 새 공지 N: 제목 뒤 */
.m-new-badge--notice {
  flex-shrink: 0;
  margin-left: 0;
  margin-right: 0;
}

/* 2026-12-10 공지 목록 위: 정렬 탭 + 검색 결과 줄 (스크롤해도 위에 붙어 있게) */
.m-notice-tools {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--m-bg, #f8fafc);
}
.m-sort-tabs {
  display: flex;
  padding: 0 0.75rem;
  border-bottom: 1px solid var(--m-border, #e2e8f0);
}
.m-sort-tab {
  height: 2.6rem;
  margin-right: 1.25rem;
  border-bottom: 2px solid transparent;
  font-size: calc(0.9rem * var(--m-fs, 1));
  font-weight: 500;
  color: var(--m-text-3, #64748b);
}
.m-sort-tab.is-on {
  border-bottom-color: var(--m-text, #0f172a);
  font-weight: 700;
  color: var(--m-text, #0f172a);
}
.m-notice-note {
  padding: 0.4rem 0.75rem 0;
  font-size: calc(0.75rem * var(--m-fs, 1));
  color: #b45309;
}
.m-notice-result {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid var(--m-border, #e2e8f0);
}
.m-notice-result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.m-notice-result-word {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: calc(0.9rem * var(--m-fs, 1));
  color: var(--m-text, #0f172a);
}
.m-notice-result-clear {
  flex-shrink: 0;
  height: 1.9rem;
  padding: 0 0.7rem;
  border: 1px solid var(--m-border, #cbd5e1);
  border-radius: 999px;
  background: var(--m-surface, #fff);
  font-size: calc(0.8rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
}
.m-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.m-chip {
  height: 1.9rem;
  padding: 0 0.8rem;
  border: 1px solid var(--m-border, #cbd5e1);
  border-radius: 999px;
  background: var(--m-surface, #fff);
  color: var(--m-text, #0f172a);
  font-size: calc(0.8rem * var(--m-fs, 1));
}
.m-chip.is-on {
  border-color: #0b5cad;
  background: #0b5cad;
  color: #fff;
  font-weight: 600;
}
/* 공지사항 개편(20261211) 때 빠진 스타일 복구: 공지 목록 보조 글, 매출조회·발주관리 목록 버튼, 공지 상세 */
.m-notice-meta {
  margin-top: 0.35rem;
  font-size: calc(0.75rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
}

.m-notice-sub {
  margin-top: 0.15rem;
  font-size: calc(0.7rem * var(--m-fs, 1));
  color: var(--m-text-4, #94a3b8);
}

.m-menu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 3.5rem;
  padding: 0.95rem 1rem;
  color: var(--m-text, #1e293b);
  font-size: calc(0.95rem * var(--m-fs, 1));
  font-weight: 600;
  text-align: left;
  touch-action: manipulation;
  transition: background-color 0.15s ease;
}

.m-menu svg {
  color: var(--m-text-4, #cbd5e1);
  font-size: calc(0.75rem * var(--m-fs, 1));
}

.m-detail {
  min-height: 100%;
  padding: 4.2rem 0 5.5rem;
  background: var(--m-bg, #f8fafc);
}

.m-detail h1 {
  padding: 0.25rem 1.1rem 0.6rem;
  font-size: calc(1.25rem * var(--m-fs, 1));
  font-weight: 800;
  color: var(--m-text, #0f172a);
  text-align: left;
}

.m-detail-meta {
  padding: 0 1.1rem 0.9rem;
  font-size: calc(0.8rem * var(--m-fs, 1));
  color: var(--m-text-3, #64748b);
  text-align: left;
}

.m-detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.25rem;
}

.m-attach {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.35rem;
  min-height: 2.75rem;
  padding: 0 0.875rem;
  border-radius: 999px;
  background: var(--m-accent-weak, #eff4ff);
  color: var(--m-accent, #2563eb);
  font-size: calc(0.8125rem * var(--m-fs, 1));
  font-weight: 700;
  touch-action: manipulation;
  transition: background-color 0.15s ease;
}

.m-attach:active {
  background: var(--m-accent-weak, #dbe7ff);
}

/* 첨부 파일이 없을 때: 누를 수 없는 상태로 보이게 */
.m-attach.is-none {
  background: var(--m-surface-2, #f1f5f9);
  color: var(--m-text-4, #94a3b8);
}

/* 첨부 여러 개일 때 펼치는 파일 이름 목록 */
.m-attach-list {
  margin: 0.5rem 0 0;
  padding: 0.25rem 0;
  list-style: none;
  border-top: 1px solid var(--m-border, #e2e8f0);
}
.m-attach-list li + li {
  border-top: 1px dashed var(--m-border, #e2e8f0);
}
.m-attach-list a {
  display: block;
  padding: 0.5rem 0.25rem;
  color: var(--m-primary, #2563eb);
  font-size: 0.875rem;
  text-decoration: underline;
  overflow-wrap: anywhere;
}

.m-detail-body {
  min-height: 24rem;
  margin: 0 0.75rem;
  padding: 1rem;
  border: 1px solid var(--m-border, #e2e8f0);
  border-radius: 1rem;
  background: var(--m-surface, #fff);
  color: var(--m-text-2, #334155);
  font-size: calc(0.9375rem * var(--m-fs, 1));
  line-height: 1.6;
  text-align: left;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

/* 공지 본문 안의 이미지·표가 화면 밖으로 넘치지 않게 */
.m-detail-body :deep(img),
.m-detail-body :deep(video) {
  max-width: 100%;
  height: auto;
}

.m-detail-body :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
}

@media (prefers-reduced-motion: reduce) {
  .m-notice,
  .m-menu,
  .m-attach {
    transition: none;
  }
}
</style>
