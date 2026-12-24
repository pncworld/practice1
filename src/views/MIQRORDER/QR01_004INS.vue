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
      </div>
    </div>

    <div class="qr014-body mt-3 min-h-0 flex-1">
      <!-- 목록 -->
      <div class="qr014-left">
        <div class="qr014-listbar">
          <div class="qr014-title">
            배너 <span class="qr014-count">{{ viewList.length }}개</span>
            <span class="qr014-hint ml-2">{{ loaded.cd ? `${loaded.nm} 기준` : "" }}</span>
          </div>
          <!-- 상태 걸러 보기: 조회한 목록 안에서만 거름 (서버 다시 안 부름), 상태별 건수 표시 -->
          <div class="qr014-chips" role="group" aria-label="상태로 걸러 보기">
            <button
              v-for="s in STATE_FILTERS"
              :key="s.id"
              type="button"
              class="qr014-chip"
              :class="{ 'qr014-chip--on': stateFilter === s.id }"
              :aria-pressed="stateFilter === s.id"
              @click="stateFilter = s.id">
              <span v-if="s.id !== 'all'" class="qr014-dot" :class="`qr014-dot--${s.id}`"></span>
              {{ s.name }}
              <span class="qr014-chip-n">{{ stateCount(s.id) }}</span>
            </button>
          </div>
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
          <section class="qr014-sec qr014-sec--base">
            <h3 class="qr014-sec-title"><span class="qr014-sec-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="3" y="3.5" width="14" height="13" rx="1.5"/><path d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4"/></svg></span><span class="qr014-sec-tt">기본<small>제목·크기·보여 줄 매장·기간</small></span></h3>
            <div class="qr014-form">
              <label class="qr014-flabel" for="qr014-title">제목 (관리용)</label>
              <div class="qr014-cell"><input id="qr014-title" v-model="form.strTitle" class="qr014-input" maxlength="100" placeholder="손님에게는 보이지 않음" /></div>

              <!-- 크기는 고르지 않고 보여 주기만 함: 매장 QR오더 설정의 배너 크기를 따름 (2026-12-24) -->
              <div class="qr014-flabel">크기</div>
              <!-- 안내 줄도 같은 값 칸 안에 (라벨 칸이 비지 않게) -->
              <div class="qr014-stack">
                <!-- 브랜드 공통 배너만 크기를 고름: 매장 QR오더 설정 크기가 같은 매장에만 보임 -->
                <div v-if="form.lngStoreCode === 0" class="qr014-radio">
                  <label><input v-model="form.lngSize" type="radio" :value="1" /> 큰 배너 (1080 × 400)</label>
                  <label><input v-model="form.lngSize" type="radio" :value="2" /> 띠 배너 (1080 × 180)</label>
                </div>
                <div v-else class="qr014-row">
                  <span class="qr014-size-val">{{ sizeNm(form.lngSize) }} ({{ form.lngSize === 2 ? "1080 × 180" : "1080 × 400" }})</span>
                  <span v-if="storeBanner" class="qr014-hint">매장 QR오더 설정</span>
                </div>
                <p v-if="sizeNote" class="qr014-size-note">{{ sizeNote }}</p>
              </div>

              <template v-if="form.lngStoreCode === 0">
                <div class="qr014-flabel">보여 줄 매장</div>
                <div class="qr014-stack">
                <!-- 라디오 오른쪽 빈 곳에 보이는 매장 수 -->
                <div class="qr014-row">
                <div class="qr014-radio">
                  <label><input v-model="form.blnAllStore" type="radio" :value="1" /> 브랜드 전체 매장</label>
                  <label><input v-model="form.blnAllStore" type="radio" :value="0" /> 고른 매장만</label>
                </div>
                <p class="qr014-reach">
                  {{ sizeNm(form.lngSize) }} 매장
                  <b>{{ form.blnAllStore ? sizeStores.length : form.stores.length }}곳</b>에 보입니다
                  <span v-if="otherSizeCnt" class="qr014-hint">(배너 크기가 다르거나 배너를 쓰지 않는 매장 {{ otherSizeCnt }}곳은 보이지 않음)</span>
                </p>
                </div>
                <template v-if="!form.blnAllStore">
                  <div class="qr014-stores">
                    <label v-for="s in sizeStores" :key="s.lngStoreCode" class="qr014-check">
                      <input v-model="form.stores" type="checkbox" :value="s.lngStoreCode" />
                      {{ s.strStoreName || "(이름 없음)" }}({{ s.lngStoreCode }})
                    </label>
                    <span v-if="!sizeStores.length" class="qr014-hint">매장 QR오더 설정에서 {{ sizeNm(form.lngSize) }}로 정한 매장이 없습니다.</span>
                  </div>
                </template>
                </div>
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
              <label class="qr014-check"><span class="qr014-switch"><input v-model="form.blnUse" type="checkbox" role="switch" /><i aria-hidden="true"></i></span><span class="qr014-hint">끄면 기간 안이라도 보이지 않음</span></label>
            </div>
          </section>

          <section class="qr014-sec qr014-sec--act">
            <h3 class="qr014-sec-title"><span class="qr014-sec-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M7.5 9V4a1.5 1.5 0 0 1 3 0v5l3.6.8a1.5 1.5 0 0 1 1.1 1.8l-1 4.4H8.3L5 12.2a1.4 1.4 0 0 1 2-2l.5.4"/></svg></span><span class="qr014-sec-tt">배너 터치 시 동작<small>손님이 배너를 눌렀을 때</small></span></h3>
            <div class="qr014-form">
              <div class="qr014-flabel">동작</div>
              <div class="qr014-radio qr014-radio--wrap">
                <label v-for="a in ACTIONS" :key="a.id"><input v-model="form.lngAction" type="radio" :value="a.id" /> {{ a.name }}</label>
              </div>

              <template v-if="form.lngAction !== 1 && form.lngAction !== 5">
                <label class="qr014-flabel" for="qr014-url">{{ form.lngAction === 4 ? "상세 URL" : "자세히 보기 URL" }}</label>
                <div class="qr014-cell"><input id="qr014-url" v-model="form.strLinkUrl" class="qr014-input" maxlength="500" placeholder="https://..." /></div>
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

          <section class="qr014-sec qr014-sec--img">
            <h3 class="qr014-sec-title"><span class="qr014-sec-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="2.5" y="4" width="15" height="12" rx="1.5"/><circle cx="7" cy="8" r="1.3"/><path d="m3 15 4.5-4.5 3 3 2-2 4.5 4.5"/></svg></span><span class="qr014-sec-tt">이미지·내용<small>언어별로 올립니다</small></span></h3>
            <div class="qr014-langtabs">
              <button
                v-for="l in LANGS"
                :key="l.id"
                type="button"
                :class="{ on: langId === l.id, has: hasLangContent(l.id) }"
                @click="switchLang(l.id)">
                {{ l.name }}
              </button>
              <!-- 탭 오른쪽 빈 곳에 안내 (탭과 표 사이를 띄우지 않음) -->
              <span v-if="langId !== 0" class="qr014-hint qr014-langtip">비워 두면 이 언어 손님에게도 한국어 내용을 보여 줍니다.</span>
            </div>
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
                <div class="qr014-cell"><input id="qr014-ptitle" v-model="langData.title" class="qr014-input" maxlength="200" /></div>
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

          <section v-if="form.lngBannerNo" class="qr014-sec qr014-sec--log">
            <h3 class="qr014-sec-title"><span class="qr014-sec-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/></svg></span><span class="qr014-sec-tt">기록<small>등록·수정 (읽기만)</small></span></h3>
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
  { id: 0, name: "미사용" },
];
const STATE_NM = { 0: "미사용", 1: "예정", 2: "노출 중", 3: "끝남" };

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
  storeBanner.value = null;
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
/** 고른 매장의 배너 설정 (매장 QR오더 설정: 배너 사용·크기). 브랜드 공통이거나 설정이 없으면 null (2026-12-24) */
const storeBanner = ref(null);
const stateFilter = ref("all");
const listFocus = ref(-1);
const listSel = ref(-1);
const stateCount = (id) =>
  id === "all" ? banners.value.length : banners.value.filter((b) => Number(b.lngShowState) === id).length;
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
  storeBanner.value = dataOf(res).storeBanner || null;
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
const sizeNm = (n) => (Number(n) === 2 ? "띠 배너" : "큰 배너");
/** 브랜드 공통 배너가 보이는 매장 = 매장 QR오더 설정에서 배너를 쓰고 크기가 같은 매장 */
const storeFits = (st, size) => Number(st.blnUseBanner ?? 1) === 1 && (Number(st.lngBannerSize) === 2 ? 2 : 1) === size;
const sizeStores = computed(() => storeChoices.value.filter((st) => storeFits(st, form.value.lngSize)));
const otherSizeCnt = computed(() => storeChoices.value.length - sizeStores.value.length);
/** 배너 크기는 이 화면에서 고르지 않음 (매장 QR오더 설정 크기). 꼭 알아야 할 때만 안내 */
const sizeNote = computed(() => {
  const f = form.value;
  if (f.lngStoreCode === 0) return "";
  if (!storeBanner.value) return "이 매장은 매장 QR오더 설정이 없어 큰 배너로 만듭니다. 매장 QR오더 설정에서 배너 크기를 먼저 정해 주세요.";
  const parts = [];
  if (!Number(storeBanner.value.blnUseBanner)) parts.push("이 매장은 매장 QR오더 설정에서 배너를 쓰지 않도록 되어 있어 손님 화면에 배너가 보이지 않습니다.");
  if (f.lngSavedSize && f.lngSavedSize !== f.lngSize) parts.push(`이 배너는 ${sizeNm(f.lngSavedSize)}로 저장되어 있습니다. 저장하면 매장 설정 크기(${sizeNm(f.lngSize)})로 바뀌니 이미지도 그 크기로 다시 올려 주세요.`);
  return parts.join(" ");
});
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
    lngSize: Number(storeCode) > 0 && storeBanner.value ? Number(storeBanner.value.lngBannerSize) || 1 : 1,
    lngSavedSize: 0, // 저장된 배너 크기 (매장 설정 크기와 다르면 안내)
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
// 크기를 바꾸면 그 크기가 아닌 매장은 고른 목록에서 뺌
// (배너를 새로 열어 form 이 통째로 바뀐 경우는 저장된 매장을 그대로 둠)
// ※ watch 는 만들 때 바로 값을 읽으므로 반드시 form 선언 뒤에 둠 (앞에 두면 화면이 열리지 않음)
watch(
  () => [form.value, form.value.lngSize],
  ([fNew], [fOld]) => {
    if (fNew !== fOld || form.value.lngStoreCode !== 0) return;
    const ok = new Set(sizeStores.value.map((st) => Number(st.lngStoreCode)));
    form.value.stores = form.value.stores.filter((cd) => ok.has(Number(cd)));
  }
);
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
  f.lngSavedSize = f.lngSize;
  // 매장 전용 배너는 매장 QR오더 설정 크기로 보여 주고 저장 (저장된 크기와 다르면 안내)
  if (f.lngStoreCode > 0 && storeBanner.value) f.lngSize = Number(storeBanner.value.lngBannerSize) === 2 ? 2 : 1;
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
  /* 조회 AREA 통일 (기준 STK32_001INS): 콤보 높이 2rem·테두리 #cbd5e1, 매장 콤보 18rem, 그룹·구분 콤보 8rem */
  --qr014-pad: 6.5rem;
  --qr014-gap: 2.5rem;
  --qr014-ctl-w: 18rem;
  --qr014-sub-w: 8rem;
  --qr014-border: #cbd5e1;
  padding: 0.75rem var(--qr014-pad);
}
.qr014-search-grid {
  display: grid;
  grid-template-columns: repeat(1, max-content);
  justify-content: start;
  column-gap: var(--qr014-gap);
  row-gap: 0.625rem;
  align-items: center;
  width: 100%;
  min-width: 0;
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
  gap: 1.25rem;
  min-width: 0;
  min-height: 2rem;
}
.qr014-label {
  flex: 0 0 auto;
  width: max-content;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(17 24 39);
  white-space: nowrap;
}
.qr014-cell-field {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;
}
/* 매장 PickStore (compact) — 안쪽 제목 숨김, 그룹·구분 콤보는 작게, 매장 콤보는 --ctl-w */
.qr014-pick-slot :deep(> div.flex.text-base) {
  width: auto !important;
  max-width: none !important;
  min-width: 0;
  margin: 0 !important;
  align-items: center;
  gap: 0.5rem !important;
}
.qr014-pick-slot :deep(> div.flex > div:first-child) {
  display: none;
}
.qr014-pick-slot :deep(select) {
  box-sizing: border-box;
  width: var(--qr014-sub-w) !important;
  height: 2rem !important;
  border: 1px solid var(--qr014-border) !important;
  border-radius: 0.375rem;
}
.qr014-pick-slot :deep(.relative.min-w-0.flex-1) {
  flex: 0 0 var(--qr014-ctl-w) !important;
  width: var(--qr014-ctl-w) !important;
  min-width: 0 !important;
  max-width: var(--qr014-ctl-w) !important;
}
.qr014-pick-slot :deep(.pickstore-vs-shell) {
  box-sizing: border-box;
  width: 100% !important;
  max-width: none !important;
  height: 2rem !important;
  border: 1px solid var(--qr014-border) !important;
}
/* 목록 제목 줄 + 상태 칩 (선택 = 주황) */
/* 목록 머리줄과 편집 제목 줄 높이를 같게 → 그리드와 편집 영역의 위·아래 끝선이 맞음 */
.qr014-listbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 2.5rem;
  margin-bottom: 0.5rem;
}
.qr014-chips {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex-wrap: wrap;
}
.qr014-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  height: 1.75rem;
  padding: 0 0.7rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #475569;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 999px;
  white-space: nowrap;
}
.qr014-chip:hover {
  border-color: #cbd5e1;
  color: #1e293b;
}
.qr014-chip.qr014-chip--on {
  color: #c2410c;
  background: #fff7ed;
  border-color: #fdba74;
}
.qr014-chip-n {
  min-width: 1.1rem;
  padding: 0 0.3rem;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.1rem;
  text-align: center;
  color: #64748b;
  background: #f1f5f9;
  border-radius: 999px;
}
.qr014-chip--on .qr014-chip-n {
  color: #c2410c;
  background: #ffedd5;
}
/* 상태 점: 노출 중 초록 / 예정 하늘 / 끝남 회색 / 미사용 연회색 */
.qr014-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
}
.qr014-dot--2 {
  background: #22c55e;
}
.qr014-dot--1 {
  background: #38bdf8;
}
.qr014-dot--3 {
  background: #94a3b8;
}
.qr014-dot--0 {
  background: #cbd5e1;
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
/* 편집 영역은 그리드와 같은 높이까지 채움 (아래 끝선 맞춤). 내용이 더 길면 이 안에서만 스크롤 */
.qr014-scroll {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  flex: 1 1 0;
  min-height: 16rem;
  margin-bottom: 1.5rem; /* 왼쪽 그리드 아래 안내 한 줄 높이만큼 → 그리드 아래 끝선과 맞춤 */
  overflow-y: auto;
  padding-right: 0.25rem;
}
/* 이미지·내용 표가 남는 높이를 채움 → 마지막 표가 그리드 아래 끝선과 맞음 (기록 영역이 있으면 그 아래에 붙음) */
.qr014-scroll > .qr014-sec--img {
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
}
.qr014-scroll > .qr014-sec--img > .qr014-form {
  flex: 1 0 auto;
  align-content: stretch;
}
.qr014-right > .qr014-title {
  display: flex;
  align-items: center;
  min-height: 2.5rem;
  margin-bottom: 0.5rem;
}
.qr014-title {
  position: relative;
  padding-left: 0.7rem;
  font-size: 1.125rem;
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
  font-size: 0.875rem;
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
/* 영역 카드: 매장 QR오더 설정(QR01_002INS)과 같은 모양 (회색 테두리, 연회색 제목 줄, 옅은 색 아이콘) */
.qr014-sec {
  --qr014-c: #475569;
  --qr014-c-bg: #f1f5f9;
  flex: 0 0 auto;
}
.qr014-sec--base { --qr014-c: #2563eb; --qr014-c-bg: #eff6ff; }
.qr014-sec--act { --qr014-c: #0d9488; --qr014-c-bg: #f0fdfa; }
.qr014-sec--img { --qr014-c: #db2777; --qr014-c-bg: #fdf2f8; }
.qr014-sec--log { --qr014-c: #64748b; --qr014-c-bg: #f1f5f9; }
/* 영역 제목: 「새 배너」(18px, 파란 바) 아래 등급이라 15px + 아이콘, 바 없음 */
.qr014-sec-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.qr014-sec-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--qr014-c);
}
.qr014-sec-ic svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.qr014-sec-tt {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1.25rem;
  color: #111827;
}
.qr014-sec-tt small {
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}
/* 켜기/끄기 스위치 (켜짐 = 초록, QR01_002INS 와 같음) */
.qr014-switch {
  position: relative;
  flex: 0 0 auto;
  width: 2.75rem;
  height: 1.5rem;
}
.qr014-switch input {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.qr014-switch i {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #cbd5e1;
  transition: background 0.18s;
}
.qr014-switch i::after {
  content: "";
  position: absolute;
  top: 0.1875rem;
  left: 0.1875rem;
  width: 1.125rem;
  height: 1.125rem;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transition: transform 0.18s;
}
.qr014-switch input:checked + i {
  background: #22c55e;
}
.qr014-switch input:checked + i::after {
  transform: translateX(1.25rem);
}
.qr014-switch input:focus-visible + i {
  outline: 2px solid #f97316;
  outline-offset: 2px;
}
/* 입력 표: 메뉴 등록(MST01_003INS) 상세 표와 같은 모양 (회색 라벨 칸 + 흰 값 칸, 줄 높이 2.5rem) */
.qr014-form {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #fff;
}
.qr014-form > * {
  box-sizing: border-box;
  min-width: 0;
  min-height: 2.5rem;
  margin: 0;
  padding: 0.4375rem 0.625rem;
  border: 1px solid #e5e7eb;
}
.qr014-form > .qr014-flabel,
.qr014-form > div:empty {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #edf2f7;
  color: #1f2937;
  font-size: 0.9375rem;
  font-weight: 700;
  text-align: center;
  word-break: keep-all;
}
.qr014-form > p {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.25rem;
}
.qr014-cell {
  display: flex;
  align-items: center;
}
/* 한 항목의 값·안내를 한 칸 안에 세로로 (라벨 칸 하나) */
.qr014-stack {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.4rem;
}
.qr014-stack > p {
  margin: 0;
}
.qr014-span2 {
  grid-column: 1 / -1;
}
.qr014-flabel {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #334155;
}
.qr014-text {
  font-size: 0.9375rem;
  color: #1e293b;
}
.qr014-input {
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.9375rem;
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
.qr014-reach {
  margin: 0 0 0 0.75rem;
  font-size: 0.9375rem;
  color: #334155;
}
.qr014-reach b {
  color: #c2410c;
}
.qr014-size-val {
  font-size: 0.875rem;
  font-weight: 700;
  color: #1e293b;
}
.qr014-size-note {
  font-size: 0.78rem;
  color: #b45309;
}
.qr014-radio {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1.25rem;
  font-size: 0.9375rem;
}
.qr014-radio label,
.qr014-check {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.9375rem;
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
  font-size: 0.875rem;
  color: #475569;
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
  padding: 0;
  margin-bottom: -1px;
}
.qr014-langtabs button {
  padding: 0.35rem 0.9rem;
  font-size: 0.875rem;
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
  align-content: center; /* 표가 끝선까지 늘어나도 이미지는 칸 가운데 */
  gap: 0.5rem;
  flex-wrap: wrap;
}
.qr014-langtip {
  align-self: center;
  margin-left: auto;
  padding-left: 0.75rem;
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
