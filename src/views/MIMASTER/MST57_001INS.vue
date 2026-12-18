/*--############################################################################
# Filename : MST57_001INS.vue                                                  
# Description : 마스터관리 > POS 마스터 > 메뉴 카테고리 관리                    
# Date :2025-09-04                                                             
# Author : 권맑음     
# 수정자 : 권지안                
################################################################################*/
<template>
  <div class="mst57-page">
  <!-- 상단 타이틀 / 액션 -->
  <div class="mst57-page-header">
    <PageName></PageName>
    <div class="mst57-page-actions">
      <button @click="searchButton" class="button search md:w-auto w-14">
        조회
      </button>
      <button @click="saveButton" class="button save text-sm md:w-auto w-14">
        저장
      </button>
    </div>
  </div>

  <!-- 조회 조건 -->
  <div class="mst57-search-bar">
    <PickStore
      compact-search-bar
      :compact-store-combo-max-rem="15"
      @update:storeAreaCd="handleStoreAreaCd"
      @update:storeCd="handleStoreCd"
      :showAreaCd="true"></PickStore>
  </div>

  <!-- 데이터 영역 -->
  <div class="mst57-data-area">
    <div class="mst57-content-row">
    <div class="mst57-category-list-wrapper">
      <div class="mst57-panel-head">
        <span class="mst57-panel-title">카테고리</span>
      </div>
      <div class="mst57-category-list">
        <div v-if="!afterSearch" class="mst57-empty-hint">
          매장을 선택한 뒤 조회해 주세요.
        </div>
        <div v-else-if="!Category || Category.length === 0" class="mst57-empty-hint">
          등록된 카테고리가 없습니다.
        </div>
        <div v-for="i in Category" :key="i.MajorCode" class="mst57-category-item">
          <button
            @click="selectMainCategory(i.MajorCode)"
            class="mst57-category-main-btn"
            :class="{
              'mst57-category-active': selectedButton === i.MajorCode && !selectedSubButton,
              'mst57-category-main-btn--parent': selectedButton === i.MajorCode && selectedSubButton,
            }">
            <svg class="mst57-cat-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
            </svg>
            <span class="mst57-cat-name">{{ i.MajorName }}</span>
            <span v-if="i.SubCategory && i.SubCategory.length" class="mst57-cat-count">{{ i.SubCategory.length }}</span>
          </button>
          <div class="mst57-subcategory-list" v-if="i.SubCategory && i.SubCategory.length">
            <div v-for="x in i.SubCategory" :key="x.SubCode" class="mst57-subcategory-item">
              <button
                class="mst57-category-sub-btn"
                @click="bringSubCategory(i.MajorCode, x.SubCode)"
                :class="{ 'mst57-category-active': selectedSubButton === x.SubCode && selectedButton === i.MajorCode }">
                <span class="mst57-cat-name">{{ x.SubName }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="mst57-action-buttons-left" v-show="afterSearch">
        <button type="button" class="pnc-sub-btn pnc-sub-btn--rose mst57-left-btn" @click="addMainCategory">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          메인카테고리 추가
        </button>
        <button type="button" class="pnc-sub-btn mst57-left-btn" @click="testOrderManage" v-show="Category && Category.length > 0">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 4v16M8 4L5 7M8 4l3 3M16 20V4M16 20l-3-3M16 20l3-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          노출 순서 관리
        </button>
      </div>
    </div>

    <!-- 노출 순서 관리 모달 -->
    <div v-show="testOrderManage2" class="mst57-modal-overlay">
      <div class="mst57-modal">
        <div class="mst57-modal-header">
          <span class="mst57-modal-title">카테고리 노출 순서 관리</span>
          <div class="mst57-modal-actions">
            <button @click="saveButtonPopup" class="button save text-sm md:w-auto w-14">
              저장
            </button>
            <button @click="testOrderManage" class="mst57-modal-close-btn">
              닫기
            </button>
          </div>
        </div>
        <div class="mst57-modal-body">
          <div class="mst57-drag-panel">
            <div class="mst57-drag-panel-head">대 카테고리</div>
            <VueDraggableNext v-model="Category" item-key="MajorCode" :group="'A'" class="mst57-drag-list" @end="updateCategoryNumbers">
              <div
                v-for="i in Category"
                :key="i.MajorCode"
                class="mst57-drag-item"
                :class="{ 'mst57-drag-item--selected': selectedCategory && selectedCategory.MajorCode === i.MajorCode }"
                @click="selectCategory(i)">
                <span class="mst57-drag-handle">≡</span>
                <p>{{ i.MajorName }}</p>
              </div>
            </VueDraggableNext>
          </div>
          <div class="mst57-drag-panel">
            <div class="mst57-drag-panel-head">중 카테고리</div>
            <VueDraggableNext
              v-if="selectedCategory"
              v-model="selectedCategory.SubCategory"
              item-key="SubCode"
              :group="'B'"
              class="mst57-drag-list"
              @end="updateCategoryNumbers">
              <div
                v-for="x in selectedCategory.SubCategory"
                :key="x.SubCode"
                class="mst57-drag-item mst57-drag-item--sub">
                <span class="mst57-drag-handle">≡</span>
                <p>{{ x.SubName }}</p>
              </div>
            </VueDraggableNext>
            <p v-else class="mst57-empty-hint mst57-empty-hint--modal">
              중 카테고리 순서 변경을 원하시면<br>대 카테고리를 선택하세요.
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="mst57-main-category-form" v-if="afterCategory">
      <div class="mst57-form-header">
        <span class="mst57-section-title">대카테고리 정보</span>
        <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="deleteMainCategory">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
          대카테고리 삭제
        </button>
      </div>
      <div class="mst57-form-grid">
        <div class="mst57-form-label mst57-label-required">
          *메인카테고리명(한국어)
        </div>
        <div class="mst57-form-field">
          <input
            type="text"
            class="mst57-input"
            v-model="languageName0"
            @input="changeMajorName"
            @keyup="afterModifed" />
        </div>
        <div class="mst57-form-label">
          메인카테고리명(영어)
        </div>
        <div class="mst57-form-field">
          <input
            type="text"
            class="mst57-input"
            v-model="languageName1"
            @input="changeMajorName1"
            @keyup="afterModifed" />
        </div>
        <div class="mst57-form-label">
          메인카테고리명(중국어)
        </div>
        <div class="mst57-form-field">
          <input
            type="text"
            class="mst57-input"
            v-model="languageName2"
            @input="changeMajorName2"
            @keyup="afterModifed" />
        </div>
        <div class="mst57-form-label">
          메인카테고리명(일본어)
        </div>
        <div class="mst57-form-field">
          <input
            type="text"
            class="mst57-input"
            v-model="languageName3"
            @input="changeMajorName3"
            @keyup="afterModifed" />
        </div>
      </div>
      <div class="mst57-sub-section-bar" v-if="afterCategory">
        <span class="mst57-section-title">서브카테고리</span>
        <button type="button" class="pnc-sub-btn pnc-sub-btn--rose" @click="addsubCategory">
          <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
          서브카테고리 추가
        </button>
      </div>
      <div class="mst57-sub-category-form"
        v-for="i in subMultiLang"
        v-if="afterCategory"
        :key="i[0]?.categoryCode"
        :data-sub-code="i[0]?.categoryCode"
        :class="{ 'mst57-sub-category-form--active': selectedSubButton != null && String(i[0]?.categoryCode) === String(selectedSubButton) }">
        <div class="mst57-sub-form-header">
          <span class="mst57-sub-form-title"
            ><span v-if="languageName0" class="mst57-sub-form-major">{{ languageName0 }} -</span
            >{{ i[0]?.LanguageName || '새 서브카테고리' }}</span
          >
          <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="deleteSubCategory(i[0].categoryCode)">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
            삭제
          </button>
        </div>
    <div class="mst57-form-grid mst57-sub-form-grid">
      <div class="mst57-form-label mst57-label-required">
        *서브카테고리명(한국어)
      </div>
      <div class="mst57-form-field">
        <input
          type="text"
          class="mst57-input"
          :value="i[0] ? i[0].LanguageName : ''"
          @input="
            (event) => {
              changeSubName(i[0].categoryCode, event);
              subcategorynm(event);
            }
          "
          @keyup="afterModifed" />
      </div>
      <div class="mst57-form-label">
        비고
      </div>
      <div class="mst57-form-field">
        <input
          type="text"
          class="mst57-input"
          :value="i[0] ? i[0].EXTRA_NM : ''"
          @input="(event) => changeExtraNm(i[0].categoryCode, event)"
          @keyup="afterModifed" />
      </div>
      <div class="mst57-form-label">
        서브카테고리명(영어)
      </div>
      <div class="mst57-form-field">
        <input
          type="text"
          class="mst57-input"
          :value="i[1] ? i[1].LanguageName : ''"
          @input="(event) => changeSubName1(i[0].categoryCode, event)"
          @keyup="afterModifed" />
      </div>
      <div class="mst57-form-label">
        서브카테고리명(중국어)
      </div>
      <div class="mst57-form-field">
        <input
          type="text"
          class="mst57-input"
          :value="i[2] ? i[2].LanguageName : ''"
          @input="(event) => changeSubName2(i[0].categoryCode, event)"
          @keyup="afterModifed" />
      </div>
      <div class="mst57-form-label">
        서브카테고리명(일본어)
      </div>
      <div class="mst57-form-field">
        <input
          type="text"
          class="mst57-input"
          :value="i[3] ? i[3].LanguageName : ''"
          @input="(event) => changeSubName3(i[0].categoryCode, event)"
          @keyup="afterModifed" />
      </div>
      <div class="mst57-form-label">
          사용여부
      </div>
         <!-- USE_YN 라디오 버튼 -->
        <div class="mst57-form-field mst57-radio-group">
          <label class="flex items-center space-x-1">
            <input
              type="radio"
              :name="'useyn-' + (i[0]?.categoryCode ? i[0].categoryCode : '')"
              value="Y"
              :checked="i[0]?.USE_YN === 'Y'"
              @change="(event) => changeUseYn(i[0].categoryCode, event)"
            />
            <span>사용</span>
          </label>
          <label class="flex items-center space-x-1">
            <input
              type="radio"
              :name="'useyn-' + (i[0]?.categoryCode ? i[0].categoryCode : '')"
              value="N"
              :checked="i[0]?.USE_YN === 'N'"
              @change="(event) => changeUseYn(i[0].categoryCode, event)"
            />
            <span>미사용</span>
          </label>
        </div>
        <div class="mst57-form-label">
            사용기간
        </div>
        <div class="mst57-form-field mst57-date-time-field">
          <!-- 전체기간 + 시작일/종료일 한 줄로 배치 (수평 정렬) -->
          <div class="flex items-center space-x-4">
            <!-- 체크박스 + 라벨 -->
            <label class="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                class="h-4 w-4"
                :checked="i[0]?.ALL_DATE === '1'"
                @change="(event) => changeAllDate(i[0].categoryCode, event.target.checked)"
                @keyup="afterModifed"
              />
              <span class="text-sm">전체기간</span>
            </label>
            <!-- 시작일 -->
            <div class="flex items-center">
              <span class="w-14 text-sm flex-shrink-0">시작일 : </span>
              <input
                type="date"
                class="mst57-date-input disabled:bg-gray-100"
                :value="i[0] ? i[0].FROM_DATE : ''"
                @input="(event) => changeFromDate(i[0].categoryCode, event)"
                :disabled="(i[0]?.ALL_DATE === '1')"
              />
            </div>
            <!-- 종료일 -->
            <div class="flex items-center">
              <span class="w-14 text-sm flex-shrink-0">종료일 : </span>
              <input
                type="date"
                class="mst57-date-input disabled:bg-gray-100"
                :value="i[0] ? i[0].TO_DATE : ''"
                @input="(event) => changeToDate(i[0].categoryCode, event)"
                :disabled="(i[0]?.ALL_DATE === '1')"
              />
            </div>
          </div>
        </div>
        <div class="mst57-form-label">
            사용시간
        </div>
        <div class="mst57-form-field mst57-date-time-field">
        <!-- 전체기간 + 시작일/종료일 한 줄로 배치 (수평 정렬) -->
          <div class="flex items-center space-x-4">
            <!-- 체크박스 + 라벨 -->
            <label class="inline-flex items-center space-x-2">
              <input
                type="checkbox"
                class="h-4 w-4"
                :checked="i[0]?.ALL_TIME === '1'"
                @change="(event) => changeAllTime(i[0].categoryCode, event.target.checked)"
                @keyup="afterModifed"
              />
              <span class="text-sm">전체시간</span>
            </label>
            <!-- 시작시간 -->
             <!-- 시작일 -->
            <div class="flex items-center">
              <span>시작시간 : </span>
              <select name="" id="" class="mst57-time-select disabled:bg-gray-100 disabled:opacity-100"
                    :value="i[0]?.FROM_TIME ? parseInt(i[0].FROM_TIME.substring(0, 2)) : 0" 
                    @change="(event) => changeFromTime(i[0].categoryCode, 'hour', event.target.value)"
                    :disabled="(i[0]?.ALL_TIME === '1')" >
                <option :value="i.lngCode" v-for="i in optionList">
                  {{ i.strName }}
                </option>
              </select>
              <span class="mst57-unit">시</span>
              <select name="" id="" class="mst57-time-select disabled:bg-gray-100 disabled:opacity-100"
                    :value="i[0]?.FROM_TIME ? parseInt(i[0].FROM_TIME.substring(2)) : 0"
                    @change="(event) => changeFromTime(i[0].categoryCode, 'minute', event.target.value)"
                    :disabled="(i[0]?.ALL_TIME === '1')" >
                <option :value="i.lngCode" v-for="i in optionList2">
                  {{ i.strName }}
                </option>
              </select>
              <span class="mst57-unit">분</span>
            </div>
            <!-- 종료일 -->
            <div class="flex items-center">
                <span>종료시간 : </span>
                <select name="" id="" class="mst57-time-select disabled:bg-gray-100 disabled:opacity-100"
                       :value="i[0]?.TO_TIME ? parseInt(i[0].TO_TIME.substring(0, 2)) : 0"
                       @change="(event) => changeToTime(i[0].categoryCode, 'hour', event.target.value)"
                       :disabled="(i[0]?.ALL_TIME === '1')">
                  <option :value="i.lngCode" v-for="i in optionList">
                    {{ i.strName }}
                  </option>
                </select>
                <span class="mst57-unit">시</span>
                <select name="" id="" class="mst57-time-select disabled:bg-gray-100 disabled:opacity-100"
                      :value="i[0]?.TO_TIME ? parseInt(i[0].TO_TIME.substring(2)) : 0"
                      @change="(event) => changeToTime(i[0].categoryCode, 'minute', event.target.value)"
                      :disabled="(i[0]?.ALL_TIME === '1')">
                  <option :value="i.lngCode" v-for="i in optionList2">
                    {{ i.strName }}
                  </option>
                </select>
                <span class="mst57-unit">분</span>
            </div>
          </div>
        </div>
      <div class="mst57-form-label">
          사용요일
      </div>
      <div class="mst57-form-field mst57-date-time-field">
        <div class="flex items-center space-x-4 flex-wrap">
            <label class="inline-flex items-center space-x-2">
              <input type="checkbox" id="allcheck" class="h-4 w-4" 
                  :checked="i[0]?.SEL_DAY === '11111111'" 
                  @change="(event) => toggleAllDays(i[0].categoryCode, event.target.checked)">
                <span class="text-sm">전체체크</span>
            </label>
            <div class="flex items-center space-x-3">
              <label for="mon" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="mon" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(0, 1) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 0, event.target.checked)" />
                <span>월</span>
              </label>
              <label for="tue" class="inline-flex items-center space-x-1"> 
                <input type="checkbox" id="tue" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(1, 2) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 1, event.target.checked)" />
                <span>화</span>
              </label>
              <label for="wed" class="inline-flex items-center space-x-1">    
                <input type="checkbox" id="wed" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(2, 3) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 2, event.target.checked)" />
                <span>수</span>
              </label>
              <label for="thu" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="thu" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(3, 4) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 3, event.target.checked)" />
                <span>목</span>
              </label>
              <label for="fri" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="fri" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(4, 5) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 4, event.target.checked)" />
                <span>금</span>
              </label>
              <label for="sat" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="sat" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(5, 6) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 5, event.target.checked)" />
                <span>토</span>
              </label>
              <label for="sun" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="sun" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(6, 7) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 6, event.target.checked)" />
                <span>일</span>
              </label>
              <label for="holiday" class="inline-flex items-center space-x-1">
                <input type="checkbox" id="holiday" 
                    :checked="i[0]?.SEL_DAY ? i[0].SEL_DAY.substring(7, 8) === '1' : false"
                    @change="(event) => changeDay(i[0].categoryCode, 7, event.target.checked)" />
                <span>공휴일</span>
              </label>
            </div>
        </div>
      </div>
      <!-- <div class="bg-gray-200 flex justify-start items-center pl-4">
        서브카테고리명(스페인어)
      </div>
      <div class="bg-white">
        <input
          type="text"
          class="border border-gray-300 h-6 mt-2 w-96 flex justify-start ml-4 pl-2"
          :value="i[4] ? i[4].LanguageName : ''"
          @input="(event) => changeSubName4(i[0].categoryCode, event)"
          @keyup="afterModifed" />
      </div> -->
        </div>
      </div>
      <div class="mst57-save-button-wrapper" v-show="afterCategory">
        <button class="button save mst57-save-btn" @click="saveButton">저장</button>
      </div>
    </div>
    <div v-else-if="afterSearch" class="mst57-main-placeholder">
      <p class="mst57-empty-hint">왼쪽에서 카테고리를 선택하거나<br>메인카테고리를 추가해 주세요.</p>
    </div>
    </div>
  </div>
  </div>
</template>

<script setup>

import {
  getCategoryInfo,
  getMultiLingual,
  setMainCategoryDELETE,
  setMainCategoryINSERT,
  setMainCategoryUpdate,
  setSubCategoryDelete,
  setSubCategoryINSERT,
  setSubCategoryUPDATE,
  saveMajorCategory,
  saveSubCategory
} from "@/api/master";

/**
 *  페이지명 자동 입력 컴포넌트
 *  */
import PageName from "@/components/pageName.vue";

/**
 * 매장 공통 컴포넌트
 */
import PickStore from "@/components/pickStore.vue";

/**
 *  페이지로그 자동 입력
 *  */
import { insertPageLog } from "@/customFunc/customFunc";

/**
 *  경고창 호출 라이브러리
 *  */
import Swal from "sweetalert2";

/*
 * 공통 표준  Function
 */
import { nextTick, onMounted, ref, watch } from "vue";

/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */
import { useStore } from "vuex";

/*
 * 드래그 라이브러리 호출
 */
import { VueDraggableNext } from "vue-draggable-next";

/**
 * 	화면 Load시 실행 스크립트
 */
onMounted(async () => {
  const pageLog = await insertPageLog(store.state.activeTab2);
});

// 저장 API 로 보내는 목록 구분자 (이름에 쉼표가 있어도 나뉘지 않게, 웹서비스 MST57_001INS SplitList 와 짝)
const LIST_SEP = "\u001F";

const searchStoreName = ref();
const selectedButton = ref();
const selectedSubButton = ref(null);
const Category = ref([]);
// const SubCategory = ref([]);
const getMultiLang = ref([]);
const mainMultiLang = ref([]);
const subMultiLang = ref([]);
const mainCategoryInsert = ref(false);
const store = useStore();
const nowStoreCd = ref();
const afterCategory = ref(false);
const currentMajorCode = ref();
const newMainCategoryCode = ref([]);

const optionList = ref([
  { lngCode: 0, strName: '00' },
  { lngCode: 1, strName: '01' },
  { lngCode: 2, strName: '02' },
  { lngCode: 3, strName: '03' },
  { lngCode: 4, strName: '04' },
  { lngCode: 5, strName: '05' },
  { lngCode: 6, strName: '06' },
  { lngCode: 7, strName: '07' },
  { lngCode: 8, strName: '08' },
  { lngCode: 9, strName: '09' },
  { lngCode: 10, strName: 10 },
  { lngCode: 11, strName: 11 },
  { lngCode: 12, strName: 12 },
  { lngCode: 13, strName: 13 },
  { lngCode: 14, strName: 14 },
  { lngCode: 15, strName: 15 },
  { lngCode: 16, strName: 16 },
  { lngCode: 17, strName: 17 },
  { lngCode: 18, strName: 18 },
  { lngCode: 19, strName: 19 },
  { lngCode: 20, strName: 20 },
  { lngCode: 21, strName: 21 },
  { lngCode: 22, strName: 22 },
  { lngCode: 23, strName: 23 },
]);

const optionList2 = ref([
  { lngCode: 0, strName: '00' },
  { lngCode: 10, strName: 10 },
  { lngCode: 20, strName: 20 },
  { lngCode: 30, strName: 30 },
  { lngCode: 40, strName: 40 },
  { lngCode: 50, strName: 50 },
]);

// 현재 선택된 대카테고리
const selectedCategory = ref(null)

function selectCategory(category) {
  selectedCategory.value = category
}

/**
 * 페이지 매장 코드 세팅
 */

const handleStoreCd = (newValue) => {
  // if (newValue == "0") {
  afterSearch.value = false;
  // }
  nowStoreCd.value = newValue;
};
const afterSearch = ref(false);
const modified = ref(false);
const afterModifed = () => {
  modified.value = true;
};
const fillsubCategory = ref(true);
const subcategorynm = (event) => {
  const value = event.target.value;
  if (value == "") {
    fillsubCategory.value = false;
  } else {
    fillsubCategory.value = true;
  }
};
watch(nowStoreCd, (newvalue, oldvalue) => {
  if (newvalue != oldvalue) {
    getMultiLang.value = [];
    mainMultiLang.value = [];
    subMultiLang.value = [];
    Category.value = [];
    languageName0.value = "";
    languageName1.value = "";
    languageName2.value = "";
    languageName3.value = "";
    languageName4.value = "";
    convertedsubMultiLang.value = [];
    selectedButton.value = undefined;
    selectedSubButton.value = null;
  }
});
const nowStoreAreaCd = ref();
/**
 *  pickStore - 지역코드 세팅
 */

const handleStoreAreaCd = (newValue) => {
  nowStoreAreaCd.value = newValue;
};

const languageName0 = ref("");
const languageName1 = ref("");
const languageName2 = ref("");
const languageName3 = ref("");
const languageName4 = ref("");
const userData = store.state.userData;
const groupCd = ref(userData.lngStoreGroup);

const testOrderManage2 = ref(false);

const testOrderManage = () => {
  // 닫히는 순간(selectedCategory 초기화)
  if (testOrderManage2.value) {
    selectedCategory.value = null;
  }
  testOrderManage2.value = !testOrderManage2.value;
}

const addMainCategory = () => {
  afterCategory.value = true;
  const newMajorCode = Category.value.map((item) => {
    return Number(item.MajorCode);
  });

  const newmajorcode =
    newMajorCode.length == 0
      ? "1"
      : (newMajorCode[newMajorCode.length - 1] + 1).toString();
  newMainCategoryCode.value.push(newmajorcode);
  const newMainCategory = {
    MajorCode: newmajorcode,
    MajorName: "새 카테고리",
    SubCategory: [],
    mainMultilang: [],
    subMultilang: [],
  };
  const languagename0 = {
    TypeCode: "4",
    categoryCode: newmajorcode,
    LanguageID: "0",
    LanguageName: "새 카테고리",
  };
  const languagename1 = {
    TypeCode: "4",
    categoryCode: newmajorcode,
    LanguageID: "1",
    LanguageName: "",
  };
  const languagename2 = {
    TypeCode: "4",
    categoryCode: newmajorcode,
    LanguageID: "2",
    LanguageName: "",
  };
  const languagename3 = {
    TypeCode: "4",
    categoryCode: newmajorcode,
    LanguageID: "3",
    LanguageName: "",
  };
  const languagename4 = {
    TypeCode: "4",
    categoryCode: newmajorcode,
    LanguageID: "4",
    LanguageName: "",
  };
  getMultiLang.value.push(languagename0);
  getMultiLang.value.push(languagename1);
  getMultiLang.value.push(languagename2);
  getMultiLang.value.push(languagename3);
  getMultiLang.value.push(languagename4);
  Category.value.push(newMainCategory);
  languageName0.value = "새 카테고리";
  languageName1.value = "";
  languageName2.value = "";
  languageName3.value = "";
  languageName4.value = "";
  currentMajorCode.value = newmajorcode;
  bringCategory(newmajorcode);
  addsubCategory();
};
const changeMajorName = (event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == currentMajorCode.value &&
        item.TypeCode == "4" &&
        item.LanguageID == "0"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
  const changingcategoryname = () => {
    Category.value.filter((item) => {
      if (item.MajorCode == currentMajorCode.value) {
        item.MajorName = inputdata;
      }
    });
  };
  changingcategoryname();
};
const changeMajorName1 = (event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == currentMajorCode.value &&
        item.TypeCode == "4" &&
        item.LanguageID == "1"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
};
const changeMajorName2 = (event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == currentMajorCode.value &&
        item.TypeCode == "4" &&
        item.LanguageID == "2"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
};
const changeMajorName3 = (event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == currentMajorCode.value &&
        item.TypeCode == "4" &&
        item.LanguageID == "3"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
};
const changeMajorName4 = (event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == currentMajorCode.value &&
        item.TypeCode == "4" &&
        item.LanguageID == "4"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
};
const deleteSubCategory = async (categoryCode) => {
  const result = await Swal.fire({
    title: "경고",
    text: "서브 카테고리를 삭제하시겠습니까?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
    allowOutsideClick: false,
  });

  if (result.isConfirmed) {
    try {
      const res = await setSubCategoryDelete(
        groupCd.value,
        nowStoreCd.value,
        nowStoreAreaCd.value,
        currentMajorCode.value,
        categoryCode
      );

      // console.log(res);

      if (res.status === 200) {
        await Swal.fire({
          title: "삭제 성공",
          text: "삭제되었습니다",
          icon: "success",
          confirmButtonText: "확인",
        });

        await searchButton();
        bringCategory(currentMajorCode.value);
      }
    } catch (error) {
      //console.error("삭제 중 오류 발생:", error);
      Swal.fire({
        title: "오류",
        text: "서브 카테고리 삭제 중 오류가 발생했습니다.",
        icon: "error",
        confirmButtonText: "확인",
      });
    }
  }
};

const deleteMainCategory = () => {
  Swal.fire({
    title: "경고",
    text: "메인 카테고리를 삭제하시겠습니까?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
    allowOutsideClick: false,
  }).then(async (result) => {
    if (result.isConfirmed) {
      const subMultis = subMultiLang.value
        .flatMap((innerArray) => innerArray)
        .filter(
          (items) =>
            items.LanguageID == "0" &&
            items.TypeCode == "3" 
            // currentMajorCode.value == items.categoryCode &&
        );
      const subCd = subMultis.map((item) => item.categoryCode);

      const res = await setMainCategoryDELETE(
        groupCd.value,
        nowStoreCd.value,
        nowStoreAreaCd.value,
        currentMajorCode.value,
        subCd.join(",")
      );

      // console.log(res);

      if (res.status == 200) {
        Swal.fire({
          title: "삭제 성공",
          text: "삭제되었습니다",
          icon: "success",
          confirmButtonText: "확인",
        });
        searchButton();
      }

    } else {
      return;
    }
  });
};
const deleteAllsubCategory = async () => {
  Swal.fire({
    title: "경고",
    text: "서브 카테고리를 전체 삭제하시겠습니까?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
    allowOutsideClick: false,
  }).then(async (result) => {
    if (result.isConfirmed) {
      const subMultis = subMultiLang.value
        .flatMap((innerArray) => innerArray)
        .filter((items) => items.LanguageID == "0");
      const subCd = subMultis.map((item) => item.categoryCode);

      const res = await setSubCategoryDelete(
        groupCd.value,
        nowStoreCd.value,
        nowStoreAreaCd.value,
        currentMajorCode.value,
        subCd.join(",")
      ).then(async (result) => {
        if (result.status == 200) {
          Swal.fire({
            title: "전체 삭제 성공",
            text: "삭제되었습니다",
            icon: "success",
            confirmButtonText: "확인",
          }).then(async () => {
            await searchButton().then(() => {
              bringCategory(currentMajorCode.value);
              // console.log(res);
            });
          });
        }
      });
    }
  });
};

/**
 *  조회 함수
 */
const searchButton = async () => {
  subMultiLang.value = [];
  Category.value = [];
  // SubCategory.value = [];
  languageName0.value = "";
  languageName1.value = "";
  languageName2.value = "";
  languageName3.value = "";
  languageName4.value = "";
  convertedsubMultiLang.value = [];
  selectedButton.value = undefined;
  selectedSubButton.value = null;
  if (nowStoreCd.value == "0" || nowStoreCd.value == undefined) {
    Swal.fire({
      title: "경고",
      text: "매장을 선택하세요.",
      icon: "warning",
      showCancelButton: false,
      confirmButtonColor: "#3085d6",
      allowOutsideClick: false,
    });
    return;
  }
  if (nowStoreAreaCd.value == "0" || nowStoreAreaCd.value == undefined) {
    Swal.fire({
      title: "경고",
      text: "지역코드를 선택하세요.",
      icon: "warning",
      showCancelButton: false,
      confirmButtonColor: "#3085d6",
      allowOutsideClick: false,
    });
    return;
  }
  store.state.loading = true;
  try {
    const res = await getCategoryInfo(
      groupCd.value,
      nowStoreCd.value,
      nowStoreAreaCd.value
    );

    // console.log(res);

    Category.value = res.data.MainCategory;
  
    afterSearch.value = true;
    const res1 = await getMultiLingual(groupCd.value, nowStoreCd.value);
    getMultiLang.value = res1.data.MultiLingual;
    
  } catch (error) {
    afterSearch.value = false;
  } finally {
    store.state.loading = false; // 로딩 상태 종료
    (() => {
      Category.value.filter((item) => {
        item.SubCategory = item.SubCategory.filter((sub) => sub.SubCode !== "");
        // SubCategory.value = item.SubCategory;
      });
    })();
    modified.value = false;
    afterCategory.value = false;
  }
  //comsole.log(Category.value);
};

/***
 *  저장 함수
 */
const saveButton = async () => {
  // if(newMainCategoryCode.value.includes(currentMajorCode.value) && ){

  // }
  if (afterSearch.value == false) {
    Swal.fire({
      title: "경고",
      text: "조회를 먼저 진행해주세요.",
      icon: "warning",
      showCancelButton: false,
      confirmButtonColor: "#3085d6",
      allowOutsideClick: false,
    });
    return;
  }
  /*
  if (modified.value == false) {
    Swal.fire({
      title: "경고",
      text: "변경사항이 없습니다.",
      icon: "warning",
      showCancelButton: false,
      confirmButtonColor: "#3085d6",
      allowOutsideClick: false,
    });
    return;
  }
    */
  if (fillsubCategory.value == false) {
    Swal.fire({
      title: "경고",
      text: "서브카테고리(한국어)를 입력해주세요.",
      icon: "warning",
      showCancelButton: false,
      confirmButtonColor: "#3085d6",
      allowOutsideClick: false,
    });
    return;
  }

  Swal.fire({
    title: "저장하시겠습니까?",
    text: "변경사항을 저장하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "저장",
    cancelButtonText: "취소",
    allowOutsideClick: false,
  }).then(async (result) => {
    if (result.isConfirmed) {
      
      // const existingSubMultis = Category.value
      //   .filter(cat => cat.MajorCode == currentMajorCode.value)
      //   .flatMap(cat => cat.SubCategory.map(sub => sub.SubCode))
      //   .flatMap(code => getMultiLang.value.filter(m => m.TypeCode === "3" && m.categoryCode === code));

      // const existingSubMultis = Category.value
      //   .filter(cat => cat.MajorCode == currentMajorCode.value)
      //   // .flatMap(cat => cat.SubCategory.map(sub => sub.SubCode))
      //   .flatMap(() => subMultiLang.value.flatMap(inner => inner));

      const getExistingSubMultis = () => {
        // 1) 선택된 SubCode 집합
        const selectedSubCodes = new Set(
          Category.value
            .filter(cat => cat.MajorCode == currentMajorCode.value)
            .flatMap(cat => cat.SubCategory.map(sub => sub.SubCode))
        );
        // 2) subMultiLang에서 같은 '객체 참조'로 필터
        return subMultiLang.value
          .flatMap(inner => inner)
          .filter(m => m.TypeCode === "3" && selectedSubCodes.has(m.categoryCode));
      };
      
      const existingSubMultis = getExistingSubMultis();
      // console.log(existingSubMultis);

      const newSubMultis = subMultiLang.value.flatMap(inner => inner).filter(item => item.Insert === true);

      const keyOf = x => `${x.categoryCode}::${x.LanguageID}`;
      const map = new Map();
      existingSubMultis.forEach(e => map.set(keyOf(e), e));
      newSubMultis.forEach(n => map.set(keyOf(n), n));

      const allSubMultis = Array.from(map.values());

      const insertList = allSubMultis.filter(item => item.Insert === true);
      const updateList = allSubMultis.filter(item => !item.Insert);

      // console.log(insertList);
      // console.log(updateList);

      const subCd       = insertList.map(i => i.categoryCode);
      const subNm       = insertList.map(i => i.LanguageName);
      const languageNm  = insertList.map(i => i.LanguageID);
      const useYn       = insertList.map(i => i.USE_YN);
      const allDate     = insertList.map(i => i.ALL_DATE);
      const fromDate    = insertList.map(i => i.FROM_DATE);
      const toDate      = insertList.map(i => i.TO_DATE);
      const allTime     = insertList.map(i => i.ALL_TIME);
      const fromTime    = insertList.map(i => i.FROM_TIME);
      const toTime      = insertList.map(i => i.TO_TIME);
      const selDay      = insertList.map(i => i.SEL_DAY);
      const extraNm     = insertList.map(i => i.EXTRA_NM);
      

      const subCd2      = updateList.map(i => i.categoryCode);
      const subNm2      = updateList.map(i => i.LanguageName);
      const languageNm2 = updateList.map(i => i.LanguageID);
      const useYn2      = updateList.map(i => i.USE_YN);
      const allDate2    = updateList.map(i => i.ALL_DATE);
      const fromDate2   = updateList.map(i => i.FROM_DATE);
      const toDate2     = updateList.map(i => i.TO_DATE);
      const allTime2    = updateList.map(i => i.ALL_TIME);
      const fromTime2   = updateList.map(i => i.FROM_TIME);
      const toTime2     = updateList.map(i => i.TO_TIME);
      const selDay2     = updateList.map(i => i.SEL_DAY);
      const extraNm2    = updateList.map(i => i.EXTRA_NM);

      // 목록은 쉼표 대신 LIST_SEP(\u001F)로 이어 보낸다 — 카테고리 이름에 쉼표가 있어도 저장되게.
      // 맨 앞에도 LIST_SEP 를 붙여 웹서비스가 새 방식인지 알게 한다 (없으면 예전처럼 쉼표로 나눔)
      const toList = (arr) => LIST_SEP + arr.join(LIST_SEP);

      // bringCategory가 배열을 넣을 수 있어 문자열로 정규화
      const asLangName = (v) => {
        if (Array.isArray(v)) return v.find((x) => x != null && x !== "") ?? "";
        return v == null ? "" : String(v);
      };
      // API는 sub 행 개수만큼 루프하며 majorNmArray[i] ↔ languageIdArray[i] 짝
      // → 언어 개수(4/5)와 무관하게 각 행 LanguageID에 맞는 메인명을 매핑
      const makeMajorNmStr = (list) => {
        if (!list.length) return "";
        const byLang = {
          "0": asLangName(languageName0.value),
          "1": asLangName(languageName1.value),
          "2": asLangName(languageName2.value),
          "3": asLangName(languageName3.value),
          "4": asLangName(languageName4.value),
        };
        return toList(list.map((i) => byLang[String(i.LanguageID)] ?? ""));
      };
      const majorNmStr = makeMajorNmStr(insertList);
      const majorNmStr2 = makeMajorNmStr(updateList);

      const isSaveOk = (res) => {
        const d = res?.data?.d ?? res?.data;
        return d === "0000" || d === 0 || d === "0";
      };

      let saveOk = true;
      let saveErrorMsg = "";

      try {
        if (insertList.length === 0 && updateList.length === 0) {
          saveOk = false;
          saveErrorMsg =
            "저장할 서브카테고리 행이 없습니다. 서브카테고리를 추가한 뒤 다시 저장해주세요.";
        }

        if (saveOk && majorNmStr.length != 0) {
          if (mainCategoryInsert.value) {
            const res = await setMainCategoryINSERT(
              groupCd.value,
              nowStoreCd.value,
              nowStoreAreaCd.value,
              currentMajorCode.value,
              majorNmStr,
              toList(subCd),
              toList(subNm),
              toList(languageNm),
              toList(useYn.map((v) => v ?? "Y")),
              toList(allDate.map((v) => v ?? "1")),
              toList(fromDate.map((v) => v ?? "")),
              toList(toDate.map((v) => v ?? "")),
              toList(allTime.map((v) => v ?? "1")),
              toList(fromTime.map((v) => v ?? "0000")),
              toList(toTime.map((v) => v ?? "2350")),
              toList(selDay.map((v) => v ?? "11111111")),
              toList(extraNm.map((v) => v ?? ""))
            );
            if (!isSaveOk(res)) {
              saveOk = false;
              saveErrorMsg = String(res?.data?.d ?? res?.data ?? "INSERT 실패");
            }
          } else {
            const res = await setSubCategoryINSERT(
              groupCd.value,
              nowStoreCd.value,
              nowStoreAreaCd.value,
              currentMajorCode.value,
              majorNmStr,
              toList(subCd),
              toList(subNm),
              toList(languageNm),
              toList(useYn.map((v) => v ?? "Y")),
              toList(allDate.map((v) => v ?? "1")),
              toList(fromDate.map((v) => v ?? "")),
              toList(toDate.map((v) => v ?? "")),
              toList(allTime.map((v) => v ?? "1")),
              toList(fromTime.map((v) => v ?? "0000")),
              toList(toTime.map((v) => v ?? "2350")),
              toList(selDay.map((v) => v ?? "11111111")),
              toList(extraNm.map((v) => v ?? ""))
            );
            if (!isSaveOk(res)) {
              saveOk = false;
              saveErrorMsg = String(res?.data?.d ?? res?.data ?? "SUB INSERT 실패");
            }
          }
        }

        if (saveOk && majorNmStr2.length != 0) {
          if (!newMainCategoryCode.value.includes(currentMajorCode.value)) {
            const res = await setMainCategoryUpdate(
              groupCd.value,
              nowStoreCd.value,
              nowStoreAreaCd.value,
              currentMajorCode.value,
              majorNmStr2,
              toList(subCd2),
              toList(subNm2),
              toList(languageNm2),
              toList(useYn2.map((v) => v ?? "Y")),
              toList(allDate2.map((v) => v ?? "1")),
              toList(fromDate2.map((v) => v ?? "")),
              toList(toDate2.map((v) => v ?? "")),
              toList(allTime2.map((v) => v ?? "1")),
              toList(fromTime2.map((v) => v ?? "0000")),
              toList(toTime2.map((v) => v ?? "2350")),
              toList(selDay2.map((v) => v ?? "11111111")),
              toList(extraNm2.map((v) => v ?? ""))
            );
            if (!isSaveOk(res)) {
              saveOk = false;
              saveErrorMsg = String(res?.data?.d ?? res?.data ?? "UPDATE 실패");
            }
          } else {
            const res = await setSubCategoryUPDATE(
              groupCd.value,
              nowStoreCd.value,
              nowStoreAreaCd.value,
              currentMajorCode.value,
              majorNmStr2,
              toList(subCd2),
              toList(subNm2),
              toList(languageNm2),
              toList(useYn2.map((v) => v ?? "Y")),
              toList(allDate2.map((v) => v ?? "1")),
              toList(fromDate2.map((v) => v ?? "")),
              toList(toDate2.map((v) => v ?? "")),
              toList(allTime2.map((v) => v ?? "1")),
              toList(fromTime2.map((v) => v ?? "0000")),
              toList(toTime2.map((v) => v ?? "2350")),
              toList(selDay2.map((v) => v ?? "11111111")),
              toList(extraNm2.map((v) => v ?? ""))
            );
            if (!isSaveOk(res)) {
              saveOk = false;
              saveErrorMsg = String(res?.data?.d ?? res?.data ?? "SUB UPDATE 실패");
            }
          }
        }
      } catch (error) {
        saveOk = false;
        saveErrorMsg = error?.message || "오류가 발생했습니다.";
      }

      // 저장 후 다시 조회해도 보던 대카테고리·서브카테고리·스크롤 위치는 그대로 유지 (데이터만 새로 불러옴)
      const keepMajor = currentMajorCode.value;
      const keepSub = selectedSubButton.value;
      const keepScroll = document.querySelector(".mst57-data-area")?.scrollTop ?? 0;
      await searchButton();
      if (keepMajor != null && keepMajor !== "") {
        bringCategory(keepMajor);
        if (keepSub != null && keepSub !== "") {
          selectedSubButton.value = keepSub;
        }
        await nextTick();
        const area = document.querySelector(".mst57-data-area");
        if (area) area.scrollTop = keepScroll;
      }

      if (saveOk) {
        Swal.fire({
          title: "저장 성공",
          text: "저장되었습니다.",
          icon: "success",
          showCancelButton: false,
          confirmButtonColor: "#3085d6",
          allowOutsideClick: false,
        });
        newMainCategoryCode.value = [];
        modified.value = false;
      } else {
        Swal.fire({
          title: "저장 실패",
          text: saveErrorMsg || "오류가 발생했습니다.",
          icon: "error",
          showCancelButton: false,
          confirmButtonColor: "#3085d6",
          allowOutsideClick: false,
        });
      }
    } else {
      return;
    }
  });
};

const convertedsubMultiLang = ref([]);
const subCode3 = ref();
const userInputData = ref([]);
const bringCategory = (value) => {
  console.log(value)
  afterCategory.value = true;
  if (newMainCategoryCode.value.includes(value)) {
    mainCategoryInsert.value = true;
  } else {
    mainCategoryInsert.value = false;
  }

  currentMajorCode.value = value;
  // //comsole.log(getMultiLang.value);
  // //comsole.log(Category.value);
  Category.value = Category.value.map((categoryItem) => {
    // getMultiLang에서 MajorCode와 일치하는 항목을 찾아 mainMultilang으로 설정
    categoryItem.mainMultilang = getMultiLang.value.filter(
      (item) =>
        item.TypeCode === "4" && item.categoryCode === categoryItem.MajorCode
    );
    categoryItem.subMultilang = getMultiLang.value.filter((item) => {
      const matchedSubCategory = categoryItem.SubCategory.find(
        (sub) => sub.SubCode === item.categoryCode
      );
      return item.TypeCode === "3" && matchedSubCategory;
    });
    return categoryItem;
  });

  selectedButton.value = value;
  selectedSubButton.value = null; // 메인 카테고리 선택 시 서브 카테고리 선택 해제

  const pickMainLangName = (langId) => {
    for (const item of Category.value) {
      const result = item.mainMultilang?.find(
        (item2) =>
          String(item2.LanguageID) === String(langId) &&
          String(item2.categoryCode) === String(value)
      );
      if (result?.LanguageName != null && result.LanguageName !== "") {
        return result.LanguageName;
      }
    }
    return "";
  };
  languageName0.value = pickMainLangName("0");
  languageName1.value = pickMainLangName("1");
  languageName2.value = pickMainLangName("2");
  languageName3.value = pickMainLangName("3");
  languageName4.value = pickMainLangName("4");

  const subCodes = Category.value
    .filter((item2) => item2.MajorCode == value)
    .flatMap((item2) => {
      const subCategory = Array.isArray(item2.SubCategory) ? item2.SubCategory : [];
      return subCategory.map((item3) => item3.SubCode);
    });
 
  // subMultiLang.value = subCodes.map((code) => {
  //   // 각 code에 대해 필터링하여 해당 categoryCode와 일치하는 subMultilang 항목을 모음
  //   return Category.value
  //     .map((item) => {
  //       return item.subMultilang.filter((item2) => item2.categoryCode === code);
  //     })
  //     .flat(); // 각 배열을 평탄화하여 단일 배열로 만듭니다.
  // });

  subMultiLang.value = subCodes.map((code) => {
    return Category.value.map((item) => {
      // 해당 code와 매칭되는 SubCategory 찾기
      const sub = item.SubCategory.find((s) => s.SubCode === code);

      // subMultilang 중에서 code와 맞는 것만 가져오고 USE_YN을 같이 붙임
      return item.subMultilang
        .filter((ml) => ml.categoryCode === code)
        .map((ml) => ({
          ...ml,
          USE_YN    : sub ? sub.USE_YN : null,
          ALL_DATE  : sub ? sub.ALL_DATE : null,
          FROM_DATE : sub ? sub.FROM_DATE : null,
          TO_DATE   : sub ? sub.TO_DATE : null,
          ALL_TIME  : sub ? sub.ALL_TIME : null,
          FROM_TIME : sub ? sub.FROM_TIME : null,
          TO_TIME   : sub ? sub.TO_TIME : null,
          SEL_DAY   : sub ? sub.SEL_DAY : null,
          EXTRA_NM   : sub ? sub.EXTRA_NM : null,
        }));
    }).flat();
  });

};

/** 전환 효과용 class 를 다시 붙여 애니메이션을 처음부터 재생 */
const mst57ReplayClass = (el, cls) => {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth; // 리플로우 — 같은 class 를 다시 붙여도 애니메이션이 다시 돌게 함
  el.classList.add(cls);
};

const bringSubCategory = (majorCode, subCode) => {
  // 대카테고리가 바뀌는지 (바뀌면 오른쪽 내용 전체를 새로 보여주는 효과)
  const majorChanged = String(selectedButton.value) !== String(majorCode);
  // 먼저 메인 카테고리 정보를 로드
  bringCategory(majorCode);
  // 그 다음 서브 카테고리 선택
  selectedSubButton.value = subCode;
  // 오른쪽 상세에서 선택한 서브카테고리 위치로 스크롤
  // (scrollIntoView 는 바깥 페이지까지 스크롤해 제목·조회 영역이 밀려 올라가므로 데이터 영역 안에서만 이동)
  nextTick(() => {
    const target = document.querySelector(
      `.mst57-sub-category-form[data-sub-code="${subCode}"]`
    );
    const area = target?.closest(".mst57-data-area");
    if (target && area) {
      const top =
        target.getBoundingClientRect().top -
        area.getBoundingClientRect().top +
        area.scrollTop -
        12;
      // 대카테고리가 바뀌면 이전 내용 위에서 미끄러지지 않게 바로 자리 잡고 새 내용이 올라오듯 표시
      area.scrollTo({ top, behavior: majorChanged ? "auto" : "smooth" });
      if (majorChanged) mst57ReplayClass(area, "mst57-data-area--enter");
      // 고른 서브 칸은 도착 후 주황 테두리가 한 번 퍼지며 표시
      mst57ReplayClass(target, "mst57-sub-form--flash");
    }
  });
};

/** 왼쪽 대카테고리 클릭 — 불러온 뒤 오른쪽을 맨 위(대카테고리 정보)로 올림 (서브 클릭은 bringSubCategory 가 그 서브 칸으로 이동) */
const selectMainCategory = (majorCode) => {
  const majorChanged = String(selectedButton.value) !== String(majorCode);
  bringCategory(majorCode);
  nextTick(() => {
    const area = document.querySelector(".mst57-data-area");
    if (!area) return;
    area.scrollTo({ top: 0, behavior: majorChanged ? "auto" : "smooth" });
    if (majorChanged) mst57ReplayClass(area, "mst57-data-area--enter");
  });
};

const addsubCategory = () => {
  fillsubCategory.value = false;
  let maxSubCode = Math.max(
    ...Category.value
      .filter((item) => item.SubCategory && item.SubCategory.length > 0)
      .flatMap((item) => item.SubCategory.map((sub) => Number(sub.SubCode)))
  );

  if (!isFinite(maxSubCode)) {
    maxSubCode = 0; // 원하는 기본값으로 설정
  }
  maxSubCode = (Number(maxSubCode) + 1).toString();

  (() => {
    Category.value.filter((item) => {
      if (item.MajorCode === currentMajorCode.value) {
        item.SubCategory.push({ 
          SubCode: maxSubCode, 
          SubName: "",
          USE_YN: "Y",
          ALL_DATE: "1",
          FROM_DATE: new Date().toISOString().split('T')[0],
          TO_DATE: new Date().toISOString().split('T')[0],
          ALL_TIME: "1",
          FROM_TIME: "0000",
          TO_TIME: "2350",
          SEL_DAY: "11111111",
          EXTRA_NM: ""
        });
      }
    });
  })();

  const sumarray = [];

  const newsubCategory0 = {
    TypeCode      : "3",
    categoryCode  : maxSubCode,
    LanguageID    : "0",
    LanguageName  : "",
    EXTRA_NM      : "",
    USE_YN        : "Y",
    ALL_DATE      : "1",
    FROM_DATE : new Date().toISOString().split('T')[0],
    TO_DATE   : new Date().toISOString().split('T')[0],
    ALL_TIME  : "1",
    FROM_TIME : "0000",
    TO_TIME   : "2350",
    SEL_DAY   : "11111111",
    Insert: true,
  };
  const newsubCategory1 = {
    TypeCode: "3",
    categoryCode: maxSubCode,
    LanguageID: "1",
    LanguageName: "",
    EXTRA_NM      : "",
    USE_YN: "Y",
    ALL_DATE  : "1",
    FROM_DATE : new Date().toISOString().split('T')[0],
    TO_DATE   : new Date().toISOString().split('T')[0],
    ALL_TIME  : "1",
    FROM_TIME : "0000",
    TO_TIME   : "2350",
    SEL_DAY   : "11111111",
    Insert: true,
  };
  const newsubCategory2 = {
    TypeCode: "3",
    categoryCode: maxSubCode,
    LanguageID: "2",
    LanguageName: "",
    EXTRA_NM      : "",
    USE_YN: "Y",
    ALL_DATE  : "1",
    FROM_DATE : new Date().toISOString().split('T')[0],
    TO_DATE   : new Date().toISOString().split('T')[0],
    ALL_TIME  : "1",
    FROM_TIME : "0000",
    TO_TIME   : "2350",
    SEL_DAY   : "11111111",
    Insert: true,
  };
  const newsubCategory3 = {
    TypeCode: "3",
    categoryCode: maxSubCode,
    LanguageID: "3",
    LanguageName: "",
    EXTRA_NM      : "",
    USE_YN: "Y",
    ALL_DATE  : "1",
    FROM_DATE : new Date().toISOString().split('T')[0],
    TO_DATE   : new Date().toISOString().split('T')[0],
    ALL_TIME  : "1",
    FROM_TIME : "0000",
    TO_TIME   : "2350",
    SEL_DAY   : "11111111",
    Insert: true,
  };
  const newsubCategory4 = {
    TypeCode: "3",
    categoryCode: maxSubCode,
    LanguageID: "4",
    LanguageName: "",
    EXTRA_NM      : "",
    USE_YN: "Y",
    ALL_DATE  : "1",
    FROM_DATE : new Date().toISOString().split('T')[0],
    TO_DATE   : new Date().toISOString().split('T')[0],
    ALL_TIME  : "1",
    FROM_TIME : "0000",
    TO_TIME   : "2350",
    SEL_DAY   : "11111111",
    Insert: true,
  };

  sumarray.push(newsubCategory0);
  sumarray.push(newsubCategory1);
  sumarray.push(newsubCategory2);
  sumarray.push(newsubCategory3);
  sumarray.push(newsubCategory4);
  getMultiLang.value.push(newsubCategory0);
  getMultiLang.value.push(newsubCategory1);
  getMultiLang.value.push(newsubCategory2);
  getMultiLang.value.push(newsubCategory3);
  getMultiLang.value.push(newsubCategory4);

  subMultiLang.value.push(sumarray);

  // console.log(getMultiLang.value)
  // console.log(subMultiLang.value)

  //bringCategory(currentMajorCode.value);
};
const changeSubName = (categorycode, event) => {
  let inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3" && item.LanguageID == "0") {
        item.LanguageName = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });
  
};

const changeExtraNm = (categorycode, event) => {
  const inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        item.EXTRA_NM = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};

const changeSubName1 = (categorycode, event) => {
  let inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3" && item.LanguageID == "1") {
        item.LanguageName = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};
const changeSubName2 = (categorycode, event) => {
  let inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3" && item.LanguageID == "2") {
        item.LanguageName = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};
const changeSubName3 = (categorycode, event) => {
  const inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3" && item.LanguageID == "3") {
        item.LanguageName = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};

const changeUseYn = (categorycode, event) => {
  const inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        item.USE_YN = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};

const changeAllDate = (categorycode, checked) => {
  const inputdata = checked ? "1" : "0";

  subMultiLang.value.forEach(inner => {
    inner.forEach((item, idx) => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        // Vue 3 (reactive)인 경우 — 단순 대입으로 반응성 보장
        item.ALL_DATE = inputdata;
      }
    });
  });
};

const changeFromDate = (categorycode, event) => {
  const inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        item.FROM_DATE = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};

const changeToDate = (categorycode, event) => {
  const inputdata = event.target.value;
  
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        item.TO_DATE = inputdata; // 같은 객체 참조라면 어디서든 바로 반영됨
      }
    });
  });

};

const changeAllTime = (categorycode, checked) => {
  const inputdata = checked ? "1" : "0";

  subMultiLang.value.forEach(inner => {
    inner.forEach((item, idx) => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        // Vue 3 (reactive)인 경우 — 단순 대입으로 반응성 보장
        item.ALL_TIME = inputdata;
      }
    });
  });
};

const changeFromTime = (categorycode, type, value) => {
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        // 기존값 없으면 기본 "0000" 세팅
        let hour = item.FROM_TIME ? item.FROM_TIME.substring(0, 2) : "00";
        let minute = item.FROM_TIME ? item.FROM_TIME.substring(2, 4) : "00";

        if (type === "hour") {
          hour = value.toString().padStart(2, "0");
        } else if (type === "minute") {
          minute = value.toString().padStart(2, "0");
        }

        // 항상 4자리 "HHmm" 형태로 저장
        item.FROM_TIME = `${hour}${minute}`;

      }
    });
  });
};

const changeToTime = (categorycode, type, value) => {
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        // 기존값 없으면 기본 "0000" 세팅
        let hour = item.TO_TIME ? item.TO_TIME.substring(0, 2) : "00";
        let minute = item.TO_TIME ? item.TO_TIME.substring(2, 4) : "00";

        if (type === "hour") {
          hour = value.toString().padStart(2, "0");
        } else if (type === "minute") {
          minute = value.toString().padStart(2, "0");
        }

        // 항상 4자리 "HHmm" 형태로 저장
        item.TO_TIME = `${hour}${minute}`;

      }
    });
  });
};

const changeDay = (categorycode, dayIndex, checked) => {
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        let flag = item.SEL_DAY || "11111111"; // 기본값
        let arr  = flag.split("");
        arr[dayIndex] = checked ? "1" : "0";
        item.SEL_DAY = arr.join("");
      }
    });
  });
};

// 전체 체크/해제 처리 함수
const toggleAllDays = (categorycode, checked) => {
  subMultiLang.value.forEach(inner => {
    inner.forEach(item => {
      if (item.categoryCode === categorycode && item.TypeCode === "3") {
        item.SEL_DAY = checked ? "11111111" : "00000000";
      }
    });
  });
};

const changeSubName4 = (categorycode, event) => {
  let inputdata = event.target.value;
  const changegetMulilang = () => {
    getMultiLang.value.map((item) => {
      if (
        item.categoryCode == categorycode &&
        item.TypeCode == "3" &&
        item.LanguageID == "4"
      ) {
        item.LanguageName = inputdata;
      }
    });
  };
  changegetMulilang();
};

const updateCategoryNumbers = () => {
  // 대카테고리 새 코드 재정렬
  Category.value.forEach((c, index) => {
    c.oldMajorCode = c.MajorCode; // 기존 코드 백업
    c.newMajorCode = index + 1;   // 새 코드 부여
    c.OrderNo = index + 1;
  });

  let subCodeCounter = 1; // 전체 SubCode용 카운터

  // 중카테고리 새 코드 재정렬
  Category.value.forEach((c) => {
    if (c.SubCategory && c.SubCategory.length > 0) {
      c.SubCategory.forEach((sub, subIndex) => {
        sub.oldSubCode = sub.SubCode;       // 기존 코드 백업
        sub.newSubCode = subCodeCounter++;  // 전체에서 유일하게 증가
        sub.oldMajorCode = c.oldMajorCode;  // 기존 부모 코드 백업
        sub.newMajorCode = c.newMajorCode;  // 새 부모 코드 연결
        sub.OrderNo = subIndex + 1;
      });
    }
  });

  // console.log("대카테고리", Category.value);
  
};

/**
 *  저장 버튼 함수 - 팝업 
 */

const saveButtonPopup = async () => {

  // if (ulength == 0) {
  //   Swal.fire({
  //     title: "경고",
  //     text: "변경된 사항이 없습니다.",
  //     icon: "warning",
  //     confirmButtonText: "확인",
  //   });
  //   return;
  // }

  await Swal.fire({
    title: "저장",
    text: "저장 하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  }).then(async (result) => {
    if (result.isConfirmed) {
      store.state.loading = true;
      try {

        // 대카테고리 매핑 (기존 → 새)
        const largeCate = Category.value.map((c) => ({
          oldMajorCode: c.oldMajorCode,
          newMajorCode: c.newMajorCode
        }));

        // 통합 배열
        const mapping = [...largeCate];

        // 최종 API 호출
        const oldMajorCodes = mapping.map((item) => item.oldMajorCode);
        const newMajorCodes = mapping.map((item) => item.newMajorCode);

        const res = await saveMajorCategory(
          store.state.userData.lngStoreGroup,
          nowStoreCd.value,
          oldMajorCodes.join(","),
          newMajorCodes.join(",")
        );

        // console.log(res);

        // 중카테고리 매핑 (기존 → 새, 부모 연결 포함)
        const middleCate = Category.value.flatMap((c) =>
          c.SubCategory.map((sub) => ({
            oldSubCode: sub.oldSubCode,
            newSubCode: sub.newSubCode,
            oldMajorCode: sub.oldMajorCode,
            newMajorCode: sub.newMajorCode
          }))
        );

        // 통합 배열
        const mapping2 = [...middleCate];

        // 최종 API 호출
        const newMajorCodes2  = mapping2.map((item) => item.newMajorCode);
        const oldSubCodes     = mapping2.map((item) => item.oldSubCode);
        const newSubCodes     = mapping2.map((item) => item.newSubCode);

        // console.log(newMajorCodes2, oldSubCodes, newSubCodes)

        const res2 = await saveSubCategory(
          store.state.userData.lngStoreGroup,
          nowStoreCd.value,
          newMajorCodes2.join(","),
          oldSubCodes.join(","),
          newSubCodes.join(",")
        );

        // console.log(res2);

        // 이제 res2를 사용하여 상태 확인 가능
        if (res.status === 200 && res2.status === 200) {
          Swal.fire({
            title: "저장 성공",
            text: "저장되었습니다.",
            icon: "success",
            showCancelButton: false,
            confirmButtonColor: "#3085d6",
            allowOutsideClick: false,
          });
        }

        store.state.loading = false;
      } catch (error) {
        Swal.fire({
          title: "저장이 실패되었습니다.",
          confirmButtonText: "확인",
        });
      } finally {
        testOrderManage();
        searchButton();
      }
    }
  });
};

</script>

<style scoped>
/* MST57_001INS 페이지 전용 스타일 */

.mst57-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.mst57-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  flex-shrink: 0;
  gap: 1rem;
}

.mst57-page-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

/* 조회 AREA — 메뉴키 설정(테이블포스) MST57_003INS 와 같은 수치
   콤보 9.1rem·매장 콤보 15rem·높이 2rem·테두리 #cbd5e1, 항목명→콤보 1rem, 앞 공백 = 뒤 공백, 지역코드는 오른쪽 끝 */
.mst57-search-bar {
  --mst57-ctl-border: #cbd5e1;
  --mst57-ctl-w: 9.1rem;
  --mst57-label-gap: 1rem;
  --mst57-ctl-gap: 0.5rem;
  --mst57-group-gap: 2.5rem;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  min-height: 3.25rem;
  margin: 0.75rem 0.5rem 0 1.25rem;
  padding: 0.5rem 0;
  background: #e5e7eb;
  border-radius: 0.5rem;
  /* 공통 .w-right 가 1440px 이하에서 width:auto → 내용 폭만큼 밀리지 않게 */
  container-type: inline-size;
}
.mst57-search-bar :deep(> div) {
  --mst57-pad: min(8.8rem, 8.8cqi, max(2.5rem, calc((100cqi - 880px) / 2)));
  flex-wrap: wrap;
  justify-content: flex-start;
  column-gap: var(--mst57-ctl-gap);
  row-gap: 0.5rem;
  width: 100%;
  padding-inline: var(--mst57-pad);
  white-space: nowrap;
}
.mst57-search-bar :deep(> div > div:first-child) {
  margin-right: calc(var(--mst57-label-gap) - var(--mst57-ctl-gap));
}
.mst57-search-bar :deep(#storeGroup),
.mst57-search-bar :deep(> div > div:nth-child(3) > select) {
  width: var(--mst57-ctl-w);
}
.mst57-search-bar :deep(> div > div.relative.flex-1) {
  flex: 0 0 auto;
  width: 15rem;
}
/* 지역코드 블록 (PickStore 안 ml-5 블록) */
.mst57-search-bar :deep(> div > div.ml-5) {
  display: flex;
  align-items: center;
  gap: var(--mst57-label-gap);
  margin-left: 0;
  padding-left: var(--mst57-group-gap);
  flex-shrink: 0;
  min-height: 2rem;
}
.mst57-search-bar :deep(> div > div.ml-5 > span) {
  font-size: 1rem;
  font-weight: 600;
}
.mst57-search-bar :deep(> div > div.ml-5 select) {
  width: var(--mst57-ctl-w);
  height: 2rem;
  margin-left: 0;
  padding: 0 0.5rem;
}
.mst57-search-bar :deep(select),
.mst57-search-bar :deep(.pickstore-vs-shell) {
  border: 1px solid var(--mst57-ctl-border) !important;
}
.mst57-search-bar :deep(select:focus) {
  border-color: #3b82f6 !important;
}
/* 좁을 때: 둘째 줄에 지역코드 ("매장명"과 시작선 맞춤) */
@container (max-width: 999.98px) {
  .mst57-search-bar :deep(> div)::after {
    content: "";
    order: 1;
    flex-basis: 100%;
    height: 0;
  }
  .mst57-search-bar :deep(> div > div.ml-5) {
    order: 2;
    padding-left: 0;
  }
}
/* 넓을 때: 한 줄, 지역코드는 오른쪽 끝 */
@container (min-width: 1000px) {
  .mst57-search-bar :deep(> div) {
    flex-wrap: nowrap;
  }
  .mst57-search-bar :deep(> div > div.ml-5) {
    margin-left: auto !important;
  }
}

.mst57-data-area {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  margin-top: 0.75rem;
}

.mst57-content-row {
  display: flex;
  gap: 1rem;
  width: 100%;
  align-items: flex-start;
  /* 왼쪽 시작선 = 조회 AREA 시작선 (MST57_003INS 와 같은 1.25rem) */
  padding-left: 1.25rem;
  padding-right: 0.5rem;
  box-sizing: border-box;
}

/* 왼쪽 카테고리 패널 */
.mst57-category-list-wrapper {
  width: 260px;
  flex-shrink: 0;
  /* 오른쪽 상세가 스크롤돼도 카테고리 목록은 제자리 */
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  overflow: hidden;
}

.mst57-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.625rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  flex-shrink: 0;
}

.mst57-panel-title,
.mst57-section-title {
  font-size: 1.0625rem; /* 17px — 섹션 제목 */
  font-weight: 700;
  line-height: 1.25;
  color: #545876;
}

/* 서브타이틀 레이블 기호 — 소제목(섹션) 앞 파란 세로 바 (PUR03_006INS 기준) */
.mst57-panel-title,
.mst57-section-title,
.mst57-sub-form-title {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}
.mst57-panel-title::before,
.mst57-section-title::before {
  content: "";
  flex: 0 0 0.25rem;
  width: 0.25rem;
  height: 1.05em;
  border-radius: 999px;
  background: #2563eb;
}
/* 섹션 안 칸 제목(서브카테고리 하나하나)은 한 단계 아래 — 막대 대신 작은 점 */
.mst57-sub-form-title::before {
  content: "";
  flex: 0 0 0.4rem;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: #475569;
}

.mst57-category-list {
  width: 100%;
  background: #fff;
  padding: 0.5rem 0;
  /* 목록 패널 전체가 본문(데이터 영역) 높이 안에 들어가야 sticky 고정이 유지됨 */
  max-height: calc(100vh - 400px);
  overflow-y: auto;
  flex: 1;
  min-height: 200px;
}

.mst57-empty-hint {
  padding: 2rem 1.25rem;
  text-align: center;
  font-size: 0.875rem;
  line-height: 1.6;
  color: #9ca3af;
}

.mst57-empty-hint--modal {
  padding: 3rem 1rem;
}

.mst57-category-item {
  margin-bottom: 2px;
}

/* 왼쪽 카테고리 목록 — 대카테고리(폴더·개수) / 서브카테고리(트리 들여쓰기), 선택은 주황 계열 */
.mst57-category-item {
  margin: 0 0.5rem 0.25rem;
}

.mst57-category-main-btn,
.mst57-category-sub-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.mst57-category-main-btn {
  padding: 0.5rem 0.625rem;
  font-size: 0.9375rem; /* 15px — 대카테고리 */
  font-weight: 700;
  color: #1f2937;
}

.mst57-cat-icon {
  flex: 0 0 auto;
  width: 1rem;
  height: 1rem;
  color: #94a3b8;
}

.mst57-cat-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mst57-cat-count {
  flex: 0 0 auto;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.375rem;
  border-radius: 9999px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 0.75rem; /* 12px — 개수 */
  font-weight: 700;
  line-height: 1.25rem;
  text-align: center;
}

/* 서브카테고리 — 대카테고리 아이콘 아래에서 내려오는 트리 선 */
.mst57-subcategory-list {
  margin: 0.125rem 0 0.25rem 1.125rem;
  padding-left: 0.625rem;
  border-left: 1px solid #e2e8f0;
}

.mst57-subcategory-item {
  margin-top: 1px;
}

.mst57-category-sub-btn {
  position: relative;
  padding: 0.4375rem 0.625rem;
  font-size: 0.875rem; /* 14px — 서브카테고리 */
  font-weight: 500;
  color: #475569;
}

.mst57-category-sub-btn::before {
  content: "";
  position: absolute;
  left: -0.625rem;
  top: 50%;
  width: 0.5rem;
  border-top: 1px solid #e2e8f0;
}

.mst57-category-main-btn:hover,
.mst57-category-sub-btn:hover {
  background: #f1f5f9;
}

/* 선택한 항목 — 주황 (구조 표시인 파란 막대와 구분, 메뉴키 설정의 "선택한 키"와 같은 계열) */
.mst57-category-active {
  background: #fff7ed !important;
  color: #c2410c !important;
  font-weight: 700;
}

.mst57-category-active .mst57-cat-icon {
  color: #ea580c;
}

.mst57-category-active .mst57-cat-count {
  background: #ffedd5;
  color: #c2410c;
}

.mst57-category-active:hover {
  background: #ffedd5 !important;
}

/* 서브를 고른 상태의 대카테고리 — 위치만 알 수 있게 글자·아이콘만 주황 */
.mst57-category-main-btn--parent {
  color: #c2410c;
}

.mst57-category-main-btn--parent .mst57-cat-icon {
  color: #ea580c;
}

.mst57-action-buttons-left {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  border-top: 1px solid #e5e7eb;
  background: #fafafa;
}

/* 왼쪽 아래 버튼 (메인카테고리 추가·노출 순서 관리) — pnc-sub-btn, 폭만 꽉 채움 */
.mst57-left-btn {
  width: 100%;
}

/* 오른쪽 폼 영역 */
.mst57-main-category-form {
  flex: 1;
  min-width: 0;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.25rem;
  position: relative;
}

.mst57-main-placeholder {
  flex: 1;
  min-width: 0;
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px dashed #d1d5db;
  border-radius: 0.5rem;
}

.mst57-form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  gap: 0.75rem;
}

.mst57-form-grid {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 0;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  overflow: hidden;
}

.mst57-form-label {
  background: #f8f9fb;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  border-bottom: 1px solid #e5e7eb;
  border-right: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  font-weight: 600; /* 입력 항목명 — 반굵게 */
  color: #374151;
}

.mst57-form-label:nth-last-child(2) {
  border-bottom: none;
}

.mst57-label-required {
  color: #C10000;
  font-weight: 700;
}

.mst57-form-field {
  background: #fff;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
}

.mst57-form-field:last-child {
  border-bottom: none;
}

.mst57-input {
  width: 100%;
  max-width: 420px;
  height: 2rem;
  padding: 0 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.mst57-input:focus {
  outline: none;
  border-color: #C10000;
  box-shadow: 0 0 0 2px rgba(193, 0, 0, 0.12);
}

.mst57-sub-section-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
  gap: 0.75rem;
}

.mst57-sub-category-form {
  width: 100%;
  margin-top: 0.75rem;
  padding: 0.875rem;
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  scroll-margin-top: 0.75rem;
}

/* 왼쪽에서 고른 서브 칸 — 왼쪽 선택과 같은 주황 */
.mst57-sub-category-form--active {
  border-color: #f97316;
  box-shadow: 0 0 0 1px #f97316;
}

/* 대카테고리가 바뀔 때 오른쪽 내용이 살짝 올라오며 나타남 */
.mst57-data-area--enter > * {
  animation: mst57-area-enter 0.28s ease-out;
}
@keyframes mst57-area-enter {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* 고른 서브 칸 — 도착할 때 주황 테두리가 한 번 퍼짐 */
.mst57-sub-form--flash {
  animation: mst57-sub-flash 0.9s ease-out 0.15s;
}
@keyframes mst57-sub-flash {
  0%   { box-shadow: 0 0 0 1px #f97316, 0 0 0 0 rgba(249, 115, 22, 0.45); background-color: #fff7ed; }
  70%  { box-shadow: 0 0 0 1px #f97316, 0 0 0 10px rgba(249, 115, 22, 0); background-color: #fff7ed; }
  100% { box-shadow: 0 0 0 1px #f97316, 0 0 0 0 rgba(249, 115, 22, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .mst57-data-area--enter > *,
  .mst57-sub-form--flash { animation: none; }
}

.mst57-sub-form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.625rem;
  gap: 0.75rem;
}

/* 서브카테고리 칸 제목 앞 "대카테고리 -" (조금 흐리게) */
.mst57-sub-form-major {
  color: #64748b;
  font-weight: 600;
}
/* 각 서브카테고리 칸의 제목 — 섹션 제목 수준으로 키움 */
.mst57-sub-form-title {
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b; /* 진한 남회색 — 섹션 제목(#545876)보다 진하게 */
}

.mst57-sub-form-grid {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 0;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  overflow: hidden;
  background: #fff;
}

.mst57-radio-group {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.75rem 1rem;
}

.mst57-radio-group label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
}

.mst57-radio-group input[type="radio"] {
  width: 1rem;
  height: 1rem;
  cursor: pointer;
  accent-color: #C10000;
}

.mst57-date-time-field {
  flex-direction: column;
  align-items: flex-start;
  padding: 0.75rem 1rem;
  gap: 0.5rem;
}

.mst57-date-time-field > div {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.mst57-date-time-field label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  cursor: pointer;
}

.mst57-date-time-field input[type="checkbox"] {
  cursor: pointer;
  accent-color: #C10000;
}

.mst57-date-input {
  height: 2rem;
  margin-left: 0.25rem;
  padding: 0 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.8125rem;
  min-width: 9rem;
}

.mst57-date-input:focus {
  outline: none;
  border-color: #C10000;
  box-shadow: 0 0 0 2px rgba(193, 0, 0, 0.12);
}

.mst57-time-select {
  height: 2rem;
  margin-left: 0.25rem;
  padding: 0 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.8125rem;
  background: #fff;
}

.mst57-time-select:focus {
  outline: none;
  border-color: #C10000;
}

.mst57-unit {
  margin: 0 0.25rem;
  font-size: 0.8125rem;
  color: #6b7280;
}

.mst57-save-button-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 1.25rem;
}

.mst57-save-btn {
  padding: 0.625rem 1.75rem;
  font-size: 0.875rem;
}

/* 모달 */
.mst57-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 24, 39, 0.45);
  backdrop-filter: blur(2px);
}

.mst57-modal {
  width: 80%;
  height: 80%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.75rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.18);
  overflow: hidden;
}

.mst57-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.mst57-modal-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #545876;
}

.mst57-modal-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mst57-modal-close-btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background 0.15s ease;
}

.mst57-modal-close-btn:hover {
  background: #f3f4f6;
}

.mst57-modal-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  flex: 1;
  min-height: 0;
  padding: 1.25rem 1.5rem;
  overflow: hidden;
}

.mst57-drag-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #fff;
}

.mst57-drag-panel-head {
  flex-shrink: 0;
  padding: 0.625rem 1rem;
  text-align: center;
  font-weight: 700;
  font-size: 0.875rem;
  color: #545876;
  background: #f8f9fb;
  border-bottom: 1px solid #e5e7eb;
}

.mst57-drag-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.mst57-drag-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: #f3f4f6;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  cursor: grab;
  transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  user-select: none;
}

.mst57-drag-item:hover {
  background: #e5e7eb;
}

.mst57-drag-item--selected {
  background: #fef2f2;
  border-color: #fca5a5;
  box-shadow: 0 0 0 1px rgba(193, 0, 0, 0.08);
}

.mst57-drag-item--sub {
  background: #eff6ff;
}

.mst57-drag-item--sub:hover {
  background: #dbeafe;
}

.mst57-drag-handle {
  color: #9ca3af;
  font-size: 1rem;
  line-height: 1;
}

/* 반응형 */
@media (max-width: 1024px) {
  .mst57-content-row {
    flex-direction: column;
    padding-left: 1rem;
  }

  .mst57-category-list-wrapper {
    width: 100%;
  }

  .mst57-category-list {
    max-height: 240px;
  }

  .mst57-modal {
    width: 94%;
    height: 90%;
  }

  .mst57-modal-body {
    grid-template-columns: 1fr;
  }
}
</style>