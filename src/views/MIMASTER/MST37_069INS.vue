/*--############################################################################
# Filename : MST37_069INS.vue                                                  
# Description : 마스터관리 > 메뉴 마스터 > 특별단가 등록                       
# Date :2025-05-26                                                             
# Author : 권맑음                     
################################################################################*/
<template>
  <!-- 조회조건 -->
  <div class="h-full" @click="handleParentClick">
    <div class="flex justify-between items-center w-full overflow-y-hidden">
      <PageName></PageName>

      <div class="flex justify-center mr-9 space-x-2 pr-5">
        <button @click="searchButton" class="button search md:w-auto w-14">
          조회
        </button>
        <button @click="addButton" class="button new md:w-auto w-14">
          <!-- 여기서부터 -->
          신규
        </button>
        <button @click="deleteButton" class="button delete md:w-auto w-14">
          <!-- 여기서부터 -->
          삭제
        </button>
        <button @click="saveButton" class="button save md:w-auto w-14">
          <!-- 여기서부터 -->
          저장
        </button>

        <button @click="excelButton" class="button excel w-auto excel">
          엑셀
        </button>
      </div>
    </div>

    <!-- 조회 영역: 6열×2행 — 좌·우 여백 동일(기존 px-12 의 약 2배: px-24) -->
    <div
      class="z-10 mt-3 w-full overflow-x-auto rounded-lg bg-gray-200 px-24 py-4">
      <div class="w-full min-w-0">
        <div
          class="grid w-full min-w-0 grid-cols-1 gap-x-5 gap-y-3 md:min-w-[52rem] md:grid-cols-[3.5rem_minmax(0,max-content)_auto_minmax(1.5rem,1fr)_minmax(6.25rem,auto)_minmax(10rem,1fr)] md:items-center">
          <!-- 1행 1열: 적용일 -->
          <span
            class="flex w-full items-center justify-center text-base font-semibold leading-none text-gray-900 md:w-[3.5rem] md:shrink-0">
            적용일
          </span>
          <!-- 1행 2열: 시작~종료 -->
          <div class="min-w-0 overflow-x-auto [scrollbar-width:thin] md:max-w-full">
            <Datepicker2
              omit-main-label
              filter-bar-align
              :mainName="'적용일'"
              :initToday="1"
              @startDate="startDate"
              :disableAll="disableAll"
              @endDate="endDate"
              @excelDate="excelDate"></Datepicker2>
          </div>
          <!-- 1행 3열: 체크(날짜 옆) -->
          <label
            for="cond"
            class="flex shrink-0 cursor-pointer items-center gap-x-1 whitespace-nowrap text-base font-semibold leading-none text-gray-900">
            <input type="checkbox" id="cond" v-model="cond20" />
            적용일 제외 하기
          </label>
          <!-- 1행 4열: 가변 여백(전체 폭에서만 커짐) -->
          <div class="hidden min-h-0 md:block" aria-hidden="true"></div>
          <!-- 1행 5열: 메뉴서브그룹 -->
          <span
            class="flex w-full items-center justify-center text-base font-semibold leading-none text-gray-900 md:min-w-[6.25rem]">
            메뉴서브그룹
          </span>
          <!-- 1행 6열: 콤보 -->
          <select id="mst37-subgroup" class="h-8 min-w-0 w-full" v-model="selectedSubGroup">
            <option value="0">전체</option>
            <option :value="i.lngCode" v-for="i in MultiSubList" :key="i.lngCode">
              {{ i.strName }}
            </option>
          </select>

          <!-- 2행 1열: 매장 -->
          <span
            class="flex w-full items-center justify-center text-base font-semibold leading-none text-gray-900 md:w-[3.5rem] md:shrink-0">
            매장
          </span>
          <!-- 2행 2열: 매장 콤보 -->
          <div class="shrink-0 min-w-[18rem] max-w-full">
            <PickStoreRenew
              compact
              omit-main-label
              main-name="매장"
              :hideit="false"
              :hideit2="false"
              :disableStore="disableStore"
              @lngStoreGroup="lngStoreGroup"
              @lngStoreCode="lngStoreCode"></PickStoreRenew>
          </div>
          <!-- 2행 3열: 라디오(콤보 옆) -->
          <div
            class="flex min-w-0 flex-col gap-1 text-left text-base font-semibold leading-none text-gray-900">
            <label for="cond3" class="flex cursor-pointer items-center gap-x-2">
              <input type="radio" id="cond3" v-model="cond3" value="0" />
              전체
            </label>
            <label for="cond4" class="flex cursor-pointer items-center gap-x-2 leading-snug">
              <input type="radio" id="cond4" v-model="cond3" value="1" />
              전 매장이 적용된 특별단가
            </label>
          </div>
          <!-- 2행 4열: 가변 여백 -->
          <div class="hidden min-h-0 md:block" aria-hidden="true"></div>
          <!-- 2행 5열: 메뉴명 -->
          <span
            class="flex w-full items-center justify-center text-base font-semibold leading-none text-gray-900 md:min-w-[6.25rem]">
            메뉴명
          </span>
          <!-- 2행 6열: 입력 -->
          <input type="text" class="h-8 min-w-0 w-full" v-model="cond2" />
        </div>
      </div>
    </div>
    <!-- 조회조건 -->
    <!-- 그리드 영역 -->
    <div class="w-full h-[77%]">
      <div class="text-base font-semibold text-red-500">
        ※[특별 단가] 클릭 후 수정가능
      </div>
      <Realgrid
        :progname="'MST37_069INS_VUE'"
        :progid="1"
        :rowData="rowData"
        :reload="reload"
        :setStateBar="false"
        :documentTitle="'MST37_069INS'"
        :documentSubTitle="documentSubTitle"
        :rowStateeditable="false"
        :showCheckBar="false"
        :checkRenderEditable="true"
        :checkRowAuto="false"
        :checkRowAuto2="true"
        :checkRowAuto2Col="'checkbox'"
        :editableColId="'lngSpecialPrice,dtmDateTo'"
        :changeNow3="changeNow"
        :changeRow="changeRow"
        :changeColid="changeColid"
        :changeValue2="changeValue2"
        :selectionStyle="'block'"
        @checkedRowIndex="checkedRowIndex"
        @updatedRowData="updatedRowData"
        @allStateRows="allStateRows"
        :getRowChanged="getRowChanged"
        :exporttoExcel="exportExcel">
      </Realgrid>
    </div>
  </div>
  <!-- 신규등록 팝업 -->
  <div
    v-if="openPopUp"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div class="mst069-modal">
      <div class="mst069-modal__header">
        <h2 class="mst069-modal__title">특별단가 신규등록</h2>
        <button type="button" class="mst069-modal__close" title="닫기" @click="closePopUp2">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <div class="mst069-modal__body">
        <!-- 적용일 -->
        <div class="mst069-field">
          <div class="mst069-field__label">적용일 <span class="mst069-req">*</span></div>
          <div class="mst069-field__value">
            <Datepicker2
              :mainName="'적용일'"
              :omitMainLabel="true"
              :filterBarAlign="true"
              :initToday="1"
              @endDate="endDate2"
              @startDate="startDate2"></Datepicker2>
          </div>
        </div>

        <!-- 적용매장 -->
        <div class="mst069-field">
          <div class="mst069-field__label">적용매장 <span class="mst069-req">*</span></div>
          <div class="mst069-field__value">
            <select
              class="mst069-input w-32"
              v-model="selectedType"
              :disabled="disableStoreSection">
              <option value="0">매장별 메뉴</option>
              <option value="1">공통 메뉴</option>
            </select>
            <input
              type="text"
              class="mst069-input w-28"
              placeholder="매장코드"
              v-model="cond6"
              :disabled="disableStoreSection" />
            <input
              type="text"
              class="mst069-input flex-1 min-w-0"
              placeholder="매장명"
              v-model="cond7"
              :disabled="disableStoreSection" />
            <button
              type="button"
              class="mst069-find"
              @click="openStore"
              :disabled="disableStoreSection">
              매장선택
            </button>
          </div>
        </div>

        <!-- 메뉴 -->
        <div class="mst069-field">
          <div class="mst069-field__label">메뉴 <span class="mst069-req">*</span></div>
          <div class="mst069-field__value">
            <input
              type="text"
              class="mst069-input w-28"
              placeholder="메뉴코드"
              v-model="cond11"
              disabled />
            <input
              type="text"
              class="mst069-input flex-1 min-w-0"
              placeholder="메뉴명"
              v-model="cond12"
              disabled />
            <button type="button" class="mst069-find" @click="openMenu">메뉴선택</button>
          </div>
        </div>

        <!-- 특별단가 -->
        <div class="mst069-field mst069-field--top">
          <div class="mst069-field__label">특별단가 <span class="mst069-req">*</span></div>
          <div class="mst069-field__value mst069-field__value--col">
            <label class="mst069-option" :class="{ 'is-on': cond5 == '0' }">
              <input type="radio" v-model="cond5" value="0" />
              <span class="mst069-option__name">금액 입력</span>
              <input
                type="number"
                class="mst069-input w-40 text-right"
                placeholder="0"
                :disabled="cond5 == '1'"
                v-model="cond13" />
              <span>원</span>
            </label>
            <label class="mst069-option" :class="{ 'is-on': cond5 == '1' }">
              <input type="radio" v-model="cond5" value="1" />
              <span class="mst069-option__name">기준단가의</span>
              <input
                type="number"
                class="mst069-input w-20 text-right"
                v-model="cond14"
                :disabled="cond5 == '0'" />
              <span>%,</span>
              <input
                type="number"
                class="mst069-input w-16 text-right"
                v-model="cond15"
                :disabled="cond5 == '0'" />
              <span>자리에서</span>
              <select
                class="mst069-input w-24"
                v-model="cond16"
                :disabled="cond5 == '0'">
                <option value="1">절사</option>
                <option value="2">반올림</option>
                <option value="3">올림</option>
              </select>
              <span class="mst069-hint">
                자리 0 = 원 단위, 1 = 일의 자리에서(10원 단위), 2 = 십의 자리에서(100원 단위)
              </span>
            </label>
          </div>
        </div>
      </div>

      <div class="mst069-modal__footer">
        <button type="button" class="mst069-btn" @click="closePopUp2">닫기</button>
        <button type="button" class="mst069-btn mst069-btn--primary" @click="addNewSpecial">저장</button>
      </div>
    </div>
  </div>

  <div
    v-if="confirmPopUp"
    class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60]">
    <div
      class="bg-white rounded-lg shadow-lg w-[35vw] h-[60vh] p-4 text-center justify-center items-center">
      <div class="flex justify-between p-4">
        <div class="ml-5">
          <label for="cond9"
            ><input type="checkbox" id="cond9" v-model="cond9" />선택매장
            보기</label
          >
        </div>
        <div class="space-x-3">
          <button class="whitebutton" @click="setStore">확인</button>
          <button class="whitebutton" @click="confirmPopUp = false">
            닫기
          </button>
        </div>
      </div>
      <div>
        매장검색 :
        <input
          type="text"
          class="border pl-1"
          @input="searchStore"
          v-model="cond8" />
      </div>
      <div class="w-[30vw] h-[40vh] flex justify-center ml-7 mt-5">
        <Realgrid
          :progname="'MST37_069INS_VUE'"
          :progid="2"
          :rowData="rowData2"
          :searchWord3="cond8"
          :searchColId="'lngStoreCode,strName'"
          :activeSearchSpecial="true"
          :excludeCheck="excludeCheck"
          :showCheckBar="true"
          :setStateBar="false"
          :checkRenderEditable="false"
          :hideColumnsId="['checkbox']"
          @checkedRowData="checkedRowData2"
          :searchSpecialCond="searchSpecialCond"
          :searchSpecialCond2="`(value = '1')`"
          :searchSpecialColId="['checkbox']">
        </Realgrid>
      </div>
    </div>
  </div>

  <div
    v-if="confirmPopUp2"
    class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[60]">
    <div
      class="bg-white rounded-lg shadow-lg w-[35vw] h-[60vh] p-4 text-center justify-center items-center">
      <div class="flex justify-between p-4">
        <div class="ml-5">
          <label for="cond10"
            ><input type="checkbox" v-model="cond10" id="cond10" />선택메뉴
            보기</label
          >
        </div>
        <div class="space-x-3">
          <button class="whitebutton" @click="setMenu">확인</button>
          <button class="whitebutton" @click="confirmPopUp2 = false">
            닫기
          </button>
        </div>
      </div>
      <div class="flex ml-10 space-x-2">
        <!-- <div class="text-nowrap">
          메뉴그룹
          <select name="" id="" class="w-32 border">
            <option value="" v-for="i in MenuGroupList"></option>
          </select>
        </div> -->
        <div>
          메뉴검색 :
          <input
            type="text"
            class="border pl-1"
            v-model="searchWord3"
            @input="setSearchWord" />
        </div>
      </div>
      <div class="w-[32vw] h-[40vh] flex justify-center ml-5 mt-5">
        <Realgrid
          :progname="'MST37_069INS_VUE'"
          :progid="3"
          :rowData="rowData3"
          :hideColumnsId="['checkbox']"
          :showCheckBar="true"
          :searchWord3="searchWord3"
          :searchColId="'lngCode,strName'"
          :setStateBar="false"
          @checkedRowData="checkedRowData3"
          :activeSearchSpecial="true"
          :searchSpecialCond="!cond10"
          :searchSpecialCond2="`(value = '1')`"
          :searchSpecialColId="['checkbox']">
        </Realgrid>
      </div>
    </div>
  </div>

  <div
    v-if="openPopUp2"
    class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-[70]">
    <div
      class="bg-white rounded-lg shadow-lg w-[70vw] h-[60vh] p-4 text-center justify-center items-center">
      <div class="flex justify-end p-4">
        <div class="space-x-3">
          <button class="whitebutton" @click="saveButton2">적용</button>
          <button class="whitebutton" @click="openPopUp2 = false">닫기</button>
        </div>
      </div>

      <div class="w-[65vw] h-[40vh] flex justify-center ml-5 mt-5">
        <Realgrid
          :progname="'MST37_069INS_VUE'"
          :progid="4"
          :rowData="rowData4"
          :selectionStyle="'block'"
          :hideColumnsId="['checkbox']"
          :setStateBar="false"
          :checkRenderEditable="true"
          :rowStateeditable="false"
          :checkonlyone="true"
          @updatedRowData="updatedRowData2"
          @checkedRowData="checkedRowData4">
        </Realgrid>
      </div>
    </div>
  </div>

  <!-- 그리드 영역 -->
</template>

<script setup>
import { getStoreList } from "@/api/common";
import {
  deleteSpecialPrices,
  getMenuList2,
  getMenuStoreList,
  getSpecialPriceList,
  getSubGroup2,
  overLapCheck,
  saveExceptionSpecialPrice,
  updateMultiPrice,
} from "@/api/master";
import Datepicker2 from "@/components/Datepicker2.vue";
/**
 *  매출 일자 세팅 컴포넌트
 *  */

/**
 *  페이지명 자동 입력 컴포넌트
 *  */

import PageName from "@/components/pageName.vue";
import PickStoreRenew from "@/components/pickStoreRenew.vue";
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

import { formatLocalDate, insertPageLog } from "@/customFunc/customFunc";
import Swal from "sweetalert2";
/**
 *  경고창 호출 라이브러리
 *  */

/*
 * 공통 표준  Function
 */

import { onMounted, ref, watch } from "vue";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";
/**
 * 	화면 Load시 실행 스크립트
 */

const rowData3 = ref([]);
const rowData4 = ref([]);
const MenuGroupList = ref([]);
const cond10 = ref(false);
onMounted(async () => {
  const pageLog = await insertPageLog(store.state.activeTab2);

  const userGroup = store.state.storeGroup[0].lngStoreGroup;
  const res = await getMenuStoreList(userGroup);
  GroupList.value = res.data.List;
  reload.value = !reload.value;

  const res2 = await getStoreList(userGroup, 0);
  ////console.log(res2);

  rowData2.value = res2.data.store.map((item) => ({
    ...item,
    checkbox: false,
  }));

  const res3 = await getMenuList2(userGroup, selectedStores.value);
  ////console.log(res3);
  rowData3.value = res3.data.List;

  // const res4 = await getMenuGroupList(userGroup, 0, 0);
  // ////console.log(res4);
  // MenuGroupList.value = res4.data.List;
  // const res2 = await getMultiGroup(userGroup);

  // MultiGroupList.value = res2.data.List;
  const res4 = await getSubGroup2(userGroup, selectedStores.value);

  MultiSubList.value = res4.data.List;
});

const cond8 = ref("");
const searchWord3 = ref("");
const cond9 = ref(false);
const cond12 = ref("");
const cond11 = ref("");

const setSearchWord = (e) => {
  searchWord3.value = e.target.value;
};
const excludeCheck = ref(true);
watch(cond9, () => {
  searchSpecialCond.value = !cond9.value;
});
const searchStore = (e) => {
  cond8.value = e.target.value;
};
const selectedType = ref(0);

watch(selectedType, () => {
  if (selectedType.value == 0) {
    excludeCheck.value = true;
  } else {
    excludeCheck.value = false;
  }
});
const disableStore = ref(false);
const reload = ref(false);
const rowData = ref([]);
const rowData2 = ref([]);
const afterSearch = ref(false);
const GroupList = ref([]);
const cond = ref(false);
const cond2 = ref("");
const cond3 = ref("0");
const cond4 = ref("0");
const cond5 = ref("0");
const cond6 = ref("");
const cond7 = ref("");

const cond13 = ref("");
const cond14 = ref("0");
const cond15 = ref("0");
const cond16 = ref("2");
const cond20 = ref(false);

const disableAll = ref(false);
watch(cond20, () => {
  disableAll.value = cond20.value;
  ////console.log(cond20.value);
});
const store = useStore();
const MultiSubList = ref([]);
const selectedSubGroup = ref(0);
const MultiGroupList = ref([]);
const selectedMultiGroup = ref(0);
const datepicker = ref(null);
const closePopUp = ref(false);
const searchType = ref("0");
const confirmPopUp = ref(false);
const confirmPopUp2 = ref(false);
const selectedSubCode = ref(0);

const searchSpecialCond = ref(false);
const openStore = (e) => {
  confirmPopUp.value = true;
};
const openMenu = (e) => {
  confirmPopUp2.value = true;
};
const subCode = (e) => {
  selectedSubCode.value = e;
};
const selectedMainCode = ref(0);
const mainCode = (e) => {
  selectedMainCode.value = e;
};

const checkedDatas = ref([]);
const forDeleteDatas = ref([]);
// const checkedRowData = (e) => {
//   ////console.log(e);
//   checkedDatas.value = e.map((item) => item.lngMenuPrice);
//   ////console.log(checkedDatas.value);

//   forDeleteDatas.value = e.map((item) => item.lngMenuSpecialPriceCode);
// };

const checkedDatas2 = ref([]);
const checkedRowData2 = (e) => {
  checkedDatas2.value = e;
  ////console.log(e);
};
const checkedDatas3 = ref([]);
const checkedRowData3 = (e) => {
  checkedDatas3.value = e;
};
const checkedRowData4 = (e) => {
  //checkedDatas3.value = e;
  ////console.log(e);
};
const checkedIndexs = ref([]);
const checkedRowIndex = (e) => {
  checkedIndexs.value = e;
  // ////console.log(e);
};

const updateRowData = ref([]);
const updateRowData2 = ref([]);
const updatedRowData = (e) => {
  ////console.log(e);
  updateRowData.value = e;

  forDeleteDatas.value = e
    .filter((item) => item.checkbox == true)
    .map((item) => item.lngMenuSpecialPriceCode);
};
const updatedRowData2 = (e) => {
  updateRowData2.value = e;
};

const getRowChanged = ref(false);
const updatedRows = ref([]);
const allStateRows = (e) => {
  updatedRows.value = e.updated;
};

const changeNow = ref(false);
const changeValue2 = ref("");
const changeColid = ref("lngMultiPrice");
const changeRow = ref(0);

const setMenu = (e) => {
  if (checkedDatas3.value.length == 0) {
    cond11.value = "";
    cond12.value = "";
  } else {
    cond11.value = checkedDatas3.value[checkedDatas3.value.length - 1].lngCode;
    cond12.value =
      checkedDatas3.value[checkedDatas3.value.length - 1].strName +
      "외" +
      (checkedDatas3.value.length - 1) +
      "건";
  }

  confirmPopUp2.value = false;
};

/**
 * 신규등록 팝업에서 고른 매장 목록.
 * 매장 계정(lngPositionType '0')은 매장 선택 팝업을 거치지 않고 cond6 에 자기 매장만 들어오므로 그 값을 쓴다.
 */
const getPopupStores = () => {
  if (checkedDatas2.value.length > 0) {
    return checkedDatas2.value.map((s) => String(s.lngStoreCode));
  }
  if (cond6.value !== "" && cond6.value != null) {
    return [String(cond6.value)];
  }
  return [];
};

/**
 * 기준단가 × % 를 "N자리에서 절사/반올림/올림" 으로 맞춤.
 * 자리: 0 = 원 단위(소수점만 정리), 1 = 일의 자리에서(→ 10원 단위), 2 = 십의 자리에서(→ 100원 단위) …
 * 방식: 1 절사, 2 반올림, 3 올림
 */
const calcRatePrice = (basePrice, rate, digit, mode) => {
  const raw = (Number(basePrice) * Number(rate)) / 100;
  const d = Math.max(0, Math.floor(Number(digit) || 0));
  const unit = Math.pow(10, d);
  // 부동소수 오차 제거 (예: 0.1 * 3 = 0.30000000000000004)
  const v = Math.round((raw / unit) * 1e6) / 1e6;
  let r;
  if (String(mode) === "1") r = Math.floor(v);
  else if (String(mode) === "3") r = Math.ceil(v);
  else r = Math.round(v);
  return r * unit;
};

/**
 * 저장할 (매장, 메뉴, 단가) 목록. 매장 바깥 · 메뉴 안쪽 순서.
 * 실패 시 { error } 를 돌려준다.
 */
const buildSpecialRows = () => {
  const stores = getPopupStores();
  const menus = checkedDatas3.value;
  if (stores.length === 0) return { error: "매장을 선택해주세요." };
  if (menus.length === 0) return { error: "메뉴를 선택해주세요." };

  const rows = [];
  for (let s = 0; s < stores.length; s++) {
    for (let m = 0; m < menus.length; m++) {
      const menu = menus[m];
      let price;
      if (String(cond5.value) === "0") {
        price = Number(cond13.value);
      } else {
        const found = rowData3.value.find((item) => String(item.lngCode) === String(menu.lngCode));
        const base = found ? found.lngPrice : menu.lngPrice;
        if (base === undefined || base === null || base === "") {
          return { error: `기준단가를 찾을 수 없는 메뉴가 있습니다. (${menu.strName || menu.lngCode})` };
        }
        price = calcRatePrice(base, cond14.value, cond15.value, cond16.value);
      }
      rows.push({ store: stores[s], menu: String(menu.lngCode), price });
    }
  }
  return { rows };
};

const validateSpecialInput = () => {
  if (cond6.value === "" || cond6.value == null) return "매장을 선택해주세요.";
  if (cond11.value === "" || cond11.value == null) return "메뉴를 선택해주세요.";
  if (!startdate2.value || !enddate2.value) return "적용일을 선택해주세요.";
  if (startdate2.value > enddate2.value) return "적용 종료일이 시작일보다 빠릅니다.";
  if (String(cond5.value) === "0") {
    if (cond13.value === "" || cond13.value == null) return "특별단가를 입력해주세요.";
    if (isNaN(Number(cond13.value)) || Number(cond13.value) < 0) return "특별단가는 0 이상 숫자로 입력해주세요.";
  } else {
    if (cond14.value === "" || isNaN(Number(cond14.value)) || Number(cond14.value) <= 0) {
      return "기준단가 % 를 0보다 큰 숫자로 입력해주세요.";
    }
    if (cond15.value !== "" && (isNaN(Number(cond15.value)) || Number(cond15.value) < 0)) {
      return "자리 수는 0 이상 숫자로 입력해주세요.";
    }
  }
  return "";
};

const warn = (text) =>
  Swal.fire({ title: "경고", text, icon: "warning", confirmButtonText: "확인" });

const resetNewPopup = () => {
  openPopUp.value = false;
  confirmPopUp.value = false;
  confirmPopUp2.value = false;
  openPopUp2.value = false;

  selectedType.value = "0";
  cond6.value = "";
  cond7.value = "";
  cond11.value = "";
  cond12.value = "";
  cond13.value = "";
  cond5.value = "0";
  cond14.value = "0";
  cond15.value = "0";
  cond16.value = "2";
};

const addNewSpecial = async () => {
  const msg = validateSpecialInput();
  if (msg) {
    warn(msg);
    return;
  }
  const built = buildSpecialRows();
  if (built.error) {
    warn(built.error);
    return;
  }
  const rows = built.rows;

  try {
    store.state.loading = true;

    const chk = await overLapCheck(
      selectedGroup.value,
      rows.map((r) => r.menu).join(","),
      rows.map((r) => r.store).join(","),
      startdate2.value,
      enddate2.value
    );
    if (chk.data.RESULT_CD !== "00") {
      throw new Error("중복 확인 실패: " + (chk.data.RESULT_NM || ""));
    }
    const dupliarr = chk.data.List || [];
    if (dupliarr.length > 0) {
      store.state.loading = false;
      warn("중복된 특별단가 목록이 존재합니다.");
      rowData4.value = dupliarr;
      openPopUp2.value = true;
      return;
    }

    const res = await saveExceptionSpecialPrice(
      selectedGroup.value,
      rows.map((r) => r.store).join(","),
      rows.map((r) => r.menu).join(","),
      rows.map((r) => r.price).join(","),
      startdate2.value,
      enddate2.value,
      "",
      ""
    );
    if (res.data.RESULT_CD !== "00") {
      throw new Error(res.data.RESULT_NM || "저장 실패");
    }

    store.state.loading = false;
    Swal.fire({ title: "완료", text: "저장이 완료되었습니다.", icon: "success", confirmButtonText: "확인" });
    resetNewPopup();
    searchButton();
  } catch (error) {
    store.state.loading = false;
    // 실패하면 팝업과 입력값을 그대로 두어 다시 저장할 수 있게 함
    Swal.fire({
      title: "저장 실패",
      text: error && error.message ? error.message : String(error),
      icon: "error",
      confirmButtonText: "확인",
    });
  }
};

const startdate = ref("");
const enddate = ref("");
const startdate2 = ref("");
const enddate2 = ref("");
const endDate = (e) => {
  enddate.value = e;
};
const startDate = (e) => {
  startdate.value = e;
};
const endDate2 = (e) => {
  enddate2.value = e;
};
const startDate2 = (e) => {
  startdate2.value = e;
};

const setStore = (e) => {
  if (checkedDatas2.value.length == 0) {
    cond6.value = "";
    cond7.value = "";
  } else {
    cond6.value =
      checkedDatas2.value[checkedDatas2.value.length - 1].lngStoreCode;
    cond7.value =
      checkedDatas2.value[checkedDatas2.value.length - 1].strName +
      "외" +
      (checkedDatas2.value.length - 1) +
      "건";
  }
  confirmPopUp.value = false;
};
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

watch(cond3, () => {
  if (cond3.value == "0") {
    disableStore.value = false;
  } else {
    disableStore.value = true;
  }
  //disableStore.value = cond3.value;
});

const openPopUp = ref(false);
const openPopUp2 = ref(false);
const disableStoreSection = ref(false);
const addButton = () => {
  initPopUp();
  
  // store.state.userData.lngPositionType이 '0'일 때 처리
  if (store.state.userData.lngPositionType === '0') {
    selectedType.value = "0";
    // 실제 매장코드와 매장명 사용
    const storeCode = store.state.userData.lngPosition;
    const storeName = store.state.userData.strStoreName;
    cond6.value = storeCode;
    cond7.value = storeName + " 등 1건";
    disableStoreSection.value = true;
  } else {
    disableStoreSection.value = false;
  }
  
  openPopUp.value = !openPopUp.value;
};

const initPopUp = () => {
  selectedType.value = "0";
  cond7.value = "";
  cond6.value = "";
  cond11.value = "";
  cond12.value = "";
  cond13.value = "";
  cond15.value = "0";
  cond14.value = "0";
  cond5.value = "0";
  cond16.value = "2";
  disableStoreSection.value = false;
};
const closePopUp2 = () => {
  openPopUp.value = false;
};
/**
 *  조회 함수
 */

const searchButton = async () => {
  //   if (selectedStore.value == 0) {
  //     Swal.fire({
  //       title: "경고",
  //       text: "매장명을 먼저 선택하세요.",
  //       icon: "warning",
  //       confirmButtonText: "확인",
  //     });
  //     return;
  //   }
  try {
    store.state.loading = true;
    // initGrid();
    reload.value = !reload.value;
    let sd = "";
    let ed = "";
    if (disableAll.value == false) {
      sd = startdate.value;
      ed = enddate.value;
    }

    let sst = 0;
    if (cond3.value == 1) {
      sst = -1;
    } else {
      sst = selectedStores.value;
    }
    const res = await getSpecialPriceList(
      store.state.userData.lngStoreGroup,
      sd,
      ed,
      selectedSubGroup.value,
      cond2.value,
      sst
    );
    ////console.log(res);
    rowData.value = res.data.List;
    updateRowData.value = JSON.parse(JSON.stringify(res.data.List));
    afterSearch.value = true;
  } catch (error) {
    afterSearch.value = false;
    //comsole.log(error);
  } finally {
    store.state.loading = false;
  }
};

const deleteButton = async () => {
  if (forDeleteDatas.value.length == 0) {
    Swal.fire({
      title: "경고",
      text: "삭제할 대상이 존재하지 않습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  try {
    store.state.loading = true;
    const res = await deleteSpecialPrices(forDeleteDatas.value.join(","));

    ////console.log(res);

    Swal.fire({
      title: "성공",
      text: "삭제에 성공하였습니다.",
      icon: "success",
      confirmButtonText: "확인",
    });
  } catch (error) {
  } finally {
    store.state.loading = false;
    searchButton();
  }
};

const saveButton = async (e) => {
  try {
    store.state.loading = true;
    //const updateRowData.value
    updatedRows.value;

    let menucodes = [];
    let prices = [];
    for (let i = 0; i < updatedRows.value.length; i++) {
      menucodes.push(
        updateRowData.value[updatedRows.value[i]].lngMenuSpecialPriceCode
      );
    }

    for (let i = 0; i < updatedRows.value.length; i++) {
      prices.push(updateRowData.value[updatedRows.value[i]].lngSpecialPrice);
    }
    const res = await updateMultiPrice(
      menucodes.join(","),
      prices.join(","),
      updateRowData.value
        .filter((item, index) => updatedRows.value.includes(index))
        .map((item) => formatLocalDate(item.dtmDateTo))
        .join("\u200b")
    );

    console.log(res);

    Swal.fire({
      title: "성공",
      text: "저장하였습니다.",
      icon: "success",
      confirmButtonText: "확인",
    });
    store.state.loading = false;
  } catch (error) {
    ////console.log(error);
  } finally {
    store.state.loading = false;
    searchButton();
  }
};

const saveButton2 = async () => {
  const filtered = updateRowData2.value.filter(
    (item) => item.checkbox1 == true
  ).length;
  const filtered2 = updateRowData2.value.filter(
    (item) => item.checkbox2 == true
  ).length;

  if (filtered + filtered2 !== updateRowData2.value.length) {
    warn("예외처리 되지 않은 중복내용이 있어서 적용할 수 없습니다.");
    return;
  }

  // 신규 입력한 매장/메뉴/가격 조합 (addNewSpecial 과 같은 계산)
  const built = buildSpecialRows();
  if (built.error) {
    warn(built.error);
    return;
  }

  // 중복 목록에서 '적용'(checkbox1) · '무시'(checkbox2) 고른 매장/메뉴
  const applyRows = updateRowData2.value.filter((item) => item.checkbox1 == true);
  const ignoreRows = updateRowData2.value.filter((item) => item.checkbox2 == true);
  const keyOf = (store, menu) => String(store) + "," + String(menu);
  const applySet = new Set(applyRows.map((item) => keyOf(item.lngStoreCode, item.MenuCode)));
  const ignoreSet = new Set(ignoreRows.map((item) => keyOf(item.lngStoreCode, item.MenuCode)));

  // 적용·무시에 들어간 조합은 신규 입력에서 빼고 나머지만 새로 넣음 (기존 로직 유지)
  const rows = built.rows.filter((r) => {
    const key = keyOf(r.store, r.menu);
    return !applySet.has(key) && !ignoreSet.has(key);
  });

  const cond1 = applyRows.map((item) => item.lngStoreCode + "," + item.MenuCode + "|");
  const Cond2 = ignoreRows.map((item) => item.lngStoreCode + "," + item.MenuCode + "|");

  try {
    store.state.loading = true;
    const res = await saveExceptionSpecialPrice(
      selectedGroup.value,
      rows.map((r) => r.store).join(","),
      rows.map((r) => r.menu).join(","),
      rows.map((r) => r.price).join(","),
      startdate2.value,
      enddate2.value,
      cond1.join(","),
      Cond2.join(",")
    );
    if (res.data.RESULT_CD !== "00") {
      throw new Error(res.data.RESULT_NM || "저장 실패");
    }

    store.state.loading = false;
    Swal.fire({ title: "성공", text: "저장이 완료되었습니다.", icon: "success", confirmButtonText: "확인" });
    resetNewPopup();
    searchButton();
  } catch (error) {
    store.state.loading = false;
    Swal.fire({
      title: "저장 실패",
      text: error && error.message ? error.message : String(error),
      icon: "error",
      confirmButtonText: "확인",
    });
  }
};

/* 매장 컴포넌트 관련 함수 */
const selectedGroup = ref();
const selectedStores = ref();
const selectedStore = ref(0);
const selectedStoreAttrs = ref();

/**
 * 페이지 매장 코드 세팅
 */

const lngStoreCode = async (e) => {
  initGrid();
  selectedStores.value = e;
  // ////console.log(e);
};
const lngStoreGroup = async (e) => {
  //initGrid();
  selectedGroup.value = e;
  ////console.log(e);
};

/**
 * 그리드 초기화
 */

const initGrid = () => {
  if (rowData.value.length > 0) {
    rowData.value = [];
  }
  cond.value = "";
};

watch([selectedSubGroup, selectedMultiGroup, selectedStore], () => {
  initGrid();
});

//엑셀 버튼 처리 함수
const exportExcel = ref(false);
/**
 * 엑셀 내보내기 함수
 */

const excelButton = () => {
  let storeNm;
  if (selectedStore.value == 0) {
    storeNm = "선택";
  } else {
    storeNm = GroupList.value.filter(
      (item) => item.lngStoreCode == selectedStore.value
    )[0].strStoreName;
  }

  let storeGroup;
  if (selectedStore.value == 0) {
    storeGroup = "전체";
  } else {
    storeGroup = MultiGroupList.value.filter(
      (item) => item.lngCode == selectedMultiGroup.value
    )[0].strName;
  }

  let menuSubGroup;
  if (selectedStore.value == 0) {
    menuSubGroup = "전체";
  } else {
    menuSubGroup = MultiSubList.value.filter(
      (item) => item.lngCode == selectedSubGroup.value
    )[0].strName;
  }

  documentSubTitle.value =
    selectedExcelDate.value +
    "\n" +
    "매장명 : " +
    storeNm +
    "\n" +
    "멀티단가그룹 : " +
    storeGroup +
    "\n" +
    "메뉴서브그룹 : " +
    menuSubGroup;

  //documentSubTitle.value += "\n";
  exportExcel.value = !exportExcel.value;
};

// 엑셀 추출
const documentSubTitle = ref("");
const selectedExcelList = ref("");
const selectedExcelDate = ref("");

const selectedExcelStore = ref("");
/**
 * 엑셀용 매장 세팅 함수
 */

const excelStore = (e) => {
  selectedExcelStore.value = "매장명 : " + e;
  //comsole.log(e);
};
const excelDate = (e) => {
  selectedExcelDate.value = e;
  //comsole.log(e);
};

watch(selectedStores, async () => {
  //const userGroup = store.state.storeGroup[0].lngStoreGroup;
  const res4 = await getSubGroup2(selectedGroup.value, selectedStores.value);

  MultiSubList.value = res4.data.List;
});
</script>

<style scoped>
/* 신규등록 팝업 */
.mst069-modal {
  width: min(720px, 94vw);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.75rem;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25);
  overflow: hidden;
}
.mst069-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e7eb;
}
.mst069-modal__title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #111827;
}
.mst069-modal__close {
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem;
  color: #6b7280;
}
.mst069-modal__close:hover {
  background: #f3f4f6;
  color: #111827;
}
.mst069-modal__close svg {
  width: 1.1rem;
  height: 1.1rem;
}
.mst069-modal__body {
  padding: 0.5rem 1.25rem;
  overflow-y: auto;
}
.mst069-field {
  display: grid;
  grid-template-columns: 6.5rem 1fr;
  align-items: center;
  gap: 0.75rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid #f1f5f9;
}
.mst069-field:last-child {
  border-bottom: none;
}
.mst069-field--top {
  align-items: start;
}
.mst069-field--top .mst069-field__label {
  padding-top: 0.55rem;
}
.mst069-field__label {
  font-size: 0.95rem;
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
}
.mst069-req {
  color: #dc2626;
}
.mst069-field__value {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}
.mst069-field__value--col {
  flex-direction: column;
  align-items: stretch;
}
.mst069-input {
  height: 2.25rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0 0.6rem;
  font-size: 0.9rem;
  background: #fff;
}
.mst069-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.25);
}
.mst069-input:disabled {
  background: #f9fafb;
  color: #6b7280;
}
.mst069-find {
  height: 2.25rem;
  padding: 0 0.9rem;
  border: 1px solid #9ca3af;
  border-radius: 0.375rem;
  background: #f3f4f6;
  font-size: 0.85rem;
  white-space: nowrap;
}
.mst069-find:hover:not(:disabled) {
  background: #e5e7eb;
}
.mst069-find:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.mst069-option {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
}
.mst069-option.is-on {
  border-color: #93c5fd;
  background: #eff6ff;
}
.mst069-hint {
  flex-basis: 100%;
  padding-left: 1.5rem;
  font-size: 0.75rem;
  color: #6b7280;
}
.mst069-option__name {
  min-width: 4.5rem;
  font-weight: 600;
}
.mst069-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.85rem 1.25rem;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}
.mst069-btn {
  min-width: 5rem;
  height: 2.25rem;
  padding: 0 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.9rem;
}
.mst069-btn:hover {
  background: #f3f4f6;
}
.mst069-btn--primary {
  border-color: #b91c1c;
  background: #b91c1c;
  color: #fff;
  font-weight: 600;
}
.mst069-btn--primary:hover {
  background: #991b1b;
}
</style>
