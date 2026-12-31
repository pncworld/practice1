/*--############################################################################
# Filename : MST01_003INS.vue                                                  
# Description : 마스터관리 > 메뉴 마스터 > 메뉴코드등록                        
# Date :2025-05-14                                                             
# Author : 권맑음                     
################################################################################*/
<template>
  <div
    class="mst003-page box-border flex h-full max-w-full min-h-0 flex-col gap-3 overflow-hidden pb-1">
  <!-- 조회조건  START-->
  <div
    class="flex shrink-0 flex-wrap items-center justify-between gap-3 overflow-y-hidden">
    <PageName></PageName>
    <div class="flex flex-wrap items-center justify-end gap-2 pr-5 mr-9">
      <button @click="searchButton" class="button search md:w-auto w-14">
        조회
      </button>
      <!-- 매장 계정 + 브랜드 공통 메뉴는 조회만 (저장·추가·삭제·초간단 등록 숨김) -->
      <button v-if="!isCommonMenuReadOnly" @click="saveButton" class="button save w-auto">저장</button>
      <button @click="excelButton" class="button excel w-auto">엑셀</button>
    </div>
  </div>
  <div
    class="absolute z-50 inset-0 bg-black bg-opacity-50 w-full h-full"
    v-if="showPopUp">
    <div
      class="fixed top-[25%] left-[25%] h-[55vh] w-[55vw] bg-white rounded-lg">
      <div
        class="grid grid-rows-[1fr,11fr,1fr] grid-cols-1 text-xl p-5 font-semibold">
        <div class="flex justify-between">
          <div>할인설정 복사</div>
          <div>
            <button class="button primary" @click="copyButton">복사</button>
          </div>
        </div>
        <div class="grid grid-rows-1 grid-cols-2 space-x-3">
          <div class="grid grid-rows-[1fr,3fr,7fr]">
            <div class="flex justify-start text-base">기준 메뉴코드</div>
            <div class="grid grid-rows-2 grid-cols-[1fr,3fr] text-sm h-20">
              <div
                class="bg-gray-100 flex justify-center items-center rounded-tl-lg border border-gray-600">
                메뉴코드
              </div>
              <div
                class="flex justify-center items-center border border-gray-600 rounded-tr-lg p-1">
                <input
                  type="text"
                  v-model="gridvalue3"
                  disabled
                  class="h-full w-full p-1" />
              </div>
              <div
                class="bg-gray-100 flex justify-center items-center rounded-bl-lg border border-gray-600">
                메뉴명
              </div>
              <div
                class="flex justify-center items-center border border-gray-600 rounded-br-lg p-1">
                <input
                  type="text"
                  v-model="gridvalue6"
                  disabled
                  class="h-full w-full p-1" />
              </div>
            </div>
            <div>
              <Realgrid
                :progname="'MST36_001INS_VUE'"
                :progid="5"
                :rowData="rowData4"
                :setStateBar="false"
                :rowStateeditable="false">
              </Realgrid>
            </div>
          </div>
          <div class="grid grid-rows-[1fr,1fr,7fr]">
            <div class="text-base flex justify-start">대상 메뉴코드 선택</div>
            <div class="grid grid-rows-1 grid-cols-[2fr,3fr] text-sm h-8">
              <div class="text-sm flex justify-center items-center">
                메뉴코드/메뉴명
              </div>
              <div class="rounded-lg border">
                <input
                  type="text"
                  v-model="searchWord5"
                  class="h-full w-full pl-1" />
              </div>
            </div>
            <div>
              <Realgrid
                :progname="'MST36_001INS_VUE'"
                :progid="4"
                :showCheckBar="true"
                :setStateBar="false"
                :rowStateeditable="false"
                :rowData="rowData5"
                :searchColId="'menuCd,menuNm'"
                :searchWord3="searchWord5"
                @checkedRowData="checkedRowData5">
              </Realgrid>
            </div>
          </div>
        </div>
        <div class="flex justify-end mt-2">
          <button type="button" @click="closePopUp" class="whitebutton mst003-sub-btn">
            닫기
          </button>
        </div>
      </div>
    </div>
  </div>
  <div
    class="absolute z-50 inset-0 bg-black bg-opacity-50 w-full h-full"
    v-if="showDeliveryCopyPopUp">
    <div class="fixed top-[28%] left-[30%] w-[40vw] min-w-[32rem] bg-white rounded-lg">
      <div class="grid grid-cols-1 text-base p-5 font-semibold gap-3">
        <div class="flex items-center justify-between">
          <div class="text-xl">배달메뉴 설정 복사</div>
          <button class="button primary" @click="copyDeliveryMenuToStore">복사</button>
        </div>
        <div class="grid grid-cols-[1fr,4fr] items-center gap-2 text-sm">
          <div class="bg-gray-100 flex justify-center items-center rounded-md border border-gray-300 h-8">
            기준 메뉴코드
          </div>
          <input
            type="text"
            :value="selectedMenuCodeForDelivery || gridvalue3"
            disabled
            class="mst003-control w-full bg-gray-100" />
        </div>
        <div class="grid grid-cols-[1fr,4fr] items-center gap-2 text-sm">
          <div class="bg-gray-100 flex justify-center items-center rounded-md border border-gray-300 h-8">
            기준 메뉴명
          </div>
          <input
            type="text"
            :value="gridvalue6"
            disabled
            class="mst003-control w-full bg-gray-100" />
        </div>
        <div class="grid grid-cols-[1fr,4fr] items-center gap-2 text-sm">
          <div class="bg-gray-100 flex justify-center items-center rounded-md border border-gray-300 h-8">
            기준 매장
          </div>
          <input
            type="text"
            :value="deliveryCopyBaseStoreLabel"
            disabled
            class="mst003-control w-full bg-gray-100" />
        </div>
        <div class="grid grid-cols-[1fr,4fr] items-center gap-2 text-sm">
          <div class="bg-gray-100 flex justify-center items-center rounded-md border border-gray-300 h-8">
            대상 매장
          </div>
          <div class="mst003-vselect-slot min-w-0">
            <v-select
              v-model="deliveryCopyTargetStoreCd"
              :options="imageStoreOptions"
              label="strName"
              placeholder="매장 선택"
              class="custom-select2"
              append-to-body
              :clearable="true"
              :reduce="(item) => String(item.lngStoreCode)" />
          </div>
        </div>
        <div class="flex justify-end mt-1">
          <button type="button" @click="closeDeliveryCopyPopUp" class="whitebutton mst003-sub-btn">
            닫기
          </button>
        </div>
      </div>
    </div>
  </div>
  <div
    class="z-10 w-full min-w-0 shrink-0 overflow-x-auto rounded-lg bg-gray-200 px-12 py-4">
    <div class="mst003-search-grid min-w-0">
      <div class="mst003-cell">
        <span class="mst003-sg-label">매장명</span>
        <div class="mst003-cell-field mst003-pick-slot min-w-0">
          <PickStore
            compactSearchBar
            main-name="매장명"
            @update:storeGroup="lngStoreGroup"
            @update:storeCd="handleStoreCd"
            @storeNm="handlestoreNm"
            :hidesub="hidesub"
            :hideAttr="hideAttr"
            @update:ischanged="handleinitAll"
            @update:ischanged2="searchinit"></PickStore>
        </div>
      </div>
    </div>
  </div>
  <!-- AI 대화 팝업: 대화로 등록할 메뉴를 만들고, 적용은 기존 addRow 경로 -->
  <Teleport to="body">
    <div v-if="aiChatOpen" class="mst003-chat-mask">
      <!-- 제목줄을 끌어 이동, 오른쪽 아래 모서리를 끌어 크기 조정 -->
      <div
        ref="aiChatPopupRef"
        class="mst003-chat-popup"
        :style="aiChatPopupStyle"
        role="dialog"
        aria-modal="true">
        <div class="mst003-chat-head" @pointerdown="startAiChatDrag">
          <h2 class="mst003-chat-title">
            AI 메뉴관리 도우미
            <span v-if="!isStoreImageFeatureEnabled && clickedStoreNm" class="mst003-chat-store"
              >· {{ clickedStoreNm }}</span
            >
          </h2>
          <div class="flex shrink-0 gap-2">
            <button
              type="button"
              class="pnc-sub-btn pnc-sub-btn--rose"
              :disabled="aiChatLoading"
              @click="resetAiChat">
              <svg
                class="pnc-sub-btn__icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false">
                <path
                  d="M12 5v14M5 12h14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round" />
              </svg>
              새 대화
            </button>
            <button
              type="button"
              class="pnc-sub-btn pnc-sub-btn--gray"
              @click="closeAiChat">
              <svg
                class="pnc-sub-btn__icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round" />
              </svg>
              닫기
            </button>
          </div>
        </div>
        <div v-if="aiChatTestMode" class="mst003-ai-test">
          테스트 모드: AI를 호출하지 않은 고정 예시 응답입니다. 저장하지 마세요.
        </div>
        <div ref="aiChatLogRef" class="mst003-chat-log">
          <div
            v-for="(msg, idx) in aiChatDisplayMessages"
            :key="idx"
            class="mst003-chat-row"
            :class="msg.role === 'user' ? 'mst003-chat-row--user' : 'mst003-chat-row--ai'">
            <span
              v-if="msg.role !== 'user'"
              class="mst003-chat-avatar"
              :class="{ 'mst003-chat-avatar--typing': msg.typing }">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M12 2.8v2.6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round" />
                <circle cx="12" cy="2.6" r="1.2" fill="currentColor" />
                <circle
                  cx="12"
                  cy="13.6"
                  r="8.2"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8" />
                <g class="mst003-robot-eyes">
                  <circle cx="9" cy="12.6" r="1.4" fill="currentColor" />
                  <circle cx="15" cy="12.6" r="1.4" fill="currentColor" />
                </g>
                <path
                  d="M9.3 16.3c1.6 1.3 3.8 1.3 5.4 0"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round" />
              </svg>
            </span>
            <div class="mst003-chat-bubble">
              <!-- 대분류·소분류 단계: 말풍선 안 라디오로 고르면 그 선택을 바로 보낸다 (입력창에 직접 써도 됨) -->
              <template v-if="msg.choices">
                <label
                  v-for="g in aiChatGroupChoices"
                  :key="g.code"
                  class="mst003-chat-choice">
                  <input
                    type="radio"
                    name="aiChatGroupChoice"
                    :value="g.code"
                    :disabled="aiChatLoading"
                    @change="chooseAiChatGroup(g)" />
                  <span>{{ g.label || `[${g.code}] ${g.name}` }}</span>
                </label>
                <button
                  v-if="aiChatNewGroupKind"
                  type="button"
                  class="mst003-chat-choice mst003-chat-choice-new"
                  :disabled="aiChatLoading"
                  @click="startAiNewGroupName">
                  + {{ aiChatNewGroupKind === "SUB" ? "소분류" : "대분류" }} 신규 추가
                </button>
              </template>
              <!-- 시작 안내: 입력 예시만 보여 준다 (버튼 없음, 문장을 입력하면 AI가 작업 종류를 판단) -->
              <template v-else-if="msg.startMenu">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-examples-title">예시</div>
                <ul class="mst003-chat-examples">
                  <li v-for="ex in aiStartExamples" :key="ex.label">
                    <span class="mst003-chat-examples-label">{{ ex.label }}</span>
                    {{ ex.text }}
                  </li>
                </ul>
              </template>
              <!-- 메뉴 조회 결과: 행을 누르면 메뉴 목록 그리드에서 그 메뉴로 이동 -->
              <template v-else-if="msg.searchRows">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-if="msg.searchRows.length > 0" class="mst003-chat-result-wrap">
                  <table class="mst003-chat-lang mst003-chat-result">
                    <thead>
                      <tr>
                        <th>메뉴코드</th>
                        <th>메뉴명</th>
                        <th class="text-right">판매가</th>
                        <th>분류</th>
                        <th>사용여부</th>
                        <th v-if="msg.searchDateLabel">{{ msg.searchDateLabel }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="r in msg.searchRows"
                        :key="r.code"
                        class="mst003-chat-result-row"
                        title="누르면 메뉴 목록에서 이 메뉴로 이동합니다"
                        @click="focusAiMenuRowFromChat(r.code)">
                        <td>{{ r.code }}</td>
                        <td>{{ r.name }}</td>
                        <td class="text-right">{{ r.price }}</td>
                        <td>{{ r.group || "-" }}</td>
                        <td :class="{ 'text-red-600': r.use === '미사용' }">{{ r.use }}</td>
                        <td v-if="msg.searchDateLabel" class="whitespace-nowrap">{{ r.date }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
              <!-- 메뉴명 오타 확인: 고친 이름으로 변경 / 그대로 사용 (한 번만 누를 수 있음) -->
              <template v-else-if="msg.typoFix">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="msg.typoDone || aiChatLoading || !AI_TYPO_FIX_STEPS.includes(aiChatStep)"
                    @click="answerAiChatTypo(msg, true)">
                    '{{ msg.typoFix.to }}'(으)로 변경
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="msg.typoDone || aiChatLoading || !AI_TYPO_FIX_STEPS.includes(aiChatStep)"
                    @click="answerAiChatTypo(msg, false)">
                    그대로 사용
                  </button>
                </div>
              </template>
              <!-- 메뉴 이미지 안내: 말풍선 안 「이미지 선택」·「이미지 없음」 (가장 최근 안내에서, 이미지 단계일 때만 누를 수 있음) -->
              <template v-else-if="msg.imageAsk">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'image' || aiChatLoading || msg.imageAskSeq !== aiChatImageAskSeqNow"
                    @click="chooseAiChatImageFile">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <rect
                        x="3.5"
                        y="5"
                        width="17"
                        height="14"
                        rx="2"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2" />
                      <circle cx="9" cy="10" r="1.6" fill="currentColor" />
                      <path
                        d="M4.5 17l5-4.5 3.5 3 2.5-2 4 3.5"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linejoin="round" />
                    </svg>
                    이미지 선택
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'image' || aiChatLoading || msg.imageAskSeq !== aiChatImageAskSeqNow"
                    @click="skipAiChatImage">
                    이미지 없음
                  </button>
                </div>
              </template>
              <!-- 메뉴 매출 (안 팔린 메뉴는 판매가·분류): 행을 누르면 메뉴 목록 그리드에서 그 메뉴로 이동 -->
              <template v-else-if="msg.salesRows">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-if="msg.salesRows.length > 0" class="mst003-chat-result-wrap">
                  <table class="mst003-chat-lang mst003-chat-result">
                    <thead>
                      <tr v-if="msg.salesUnsold">
                        <th>메뉴코드</th>
                        <th>메뉴명</th>
                        <th class="text-right">판매가</th>
                        <th>분류</th>
                      </tr>
                      <tr v-else>
                        <th class="text-right">순위</th>
                        <th>메뉴코드</th>
                        <th>메뉴명</th>
                        <th class="text-right">수량</th>
                        <th class="text-right">실매출</th>
                        <th class="text-right">구성비</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="r in msg.salesRows"
                        :key="r.code"
                        class="mst003-chat-result-row"
                        title="누르면 메뉴 목록에서 이 메뉴로 이동합니다"
                        @click="focusAiMenuRowFromChat(r.code)">
                        <template v-if="msg.salesUnsold">
                          <td>{{ r.code }}</td>
                          <td>{{ r.name }}</td>
                          <td class="text-right">{{ r.price }}</td>
                          <td>{{ r.group || "-" }}</td>
                        </template>
                        <template v-else>
                          <td class="text-right">{{ r.rank }}</td>
                          <td>{{ r.code }}</td>
                          <td>{{ r.name }}</td>
                          <td class="text-right">{{ r.cnt }}</td>
                          <td class="text-right">{{ r.amt }}</td>
                          <td class="text-right">{{ r.rate }}</td>
                        </template>
                      </tr>
                    </tbody>
                    <!-- 하단 합계: 앞 N개 합계 + 전체 합계 (전부 보이면 합계 한 줄) -->
                    <tfoot v-if="!msg.salesUnsold && msg.salesFoot && msg.salesFoot.length > 0">
                      <tr
                        v-for="(f, fIdx) in msg.salesFoot"
                        :key="'foot-' + fIdx"
                        class="mst003-chat-result-foot"
                        :class="{ 'mst003-chat-result-foot--all': fIdx === msg.salesFoot.length - 1 }">
                        <td colspan="3">{{ f.label }}</td>
                        <td class="text-right">{{ f.cnt }}</td>
                        <td class="text-right">{{ f.amt }}</td>
                        <td class="text-right">{{ f.rate }}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </template>
              <!-- 매출 나눠 보기: 요일별·시간별·시간대(런치·디너 등)별 합계, 가장 많이 팔린 구분은 굵게 -->
              <template v-else-if="msg.breakdownRows">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-if="msg.breakdownRows.length > 0" class="mst003-chat-result-wrap">
                  <table class="mst003-chat-lang mst003-chat-result">
                    <thead>
                      <tr>
                        <th>{{ msg.breakdownLabel }}</th>
                        <th class="text-right">수량</th>
                        <th class="text-right">실매출</th>
                        <th class="text-right">구성비</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="r in msg.breakdownRows"
                        :key="r.key"
                        :class="{ 'font-semibold text-blue-700': r.peak }">
                        <td>{{ r.name }}</td>
                        <td class="text-right">{{ r.cnt }}</td>
                        <td class="text-right">{{ r.amt }}</td>
                        <td class="text-right">{{ r.rate }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
              <!-- 분류 목록: 대분류별 소분류와 메뉴 수 -->
              <template v-else-if="msg.groupRows">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-if="msg.groupRows.length > 0" class="mst003-chat-result-wrap">
                  <table class="mst003-chat-lang mst003-chat-result">
                    <thead>
                      <tr>
                        <th>대분류</th>
                        <th>소분류</th>
                        <th class="text-right">메뉴 수</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="r in msg.groupRows" :key="r.key">
                        <td v-if="r.span" :rowspan="r.span" class="font-semibold">{{ r.main }}</td>
                        <td :class="{ 'text-gray-400': r.cnt === '-' }">{{ r.sub }}</td>
                        <td class="text-right">{{ r.cnt }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
              <!-- 메뉴 수정: 대상 메뉴가 여러 개일 때 선택 -->
              <template v-else-if="msg.editPick">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-check-list">
                  <label
                    v-for="r in msg.editPick"
                    :key="r.lngCode"
                    class="mst003-chat-choice">
                    <input
                      type="radio"
                      name="aiEditPick"
                      :disabled="aiChatStep !== 'editPick' || aiChatLoading"
                      @change="pickAiEditTarget(r)" />
                    <span>[{{ r.lngCode }}] {{ r.strName }} ({{ formatAiPrice(r.lngPrice) }}원)</span>
                  </label>
                </div>
              </template>
              <!-- 품절 처리: 매장·메뉴 고르기 (2026-12-09) -->
              <template v-else-if="msg.soldPick">
                <div><span v-if="msg.soldStore" style="color: #2563eb; font-weight: 600">{{ msg.soldStore }}</span><span v-for="(part, pIdx) in splitAiSoldStatus(msg.content)" :key="pIdx" :class="{ 'mst003-chat-key': part.key }">{{ part.text }}</span></div>
                <div class="mst003-chat-check-list" style="display: flex; flex-direction: column; align-items: flex-start">
                  <label
                    v-for="p in msg.soldPick"
                    :key="p.key"
                    class="mst003-chat-choice">
                    <input
                      v-if="msg.soldMulti"
                      v-model="msg.soldChecked"
                      type="checkbox"
                      :value="p.key"
                      :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq" />
                    <input
                      v-else
                      type="radio"
                      :name="'aiSoldPick' + msg.soldSeq"
                      :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq"
                      @change="pickAiSold(p)" />
                    <span
                      v-if="p.state"
                      :style="{
                        display: 'inline-block',
                        padding: '0 6px',
                        marginRight: '4px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        background: aiSoldStateColor(p.stateNum).bg,
                        color: aiSoldStateColor(p.stateNum).fg,
                      }"
                      >{{ p.state }}</span
                    >
                    <span>{{ p.label }}</span>
                  </label>
                </div>
                <div v-if="msg.soldMulti" class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn mst003-key-go"
                    :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq || !(msg.soldChecked || []).length"
                    @click="pickAiSoldMany(msg)">
                    선택한 {{ (msg.soldChecked || []).length }}개 처리
                  </button>
                </div>
                <div v-if="msg.keyBack && msg.keyBack.length" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                <button
                  v-for="b in msg.keyBack"
                  :key="b.kind"
                  type="button"
                  class="pnc-sub-btn pnc-sub-btn--gray mst003-key-back"
                  :disabled="aiChatLoading || !aiKeyBackLive(msg)"
                  @click="backAiKey(b)">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  {{ b.label }}
                </button>
              </div>
            </template>
              <!-- 메뉴키(포스 화면 버튼) 위치·추가·삭제 확인 (2026-12-09) -->
            <template v-else-if="msg.keyRows">
              <div><span v-if="msg.soldStore" style="color: #2563eb; font-weight: 600">{{ msg.soldStore }}</span>{{ aiBreakLines(msg.content) }}</div>
              <div v-for="w in msg.editWarns || []" :key="w" class="font-semibold text-red-600">{{ w }}</div>
              <table v-if="!msg.keyHideTable" class="mst003-chat-lang mst003-chat-summary mst003-key-table">
                <thead>
                  <tr>
                    <th>메뉴코드</th>
                    <th>메뉴명</th>
                    <th>가격</th>
                    <th>현재 위치</th>
                    <th v-if="msg.keyAfter">변경 후</th>
                    <th v-if="msg.keyRowAct">작업</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in msg.keyRows" :key="row.code">
                    <td class="mst003-key-nowrap" data-label="메뉴코드">{{ row.code }}</td>
                    <td class="mst003-key-nowrap" data-label="메뉴명">{{ row.name }}</td>
                    <td class="mst003-key-nowrap mst003-key-price" data-label="가격">{{ row.price }}</td>
                    <td class="mst003-key-pos" data-label="현재 위치">{{ row.pos }}</td>
                    <td v-if="msg.keyAfter" class="font-semibold text-blue-700" data-label="변경 후">{{ row.after }}</td>
                    <td v-if="msg.keyRowAct" class="mst003-key-nowrap" data-label="작업">
                      <button
                        v-if="row.act"
                        type="button"
                        class="pnc-sub-btn"
                        :class="row.act === 'add' ? 'mst003-key-go' : 'pnc-sub-btn--gray'"
                        style="height: 1.75rem; padding: 0 8px; font-size: 12px"
                        :disabled="aiChatLoading || !aiKeyBackLive(msg)"
                        @click="rowAiKey(row, row.act)">
                        <svg v-if="row.act !== 'add'" class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
                          <path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                        </svg>
                        {{ row.act === "add" ? "넣기" : "빼기" }}
                      </button>
                      <span v-else>-</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div v-if="msg.keyAsk" style="margin-top: 6px; font-weight: 600">{{ msg.keyAsk }}</div>
              <div v-if="msg.keyScreens" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px">
                <button
                  v-for="o in msg.keyScreens"
                  :key="o.key"
                  type="button"
                  class="pnc-sub-btn"
                  :style="
                    msg.keyScreenSel === o.key
                      ? { borderColor: '#f97316', color: '#ffffff', backgroundColor: '#f97316' }
                      : o.rec
                        ? { borderColor: '#f97316', color: '#c2410c', backgroundColor: '#fff7ed' }
                        : {}
                  "
                  :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq"
                  @click="selectAiKeyScreen(msg, o)">
                  {{ o.name }}
                </button>
              </div>
              <template v-if="msg.keyCells">
                <div v-for="pg in msg.keyCells" :key="pg.page" style="margin-top: 6px">
                  <div v-if="msg.keyCells.length > 1" style="font-size: 12px; color: #64748b">{{ pg.page }}쪽</div>
                  <div :style="{ display: 'grid', gridTemplateColumns: `repeat(${msg.keyCols || 5}, minmax(0, 1fr))`, gap: '4px', maxWidth: msg.keyCols === 4 ? '23rem' : '28rem' }">
                    <template v-for="c in pg.cells" :key="c.seq">
                      <button
                        v-if="c.free"
                        type="button"
                        :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq"
                        :style="{
                          height: '2.4rem',
                          borderRadius: '6px',
                          border: msg.keySel === c.seq || c.rec ? '2px solid #f97316' : '1px dashed #94a3b8',
                          background: msg.keySel === c.seq ? '#f97316' : c.rec ? '#fff7ed' : '#ffffff',
                          color: msg.keySel === c.seq ? '#ffffff' : c.rec ? '#c2410c' : '#0f172a',
                          fontWeight: 700,
                          fontSize: '13px',
                        }"
                        @click="selectAiKeyCell(msg, c.seq)">
                        {{ c.seq }}
                      </button>
                      <div
                        v-else
                        :title="c.name + (c.part ? ' (일부 포스에서 사용 중)' : '')"
                        style="
                          height: 2.4rem;
                          border-radius: 6px;
                          background: #e5e7eb;
                          color: #475569;
                          font-size: 11px;
                          line-height: 1.15;
                          padding: 2px 3px;
                          overflow: hidden;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          text-align: center;
                          word-break: break-all;
                        ">
                        {{ c.name }}
                      </div>
                    </template>
                  </div>
                </div>
              </template>
              <div v-if="msg.keyNote" style="margin-top: 4px; font-size: 12px; color: #64748b">※ {{ msg.keyNote }}</div>
              <div v-if="msg.keyConfirm" class="mst003-chat-confirm-btns">
                <button
                  type="button"
                  class="pnc-sub-btn"
                  :disabled="aiChatStep !== 'editConfirm' || aiChatLoading || aiEditPending?.seq !== msg.editSeq"
                  @click="saveAiEdit">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  저장
                </button>
                <button
                  type="button"
                  class="pnc-sub-btn pnc-sub-btn--gray"
                  :disabled="aiChatStep !== 'editConfirm' || aiChatLoading || aiEditPending?.seq !== msg.editSeq"
                  @click="cancelAiEdit">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
                    <path d="M9 9l6 6M15 9l-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                  </svg>
                  취소
                </button>
              </div>
              <!-- 고른 화면으로 진행 (화면 버튼을 누르면 선택만 되고, 이 버튼을 눌러야 배치도로 간다) -->
              <div v-if="msg.keyScreens" style="margin-top: 8px">
                <div v-if="!aiKeyScreenPicked(msg)" style="font-size: 12px; color: #64748b">화면을 누르면 선택됩니다. 선택한 뒤 아래 버튼으로 진행해 주세요.</div>
                <button
                  v-else
                  type="button"
                  class="pnc-sub-btn mst003-key-go"
                  :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq"
                  @click="pickAiSold(aiKeyScreenPicked(msg))">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  「{{ aiKeyScreenPicked(msg).name }}」 배치 보기
                </button>
              </div>
              <!-- 배치도에서 고른 칸으로 진행 (번호를 누르면 선택만 되고, 이 버튼을 눌러야 확인 표로 간다) -->
              <div v-if="msg.keyCells" style="margin-top: 8px">
                <div v-if="!msg.keySel" style="font-size: 12px; color: #64748b">번호를 누르면 그 칸이 선택됩니다. 선택한 뒤 아래 버튼으로 진행해 주세요.</div>
                <button
                  v-else
                  type="button"
                  class="pnc-sub-btn mst003-key-go"
                  :disabled="aiChatStep !== 'soldPick' || aiChatLoading || msg.soldSeq !== aiSoldPickSeq"
                  @click="pickAiKeyCell(msg.keySel)">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  {{ msg.keySel }}번 칸에 넣기
                </button>
              </div>
              <!-- 앞 단계로 돌아가기 (매장·메뉴·화면·칸 다시 선택) -->
              <div v-if="msg.keyBack && msg.keyBack.length" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                <button
                  v-for="b in msg.keyBack"
                  :key="b.kind"
                  type="button"
                  class="pnc-sub-btn pnc-sub-btn--gray mst003-key-back"
                  :disabled="aiChatLoading || !aiKeyBackLive(msg)"
                  @click="backAiKey(b)">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  {{ b.label }}
                </button>
              </div>
            </template>
            <!-- 메뉴 수정 확인: 변경 전/후 + 수정 저장 / 취소 -->
              <template v-else-if="msg.editRows">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-for="w in msg.editWarns || []" :key="w" class="font-semibold text-red-600">{{ w }}</div>
                <table class="mst003-chat-lang mst003-chat-summary">
                  <thead>
                    <tr>
                      <th>항목</th>
                      <th>변경 전</th>
                      <th>변경 후</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in msg.editRows" :key="row.label">
                      <th>{{ row.label }}</th>
                      <td>{{ row.before }}</td>
                      <td class="font-semibold" :class="aiSoldIsLabel(row.after) ? 'text-red-600' : 'text-blue-700'">{{ row.after }}</td>
                    </tr>
                  </tbody>
                </table>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'editConfirm' || aiChatLoading || aiEditPending?.seq !== msg.editSeq"
                    @click="saveAiEdit">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    수정 저장
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'editConfirm' || aiChatLoading || aiEditPending?.seq !== msg.editSeq"
                    @click="cancelAiEdit">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2" />
                      <path
                        d="M9 9l6 6M15 9l-6 6"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round" />
                    </svg>
                    취소
                  </button>
                </div>
              </template>
              <!-- 조정한 이미지 미리보기 -->
              <template v-else-if="msg.image">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-img-wrap">
                  <img
                    :src="msg.image"
                    alt="조정한 메뉴 이미지"
                    class="mst003-chat-img"
                    @click="aiChatZoomImage = msg.image" />
                  <!-- 미리보기 확대 -->
                  <button
                    type="button"
                    class="mst003-chat-img-zoom"
                    title="확대"
                    @click="aiChatZoomImage = msg.image">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <circle
                        cx="10.5"
                        cy="10.5"
                        r="6.5"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2" />
                      <path
                        d="M10.5 7.5v6M7.5 10.5h6M15.5 15.5l4.5 4.5"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round" />
                    </svg>
                    확대
                  </button>
                </div>
              </template>
              <!-- 이미지 등록 확인: 등록 / 다시 선택 (확인 단계일 때만 누를 수 있음) -->
              <template v-else-if="msg.imageConfirm">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'imageConfirm'"
                    @click="confirmAiChatImage(true)">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    등록
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'imageConfirm'"
                    @click="confirmAiChatImage(false)">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    다시 선택
                  </button>
                </div>
              </template>
              <!-- 다국어 제안: 한국어(입력한 메뉴명)·영어·일본어·중국어 + 등록/취소 (가장 최근 제안에서만 누를 수 있음) -->
              <template v-else-if="msg.multiLang">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <table class="mst003-chat-lang">
                  <tbody>
                    <tr v-for="l in AI_LANG_ROWS" :key="l.key">
                      <th>{{ l.label }}</th>
                      <td>{{ msg.multiLang[l.key] || "-" }}</td>
                    </tr>
                  </tbody>
                </table>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'multiLang' || aiChatPendingLang?.seq !== msg.langSeq"
                    @click="confirmAiChatMultiLang(true)">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    등록
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'multiLang' || aiChatPendingLang?.seq !== msg.langSeq"
                    @click="confirmAiChatMultiLang(false)">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <circle
                        cx="12"
                        cy="12"
                        r="8.25"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2" />
                      <path
                        d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round" />
                    </svg>
                    취소
                  </button>
                </div>
              </template>
              <!-- 메뉴코드 예시: '이 코드 사용' 버튼으로 확정 (메뉴코드 단계일 때만 누를 수 있음) -->
              <template v-else-if="msg.codeConfirm">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'code'"
                    @click="useSuggestedAiChatCode">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    자동생성 코드 사용
                  </button>
                </div>
              </template>
              <!-- 추가 설정 안내: 항목 이름 강조 + 바로 고를 수 있는 버튼 (추가 설정 단계일 때만 누를 수 있음) -->
              <template v-else-if="msg.optionsMenu">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <div class="mst003-chat-confirm-btns">
                  <button
                    v-for="chip in msg.chips || AI_CHAT_OPTION_CHIPS"
                    :key="chip"
                    type="button"
                    class="pnc-sub-btn"
                    :class="{ 'pnc-sub-btn--gray': chip === '완료' }"
                    :disabled="aiChatStep !== 'options'"
                    @click="chooseAiChatOption(chip)">
                    {{ chip }}
                  </button>
                </div>
              </template>
              <!-- 메뉴키: 매장 체크박스 (포스는 표시하지 않음) -->
              <template v-else-if="msg.menuKeyStores">
                <div>
                  <span
                    v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                    :key="pIdx"
                    :class="{ 'mst003-chat-key': part.key }"
                    >{{ part.text }}</span
                  >
                </div>
                <div class="mst003-chat-check-list">
                  <label
                    v-for="s in aiChatKeyStores"
                    :key="s.code"
                    class="mst003-chat-choice">
                    <input
                      type="checkbox"
                      :value="s.code"
                      v-model="aiChatKeyChecked"
                      :disabled="aiChatStep !== 'menuKeyStore'" />
                    <span>{{ s.name }}</span>
                  </label>
                </div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'menuKeyStore' || aiChatLoading"
                    @click="confirmAiChatKeyStores">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 12h14M13 6l6 6-6 6"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    다음
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'menuKeyStore'"
                    @click="cancelAiChatMenuKey">
                    취소
                  </button>
                </div>
              </template>
              <!-- 메뉴키: 매장별 배치 화면 라디오 (선택한 화면의 마지막 위치에 추가) -->
              <template v-else-if="msg.regKeyCells">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div v-for="pg in msg.regKeyCells" :key="pg.page" style="margin-top: 6px">
                  <div v-if="msg.regKeyCells.length > 1" style="font-size: 12px; color: #64748b">{{ pg.page }}쪽</div>
                  <div :style="{ display: 'grid', gridTemplateColumns: `repeat(${msg.regKeyCols || 5}, minmax(0, 1fr))`, gap: '4px', maxWidth: msg.regKeyCols === 4 ? '23rem' : '28rem' }">
                    <template v-for="c in pg.cells" :key="c.seq">
                      <button
                        v-if="c.free"
                        type="button"
                        :disabled="aiChatStep !== 'menuKeyCell' || aiChatLoading || msg.regKeySeq !== aiChatKeyCellSeq"
                        :style="{
                          height: '2.4rem',
                          borderRadius: '6px',
                          border: msg.regKeySel === c.seq || c.rec ? '2px solid #f97316' : '1px dashed #94a3b8',
                          background: msg.regKeySel === c.seq ? '#f97316' : c.rec ? '#fff7ed' : '#ffffff',
                          color: msg.regKeySel === c.seq ? '#ffffff' : c.rec ? '#c2410c' : '#0f172a',
                          fontWeight: 700,
                          fontSize: '13px',
                        }"
                        @click="selectAiChatKeyCell(msg, c.seq)">
                        {{ c.seq }}
                      </button>
                      <div
                        v-else
                        :title="c.name"
                        style="
                          height: 2.4rem;
                          border-radius: 6px;
                          background: #e5e7eb;
                          color: #475569;
                          font-size: 11px;
                          line-height: 1.15;
                          padding: 2px 3px;
                          overflow: hidden;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          text-align: center;
                          word-break: break-all;
                        ">
                        {{ c.name }}
                      </div>
                    </template>
                  </div>
                </div>
                <div style="margin-top: 8px">
                  <div v-if="!msg.regKeySel" style="font-size: 12px; color: #64748b">번호를 누르면 그 칸이 선택됩니다. 선택한 뒤 아래 버튼으로 진행해 주세요.</div>
                  <button
                    v-else
                    type="button"
                    class="pnc-sub-btn mst003-key-go"
                    :disabled="aiChatStep !== 'menuKeyCell' || aiChatLoading || msg.regKeySeq !== aiChatKeyCellSeq"
                    @click="confirmAiChatKeyCell(msg.regKeySel)">
                    <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    {{ msg.regKeySel }}번 칸에 넣기
                  </button>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px">
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray mst003-key-back"
                    :disabled="aiChatStep !== 'menuKeyCell' || aiChatLoading || msg.regKeySeq !== aiChatKeyCellSeq"
                    @click="backAiChatKeyCell">
                    <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path d="M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    화면 다시 선택
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'menuKeyCell' || aiChatLoading || msg.regKeySeq !== aiChatKeyCellSeq"
                    @click="cancelAiChatMenuKey">
                    취소
                  </button>
                </div>
              </template>
              <!-- 메뉴키: 포스·키오스크가 둘 다 있으면 어느 기기에 넣을지 고른다 (2026-12-30) -->
              <template v-else-if="msg.menuKeyDevice">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    v-for="chip in AI_KEY_DEVICE_CHIPS"
                    :key="chip"
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'menuKeyDevice' || aiChatLoading"
                    @click="chooseAiChatKeyDevice(chip)">
                    {{ chip }}
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'menuKeyDevice' || aiChatLoading"
                    @click="cancelAiChatMenuKey">
                    취소
                  </button>
                </div>
              </template>
              <template v-else-if="msg.menuKeyScreens">
                <div>
                  <span
                    v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                    :key="pIdx"
                    :class="{ 'mst003-chat-key': part.key }"
                    >{{ part.text }}</span
                  >
                </div>
                <div
                  v-for="r in aiChatKeyScreens"
                  :key="`${r.code}_${r.device}`"
                  class="mst003-chat-key-store">
                  <div class="mst003-chat-key-store-name">{{ r.name }}{{ r.deviceName ? ` (${r.deviceName})` : "" }}</div>
                  <div v-if="r.message" class="mst003-ai-test">{{ r.message }}</div>
                  <label
                    v-for="sc in r.screens"
                    :key="sc.no"
                    class="mst003-chat-choice">
                    <input
                      type="radio"
                      :name="`aiChatKeyScreen_${r.code}_${r.device}`"
                      :value="sc.no"
                      v-model="r.selected"
                      :disabled="aiChatStep !== 'menuKeyScreen'" />
                    <span>{{ sc.name }}</span>
                  </label>
                </div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'menuKeyScreen'"
                    @click="confirmAiChatKeyScreens">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    확인
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'menuKeyScreen'"
                    @click="cancelAiChatMenuKey">
                    취소
                  </button>
                </div>
              </template>
              <!-- 메뉴 상세 설정 필요 여부: 예 / 아니오 -->
              <template v-else-if="msg.detailAsk">
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="aiChatStep !== 'detailAsk'"
                    @click="answerAiChatDetailAsk(true)">
                    예
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'detailAsk'"
                    @click="answerAiChatDetailAsk(false)">
                    아니오
                  </button>
                </div>
              </template>
              <!-- 최종 확인: 설정된 정보 + 최종 등록 / 다시 설정 -->
              <template v-else-if="msg.summary">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <table class="mst003-chat-lang mst003-chat-summary">
                  <tbody>
                    <tr v-for="row in msg.summary" :key="row.label">
                      <th>{{ row.label }}</th>
                      <td>{{ row.value }}</td>
                      <!-- 저장 전 항목별 수정 (가장 최근 최종 확인 표에서만) -->
                      <td class="mst003-summary-edit">
                        <button
                          v-if="AI_SUMMARY_EDIT[row.label]"
                          type="button"
                          class="mst003-summary-edit-btn"
                          :disabled="aiChatStep !== 'final' || aiChatLoading || msg.summarySeq !== aiChatSummarySeq"
                          @click="editAiChatSummaryRow(row.label)">
                          수정
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <div v-if="msg.summaryWarn" class="mst003-ai-test mt-1">{{ msg.summaryWarn }}</div>
                <div class="mst003-ai-caution">
                  AI는 실수할 수 있습니다.<br />
                  반드시 등록된 메뉴정보를 확인하시고 포스에서 환경수신 후 테스트 부탁드립니다.
                </div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn mst003-final-btn"
                    :disabled="aiChatStep !== 'final' || aiChatLoading"
                    @click="finalRegisterAiChat">
                    <svg
                      class="pnc-sub-btn__icon"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      focusable="false">
                      <path
                        d="M5 13l4 4L19 7"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round" />
                    </svg>
                    최종 등록
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="aiChatStep !== 'final' || aiChatLoading"
                    @click="reopenAiChatOptions">
                    다시 설정
                  </button>
                </div>
              </template>
              <template v-else-if="msg.role === 'user'">{{ msg.content }}</template>
              <!-- 안내 말풍선: 작은따옴표로 적은 판매상태 값만 빨강으로 (2026-12-09) -->
              <template v-else-if="msg.plain">
                <span
                  v-for="(part, pIdx) in splitAiSoldStatus(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
              </template>
              <!-- AI 말풍선: 입력받을 항목 이름은 빨간색으로 강조 (HTML 이 아니라 글자 조각으로 나눠 표시) -->
              <template v-else>
                <span
                  v-for="(part, pIdx) in splitAiChatKeywords(msg.content)"
                  :key="pIdx"
                  :class="{ 'mst003-chat-key': part.key }"
                  >{{ part.text }}</span
                >
              </template>
              <!-- 품절 목록: 전체 품목 엑셀 (2026-12-17) -->
              <div v-if="msg.soldExcel" style="margin-top: 8px">
                <button type="button" class="pnc-sub-btn" @click="downloadAiSoldExcel(msg)">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M12 4v11M7 10l5 5 5-5M5 19h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  전체 {{ msg.soldExcel.rows.length }}개 엑셀
                </button>
              </div>
              <!-- 질문과 같은 말풍선 안의 라디오 선택지 (대분류·소분류·옵션그룹·주방출력/할인 기준) -->
              <div v-if="msg.choicesInline" class="mst003-chat-choices-inline">
                <label
                  v-for="g in aiChatGroupChoices"
                  :key="g.code"
                  class="mst003-chat-choice">
                  <input
                    type="radio"
                    name="aiChatGroupChoice"
                    :value="g.code"
                    :disabled="aiChatLoading"
                    @change="chooseAiChatGroup(g)" />
                  <span>{{ g.label || `[${g.code}] ${g.name}` }}</span>
                </label>
                <button
                  v-if="aiChatNewGroupKind"
                  type="button"
                  class="mst003-chat-choice mst003-chat-choice-new"
                  :disabled="aiChatLoading"
                  @click="startAiNewGroupName">
                  + {{ aiChatNewGroupKind === "SUB" ? "소분류" : "대분류" }} 신규 추가
                </button>
              </div>
            </div>
          </div>
        </div>
        <!-- 이번 대화에서 만든 메뉴 (아직 저장 전). 적용하면 메뉴코드 목록에 신규 행으로 들어가고, 저장은 기존 저장 버튼 -->
        <div class="mst003-chat-items">
          <div class="mst003-chat-items-title">
            등록할 메뉴 ({{ aiChatItems.length }})
            <span class="mst003-chat-items-hint">저장 전 · 적용하면 메뉴코드 목록에 추가됩니다</span>
          </div>
          <div class="mst003-chat-table">
            <table class="mst003-chat-tbl">
              <colgroup>
                <col class="mst003-col-name" />
                <col class="mst003-col-price" />
                <col class="mst003-col-group" />
                <col class="mst003-col-group" />
                <col class="mst003-col-code" />
                <col class="mst003-col-state" />
              </colgroup>
              <thead>
                <tr>
                  <th>메뉴명</th>
                  <th class="text-right">판매가</th>
                  <th>대분류</th>
                  <th>소분류</th>
                  <th class="text-center">메뉴코드</th>
                  <th class="text-center">상태</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="aiChatItems.length === 0">
                  <td colspan="6" class="mst003-chat-empty">아직 등록할 메뉴가 없습니다.</td>
                </tr>
                <tr v-for="item in aiChatItems" :key="item.key">
                  <td class="font-semibold" :title="item.strName">{{ item.strName || "-" }}</td>
                  <td class="text-right">
                    {{ aiPriceKnown(item) ? `${formatAiPrice(item.lngPrice)}원` : "-" }}
                  </td>
                  <td :title="item.mainName">{{ item.mainName || "-" }}</td>
                  <td :title="item.subName">{{ item.subName || "-" }}</td>
                  <td class="text-center">{{ item.lngCode || "-" }}</td>
                  <td
                    class="text-center"
                    :class="item.complete && aiPriceKnown(item) ? 'text-blue-700' : 'text-red-600'"
                    :title="item.note">
                    {{ item.complete && aiPriceKnown(item) ? "등록 준비" : "작성 중" }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="mst003-chat-input">
          <!-- 메뉴 이미지 파일 선택 (보이지 않음): 이미지 안내 말풍선의 「이미지 선택」 버튼으로 연다. PNG·JPG → 1792×1344·2MB 이하로 자동 조정 -->
          <input
            ref="aiChatImageInputRef"
            type="file"
            class="hidden"
            accept=".png,.jpg,.jpeg,image/png,image/jpeg"
            @change="onAiChatImageSelected" />
          <textarea
            ref="aiChatTextareaRef"
            v-model="aiChatText"
            class="mst003-chat-textarea"
            rows="2"
            maxlength="2000"
            :placeholder="`${AI_CHAT_STEP_TEXT[aiChatStep]} 입력 (Enter 보내기, Shift+Enter 줄바꿈)`"
            :disabled="aiChatLoading"
            @keydown.enter="onAiChatEnter"></textarea>
          <button
            type="button"
            class="pnc-sub-btn mst003-chat-send shrink-0"
            :disabled="aiChatLoading"
            @click="sendAiChat">
            <svg
              class="pnc-sub-btn__icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
            보내기
          </button>
        </div>
        <!-- AI 이용 안내 (항상 표시) -->
        <div class="mst003-chat-notice">
          AI는 정보 제공 시 실수를 할 수 있습니다.<br />
          성능 향상을 위해 일부 내용은 수집될 수 있습니다.<br />
          개인 정보나 민감한 정보는 입력하지 마십시오.
        </div>
      </div>
    </div>
  </Teleport>
  <!-- 초간단 메뉴등록 팝업: '메뉴명 판매가' 한 줄 → 분류·메뉴코드 자동, 바로 저장 → 메뉴키 자동 배치 여부 -->
  <Teleport to="body">
    <div v-if="quickOpen" class="mst003-chat-mask">
      <div class="mst003-chat-popup mst003-quick-popup" role="dialog" aria-modal="true">
        <div class="mst003-chat-head mst003-quick-head">
          <h2 class="mst003-chat-title">
            초간단 메뉴등록
            <span v-if="!isStoreImageFeatureEnabled && clickedStoreNm" class="mst003-chat-store"
              >· {{ clickedStoreNm }}</span
            >
          </h2>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="closeQuickMenu">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round" />
            </svg>
            닫기
          </button>
        </div>
        <div v-if="quickTestMode" class="mst003-ai-test">
          테스트 모드: AI를 호출하지 않았습니다. 분류는 가장 작은 소분류 코드로 들어갑니다.
        </div>
        <div ref="quickLogRef" class="mst003-chat-log">
          <div
            v-for="(msg, idx) in quickDisplayMessages"
            :key="idx"
            class="mst003-chat-row"
            :class="msg.role === 'user' ? 'mst003-chat-row--user' : 'mst003-chat-row--ai'">
            <span
              v-if="msg.role !== 'user'"
              class="mst003-chat-avatar mst003-quick-avatar"
              :class="{ 'mst003-chat-avatar--typing': msg.typing }">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linejoin="round" />
              </svg>
            </span>
            <div class="mst003-chat-bubble">
              <!-- 처음 안내: 어떻게 등록되는지 -->
              <template v-if="msg.guide">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <ul class="mst003-chat-examples mst003-quick-guide">
                  <li v-for="line in QUICK_GUIDE_LINES" :key="line.label">
                    <span class="mst003-chat-examples-label">{{ line.label }}</span>
                    <span class="mst003-quick-guide-text">{{ line.text }}</span>
                  </li>
                </ul>
                <!-- 초간단은 메뉴코드 등록만: 상세 설정은 AI 메뉴관리로 안내 (눈에 띄게) -->
                <div class="mst003-quick-scope">
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="12" r="10" fill="currentColor" />
                    <path d="M12 10.5v6M12 7.2v.3" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" />
                  </svg>
                  <span>
                    초간단 메뉴등록에서는 <b>메뉴코드 등록만</b> 가능하며, 상세 메뉴설정 등록은
                    <b>AI 메뉴관리</b>에서 작업해 주세요.
                  </span>
                </div>
              </template>
              <!-- 메뉴키 자동 배치 여부 -->
              <template v-else-if="msg.keyAsk">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="quickStep !== 'keyAsk' || quickLoading || msg.seq !== quickSeq"
                    @click="answerQuickMenuKey(true)">
                    예
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="quickStep !== 'keyAsk' || quickLoading || msg.seq !== quickSeq"
                    @click="answerQuickMenuKey(false)">
                    아니오
                  </button>
                </div>
              </template>
              <!-- 공통 메뉴 브랜드: 메뉴키를 배치할 매장 선택 -->
              <template v-else-if="msg.keyStores">
                <div>{{ aiBreakLines(msg.content) }}</div>
                <div class="mst003-chat-check-list">
                  <label v-for="s in quickKeyStores" :key="s.code" class="mst003-chat-choice">
                    <input
                      type="checkbox"
                      :value="s.code"
                      v-model="quickKeyChecked"
                      :disabled="quickStep !== 'keyStores' || quickLoading || msg.seq !== quickSeq" />
                    <span>{{ s.name }}</span>
                  </label>
                </div>
                <div class="mst003-chat-confirm-btns">
                  <button
                    type="button"
                    class="pnc-sub-btn"
                    :disabled="quickStep !== 'keyStores' || quickLoading || msg.seq !== quickSeq || quickKeyChecked.length === 0"
                    @click="confirmQuickKeyStores">
                    배치
                  </button>
                  <button
                    type="button"
                    class="pnc-sub-btn pnc-sub-btn--gray"
                    :disabled="quickStep !== 'keyStores' || quickLoading || msg.seq !== quickSeq"
                    @click="answerQuickMenuKey(false)">
                    취소
                  </button>
                </div>
              </template>
              <template v-else>{{ msg.content }}</template>
            </div>
          </div>
        </div>
        <div class="mst003-chat-input">
          <textarea
            ref="quickInputRef"
            v-model="quickText"
            class="mst003-chat-textarea"
            rows="1"
            maxlength="200"
            placeholder="메뉴명과 판매가를 입력해 주세요. 예: 레몬에이드 4500 (Enter 등록)"
            :disabled="quickLoading"
            @keydown.enter="onQuickEnter"></textarea>
          <button
            type="button"
            class="pnc-sub-btn mst003-chat-send shrink-0"
            :disabled="quickLoading"
            @click="sendQuickMenu">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M5 13l4 4L19 7"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
            등록
          </button>
        </div>
        <div class="mst003-chat-notice">
          입력하시면 바로 저장됩니다. 등록 후 메뉴 정보를 꼭 확인해 주세요.<br />
          AI는 정보 제공 시 실수를 할 수 있습니다. 개인 정보나 민감한 정보는 입력하지 마십시오.
        </div>
      </div>
    </div>
  </Teleport>
  <!-- AI 대화 이미지 미리보기 확대 (클릭하면 닫힘) -->
  <Teleport to="body">
    <div
      v-if="aiChatZoomImage"
      class="mst003-zoom-mask"
      @click="aiChatZoomImage = null">
      <div class="mst003-zoom-box">
        <img :src="aiChatZoomImage" alt="조정한 메뉴 이미지 확대" class="mst003-zoom-img" />
        <div class="mst003-zoom-caption">
          등록 크기 {{ AI_IMAGE_WIDTH }}×{{ AI_IMAGE_HEIGHT }} · 클릭하면 닫힙니다
        </div>
      </div>
    </div>
  </Teleport>
  <!-- 주방출력 설정 팝업 (2026-12-17): 매장 초보자도 ① 선택 메뉴 → ② 현재 주방출력 설정 → ③ 변경 주방출력 선택 → ④ 저장 순서로 -->
  <Teleport to="body">
    <div v-if="kpgOpen" class="mst003-kpg-mask" @mousedown.self.prevent>
      <div class="mst003-kpg-pop" :style="kpgPop.style">
        <div class="mst003-kpg-head" @mousedown="onKpgHeadDown">
          <span>주방출력 설정</span>
          <button type="button" class="mst003-kpg-x" title="닫기" @click="closeKpgPopup">×</button>
        </div>
        <div class="mst003-kpg-body">
          <div class="mst003-kpg-step"><span class="mst003-kpg-num">1</span>선택 메뉴</div>
          <div class="mst003-kpg-box">
            <b>[{{ kpgMenu.code }}] {{ kpgMenu.name }}</b>
          </div>

          <div class="mst003-kpg-step"><span class="mst003-kpg-num">2</span>현재 주방출력 설정</div>
          <div class="mst003-kpg-box">
            주방출력그룹: <b class="mst003-kpg-strong">{{ kpgGroupName(kpgMenu.current) }}</b>
            <div v-if="kpgStoreScope" class="mst003-kpg-sub">
              {{ kpgMenu.isOwn ? "이 매장에서 따로 정한 설정입니다." : "공통설정을 그대로 쓰고 있습니다." }}
              (공통설정: {{ kpgGroupName(kpgMenu.common) }})
            </div>
          </div>

          <div class="mst003-kpg-step"><span class="mst003-kpg-num">3</span>변경 주방출력 선택</div>
          <div v-if="kpgReadOnly" class="mst003-kpg-warn">
            이 계정은 이 메뉴의 주방출력을 바꿀 수 없습니다. 본사에 요청해 주세요.
          </div>
          <div class="mst003-kpg-list">
            <label
              v-for="g in kpgGroups"
              :key="g.lngGroupCd"
              class="mst003-kpg-item"
              :class="{ 'is-picked': String(kpgPick) === String(g.lngGroupCd) }">
              <input type="radio" name="kpgPick" :value="String(g.lngGroupCd)" v-model="kpgPick" :disabled="kpgReadOnly" />
              <span class="mst003-kpg-item-name">{{ kpgGroupName(g.lngGroupCd) }}</span>
              <span v-if="String(kpgMenu.current) === String(g.lngGroupCd)" class="mst003-kpg-tag">현재설정</span>
            </label>
            <div v-if="kpgGroups.length === 0" class="mst003-kpg-sub">주방출력그룹이 없습니다. 주방출력관리 화면에서 먼저 만들어 주세요.</div>
          </div>

          <div class="mst003-kpg-step"><span class="mst003-kpg-num">4</span>저장</div>
          <div class="mst003-kpg-box">
            <template v-if="kpgReadOnly">-</template>
            <template v-else-if="String(kpgPick) === String(kpgMenu.current)">바꿀 주방출력그룹을 고르면 저장할 수 있습니다.</template>
            <template v-else>
              현재설정 <b class="mst003-kpg-strong">{{ kpgGroupName(kpgMenu.current) }}</b> →
              바꿀 그룹 <b class="mst003-kpg-strong">{{ kpgGroupName(kpgPick) }}</b>
              <div class="mst003-kpg-sub">아래 [저장]을 누르면 바뀝니다.</div>
              <div class="mst003-kpg-sub">
                {{ kpgStoreScope ? `${kpgStoreName}에만 적용됩니다. 다른 매장은 바뀌지 않습니다.` : "이 메뉴를 쓰는 매장 모두에 적용됩니다." }}
              </div>
            </template>
          </div>
        </div>
        <div class="mst003-kpg-foot">
          <button
            type="button"
            class="pnc-sub-btn mst003-kpg-save"
            :disabled="kpgReadOnly || String(kpgPick) === String(kpgMenu.current)"
            @click="saveKpgPopup">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            저장
          </button>
          <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="closeKpgPopup">
            <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" stroke-width="2" />
              <path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
            닫기
          </button>
        </div>
        <div class="mst003-kpg-resize" title="크기 조절" @mousedown.stop="kpgPop.startResize"></div>
      </div>
    </div>
  </Teleport>
  <!-- 조회조건  END-->
  <!-- PnC# AI 도우미에서 넘겨받은 메뉴 (2026-11-25): 조회 뒤 [AI로 이어서 등록]을 누르면 이 화면 AI 가 메뉴코드부터 이어서 진행 -->
  <div
    v-if="aiHandoff"
    class="mx-4 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-lime-300 bg-lime-50 px-3 py-2 text-sm lg:mx-6">
    <div class="min-w-0 font-semibold text-lime-800">
      PnC# AI 도우미에서 넘겨받은 메뉴: {{ aiHandoff.NAME }} · {{ formatAiPrice(aiHandoff.PRICE) }}원 ·
      {{ aiHandoff.MAIN_NM }} &gt; {{ aiHandoff.SUB_NM }} · {{ aiHandoff.TAX === "2" ? "면세" : "과세" }}
      <span class="font-normal text-lime-700">
        ({{ aiHandoffGuide }})
      </span>
    </div>
    <div class="flex gap-2">
      <button type="button" class="pnc-sub-btn" @click="continueAiHandoff">
        <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        AI로 이어서 등록
      </button>
      <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="clearAiHandoff">
        <svg class="pnc-sub-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        닫기
      </button>
    </div>
  </div>
  <!-- 그리드영역 -->
  <div
    class="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-4 px-4 pb-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6 lg:px-6">
    <div class="flex min-h-0 min-w-0 flex-col">
      <div
        class="mb-2 flex min-h-[2.75rem] flex-none items-center justify-between border-b border-gray-300 pb-2">
        <h2 class="mst003-title-bar text-lg font-bold leading-none tracking-tight text-gray-900">
          메뉴코드 목록
        </h2>
        <div class="flex gap-2">
          <button
            type="button"
            class="whitebutton mst003-sub-btn mst003-ai-add-btn"
            @click="openAiChat"
            :disabled="aiDisabledGroup || (!afterSearch && !aiNeedsStorePick)">
            <!-- AI 로봇 얼굴 아이콘 (동그란 얼굴 + 안테나) -->
            <svg
              class="mst003-ai-add-icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false">
              <path
                d="M12 2.8v2.6"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round" />
              <circle cx="12" cy="2.6" r="1.2" fill="currentColor" />
              <circle
                cx="12"
                cy="13.6"
                r="8.2"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8" />
              <circle cx="9" cy="12.6" r="1.4" fill="currentColor" />
              <circle cx="15" cy="12.6" r="1.4" fill="currentColor" />
              <path
                d="M9.3 16.3c1.6 1.3 3.8 1.3 5.4 0"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round" />
            </svg>
            AI 메뉴 관리
          </button>
          <!-- 초간단 메뉴등록: 메뉴명·판매가 한 줄로 바로 등록 (AI 메뉴 관리와 같은 사용 조건) -->
          <button
            v-if="!isCommonMenuReadOnly"
            type="button"
            class="whitebutton mst003-sub-btn mst003-quick-btn"
            title="메뉴명과 판매가만 입력하시면 분류와 메뉴코드를 자동으로 정해 바로 등록해 드립니다."
            @click="openQuickMenu"
            :disabled="aiDisabledGroup || (!afterSearch && !aiNeedsStorePick)">
            <svg class="mst003-ai-add-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path
                d="M13 2.5L5 13.5h6l-1 8 8-11h-6l1-8z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linejoin="round" />
            </svg>
            초간단 메뉴등록
          </button>
          <button
            v-if="!isCommonMenuReadOnly"
            type="button"
            class="whitebutton mst003-sub-btn"
            @click="addRow"
            :disabled="!afterSearch">
            추가
          </button>
          <button
            v-if="!isCommonMenuReadOnly"
            type="button"
            class="whitebutton mst003-sub-btn"
            @click="deleteRow"
            :disabled="afterClick">
            삭제
          </button>
        </div>
      </div>

      <div class="mst003-filter-stack mb-2 w-full min-w-0">
        <div class="mst003-cell">
          <span class="mst003-sg-label">메뉴분류</span>
          <div class="mst003-cell-field mst003-dual-control flex min-w-0 gap-2">
            <select
              name="lngMainGroup"
              id="mst003-search-main-group"
              class="mst003-control min-w-0 flex-1"
              @change="setSubCd"
              v-model="forsearchMain">
              <option value="-1">전체</option>
              <option :value="i.GroupCd" v-for="i in MenuGroup">
                [{{ i.GroupCd }}]{{ i.majorGroupNm }}
              </option>
            </select>
            <select
              name="lngSubGroup"
              id="mst003-search-sub-group"
              class="mst003-control min-w-0 flex-1"
              v-model="forsearchSub"
              @change="setSubCd">
              <option value="-1">전체</option>
              <option :value="i.GroupCd" v-for="i in filteredSubMenuGroup">
                [{{ i.GroupCd }}]{{ i.subGroupNm }}
              </option>
            </select>
          </div>
        </div>
        <div class="mst003-cell">
          <span class="mst003-sg-label">메뉴명/코드</span>
          <div class="mst003-cell-field min-w-0">
            <input
              type="text"
              id="mst003-search-menu"
              class="mst003-control w-full"
              @input="searchMenuList"
              v-model="searchWord" />
          </div>
        </div>
      </div>
      <div class="relative min-h-0 min-w-0 flex-1">
        <Realgrid
          class="h-full w-full"
          :progname="'MST01_033INS_VUE'"
          :progid="1"
          :rowData="rowData"
          :showGrid="showGrid"
          :showCheckBar="false"
          @clickedRowData="clickedRowData"
          :selectionStyle="'singleRow'"
          @selcetedrowData="selcetedrowData"
          @allStateRows="allStateRows"
          @sendRowState="sendRowState"
          :labelsData="labelsData"
          :valuesData="valuesData"
          :labelingColumns="labelingColumns"
          :changeNow2="changeNow"
          :changeValue2="changeValue2"
          :changeColid="changeColid"
          :changeRow="changeRow"
          @selectedIndex="selectedIndex"
          @selectedIndex2="selectedIndex2"
          :moveFocusbyIndex="aiMoveFocusIndex"
          :setReFocus="aiSetReFocus"
          :addRow4="addRow4"
          :deleteRow6="deleteRow3"
          :addrowDefault="addrowDefault"
          :addrowProp="addrowProp"
          @updatedRowData2="updatedRowData"
          :rowStateeditable="false"
          :addField="'new'"
          :hideRow="hideRow"
          :hideNow="hideNow"
          :searchColId="'lngCode,strName'"
          :searchColId3="['lngMainGroup', 'lngSubGroup']"
          :searchValue="searchValue"
          :searchWord3="searchWord"
          :suffixColumnwon="'lngPrice'"
          :initFocus="initFocus"
          :exporttoExcel="exporttoExcel"
          :exportExcelShowColumns="exportExcelShowColumnsMain"
          :exportExcelColumnHeaders="exportExcelColumnHeadersMain"
          @exportDone="onMainGridExportDone"
          :documentTitle="'MST01_003INS'"></Realgrid>
        <!-- :searchWord="searchWord" :searchColId2="'blnInactive,payDistinct'" :searchColId="'lngCode,strName'" :searchColValue2="searchColValue2" -->
      </div>
    </div>
    <!-- 그리드영역 -->
    <!-- 탭영역 -->
    <div class="flex min-h-0 min-w-0 flex-col">
      <div class="flex flex-none gap-1 border-b border-gray-300">
        <button
          class="contents_tab-button"
          @click="selectMenu(1)"
          :class="{ 'text-blue-600': selectedMenu == 1 }">
          상세정보
        </button>
        <button
          class="contents_tab-button disabled:bg-gray-50 disabled:text-gray-300"
          @click="selectMenu(2)"
          :class="{ 'text-blue-600': selectedMenu == 2 }"
          :disabled="discountDisabled || disableWithMenuDisc">
          할인선택
        </button>
        <button
          class="contents_tab-button disabled:bg-gray-50 disabled:text-gray-300"
          @click="selectMenu(3)"
          :class="{ 'text-blue-600': selectedMenu == 3 }"
          :disabled="selectedMultiple">
          이미지 설정
        </button>
        <button
          v-if="canUseDeliveryMenuTab"
          class="contents_tab-button disabled:bg-gray-50 disabled:text-gray-300"
          @click="selectMenu(4)"
          :class="{ 'text-blue-600': selectedMenu == 4 }"
          :disabled="selectedMultiple">
          배달메뉴 설정
        </button>
      </div>
      <div
        class="mst003-detail-panel min-h-0 flex-1 overflow-x-hidden overflow-y-auto pr-1"
        :class="selectedMenu == 4 ? 'mst003-detail-panel--delivery' : 'pt-3'">
        <div v-show="selectedMenu == 1" class="min-w-0">
          <div class="mst003-section-title mst003-title-bar">기본정보</div>
          <div class="mst003-form-grid mt-3 w-full">
            <div
              class="mst003-form-label mst003-form-label--required">
              *메뉴분류
            </div>
            <div class="mst003-field-span3 mst003-form-value flex min-w-0 gap-2">
              <select
                name="lngMainGroup"
                id=""
                class="mst003-control min-w-0 flex-1 disabled:bg-gray-100"
                @change="
                  (e) => {
                    setSubCd4();
                    changeInfo(e);
                  }
                "
                v-model="gridvalue1"
                :disabled="afterClick">
                <option value="0">선택</option>
                <option :value="i.GroupCd" v-for="i in MenuGroup">
                  [{{ i.GroupCd }}]{{ i.majorGroupNm }}
                </option>
              </select>
              <select
                name="lngSubGroup"
                id=""
                class="mst003-control min-w-0 flex-1 disabled:bg-gray-100"
                v-model="gridvalue2"
                @change="changeInfo"
                :disabled="afterClick">
                <option value="0">선택</option>
                <option :value="i.GroupCd" v-for="i in filteredSubMenuGroup2">
                  [{{ i.GroupCd }}]{{ i.subGroupNm }}
                </option>
              </select>
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *메뉴코드
            </div>
            <div class="mst003-form-value mst003-form-value--inline gap-2">
              <input
                type="number"
                name="lngCode"
                class="mst003-control mst003-control--menu-code disabled:bg-gray-100"
                :disabled="!isNew || isNewAutoMenuCode"
                v-model="gridvalue3"
                @input="changeInfo" />
              <label class="mst003-auto-check shrink-0" for="autoMenuCode"
                ><input
                  type="checkbox"
                  id="autoMenuCode"
                  :checked="isNewAutoMenuCode"
                  :disabled="disableMenuAuto"
                  @change="setAuto" />자동</label
              >
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *유효기간
            </div>
            <div class="mst003-form-value mst003-dual-control flex min-w-0 gap-2">
              <input
                type="date"
                :disabled="afterClick"
                name="dtmFromDate"
                class="mst003-control min-w-0 flex-1 disabled:bg-gray-100"
                v-model="gridvalue4"
                @input="changeInfo" />
              <input
                type="date"
                :disabled="afterClick"
                class="mst003-control min-w-0 flex-1 disabled:bg-gray-100"
                name="dtmToDate"
                v-model="gridvalue5"
                @input="changeInfo" />
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *메뉴명
            </div>
            <div class="mst003-form-value">
              <input
                type="text"
                class="mst003-control w-full disabled:bg-gray-100"
                :disabled="afterClick"
                v-model="gridvalue6"
                name="strName"
                @input="changeInfo" />
            </div>
            <div class="mst003-form-label">
              메뉴명(영문)
            </div>
            <div class="mst003-form-value">
              <input
                type="text"
                class="mst003-control w-full disabled:bg-gray-100"
                :disabled="afterClick"
                v-model="gridvalue7"
                name="strNameE"
                @input="changeInfo" />
            </div>
            <div class="mst003-form-label">
              정상단가
            </div>
            <div class="mst003-form-value">
              <input
                type="number"
                name="lngDCPrice"
                class="mst003-control w-full disabled:bg-gray-100"
                :disabled="afterClick"
                v-model="gridvalue8"
                @input="changeInfo" />
            </div>
            <div class="mst003-form-label">
              옵션그룹선택
            </div>
            <div class="mst003-form-value mst003-form-value--inline gap-2">
              <select
                name="lngChain"
                id=""
                :disabled="afterClick"
                class="mst003-control min-w-0 flex-1 disabled:bg-gray-100"
                v-model="gridvalue9"
                @change="changeInfo">
                <option value="">선택</option>
                <!-- 목록(공통 선택연결)에 없는 값 = 매장별 선택연결. 빈 값으로 보이지 않게 그대로 표시 -->
                <option
                  v-if="gridvalue9 && gridvalue9 != '0' && !(optionGroup || []).some((i) => i.lngCode == gridvalue9)"
                  :value="gridvalue9">
                  [{{ gridvalue9 }}] 매장별 옵션그룹
                </option>
                <option :value="i.lngCode" v-for="i in optionGroup">
                  [{{ i.lngCode }}]{{ i.strName }}
                </option>
              </select>
              <button
                type="button"
                class="whitebutton mst003-sub-btn shrink-0"
                @click="moveOptionGroupPage">
                옵션그룹 추가
              </button>
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *판매가
            </div>
            <div class="mst003-form-value">
              <input
                type="text"
                name="lngPrice"
                class="mst003-control w-full disabled:bg-gray-100"
                :disabled="afterClick"
                v-model="gridvalue10"
                @input="changeInfo" />
            </div>
            <div class="mst003-form-label">
              정상단가할인표기
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="disY"
                ><input
                  type="radio"
                  name="blnDCPriceYN"
                  id="disY"
                  :disabled="afterClick"
                  v-model="gridvalue11"
                  value="1"
                  @input="changeInfo" />예</label
              >
              <label for="disN"
                ><input
                  type="radio"
                  name="blnDCPriceYN"
                  id="disN"
                  :disabled="afterClick"
                  v-model="gridvalue11"
                  value="0"
                  @input="changeInfo" />아니오</label
              >
              <select
                name=""
                id=""
                :disabled="true"
                class="mst003-control ml-2 min-w-0 flex-1 disabled:bg-gray-200">
                <option value="">선택</option>
              </select>
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *과세구분
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="chargeY"
                ><input
                  type="radio"
                  name="lngTax"
                  id="chargeY"
                  :disabled="afterClick"
                  value="0"
                  v-model="gridvalue12"
                  @input="changeInfo" />과세</label
              >
              <label for="chargeN"
                ><input
                  type="radio"
                  name="lngTax"
                  id="chargeN"
                  :disabled="afterClick"
                  value="2"
                  v-model="gridvalue12"
                  @input="changeInfo" />면세</label
              >
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *사용여부
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="useY"
                ><input
                  type="radio"
                  name="blnInactive"
                  id="useY"
                  :disabled="afterClick"
                  value="0"
                  v-model="gridvalue13"
                  @input="changeInfo" />사용</label
              >
              <label for="useN"
                ><input
                  type="radio"
                  name="blnInactive"
                  id="useN"
                  :disabled="afterClick"
                  value="1"
                  v-model="gridvalue13"
                  @input="changeInfo" />미사용</label
              >
            </div>

            <div class="mst003-form-label">
              주방출력설정
            </div>
            <!-- 그룹 이름이 길면 한 칸에서 세 줄로 나뉘어 보여, 오른쪽 빈 칸까지 넓혀 한 줄로 보이게 한다 -->
            <div class="mst003-form-value mst003-form-value--inline mst003-field-span3">
              <!-- 지금 이 메뉴가 나가는 주방출력그룹을 바로 보여 주고, 버튼은 그 자리에서 바꾸는 팝업을 연다 (2026-12-17) -->
              <span v-if="!afterClick && gridvalue3" class="mst003-kpg-now" :title="kpgNowText">
                {{ kpgNowText }}
              </span>
              <button type="button" class="whitebutton mst003-sub-btn" @click="openKpgPopup">
                주방출력설정
              </button>
            </div>
          </div>
          <div class="mst003-section-title mst003-title-bar mt-5">부가정보</div>
          <div class="mst003-form-grid mt-3 w-full">
            <div
              class="mst003-form-label">
              {{ disableWithMenuDisc ? "할인허용" : "할인여부" }}
            </div>
            <div
              class="mst003-form-value mst003-form-value--inline"
              v-if="!disableWithMenuDisc">
              <label for="discount1"
                ><input
                  type="radio"
                  id="discount1"
                  name="discountYN"
                  v-model="gridvalue14"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예</label
              ><label for="discount2"
                ><input
                  type="radio"
                  id="discount2"
                  name="discountYN"
                  v-model="gridvalue14"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오</label
              >
            </div>

            <div
              class="mst003-form-value"
              v-if="disableWithMenuDisc">
              <input
                type="text"
                id="discount1"
                name="lngDiscount"
                v-model="gridvalue40"
                @input="changeInfo"
                :disabled="afterClick"
                class="mst003-control w-full disabled:bg-gray-200" />
            </div>
            <div class="mst003-form-label">
              메뉴당객수
            </div>
            <div class="mst003-form-value">
              <input
                type="number"
                name="intCustCount"
                id=""
                class="mst003-control w-full disabled:bg-gray-100"
                v-model="gridvalue15"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div
              class="mst003-form-label mst003-form-label--required">
              *주메뉴종속
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="autopay1"
                ><input
                  type="radio"
                  id="autopay1"
                  name="blnCondimentprice"
                  v-model="gridvalue100"
                  value="1"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200"
                  @click="disableKPG"
                  @input="changeInfo" />예</label
              ><label for="autopay2"
                ><input
                  type="radio"
                  id="autopay2"
                  name="blnCondimentprice"
                  v-model="gridvalue100"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200"
                  @click="disableKPG" />아니오</label
              >
              <select
                name="lngKPG"
                id=""
                class="mst003-control ml-2 min-w-0 flex-1 disabled:bg-gray-200"
                :disabled="afterClick || gridvalue100 == 0"
                v-model="gridvalue18"
                @change="
                  changeInfo($event);
                  resetKPG($event);
                ">
                <option value="">선택</option>
                <option :value="i.strDCode" v-for="i in MENUDEPEND">
                  [{{ i.strDCode }}]{{ i.strDName }}
                </option>
              </select>
            </div>
            <div class="mst003-form-label">
              주문정렬순위
            </div>
            <div class="mst003-form-value">
              <input
                type="number"
                name="lngOrder"
                id=""
                class="mst003-control w-full disabled:bg-gray-100"
                v-model="gridvalue17"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div class="mst003-form-label">
              주방출력제외
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="openmoney1"
                ><input
                  type="radio"
                  id="openmoney1"
                  name="lngKPG"
                  v-model="gridvalue18"
                  value="99"
                  @input="changeInfo"
                  :disabled="afterClick || disabledKPG"
                  class="disabled:bg-gray-200" />예</label
              ><label for="openmoney2" v-if="showKPG"
                ><input
                  type="radio"
                  id="openmoney2"
                  name="lngKPG"
                  v-model="gridvalue18"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick || disabledKPG"
                  class="disabled:bg-gray-200" />아니오</label
              ><label for="openmoney3" v-if="!showKPG"
                ><input
                  type="radio"
                  id="openmoney3"
                  checked
                  disabled />아니오</label
              >
            </div>
            <div class="mst003-form-label">
              바코드
            </div>
            <div class="mst003-form-value">
              <input
                type="text"
                name="strBarCode"
                id=""
                class="mst003-control w-full disabled:bg-gray-100"
                v-model="gridvalue19"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div class="mst003-form-label">
              영수증출력제외
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="receipt1"
                ><input
                  type="radio"
                  id="receipt1"
                  name="blnReceipt"
                  v-model="gridvalue20"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예</label
              ><label for="receipt2"
                ><input
                  type="radio"
                  id="receipt2"
                  name="blnReceipt"
                  v-model="gridvalue20"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오</label
              >
            </div>
            <div class="mst003-form-label">
              메뉴주문옵션
            </div>
            <div class="mst003-form-value">
              <select
                name="lngMenuOption"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue21"
                @change="changeInfo"
                :disabled="afterClick">
                <option :value="i.strDCode" v-for="i in menuOrderOption">
                  [{{ i.strDCode }}]{{ i.strDName }}
                </option>
              </select>
            </div>
            <div class="mst003-form-label">
              주문서출력제외
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="discountfor1">
                <input
                  type="radio"
                  id="discountfor1"
                  name="blnFloat"
                  v-model="gridvalue22"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예
              </label>
              <label for="discountfor2">
                <input
                  type="radio"
                  id="discountfor2"
                  name="blnFloat"
                  v-model="gridvalue22"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오
              </label>
            </div>
            <div class="mst003-form-label">
              메뉴옵션코드
            </div>
            <div class="mst003-form-value">
              <select
                name="strIcon"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue23"
                @change="changeInfo"
                :disabled="afterClick">
                <option value="">선택</option>
                <option :value="i.strDCode" v-for="i in menuOptionCode">
                  {{ i.strDName }}
                </option>
              </select>
            </div>
            <div class="mst003-form-label">
              주방단품출력
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="allow1"
                ><input
                  type="radio"
                  id="allow1"
                  name="blnKitSingle"
                  v-model="gridvalue24"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />허용</label
              ><label for="allow2"
                ><input
                  type="radio"
                  id="allow2"
                  name="blnKitSingle"
                  v-model="gridvalue24"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />비허용</label
              >
            </div>
            <div class="mst003-form-label">
              서브타이틀
            </div>
            <div class="mst003-form-value">
              <select
                name="lngSubTitle"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                :disabled="afterClick"
                v-model="gridvalue25"
                @change="changeInfo">
                <option value="">선택</option>
                <option :value="i.lngCode" v-for="i in subTitle">
                  {{ i.strName }}
                </option>
              </select>
            </div>

            <div class="mst003-form-label">
              메뉴제공완료여부
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="allow3"
                ><input
                  type="radio"
                  id="allow3"
                  name="blnServing"
                  v-model="gridvalue26"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예</label
              ><label for="allow4"
                ><input
                  type="radio"
                  id="allow4"
                  name="blnServing"
                  v-model="gridvalue26"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오</label
              >
            </div>
            <div class="mst003-form-label">
              KDS출력
            </div>
            <div
              class="mst003-form-value mst003-form-value--inline">
              <input
                type="text"
                v-model="gridvalue38"
                :disabled="afterClick"
                name="lngKDS"
                class="mst003-control w-full"
                @input="onlyNumber" />
            </div>
            <div
              class="mst003-form-label mst003-form-label--with-info">
              <span>시세가적용</span>
              <span class="mst003-info-tooltip-host">
                <button
                  type="button"
                  class="mst003-info-btn"
                  @click.stop="toggleFieldInfoTooltip('marketPrice')"
                  aria-label="시세가적용 안내"
                  aria-describedby="marketPriceInfoTooltip">
                  <img
                    src="@/assets/images/ic-info.svg"
                    alt=""
                    class="mst003-info-btn__icon"
                    aria-hidden="true" />
                </button>
                <span
                  v-show="isFieldInfoTooltipVisible('marketPrice')"
                  id="marketPriceInfoTooltip"
                  class="mst003-info-tooltip"
                  role="tooltip">
                  포스 입력 판매가 사용
                </span>
              </span>
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="allow5"
                ><input
                  type="radio"
                  id="allow5"
                  name="blnOpen"
                  v-model="gridvalue27"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예</label
              ><label for="allow6"
                ><input
                  type="radio"
                  id="allow6"
                  name="blnOpen"
                  v-model="gridvalue27"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오</label
              >
            </div>
            <div class="mst003-form-label">
              주방출력명
            </div>
            <div
              class="mst003-form-value mst003-form-value--inline">
              <input
                type="text"
                v-model="gridvalue39"
                :disabled="afterClick"
                name="strNameK"
                class="mst003-control w-full"
                @input="changeInfo" />
            </div>
            <div
              class="mst003-form-label">
              배달메뉴
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="allow7"
                ><input
                  type="radio"
                  id="allow7"
                  name="blnDeliveryYN"
                  v-model="gridvalue28"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />예</label
              ><label for="allow8"
                ><input
                  type="radio"
                  id="allow8"
                  name="blnDeliveryYN"
                  v-model="gridvalue28"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />아니오</label
              >
            </div>
            <div
              class="mst003-form-label mst003-form-label--with-info">
              <span>메뉴재고 품절</span>
              <span class="mst003-info-tooltip-host">
                <button
                  type="button"
                  class="mst003-info-btn"
                  @click.stop="toggleFieldInfoTooltip('soldOut')"
                  aria-label="메뉴재고 품절 안내"
                  aria-describedby="soldOutInfoTooltip">
                  <img
                    src="@/assets/images/ic-info.svg"
                    alt=""
                    class="mst003-info-btn__icon"
                    aria-hidden="true" />
                </button>
                <span
                  v-show="isFieldInfoTooltipVisible('soldOut')"
                  id="soldOutInfoTooltip"
                  class="mst003-info-tooltip"
                  role="tooltip">
                  메뉴재고 품절 사용시에만 해당
                </span>
              </span>
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="soldOutY"
                ><input
                  type="radio"
                  id="soldOutY"
                  name="blnSoldOutYN"
                  v-model="gridvalue42"
                  value="1"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />적용</label
              ><label for="soldOutN"
                ><input
                  type="radio"
                  id="soldOutN"
                  name="blnSoldOutYN"
                  v-model="gridvalue42"
                  value="0"
                  @input="changeInfo"
                  :disabled="afterClick"
                  class="disabled:bg-gray-200" />미적용</label
              >
            </div>
            <div class="mst003-form-label">
              영양소 정보
            </div>
            <div class="mst003-field-span3 mst003-form-value">
              <input
                type="text"
                name="strNutrInfo"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue29"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div class="mst003-form-label">
              원산지 정보
            </div>
            <div class="mst003-field-span3 mst003-form-value">
              <input
                type="text"
                name="strCntryOrg"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue30"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div class="mst003-form-label">
              메뉴설명
            </div>
            <div class="mst003-field-span3 mst003-form-value">
              <input
                type="text"
                name="strMenuComment"
                id=""
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue31"
                @input="changeInfo"
                :disabled="afterClick" />
            </div>
            <div
              class="mst003-form-label">
              판매 시간대
            </div>
            <div class="mst003-form-value mst003-dual-control flex min-w-0 items-center gap-2">
              <input
                type="time"
                class="mst003-control min-w-0 flex-1"
                v-model="gridvalue32"
                name="dtmStart"
                @change="changeInfo"
                :disabled="afterClick" />
              <span class="shrink-0 text-sm text-gray-600">~</span>
              <input
                type="time"
                class="mst003-control min-w-0 flex-1"
                v-model="gridvalue33"
                name="dtmEnd"
                @change="changeInfo"
                :disabled="afterClick" />
            </div>
            <div
              class="mst003-form-label mst003-form-label--with-info">
              <span>판매일 설정</span>
              <span class="mst003-info-tooltip-host">
                <button
                  type="button"
                  class="mst003-info-btn"
                  @click.stop="toggleFieldInfoTooltip('saleDaySetting')"
                  aria-label="판매일 설정 안내"
                  aria-describedby="saleDaySettingInfoTooltip">
                  <img
                    src="@/assets/images/ic-info.svg"
                    alt=""
                    class="mst003-info-btn__icon"
                    aria-hidden="true" />
                </button>
                <span
                  v-show="isFieldInfoTooltipVisible('saleDaySetting')"
                  id="saleDaySettingInfoTooltip"
                  class="mst003-info-tooltip"
                  role="tooltip">
                  휴일과 중복될 경우 휴일 우선적용
                </span>
              </span>
            </div>
            <div class="mst003-form-value mst003-form-value--inline">
              <label for="lngType1"
                ><input
                  type="checkbox"
                  name="lngType1"
                  id="lngType1"
                  v-model="gridvalue34"
                  @change="changeInfo"
                  :disabled="afterClick" />평일</label
              >
              <label for="lngType2"
                ><input
                  type="checkbox"
                  name="lngType2"
                  id="lngType2"
                  v-model="gridvalue35"
                  @change="changeInfo"
                  :disabled="afterClick" />토요일</label
              >
              <label for="lngType3"
                ><input
                  type="checkbox"
                  name="lngType3"
                  id="lngType3"
                  @change="changeInfo"
                  v-model="gridvalue36"
                  :disabled="afterClick" />일요일</label
              >
              <label for="lngType4"
                ><input
                  type="checkbox"
                  name="lngType4"
                  id="lngType4"
                  @change="changeInfo"
                  v-model="gridvalue37"
                  :disabled="afterClick" />휴일</label
              >
            </div>

            <div
              class="mst003-form-label">
              비고
            </div>
            <div class="mst003-field-span3 mst003-form-value">
              <input
                type="text"
                class="mst003-control w-full disabled:bg-gray-200"
                v-model="gridvalue41"
                name="strBigo"
                @change="changeInfo"
                :disabled="afterClick" />
            </div>
          </div>
        </div>
        <div v-show="selectedMenu == 2" class="flex min-w-0 flex-col h-full overflow-hidden">
          <div class="flex w-full items-center justify-between">
            <div class="mst003-section-title mst003-title-bar mb-0">할인설정</div>
            <div>
              <button type="button" class="whitebutton mst003-sub-btn" @click="copyButton2">
                할인설정복사
              </button>
            </div>
          </div>
          <div class="mst003-cell mt-3 w-full min-w-0">
            <span class="mst003-sg-label">결제코드/명</span>
            <div class="mst003-cell-field min-w-0">
              <input
                type="text"
                class="mst003-control w-full"
                @input="searchPayCd"
                v-model="searchWord2" />
            </div>
          </div>
          <div class="relative mt-3 min-h-[240px] flex-1">
          <Realgrid
            class="h-full w-full"
            @realgridname="realgridname"
            :progname="'MST01_033INS_VUE'"
            :progid="2"
            :rowData="clickrowData2"
            @checkedRowData="checkedRowData2"
            :searchColId="'lngCode,strName'"
            :searchWord3="searchWord2"
            :checkBarInactive="'lngMenu'"
            :initSelect="true"
            :ExceptionCheck="'lngMenu'"
            :hideCheckBarList="true"
            :rowStateeditable="false"
            :showTooltip="true"></Realgrid>
          </div>
          <!-- :searchColId2="'majorGroupCd,subGroupCd'" :searchColId="'menuCd,menuNm'" :searchColValue2="searchColValue3" :searchWord="searchWord2" -->
        </div>
        <div v-show="selectedMenu == 3" class="min-w-0">
          <div v-if="showImageGroupScopeControls" class="mst003-form-grid mt-3 w-full">
            <div class="mst003-form-label">공통 여부</div>
            <div class="mst003-field-span3 mst003-form-value">
              <select v-model="imageScope" class="mst003-control w-full">
                <option value="COMMON">공통(그룹)</option>
                <option value="STORE">매장별</option>
              </select>
            </div>

            <div class="mst003-form-label">저장 매장</div>
            <div class="mst003-field-span3 mst003-form-value mst003-vselect-slot">
              <v-select
                v-model="imageStoreCd"
                :options="imageStoreOptions"
                label="strName"
                placeholder="선택"
                class="custom-select2"
                append-to-body
                :clearable="true"
                :disabled="imageScope !== 'STORE'"
                :reduce="(item) => String(item.lngStoreCode)" />
            </div>
          </div>
          <div
            class="mt-6 grid w-full min-w-0 grid-cols-1 items-start gap-6 rounded-lg border border-gray-300 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div class="flex justify-center items-start w-full">
              <img
                :src="`https://www.pncapi.kr/MenuImage/Image/${currentImageFileName}?v=${Date.now()}`"
                @error="`../../assets/noimage2.png`"
                class="w-[80%] max-h-[min(40vh,320px)] object-contain" />
            </div>
            <div class="grid grid-rows-[1fr,5fr] grid-cols-[1fr,5fr] border w-full">
              <div
                class="customtableIndex border border-gray-400 rounded-l-lg h-full">
                파일명
              </div>
              <div class="flex h-full w-full items-center">
                <input
                  type="text"
                  v-model="fileName2"
                  class="border rounded-lg bg-gray-100 w-full"
                  disabled />
                <!--
                <button type="button" class="whitebutton mst003-sub-btn" @click="downloadFile">
                  다운로드
                </button>
                -->
                  <label for="fileInput" class="whitebutton mst003-sub-btn">
                    파일선택</label>
                  <input
                    id="fileInput"
                    type="file"
                    @change="handleFileUpload"
                    style="display: none"
                    accept=".jpg,.png,.jpeg" />
              </div>
              <div
                class="customtableIndex border border-gray-400 rounded-l-lg h-full w-full">
                파일크기
              </div>
              <div class="grid grid-rows-[1fr,5fr] grid-cols-1">
                <div class="flex">
                  <input
                    type="text"
                    v-model="fileSize"
                    class="border rounded-lg bg-gray-100 w-full h-[80%]"
                    disabled />
                  <button
                    type="button"
                    class="whitebutton mst003-sub-btn"
                    @click="handleFileDelete">
                    파일삭제
                  </button>
                </div>
                <div class="flex flex-col justify-start ml-2">
                  <span class="flex justify-start"
                    >* 이미지 사이즈 220*160
                  </span>
                  <span class="flex justify-start"
                    >* 이미지 포맷 : PNG, JPG 등 이미지 형식</span
                  >
                  <span class="flex justify-start"
                    >* 이미지 용량 제한 : 2MB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div
          v-if="canUseDeliveryMenuTab"
          v-show="selectedMenu == 4"
          class="min-w-0">
          <div v-if="!isDeliveryMenuNoStoreMode" class="flex justify-end mb-2">
            <button
              type="button"
              class="whitebutton mst003-sub-btn"
              @click="openDeliveryCopyPopUp">
              배달메뉴복사
            </button>
          </div>
          <div
            class="mst003-form-grid w-full"
            :class="
              isDeliveryMenuNoStoreMode
                ? 'mst003-form-grid--delivery-compact'
                : 'mt-3'
            ">
            <template v-if="!isDeliveryMenuNoStoreMode">
              <div class="mst003-form-label">
                매장
              </div>
              <div class="mst003-field-span3 mst003-form-value mst003-vselect-slot">
                <v-select
                  v-model="deliveryStoreCd"
                  :options="imageStoreOptions"
                  label="strName"
                  placeholder="선택"
                  class="custom-select2"
                  append-to-body
                  :clearable="true"
                  :reduce="(item) => String(item.lngStoreCode)" />
              </div>
            </template>

            <template v-for="deliveryRow in deliveryMenuRows" :key="deliveryRow.code">
              <template
                v-if="
                  isDeliveryMenuNoStoreMode && isMultiNameDeliveryRow(deliveryRow)
                ">
                <div class="mst003-form-label mst003-baemin-merged-label">
                  {{ deliveryRow.name }}
                </div>
                <div
                  v-for="pairIndex in multiDeliveryMenuNameCount / 2"
                  :key="`${deliveryRow.code}-pair-${pairIndex}`"
                  class="mst003-field-span3 mst003-form-value mst003-baemin-pair">
                  <div class="mst003-baemin-pair-cell">
                    <input
                      type="text"
                      v-model="deliveryRow.menuNames[(pairIndex - 1) * 2]"
                      class="mst003-control w-full"
                      :placeholder="`배달메뉴명 입력 ${(pairIndex - 1) * 2 + 1}`"
                      :disabled="!canEditDeliveryMenuRows" />
                  </div>
                  <div class="mst003-baemin-pair-cell">
                    <input
                      type="text"
                      v-model="deliveryRow.menuNames[(pairIndex - 1) * 2 + 1]"
                      class="mst003-control w-full"
                      :placeholder="`배달메뉴명 입력 ${(pairIndex - 1) * 2 + 2}`"
                      :disabled="!canEditDeliveryMenuRows" />
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="mst003-form-label">
                  {{ deliveryRow.name }}
                </div>
                <div class="mst003-field-span3 mst003-form-value">
                  <input
                    type="text"
                    v-model="deliveryRow.menuName"
                    class="mst003-control w-full"
                    placeholder="배달메뉴명 입력"
                    :disabled="!canEditDeliveryMenuRows" />
                </div>
              </template>
            </template>
            <template v-if="deliveryMenuRows.length === 0">
              <div class="mst003-form-label">배달사</div>
              <div class="mst003-field-span3 mst003-form-value text-gray-500">
                배달사 정보가 없습니다.
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
  </div>
  <!-- 탭영역 -->
</template>

<script setup>
import { aiBreakLines } from "@/utils/aiLineBreak";
import { utils as xlsxUtils, writeFile as xlsxWriteFile } from "xlsx-js-style";
import {
  copyMenuListByCode,
  copyDeliveryMenuMap,
  deleteFile,
  getCommonList_ver2,
  getDeliveryMenuExcelColumn,
  getAmountListByMenuCode,
  getDeliveryMenuMap,
  getMenuCodeEnroll,
  getMenuDiscCount,
  getMenuDiscCount2,
  getMenuList,
  chatMenu,
  addAiMenuGroup,
  chatAssist,
  getMenuSales,
  getMenuSalesTime,
  quickMenu,
  getMenuKeyTarget,
  getMenuDates,
  getMenuSnapshot,
  writeMenuChangeLog,
  saveAiScreenReply,
  getMenuCodeSuggestion,
  getSettingReference,
  getScreenList,
  appendMenuKeys,
  saveMultiLang,
  translateMenuName,
  saveDeliveryMenuMap,
  saveMenuCode,
  saveDiscountCode,
  uploadFile,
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
 * 	그리드 생성
 */

import Realgrid from "@/components/realgrid.vue";

/**
 * 	그리드 생성
 */

/**
 *  리얼그리드 라이브러리 호출
 *  */

import RealGrid from "realgrid";
/**
 *  페이지로그 자동 입력
 *  */

import { insertPageLog, normalizeMenuListSoldOutYn, normalizeSoldOutYn, assertApiSuccess, findFirstMissingMenuCodeRequiredLabel, getMenuCodeRowIndicesToSave, getUpdatedRowsMissingMenuNameSwalText } from "@/customFunc/customFunc";
// AI 메뉴키 조회·삭제·추천 화면 (2026-12-09)
import {
  getMenuKeyPos as aiKeyGetPos,
  getMenuKeyTarget as aiKeyGetTarget,
  getMenuKeyScreen2 as aiKeyGetScreen2,
  putMenuKeys2 as aiKeyPut2,
  removeMenuKeys as aiKeyRemove,
} from "@/api/master";
// 주방출력 설정 팝업 (2026-12-17)
import {
  getKitchenGroupList2 as kpgGetGroups,
  getMenuCodeEnrollStoreKPG as kpgGetStoreList,
  saveMenuKPG as kpgSaveCommon,
  saveStoreKPG as kpgSaveStore,
} from "@/api/master";
import { STORE_KPG_ENABLED_GROUPS } from "@/constants/storeKpgGroups";
import { useFloatPopup } from "@/utils/floatPopup";
// AI 품절 처리 (2026-12-09)
import { getCommonList as aiSoldCommonList } from "@/api/common";
import {
  getSoldMenuList as aiSoldMenuList,
  getSoldMenuList3 as aiSoldCornerList,
  saveMenuInfo as aiSoldSaveMenu,
} from "@/api/master";
import { GetMenuStkInfo as aiSoldTpList, SetMenuStkRgst as aiSoldTpSave } from "@/api/etc";
import { useStore as aiSoldUseStore } from "vuex";
import { getKioskList, getPosList, getStoreList2 } from "@/api/common";
import { isAiUseLimited, loadAiUseLimitRows } from "@/utils/aiUseLimit";
/**
 *  이미지 별도 호출
 *  */
import axios from "axios";
/**
 *  경고창 호출 라이브러리
 *  */

import Swal from "sweetalert2";

/*
 * 랜덤 값 도출 라이브러리
 */

import { v4 as uuidv4 } from "uuid";
/*
 * 공통 표준  Function
 */

import { computed, nextTick, onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from "vue";
import { AI_MENU_FOCUS_EVENT, AI_MENU_FOCUS_KEY, AI_MENU_HANDOFF_KEY } from "@/components/salesAi/useSalesAi";
/**
 *  Vuex 상태관리 및 로그인세션 관련 라이브러리
 */

import { useStore } from "vuex";

const hidesub = ref(true);
const hideAttr = ref(true);
const store = useStore();
const userData = store.state.userData;
const groupCd = ref(userData.lngStoreGroup);

/**
 * 	화면 Load시 실행 스크립트
 */

onMounted(async () => {
  //comsole.log(store.state.userData.lngCommonMenu);

  const pageLog = await insertPageLog(store.state.activeTab2);
  ////console.log(store.state.userData.lngCommonMenu);

  let res = null;

  if (nowStoreCd.value == "0"){ 
    res = await getMenuDiscCount2(store.state.userData.lngStoreGroup);
  } else {
    res = await getMenuDiscCount(store.state.userData.lngStoreGroup, nowStoreCd.value);
  }

  if (res.data.List[0].count == "0") {
    disableWithMenuDisc.value = true;
  } else {
    disableWithMenuDisc.value = false;
  }

  try {
    // console.log("[MST01_003INS][DELIVERY_COMPANY] fetch start", {
    //   CODE: 446,
    //   groupCd: groupCd.value,
    // });
    const deliveryCompanyRes = await getCommonList_ver2(446);
    const rawList = deliveryCompanyRes?.data?.List ?? [];
    // console.log(
    //   "[MST01_003INS][DELIVERY_COMPANY] raw response summary\n",
    //   JSON.stringify(
    //     {
    //       RESULT_CD: deliveryCompanyRes?.data?.RESULT_CD,
    //       RESULT_NM: deliveryCompanyRes?.data?.RESULT_NM,
    //       listLength: rawList.length,
    //       firstItem: rawList[0] ?? null,
    //     },
    //     null,
    //     2
    //   )
    // );
    // if (!rawList.length) {
    //   console.warn(
    //     "[MST01_003INS][DELIVERY_COMPANY] 배달사 List 비어있음 → UI에 '배달사 정보가 없습니다.' 표시"
    //   );
    // }
    deliveryCompanyOptions.value = rawList;
  } catch (error) {
    // console.error("[MST01_003INS][DELIVERY_COMPANY] fetch error", error);
    deliveryCompanyOptions.value = [];
  }
  await loadStoreOptions(groupCd.value);
});
const searchWord2 = ref("");
const nowStoreCd = ref(0);
const rowData = ref([]);
const filteredrowData = ref([]);
const hideNow = ref(false);
const hideRow = ref([]);
const MENUDEPEND = ref([]);
const moveOptionGroupPage = () => {
  store.state.moveOtherTab = {
    strTitle: "선택 메뉴 그룹 등록.(U)",
    lngProgramID: "73757",
    strUrl: "MIMASTER::MST01_011INS_01.xml",
  };
  // router.push("/MIMASTER/MST01_011INS_01.xml");
};

const realgrid2Name = ref("");
const realgridname = (e) => {
  realgrid2Name.value = e;
};
const updateDeleteInsertrowIndex = ref([]);
/**
 * 상태 변화된 행 세팅
 */
const isNewAutoMenuCode = ref(false);
const disableMenuAuto = ref(true);
const setAuto = () => {
  isNewAutoMenuCode.value = !isNewAutoMenuCode.value;
  if (isNewAutoMenuCode.value == true) {
    gridvalue3.value = "";
    const tagName = "lngCode";
    const value2 = "";
    //comsole.log(value2);
    changeColid.value = tagName;
    changeValue2.value = value2;
    changeNow.value = !changeNow.value;
  }
};
const allStateRows = (e) => {
  updateDeleteInsertrowIndex.value = e;
  //console.log(e);
};
const sendRowState = (e) => {
  if (e == "created") {
    isNew.value = true;
    disableMenuAuto.value = false;
  } else {
    isNew.value = false;
    disableMenuAuto.value = true;
  }

  //comsole.log(e);
};

const selectedMenu = ref(1);
const deliveryMenuTabAllowedGroups = ["9999", "3048", "3287"];
// 9999·3287: 매장 선택 없이 STORE_CD=0, 배달메뉴명 1~10 / 3048: 매장별
const deliveryMenuNoStoreGroups = ["9999", "3287"];
const multiDeliveryMenuNameCount = 10;
const canUseDeliveryMenuTab = computed(() =>
  deliveryMenuTabAllowedGroups.includes(String(groupCd.value ?? ""))
);
const isDeliveryMenuNoStoreMode = computed(() =>
  deliveryMenuNoStoreGroups.includes(String(groupCd.value ?? ""))
);
const selectMenu = (newValue) => {
  if (newValue === 4 && !canUseDeliveryMenuTab.value) {
    selectedMenu.value = 1;
    return;
  }
  selectedMenu.value = newValue;
};
watch(canUseDeliveryMenuTab, (allowed) => {
  if (!allowed && selectedMenu.value === 4) {
    selectedMenu.value = 1;
  }
});
const deliveryStoreCd = ref("");
const deliveryCompany = ref("");
const deliveryMenuName = ref("");
const deliveryCompanyOptions = ref([]);
const deliveryMenuRows = ref([]);
const selectedMenuCodeForDelivery = ref("");
const isMultiNameDeliveryRow = (row) =>
  /배달의\s*민족|요기요|쿠팡\s*이츠|네이버|땡겨요|배달\s*e\s*음/i.test(
    String(row?.name ?? "")
  );
const createEmptyMultiMenuNames = () =>
  Array.from({ length: multiDeliveryMenuNameCount }, () => "");
/** 9999·3287: STORE_CD 고정 0 / 3048: 선택 매장 */
const resolveDeliveryStoreCdForApi = () => {
  if (isDeliveryMenuNoStoreMode.value) return "0";
  return normalizeDeliveryParam(deliveryStoreCd.value);
};
const readDeliveryStrInfo = (row, index) => {
  const n = index + 1;
  return String(
    row?.[`strInfo${n}`] ??
      row?.[`STR_INFO${n}`] ??
      row?.[`STRINFO${n}`] ??
      row?.[`StrInfo${n}`] ??
      ""
  ).trim();
};
const resolveDeliveryMenuNamesList = (response) => {
  const empty = createEmptyMultiMenuNames();
  const src = response?.data;
  const resultCd = String(src?.RESULT_CD ?? src?.result_cd ?? "");
  const list = Array.isArray(src?.List)
    ? src.List
    : Array.isArray(src?.list)
      ? src.list
      : [];

  const first =
    resultCd === "00" && list.length > 0
      ? list[0] || {}
      : (Array.isArray(src) && src[0]) || src?.Map || src || {};

  return empty.map((_, index) => readDeliveryStrInfo(first, index));
};
const canEditDeliveryMenuRows = computed(() => {
  const menuCd = normalizeDeliveryParam(
    selectedMenuCodeForDelivery.value || gridvalue3.value
  );
  if (isDeliveryMenuNoStoreMode.value) {
    return Boolean(menuCd);
  }
  const storeCd = normalizeDeliveryParam(deliveryStoreCd.value);
  return Boolean(storeCd && menuCd);
});
const resolveMenuCdFromRow = (row) => {
  if (Array.isArray(row)) {
    return normalizeDeliveryParam(row[0]);
  }
  return normalizeDeliveryParam(
    row?.lngCode ??
      row?.menuCd ??
      row?.lngMenu ??
      row?.lngMenuCode ??
      row?.LNG_CODE ??
      row?.MENU_CD ??
      row?.LNGCODE ??
      row?.MENUCODE ??
      row?.LNG_MENU ??
      row?.LNG_MENUCODE ??
      row?.lng_code ??
      row?.menu_code ??
      row?.lng_menu ??
      row?.lng_menucode
  );
};
const normalizeMenuCodeKey = (value) => {
  const raw = normalizeDeliveryParam(value);
  if (!raw) return "";
  if (/^\d+$/.test(raw)) return String(Number(raw));
  return raw.toUpperCase();
};
const normalizeDeliveryParam = (value) => {
  const strValue = value == null ? "" : String(value).trim();
  if (!strValue || strValue === "0" || strValue === "-1") return "";
  return strValue;
};
const resolveDeliveryMenuName = (response) => {
  const src = response?.data;
  const resultCd = String(src?.RESULT_CD ?? src?.result_cd ?? "");
  const list = Array.isArray(src?.List)
    ? src.List
    : Array.isArray(src?.list)
      ? src.list
      : [];

  // C# getDeliveryMenuMap 응답 스펙: RESULT_CD == "00" && List[0].strInfo1
  if (resultCd === "00" && list.length > 0) {
    const first = list[0] || {};
    return String(first?.strInfo1 ?? first?.STRINFO1 ?? first?.STR_INFO1 ?? "");
  }

  // 하위호환(기존/타 응답 포맷)
  const row = (Array.isArray(src) && src[0]) || src?.Map || src || {};
  return String(
    row?.strDeliveryMenuName ??
      row?.STR_DELIVERY_MENU_NAME ??
      row?.deliveryMenuName ??
      row?.strMenuName ??
      row?.STR_MENU_NAME ??
      row?.strInfo1 ??
      ""
  );
};
const extractResultCode = (response) =>
  String(response?.data?.RESULT_CD ?? response?.data?.result_cd ?? "");
const extractResultName = (response) =>
  String(response?.data?.RESULT_NM ?? response?.data?.result_nm ?? "");
const extractDuplicateMenuCd = (response) => {
  const data = response?.data ?? {};
  const directCd = normalizeDeliveryParam(
    data?.DUPLICATE_MENU_CD ??
      data?.duplicate_menu_cd ??
      data?.DUPLICATE_MENUCODE ??
      data?.duplicateMenuCd
  );
  if (directCd) return directCd;

  const resultName = extractResultName(response);
  const matched = resultName.match(/\b\d+\b/);
  return matched ? normalizeDeliveryParam(matched[0]) : "";
};
const extractDuplicateName = (response) => {
  const data = response?.data ?? {};
  return String(
    data?.DUPLICATE_NAME ??
      data?.duplicate_name ??
      data?.DUPLICATE_NM ??
      data?.duplicateNm ??
      ""
  ).trim();
};
/** 메뉴명 + 배달메뉴명(1~10) 사이 중복 문구 생성 */
const findDuplicateDeliveryNameMessage = (menuNm, rows) => {
  const entries = [];
  const pushEntry = (label, value, channel = "") => {
    const raw = String(value ?? "").trim();
    if (!raw) return;
    entries.push({
      label,
      channel,
      value: raw.toLowerCase(),
    });
  };

  pushEntry("메뉴명", menuNm);
  (rows || []).forEach((row) => {
    const channel = String(row?.name ?? "").trim();
    if (isDeliveryMenuNoStoreMode.value && isMultiNameDeliveryRow(row)) {
      (row.menuNames || []).forEach((name, index) => {
        pushEntry(`배달메뉴명 ${index + 1}`, name, channel);
      });
    } else {
      pushEntry("배달메뉴명", row?.menuName, channel);
    }
  });

  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      if (entries[i].value !== entries[j].value) continue;
      const left = entries[i];
      const right = entries[j];
      let leftLabel = left.label;
      let rightLabel = right.label;

      if (left.label === "메뉴명") {
        // 메뉴명 vs 배달메뉴명 → 뒤에 배달사 유지
        if (right.channel) rightLabel = `${right.channel} ${right.label}`;
      } else if (right.label === "메뉴명") {
        if (left.channel) leftLabel = `${left.channel} ${left.label}`;
      } else if (left.channel && right.channel && left.channel === right.channel) {
        // 같은 배달사끼리 → 앞에만 배달사, 뒤에는 배달메뉴명 N만
        leftLabel = `${left.channel} ${left.label}`;
        rightLabel = right.label;
      } else {
        // 서로 다른 배달사 → 양쪽 모두 배달사 표시
        if (left.channel) leftLabel = `${left.channel} ${left.label}`;
        if (right.channel) rightLabel = `${right.channel} ${right.label}`;
      }

      return `${leftLabel}과 ${rightLabel}이 똑같습니다. 다시 입력해주세요.`;
    }
  }
  return "";
};
const extractDeliveryMapList = (response) => {
  const src = response?.data;
  if (Array.isArray(src?.List)) return src.List;
  if (Array.isArray(src?.list)) return src.list;
  return [];
};
const buildDeliveryMenuRows = () => {
  const source = deliveryCompanyOptions.value || [];
  const rows = source
    .filter((item) => normalizeDeliveryParam(item?.strDCode) !== "")
    .map((item) => {
      const name = String(item?.strDName ?? item?.strDCode ?? "");
      return {
        code: normalizeDeliveryParam(item?.strDCode),
        name,
        menuName: "",
        originalMenuName: "",
        menuNames: createEmptyMultiMenuNames(),
        originalMenuNames: createEmptyMultiMenuNames(),
      };
    });

  // console.log("[MST01_003INS][DELIVERY_COMPANY] buildDeliveryMenuRows", {
  //   sourceLength: source.length,
  //   builtRowLength: rows.length,
  //   filteredOut: source
  //     .map((item, index) => ({
  //       index,
  //       strDCode: item?.strDCode,
  //       strDName: item?.strDName,
  //       normalized: normalizeDeliveryParam(item?.strDCode),
  //       keys: Object.keys(item ?? {}),
  //     }))
  //     .filter((item) => item.normalized === ""),
  //   rows,
  // });

  return rows;
};
const loadDeliveryMenuName = async () => {
  const storeCd = resolveDeliveryStoreCdForApi();
  const menuCd = normalizeDeliveryParam(
    selectedMenuCodeForDelivery.value || gridvalue3.value
  );
  const baseRows = buildDeliveryMenuRows();
  deliveryMenuRows.value = baseRows;

  // 3048: 매장 필수 / 9999·3287: STORE_CD=0 고정이라 메뉴만 있으면 조회
  if (
    !menuCd ||
    baseRows.length === 0 ||
    (!isDeliveryMenuNoStoreMode.value && !storeCd)
  ) {
    deliveryMenuName.value = "";
    return;
  }
  try {
    const loadedRows = await Promise.all(
      baseRows.map(async (row) => {
        const res = await getDeliveryMenuMap(
          groupCd.value,
          storeCd,
          row.code,
          menuCd
        );
        const useMulti =
          isDeliveryMenuNoStoreMode.value && isMultiNameDeliveryRow(row);
        if (useMulti) {
          const loadedNames = resolveDeliveryMenuNamesList(res);
          return {
            ...row,
            menuName: loadedNames[0] ?? "",
            originalMenuName: loadedNames[0] ?? "",
            menuNames: loadedNames,
            originalMenuNames: [...loadedNames],
          };
        }
        const loadedName = String(resolveDeliveryMenuName(res) ?? "").trim();
        return {
          ...row,
          menuName: loadedName,
          originalMenuName: loadedName,
          menuNames: createEmptyMultiMenuNames(),
          originalMenuNames: createEmptyMultiMenuNames(),
        };
      })
    );
    deliveryMenuRows.value = loadedRows;

    const selectedCd = normalizeDeliveryParam(deliveryCompany.value);
    const selectedRow = loadedRows.find((row) => row.code === selectedCd);
    deliveryMenuName.value = selectedRow?.menuName ?? "";
  } catch (error) {
    // console.error("[MST01_003INS][DELIVERY_MAP] request failed", error);
    deliveryMenuRows.value = baseRows;
    deliveryMenuName.value = "";
  }
};

/*
 * 공통 표준  Function
 */

watch(selectedMenu, () => {
  if (selectedMenu.value !== 2) return;
  const reagrid2 = document.getElementById(realgrid2Name.value);
  if (!reagrid2) return;
  setTimeout(() => {
    const instance = RealGrid.getGridInstance(reagrid2);
    if (!instance) return;
    instance.resetSize();
    instance.refresh(true);
  }, 100);
});
/**
 * 추가 버튼 함수
 */

const addRow4 = ref(false);
const updateRow = ref([]);
/**
 * 그리드 행 삭제 버튼 함수
 */

const deleteRow3 = ref(false);
/**
 *  그리드 검색어 세팅
 */

const searchword1 = ref("");
const MenuGroup = ref("");
const SubMenuGroup = ref("");
const items = ref("");
const selectedPayDistinct = ref(true);
const selectedMultiple = ref(false);
const forsearchMain = ref(-1);
const forsearchSub = ref(-1);
const afterSearch = ref(false);
const clickedStoreNm = ref();
const storeOptions = ref([]);
const imageScope = ref("COMMON");
const imageStoreCd = ref("");
const pickedStoreCd = ref("");
/** 공통메뉴 플래그 — PickStore·저장 시 storecode 등 기존 동작 유지 */
const isStoreImageFeatureEnabled = computed(() => {
  const commonMenuFlag =
    store.state.userData.intCommonMenu ?? store.state.userData.lngCommonMenu;
  return String(commonMenuFlag) === "1";
});
/** 매장 계정 — pickStore.vue 와 같은 기준 (브랜드 관리자도 아니고 lngPositionType 1 도 아니면 매장 계정) */
const isStoreAccountUser = computed(
  () =>
    String(store.state.userData?.blnBrandAdmin) !== "True" &&
    String(store.state.userData?.lngPositionType) !== "1"
);
/**
 * 매장 계정 + 브랜드 공통 메뉴: 메뉴는 조회만 한다 (저장·추가·삭제·복사·초간단 등록·AI 등록/수정·메뉴키 추가 불가).
 * 공통 메뉴는 브랜드 전체 매장이 함께 쓰므로 등록·수정은 본사 계정에서만 한다
 */
const isCommonMenuReadOnly = computed(
  () => isStoreAccountUser.value && isStoreImageFeatureEnabled.value
);
const COMMON_MENU_READONLY_TEXT =
  "메뉴 등록·수정 권한이 없습니다. 관리자에게 문의해 주세요.";
// 막아야 하면 안내창을 띄우고 true
const blockCommonMenuEdit = () => {
  if (!isCommonMenuReadOnly.value) return false;
  Swal.fire({ title: "안내", text: COMMON_MENU_READONLY_TEXT, icon: "warning", confirmButtonText: "확인" });
  return true;
};
/** 이미지 설정 탭 — 공통(그룹)/저장 매장 행만 허용할 매장 그룹 */
const MENU_IMAGE_SCOPE_STORE_GROUPS = [3051, 9999];
const isImageScopeStoreGroup = computed(() =>
  MENU_IMAGE_SCOPE_STORE_GROUPS.includes(Number(groupCd.value))
);
/** 공통 여부·저장 매장 UI 및 매장별 파일명 규칙 (위 두 조건 동시 만족) */
const showImageGroupScopeControls = computed(
  () => isStoreImageFeatureEnabled.value && isImageScopeStoreGroup.value
);
watch(
  isStoreImageFeatureEnabled,
  (enabled) => {
    hidesub.value = !enabled;
    hideAttr.value = !enabled;
  },
  { immediate: true }
);
watch(showImageGroupScopeControls, (ok) => {
  if (!ok && imageScope.value === "STORE") {
    imageScope.value = "COMMON";
    imageStoreCd.value = "";
  }
});
const normalizeStoreOption = (item) => {
  const lngStoreCode =
    item?.lngStoreCode ?? item?.LngStoreCode ?? item?.storeCd ?? item?.STORE_CD;
  if (lngStoreCode == null || lngStoreCode === "") {
    return null;
  }
  return {
    ...item,
    lngStoreCode,
    strName:
      item?.strName ??
      item?.strStoreName ??
      item?.StrStoreName ??
      item?.STORE_NM ??
      String(lngStoreCode),
  };
};
const normalizeStoreList = (payload) => {
  const rawList = payload?.data?.List ?? payload?.data?.store ?? payload?.data ?? [];
  if (!Array.isArray(rawList)) return [];
  return rawList.map(normalizeStoreOption).filter(Boolean);
};
const loadStoreOptions = async (targetGroupCd = groupCd.value) => {
  try {
    const storeRes = await getStoreList2(targetGroupCd);
    storeOptions.value = normalizeStoreList(storeRes);
  } catch (error) {
    storeOptions.value = [];
  }
};
const imageStoreOptions = computed(() => {
  if (storeOptions.value.length > 0) {
    return storeOptions.value;
  }
  return (store.state.storeCd || []).map(normalizeStoreOption).filter(Boolean);
});
const normalizeImageStoreCd = (value) => {
  const strValue = value != null ? String(value) : "";
  if (!strValue || strValue === "-1" || strValue === "0") {
    return "";
  }
  return strValue;
};
const getEffectiveImageStoreCode = () => {
  if (!showImageGroupScopeControls.value || imageScope.value !== "STORE") {
    return "";
  }
  const selected = normalizeImageStoreCd(imageStoreCd.value || pickedStoreCd.value);
  return selected && selected !== "-1" && selected !== "0" ? selected : "";
};
watch(imageScope, (newValue) => {
  if (newValue !== "STORE") {
    // 공통(그룹) 전환 시 저장 매장을 "선택" 상태로 초기화
    imageStoreCd.value = "";
  }
});
const buildImageFileName = (menuCd, fallbackFileName = "") => {
  if (!showImageGroupScopeControls.value || imageScope.value !== "STORE") {
    return fallbackFileName || "";
  }
  const effectiveStoreCd = getEffectiveImageStoreCode();
  if (!effectiveStoreCd || !menuCd) {
    return fallbackFileName || "";
  }
  return (
    String(effectiveStoreCd).padStart(10, "0") +
    "_" +
    String(menuCd).padStart(10, "0") +
    ".jpg"
  );
};
const rowData2 = ref([]);
const clickrowData2 = ref([]);
const rowData3 = ref([]);
const filteredrowData3 = ref([]);
const itemDiscount = ref([]);
const payOptions = ref([]);
const rounding = ref([]);
const taxs = ref([]);
const isNew = ref(false);
const initCheckColumn = ref("menuCd");
const disCountGroup = ref([]);
const approveGroup = ref([]);
const approveType = ref([]);
const filteredapproveType = ref([]);
const initCheckValue = ref("");
const initCheckAct = ref(false);
const uncheckValue = ref();
const initSelect = ref(false);
const discountDisabled = ref(true);
const disableWithMenuDisc = ref(true);
// 할인선택 변경 감지용
const originalDiscountData = ref({}); // { menuCode: "strAmtCodeList" } 형태로 저장
const discountChanged = ref(false); // 할인선택 변경 여부 플래그
const labelsData = ref([
  ["할인", "지불", "할증"],
  ["사용", "미사용"],
]);
const valuesData = ref([
  ["1", "2", "3"],
  ["0", "1"],
]);
const labelingColumns = ref("payDistinct,blnInactive");
const gridvalue1 = ref(0);
const gridvalue2 = ref("");
const gridvalue3 = ref("");
const gridvalue4 = ref("");
const gridvalue5 = ref("");
const gridvalue6 = ref("");
const gridvalue7 = ref("");
const gridvalue8 = ref("");
const gridvalue9 = ref("");
const gridvalue10 = ref("");
const gridvalue11 = ref("");
const gridvalue12 = ref("");
const gridvalue13 = ref("");
const gridvalue14 = ref("");
const gridvalue15 = ref("");
const gridvalue16 = ref("");
const gridvalue17 = ref("");
const gridvalue18 = ref("");
const gridvalue19 = ref("");
const gridvalue20 = ref("");
const gridvalue21 = ref("");
const gridvalue22 = ref("");
const gridvalue23 = ref("");
const gridvalue24 = ref("");
const gridvalue25 = ref("");
const gridvalue26 = ref("");
const gridvalue27 = ref("");
const gridvalue28 = ref("");
const gridvalue29 = ref("");
const gridvalue30 = ref("");
const gridvalue31 = ref("");
const gridvalue32 = ref("");
const gridvalue33 = ref("");
const gridvalue34 = ref(false);
const gridvalue35 = ref(false);
const gridvalue36 = ref(false);
const gridvalue37 = ref(false);
const gridvalue38 = ref("");
const gridvalue39 = ref("");
const gridvalue40 = ref("");
const gridvalue41 = ref("");
const gridvalue42 = ref("");
const gridvalue100 = ref("");
watch([deliveryStoreCd, selectedMenuCodeForDelivery, gridvalue3, deliveryCompanyOptions], () => {
  loadDeliveryMenuName();
});
watch(gridvalue3, (newMenuCd) => {
  const normalized = normalizeDeliveryParam(newMenuCd);
  if (normalized && normalized !== selectedMenuCodeForDelivery.value) {
    selectedMenuCodeForDelivery.value = normalized;
  }
});
const clickedrowdata = ref([]);
const clickrowData4 = ref([]);
const filteredrowData5 = ref([]);
const afterClick = ref(true);
const fileName = ref();
const currentImageFileName = computed(() =>
  buildImageFileName(gridvalue3.value, fileName.value)
);
const rowIndex = ref();
const duplilfirstarr = ref();
const tempRowData2 = ref();

const onlyNumber = (e) => {
  gridvalue38.value = e.target.value.replace(/[^0-9]/g, "");

  const tagName = e.target.name;

  changeColid.value = tagName;
  changeValue2.value = gridvalue38.value;
  changeNow.value = !changeNow.value;
};
/**
 * 수정용 데이터 행 설정
 */

const selectedIndex2 = (e) => {
  rowIndex.value = e;
};

/**
 * 데이터셋 상세정보 셋팅
 */

function convertTo24Hour(timeStr) {
  //console.log(timeStr);
  if (!timeStr) return "";

  // "오전 12:00:00" → ["오전", "12:00:00"]

  const [no, ampm, time] = timeStr.split(" ");
  let [hour, minute, second] = time.split(":").map(Number);
  //console.log(hour);
  //console.log(minute);
  //console.log(second);
  if (ampm === "오전") {
    // 오전 12시는 0시로 변환
    if (hour === 12) hour = 0;
  } else if (ampm === "오후") {
    // 오후인데 12시는 그대로, 나머지는 12 더함
    if (hour !== 12) hour += 12;
  }

  // 항상 두 자리로 표시
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  const ss = String(second).padStart(2, "0");

  return `${hh}:${mm}`;
}

const resolveSoldOutYnFromRow = (newvalue) => {
  const menuCd = Array.isArray(newvalue) ? newvalue[0] : newvalue?.lngCode;
  if (menuCd != null && menuCd !== "") {
    const rowObj = updateRow.value.find(
      (row) => String(row.lngCode) === String(menuCd)
    );
    if (rowObj?.blnSoldOutYN !== undefined && rowObj?.blnSoldOutYN !== null) {
      return normalizeSoldOutYn(rowObj.blnSoldOutYN);
    }
  }
  if (!Array.isArray(newvalue) && newvalue?.blnSoldOutYN != null) {
    return normalizeSoldOutYn(newvalue.blnSoldOutYN);
  }
  if (Array.isArray(newvalue)) {
    return normalizeSoldOutYn(newvalue[41]);
  }
  return "0";
};

const clickedRowData = async (newvalue) => {
  const payloadMenuCd = resolveMenuCdFromRow(newvalue);
  afterClick.value = false;
  // if (newvalue[9] == 0 || newvalue[12] == 0) {
  if (newvalue[9] == 0) {
    // 판매가 
    rowData2.value = [];
    clickrowData2.value = [];
    if (selectedMenu.value == 2) {
      selectedMenu.value = 1;
    }
  } else {
    rowData2.value = JSON.parse(JSON.stringify(tempRowData2.value));
    clickrowData2.value = JSON.parse(JSON.stringify(tempRowData2.value));
  }

  //comsole.log(SubMenuGroup.value);
  //comsole.log(newvalue[30]);
  filteredSubMenuGroup2.value = SubMenuGroup.value.filter(
    (item) => item.sublngMajor == newvalue[30]
  );

  //comsole.log(filteredSubMenuGroup2.value);
  //rowIndex.value = newvalue.index;
  clickrowData4.value = [];
  filteredrowData5.value = [];

  searchWord2.value = "";
  searchWord3.value = "";
  clickedrowdata.value = newvalue[27];
  gridvalue1.value = newvalue[30];
  gridvalue2.value = newvalue[3];
  gridvalue3.value = newvalue[0];
  selectedMenuCodeForDelivery.value =
    payloadMenuCd || normalizeDeliveryParam(gridvalue3.value);
  gridvalue4.value = newvalue[4];
  gridvalue5.value = newvalue[5];
  gridvalue6.value = newvalue[1];
  gridvalue7.value = newvalue[6];
  gridvalue8.value = newvalue[7];
  gridvalue9.value = newvalue[8];
  gridvalue10.value = String(newvalue[9]).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  gridvalue11.value = newvalue[10];
  gridvalue12.value = newvalue[11];
  gridvalue13.value = newvalue[2];
  gridvalue14.value = newvalue[39];
  gridvalue15.value = newvalue[13];
  gridvalue16.value = newvalue[14];
  gridvalue17.value = newvalue[15];
  gridvalue18.value = newvalue[16];
  gridvalue19.value = newvalue[17];
  gridvalue20.value = newvalue[18];
  gridvalue21.value = newvalue[19];
  gridvalue22.value = newvalue[20];
  gridvalue23.value = newvalue[21];
  gridvalue24.value = newvalue[22];
  gridvalue25.value = newvalue[24];
  gridvalue26.value = newvalue[23];
  gridvalue27.value = newvalue[25];
  gridvalue28.value = newvalue[26];
  gridvalue42.value = resolveSoldOutYnFromRow(newvalue);
  gridvalue29.value = newvalue[27];
  gridvalue30.value = newvalue[28];
  gridvalue31.value = newvalue[29];

  gridvalue32.value = newvalue[35];
  gridvalue33.value = newvalue[36];
  gridvalue40.value = newvalue[12];
  gridvalue41.value = newvalue[40];

  gridvalue34.value =
    newvalue[34] != "" ? (Number(newvalue[34]) & 1) !== 0 : false;
  gridvalue35.value =
    newvalue[34] != "" ? (Number(newvalue[34]) & 2) !== 0 : false;
  gridvalue36.value =
    newvalue[34] != "" ? (Number(newvalue[34]) & 4) !== 0 : false;
  gridvalue37.value =
    newvalue[34] != "" ? (Number(newvalue[34]) & 8) !== 0 : false;

  gridvalue38.value = newvalue[37];
  gridvalue39.value = newvalue[38];

  if (gridvalue16.value == 1) {
    gridvalue100.value = 1;
    disabledKPG.value = true;
    if (gridvalue18.value != "1" && gridvalue18.value != "99") {
      showKPG.value = false;
    } else {
      showKPG.value = true;
    }
  } else {
    gridvalue100.value = 0;
    disabledKPG.value = false;
    showKPG.value = true;
  }
  discountDisabled.value =
    (newvalue[9] == 0 || newvalue[39] == 0) &&
    afterSearch.value == true &&
    afterClick.value == false;
  fileName.value = newvalue[33];
  // 최초 메뉴 선택 시에도 표시 파일명을 현재 이미지 규칙과 동일하게 노출
  fileName2.value = currentImageFileName.value || "";
  //comsole.log(newvalue);
  if (newvalue[34] === true) {
    const addedRow = rowData.value?.[newvalue.index];
    if (addedRow) clickaddrowSeq.value = addedRow.sequence;
  }

  const firstarr = newvalue[32] != undefined ? newvalue[32].split(";") : [];
  duplilfirstarr.value = firstarr;
  
  // 할인선택 원본 데이터 저장 (변경 감지용) — 조회 후 처음 클릭할 때만.
  // 다시 클릭할 때 newvalue[32]는 이미 바꾼 값일 수 있으므로 덮어쓰지 않고,
  // 다른 메뉴를 클릭해도 앞서 바꾼 할인선택이 저장 대상에서 빠지지 않게 플래그를 유지한다.
  const currentMenuCode = newvalue[0]?.toString();
  if (currentMenuCode && originalDiscountData.value[currentMenuCode] === undefined) {
    originalDiscountData.value[currentMenuCode] = newvalue[32] || "";
  }
  discountBaseCodes.value = splitDiscCodes(newvalue[32]);
  if (rowData2.value.length > 0) {
    let dupliarr = JSON.parse(JSON.stringify(rowData2.value));
    dupliarr.sort((a, b) => {
      const aIndex = firstarr.indexOf(a.lngCode.toString());
      const bIndex = firstarr.indexOf(b.lngCode.toString());

      const rankA = aIndex !== -1 ? 0 : a.lngMenu === 0 ? 0 : 1;
      const rankB = bIndex !== -1 ? 0 : b.lngMenu === 0 ? 0 : 1;

      // 우선순위(rank)가 다르면 rank에 따라 정렬합니다.
      if (rankA !== rankB) {
        return rankA - rankB;
      }

      // 둘 다 rank 0인 경우 : firstarr에 있으므로 인덱스 순서대로 정렬
      if (rankA === 0) {
        return Number(a.lngCode) - Number(b.lngCode);
      }

      // rank가 1 혹은 2인 경우, 추가 정렬 기준이 필요하면 여기에 추가합니다.
      // 예를 들어, lngCode 오름차순으로 정렬하는 식으로 할 수도 있습니다.
      // (여기서는 별도의 추가 기준이 없으므로 0을 반환하여 순서를 그대로 유지)
      return 0;
    });

    if (firstarr.length > 0 && firstarr[0] !== "") {
      for (var i = 0; i < firstarr.length; i++) {
        const change = dupliarr.find((item) => item.lngCode == firstarr[i]);
        //comsole.log(dupliarr);
        if (change) {
          change.checkbox = true;
        }
      }
    }

    clickrowData2.value = JSON.parse(JSON.stringify(dupliarr));
  }
  try {
    const response = await axios.get(
      `https://www.pncapi.kr/MenuImage/Image/${currentImageFileName.value}?v=${Date.now()}`
    );
    await nextTick();
    //console.log(response);
    uploadImage.value.name = newvalue[31];
    fileSize.value = response.headers["content-length"];

    afterClick.value = false;
    setSubCd3();
  } catch (error) {
    //comsole.log("사진없음");
    uploadImage.value = { name: "" };
    fileSize.value = "";
  } finally {
    afterClick.value = false;
    
    // 파일 input 리셋
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
      fileInput.value = "";
    }
  }
};
/**
 * 수정용 데이터 행 설정
 */

const selectedIndex = (e) => {
  changeRow.value = e;
};
/**
 * 페이지 매장 그룹 세팅
 */

const lngStoreGroup = async (e) => {
  groupCd.value = e;
  await loadStoreOptions(e);
};
/**
 * 페이지 매장 코드 세팅
 */

const handleStoreCd = async (newValue) => {
  ////console.log(newValue);
  pickedStoreCd.value = String(newValue);
  if (!imageStoreCd.value || imageStoreCd.value == "-1") {
    imageStoreCd.value = normalizeImageStoreCd(newValue);
  }
  if (newValue == "-1") {
    afterSearch.value = false;
    afterClick.value = true;
    gridvalue3.value = "";
    initAll();
    return;
  }
  if (nowStoreCd.value != newValue) {
    afterSearch.value = false;
    afterClick.value = true;
    gridvalue3.value = "";
    initAll();
  }
  if (isStoreImageFeatureEnabled.value) {
    nowStoreCd.value = 0;
  } else {
    nowStoreCd.value = newValue;
  }

  searchButton();
};
const clickmappingData = ref([]);
/**
 * 페이지 매장명 세팅
 */

const handlestoreNm = (newData) => {
  clickedStoreNm.value = newData;
};
/**
 * 조회 상태 초기화
 */
/**
 * 조회 상태 초기화
 */

const searchinit = (newvalue) => {
  afterSearch.value = false;
};
/**
 * 조회 초기화
 */

const handleinitAll = (newvalue) => {
  MenuGroup.value = [];
  SubMenuGroup.value = [];
  items.value = [];
  forsearchMain.value = "-1";
  forsearchSub.value = "-1";
  afterSearch.value = false;
  searchword1.value = "";
  afterSearch.value = false;
};

const confirmData = ref([]);
const optionGroup = ref([]);
const subTitle = ref([]);
const menuOrderOption = ref([]);
const menuOptionCode = ref([]);

/**
 * 	조회버튼  처리 함수 (그리드 데이터 조회)
 */
/**
 *  조회 함수
 */

const searchButton = async () => {
  items.value = [];
  //comsole.log(nowStoreCd.value);
  if (nowStoreCd.value == -1) {
    Swal.fire({
      title: "경고",
      text: "매장을 선택하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  //comsole.log(groupCd.value, nowStoreCd.value);
  // 메뉴분류(대·소)·메뉴명/코드 조건은 재조회(저장 후 포함) 때 그대로 둔다 (2026-12-17).
  // initAll 이 분류 콤보를 '전체'로 돌려 조건을 걸고 조회하면 목록이 다 풀리던 문제
  const keepMain = forsearchMain.value;
  const keepSub = forsearchSub.value;
  store.state.loading = true;
  try {
    initAll();
    clickrowData2.value = [];
    rowData.value = [];
    rowData3.value = [];
    filteredrowData3.value = [];
    rowData.value = [...rowData.value];
    filteredrowData3.value = [...filteredrowData3.value];

    const res = await getMenuCodeEnroll(groupCd.value, nowStoreCd.value);

    rowData.value = normalizeMenuListSoldOutYn(res.data.MENULIST);
    updateRow.value = JSON.parse(JSON.stringify(rowData.value));
    MENUDEPEND.value = res.data.MENUDEPEND;
    subTitle.value = res.data.SUBTITLE;
    menuOrderOption.value = res.data.MENUORDEROPTION;
    menuOptionCode.value = res.data.MENUOPTIONCODE;
    confirmData.value = JSON.parse(JSON.stringify(rowData.value));

    optionGroup.value = res.data.OPTIONGROUP;
    tempRowData2.value = res.data.PAYCD;
    ////console.log(nowStoreCd.value);
    const res2 = await getMenuList(groupCd.value, nowStoreCd.value);
    //rowData2.value = res2.data.menuList
    SubMenuGroup.value = res2.data.submenuGroup;
    MenuGroup.value = res2.data.menuGroup;
    // 주방출력설정 버튼 옆 현재 값 표시용 (실패해도 조회는 그대로)
    await loadKpgInfo();
    //  //comsole.log(res)
    ////console.log(res2);
  } catch (error) {
    afterSearch.value = false;
  } finally {
    approveType.value = Array.from(
      new Set(
        approveGroup.value.map((item) =>
          JSON.stringify({
            strDCode1: item.strDCode1,
            strDName1: item.strDName1,
          })
        )
      )
    )
      .map((item) => JSON.parse(item))
      .sort((a, b) => a.strDCode1 - b.strDCode1); // 다시 객체로 변환

    store.state.loading = false; // 로딩 상태 종료

    afterSearch.value = true;
    initFocus.value = !initFocus.value;
    initSelect.value = !initSelect.value;

    afterClick.value = true;
    uploadImages.value = [];
    uploadImagesCd.value = [];

    // 조회 전 분류 조건을 되살리고, 새 목록에 그리드 필터를 다시 건다
    forsearchMain.value = keepMain;
    forsearchSub.value = keepSub;
    filteredSubMenuGroup.value = (SubMenuGroup.value || []).filter(
      (item) => item.sublngMajor == keepMain
    );
    await nextTick();
    searchValue.value = [keepMain, keepSub];
  }
};

const searchWord = ref("");
const searchColValue2 = ref("");
const searchC1 = ref(-1);
const searchC2 = ref(-1);

/**
 * INPUT , SELECT 수정 데이터 갱신
 */

const FIELD_INFO_TOOLTIP_DURATION = 1500;
const fieldInfoTooltipKey = ref(null);
let fieldInfoTooltipTimer = null;

const hideFieldInfoTooltip = () => {
  if (fieldInfoTooltipTimer) {
    clearTimeout(fieldInfoTooltipTimer);
    fieldInfoTooltipTimer = null;
  }
  fieldInfoTooltipKey.value = null;
};

const toggleFieldInfoTooltip = (key) => {
  if (fieldInfoTooltipKey.value === key) {
    hideFieldInfoTooltip();
    return;
  }
  if (fieldInfoTooltipTimer) {
    clearTimeout(fieldInfoTooltipTimer);
    fieldInfoTooltipTimer = null;
  }
  fieldInfoTooltipKey.value = key;
  fieldInfoTooltipTimer = setTimeout(() => {
    hideFieldInfoTooltip();
  }, FIELD_INFO_TOOLTIP_DURATION);
};

const isFieldInfoTooltipVisible = (key) => fieldInfoTooltipKey.value === key;

const changeInfo = (e) => {
  const tagName = e.target.name;
  let value2 = e.target.value;
  if (tagName.includes("lngPrice")) {
    let val = value2.replace(/[^0-9]/g, "");
    value2 = val;

    gridvalue10.value = value2.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  if (tagName.includes("lngDiscount")) {
    let val = value2.replace(/[^0-9]/g, "");
    value2 = val;

    gridvalue14.value = val;
  }

  if (tagName.includes("lngType")) {
    changeColid.value = "lngType";
    changeValue2.value = 0;
    changeValue2.value += gridvalue34.value == true ? 1 : 0;
    changeValue2.value += gridvalue35.value == true ? 2 : 0;
    changeValue2.value += gridvalue36.value == true ? 4 : 0;
    changeValue2.value += gridvalue37.value == true ? 8 : 0;

    changeNow.value = !changeNow.value;
    return;
  }
  changeColid.value = tagName;
  changeValue2.value = value2;
  changeNow.value = !changeNow.value;
};
const searchColValue3 = ref("0,0");
const filteredSubMenuGroup = ref([]);
const searchValue = ref([-1, -1]);
/**
 * 조회 조건 설정
 */
const setSubCd = (e) => {
  const name = e.target.name;
  const value = e.target.value;
  if (name == "lngMainGroup") {
    //comsole.log(SubMenuGroup.value);
    filteredSubMenuGroup.value = SubMenuGroup.value.filter(
      (item) => item.sublngMajor == forsearchMain.value
    );
    forsearchSub.value = "-1";
    forsearchMain.value = value;
    searchValue.value = [value, forsearchSub.value];
  } else {
    forsearchSub.value = value;
    searchValue.value = [forsearchMain.value, value];
  }
};

const filteredSubMenuGroup2 = ref([]);
const setSubCd3 = () => {
  filteredSubMenuGroup2.value = SubMenuGroup.value.filter(
    (item) => item.sublngMajor == gridvalue1.value
  );

  //gridvalue2.value = '0'

  //searchColValue3.value = gridvalue1.value+',0'
};
const setSubCd4 = () => {
  //comsole.log(SubMenuGroup.value);
  filteredSubMenuGroup2.value = SubMenuGroup.value.filter(
    (item) => item.sublngMajor == gridvalue1.value
  );

  gridvalue2.value = "0";

  //searchColValue3.value = gridvalue1.value+',0'
};

const searchMenuList = (e) => {
  searchWord.value = e.target.value;
  hideRow.value = e.target.value;
  isNew.value = false;
  afterClick.value = true;
};
const changeColid = ref("checkedMenu");
const changeValue2 = ref("");
const changeRow = ref();
const changeNow = ref(false);

/**
 * 체크된 데이터 갱신
 */

/**
 * 체크된 값 데이터 세팅
 */
/**
 * 체크된 데이터 갱신
 */

const normalizeDiscCode = (v) => {
  const s = String(v ?? "").trim();
  return s !== "" && !isNaN(Number(s)) ? String(Number(s)) : s;
};
const splitDiscCodes = (value) =>
  value == null || value === ""
    ? []
    : String(value)
        .split(";")
        .map(normalizeDiscCode)
        .filter((v) => v !== "");
const sameDiscCodeSet = (a, b) => {
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size !== sb.size) return false;
  for (const v of sa) if (!sb.has(v)) return false;
  return true;
};
/** 할인선택 그리드에서 결제코드/명 검색으로 화면에 보이는 결제코드. 못 찾으면 null */
const getVisibleDiscCodes = () => {
  const el = realgrid2Name.value
    ? document.getElementById(realgrid2Name.value)
    : null;
  if (!el) return null;
  try {
    const gv = RealGrid.getGridInstance(el);
    if (!gv) return null;
    const dp = gv.getDataSource();
    const out = new Set();
    const count = gv.getItemCount();
    for (let i = 0; i < count; i++) {
      const dataRow = gv.getDataRow(i);
      if (dataRow >= 0) out.add(normalizeDiscCode(dp.getValue(dataRow, "lngCode")));
    }
    return out;
  } catch (_) {
    return null;
  }
};
// 선택한 메뉴에 지금 적용된 결제코드(할인선택) 목록
const discountBaseCodes = ref([]);
// 할인선택을 바꾼 메뉴코드 (다른 메뉴를 클릭해도 저장 대상에서 빠지지 않게)
const discountChangedMenus = new Set();

const checkedRowData2 = (e) => {
  // e 는 화면에 보이는 체크 행만 들어온다(검색으로 숨은 결제코드 제외).
  // 숨은 결제코드의 기존 적용 상태는 그대로 두고, 보이는 코드만 체크 결과로 바꾼다.
  const checkedVisible = e
    .filter((item) => item.lngMenu !== "0")
    .map((item2) => normalizeDiscCode(item2.lngCode));
  const visible = getVisibleDiscCodes();
  const merged = visible
    ? [
        ...discountBaseCodes.value.filter((cd) => !visible.has(cd)),
        ...checkedVisible,
      ]
    : checkedVisible;
  const next = [...new Set(merged)];

  // 값이 그대로면 쓰지 않는다 (행 클릭 시 그리드 재로딩 이벤트로 메뉴가 '수정됨'이 되는 것 방지)
  if (sameDiscCodeSet(next, discountBaseCodes.value)) return;
  discountBaseCodes.value = next;

  const newDiscountValue = next.join(";");
  changeColid.value = "strAmtCodeList";
  changeValue2.value = newDiscountValue;

  // 할인선택 변경 감지: 원본 데이터와 비교 (순서 무관)
  const currentMenuCode = gridvalue3.value?.toString();
  if (currentMenuCode && originalDiscountData.value[currentMenuCode] !== undefined) {
    const original = splitDiscCodes(originalDiscountData.value[currentMenuCode]);
    if (sameDiscCodeSet(next, original)) {
      discountChangedMenus.delete(currentMenuCode);
    } else {
      discountChangedMenus.add(currentMenuCode);
    }
  } else {
    // 원본 데이터가 없으면 변경된 것으로 간주
    discountChangedMenus.add(currentMenuCode ?? "");
  }
  discountChanged.value = discountChangedMenus.size > 0;

  //changeValue2.value = e.changeRow.value = rowIndex.value;
  changeNow.value = !changeNow.value;
  //comsole.log(e);
};

const searchWord3 = ref();

const addrowProp = ref();
const addrowDefault = ref();
const addrowSeq = ref(1);
const clickaddrowSeq = ref();
/**
 * 그리드 행 추가 버튼 함수
 */
/**
 * 추가 버튼 함수
 */

const addRow = () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const length = updateDeleteInsertrowIndex.value.created.length;
  if (length == 0) {
    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-CA");
    addrowProp.value =
      "lngMainGroup,lngSubGroup,dtmFromDate,dtmToDate,strName,lngPrice,lngTax,blnInactive,strAmtCodeList,lngDCPrice,lngChain,blnDCPriceYN,lngDiscount,intCustCount,lngOrder,lngKPG,blnReceipt,lngMenuOption,blnFloat,strIcon,blnKitSingle,lngSubTitle,blnServing,blnOpen,blnDeliveryYN,blnSoldOutYN";
    addrowDefault.value =
      "0,0," +
      formattedDate +
      "," +
      "9999-12-31" +
      "," +
      "" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "" + // lngChain
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "1" + // lngKPG (주방출력제외 - 아니오)
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "" +
      "," +
      "0" +
      "," +
      "" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0" +
      "," +
      "0";

    //comsole.log(addrowProp.value);
    addRow4.value = !addRow4.value;
    addrowSeq.value++;
    rowData.value.push({
      new: true,
      sequence: "new" + addrowSeq.value,
      lngStoreCode: nowStoreCd.value,
      strName: undefined,
      lngCode: undefined,
      blnInactive: undefined,
    });
    clickaddrowSeq.value = "new" + addrowSeq.value;
    // 주방출력제외 초기값을 "아니오"(1)로 설정 (UI 반영)
    gridvalue18.value = "1";
    disabledKPG.value = false;
    showKPG.value = true;
  }
};

/**
 * AI로 추가: 등록할 메뉴를 적용할 때 기존 addRow + changeInfo 경로로 신규 행에 값을 넣고, 저장은 기존 저장 버튼으로 한다
 */
const formatAiPrice = (price) =>
  String(price ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const buildAiGroupList = () =>
  JSON.stringify({
    main: (MenuGroup.value || []).map((i) => ({
      code: String(i.GroupCd),
      name: i.majorGroupNm,
    })),
    sub: (SubMenuGroup.value || []).map((i) => ({
      mainCode: String(i.sublngMajor),
      code: String(i.GroupCd),
      name: i.subGroupNm,
    })),
  });

// AI가 고른 분류 코드가 화면 목록에 있는지 다시 확인한다 (없으면 비우고 메모)
const normalizeAiRow = (row, idx) => {
  const notes = row.strNote ? [row.strNote] : [];
  let main = String(row.lngMainGroup ?? "");
  let sub = String(row.lngSubGroup ?? "");
  const mainItem = (MenuGroup.value || []).find(
    (i) => String(i.GroupCd) === main
  );
  if (main && !mainItem) {
    notes.push("메뉴분류 확인 필요");
    main = "";
  }
  const subItem = (SubMenuGroup.value || []).find(
    (i) => String(i.GroupCd) === sub && String(i.sublngMajor) === main
  );
  if (sub && !subItem) {
    notes.push("소분류 확인 필요");
    sub = "";
  }
  const price = String(row.lngPrice ?? "").replace(/[^0-9]/g, "");
  // 과세구분: 0 과세(기본) / 2 면세
  const tax = String(row.lngTax ?? "") === "2" ? "2" : "0";
  return {
    key: idx,
    strName: row.strName || "",
    lngPrice: price || "0",
    lngMainGroup: main,
    lngSubGroup: sub,
    lngTax: tax,
    taxText: tax === "2" ? "면세" : "과세",
    // 필수: 메뉴명·판매가·대분류·소분류 (과세구분은 기본 과세). 메뉴코드는 화면이 따로 정한다 (refreshAiChatComplete)
    baseComplete: !!row.strName && price !== "" && main !== "" && sub !== "",
    complete: false,
    lngCode: "",
    mainName: mainItem && main ? mainItem.majorGroupNm : "",
    subName: subItem && sub ? subItem.subGroupNm : "",
    groupText: [mainItem && main ? mainItem.majorGroupNm : "", subItem && sub ? subItem.subGroupNm : ""]
      .filter((v) => v)
      .join(" > "),
    note: notes.join(" / "),
    applied: false,
  };
};

// changeNow 토글은 한 tick에 한 번만 그리드에 반영되므로 값마다 nextTick을 기다린다
const setAiField = async (colId, value) => {
  changeColid.value = colId;
  changeValue2.value = value;
  changeNow.value = !changeNow.value;
  await nextTick();
};

const applyAiRow = async (item) => {
  if (afterSearch.value == false) {
    Swal.fire({
      title: "경고",
      text: "조회를 먼저 진행해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  // 기존 addRow는 신규 행이 하나 있으면 추가하지 않는다 → 저장 후 다음 메뉴 적용
  if ((updateDeleteInsertrowIndex.value.created?.length ?? 0) > 0) {
    Swal.fire({
      title: "경고",
      text: "추가된 신규 행이 있습니다. 저장한 뒤 다음 메뉴를 적용하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  // 같은 메뉴코드가 이미 있으면 저장 시 기존 메뉴를 덮어쓰므로 적용하지 않는다 (적용 직전에 DB 기준으로 다시 확인)
  const check = item.lngCode
    ? await fetchMenuCodeSuggestion(item, item.lngCode, aiChatItems.value.indexOf(item))
    : null;
  if (check && check.inputUsed) {
    // 그사이 같은 코드가 생겼으면 빈 번호를 새로 제안해 바꿔 두고, 확인 후 다시 적용하게 한다
    const proposal = check.code;
    const usedCode = item.lngCode;
    item.lngCode = proposal;
    refreshAiChatComplete(item);
    Swal.fire({
      title: "경고",
      text: proposal
        ? `메뉴코드 ${usedCode}는 이미 사용 중이라 ${proposal}로 바꿨습니다. 확인 후 다시 적용해 주세요.`
        : `메뉴코드 ${usedCode}는 이미 사용 중입니다. AI 대화에서 다른 번호를 입력해 주세요.`,
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  addRow();
  // 그리드가 새 행을 선택하고 clickedRowData·selectedIndex로 폼과 changeRow를 채울 때까지 기다린다
  await nextTick();
  await nextTick();

  // 메뉴코드는 직접 지정한 값을 쓰므로 자동 채번 체크는 끈다
  if (item.lngCode) {
    isNewAutoMenuCode.value = false;
    gridvalue3.value = item.lngCode;
    await setAiField("lngCode", item.lngCode);
  }
  if (item.lngMainGroup) {
    gridvalue1.value = item.lngMainGroup;
    setSubCd4();
    await setAiField("lngMainGroup", item.lngMainGroup);
  }
  if (item.lngSubGroup) {
    gridvalue2.value = item.lngSubGroup;
    await setAiField("lngSubGroup", item.lngSubGroup);
  }
  gridvalue6.value = item.strName;
  await setAiField("strName", item.strName);
  gridvalue10.value = formatAiPrice(item.lngPrice);
  await setAiField("lngPrice", item.lngPrice);
  // 과세구분(기본 과세), 유효기간 9999-12-31, 사용여부 사용 — addRow 기본값과 같지만 명시해서 넣는다
  gridvalue12.value = item.lngTax || "0";
  await setAiField("lngTax", gridvalue12.value);
  gridvalue5.value = "9999-12-31";
  await setAiField("dtmToDate", "9999-12-31");
  gridvalue13.value = "0";
  await setAiField("blnInactive", "0");
  // 추가 설정: 옵션그룹(lngChain), 다국어(메뉴명 영문 strNameE)
  if (item.lngChain) {
    gridvalue9.value = item.lngChain;
    await setAiField("lngChain", item.lngChain);
  }
  if (item.strNameE) {
    gridvalue7.value = item.strNameE;
    await setAiField("strNameE", item.strNameE);
  }
  // 주방출력(lngKPG)·할인적용(lngDiscount, discountYN): 각각 고른 값으로 (고르지 않았으면 addRow 기본값 그대로)
  if (item.lngKPG !== undefined && item.lngKPG !== "") {
    gridvalue18.value = item.lngKPG;
    await setAiField("lngKPG", item.lngKPG);
  }
  if (item.lngDiscount !== undefined && item.lngDiscount !== "") {
    gridvalue40.value = item.lngDiscount;
    await setAiField("lngDiscount", item.lngDiscount);
    if (item.discountYN !== undefined && item.discountYN !== "") {
      gridvalue14.value = item.discountYN;
      await setAiField("discountYN", item.discountYN);
    }
  }
  // 다국어: 메뉴 저장 뒤 저장할 수 있게 메뉴코드별로 담아 둔다
  if (item.multiLang && item.lngCode) {
    aiMultiLangByCode.value[item.lngCode] = { ...item.multiLang };
  }
  // 메뉴 이미지: 기존 handleFileUpload 와 같은 방식 (strUserFileName 설정 + 메뉴코드별 업로드 목록, 저장 시 업로드)
  if (item.imageFile && item.lngCode) {
    fileName2.value = item.imageName;
    await setAiField("strUserFileName", item.imageName);
    const existingIndex = uploadImagesCd.value.findIndex((cd) => cd === item.lngCode);
    if (existingIndex !== -1) {
      uploadImages.value.splice(existingIndex, 1);
      uploadImagesCd.value.splice(existingIndex, 1);
    }
    uploadImages.value.push(item.imageFile);
    uploadImagesCd.value.push(item.lngCode);
  }

  item.applied = true;
};

/**
 * AI 대화 팝업: 대화 기록과 지금까지 만든 등록할 메뉴를 매번 보내고(서버는 대화를 저장하지 않음), 답변과 전체 등록할 메뉴 목록을 받는다
 */
const AI_CHAT_MAX_TURNS = 10;
// 서버로 보낼 AI 대화 기록의 시작 위치. 메뉴 하나의 AI 단계(메뉴명~소분류)가 끝나면 그다음부터 새로 시작한다.
// 지금까지 만든 메뉴는 '등록할 메뉴 목록'으로 매번 함께 보내므로 이전 메뉴 수정 요청도 처리된다
const aiChatHistoryStart = ref(0);
const aiChatOpen = ref(false);
const aiChatMessages = ref([]);
const aiChatItems = ref([]);
const aiChatText = ref("");
const aiChatLoading = ref(false);
const aiChatTestMode = ref(false);
const aiChatLogRef = ref(null);
// 화면 표시용 대화: 첫 안내와 답변 대기 문구는 화면에만 보이고 서버로 보내는 기록에는 넣지 않는다
// AI 답변 하나는 확인(plain, 강조 없음)과 이번 질문을 서로 다른 말풍선으로 나눠 보여 준다
// 선택지를 같은 말풍선에 붙이지 않는 특수 말풍선 (표·버튼 등이 있는 말풍선)
const AI_CHAT_SPECIAL_BUBBLE_KEYS = [
  "startMenu",
  "searchRows",
  "salesRows",
  "breakdownRows",
  "groupRows",
  "editPick",
  "editRows",
  "soldPick",
  "keyRows",
  "typoFix",
  "imageAsk",
  "image",
  "imageConfirm",
  "multiLang",
  "codeConfirm",
  "optionsMenu",
  "menuKeyStores",
  "menuKeyScreens",
  "menuKeyDevice",
  "regKeyCells",
  "detailAsk",
  "summary",
];
const aiChatDisplayMessages = computed(() => {
  const list = [
    { role: "assistant", content: "안녕하세요. 원하시는 작업을 입력해 주세요.", startMenu: true },
    ...aiChatMessages.value.filter((m) => !m.hidden).flatMap((m) =>
      m.parts ? m.parts.map((p) => ({ role: m.role, content: p.text, plain: p.plain })) : [m]
    ),
    // (메시지 객체의 image: 미리보기 주소, imageConfirm: 등록/다시 선택 버튼 표시)
    ...(aiChatLoading.value
      ? [{ role: "assistant", content: "답변 작성 중...", typing: true }]
      : []),
  ];
  // 대분류·소분류·옵션그룹·주방출력/할인 기준 단계: 라디오 선택지를 마지막 질문 말풍선 안에 붙여 한 세트로 보여 준다.
  // 마지막 말풍선이 사용자 말이거나 표·버튼이 있는 말풍선이면 따로 선택지 말풍선을 붙인다
  if (
    !aiChatLoading.value &&
    ["main", "sub", "optionGroup", "settingRef", "editMain", "editSub", "newGroupMain"].includes(aiChatStep.value) &&
    (aiChatGroupChoices.value.length > 0 || !!aiChatNewGroupKind.value)
  ) {
    const last = list[list.length - 1];
    if (last.role === "assistant" && !AI_CHAT_SPECIAL_BUBBLE_KEYS.some((k) => last[k])) {
      list[list.length - 1] = { ...last, choicesInline: true };
    } else {
      list.push({ role: "assistant", content: "", choices: true });
    }
  }
  return list;
});

// 팝업 이동: 제목줄 드래그로 left/top 을 바꾼다 (크기 조정은 CSS resize). 처음 열 때 화면 가운데에 둔다
const aiChatPopupRef = ref(null);
const aiChatPos = ref(null);
const aiChatPopupStyle = computed(() =>
  aiChatPos.value
    ? { left: `${aiChatPos.value.x}px`, top: `${aiChatPos.value.y}px` }
    : { visibility: "hidden" }
);
const centerAiChatPopup = async () => {
  await nextTick();
  const el = aiChatPopupRef.value;
  if (!el) return;
  aiChatPos.value = {
    x: Math.max(0, Math.round((window.innerWidth - el.offsetWidth) / 2)),
    y: Math.max(0, Math.round((window.innerHeight - el.offsetHeight) / 2)),
  };
};
const startAiChatDrag = (e) => {
  if (e.button !== 0 || e.target.closest("button") || !aiChatPos.value) return;
  const el = aiChatPopupRef.value;
  const startX = e.clientX - aiChatPos.value.x;
  const startY = e.clientY - aiChatPos.value.y;
  const onMove = (ev) => {
    // 제목줄이 화면 밖으로 나가지 않게 제한
    const maxX = window.innerWidth - 80;
    const maxY = window.innerHeight - 40;
    aiChatPos.value = {
      x: Math.min(Math.max(ev.clientX - startX, 80 - el.offsetWidth), maxX),
      y: Math.min(Math.max(ev.clientY - startY, 0), maxY),
    };
  };
  const onUp = () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
  };
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  e.preventDefault();
};
// 다음에 물을 항목 (서버 STEP): name 메뉴명 / price 판매가 / main 대분류 / sub 소분류 / code 메뉴코드(화면 처리)
// intent: 시작(작업 종류 판단·조회·질문, chatAssist) / editPick·editSub·editConfirm: 메뉴 수정 (화면 처리)
const aiChatStep = ref("intent");
// 등록할 메뉴 표의 판매가: 판매가를 아직 묻는 중(name·price 단계)이면 0 은 '아직 없음', 그 밖의 단계에서 0 은 0원 메뉴다 (2026-12-28 옵션·무료 메뉴)
const aiPriceKnown = (item) => String(item?.lngPrice ?? "0") !== "0" || !["name", "price"].includes(aiChatStep.value);
const AI_CHAT_STEP_TEXT = {
  intent: "원하시는 작업",
  editPick: "수정할 메뉴 선택",
  editMain: "대분류 선택",
  editSub: "소분류 선택",
  editValue: "바꿀 값",
  editConfirm: "수정 확인 (수정 저장 / 취소)",
  soldPick: "목록에서 고르거나 이름을 입력해 주세요",
  soldWait: "판매상태를 확인하는 중입니다",
  name: "메뉴명",
  price: "판매가",
  main: "대분류",
  sub: "소분류",
  confirm: "확인 (네 / 아니오)",
  newGroup: "새 분류 만들기 (네 / 아니오)",
  keyRegAsk: "새 메뉴로 등록 (네 / 아니오)",
  newGroupMain: "새 소분류를 넣을 대분류",
  newGroupName: "새로 만들 분류 이름",
  code: "메뉴코드 확정 ('사용' 또는 숫자 4~9자리)",
  image: "메뉴 이미지 (없으면 '없음')",
  imageConfirm: "이미지 등록 확인 (등록 / 다시 선택)",
  detailAsk: "메뉴 상세 설정 필요 여부 (예 / 아니오)",
  options: "메뉴 상세 설정 (메뉴옵션 / 다국어 / 이미지 / 메뉴키 / 완료)",
  optionGroup: "메뉴옵션(옵션그룹) (없으면 '없음')",
  multiLang: "다국어 확인 (등록 / 취소 / 영어: …)",
  final: "최종 등록 확인 (최종 등록 / 다시 설정)",
  settingRef: "주방출력·할인적용 기준 메뉴 선택",
  menuKeyStore: "메뉴키 매장 선택 (다음 / 취소)",
  menuKeyScreen: "메뉴키 화면 선택 (확인 / 취소)",
  menuKeyCell: "메뉴키 칸 선택 (번호 / 취소)",
};
const AI_CHAT_CONFIRM_WORDS = [
  "네",
  "예",
  "응",
  "좋아",
  "좋아요",
  "확인",
  "그대로",
  "사용",
  "사용할게",
  "사용할게요",
  "확정",
  "그래",
  "맞아",
  "ok",
  "OK",
  "넵",
];
// AI 답변을 확인/질문으로 나눈다. AI가 확인 문장을 reply 앞에 붙여 보내도, 앞쪽의 '…했습니다.' 같은 확인 문장은 confirm 으로 옮기고
// 질문 앞의 '다음으로·이어서' 같은 연결어는 뺀다
const AI_CHAT_ASK_RE = /(주세요|주십시오|할까요|될까요|하시겠습니까|\?)\s*$/;
const splitAiChatReply = (confirm, reply) => {
  const sentences = String(reply)
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s);
  const lead = [];
  while (sentences.length > 1 && !AI_CHAT_ASK_RE.test(sentences[0])) {
    lead.push(sentences.shift());
  }
  const confirmText = [String(confirm).trim(), ...lead].filter((t) => t).join(" ");
  const replyText = sentences
    .join(" ")
    .replace(/^(다음으로|그다음으로|그 다음으로|이어서|그럼|그러면)[\s,.]*/u, "");
  return { confirmText, replyText: replyText || String(reply) };
};

// AI 말풍선에서 빨간색으로 강조할 입력 항목 이름 (긴 이름부터 찾음)
const AI_CHAT_KEYWORDS = [
  "메뉴명(영문)",
  "메뉴 상세 설정",
  "메뉴 이미지 업로드",
  "메뉴 이미지",
  "이미지 업로드",
  "메뉴옵션설정",
  "메뉴키 설정",
  "주방출력",
  "할인적용",
  "메뉴키",
  "다국어 설정",
  "최종 등록",
  "메뉴코드",
  "메뉴명",
  "판매가",
  "대분류",
  "소분류",
  "과세구분",
  "옵션그룹",
  "다국어",
  "완료",
  // 판매상태 값 (2026-12-09): 문장에서 작은따옴표로 적은 상태 값은 빨강으로 보이게
  "'판매중'",
  "'당일품절'",
  "'계속품절'",
  "'미노출'",
];
const AI_CHAT_KEYWORD_RE = new RegExp(
  "(" + AI_CHAT_KEYWORDS.map((k) => k.replace(/[()]/g, (c) => "\\" + c)).join("|") + ")",
  "g"
);
const splitAiChatKeywords = (content) =>
  aiBreakLines(content)
    .split(AI_CHAT_KEYWORD_RE)
    .filter((t) => t !== "")
    .map((t) => ({ text: t, key: AI_CHAT_KEYWORDS.includes(t) }));
// 상세 설정·최종 확인 단계에서 '메뉴 기본 정보 수정' 으로 보고 AI로 보낼 말 (메뉴명·판매가·분류·과세, 금액)
const AI_CHAT_EDIT_RE = /(메뉴명(?!\(영문\))|이름|판매가|가격|단가|금액|대분류|소분류|분류|면세|과세|\d[\d,]*\s*원|[만천]\s*원|\d{3,})/;
// 주방출력·할인 선택, 이미지·메뉴옵션·다국어·메뉴키 단계에서 수정 요청으로 보는 말 (항목 이름이 있어야 함)
const AI_CHAT_EDIT_EXTRA_STEPS = [
  "settingRef",
  "image",
  "imageConfirm",
  "optionGroup",
  "multiLang",
  "menuKeyStore",
  "menuKeyDevice",
  "menuKeyScreen",
  "menuKeyCell",
];
const AI_CHAT_EDIT_STRICT_RE = /(메뉴명(?!\(영문\))|판매가|가격|대분류|소분류|분류|면세|과세)/;
const AI_CHAT_SKIP_WORDS =["없음", "없어", "없어요", "없습니다", "건너뛰기", "패스", "아니오", "아니요", "no", "NO"];

// 메뉴 이미지: PNG·JPG만 받고, 화면에서 1792×1344 로 맞춰(비율 유지, 빈 곳은 흰색) JPG 로 바꾼다. 2MB 이하
// 서버(FileUpload.ashx)가 올린 이미지로 작은 이미지(225×160, MenuImage/Image)와 큰 이미지(1792×1344, MenuImage/t_pos)를
// 둘 다 만들므로, 큰 이미지 크기로 올려야 큰 이미지가 흐려지지 않는다 (작게 올리면 서버가 크게 늘려 뭉개짐)
const AI_IMAGE_WIDTH = 1792;
const AI_IMAGE_HEIGHT = 1344;
const AI_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
const aiChatImageInputRef = ref(null);
// 이미지 미리보기 확대 보기 (미리보기 주소, 없으면 닫힘)
const aiChatZoomImage = ref(null);

// 이미지 안내 말풍선 번호: 가장 최근 말풍선의 버튼만 누를 수 있게 한다
const aiChatImageAskSeqNow = ref(0);
const goAiChatImageStep = () => {
  aiChatMessages.value.push({
    role: "assistant",
    content:
      "메뉴 이미지가 있으면 등록해 주세요. (PNG·JPG, 2MB 이하로 자동 조정됩니다)\n이미지가 없으면 '없음'이라고 입력해 주세요.",
    imageAsk: true,
    imageAskSeq: ++aiChatImageAskSeqNow.value,
    local: true,
  });
  aiChatStep.value = "image";
};

// 이미지 안내 말풍선 안 버튼: 파일 선택 / 이미지 없음
const chooseAiChatImageFile = () => {
  if (aiChatStep.value !== "image" || aiChatLoading.value) return;
  if (aiChatImageInputRef.value) aiChatImageInputRef.value.click();
};
const skipAiChatImage = () => {
  if (aiChatStep.value !== "image" || aiChatLoading.value) return;
  aiChatText.value = "없음";
  sendAiChat();
};

const resizeAiMenuImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = AI_IMAGE_WIDTH;
      canvas.height = AI_IMAGE_HEIGHT;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, AI_IMAGE_WIDTH, AI_IMAGE_HEIGHT);
      const scale = Math.min(AI_IMAGE_WIDTH / img.width, AI_IMAGE_HEIGHT / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      // 큰 사진을 한 번에 줄이면 뭉개지므로 절반씩 고품질로 줄여 목표 크기 가까이 만든 뒤 마지막에 맞춘다
      let src = img;
      let sw = img.width;
      let sh = img.height;
      while (sw / 2 >= w && sh / 2 >= h) {
        const step = document.createElement("canvas");
        step.width = Math.round(sw / 2);
        step.height = Math.round(sh / 2);
        const sctx = step.getContext("2d");
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = "high";
        sctx.drawImage(src, 0, 0, step.width, step.height);
        src = step;
        sw = step.width;
        sh = step.height;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, (AI_IMAGE_WIDTH - w) / 2, (AI_IMAGE_HEIGHT - h) / 2, w, h);
      URL.revokeObjectURL(url);
      const encode = (quality) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("이미지 변환 실패"));
            if (blob.size > AI_IMAGE_MAX_BYTES && quality > 0.3) return encode(quality - 0.1);
            resolve(blob);
          },
          "image/jpeg",
          quality
        );
      };
      encode(0.9);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("이미지를 읽을 수 없습니다."));
    };
    img.src = url;
  });

const onAiChatImageSelected = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (!file || !current || aiChatStep.value !== "image") return;
  if (!/\.(png|jpe?g)$/i.test(file.name) || !/^image\/(png|jpeg)$/.test(file.type)) {
    pushAiChatLocal("assistant", "PNG 또는 JPG 이미지만 등록할 수 있습니다.");
    scrollAiChatLog();
    return;
  }
  try {
    const blob = await resizeAiMenuImage(file);
    if (blob.size > AI_IMAGE_MAX_BYTES) {
      pushAiChatLocal("assistant", "이미지 용량을 2MB 이하로 줄이지 못했습니다. 다른 이미지를 선택해 주세요.");
      return;
    }
    // 바로 등록하지 않고, 조정한 이미지를 보여 준 뒤 등록할지 묻는다
    const imageName = file.name.replace(/\.(png|jpe?g)$/i, ".jpg");
    aiChatPendingImage.value = {
      file: new File([blob], imageName, { type: "image/jpeg" }),
      name: imageName,
    };
    pushAiChatLocal("user", `이미지: ${file.name}`);
    aiChatMessages.value.push({
      role: "assistant",
      content: `${AI_IMAGE_WIDTH}×${AI_IMAGE_HEIGHT} 크기로 조정한 이미지입니다. (${Math.ceil(blob.size / 1024)}KB)`,
      image: URL.createObjectURL(blob),
      local: true,
      plain: true,
    });
    aiChatMessages.value.push({
      role: "assistant",
      content: "이대로 등록하시겠습니까?",
      imageConfirm: true,
      local: true,
    });
    aiChatStep.value = "imageConfirm";
  } catch (error) {
    pushAiChatLocal("assistant", error.message || "이미지를 처리하지 못했습니다.");
  } finally {
    scrollAiChatLog();
  }
};

// 조정한 이미지 등록 확인: 등록하면 메뉴에 붙이고 다음 메뉴로, 다시 선택이면 이미지 단계로 돌아간다
const aiChatPendingImage = ref(null);
const confirmAiChatImage = (accept) => {
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (aiChatStep.value !== "imageConfirm" || !current || !aiChatPendingImage.value) return;
  pushAiChatLocal("user", accept ? "등록" : "다시 선택");
  if (accept) {
    current.imageFile = aiChatPendingImage.value.file;
    current.imageName = aiChatPendingImage.value.name;
    aiChatPendingImage.value = null;
    pushAiChatLocal("assistant", "이미지를 등록했습니다.", true);
    goAiChatOptionsStep();
  } else {
    aiChatPendingImage.value = null;
    pushAiChatLocal(
      "assistant",
      "다른 메뉴 이미지를 선택해 주세요. 이미지가 없으면 '없음'이라고 입력해 주세요."
    );
    aiChatStep.value = "image";
  }
  scrollAiChatLog();
  focusAiChatInput();
};

// 등록 확인 단계에서 입력창에 쓴 답 처리 (항상 화면에서 끝냄)
const handleAiChatImageConfirmInput = (text) => {
  if (AI_CHAT_CONFIRM_WORDS.includes(text) || text === "등록") {
    confirmAiChatImage(true);
  } else if (["아니오", "아니요", "아니", "다시", "다시 선택", "no", "NO"].includes(text)) {
    confirmAiChatImage(false);
  } else {
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", "이미지를 등록하려면 '등록', 다른 이미지를 고르려면 '다시 선택'을 눌러 주세요.");
  }
  return true;
};

// 이미지 단계 입력 처리 (항상 화면에서 끝냄). '없음' 등이면 이미지 없이 추가 설정으로 돌아간다
const handleAiChatImageInput = (text) => {
  pushAiChatLocal("user", text);
  if (AI_CHAT_SKIP_WORDS.includes(text) || text === "완료") {
    pushAiChatLocal("assistant", "이미지 없이 진행합니다.", true);
    goAiChatOptionsStep();
  } else {
    pushAiChatLocal("assistant", "이미지 선택 버튼으로 이미지를 고르거나, 이미지가 없으면 '없음'이라고 입력해 주세요.");
  }
  return true;
};

/**
 * 메뉴 상세 설정(선택): 메뉴코드를 확정하면 '아래 메뉴 상세 설정이 필요하신가요?' 를 묻고,
 * 예 → 메뉴옵션설정(옵션그룹)·다국어 설정·메뉴 이미지 업로드·메뉴키 설정 버튼, 아니오 → 바로 완료(최종 확인).
 * 완료하면 설정된 정보를 말풍선으로 보여 주고 '최종 등록' 버튼으로 메뉴를 바로 저장한다. 모두 화면에서만 처리한다 (AI 호출 없음)
 */
const AI_CHAT_DETAIL_ASK_TEXT =
  "아래 메뉴 상세 설정이 필요하신가요?\n• 메뉴옵션설정\n• 다국어 설정\n• 메뉴 이미지 업로드\n• 메뉴키 설정";
const AI_CHAT_OPTIONS_TEXT = "설정할 항목을 선택해 주세요. 다 되었으면 완료를 눌러 주세요.";
const AI_CHAT_OPTION_CHIPS = ["메뉴옵션설정", "다국어 설정", "메뉴 이미지 업로드", "메뉴키 설정", "완료"];
const AI_CHAT_YES_WORDS = [...AI_CHAT_CONFIRM_WORDS, "예", "필요해", "필요해요", "필요", "있어", "있어요"];
const AI_CHAT_NO_WORDS = [...AI_CHAT_SKIP_WORDS, "아니", "필요없어", "필요 없어", "필요 없어요", "괜찮아", "괜찮아요", "됐어", "완료"];

// 메뉴코드 확정 직후: 상세 설정이 필요한지 예/아니오로 묻는다
// 수정하러 앞 단계로 갔을 때 끝나면 돌아갈 단계 (final 최종 확인 / options 상세 설정 / detailAsk 상세 설정 여부, 없으면 "")
let aiChatReturnTo = "";
const goAiChatReturnStep = () => {
  const target = aiChatReturnTo;
  aiChatReturnTo = "";
  resumeAiChatStep(target);
};

// 수정을 마친 뒤 원래 단계로 다시 들어간다
// (주방출력·할인 선택은 고르던 항목부터 다시 묻고, 이미지·메뉴옵션·다국어·메뉴키 단계는 상세 설정 선택으로)
const resumeAiChatStep = (step) => {
  const current = aiChatItems.value.find((i) => !i.finished);
  if (step === "final") {
    finishAiChatMenu();
  } else if (step === "detailAsk") {
    goAiChatDetailAskStep();
  } else if (step === "settingRef" && current) {
    const index = AI_SETTING_STEPS.findIndex((s) => s.type === aiChatSettingType.value);
    askAiChatSetting(current, index < 0 ? 0 : index);
  } else {
    goAiChatOptionsStep();
  }
};

// 등록 요청에 메뉴키도 만들어 달라는 말이 있었는지 ('4찬추가 3000원 키만들어줘', '메뉴키도 추가해 줘', '포스 버튼까지').
// 있으면 상세 설정 여부를 묻지 않고 메뉴키 설정으로 바로 이어 간다 (2026-12-21, AI 로그 3521: 메뉴만 등록되고 키는 빠짐)
// '키위주스'처럼 메뉴명에 든 '키'는 뒤에 만들기·추가 등의 말이 없으므로 걸리지 않는다
const AI_CHAT_WANT_KEY_RE = /메뉴\s*키|포스\s*(버튼|키)|(^|[\s\d원])키\s*(도|를|까지|로)?\s*(만들|추가|넣|등록|설정|생성|잡아)/;
const aiChatWantKey = ref(false);
// 메뉴키에 넣으려던 없는 메뉴의 이름 (새 메뉴로 등록할지 묻는 중)
let aiKeyRegName = "";
const handleAiKeyRegAnswer = (text) => {
  pushAiChatLocal("user", text);
  const t = String(text || "").replace(/\s+/g, "");
  if (/^(네|예|응|어|좋아|그래|등록|만들어|해줘|해주세요|ㅇㅇ|ok|OK)/.test(t)) {
    const name = aiKeyRegName;
    aiKeyRegName = "";
    aiChatWantKey.value = true;
    pushAiChatLocal("assistant", `'${name}' 메뉴를 새로 등록합니다. 등록을 마치면 메뉴키 설정으로 이어집니다.`, true);
    aiEditPending.value = null;
    aiChatStep.value = "name";
    aiChatHistoryStart.value = aiChatMessages.value.length;
    aiChatHideNextUser = true;
    // 이 입력 처리가 끝나 입력칸이 비워진 뒤에 메뉴명을 등록 대화로 보낸다
    setTimeout(() => {
      aiChatText.value = name;
      sendAiChat();
    }, 0);
    return true;
  }
  if (/^(아니|아뇨|노|취소|그만|안해|싫어|됐어)/.test(t)) {
    aiKeyRegName = "";
    aiChatStep.value = "intent";
    pushAiChatLocal("assistant", "메뉴키 추가를 그만둡니다.", true);
    return true;
  }
  pushAiChatLocal("assistant", `새 메뉴로 등록하려면 '네', 그만두려면 '아니오'라고 말씀해 주세요.`, true);
  return true;
};
const goAiChatDetailAskStep = () => {
  const current = aiChatItems.value.find((i) => !i.finished);
  if (aiChatWantKey.value && current && !current.keyAutoStarted) {
    current.keyAutoStarted = true;
    pushAiChatLocal("assistant", "요청하신 메뉴키 설정을 이어서 진행합니다.", true);
    aiChatStep.value = "options";
    startAiChatMenuKey();
    return;
  }
  aiChatMessages.value.push({
    role: "assistant",
    content: AI_CHAT_DETAIL_ASK_TEXT,
    detailAsk: true,
    local: true,
  });
  aiChatStep.value = "detailAsk";
};

const answerAiChatDetailAsk = (yes) => {
  if (aiChatStep.value !== "detailAsk") return;
  pushAiChatLocal("user", yes ? "예" : "아니오");
  if (yes) {
    goAiChatOptionsStep();
  } else {
    finishAiChatMenu();
  }
  scrollAiChatLog();
  focusAiChatInput();
};

const handleAiChatDetailAskInput = (text) => {
  if (AI_CHAT_NO_WORDS.includes(text) || /^아니|필요\s*없/.test(text)) {
    answerAiChatDetailAsk(false);
  } else if (AI_CHAT_YES_WORDS.includes(text)) {
    answerAiChatDetailAsk(true);
  } else if (/옵션|다국어|영문|번역|이미지|메뉴키/.test(text)) {
    // 바로 항목을 말하면 그 설정으로 간다
    aiChatStep.value = "options";
    handleAiChatOptionsInput(text);
  } else {
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", "상세 설정이 필요하시면 '예', 필요 없으시면 '아니오'라고 말씀해 주세요.");
  }
  return true;
};

// 상세 설정 항목 버튼 안내
const goAiChatOptionsStep = () => {
  // 최종 확인 표의 「수정」으로 들어온 상세 설정(메뉴옵션·다국어·이미지·메뉴키)은 끝나면 최종 확인으로 돌아간다
  if (aiChatReturnTo === "final") {
    aiChatReturnTo = "";
    finishAiChatMenu();
    return;
  }
  // (2026-12-30) 메뉴키를 넣을 수 없는 매장으로 확인된 등록이면 [메뉴키 설정] 버튼을 뺀다 (같은 안내 반복 방지)
  const keyBlocked = !!aiChatItems.value.find((i) => !i.finished)?.menuKeyBlocked;
  aiChatMessages.value.push({
    role: "assistant",
    content: AI_CHAT_OPTIONS_TEXT,
    optionsMenu: true,
    chips: keyBlocked ? AI_CHAT_OPTION_CHIPS.filter((c) => c !== "메뉴키 설정") : AI_CHAT_OPTION_CHIPS,
    local: true,
  });
  aiChatStep.value = "options";
};

// 최종 확인 표 번호: 가장 최근 표의 「수정」 버튼만 누를 수 있게 한다
const aiChatSummarySeq = ref(0);
// 최종 확인 표에서 「수정」을 누를 수 있는 항목 (사용여부·유효기간은 기본값 고정이라 제외)
const AI_SUMMARY_EDIT = {
  메뉴명: "name",
  판매가: "price",
  대분류: "group",
  소분류: "group",
  메뉴코드: "code",
  과세구분: "tax",
  주방출력: "KPG",
  할인적용: "DISCOUNT",
  메뉴옵션: "option",
  메뉴키: "menuKey",
  다국어: "multiLang",
  이미지: "image",
};

// 최종 확인 표의 항목 「수정」: 그 단계로 가서 고친 뒤 최종 확인으로 돌아온다
const editAiChatSummaryRow = async (label) => {
  const key = AI_SUMMARY_EDIT[label];
  const current = aiChatItems.value.find((i) => !i.finished);
  if (!key || !current || aiChatStep.value !== "final" || aiChatLoading.value) return;
  if (key === "group") {
    // AI 대화로 대분류부터 다시 고른다 (소분류 → 메뉴코드 다시 제안 → 최종 확인)
    aiChatText.value = "대분류 변경";
    await sendAiChat();
    return;
  }
  pushAiChatLocal("user", `${label} 수정`);
  if (key === "name" || key === "price" || key === "tax") {
    // 입력창에 항목 이름을 채워 두고, 보내면 AI가 반영한 뒤 최종 확인을 다시 보여 준다
    pushAiChatLocal(
      "assistant",
      key === "tax"
        ? "과세구분을 말씀해 주세요. 예: '면세로', '과세로'"
        : `바꿀 ${label}을(를) 입력해 주세요. 예: '${label} ${key === "name" ? current.strName : "5000"}'`
    );
    aiChatText.value = key === "tax" ? "과세구분 " : `${label} `;
  } else if (key === "code") {
    aiChatReturnTo = "final";
    aiChatStep.value = "code";
    aiChatMessages.value.push({
      role: "assistant",
      content: `현재 메뉴코드 : ${current.lngCode}\n이 메뉴코드를 그대로 사용하시겠습니까?\n변경을 원하시면 숫자로 메뉴코드를 4~9자리로 입력해 주세요.`,
      codeConfirm: true,
      local: true,
    });
  } else if (key === "KPG" || key === "DISCOUNT") {
    aiChatReturnTo = "final";
    aiChatLoading.value = true;
    aiChatSettingRefs.value = await loadAiChatSettingRefs();
    aiChatLoading.value = false;
    askAiChatSetting(
      current,
      AI_SETTING_STEPS.findIndex((s) => s.type === key)
    );
  } else {
    // 메뉴옵션·다국어·이미지·메뉴키: 상세 설정과 같은 흐름으로 고르고, 끝나면 최종 확인으로
    aiChatReturnTo = "final";
    aiChatStep.value = "options";
    aiChatMessages.value.pop(); // 「… 수정」 대신 상세 설정 처리에서 항목 이름을 사용자 말풍선으로 남긴다
    handleAiChatOptionsInput(label);
  }
  scrollAiChatLog();
  focusAiChatInput();
};

// 완료 → 지금 설정된 정보를 말풍선으로 보여 주고 최종 등록 여부를 묻는다
const finishAiChatMenu = () => {
  aiChatReturnTo = "";
  const current = aiChatItems.value.find((i) => !i.finished);
  if (!current) {
    pushAiChatLocal("assistant", "메뉴명을 입력해 주세요.");
    aiChatStep.value = "name";
    return;
  }
  // 화면에 저장하지 않은 다른 변경이 있으면 함께 저장되므로 미리 알린다
  const otherChanges =
    getMenuCodeRowIndicesToSave(updateRow.value, updateDeleteInsertrowIndex.value, confirmData.value).length +
    (updateDeleteInsertrowIndex.value.deleted?.length ?? 0);
  aiChatMessages.value.push({
    role: "assistant",
    content: "아래 정보로 메뉴를 등록합니다. 최종 등록을 누르면 바로 저장됩니다. 고칠 항목은 「수정」을 눌러 주세요.",
    summary: buildAiChatSummary(current),
    summarySeq: ++aiChatSummarySeq.value,
    summaryWarn: otherChanges > 0 ? "화면에 저장하지 않은 다른 변경이 있어 함께 저장됩니다." : "",
    local: true,
  });
  aiChatStep.value = "final";
};

// 최종 확인 말풍선에 보여 줄 설정 정보
const buildAiChatSummary = (item) => [
  { label: "메뉴명", value: item.strName },
  { label: "판매가", value: `${formatAiPrice(item.lngPrice)}원` },
  { label: "대분류", value: item.mainName || "-" },
  { label: "소분류", value: item.subName || "-" },
  { label: "메뉴코드", value: item.lngCode || "-" },
  { label: "과세구분", value: item.taxText },
  { label: "사용여부", value: "사용" },
  { label: "유효기간", value: "9999-12-31 까지" },
  {
    label: "주방출력",
    value:
      String(item.lngKPG) === "99"
        ? "주방 미출력"
        : item.kpgRefName
          ? `출력 (${item.kpgRefName} 메뉴와 동일)`
          : "출력 (기본값)",
  },
  {
    label: "할인적용",
    value: item.discountLater
      ? "나중에 설정"
      : item.discountRefName
        ? `${item.discountRefName} 메뉴와 동일`
        : "기본값",
  },
  { label: "메뉴옵션", value: item.chainName || "-" },
  {
    label: "메뉴키",
    value:
      item.menuKeyTargets && item.menuKeyTargets.length > 0
        ? item.menuKeyTargets.map((t) => aiChatKeyTargetText(t)).join(" / ")
        : "-",
  },
  {
    label: "다국어",
    value: item.multiLang
      ? `영어 ${item.multiLang.en} / 일본어 ${item.multiLang.ja} / 중국어 ${item.multiLang.zh}`
      : item.strNameE
        ? `영문 ${item.strNameE}`
        : "-",
  },
  { label: "이미지", value: item.imageFile ? item.imageName : "-" },
];

// AI 신규·수정 로그(sysAiChangeLog): 저장이 끝난 뒤 기록. 로그 기록이 실패해도 저장 결과에는 영향이 없다
const writeAiMenuLog = async (action, menuCode, beforeJson, remark) => {
  try {
    const res = await writeMenuChangeLog(
      groupCd.value,
      nowStoreCd.value,
      action,
      String(menuCode),
      beforeJson || "",
      remark
    );
    if (res.data.RESULT_CD !== "00") {
      console.warn("[AI 메뉴 관리] 변경 로그 기록 실패", res.data.RESULT_NM);
    }
  } catch (error) {
    console.warn("[AI 메뉴 관리] 변경 로그 기록 실패", error);
  }
};
// 수정 저장 직전 메뉴 현재 값(slsMenu 행 전체 JSON). 못 받으면 빈 문자열 (로그에 수정 전 값만 빠짐)
const fetchAiMenuSnapshot = async (menuCode) => {
  try {
    const res = await getMenuSnapshot(groupCd.value, nowStoreCd.value, String(menuCode));
    return res.data.RESULT_CD === "00" ? res.data.MENU_JSON || "" : "";
  } catch (error) {
    return "";
  }
};

// 최종 등록: 메뉴코드 목록에 적용한 뒤 기존 저장 로직(확인창 없이)으로 바로 저장. 성공하면 새 대화로 시작
const finalRegisterAiChat = async () => {
  const current = aiChatItems.value.find((i) => !i.finished);
  if (aiChatStep.value !== "final" || !current || aiChatLoading.value) return;
  if (aiStoreGuardFails()) return;
  pushAiChatLocal("user", "최종 등록");
  aiChatLoading.value = true;
  let saved = false;
  try {
    if (!current.applied) {
      await applyAiRow(current);
    }
    if (current.applied) {
      saved = (await saveButton({ skipConfirm: true })) === true;
    }
  } finally {
    aiChatLoading.value = false;
  }
  if (saved) {
    current.finished = true;
    aiChatLoading.value = true;
    // 신규 등록 로그: 등록 값은 서버가 slsMenu 에서 다시 읽는다 (다국어·메뉴키는 다른 테이블이라 비고에만 남김)
    await writeAiMenuLog(
      "INSERT",
      current.lngCode,
      "",
      [
        "AI 메뉴 관리 신규",
        current.multiLang ? "다국어 등록" : "",
        current.menuKeyTargets && current.menuKeyTargets.length > 0
          ? `메뉴키 추가(${current.menuKeyTargets.map((t) => t.storeName).join(",")})`
          : "",
      ]
        .filter((t) => t)
        .join(" / ")
    );
    // 메뉴를 저장한 뒤 메뉴키를 추가한다 (메뉴코드가 있어야 하므로 저장 뒤)
    const keyResult = await appendAiChatMenuKeys(current);
    aiChatLoading.value = false;
    // 새 메뉴는 새 대화로 시작한다
    resetAiChat();
    pushAiChatLocal("assistant", `'${current.strName}' 메뉴를 등록했습니다.`, true);
    if (keyResult) {
      pushAiChatLocal("assistant", `메뉴키 추가 결과\n${keyResult}`, true);
    }
    // 이 상태에서 닫기를 누르면 대화창을 모두 초기화한다
    aiChatSavedAndIdle.value = true;
  } else {
    pushAiChatLocal(
      "assistant",
      "메뉴를 등록하지 못했습니다. 화면에 나온 안내를 확인한 뒤 다시 최종 등록을 눌러 주세요.",
      true
    );
  }
  scrollAiChatLog();
  focusAiChatInput();
};

const reopenAiChatOptions = () => {
  if (aiChatStep.value !== "final") return;
  pushAiChatLocal("user", "다시 설정");
  goAiChatOptionsStep();
  scrollAiChatLog();
  focusAiChatInput();
};

// 최종 확인 단계 입력 처리 (항상 화면에서 끝냄)
const handleAiChatFinalInput = (text) => {
  if (AI_CHAT_CONFIRM_WORDS.includes(text) || /등록|저장/.test(text)) {
    finalRegisterAiChat();
  } else if (/다시|수정|설정/.test(text)) {
    reopenAiChatOptions();
  } else {
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", "등록하려면 '최종 등록', 설정을 바꾸려면 '다시 설정'을 눌러 주세요.");
  }
  return true;
};

// 상세 설정 항목 입력 처리 (항상 화면에서 끝냄)
const handleAiChatOptionsInput = (text) => {
  pushAiChatLocal("user", text);
  if (text.includes("완료") || AI_CHAT_SKIP_WORDS.includes(text)) {
    finishAiChatMenu();
  } else if (text.includes("메뉴키")) {
    const blocked = aiChatItems.value.find((i) => !i.finished)?.menuKeyBlocked;
    if (blocked) {
      pushAiChatLocal("assistant", blocked, true);
      goAiChatOptionsStep();
    } else {
      startAiChatMenuKey();
    }
  } else if (text.includes("옵션")) {
    if ((optionGroup.value || []).length === 0) {
      pushAiChatLocal("assistant", "이 매장에는 등록된 메뉴옵션(옵션그룹)이 없습니다.", true);
      goAiChatOptionsStep();
    } else {
      pushAiChatLocal("assistant", "메뉴옵션(옵션그룹)을 선택해 주세요.");
      aiChatStep.value = "optionGroup";
    }
  } else if (text.includes("다국어") || text.includes("영문") || text.includes("번역")) {
    startAiChatMultiLang();
  } else if (text.includes("이미지")) {
    goAiChatImageStep();
  } else {
    pushAiChatLocal("assistant", AI_CHAT_OPTIONS_TEXT);
  }
  return true;
};

/**
 * 메뉴키 설정 (MST05_011INS 참고): 매장 체크박스 → 매장별 배치 화면 라디오 → 최종 등록 때 메뉴 저장 뒤 추가.
 * 포스는 보여 주지 않고, 매장의 포스 전체(MST05_011INS 포스 목록과 같은 getPosList)에 서버가 적용한다.
 * 추가는 화면의 마지막 위치에 한 개씩만 넣고 기존 키는 건드리지 않는다 (usp_VUE_MST01_003INS_AI_APPEND_MENUKEY).
 * 화면 목록은 매장의 첫 포스 기준으로 보여 준다 (포스마다 화면이 다르면 그 포스는 서버에서 건너뛰고 결과로 알림)
 */
const aiChatKeyStores = ref([]); // [{ code, name }]
const aiChatKeyChecked = ref([]); // 체크한 매장코드
const aiChatKeyScreens = ref([]); // [{ code, name, screens: [{ no, name }], selected, message }]

// 매장 목록: PickStore 와 같은 세션 매장 목록 (매장 계정은 자기 매장만).
// 메뉴는 조회한 매장코드(nowStoreCd)로 저장되고, POS 는 vewMenu(매장코드 0 = 그룹 공통 메뉴, 아니면 그 매장 메뉴만)로 메뉴를 찾는다.
// 그래서 특정 매장 메뉴면 그 매장에만, 공통 메뉴(0)일 때만 여러 매장을 고를 수 있게 한다
const getAiChatKeyStoreList = () => {
  const all = (store.state.storeCd || [])
    .map(normalizeStoreOption)
    .filter((s) => s && String(s.lngStoreCode) !== "0")
    .map((s) => ({ code: String(s.lngStoreCode), name: s.strName || String(s.lngStoreCode) }));
  const menuStoreCd = String(nowStoreCd.value ?? "");
  if (menuStoreCd !== "" && menuStoreCd !== "0") {
    const own = all.find((s) => s.code === menuStoreCd);
    return [own || { code: menuStoreCd, name: menuStoreCd }];
  }
  return all;
};

const startAiChatMenuKey = () => {
  const stores = getAiChatKeyStoreList();
  aiChatKeyStores.value = stores;
  if (stores.length === 0) {
    pushAiChatLocal("assistant", "메뉴키를 설정할 매장이 없습니다.", true);
    goAiChatOptionsStep();
    return;
  }
  if (stores.length === 1) {
    // 매장이 하나뿐이면 묻지 않고 그 매장으로
    aiChatKeyChecked.value = [stores[0].code];
    const menuStoreCd = String(nowStoreCd.value ?? "");
    pushAiChatLocal(
      "assistant",
      menuStoreCd !== "" && menuStoreCd !== "0"
        ? `이 메뉴는 '${stores[0].name}' 매장 메뉴라서 이 매장에만 메뉴키를 추가합니다.`
        : `매장이 하나뿐이라 '${stores[0].name}'에 설정합니다.`,
      true
    );
    loadAiChatKeyScreens();
    return;
  }
  aiChatKeyChecked.value = [];
  aiChatMessages.value.push({
    role: "assistant",
    content: "메뉴키를 추가할 매장을 선택해 주세요.",
    menuKeyStores: true,
    local: true,
  });
  aiChatStep.value = "menuKeyStore";
};

const confirmAiChatKeyStores = () => {
  if (aiChatStep.value !== "menuKeyStore") return;
  if (aiChatKeyChecked.value.length === 0) {
    pushAiChatLocal("assistant", "매장을 하나 이상 선택해 주세요.");
    scrollAiChatLog();
    return;
  }
  const names = aiChatKeyStores.value
    .filter((s) => aiChatKeyChecked.value.includes(s.code))
    .map((s) => s.name);
  pushAiChatLocal("user", names.join(", "));
  loadAiChatKeyScreens();
};

// 매장마다 화면 목록을 가져와 라디오로 보여 준다 (화면이 하나면 자동 선택)
// (2026-12-30) 포스 목록 순서가 정해져 있지 않아, 첫 포스만 보면 다른 포스에 화면이 있어도 '없음'이 될 수 있다.
// 기기를 차례로 보고 화면이 있는 첫 기기의 목록을 쓴다
// (2026-12-30) 포스(MST05_011INS)와 키오스크(MST44_052INS) 메뉴키를 따로 본다. 둘 다 있으면 어느 기기에 넣을지 묻는다
const AI_KEY_DEVICE_NAME = { POS: "포스", KIOSK: "키오스크" };
const AI_KEY_DEVICE_CHIPS = ["포스", "키오스크", "포스·키오스크 둘 다"];
// 메뉴키 한 쪽의 칸 수: 포스 30칸(5열), 키오스크 16칸(4열). 최대 33쪽
const AI_KEY_PAGE_CELLS = { POS: 30, KIOSK: 16 };
const AI_KEY_PAGE_COLS = { POS: 5, KIOSK: 4 };
let aiChatKeyAllRows = []; // 매장×기기 종류별 줄 [{ code, name, device, deviceName, screens, selected, message }]
const aiKeyDeviceList = (res) =>
  (res?.data?.pos || [])
    .filter((p) => Number(p.lngCode) > 0 && Number(p.lngCode) < AI_KEY_POS_LIMIT)
    .sort((a, b) => Number(a.lngCode) - Number(b.lngCode));
const aiKeyFirstScreens = async (storeCd, devices) => {
  for (const d of devices) {
    const scrRes = await getScreenList(groupCd.value, storeCd, d.lngAreaCode, d.lngCode);
    const screens = (scrRes.data.ScreenList || [])
      .map((x) => ({ no: String(x.intScreenNo), name: x.strScreenName }))
      .sort((a, b) => Number(a.no) - Number(b.no));
    if (screens.length > 0) return screens;
  }
  return [];
};
const aiKeyRowLabel = (r) => `${r.name}${r.deviceName ? ` ${r.deviceName}` : ""}`;
const loadAiChatKeyScreens = async () => {
  aiChatLoading.value = true;
  const list = [];
  try {
    for (const s of aiChatKeyStores.value.filter((x) => aiChatKeyChecked.value.includes(x.code))) {
      let poses = [];
      let kiosks = [];
      try {
        const [posRes, kioskRes] = await Promise.all([getPosList(groupCd.value, s.code), getKioskList(groupCd.value, s.code)]);
        poses = aiKeyDeviceList(posRes);
        kiosks = aiKeyDeviceList(kioskRes);
      } catch (error) {
        list.push({ code: s.code, name: s.name, device: "", deviceName: "", screens: [], selected: "", message: "포스·키오스크 목록을 가져오지 못했습니다." });
        continue;
      }
      if (poses.length === 0 && kiosks.length === 0) {
        list.push({ code: s.code, name: s.name, device: "", deviceName: "", screens: [], selected: "", message: "메뉴키를 넣을 포스·키오스크가 없습니다." });
        continue;
      }
      for (const [device, devices] of [["POS", poses], ["KIOSK", kiosks]]) {
        if (devices.length === 0) continue;
        const row = { code: s.code, name: s.name, device, deviceName: AI_KEY_DEVICE_NAME[device], screens: [], selected: "", message: "" };
        try {
          row.screens = await aiKeyFirstScreens(s.code, devices);
          if (row.screens.length === 0) {
            row.message = `등록된 ${row.deviceName} 메뉴키 화면이 없습니다. ${device === "KIOSK" ? "메뉴키설정(kiosk)" : "메뉴키 설정"} 화면에서 화면을 먼저 만들어 주세요.`;
          } else if (row.screens.length === 1) {
            row.selected = row.screens[0].no;
          }
        } catch (error) {
          row.message = "화면 목록을 가져오지 못했습니다.";
        }
        list.push(row);
      }
    }
  } finally {
    aiChatLoading.value = false;
  }
  aiChatKeyAllRows = list;
  const usable = list.filter((r) => r.screens.length > 0);
  if (usable.length === 0) {
    const reasons = list.map((r) => (list.length === 1 ? r.message : `- ${aiKeyRowLabel(r)}: ${r.message}`)).join("\n");
    const msg = `${list.length === 1 ? "" : "선택한 매장 모두 메뉴키를 추가할 수 없습니다.\n"}${reasons}\n메뉴키 없이 진행합니다. [완료]를 눌러 메뉴를 먼저 저장해 주세요.`;
    const current = aiChatItems.value.find((i) => !i.finished);
    if (current) current.menuKeyBlocked = msg;
    aiChatKeyScreens.value = list;
    pushAiChatLocal("assistant", msg, true);
    goAiChatOptionsStep();
  } else if (usable.some((r) => r.device === "POS") && usable.some((r) => r.device === "KIOSK")) {
    // 포스·키오스크 둘 다 넣을 수 있으면 어느 기기에 넣을지 묻는다
    aiChatMessages.value.push({
      role: "assistant",
      content: "포스와 키오스크가 모두 있습니다. 어느 기기에 메뉴키를 넣을까요?",
      menuKeyDevice: true,
      local: true,
    });
    aiChatStep.value = "menuKeyDevice";
  } else {
    const only = usable[0].device;
    if (only === "KIOSK") {
      pushAiChatLocal("assistant", "포스 메뉴키 화면이 없어 키오스크 메뉴키로 설정합니다.", true);
    }
    showAiChatKeyScreenPick([only]);
  }
  scrollAiChatLog();
  focusAiChatInput();
};

// 고른 기기 종류의 줄만 화면 선택으로 보여 준다
const showAiChatKeyScreenPick = (devices) => {
  aiChatKeyScreens.value = aiChatKeyAllRows.filter((r) => devices.includes(r.device));
  aiChatMessages.value.push({
    role: "assistant",
    content: "매장별로 메뉴키를 배치할 화면을 선택해 주세요. 확인을 누르면 그 화면의 버튼 배치에서 넣을 칸을 고릅니다.",
    menuKeyScreens: true,
    local: true,
  });
  aiChatStep.value = "menuKeyScreen";
};

// 기기 선택 (버튼 또는 입력)
const chooseAiChatKeyDevice = (chip) => {
  if (aiChatStep.value !== "menuKeyDevice" || aiChatLoading.value) return;
  const devices = /둘|모두|전부|다\s*넣|같이|함께/.test(chip)
    ? ["POS", "KIOSK"]
    : /키오스크|kiosk/i.test(chip)
      ? ["KIOSK"]
      : /포스|pos/i.test(chip)
        ? ["POS"]
        : null;
  pushAiChatLocal("user", chip);
  if (!devices) {
    pushAiChatLocal("assistant", "'포스', '키오스크', '포스·키오스크 둘 다' 중에서 골라 주세요.");
  } else {
    showAiChatKeyScreenPick(devices);
  }
  scrollAiChatLog();
  focusAiChatInput();
};

const confirmAiChatKeyScreens = () => {
  const current = aiChatItems.value.find((i) => !i.finished);
  if (aiChatStep.value !== "menuKeyScreen" || !current) return;
  const usable = aiChatKeyScreens.value.filter((r) => r.screens.length > 0);
  const missing = usable.filter((r) => !r.selected);
  if (missing.length > 0) {
    pushAiChatLocal("assistant", `${missing.map((r) => aiKeyRowLabel(r)).join(", ")}의 화면을 선택해 주세요.`);
    scrollAiChatLog();
    return;
  }
  // (2026-12-09) 화면을 고른 뒤 매장마다 배치도에서 넣을 칸을 고른다 (전에는 화면의 마지막 위치에만 추가)
  aiChatKeyCellQueue = usable.map((r) => {
    const screen = r.screens.find((x) => x.no === r.selected);
    return { storeCd: r.code, storeName: r.name, device: r.device || "POS", deviceName: r.deviceName || "", screenNo: r.selected, screenName: screen ? screen.name : "", cellSeq: 0 };
  });
  aiChatKeyCellDone = [];
  pushAiChatLocal("user", aiChatKeyCellQueue.map((t) => `${t.storeName}${t.deviceName ? ` ${t.deviceName}` : ""}: ${t.screenName}`).join(" / "));
  askAiChatKeyCell();
};

// 등록 중 메뉴키: 매장마다 고른 화면의 배치도를 보여 주고 칸을 고르게 한다
let aiChatKeyCellQueue = []; // 아직 칸을 고르지 않은 매장 [{ storeCd, storeName, screenNo, screenName, cellSeq }]
let aiChatKeyCellDone = []; // 칸까지 정한 매장
const aiChatKeyCellSeq = ref(0);
const aiChatKeyTargetText = (t) =>
  `${t.storeName}${t.deviceName ? ` ${t.deviceName}` : ""}: 「${t.screenName}」${t.cellSeq ? ` ${t.cellSeq}번 칸` : " 마지막 위치"}`;
const askAiChatKeyCell = async () => {
  const current = aiChatItems.value.find((i) => !i.finished);
  const t = aiChatKeyCellQueue[0];
  if (!t) {
    if (current) current.menuKeyTargets = aiChatKeyCellDone;
    pushAiChatLocal(
      "assistant",
      "메뉴키는 최종 등록 때 메뉴를 저장한 뒤 함께 추가됩니다.\n" + aiChatKeyCellDone.map((d) => `- ${aiChatKeyTargetText(d)}`).join("\n"),
      true
    );
    aiChatKeyCellDone = [];
    goAiChatOptionsStep();
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  aiChatLoading.value = true;
  let pagesOut = null;
  let rec = 0;
  try {
    const res = await aiKeyGetScreen2(groupCd.value, String(t.storeCd), String(t.screenNo), t.device || "POS");
    if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "조회 실패");
    // 포스번호 90 이상(테이블포스·QR ORDER)은 뺀다. 한 포스라도 버튼이 있으면 쓰는 칸
    const used = new Map();
    (res.data.List || [])
      .filter((k) => Number(k.POS_NO) < AI_KEY_POS_LIMIT)
      .forEach((k) => {
        const seq = Number(k.KEY_SEQ);
        if (!used.has(seq)) used.set(seq, String(k.KEY_NM || k.MENU_CD || ""));
      });
    const maxUsed = Math.max(0, ...used.keys());
    const per = AI_KEY_PAGE_CELLS[t.device] || 30;
    let pages = Math.max(1, Math.ceil(maxUsed / per));
    const hasFree = (to) => Array.from({ length: to }, (_, n) => n + 1).some((q) => !used.has(q));
    if (!hasFree(pages * per)) pages += 1;
    pages = Math.min(pages, 33);
    for (let q = 1; q <= pages * per; q += 1) {
      if (!used.has(q)) {
        rec = q;
        break;
      }
    }
    pagesOut = [];
    for (let p = 1; p <= pages; p += 1) {
      const row = [];
      for (let q = (p - 1) * per + 1; q <= p * per; q += 1) row.push({ seq: q, free: !used.has(q), rec: q === rec, name: used.get(q) || "" });
      pagesOut.push({ page: p, cells: row });
    }
  } catch (error) {
    pagesOut = null;
  } finally {
    aiChatLoading.value = false;
  }
  if (!pagesOut || !rec) {
    // 배치를 읽지 못했거나 빈칸이 없으면 전과 같이 화면의 마지막 위치에 추가한다
    aiChatKeyCellDone.push({ ...aiChatKeyCellQueue.shift(), cellSeq: 0 });
    pushAiChatLocal("assistant", `${t.storeName} 「${t.screenName}」 화면의 버튼 배치를 확인하지 못해 화면의 마지막 위치에 추가합니다.`, true);
    askAiChatKeyCell();
    return;
  }
  aiChatKeyCellSeq.value += 1;
  aiChatMessages.value.push({
    role: "assistant",
    content: `${t.storeName}${t.deviceName ? ` ${t.deviceName}` : ""} 「${t.screenName}」 화면의 버튼 배치입니다. 넣을 자리의 번호를 골라 주세요. 번호가 있는 칸만 고를 수 있습니다. (주황 = 추천 ${rec}번: 비어 있는 가장 위쪽 칸)`,
    regKeyCells: pagesOut,
    regKeyCols: AI_KEY_PAGE_COLS[t.device] || 5,
    regKeySel: 0,
    regKeySeq: aiChatKeyCellSeq.value,
    local: true,
  });
  aiChatStep.value = "menuKeyCell";
  scrollAiChatLog();
  focusAiChatInput();
};
// 배치도에서 번호를 누름: 선택만 한다
const selectAiChatKeyCell = (msg, seq) => {
  if (aiChatStep.value !== "menuKeyCell" || aiChatLoading.value || !msg || msg.regKeySeq !== aiChatKeyCellSeq.value) return;
  const target = aiChatMessages.value.find((x) => x.regKeyCells && x.regKeySeq === msg.regKeySeq) || msg;
  target.regKeySel = seq;
};
const aiChatKeyCellFree = (seq) => {
  const msg = aiChatMessages.value.find((x) => x.regKeyCells && x.regKeySeq === aiChatKeyCellSeq.value);
  return !!msg && msg.regKeyCells.some((pg) => pg.cells.some((c) => c.seq === seq && c.free));
};
// [N번 칸에 넣기] 또는 번호 입력: 그 매장의 칸을 정하고 다음 매장으로
const confirmAiChatKeyCell = (seq) => {
  if (aiChatStep.value !== "menuKeyCell" || aiChatLoading.value || !aiChatKeyCellQueue[0] || !aiChatKeyCellFree(Number(seq))) return;
  const t = { ...aiChatKeyCellQueue.shift(), cellSeq: Number(seq) };
  aiChatKeyCellDone.push(t);
  pushAiChatLocal("user", `${t.storeName}: ${t.cellSeq}번 칸`);
  askAiChatKeyCell();
};
// [화면 다시 선택]: 화면 고르기로 돌아간다
const backAiChatKeyCell = () => {
  if (aiChatStep.value !== "menuKeyCell" || aiChatLoading.value) return;
  aiChatKeyCellQueue = [];
  aiChatKeyCellDone = [];
  pushAiChatLocal("user", "화면 다시 선택");
  aiChatMessages.value.push({
    role: "assistant",
    content: "매장별로 메뉴키를 배치할 화면을 선택해 주세요.",
    menuKeyScreens: true,
    local: true,
  });
  aiChatStep.value = "menuKeyScreen";
  scrollAiChatLog();
  focusAiChatInput();
};

const cancelAiChatMenuKey = () => {
  if (!["menuKeyStore", "menuKeyDevice", "menuKeyScreen", "menuKeyCell"].includes(aiChatStep.value)) return;
  aiChatKeyCellQueue = [];
  aiChatKeyCellDone = [];
  pushAiChatLocal("user", "취소");
  pushAiChatLocal("assistant", "메뉴키 설정을 취소했습니다.", true);
  goAiChatOptionsStep();
  scrollAiChatLog();
  focusAiChatInput();
};

// 메뉴키 단계 입력 (항상 화면에서 끝냄)
const handleAiChatMenuKeyInput = (text) => {
  if (/취소|그만|안\s*할/.test(text)) {
    cancelAiChatMenuKey();
  } else if (aiChatStep.value === "menuKeyDevice") {
    chooseAiChatKeyDevice(text);
  } else if (aiChatStep.value === "menuKeyCell") {
    const num = Number((String(text).match(/\d+/) || [])[0] || 0);
    if (/화면/.test(text) && /다시|변경|바꿔/.test(text)) backAiChatKeyCell();
    else if (num > 0 && aiChatKeyCellFree(num)) confirmAiChatKeyCell(num);
    else {
      pushAiChatLocal("user", text);
      pushAiChatLocal("assistant", num > 0 ? `${num}번 칸은 고를 수 없습니다. 번호가 보이는 칸을 골라 주세요.` : "배치도에서 번호를 누른 뒤 [N번 칸에 넣기]를 눌러 주세요. 번호를 입력해도 됩니다.");
    }
  } else if (/다음|확인|선택\s*완료|완료/.test(text)) {
    if (aiChatStep.value === "menuKeyStore") confirmAiChatKeyStores();
    else confirmAiChatKeyScreens();
  } else {
    pushAiChatLocal("user", text);
    pushAiChatLocal(
      "assistant",
      aiChatStep.value === "menuKeyStore"
        ? "말풍선에서 매장을 체크한 뒤 '다음'을 눌러 주세요."
        : "말풍선에서 매장별 화면을 선택한 뒤 '확인'을 눌러 주세요."
    );
  }
  return true;
};

// 최종 등록(메뉴 저장) 뒤 메뉴키 추가 → 결과 문장 (매장별 포스 결과 요약)
const AI_KEY_RESULT_TEXT = {
  OK: "추가",
  EXISTS: "이미 있음",
  NOSCREEN: "화면 없음",
  FULL: "화면이 가득 참",
  NOPOS: "기기 없음",
  ERROR: "오류",
};
const appendAiChatMenuKeys = async (item) => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  if (!item.menuKeyTargets || item.menuKeyTargets.length === 0) return "";
  // 칸을 정한 매장: 그 화면이 있는 포스 전체에 같은 칸으로 넣는다 (한 곳이라도 막혀 있으면 그 매장은 넣지 않는다)
  const cellLines = [];
  for (const t of item.menuKeyTargets.filter((x) => Number(x.cellSeq) > 0)) {
    try {
      const res = await aiKeyPut2(groupCd.value, String(t.storeCd), String(t.screenNo), [
        { MENU_CD: String(item.lngCode), KEY_NAME: item.strName, KEY_SEQ: String(t.cellSeq) },
      ], t.device || "POS");
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "저장 실패");
      cellLines.push(`${aiChatKeyTargetText(t)}: ${String(res.data.SAVED) === "Y" ? "추가" : "넣지 못했습니다 (그 칸에 다른 버튼이 있습니다. 메뉴키 설정 화면에서 확인해 주세요)"}`);
    } catch (error) {
      cellLines.push(`${aiChatKeyTargetText(t)}: 넣지 못했습니다 (${error?.message || "오류"})`);
    }
  }
  const autoTargets = item.menuKeyTargets.filter((x) => !(Number(x.cellSeq) > 0));
  if (autoTargets.length === 0) return cellLines.join("\n");
  // 마지막 위치 추가: 기기 종류(포스/키오스크)별로 나눠 부른다 (응답에 기기 종류가 없어 매장·종류별로 결과를 묶기 위해)
  const autoLines = [];
  for (const device of ["POS", "KIOSK"]) {
    const group = autoTargets.filter((t) => (t.device || "POS") === device);
    if (group.length === 0) continue;
    try {
      const res = await appendMenuKeys(
        groupCd.value,
        item.lngCode,
        item.strName,
        group.map((t) => ({ STORE_CD: t.storeCd, SCREEN_NO: t.screenNo, DEVICE: device }))
      );
      if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
      const rows = res.data.List || [];
      group.forEach((t) => {
        const mine = rows.filter((r) => String(r.STORE_CD) === String(t.storeCd));
        const counts = {};
        mine.forEach((r) => {
          const k = AI_KEY_RESULT_TEXT[r.RESULT] || r.RESULT;
          counts[k] = (counts[k] || 0) + 1;
        });
        const detail = Object.entries(counts)
          .map(([k, v]) => `${k} ${v}대`)
          .join(", ");
        autoLines.push(`${t.storeName}${t.deviceName ? ` ${t.deviceName}` : ""}(${t.screenName}): ${detail || "결과 없음"}`);
      });
    } catch (error) {
      autoLines.push(`${AI_KEY_DEVICE_NAME[device]} 메뉴키를 추가하지 못했습니다. 메뉴키 설정 화면에서 확인해 주세요.`);
    }
  }
  return cellLines.concat(autoLines).join("\n");
};

const chooseAiChatOption = (chip) => {
  if (aiChatStep.value !== "options" || aiChatLoading.value) return;
  handleAiChatOptionsInput(chip);
  scrollAiChatLog();
  focusAiChatInput();
};

// 옵션그룹 선택 (라디오 또는 코드·이름 입력). '없음'이면 옵션그룹을 비운다
const setAiChatOptionGroup = (code, name) => {
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (!current) return;
  current.lngChain = code;
  current.chainName = name;
  pushAiChatLocal(
    "assistant",
    code ? `옵션그룹을 ${name}(으)로 설정했습니다.` : "옵션그룹을 설정하지 않습니다.",
    true
  );
  goAiChatOptionsStep();
};

const handleAiChatOptionGroupInput = (text) => {
  pushAiChatLocal("user", text);
  if (AI_CHAT_SKIP_WORDS.includes(text)) {
    setAiChatOptionGroup("", "");
    return true;
  }
  const key = text.replace(/^옵션그룹\s*:\s*/, "").replace(/^\[(\d+)\].*$/, "$1").trim();
  const found = (optionGroup.value || []).find(
    (i) => String(i.lngCode) === key || String(i.strName).trim() === key
  );
  if (found) {
    setAiChatOptionGroup(String(found.lngCode), found.strName);
  } else {
    pushAiChatLocal("assistant", "목록에 없는 옵션그룹입니다. 아래에서 선택해 주세요.");
  }
  return true;
};

/**
 * 다국어 설정 (MST44_066INS 다국어관리와 같은 저장 방식: mstMultilingual, 구분 1=메뉴명)
 * 한국어는 입력한 메뉴명, 영어·일본어·중국어는 AI가 제안 → 확인(수정 가능) 후 등록.
 * 메뉴코드가 있어야 하므로 실제 저장은 메뉴 저장이 끝난 뒤 saveMultiLang 으로 한다 (saveAiMultiLangForSavedMenus)
 */
const AI_LANG_ROWS = [
  { key: "ko", id: "0", label: "한국어" },
  { key: "en", id: "1", label: "영어" },
  { key: "ja", id: "4", label: "일본어" },
  { key: "zh", id: "2", label: "중국어" },
];
const aiChatPendingLang = ref(null);
let aiChatLangSeq = 0;

const pushAiChatLangProposal = () => {
  aiChatLangSeq++;
  aiChatPendingLang.value = { ...aiChatPendingLang.value, seq: aiChatLangSeq };
  aiChatMessages.value.push({
    role: "assistant",
    content: "다국어 메뉴명을 제안합니다. 이대로 등록하시겠습니까?\n수정하려면 '영어: Americano' 처럼 입력해 주세요.",
    multiLang: { ...aiChatPendingLang.value },
    langSeq: aiChatLangSeq,
    local: true,
  });
  aiChatStep.value = "multiLang";
};

const startAiChatMultiLang = async () => {
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (!current) return;
  aiChatLoading.value = true;
  try {
    const res = await translateMenuName(groupCd.value, nowStoreCd.value, current.strName);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const row = (res.data.List || [])[0] || {};
    aiChatPendingLang.value = { ko: current.strName, en: row.EN || "", ja: row.JA || "", zh: row.ZH || "" };
    pushAiChatLangProposal();
  } catch (error) {
    pushAiChatLocal("assistant", "다국어 제안을 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.", true);
    goAiChatOptionsStep();
  } finally {
    aiChatLoading.value = false;
    scrollAiChatLog();
    focusAiChatInput();
  }
};

const confirmAiChatMultiLang = (accept) => {
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (aiChatStep.value !== "multiLang" || !current || !aiChatPendingLang.value) return;
  pushAiChatLocal("user", accept ? "등록" : "취소");
  if (accept) {
    const { ko, en, ja, zh } = aiChatPendingLang.value;
    current.multiLang = { ko, en, ja, zh };
    // 메뉴 화면의 메뉴명(영문) 칸도 영어로 채운다
    current.strNameE = en;
    pushAiChatLocal("assistant", "다국어를 등록했습니다. 메뉴를 저장할 때 함께 저장됩니다.", true);
  } else {
    pushAiChatLocal("assistant", "다국어 설정을 취소했습니다.", true);
  }
  aiChatPendingLang.value = null;
  goAiChatOptionsStep();
  scrollAiChatLog();
  focusAiChatInput();
};

// 다국어 확인 단계 입력: 등록 / 취소 / 다시 제안 / '영어: …' 수정 (항상 화면에서 끝냄, 다시 제안만 AI 호출)
const handleAiChatMultiLangInput = (text) => {
  if (AI_CHAT_CONFIRM_WORDS.includes(text) || text === "등록") {
    confirmAiChatMultiLang(true);
    return true;
  }
  if (["취소", "아니오", "아니요", "아니", "no", "NO"].includes(text)) {
    confirmAiChatMultiLang(false);
    return true;
  }
  pushAiChatLocal("user", text);
  if (text.includes("다시")) {
    startAiChatMultiLang();
    return true;
  }
  const m = text.match(/^\s*(영어|영문|일본어|일어|중국어|중문)\s*[:：]\s*(.+)$/);
  if (m) {
    const key = { 영어: "en", 영문: "en", 일본어: "ja", 일어: "ja", 중국어: "zh", 중문: "zh" }[m[1]];
    aiChatPendingLang.value = { ...aiChatPendingLang.value, [key]: m[2].trim() };
    pushAiChatLocal("assistant", `${m[1]}를 '${m[2].trim()}'로 수정했습니다.`, true);
    pushAiChatLangProposal();
    return true;
  }
  pushAiChatLocal(
    "assistant",
    "등록하려면 '등록', 수정하려면 '영어: Americano' 처럼 입력해 주세요. '다시'라고 하면 새로 제안합니다."
  );
  return true;
};

// 메뉴 저장이 끝난 뒤, AI로 등록한 메뉴의 다국어를 MST44_066INS 와 같은 saveMultiLang 으로 저장한다
const aiMultiLangByCode = ref({});
const saveAiMultiLangForSavedMenus = async (savedRows) => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const codes = (savedRows || [])
    .map((r) => String(r.lngCode ?? ""))
    .filter((c) => c && aiMultiLangByCode.value[c]);
  if (codes.length === 0) return;
  const rows = [];
  codes.forEach((code) => {
    const lang = aiMultiLangByCode.value[code];
    AI_LANG_ROWS.forEach((l) => {
      if (lang[l.key]) rows.push({ code, langId: l.id, name: lang[l.key] });
    });
  });
  const join = (fn) => rows.map(fn).join("​");
  try {
    const res = await saveMultiLang(
      join(() => groupCd.value),
      join(() => nowStoreCd.value),
      join(() => "1"),
      join((r) => r.code),
      join((r) => r.langId),
      join((r) => r.name),
      "",
      "",
      "",
      "",
      ""
    );
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    codes.forEach((c) => delete aiMultiLangByCode.value[c]);
  } catch (error) {
    Swal.fire({
      title: "다국어 저장 실패",
      text: "메뉴는 저장되었지만 다국어는 저장하지 못했습니다. 다국어관리 화면에서 확인해 주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
  }
};

// 대분류·소분류 라디오 선택지: 소분류는 작성 중인 메뉴(맨 뒤)의 대분류에 속한 것만
const aiChatGroupChoices = computed(() => {
  if (aiChatStep.value === "main") {
    return (MenuGroup.value || []).map((i) => ({ code: String(i.GroupCd), name: i.majorGroupNm }));
  }
  if (aiChatStep.value === "sub") {
    const current = aiChatItems.value[aiChatItems.value.length - 1];
    const main = current ? current.lngMainGroup : "";
    return (SubMenuGroup.value || [])
      .filter((i) => main !== "" && String(i.sublngMajor) === main)
      .map((i) => ({ code: String(i.GroupCd), name: i.subGroupNm }));
  }
  if (aiChatStep.value === "editMain" || aiChatStep.value === "newGroupMain") {
    return (MenuGroup.value || []).map((i) => ({ code: String(i.GroupCd), name: i.majorGroupNm }));
  }
  if (aiChatStep.value === "editSub") {
    // 대분류를 바꾸면 새 대분류의 소분류, 소분류만 바꾸면 지금 대분류의 소분류 (subMain, 2026-11-27)
    const main = aiEditPending.value?.changes?.lngMainGroup || aiEditPending.value?.subMain || "";
    return (SubMenuGroup.value || [])
      .filter((i) => main !== "" && String(i.sublngMajor) === main)
      .map((i) => ({ code: String(i.GroupCd), name: i.subGroupNm }));
  }
  if (aiChatStep.value === "optionGroup") {
    return [
      ...(optionGroup.value || []).map((i) => ({ code: String(i.lngCode), name: i.strName })),
      { code: "", name: "선택 안 함" },
    ];
  }
  if (aiChatStep.value === "settingRef") {
    return (aiChatSettingRefs.value[aiChatSettingType.value] || []).map((r) => ({
      code: r.lngCode,
      name: r.strName,
      label: describeSettingRefMenu(r),
    }));
  }
  return [];
});

// 새로 만든 분류를 화면 분류 목록에 넣는다 (조회 콤보에도 바로 보인다)
const addAiGroupToList = (kind, code, name, mainCd) => {
  if (kind === "MAIN") {
    if (!(MenuGroup.value || []).some((i) => String(i.GroupCd) === code)) {
      MenuGroup.value = [...(MenuGroup.value || []), { GroupCd: code, majorGroupNm: name }];
    }
  } else if (!(SubMenuGroup.value || []).some((i) => String(i.GroupCd) === code)) {
    SubMenuGroup.value = [...(SubMenuGroup.value || []), { GroupCd: code, subGroupNm: name, sublngMajor: mainCd }];
  }
};

// AI 대화에서 목록에 없는 대분류·소분류를 새로 만드는 흐름 (2026-12-18)
//  - 등록 대화(register): 분류를 물을 때 목록에 없는 이름을 말하면(#3404 '소분류 룰렛 쿠폰으로 새로 생성') 만든 뒤 그 분류를 고른 것처럼 이어서 보낸다
//  - 도우미(assist): '이벤트 대그룹 신규 생성'처럼 바로 요청하면(#3464) 만들고 끝낸다
//  소분류인데 들어갈 대분류를 모르면 대분류 목록에서 먼저 고르게 한다(newGroupMain 단계). 같은 이름(띄어쓰기 무시)이 이미 있으면 묻지 않는다
//  확인은 대화 안에서 묻는다(newGroup 단계, 네 / 아니오). 도우미 창 안에서는 확인 시트가 뜨지 않는다
//  등록 대화는 서버로 보내는 대화가 user/assistant 가 번갈아야 하므로 묻는 말을 local 이 아닌 답으로 남긴다
const aiNewGroupPending = ref(null);
const aiNewGroupKey = (v) => String(v ?? "").replace(/\s/g, "").toLowerCase();
const aiNewGroupPush = (p, content) => {
  if (p.mode === "register") aiChatMessages.value.push({ role: "assistant", content });
  else pushAiChatLocal("assistant", content);
};
// 새 분류 요청 받기. 돌려주는 값은 도우미 대화 기록용 요약
const handleAiNewGroup = (kind, name, current, mode = "register", mainCdIn = "") => {
  const isSub = kind === "SUB";
  const p = {
    kind,
    name,
    mode,
    label: isSub ? "소분류" : "대분류",
    mainCd: isSub ? String(mainCdIn || current?.lngMainGroup || "") : "",
  };
  const hasMain = (MenuGroup.value || []).some((i) => String(i.GroupCd) === p.mainCd);
  if (isSub && !hasMain) {
    if (mode === "register") {
      aiNewGroupPush(p, "대분류를 먼저 선택해 주세요.");
      aiChatStep.value = "main";
      return "";
    }
    aiNewGroupPending.value = p;
    aiNewGroupPush(p, `'${name}' 소분류를 넣을 대분류를 선택해 주세요.`);
    aiChatStep.value = "newGroupMain";
    return `[새 분류 준비] 소분류 '${name}': 넣을 대분류 선택 대기`;
  }
  return askAiNewGroup(p);
};
// 같은 이름이 있으면 그 분류로, 없으면 새로 만들지 묻는다
const askAiNewGroup = (p) => {
  const isSub = p.kind === "SUB";
  const same = isSub
    ? (SubMenuGroup.value || []).find((i) => String(i.sublngMajor) === p.mainCd && aiNewGroupKey(i.subGroupNm) === aiNewGroupKey(p.name))
    : (MenuGroup.value || []).find((i) => aiNewGroupKey(i.majorGroupNm) === aiNewGroupKey(p.name));
  if (same) {
    const sameName = isSub ? same.subGroupNm : same.majorGroupNm;
    aiNewGroupPending.value = null;
    // 소분류를 넣을 대분류로 말한 이름이 이미 있으면 그 대분류에 소분류를 만든다
    if (p.next) {
      pushAiChatLocal("assistant", `'${sameName}' 대분류가 이미 있어 그 대분류에 소분류를 만듭니다.`, true);
      return askAiNewGroup({ ...p.next, mainCd: String(same.GroupCd) });
    }
    if (p.mode === "register") {
      aiNewGroupPush(p, `'${sameName}' ${p.label}가 이미 있어 그 ${p.label}를 선택합니다.`);
      aiChatStep.value = isSub ? "sub" : "main";
      nextTick(() => chooseAiChatGroup({ code: String(same.GroupCd), name: sameName }));
      return "";
    }
    const msg = `'${sameName}' ${p.label}가 이미 있습니다. (코드 ${same.GroupCd})`;
    pushAiChatLocal("assistant", msg, true);
    aiChatStep.value = "intent";
    return msg;
  }
  const mainItem = (MenuGroup.value || []).find((i) => String(i.GroupCd) === p.mainCd);
  const where = isSub && mainItem ? `대분류 '${mainItem.majorGroupNm}'에 ` : "";
  aiNewGroupPush(p, `${where}'${p.name}' ${p.label}를 새로 만들까요? 만들면 대그룹코드등록 화면에도 바로 추가됩니다. (네 / 아니오)`);
  aiNewGroupPending.value = p;
  aiChatStep.value = "newGroup";
  return `[새 분류 확인] ${where}${p.label} '${p.name}' 만들기 확인 대기`;
};
// newGroupMain 단계: 소분류를 넣을 대분류 고르기 (라디오·번호·이름)
const pickAiNewGroupMain = (g) => {
  const p = aiNewGroupPending.value;
  if (!p) return;
  pushAiChatLocal("user", `대분류: [${g.code}] ${g.name}`);
  p.mainCd = String(g.code);
  const summary = askAiNewGroup(p);
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: `대분류 [${g.code}] ${g.name} 선택` },
    { role: "assistant", content: summary },
  ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
};
const handleAiNewGroupMainInput = (text) => {
  const p = aiNewGroupPending.value;
  if (!p) return false;
  if (/^(취소|그만|아니)/.test(text)) {
    pushAiChatLocal("user", text);
    aiNewGroupPending.value = null;
    aiChatStep.value = "intent";
    pushAiChatLocal("assistant", "소분류를 새로 만들지 않았습니다.", true);
    return true;
  }
  const mains = (MenuGroup.value || []).map((i) => ({ code: String(i.GroupCd), name: i.majorGroupNm }));
  const num = text.match(/^(\d+)\s*번?$/);
  const g =
    (num && mains[Number(num[1]) - 1]) ||
    mains.find((m) => aiNewGroupKey(m.name) === aiNewGroupKey(text) || `[${m.code}]` === text.replace(/\s/g, "")) ||
    null;
  if (g) {
    pickAiNewGroupMain(g);
    return true;
  }
  // 목록에 없는 이름이면 그 대분류부터 새로 만들고, 만든 대분류에 소분류를 이어서 만든다 (예: '시즌 대그룹 신규 생성')
  const mainName = text
    .replace(/(대분류|대그룹|메인\s*그룹|메인\s*분류)/g, " ")
    .replace(/(으로|로)?\s*(신규|새로|새)?\s*(생성|추가|등록|만들어|만들기|만들)\s*(해\s*줘|해\s*주세요|줘|주세요|해)?\s*$/, "")
    .replace(/(신규|새로|새)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  pushAiChatLocal("user", text);
  if (!mainName) {
    pushAiChatLocal("assistant", "목록에서 대분류를 선택하거나 새로 만들 대분류 이름을 말씀해 주세요. 그만두려면 '취소'라고 말씀해 주세요.", true);
    return true;
  }
  askAiNewGroup({ kind: "MAIN", name: mainName, mode: p.mode, label: "대분류", mainCd: "", next: p });
  return true;
};
// newGroup 단계의 답: 네 → 분류 등록 / 아니오 → 만들지 않음
const handleAiNewGroupAnswer = async (text) => {
  const p = aiNewGroupPending.value;
  if (!p) return false;
  const no = AI_CHAT_NO_WORDS.includes(text) || /^(아니|아뇨|취소|안\s*만들|만들지\s*마)/.test(text);
  const yes = !no && (AI_CHAT_CONFIRM_WORDS.includes(text) || /^(네|예|응|만들|생성|등록|좋)/.test(text));
  if (!yes && !no) {
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", `새로 만들려면 '네', 만들지 않으려면 '아니오'라고 말씀해 주세요.`, true);
    return true;
  }
  // 등록 대화: 답('네'·'아니오')과 결과도 AI 대화 기록에 남긴다. 빠지면 AI가 방금 만든 분류를 원래 있던 분류로 알고
  //  '이미 등록된 분류라 새로 만들지 않습니다'처럼 답한다 (2026-12-21)
  if (p.mode === "register") aiChatMessages.value.push({ role: "user", content: text });
  else pushAiChatLocal("user", text);
  aiNewGroupPending.value = null;
  if (no && p.next) {
    aiNewGroupPending.value = p.next;
    aiChatStep.value = "newGroupMain";
    pushAiChatLocal("assistant", `대분류를 새로 만들지 않았습니다. '${p.next.name}' 소분류를 넣을 대분류를 목록에서 선택해 주세요.`);
    return true;
  }
  const backStep = p.mode === "register" ? (p.kind === "SUB" ? "sub" : "main") : "intent";
  aiChatStep.value = backStep;
  let nextSub = null;
  let resultText = "";
  let picked = null;
  if (no) {
    resultText =
      p.mode === "register"
        ? `${p.label}를 새로 만들지 않았습니다. 목록에서 ${p.label}를 선택해 주세요.`
        : `${p.label}를 새로 만들지 않았습니다.`;
  } else {
    aiChatLoading.value = true;
    try {
      const res = await addAiMenuGroup(groupCd.value, nowStoreCd.value, p.kind, p.mainCd, p.name);
      if (res.data.RESULT_CD !== "00") {
        resultText = `${p.label}를 만들지 못했습니다. ${res.data.RESULT_NM || ""}`.trim();
      } else {
        const code = String(res.data.CODE);
        const newName = res.data.NAME || p.name;
        addAiGroupToList(p.kind, code, newName, p.mainCd);
        resultText =
          res.data.EXISTS === "Y"
            ? `'${newName}' ${p.label}가 이미 있습니다. (코드 ${code})`
            : `'${newName}' ${p.label}를 만들었습니다. (코드 ${code})`;
        // 소분류를 넣을 대분류를 먼저 만든 경우: 이어서 그 대분류에 소분류를 만들지 묻는다
        if (p.next) nextSub = { ...p.next, mainCd: code };
        if (p.mode === "register") {
          if (res.data.EXISTS === "Y") resultText = `'${newName}' ${p.label}가 이미 있어 그 ${p.label}를 선택합니다.`;
          picked = { code, name: newName };
        }
      }
    } catch (e) {
      resultText = `${p.label}를 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.`;
    } finally {
      aiChatLoading.value = false;
    }
  }
  if (p.mode === "register") aiChatMessages.value.push({ role: "assistant", content: resultText });
  else pushAiChatLocal("assistant", resultText, true);
  scrollAiChatLog();
  if (p.mode !== "register") {
    aiAssistHistory.value = [
      ...aiAssistHistory.value,
      { role: "user", content: text },
      { role: "assistant", content: resultText },
    ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
  }
  if (nextSub) {
    const nextSummary = askAiNewGroup(nextSub);
    if (p.mode !== "register") {
      aiAssistHistory.value = [...aiAssistHistory.value, { role: "assistant", content: nextSummary }].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
    }
    return true;
  }
  // 등록 대화: 만든 분류를 고른 것처럼 이어서 보낸다 (입력창 정리가 끝난 뒤)
  if (picked) nextTick(() => chooseAiChatGroup(picked));
  return true;
};

// 분류 선택 목록 맨 아래 '+ 대분류/소분류 신규 추가' 버튼 (2026-12-21, 등록 계열이라 연두색)
//  누르면 새 분류 이름을 묻고(newGroupName 단계), 같은 확인 흐름(네 / 아니오)으로 만든다
//  등록 대화의 대분류·소분류 단계와, 새 소분류를 넣을 대분류 선택 단계에서만 보인다
const aiChatNewGroupKind = computed(() => {
  if (isCommonMenuReadOnly.value) return "";
  if (aiChatStep.value === "main" || aiChatStep.value === "newGroupMain") return "MAIN";
  if (aiChatStep.value === "sub") return "SUB";
  return "";
});
let aiNewGroupNameWait = null;
const startAiNewGroupName = () => {
  if (aiChatLoading.value || !aiChatNewGroupKind.value) return;
  const kind = aiChatNewGroupKind.value;
  const label = kind === "SUB" ? "소분류" : "대분류";
  const current = aiChatItems.value.find((i) => !i.finished) || null;
  const mainItem =
    kind === "SUB" ? (MenuGroup.value || []).find((i) => String(i.GroupCd) === String(current?.lngMainGroup ?? "")) : null;
  aiNewGroupNameWait = { kind, from: aiChatStep.value };
  pushAiChatLocal("user", `${label} 신규 추가`);
  pushAiChatLocal(
    "assistant",
    `${mainItem ? `대분류 '${mainItem.majorGroupNm}'에 ` : ""}새로 만들 ${label} 이름을 입력해 주세요. 그만두려면 '취소'라고 말씀해 주세요.`
  );
  aiChatStep.value = "newGroupName";
  scrollAiChatLog();
  focusAiChatInput();
};
const handleAiNewGroupNameInput = (text) => {
  const w = aiNewGroupNameWait;
  if (!w) return false;
  aiNewGroupNameWait = null;
  const label = w.kind === "SUB" ? "소분류" : "대분류";
  const name = String(text || "").replace(/\s+/g, " ").trim();
  if (!name || /^(취소|그만)/.test(name)) {
    pushAiChatLocal("user", text);
    aiChatStep.value = w.from;
    pushAiChatLocal("assistant", `${label}를 새로 만들지 않았습니다. 목록에서 ${label}를 선택해 주세요.`);
    return true;
  }
  if (w.from === "newGroupMain") {
    // 새 소분류를 넣을 대분류부터 만드는 경우: 만든 뒤 그 대분류에 소분류를 이어서 만든다
    const p = aiNewGroupPending.value;
    pushAiChatLocal("user", text);
    askAiNewGroup({ kind: "MAIN", name, mode: p?.mode || "assist", label: "대분류", mainCd: "", next: p || null });
    return true;
  }
  // 등록 대화: 서버로 보내는 대화가 user/assistant 로 번갈아야 하므로 이름은 local 이 아닌 사용자 말로 남긴다
  aiChatMessages.value.push({ role: "user", content: `새 ${label} 이름: ${name}` });
  handleAiNewGroup(w.kind, name, aiChatItems.value.find((i) => !i.finished) || null, "register");
  return true;
};

const chooseAiChatGroup = (g) => {
  if (aiChatLoading.value) return;
  // 새 소분류를 넣을 대분류 선택 (2026-12-18)
  if (aiChatStep.value === "newGroupMain") {
    pickAiNewGroupMain(g);
    return;
  }
  // 메뉴 수정에서 '대분류'만 말한 뒤의 대분류 선택 (2026-11-27). 지금과 같은 대분류면 그 안의 소분류를 고르게 한다
  if (aiChatStep.value === "editMain") {
    const pending = aiEditPending.value;
    if (!pending || !pending.row) return;
    pushAiChatLocal("user", `대분류: [${g.code}] ${g.name}`);
    let summary;
    if (g.code === String(pending.row.lngMainGroup)) {
      pending.subMain = g.code;
      aiChatStep.value = "editSub";
      pushAiChatLocal("assistant", "지금과 같은 대분류입니다. 바꿀 소분류를 선택해 주세요.");
      summary = `[수정 준비] [${pending.row.lngCode}] ${pending.row.strName}: 같은 대분류, 소분류 선택 대기`;
    } else {
      summary = prepareAiEdit(pending.row, { lngMainGroup: g.code });
    }
    aiAssistHistory.value = [
      ...aiAssistHistory.value,
      { role: "user", content: `대분류 [${g.code}] ${g.name} 선택` },
      { role: "assistant", content: summary },
    ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  // 메뉴 수정에서 대분류를 바꿀 때의 소분류 선택
  if (aiChatStep.value === "editSub") {
    if (!aiEditPending.value) return;
    pushAiChatLocal("user", `소분류: [${g.code}] ${g.name}`);
    // 소분류만 바꾸는데 지금과 같은 소분류를 고르면 바꿀 것이 없다고 알리고 다시 고르게 한다 (2026-11-27)
    const editRow = aiEditPending.value.row;
    if (
      editRow &&
      !aiEditPending.value.changes.lngMainGroup &&
      g.code === String(editRow.lngSubGroup)
    ) {
      pushAiChatLocal("assistant", "지금과 같은 소분류입니다. 다른 소분류를 선택해 주세요.", true);
      scrollAiChatLog();
      return;
    }
    aiEditPending.value.changes.lngSubGroup = g.code;
    const summary = showAiEditConfirm();
    aiAssistHistory.value = [
      ...aiAssistHistory.value,
      { role: "user", content: `소분류 [${g.code}] ${g.name} 선택` },
      { role: "assistant", content: summary },
    ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  if (aiChatStep.value === "settingRef") {
    const found = (aiChatSettingRefs.value[aiChatSettingType.value] || []).find(
      (r) => r.lngCode === g.code
    );
    if (found) {
      pushAiChatLocal("user", `${describeSettingRefMenu(found)}와 동일`);
      chooseAiChatSettingRef(found);
      scrollAiChatLog();
      focusAiChatInput();
    }
    return;
  }
  if (aiChatStep.value === "optionGroup") {
    pushAiChatLocal("user", g.code ? `옵션그룹: [${g.code}] ${g.name}` : "옵션그룹: 선택 안 함");
    setAiChatOptionGroup(g.code, g.code ? g.name : "");
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  aiChatText.value = `${aiChatStep.value === "main" ? "대분류" : "소분류"}: [${g.code}] ${g.name}`;
  sendAiChat();
};

// 화면에서만 처리한 대화(메뉴코드 단계)는 local 표시를 붙여 서버로 보내는 기록에서 뺀다
// plain: 확인 문장(강조 없음)
const pushAiChatLocal = (role, content, plain = false) => {
  aiChatMessages.value.push({ role, content, local: true, plain });
};

// 화면이 만든 응답(안내 문장·수정 후보·수정 확인 표·저장 결과)을 질문 기록의 답 칸에 남긴다 (2026-12-09)
//  메뉴 수정은 AI 가 문장을 쓰지 않고 화면이 만들기 때문에, 기록만 봐서는 화면에 무엇이 나왔는지 알 수 없었다
//  기록용이라 실패해도 화면 동작에는 영향이 없다. 서버가 같은 사용자의 마지막 메뉴 도우미 질문 기록에 덧붙인다
const aiScreenReplyText = (m) => {
  if (!m || !m.local || m.role !== "assistant") return "";
  let t = String(m.content || "").trim();
  if (Array.isArray(m.editPick)) {
    t += " / 후보: " + m.editPick.map((r) => `[${r.lngCode}] ${r.strName} (${r.lngPrice}원)`).join(", ");
  }
  if (Array.isArray(m.soldPick)) t += " / 선택지: " + m.soldPick.map((p) => p.label).join(", ");
  if (m.keyAsk) t += " / " + m.keyAsk;
  if (Array.isArray(m.keyScreens)) t += " / 화면: " + m.keyScreens.map((o) => o.name + (o.rec ? "(추천)" : "")).join(", ");
  if (m.keyNote) t += " / " + m.keyNote;
  if (Array.isArray(m.keyRows)) {
    t += " / " + m.keyRows.map((r) => `[${r.code}] ${r.name} ${r.price} ${r.pos}${r.after ? ` → ${r.after}` : ""}`).join(", ");
  }
  if (Array.isArray(m.editRows)) {
    t += " / " + m.editRows.map((r) => `${r.label} ${r.before} → ${r.after}`).join(", ");
  }
  if (Array.isArray(m.editWarns) && m.editWarns.length) t += " / 확인: " + m.editWarns.join(" ");
  return t ? ("[화면] " + t).slice(0, 600) : "";
};
let aiScreenReplyCount = 0;
watch(
  () => aiChatMessages.value.length,
  (len) => {
    const from = aiScreenReplyCount;
    aiScreenReplyCount = len;
    // 대화를 비웠거나(새 대화) 한꺼번에 되살린 경우는 남기지 않는다
    if (len <= from || len - from > 5) return;
    const lines = aiChatMessages.value.slice(from, len).map(aiScreenReplyText).filter(Boolean);
    if (!lines.length || !groupCd.value) return;
    try {
      saveAiScreenReply(groupCd.value, lines.join("\n")).catch(() => {});
    } catch (e) {
      // 기록 실패는 무시
    }
  }
);

/**
 * AI 도우미 시작·조회·수정·질문 (chatAssist): AI는 작업 종류와 조건만 정하고,
 * 조회는 화면에 조회된 메뉴 목록(rowData)에서, 수정 저장은 기존 그리드 값 변경 + 저장 로직으로 한다
 */
// 시작 안내에 보여 주는 입력 예시 (버튼 아님, 사용자가 문장으로 입력하면 AI가 작업 종류를 판단)
const AI_START_EXAMPLES = [
  { label: "메뉴 등록", text: "'아이스티 3000원 등록해줘'", edit: true },
  { label: "메뉴 조회", text: "'아메리카노 메뉴만 보여줘', '5천원 이상 메뉴', '미사용 메뉴'" },
  { label: "메뉴 수정", text: "'아메리카노 가격 5000원으로 바꿔줘', '1001 미사용으로'", edit: true },
  { label: "메뉴 매출", text: "'이번 주 아메리카노 매출', '지난달 많이 팔린 메뉴 10개'" },
  { label: "질문", text: "'메뉴코드는 어떻게 정해져?', '주방출력설정이 뭐야?'" },
];
// 메뉴 작업 권한이 없는 계정(매장 계정 + 공통 메뉴)에는 등록·수정 예시를 보여 주지 않는다
const aiStartExamples = computed(() =>
  isCommonMenuReadOnly.value ? AI_START_EXAMPLES.filter((ex) => !ex.edit) : AI_START_EXAMPLES
);
const AI_SEARCH_MAX_ROWS = 20;
// 서버로 보내는 도우미 대화 기록은 이전 8턴 + 이번 질문까지 (user 로 시작·끝)
const AI_ASSIST_MAX_MESSAGES = 17;
// chatAssist 로 보내는 대화 기록 (화면 표시와 별도, user/assistant 번갈아)
const aiAssistHistory = ref([]);
// 바로 앞 조회·매출 결과의 메뉴코드 ('이 메뉴들 중 …'처럼 이어서 물으면 이 안에서만 다시 찾는다, 없으면 null)
const aiLastResultCodes = ref(null);
// fromPrevious 이면 앞 결과 메뉴코드 Set, 아니면(또는 앞 결과가 없으면) null
const aiPreviousScope = (cond) =>
  cond.fromPrevious === "Y" && aiLastResultCodes.value ? new Set(aiLastResultCodes.value) : null;
// 도우미가 등록 대화로 넘기는 다음 사용자 말을 화면에서 숨길지 (sendAiChat 에서 한 번 쓰고 끔)
let aiChatHideNextUser = false;
// 수정 준비 중인 메뉴: { seq, row, changes, candidates }
const aiEditPending = ref(null);
let aiEditSeq = 0;
// 메뉴 목록 그리드 행 이동 (realgrid moveFocusbyIndex·setReFocus)
const aiMoveFocusIndex = ref("");
const aiSetReFocus = ref(false);

const normAiText = (v) => String(v ?? "").replace(/\s+/g, "").toLowerCase();
const aiMainName = (code) =>
  (MenuGroup.value || []).find((i) => String(i.GroupCd) === String(code))?.majorGroupNm || "";
const aiSubName = (main, sub) =>
  (SubMenuGroup.value || []).find(
    (i) => String(i.sublngMajor) === String(main) && String(i.GroupCd) === String(sub)
  )?.subGroupNm || "";
const isAiInactive = (r) => ["1", "true"].includes(String(r.blnInactive).toLowerCase());
const aiMenuRows = () => (rowData.value || []).filter((r) => String(r.lngCode ?? "") !== "");
const aiNum = (v) => (v === "" || v === null || v === undefined ? -1 : Number(v));
// 메뉴명·영문 메뉴명(strNameE)에 찾는 말 중 하나가 들어 있거나 메뉴코드가 그 말로 시작하면 해당
const aiMenuNameHit = (r, terms) =>
  terms.some(
    (t) =>
      normAiText(r.strName).includes(t) ||
      normAiText(r.strNameE).includes(t) ||
      String(r.lngCode).startsWith(t)
  );

// 등록 흐름 시작: 기존 메뉴명 → 판매가 → … 단계로 넘어가고, 등록 대화 기록은 여기서부터 보낸다
const startAiRegister = () => {
  aiEditPending.value = null;
  aiChatStep.value = "name";
  aiChatHistoryStart.value = aiChatMessages.value.length;
  pushAiChatLocal("assistant", "메뉴명을 입력해 주세요.");
};

// 메뉴 목록 그리드에서 메뉴코드 행으로 이동하고 상세정보를 채운다 (사용자가 행을 누른 것과 같음). 못 찾으면 -1
const focusAiMenuRow = async (code) => {
  const idx = (rowData.value || []).findIndex((r) => String(r.lngCode) === String(code));
  if (idx < 0) return -1;
  const moveTo = async () => {
    aiMoveFocusIndex.value = "";
    await nextTick();
    aiMoveFocusIndex.value = String(idx);
    await nextTick();
    aiSetReFocus.value = !aiSetReFocus.value;
    await nextTick();
    await nextTick();
  };
  await moveTo();
  // 메뉴분류·메뉴명/코드 검색으로 목록에서 숨겨진 메뉴는 선택되지 않으므로, 검색 조건을 풀고 다시 선택한다
  if (String(gridvalue3.value) !== String(code)) {
    searchWord.value = "";
    forsearchMain.value = "-1";
    forsearchSub.value = "-1";
    searchValue.value = [-1, -1];
    await nextTick();
    await nextTick();
    await moveTo();
    if (String(gridvalue3.value) === String(code)) {
      pushAiChatLocal("assistant", "메뉴 목록의 검색 조건(메뉴분류·메뉴명/코드)을 풀고 이 메뉴를 선택했습니다.", true);
    }
  }
  return idx;
};

const focusAiMenuRowFromChat = async (code) => {
  if (aiChatLoading.value) return;
  if ((await focusAiMenuRow(code)) < 0) {
    pushAiChatLocal("assistant", "메뉴 목록에서 이 메뉴를 찾지 못했습니다. 다시 조회해 주세요.", true);
    scrollAiChatLog();
  }
};

// 조회: 화면에 조회된 메뉴 목록에서 조건으로 걸러 말풍선 표로 보여 준다. 반환값은 대화 기록용 요약
const runAiSearch = async (cond) => {
  const keyword = normAiText(cond.keyword);
  // 검색어와 AI가 준 다른 표기(영문↔한글)를 메뉴명·영문 메뉴명·메뉴코드에서 찾는다
  const aliases = (cond.aliases || []).filter((a) => normAiText(a) && normAiText(a) !== keyword);
  const terms = keyword ? [keyword, ...aliases.map(normAiText)] : [];
  const min = aiNum(cond.minPrice);
  const max = aiNum(cond.maxPrice);
  const main = String(cond.mainGroup ?? "");
  const sub = String(cond.subGroup ?? "");
  // 등록일·수정일 조건: 화면 메뉴 목록에는 일시가 없어 서버(slsMenu)에서 그 기간의 메뉴코드와 일시를 받아 거른다
  const dateType = cond.dateType === "insert" || cond.dateType === "update" ? cond.dateType : "";
  const dateLabel = dateType === "insert" ? "등록일시" : dateType === "update" ? "수정일시" : "";
  let dateByCode = null;
  let dateDesc = "";
  if (dateType) {
    const from = parseAiDate(cond.dateFrom);
    const to = parseAiDate(cond.dateTo) || from;
    if (!from || from > to) {
      pushAiChatLocal("assistant", "등록일·수정일 조건의 날짜를 이해하지 못했습니다. 예: '오늘 등록한 메뉴', '10월 27일 수정한 메뉴'", true);
      return "[조회] 날짜 조건 오류";
    }
    const fromText = formatAiDate(from);
    const toText = formatAiDate(to);
    const res = await getMenuDates(groupCd.value, nowStoreCd.value, dateType.toUpperCase(), fromText, toText);
    if (res.data.RESULT_CD !== "00") {
      pushAiChatLocal("assistant", `등록일·수정일을 조회하지 못했습니다. (${res.data.RESULT_NM})`, true);
      return "[조회] 등록일·수정일 조회 실패";
    }
    dateByCode = new Map(
      (res.data.List || []).map((d) => [
        String(d.lngCode),
        dateType === "insert" ? d.dtmInsertTime : d.dtmUpdateTime,
      ])
    );
    // 기간 없이 '최근 등록 10개'처럼 물으면(시작일 2000-01-01 이하) 기간 대신 '등록일 최근 순'으로 보여 준다 (2026-11-27)
    dateDesc =
      fromText <= "2000-01-01"
        ? `${dateType === "insert" ? "등록일" : "수정일"} 최근 순`
        : `${fromText === toText ? fromText : `${fromText} ~ ${toText}`} ${dateType === "insert" ? "등록" : "수정"}`;
  }
  const prevScope = aiPreviousScope(cond);
  const rows = aiMenuRows().filter((r) => {
    if (prevScope && !prevScope.has(String(r.lngCode))) return false;
    if (dateByCode && !dateByCode.has(String(r.lngCode))) return false;
    if (terms.length > 0 && !aiMenuNameHit(r, terms)) return false;
    if (main && String(r.lngMainGroup) !== main) return false;
    if (sub && String(r.lngSubGroup) !== sub) return false;
    const price = Number(r.lngPrice) || 0;
    if (min >= 0 && price < min) return false;
    if (max >= 0 && price > max) return false;
    if (cond.useYn === "use" && isAiInactive(r)) return false;
    if (cond.useYn === "unused" && !isAiInactive(r)) return false;
    if (cond.tax === "tax" && String(r.lngTax) === "2") return false;
    if (cond.tax === "free" && String(r.lngTax) !== "2") return false;
    return true;
  });
  // 정렬: 요청한 순서(비싼 순·싼 순·이름순·코드순), 없으면 날짜 조건일 때 최근 등록·수정 순
  const sort = AI_SEARCH_SORTS[cond.sort] ? cond.sort : "";
  if (sort) {
    rows.sort(AI_SEARCH_SORTS[sort].compare);
  } else if (dateByCode) {
    rows.sort((a, b) =>
      String(dateByCode.get(String(b.lngCode))).localeCompare(String(dateByCode.get(String(a.lngCode))))
    );
  }
  // 개수 제한: '5개만', '가장 비싼 메뉴' 처럼 말하면 그 개수까지만 보여 준다
  const limit = Math.max(0, Math.floor(Number(cond.limit) || 0));
  const total = rows.length;
  if (limit > 0) rows.splice(limit);
  const conds = [
    prevScope ? `앞 결과 ${prevScope.size}개 중` : "",
    dateDesc,
    keyword
      ? `'${cond.keyword}'${aliases.length > 0 ? `(${aliases.join(", ")} 포함)` : ""}`
      : "",
    main ? `대분류 ${aiMainName(main) || main}` : "",
    sub ? `소분류 ${aiSubName(main || rows[0]?.lngMainGroup, sub) || sub}` : "",
    min >= 0 ? `${formatAiPrice(min)}원 이상` : "",
    max >= 0 ? `${formatAiPrice(max)}원 이하` : "",
    cond.useYn === "use" ? "사용" : cond.useYn === "unused" ? "미사용" : "",
    cond.tax === "tax" ? "과세" : cond.tax === "free" ? "면세" : "",
  ].filter((t) => t);
  const desc = conds.length > 0 ? conds.join(", ") : "전체 메뉴";
  const sortText = sort ? ` (${AI_SEARCH_SORTS[sort].label})` : "";
  const content =
    rows.length === 0
      ? `${desc} 조건에 맞는 메뉴가 없습니다.`
      : `${desc} 조회 결과 ${total}건입니다${sortText}.` +
        (limit > 0 && limit < total ? ` 그중 ${rows.length}건을 보여 드립니다.` : "") +
        (rows.length > AI_SEARCH_MAX_ROWS
          ? ` 앞 ${AI_SEARCH_MAX_ROWS}건만 보여 드립니다. 조건을 더 좁혀 주세요.`
          : "") +
        " 행을 누르면 메뉴 목록에서 그 메뉴로 이동합니다.";
  aiChatMessages.value.push({
    role: "assistant",
    content,
    searchRows: rows.slice(0, AI_SEARCH_MAX_ROWS).map((r) => ({
      code: String(r.lngCode),
      name: r.strName,
      price: `${formatAiPrice(r.lngPrice)}원`,
      group: [aiMainName(r.lngMainGroup), aiSubName(r.lngMainGroup, r.lngSubGroup)]
        .filter((t) => t)
        .join(" > "),
      use: isAiInactive(r) ? "미사용" : "사용",
      date: dateByCode ? dateByCode.get(String(r.lngCode)) || "" : "",
    })),
    searchDateLabel: dateLabel,
    local: true,
  });
  // 다음 질문에서 '이 메뉴들 중'으로 이어받을 수 있게 이번 결과(표에 다 못 보여 준 것 포함)를 기억한다
  aiLastResultCodes.value = rows.map((r) => String(r.lngCode));
  // 대화 기록용 요약: 이어서 '비싼 순서대로'처럼 말하면 AI가 같은 조건을 다시 쓸 수 있게 조건 JSON 도 남긴다
  return `[조회] ${desc}${sortText}: ${total}건${
    rows.length > 0
      ? ` (${rows
          .slice(0, 5)
          .map((r) => `[${r.lngCode}] ${r.strName} ${formatAiPrice(r.lngPrice)}원`)
          .join(", ")}${rows.length > 5 ? " 외" : ""})`
      : ""
  } 조건=${JSON.stringify(cond)}`;
};

// 조회 정렬 (AI search.sort 값)
const AI_SEARCH_SORTS = {
  priceDesc: { label: "판매가 비싼 순", compare: (a, b) => (Number(b.lngPrice) || 0) - (Number(a.lngPrice) || 0) },
  priceAsc: { label: "판매가 싼 순", compare: (a, b) => (Number(a.lngPrice) || 0) - (Number(b.lngPrice) || 0) },
  nameAsc: { label: "이름순", compare: (a, b) => String(a.strName).localeCompare(String(b.strName), "ko") },
  codeAsc: { label: "메뉴코드 작은 순", compare: (a, b) => (Number(a.lngCode) || 0) - (Number(b.lngCode) || 0) },
  codeDesc: { label: "메뉴코드 큰 순", compare: (a, b) => (Number(b.lngCode) || 0) - (Number(a.lngCode) || 0) },
};

/**
 * 메뉴 매출: 기간(기본 최근 7일, 최대 31일)의 메뉴별 판매수량·실매출을 받아 화면 메뉴 목록과 이어서 보여 준다.
 * 안 팔린 메뉴는 조회된 메뉴 목록(사용 중) 가운데 매출이 없는 메뉴
 */
const AI_SALES_DEFAULT_DAYS = 7;
const AI_SALES_MAX_DAYS = 31;
const AI_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const formatAiDate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseAiDate = (s) => {
  if (!AI_DATE_RE.test(String(s ?? ""))) return null;
  const [y, m, d] = s.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
};
const formatAiAmount = (v) => formatAiPrice(Math.round(Number(v) || 0));

const runAiSales = async (cond) => {
  let from = parseAiDate(cond.fromDate);
  let to = parseAiDate(cond.toDate);
  // 기간을 말하지 않았으면 오늘까지 최근 7일
  if (!from || !to) {
    to = new Date();
    to.setHours(0, 0, 0, 0);
    from = new Date(to);
    from.setDate(from.getDate() - (AI_SALES_DEFAULT_DAYS - 1));
  }
  const fromText = formatAiDate(from);
  const toText = formatAiDate(to);
  const days = Math.round((to - from) / 86400000) + 1;

  // 요일(월=1 … 일=7)·시간대 조건과 나눠 보기 기준 (menu 메뉴별 순위 / weekday 요일별 / hour 시간별 / band 시간대 구간별)
  const weekdays = [...new Set((cond.weekdays || []).map(Number).filter((d) => d >= 1 && d <= 7))].sort(
    (a, b) => a - b
  );
  const ranges = (cond.timeRanges || []).filter(
    (r) => aiTimeToMinute(r.from) >= 0 && aiTimeToMinute(r.to) >= 0
  );
  // 이름을 붙인 시간대(런치·디너 등)는 이 대화에서 기억해 두고, 다음에 같은 이름을 말하면 다시 묻지 않는다
  ranges.forEach((r) => {
    const name = String(r.name || "").trim();
    if (name) aiTimeBands.value[name] = { from: r.from, to: r.to };
  });
  let groupBy = ["weekday", "hour", "band"].includes(cond.groupBy) ? cond.groupBy : "menu";
  if (groupBy === "band" && ranges.length === 0) groupBy = "menu";

  // 매출 조회 매장
  // · 매장 계정: 메뉴 종류(공통·매장별)·선택과 관계없이 항상 본인 매장(세션 lngPosition)만
  // · 본사 계정 + 공통 메뉴(매장코드 0): 그룹 전체, 채팅에서 매장을 말하면('송파점 …') 그 매장만
  // · 본사 계정 + 매장별 메뉴: 위쪽에서 고른 매장만 (매장을 고르지 않았으면 조회하지 않음)
  const isStoreAccount = isStoreAccountUser.value;
  const isGroupScope = !isStoreAccount && String(nowStoreCd.value) === "0";
  let salesStoreCd = isStoreAccount
    ? String(store.state.userData?.lngPosition ?? "")
    : String(nowStoreCd.value ?? "");
  let salesStoreName = "";
  if (!/^[1-9]\d*$/.test(salesStoreCd) && !isGroupScope) {
    const text = isStoreAccount
      ? "로그인한 매장 정보를 찾지 못해 매출을 조회할 수 없습니다. 다시 로그인해 주세요."
      : "위쪽에서 매장을 선택해 조회한 뒤 다시 물어봐 주세요.";
    pushAiChatLocal("assistant", text, true);
    return `[매출] 조회 불가: ${text}`;
  }
  if (isStoreAccount) {
    salesStoreName = getAiSalesStoreList().find((s) => s.code === salesStoreCd)?.name || "";
  }
  const storeWord = String(cond.store || "").trim();
  if (storeWord) {
    if (!isGroupScope) {
      const own = getAiSalesStoreList().find((s) => s.code === salesStoreCd);
      if (!own || findAiSalesStore(storeWord, [own]).length === 0) {
        const text = isStoreAccount
          ? "매장 계정은 본인 매장 매출만 조회할 수 있습니다."
          : "매장별 메뉴는 위쪽에서 고른 매장의 매출만 조회합니다. 다른 매장은 위쪽에서 매장을 바꿔 조회해 주세요.";
        pushAiChatLocal("assistant", text, true);
        return `[매출] 조회 불가: ${text}`;
      }
    } else {
      const found = findAiSalesStore(storeWord, getAiSalesStoreList());
      if (found.length !== 1) {
        const text =
          found.length === 0
            ? `'${storeWord}' 매장을 찾지 못했습니다. 매장명을 다시 말씀해 주세요.`
            : `'${storeWord}'(으)로 찾은 매장이 ${found.length}개입니다: ${found
                .slice(0, 10)
                .map((s) => s.name)
                .join(", ")}${found.length > 10 ? " …" : ""}. 매장명을 더 정확히 말씀해 주세요.`;
        pushAiChatLocal("assistant", text, true);
        return `[매출] 조회 불가: ${text}`;
      }
      salesStoreCd = found[0].code;
      salesStoreName = found[0].name;
    }
  }
  if (groupBy === "weekday" && ranges.length > 0) {
    const text =
      "시간대 조건과 요일별 나눠 보기는 함께 조회할 수 없습니다. 시간대 없이 요일별로 보시거나, 요일을 정해서 시간대별로 물어봐 주세요.";
    pushAiChatLocal("assistant", text, true);
    return `[매출] 조회 불가: ${text}`;
  }
  // 시간대 조건·시간별 나눠 보기는 거래 상세를 읽어 무거우므로 기간을 더 짧게 제한한다
  const useTime = ranges.length > 0 || groupBy === "hour";
  const maxDays = useTime ? AI_SALES_TIME_MAX_DAYS : AI_SALES_MAX_DAYS;
  if (days < 1 || days > maxDays) {
    const text =
      days < 1
        ? "조회 시작일이 종료일보다 늦습니다. 기간을 다시 말씀해 주세요."
        : useTime
          ? `시간대 매출은 최대 ${AI_SALES_TIME_MAX_DAYS}일까지만 조회할 수 있습니다. 요청하신 기간(${fromText} ~ ${toText}, ${days}일)을 줄여 주세요.`
          : `메뉴 매출은 최대 1달(${AI_SALES_MAX_DAYS}일)까지만 조회할 수 있습니다. 요청하신 기간(${fromText} ~ ${toText}, ${days}일)을 줄여 주세요.`;
    pushAiChatLocal("assistant", text, true);
    return `[매출] 조회 불가: ${text}`;
  }

  const menus = aiMenuRows();
  const menuByCode = new Map(menus.map((r) => [String(r.lngCode), r]));
  const keyword = normAiText(cond.keyword);
  const terms = keyword
    ? [keyword, ...(cond.aliases || []).map(normAiText).filter((a) => a && a !== keyword)]
    : [];
  // '이 메뉴들 중'처럼 앞 결과를 이어받으면 그 메뉴들 안에서만 본다
  const prevScope = aiPreviousScope(cond);
  // 요일별·시간별·구간별로 나눠 볼 때 특정 메뉴(검색어·앞 결과)만 보려면 메뉴코드를 서버로 넘긴다
  let menuCodes = "";
  if (groupBy !== "menu" && (terms.length > 0 || prevScope)) {
    const codes = menus
      .filter((r) => !prevScope || prevScope.has(String(r.lngCode)))
      .filter((r) => terms.length === 0 || aiMenuNameHit(r, terms))
      .map((r) => String(r.lngCode));
    if (codes.length === 0) {
      const text = `'${cond.keyword || "앞 결과"}'에 해당하는 메뉴를 메뉴 목록에서 찾지 못했습니다.`;
      pushAiChatLocal("assistant", text, true);
      return `[매출] ${text}`;
    }
    menuCodes = codes.join(",");
  }

  const res = useTime
    ? await getMenuSalesTime(
        groupCd.value,
        salesStoreCd,
        fromText,
        toText,
        weekdays.join(","),
        ranges.map((r) => `${aiTimeToMinute(r.from)}-${aiTimeToMinute(r.to)}`).join("|"),
        groupBy === "hour" ? "HOUR" : groupBy === "band" ? "BAND" : "MENU",
        menuCodes
      )
    : await getMenuSales(
        groupCd.value,
        salesStoreCd,
        fromText,
        toText,
        weekdays.join(","),
        groupBy === "weekday" ? "WEEKDAY" : "MENU",
        menuCodes
      );
  if (res.data.RESULT_CD !== "00") {
    const text = `매출을 조회하지 못했습니다. (${res.data.RESULT_NM})`;
    pushAiChatLocal("assistant", text, true);
    return `[매출] 조회 실패`;
  }

  const salesByCode = new Map(
    (res.data.List || []).map((s) => [
      String(s.lngCode),
      { cnt: Number(s.MENU_CNT) || 0, amt: Number(s.ACT_AMT) || 0 },
    ])
  );
  const totalAmt = [...salesByCode.values()].reduce((sum, s) => sum + s.amt, 0);
  const mode = cond.mode || "all";
  const limit = Math.max(0, Math.floor(Number(cond.limit) || 0));
  const scope = salesStoreName || (salesStoreCd === "0" ? "그룹 전체 매장" : "조회 매장");
  const period = `${fromText} ~ ${toText}`;
  // 순위 기준: 서버가 sortBy=qty 를 보내면 판매수량, 아니면(값이 없는 이전 API 포함) 실매출
  const byQty = cond.sortBy === "qty";
  // 조건 문구: 요일·시간대 (예: '주말(토·일), 런치 11:00~14:00')
  const condText = [
    weekdays.length > 0 ? describeAiWeekdays(weekdays) : "",
    ranges.length > 0 ? describeAiRanges(ranges) : "",
  ]
    .filter((t) => t)
    .join(", ");
  const keywordText =
    (prevScope ? ` 앞 결과 ${prevScope.size}개 중` : "") +
    (keyword ? ` '${cond.keyword}'` : "") +
    (condText ? ` (${condText})` : "");
  const condJson = JSON.stringify({ ...cond, fromDate: fromText, toDate: toText });

  // 요일별·시간별·구간별 나눠 보기는 메뉴 순위 대신 구분별 합계 표로 보여 준다
  if (groupBy !== "menu") {
    return showAiSalesBreakdown({
      groupBy,
      weekdays,
      ranges,
      salesByCode,
      byQty,
      headText: `${period} ${scope}${keywordText}`,
      condJson,
    });
  }

  let rows;
  let content;
  if (mode === "unsold") {
    // 사용 중인 메뉴 가운데 기간 내 판매가 없는 메뉴
    rows = menus
      .filter((r) => !isAiInactive(r) && !salesByCode.has(String(r.lngCode)))
      .filter((r) => !prevScope || prevScope.has(String(r.lngCode)))
      .filter((r) => terms.length === 0 || aiMenuNameHit(r, terms))
      .map((r) => ({
        code: String(r.lngCode),
        name: r.strName,
        price: `${formatAiPrice(r.lngPrice)}원`,
        group: [aiMainName(r.lngMainGroup), aiSubName(r.lngMainGroup, r.lngSubGroup)]
          .filter((t) => t)
          .join(" > "),
      }));
    content =
      rows.length === 0
        ? `${period} ${scope}에서 안 팔린${keywordText} 메뉴가 없습니다.`
        : `${period} ${scope}에서 한 번도 안 팔린${keywordText} 메뉴는 ${rows.length}개입니다. (사용 중인 메뉴 기준)`;
  } else {
    // 앞 결과를 이어받으면 그 메뉴 전부를 순위에 넣는다 (안 팔린 메뉴는 수량 0으로 맨 아래)
    const base = prevScope
      ? [...prevScope].map((code) => [code, salesByCode.get(code) || { cnt: 0, amt: 0 }])
      : [...salesByCode.entries()];
    rows = base
      .map(([code, s]) => ({ code, cnt: s.cnt, amt: s.amt, menu: menuByCode.get(code) }))
      .filter((r) => terms.length === 0 || (r.menu && aiMenuNameHit(r.menu, terms)))
      // 순위 기준: 판매수량(sortBy=qty) 또는 실매출(기본). 같으면 다른 기준으로 한 번 더
      .sort((a, b) => {
        const [x, y] = byQty ? [a.cnt - b.cnt, a.amt - b.amt] : [a.amt - b.amt, a.cnt - b.cnt];
        const diff = x !== 0 ? x : y;
        return mode === "bottom" ? diff : -diff;
      })
      .map((r, idx) => ({
        rank: idx + 1,
        code: r.code,
        name: r.menu ? r.menu.strName : "(메뉴 목록에 없음)",
        cnt: formatAiPrice(r.cnt),
        amt: `${formatAiAmount(r.amt)}원`,
        rate: totalAmt > 0 ? `${((r.amt / totalAmt) * 100).toFixed(1)}%` : "-",
      }));
    const sumCnt = rows.reduce((sum, r) => sum + Number(String(r.cnt).replace(/,/g, "")), 0);
    const sumAmt = rows.reduce((sum, r) => sum + Number(String(r.amt).replace(/[,원]/g, "")), 0);
    content =
      rows.length === 0
        ? `${period} ${scope}에서${keywordText} 판매 내역이 없습니다.`
        : `${period} ${scope}${keywordText} 메뉴 매출입니다.\n` +
          // 합계는 앞 N개가 아니라 조건에 맞는 메뉴 전체 기준
          `전체 메뉴 ${rows.length}개, 수량 ${formatAiPrice(sumCnt)}개, 실매출 ${formatAiAmount(sumAmt)}원입니다.\n` +
          `(${byQty ? "판매수량" : "실매출"} 기준 ${mode === "bottom" ? "적게" : "많이"} 팔린 순)`;
  }
  const total = rows.length;
  const shown = rows.slice(0, limit > 0 ? limit : AI_SEARCH_MAX_ROWS);
  if (shown.length < total) content += ` 앞 ${shown.length}개만 보여 드립니다.`;
  if (shown.length > 0) content += "\n행을 누르면 메뉴 목록에서 그 메뉴로 이동합니다.";
  // 표 하단 합계: 보이는 행 합계(앞 N개일 때만) + 전체 합계. 안 팔린 메뉴 목록에는 없음
  const salesFoot = [];
  if (mode !== "unsold" && shown.length > 0) {
    const toNum = (v) => Number(String(v).replace(/[,원]/g, "")) || 0;
    const footRow = (label, list) => {
      const cnt = list.reduce((sum, r) => sum + toNum(r.cnt), 0);
      const amt = list.reduce((sum, r) => sum + toNum(r.amt), 0);
      return {
        label,
        cnt: formatAiPrice(cnt),
        amt: `${formatAiAmount(amt)}원`,
        rate: totalAmt > 0 ? `${((amt / totalAmt) * 100).toFixed(1)}%` : "-",
      };
    };
    if (shown.length < total) {
      salesFoot.push(footRow(`앞 ${shown.length}개 합계`, shown));
      salesFoot.push(footRow(`전체 ${total}개 합계`, rows));
    } else {
      salesFoot.push(footRow("합계", rows));
    }
  }
  aiChatMessages.value.push({
    role: "assistant",
    content,
    salesRows: shown,
    salesFoot,
    salesUnsold: mode === "unsold",
    local: true,
  });
  // 다음 질문에서 '이 메뉴들 중'으로 이어받을 수 있게 이번 결과를 기억한다
  // ('TOP 5'처럼 개수를 정했으면 보여 준 그 메뉴들만, 아니면 표에 다 못 보여 준 것까지 전체)
  aiLastResultCodes.value = (limit > 0 ? shown : rows).map((r) => String(r.code));
  return `[매출] ${period} ${scope}${keywordText} ${mode}: ${total}건${
    shown.length > 0
      ? ` (${shown
          .slice(0, 5)
          .map((r) => `${r.name}${r.amt ? ` ${r.amt}` : ""}`)
          .join(", ")})`
      : ""
  } 조건=${condJson}`;
};

// 매출 요일·시간대 조건 도우미
const AI_SALES_TIME_MAX_DAYS = 14;
const AI_WEEKDAY_NAMES = ["", "월", "화", "수", "목", "금", "토", "일"];
// 이 대화에서 사용자가 정한 시간대 (예: { 런치: { from: "11:00", to: "14:00" } }). 새 대화에서 비움
const aiTimeBands = ref({});
// 'HH:mm' → 자정 기준 분 (0~1440). 형식이 틀리면 -1
const aiTimeToMinute = (time) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(time ?? "").trim());
  if (!m) return -1;
  const minutes = Number(m[1]) * 60 + Number(m[2]);
  return Number(m[2]) < 60 && minutes <= 1440 ? minutes : -1;
};
const describeAiWeekdays = (days) => {
  const key = days.join(",");
  if (key === "6,7") return "주말(토·일)";
  if (key === "1,2,3,4,5") return "평일(월~금)";
  return `${days.map((d) => AI_WEEKDAY_NAMES[d]).join("·")}요일`;
};
// AI 매출 매장 목록: PickStore 와 같은 세션 매장 목록 (매장코드 0 제외)
const getAiSalesStoreList = () =>
  (store.state.storeCd || [])
    .map(normalizeStoreOption)
    .filter((s) => s && String(s.lngStoreCode) !== "0")
    .map((s) => ({ code: String(s.lngStoreCode), name: s.strName || String(s.lngStoreCode) }));
// 말한 매장명으로 매장 찾기: 이름·코드가 같으면 그 매장, 아니면 '점'을 뺀 말이 이름에 들어 있는 매장
// (그중 그 말로 끝나는 매장을 우선. 예: '송파점' → 'OO 송파점')
const aiStoreKey = (v) => normAiText(v).replace(/[()[\]]/g, "");
const findAiSalesStore = (word, list) => {
  const q = aiStoreKey(word);
  if (!q) return [];
  const exact = list.filter((s) => aiStoreKey(s.name) === q || s.code === String(word).trim());
  if (exact.length > 0) return exact;
  const base = q.replace(/점$/, "");
  if (!base) return [];
  const hits = list.filter((s) => aiStoreKey(s.name).includes(base));
  const tail = hits.filter((s) => aiStoreKey(s.name).replace(/점$/, "").endsWith(base));
  return tail.length > 0 ? tail : hits;
};
const describeAiRanges = (ranges) =>
  ranges.map((r) => `${String(r.name || "").trim() ? `${String(r.name).trim()} ` : ""}${r.from}~${r.to}`).join(", ");

// 요일별·시간별·시간대 구간별 합계 표 (구성비는 표 안 합계 대비)
const showAiSalesBreakdown = ({ groupBy, weekdays, ranges, salesByCode, byQty, headText, condJson }) => {
  const get = (key) => salesByCode.get(String(key)) || { cnt: 0, amt: 0 };
  let label;
  let rows;
  if (groupBy === "weekday") {
    label = "요일";
    rows = (weekdays.length > 0 ? weekdays : [1, 2, 3, 4, 5, 6, 7]).map((d) => ({
      key: String(d),
      name: `${AI_WEEKDAY_NAMES[d]}요일`,
      ...get(d),
    }));
  } else if (groupBy === "hour") {
    label = "시간";
    rows = [...salesByCode.keys()]
      .map(Number)
      .sort((a, b) => a - b)
      .map((h) => ({ key: String(h), name: `${h}시`, ...get(h) }));
  } else {
    label = "시간대";
    rows = ranges.map((r, idx) => ({
      key: String(idx + 1),
      name: `${String(r.name || "").trim() || `구간 ${idx + 1}`} (${r.from}~${r.to})`,
      ...get(idx + 1),
    }));
  }
  const sumCnt = rows.reduce((sum, r) => sum + r.cnt, 0);
  const sumAmt = rows.reduce((sum, r) => sum + r.amt, 0);
  // 가장 많이 팔린 구분 (판매수량 기준을 물었으면 수량, 아니면 실매출)
  const peak = rows.reduce((best, r) => (!best || (byQty ? r.cnt > best.cnt : r.amt > best.amt) ? r : best), null);
  const content =
    sumCnt === 0 && sumAmt === 0
      ? `${headText} 판매 내역이 없습니다.`
      : `${headText} ${label}별 매출입니다. 수량 ${formatAiPrice(sumCnt)}개, 실매출 ${formatAiAmount(sumAmt)}원.` +
        (peak && rows.length > 1
          ? ` ${byQty ? "판매수량" : "실매출"} 기준으로 가장 많이 팔린 ${label}는 ${peak.name}입니다.`
          : "");
  aiChatMessages.value.push({
    role: "assistant",
    content,
    breakdownLabel: label,
    breakdownRows: rows.map((r) => ({
      key: r.key,
      name: r.name,
      cnt: formatAiPrice(r.cnt),
      amt: `${formatAiAmount(r.amt)}원`,
      rate: sumAmt > 0 ? `${((r.amt / sumAmt) * 100).toFixed(1)}%` : "-",
      peak: peak && rows.length > 1 && r.key === peak.key,
    })),
    local: true,
  });
  return `[매출 ${label}별] ${headText}: ${rows
    .map((r) => `${r.name} ${formatAiPrice(r.cnt)}개 ${formatAiAmount(r.amt)}원`)
    .join(", ")} 조건=${condJson}`;
};

// 분류 목록: 대분류별 소분류를 표로 (메뉴 수는 조회된 메뉴 목록 기준)
const showAiGroups = (cond) => {
  const onlyMain = String(cond.mainGroup ?? "");
  const mains = (MenuGroup.value || []).filter((m) => !onlyMain || String(m.GroupCd) === onlyMain);
  const menus = aiMenuRows();
  const rows = [];
  let subCount = 0;
  mains.forEach((m) => {
    const mainCode = String(m.GroupCd);
    const subs = (SubMenuGroup.value || []).filter((s) => String(s.sublngMajor) === mainCode);
    subCount += subs.length;
    const mainText = `[${mainCode}] ${m.majorGroupNm}`;
    if (subs.length === 0) {
      rows.push({ key: mainCode, main: mainText, span: 1, sub: "소분류 없음", cnt: "-" });
      return;
    }
    subs.forEach((s, idx) => {
      const subCode = String(s.GroupCd);
      rows.push({
        key: `${mainCode}-${subCode}`,
        main: mainText,
        span: idx === 0 ? subs.length : 0,
        sub: `[${subCode}] ${s.subGroupNm}`,
        cnt: menus.filter(
          (r) => String(r.lngMainGroup) === mainCode && String(r.lngSubGroup) === subCode
        ).length,
      });
    });
  });
  const content =
    mains.length === 0
      ? isCommonMenuReadOnly.value
        ? "등록된 대분류가 없습니다. 대그룹 코드 등록 화면에서 먼저 등록해 주세요."
        : "등록된 대분류가 없습니다. '○○ 대분류 만들어 줘'처럼 말씀하시면 새로 만들 수 있습니다."
      : `대분류 ${mains.length}개, 소분류 ${subCount}개입니다. ${isCommonMenuReadOnly.value ? "원하는 분류가 없으면 대그룹 코드 등록 화면에서 먼저 등록해 주세요." : "원하는 분류가 없으면 '○○ 대분류 만들어 줘'처럼 말씀하시면 새로 만들 수 있습니다."}`;
  aiChatMessages.value.push({ role: "assistant", content, groupRows: rows, local: true });
  return `[분류] 대분류 ${mains.length}개, 소분류 ${subCount}개`;
};

// 메뉴 목록 통계: '전부 과세야?' 같은 질문에 AI가 답할 수 있게 chatAssist 로 함께 보낸다 (메뉴 목록 자체는 보내지 않음)
const buildAiMenuStats = () => {
  const menus = aiMenuRows();
  // 이 대화에서 사용자가 정한 시간대 (AI가 '런치'를 다시 묻지 않도록)
  const timeBands = Object.entries(aiTimeBands.value).map(([name, r]) => ({ name, from: r.from, to: r.to }));
  // readOnly: 메뉴 작업 권한이 없는 계정(매장 계정 + 공통 메뉴) — AI가 등록·수정 방법을 안내하지 않게 한다
  const readOnly = isCommonMenuReadOnly.value;
  if (menus.length === 0) return JSON.stringify({ total: 0, timeBands, readOnly });
  const priced = menus.map((r) => ({ r, price: Number(r.lngPrice) || 0 }));
  const minItem = priced.reduce((a, b) => (b.price < a.price ? b : a));
  const maxItem = priced.reduce((a, b) => (b.price > a.price ? b : a));
  const byMain = {};
  menus.forEach((r) => {
    const name = aiMainName(r.lngMainGroup) || String(r.lngMainGroup);
    byMain[name] = (byMain[name] || 0) + 1;
  });
  const unused = menus.filter(isAiInactive).length;
  const taxFree = menus.filter((r) => String(r.lngTax) === "2").length;
  return JSON.stringify({
    total: menus.length,
    use: menus.length - unused,
    unused,
    tax: menus.length - taxFree,
    taxFree,
    zeroPrice: priced.filter((p) => p.price === 0).length,
    minPrice: { name: minItem.r.strName, code: String(minItem.r.lngCode), price: minItem.price },
    maxPrice: { name: maxItem.r.strName, code: String(maxItem.r.lngCode), price: maxItem.price },
    byMain,
    timeBands,
    readOnly,
  });
};

const AI_INFO_INTENTS = ["search", "sales", "groups", "faq", "other"];
// 조회·매출·분류·질문 응답을 화면에 보여 주고 대화 기록용 요약을 돌려준다 (수정·등록은 따로 처리)
const runAiInfoIntent = async (intent, data) => {
  if (intent === "search") return runAiSearch(data.SEARCH || {});
  if (intent === "sales") return runAiSales(data.SALES || {});
  if (intent === "groups") return showAiGroups(data.SEARCH || {});
  const reply =
    data.REPLY ||
    (isCommonMenuReadOnly.value
      ? "메뉴 조회·매출과 이 화면 사용법만 도와드릴 수 있어요."
      : "메뉴 등록·조회·수정·매출과 이 화면 사용법만 도와드릴 수 있어요.");
  pushAiChatLocal("assistant", reply, true);
  return reply;
};

// 수정할 수 있는 항목
const AI_EDIT_FIELDS = [
  { key: "strName", label: "메뉴명" },
  { key: "lngPrice", label: "판매가" },
  { key: "lngMainGroup", label: "대분류" },
  { key: "lngSubGroup", label: "소분류" },
  { key: "lngTax", label: "과세구분" },
  { key: "blnInactive", label: "사용여부" },
  { key: "lngKDS", label: "KDS출력" },
];
// KDS출력 값 (빈 값은 0으로 본다). AI 로 바꿀 수 있는 범위 0~99 (2026-12-24)
const AI_KDS_MAX = 99;
const aiKdsText = (v) => (String(v ?? "").trim() === "" || isNaN(Number(v)) ? "0" : String(Number(v)));
// 숫자 뒤 조사: 0·3·6 으로 끝나면 '으로', 그 밖에는 '로' (예: 1로, 3으로, 10으로)
const aiKdsTo = (n) => `${n}${/[036]$/.test(String(n)) ? "으로" : "로"}`;
const aiEditFieldText = (key, row) => {
  if (key === "lngPrice") return `${formatAiPrice(row.lngPrice)}원`;
  if (key === "lngMainGroup") return aiMainName(row.lngMainGroup) || String(row.lngMainGroup ?? "-");
  if (key === "lngSubGroup") {
    return aiSubName(row.lngMainGroup, row.lngSubGroup) || String(row.lngSubGroup ?? "-");
  }
  if (key === "lngTax") return String(row.lngTax) === "2" ? "면세" : "과세";
  if (key === "blnInactive") return isAiInactive(row) ? "미사용" : "사용";
  if (key === "lngKDS") return aiKdsText(row.lngKDS);
  return String(row[key] ?? "");
};

// 서버 EDIT 에서 바꿀 값만 꺼낸다 (빈 문자열·-1 은 바꾸지 않음)
const readAiEditChanges = (e) => {
  const c = {};
  if (String(e.strName ?? "").trim()) c.strName = String(e.strName).trim();
  // 지금 메뉴명 앞·뒤에 붙일 글자 (2026-12-09). 대상 메뉴가 정해지면 prepareAiEdit 가 메뉴명에 붙인다
  if (String(e.namePrefix ?? "").trim()) c.namePrefix = String(e.namePrefix);
  if (String(e.nameSuffix ?? "").trim()) c.nameSuffix = String(e.nameSuffix);
  const price = aiNum(e.lngPrice);
  if (price >= 0) c.lngPrice = String(Math.floor(price));
  if (e.lngMainGroup) c.lngMainGroup = String(e.lngMainGroup);
  if (e.lngSubGroup) c.lngSubGroup = String(e.lngSubGroup);
  if (e.lngTax === "0" || e.lngTax === "2") c.lngTax = e.lngTax;
  if (e.blnInactive === "0" || e.blnInactive === "1") c.blnInactive = e.blnInactive;
  const kds = aiNum(e.lngKDS);
  if (Number.isInteger(kds) && kds >= 0 && kds <= AI_KDS_MAX) c.lngKDS = String(kds);
  return c;
};

// 바꿀 항목만 말하고 새 값은 말하지 않은 항목 (예: '아메리카노 가격변경' → 판매가). 서버 EDIT.askFields (2026-12-07)
const readAiEditAsk = (e) =>
  (Array.isArray(e?.askFields) ? e.askFields : []).filter((k) => AI_EDIT_FIELDS.some((f) => f.key === k));
// '판매가를' / '메뉴명을'처럼 받침에 맞는 조사
const aiObjParticle = (word) => {
  const code = String(word).charCodeAt(String(word).length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0 ? "을" : "를";
};

// 대상 메뉴 찾기: 메뉴코드 일치 → 메뉴명(영문 메뉴명 포함) 일치 → 포함 순. 다른 표기(aliases)도 함께 찾는다
const findAiEditTargets = (target, aliases = []) => {
  const raw = String(target ?? "").trim();
  const t = normAiText(raw);
  if (!t) return [];
  const rows = aiMenuRows();
  const byCode = rows.filter((r) => String(r.lngCode) === raw);
  if (byCode.length > 0) return byCode;
  const terms = [t, ...aliases.map(normAiText).filter((a) => a && a !== t)];
  const exact = rows.filter((r) =>
    terms.some((term) => normAiText(r.strName) === term || normAiText(r.strNameE) === term)
  );
  if (exact.length > 0) return exact;
  return rows.filter((r) => aiMenuNameHit(r, terms));
};

// 화면에 저장하지 않은 변경(신규·수정·삭제 행, 이미지)이 있으면 수정 저장 때 함께 저장되므로 수정하지 않는다
const hasAiUnsavedChanges = () =>
  getMenuCodeRowIndicesToSave(updateRow.value, updateDeleteInsertrowIndex.value, confirmData.value).length +
    (updateDeleteInsertrowIndex.value.deleted?.length ?? 0) +
    (updateDeleteInsertrowIndex.value.created?.length ?? 0) +
    uploadImages.value.length >
  0;
// 막을 때 무엇이 남아 있는지 함께 알린다 (2026-12-31: 「저장하지 않은 변경」만 보고는 무엇인지 몰라 사용자가 멈춤, 로그 3889)
//  신규·수정 행은 메뉴코드·메뉴명(최대 3개, 넘으면 「외 n개」), 삭제 표시 행·올린 이미지는 개수
const aiEditBlockText = () => {
  const st = updateDeleteInsertrowIndex.value || {};
  const createdSet = new Set(st.created ?? []);
  const rows = updateRow.value || [];
  const idx = [...new Set([...getMenuCodeRowIndicesToSave(rows, st, confirmData.value), ...(st.created ?? [])])].sort((a, b) => a - b);
  const names = idx.map((i) => {
    const r = rows[i] || {};
    const code = String(r.lngCode ?? "").trim();
    const nm = String(r.strName ?? "").trim() || "메뉴명 없음";
    return `${createdSet.has(i) ? "새 행 " : ""}${code ? `[${code}] ` : ""}${nm}`;
  });
  const lines = [];
  if (names.length > 0) {
    lines.push(`• 추가·수정한 메뉴 ${names.length}개 : ${names.slice(0, 3).join(" / ")}${names.length > 3 ? ` 외 ${names.length - 3}개` : ""}`);
  }
  const del = st.deleted?.length ?? 0;
  if (del > 0) lines.push(`• 삭제 표시한 메뉴 ${del}개`);
  const img = uploadImages.value?.length ?? 0;
  if (img > 0) lines.push(`• 올리고 저장하지 않은 이미지 ${img}개`);
  return [
    "메뉴 목록에 저장하지 않은 변경이 있어 수정할 수 없습니다.",
    ...lines,
    "화면에서 [저장]하거나 다시 조회한 뒤 말씀해 주세요.",
  ].join("\n");
};

// 한 문장에 메뉴 여러 개를 수정해 달라고 한 경우: 두 번째 메뉴부터의 문장(AI 가 메뉴 하나씩으로 나눠 준 것)을 여기에 두고,
// 앞 메뉴를 저장·취소하면 그 문장을 하나씩 AI 로 다시 보낸다. 그래서 메뉴마다 첫 메뉴와 같은 확인을 거친다 (2026-12-09)
let aiEditQueue = [];
const runAiEditQueue = () => {
  if (aiEditQueue.length === 0) return;
  const next = aiEditQueue.shift();
  pushAiChatLocal(
    "assistant",
    `이어서 다음 메뉴를 수정합니다.${aiEditQueue.length > 0 ? ` (이 메뉴 뒤에 ${aiEditQueue.length}개 더 있습니다)` : ""}`,
    true
  );
  // 지금 처리 중인 입력이 끝난 뒤에 보낸다
  setTimeout(() => sendAiAssist(next, "", true), 0);
};

// 새 메뉴명이 오타·뜻 모를 글자로 보일 때 AI 가 준 확인 문장과 추천 글자 (2026-12-09)
//  has: 이번 요청에 메뉴명 변경이 있었는지. kind: 추천 글자가 메뉴명 전체(name)인지 앞·뒤에 붙일 글자(prefix·suffix)인지
let aiEditWarnIn = { has: false, warn: "", suggest: "", kind: "name" };
const readAiEditWarn = (e) => {
  const hasName = !!String(e?.strName ?? "").trim();
  const hasPre = !!String(e?.namePrefix ?? "").trim();
  const hasSuf = !!String(e?.nameSuffix ?? "").trim();
  return {
    has: hasName || hasPre || hasSuf,
    warn: String(e?.nameWarn ?? "").trim(),
    suggest: String(e?.nameSuggest ?? "").trim(),
    kind: hasName ? "name" : hasSuf ? "suffix" : hasPre ? "prefix" : "name",
  };
};
// 판매가가 지금 값과 크게 다를 때 확인 문장 (지금의 5배 이상·5분의 1 이하, 0원, 100원 미만)
const aiEditPriceWarn = (row, changes) => {
  if (changes.lngPrice === undefined) return "";
  const before = Number(row.lngPrice) || 0;
  const after = Number(changes.lngPrice) || 0;
  if (after === 0 && before > 0) return "판매가를 0원으로 바꿉니다. 맞는지 확인해 주세요.";
  if (after > 0 && after < 100) return `판매가 ${formatAiPrice(after)}원은 100원보다 작습니다. 맞는지 확인해 주세요.`;
  if (before > 0 && after >= before * 5) {
    return `판매가가 지금(${formatAiPrice(before)}원)의 ${Math.floor(after / before)}배입니다. 0을 더 넣지 않았는지 확인해 주세요.`;
  }
  if (before > 0 && after > 0 && after * 5 <= before) {
    return `판매가가 지금(${formatAiPrice(before)}원)의 ${Math.floor(before / after)}분의 1입니다. 0을 빠뜨리지 않았는지 확인해 주세요.`;
  }
  return "";
};

// ===== 품절 처리 (2026-12-09) =====
// 품절은 매장별로 저장한다(mstMenuSoldInfo). 매장의 품절 방식은 기존 화면과 같은 기준으로 판단한다.
//  1: 공통코드 367(품절매장유형 CJFW 비코너)에 있는 매장  → 코너 영업정보 설정 화면 방식
//  2: 공통코드 368(품절매장유형 일반매장)에 있는 매장     → 코너 영업정보 설정 화면 방식(소분류 기준)
//  9: 메뉴품절관리 화면(테이블포스·QR ORDER) 목록에 있는 메뉴
//  0: 그 밖에 코너가 있는 매장(푸드코트)                  → 코너 영업정보 설정 화면 방식
const AI_SOLD_STATUS = { sale: "0", today: "1", keep: "2", hide: "4" };
const aiSoldLabel = (v) => ({ 0: "판매중", 1: "당일품절", 2: "계속품절", 4: "미노출" }[Number(v)] ?? `상태 ${v}`);
const AI_SOLD_MODE_TEXT = {
  0: "코너 사용 매장",
  1: "코너 미적용 매장",
  2: "일반 매장(소분류 기준)",
  9: "테이블포스·QR ORDER 매장",
};
const aiSoldVuex = aiSoldUseStore();
const aiSoldUser = () => aiSoldVuex.state.userData || {};
// 품절을 저장할 매장: 화면에서 고른 매장, 없으면(공통 메뉴 등) 매장 계정의 본인 매장
const aiSoldStoreCd = () => {
  const s = String(nowStoreCd.value ?? "");
  if (!["", "-1", "0"].includes(s)) return s;
  const u = aiSoldUser();
  const pos = String(u.lngPosition ?? "");
  if (String(u.lngPositionType) !== "1" && !["", "-1", "0"].includes(pos)) return pos;
  // 화면에 매장 선택이 없으면(도우미 창 등) 사용자가 말한 매장 이름으로 정한다. 한 번 정한 매장은 다른 매장을 말할 때까지 쓴다
  // 돌아가기 버튼 글자('매장 다시 선택' 등)는 매장 이름으로 보지 않는다
  const lastText = aiSoldLastUserText();
  const said = Object.values(AI_KEY_BACK_LABEL).includes(lastText) ? [] : aiSoldMatchStores(lastText);
  if (said.length === 1) aiSoldNamedStore = said[0];
  if (aiSoldNamedStore) return String(aiSoldNamedStore.code);
  // 이 계정이 볼 수 있는 매장이 하나뿐이면(매장 계정) 묻지 않고 그 매장으로 한다 (2026-12-09)
  const only = aiSoldStoreList();
  return only.length === 1 ? String(only[0].code) : "";
};
// 이 계정이 볼 수 있는 매장 목록 [{ code, name }] (화면에 매장 선택이 없을 때 매장 이름으로 찾는 데 쓴다)
const aiSoldStoreListRaw = () => [];
const aiSoldStoreList = () =>
  aiSoldStoreListRaw().filter((x) => !["", "-1", "0"].includes(String(x?.code ?? "")) && String(x?.name ?? "").trim());
let aiSoldNamedStore = null;
// 메뉴 이름을 물어 둔 일 (2026-12-09): { kind: 'sold', status } 또는 { kind: 'key', want }. 다음 입력 한 번에만 쓴다
let aiNameWait = null;
// 방금 다룬 메뉴 하나 (2026-12-10): '이 메뉴 배치', '이 메뉴 품절'처럼 가리키는 말에 쓴다
let aiLastMenu = null;
const aiUseLastMenu = (edit) => {
  if (!aiLastMenu || (Array.isArray(edit?.keyCodes) && edit.keyCodes.length > 0)) return edit;
  const t = String(edit?.target ?? "").replace(/\s+/g, "");
  const pointing = /(이|그|방금|해당|위)\s*(메뉴|매뉴|거|것)/.test(aiSoldLastUserText());
  if (/^(이|그|방금|해당|위)(메뉴|매뉴|거|것)$/.test(t) || (!t && pointing)) return { ...edit, target: String(aiLastMenu.code), targetAliases: [] };
  return edit;
};
// 한글을 자모로 풀어 쓴 글자 (오타 비교용: '깁'과 '김'은 받침 하나만 다르다)
const aiJamo = (v) =>
  [...normAiText(v)]
    .map((ch) => {
      const c = ch.charCodeAt(0) - 0xac00;
      if (c < 0 || c > 11171) return ch;
      const jong = c % 28;
      return String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor((c % 588) / 28)) + (jong ? String.fromCharCode(0x11a7 + jong) : "");
    })
    .join("");
const aiEditDist = (a, b) => {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
};
// 이름이 한두 글자 다른 메뉴 (가까운 순서, 최대 5개). only: 이 메뉴코드 안에서만 찾는다
const aiNearMenus = (target, only) => {
  const raw = normAiText(target);
  const t = aiJamo(raw);
  if (raw.length < 2 || /^\d+$/.test(raw)) return [];
  const limit = Math.max(1, Math.floor(t.length * 0.2));
  const scored = [];
  aiMenuRows().forEach((r) => {
    if (only && !only.has(String(r.lngCode))) return;
    const n = aiJamo(r.strName);
    if (!n) return;
    let d = aiEditDist(t, n);
    // 긴 메뉴명 안에 들어 있는 말이 한두 글자 다른 경우 (세 글자 이상일 때만)
    if (d > limit && raw.length >= 3 && n.length > t.length) {
      for (let i = 0; i + t.length <= n.length && d > limit; i++) d = Math.min(d, aiEditDist(t, n.slice(i, i + t.length)) + 0.5);
    }
    if (d <= limit + 0.5) scored.push({ r, d });
  });
  return scored
    .sort((a, b) => a.d - b.d)
    .slice(0, 5)
    .map((x) => x.r);
};
// 그 말로 메뉴를 찾을 수 있는지 (같은 이름·들어 있는 이름·한두 글자 다른 이름)
const aiNameResolves = (text) => findAiEditTargets(text, []).length > 0 || aiNearMenus(text).length > 0;
// 메뉴를 찾지 못했을 때: 하던 일(품절·메뉴키)을 기억해 두고, 비슷한 이름이 있으면 고르게 한다. 고르게 했으면 true
const aiAskNearMenu = (edit, storeCd, only) => {
  const keyAct = String(edit?.keyAction ?? "").trim();
  const st = String(edit?.soldStatus ?? "").trim();
  aiNameWait = keyAct ? { kind: "key", want: /^(add|remove|show)$/.test(keyAct) ? keyAct : "show" } : { kind: "sold", status: st || "ask" };
  const near = aiNearMenus(edit?.target, only);
  if (near.length === 0) return false;
  aiSoldPickCtx = { kind: "menu", edit, rows: near, storeCd };
  aiSoldPickSeq.value += 1;
  aiChatStep.value = "soldPick";
  aiChatMessages.value.push({
    role: "assistant",
    content: `'${edit.target}' 메뉴를 찾지 못했습니다. 혹시 아래 메뉴를 말씀하신 건가요? 맞는 메뉴를 골라 주세요.`,
    soldPick: near.map((r) => ({ key: `m${r.lngCode}`, label: `[${r.lngCode}] ${r.strName}`, row: r })),
    soldSeq: aiSoldPickSeq.value,
    soldStore: aiSoldStorePrefix(storeCd),
    local: true,
  });
  scrollAiChatLog();
  focusAiChatInput();
  return true;
};
// 확인 표의 변경 후 값이 판매상태 이름인지 (판매상태는 빨강으로 보여 준다, 2026-12-09)
const splitAiSoldStatus = (content) =>
  aiBreakLines(content)
    .split(/('(?:판매중|당일품절|계속품절|미노출)')/)
    .filter((t) => t !== "")
    .map((t) => ({ text: t, key: /^'(판매중|당일품절|계속품절|미노출)'$/.test(t) }));
const aiSoldIsLabel = (v) => ["판매중", "당일품절", "계속품절", "미노출"].includes(String(v ?? "").trim());
// 저장에 넘기는 사용자 번호. 모바일 로그인의 사용자 정보는 항목 이름이 달라(USER_NO) 값이 빠진 채 호출되어 저장이 실패했다 (2026-12-09)
const aiSoldUserNo = () => { const u = aiSoldUser(); return String(u.lngSequence ?? u.USER_NO ?? ""); };
// 코너 목록 조회에 넘기는 계정 구분 (1 = 본사). 모바일 로그인은 사용자 정보에 이 값이 없어 값이 빠진 채 호출되어 실패했다 (2026-12-09)
const aiSoldPosType = (u) => u?.lngPositionType ?? (isStoreAccountUser.value ? 0 : 1);
// 실패한 호출 이름 (오류 문구에 붙여 어느 조회가 실패했는지 알 수 있게, 2026-12-09)
const aiErrWhere = (error) => {
  const url = String(error?.config?.url ?? "");
  const name = url.split("?")[0].split("/").filter(Boolean).pop() || "";
  return name ? ` · ${name}` : "";
};
// 이름만 답한 말인지 (질문·다른 요청·취소는 아니다)
const aiIsBareName = (text) => {
  const t = String(text ?? "").trim();
  return t.length > 0 && t.length <= 20 && !/[?？]/.test(t) && !/(뭐|무엇|어떻게|왜|취소|그만|알려|보여|찾아|조회|검색|매출|등록|끝)/.test(t);
};
const aiSoldStoreName = (storeCd) => {
  const hit = aiSoldStoreList().find((x) => String(x.code) === String(storeCd));
  return hit ? String(hit.name ?? "") : "";
};
const aiSoldLastUserText = () => {
  const users = aiChatMessages.value.filter((m) => m.role === "user");
  return String(users[users.length - 1]?.content ?? "");
};
// 말에 들어 있는 매장: 매장 이름 전체가 들어 있으면 그 매장, 없으면 이름의 일부(예: '강남점' → '데모 강남점')가 낱말로 들어 있는 매장들
const aiSoldMatchStores = (text) => {
  const raw = String(text ?? "").trim();
  const flat = raw.replace(/\s+/g, "");
  if (!flat) return [];
  const stores = aiSoldStoreList();
  const full = stores.filter((x) => {
    const name = String(x.name).replace(/\s+/g, "");
    return name.length >= 2 && flat.includes(name);
  });
  if (full.length > 0) return full;
  const words = raw.split(/\s+/).filter((w) => w.length >= 2);
  return stores.filter((x) => {
    const name = String(x.name).replace(/\s+/g, "");
    return words.some((w) => name.includes(w));
  });
};
const aiSoldNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
// 그 메뉴의 매장 품절 방식과 지금 판매상태를 찾는다. 품절 대상 목록에 없으면 found=false
const aiSoldLookup = async (storeCd, row) => {
  const code = String(row.lngCode);
  const name = String(row.strName ?? "");
  const [r1, r2] = await Promise.all([aiSoldCommonList(367), aiSoldCommonList(368)]);
  const has = (r) => (r?.data?.List || []).some((i) => String(i.strDCode) === String(storeCd));
  const listed = has(r1) ? 1 : has(r2) ? 2 : -1;
  const inList = (list, codeKey, stsKey) => {
    const hit = (list || []).find((i) => String(i[codeKey]) === code);
    return hit ? { found: true, before: aiSoldNum(hit[stsKey]) } : null;
  };
  if (listed === 2) {
    const res = await aiSoldMenuList(groupCd.value, storeCd, row.lngSubGroup, name, 9, 2);
    return { mode: 2, ...(inList(res?.data?.List, "lngMenuCode", "lngStkStsType") || { found: false }) };
  }
  if (listed === -1) {
    // 메뉴품절관리 화면(테이블포스·QR ORDER) 목록에 있는지 먼저 본다
    try {
      const tp = await aiSoldTpList(groupCd.value, storeCd, 0, 0, 9, name);
      const hit = inList(tp?.data?.MenuList, "MENU_CD", "MENU_STS");
      if (hit) return { mode: 9, ...hit };
    } catch (e) {
      // 그 목록을 못 읽으면 코너 기준으로 이어서 찾는다
    }
  }
  const u = aiSoldUser();
  const sort = listed === 1 ? 1 : 0;
  const cornerRes = await aiSoldCornerList(groupCd.value, aiSoldPosType(u), storeCd, u.lngSuperAttrCd ?? 0, sort);
  const corners = cornerRes?.data?.List || [];
  for (const c of corners.slice(0, 40)) {
    const cornerCd = c.lngCornerCD ?? c.lngCornerCd ?? c.CornerCD;
    if (cornerCd === undefined || cornerCd === null) continue;
    const res = await aiSoldMenuList(groupCd.value, storeCd, cornerCd, name, 9, sort);
    const hit = inList(res?.data?.List, "lngMenuCode", "lngStkStsType");
    if (hit) return { mode: sort, corner: String(c.strCornerNM ?? ""), ...hit };
  }
  return { mode: listed === 1 ? 1 : corners.length > 0 ? 0 : 9, found: false };
};
// 그 매장에서 품절 처리할 수 있는 메뉴 전체와 지금 판매상태 (매장 방식에 맞는 기존 조회를 쓴다)
const aiSoldFetchAll = async (storeCd) => {
  const [r1, r2] = await Promise.all([aiSoldCommonList(367), aiSoldCommonList(368)]);
  const has = (r) => (r?.data?.List || []).some((i) => String(i.strDCode) === String(storeCd));
  const listed = has(r1) ? 1 : has(r2) ? 2 : -1;
  if (listed === -1) {
    try {
      const tp = await aiSoldTpList(groupCd.value, storeCd, 0, 0, 9, "");
      const list = tp?.data?.MenuList || [];
      if (list.length > 0) {
        return {
          mode: 9,
          items: list.map((i) => ({ code: String(i.MENU_CD), name: String(i.MENU_NM ?? ""), status: aiSoldNum(i.MENU_STS), group: "" })),
        };
      }
    } catch (e) {
      // 그 목록을 못 읽으면 코너 기준으로 이어서 찾는다
    }
  }
  const u = aiSoldUser();
  const sort = listed === 2 ? 2 : listed === 1 ? 1 : 0;
  const cornerRes = await aiSoldCornerList(groupCd.value, aiSoldPosType(u), storeCd, u.lngSuperAttrCd ?? 0, sort);
  const corners = (cornerRes?.data?.List || []).slice(0, 60);
  const items = [];
  const seen = new Set();
  for (let i = 0; i < corners.length; i += 6) {
    const part = await Promise.all(
      corners.slice(i, i + 6).map((c) =>
        aiSoldMenuList(groupCd.value, storeCd, c.lngCornerCD, "", 9, sort).then((res) => ({ c, list: res?.data?.List || [] }))
      )
    );
    part.forEach(({ c, list }) =>
      list.forEach((m) => {
        const code = String(m.lngMenuCode);
        if (seen.has(code)) return;
        seen.add(code);
        items.push({ code, name: String(m.strMenuName ?? ""), status: aiSoldNum(m.lngStkStsType), group: String(c.strCornerNM ?? "") });
      })
    );
  }
  return { mode: listed === -1 ? (corners.length > 0 ? 0 : 9) : listed, items };
};
// 품절 목록 보여 주기: all=false 면 지금 품절·미노출인 메뉴만
// 글자가 순서대로 모두 들어 있는지 (두 글자 이상)
const aiSoldLooseHit = (name, key) => {
  if (key.length < 2) return false;
  let at = 0;
  for (const ch of key) {
    at = name.indexOf(ch, at);
    if (at < 0) return false;
    at += 1;
  }
  return true;
};
const showAiSoldList = (storeCd, keyword, onlySold, aliases = []) => {
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  aiSoldFetchAll(storeCd)
    .then(({ items }) => {
      aiChatLoading.value = false;
      const key = String(keyword ?? "").replace(/\s+/g, "");
      let rows = key ? items.filter((i) => i.name.replace(/\s+/g, "").includes(key) || i.code === key) : items;
      // 같은 말이 들어간 메뉴가 없으면 비슷한 이름(다른 표기, 글자가 순서대로 들어 있는 이름)을 찾는다. 예: '김치나베' → '김치카츠나베'
      // 다른 표기(예: '라떼' → 'Latte')로 메뉴 목록에서 찾은 메뉴가 품절 대상에 있으면 그 메뉴로 본다 (2026-12-10)
      if (key && rows.length === 0) {
        const codes = new Set(findAiEditTargets(keyword, aliases || []).map((r) => String(r.lngCode)));
        rows = items.filter((x) => codes.has(x.code));
      }
      let similar = false;
      if (key && rows.length === 0) {
        const alts = (aliases || []).map((a) => String(a ?? "").replace(/\s+/g, "")).filter((a) => a.length >= 2);
        rows = items.filter((i) => {
          const name = i.name.replace(/\s+/g, "");
          return alts.some((a) => name.includes(a)) || aiSoldLooseHit(name, key);
        });
        similar = rows.length > 0;
      }
      const storeName = aiSoldStoreName(storeCd);
      const where = storeName ? `${storeName}의 ` : "";
      // 한두 글자 다른 이름이 품절 대상에 있으면 그 메뉴인지 묻는다 (2026-12-10)
      if (rows.length === 0 && key) {
        const nearEdit = { target: String(keyword), targetAliases: [], targetExcept: [], soldStatus: onlySold ? "listSold" : "list", soldScope: "menu", keyAction: "", keyScreen: "" };
        aiEditPending.value = null;
        if (aiAskNearMenu(nearEdit, storeCd, new Set(items.map((x) => x.code)))) return;
      }
      if (rows.length === 0) {
        endAiSold(
          key
            ? `${where}품절 처리 대상에 '${keyword}' 메뉴가 없습니다. 품절은 포스 메뉴키나 테이블포스 분류에 배치된 메뉴만 처리할 수 있습니다.`
            : `${where}품절 처리할 수 있는 메뉴가 없습니다. 품절은 포스 메뉴키나 테이블포스 분류에 배치된 메뉴만 처리할 수 있습니다.`
        );
        return;
      }
      const line = (i) => `- [${i.code}] ${i.name}: ${aiSoldLabel(i.status)}`;
      const off = rows.filter((i) => i.status !== 0);
      const on = rows.filter((i) => i.status === 0);
      aiSoldLastList = { storeCd, codes: (onlySold || (!key && off.length > 0) ? off : rows).map((i) => i.code) };
      let excelRows = null; // 여러 메뉴 목록이면 전체를 엑셀로 받을 수 있게 한다 (2026-12-17)
      let text = similar ? `'${keyword}'와(과) 이름이 같은 메뉴는 없어 비슷한 메뉴를 보여 드립니다.\n` : "";
      if (key && rows.length <= 15) {
        // 메뉴 이름으로 물은 경우: 그 메뉴의 지금 상태를 먼저 한 문장으로 답한다
        const exact = rows.find((i) => i.name.replace(/\s+/g, "") === key || i.code === key);
        if (exact) {
          text += `${where}'${exact.name}'은(는) 지금 '${aiSoldLabel(exact.status)}' 상태입니다.\n`;
        }
        const others = rows.filter((i) => i !== exact);
        if (others.length > 0) {
          text += `\n${exact ? "이름이 비슷한 다른 메뉴" : `${where}'${keyword}' 메뉴`} ${others.length}개\n` + others.map(line).join("\n") + "\n";
        }
        // 메뉴 하나가 정해졌으면 말로 다시 시키지 않고 바꿀 상태를 바로 고르게 한다 (2026-12-09)
        if (exact) {
          aiLastMenu = { code: String(exact.code), name: String(exact.name) };
          aiEditPending.value = null;
          askAiSoldStatus(
            text + `
[${exact.code}] ${exact.name} 메뉴의 상태를 바꾸려면 아래에서 골라 주세요.`,
            { edit: { target: String(exact.code), targetAliases: [], targetExcept: [], soldStatus: "", soldScope: "menu", keyAction: "", keyScreen: "" } },
            exact.status !== 0,
            storeCd
          );
          return;
        }
        const pick = exact || rows[0];
        text +=
          pick.status === 0
            ? `\n품절로 바꾸려면 '${pick.name} 오늘 품절'처럼 말씀해 주세요.`
            : `\n다시 판매하려면 '${pick.name} 품절 풀어줘'라고 말씀해 주세요.`;
      } else {
        // 품절(당일품절·계속품절)과 미노출을 나누어 보여 준다 (2026-12-17)
        const soldOut = off.filter((i) => i.status !== 4);
        const hidden = off.filter((i) => i.status === 4);
        text += `${where}${key ? `'${keyword}' 메뉴 가운데 ` : ""}품절 처리할 수 있는 메뉴는 ${rows.length}개입니다.\n- 품절 : ${soldOut.length}개\n- 미노출 : ${hidden.length}개\n- 판매중 : ${on.length}개\n`;
        const part = (title, list) =>
          list.length > 0 ? `\n${title} ${list.length}개\n` + list.slice(0, 40).map(line).join("\n") + (list.length > 40 ? `\n… 외 ${list.length - 40}개` : "") + "\n" : "";
        text += part("지금 품절인 메뉴", soldOut) + part("지금 미노출인 메뉴", hidden);
        if (!onlySold) {
          const max = 30;
          text +=
            `\n판매중인 메뉴 ${on.length}개\n` +
            on.slice(0, max).map((i) => `- [${i.code}] ${i.name}`).join("\n") +
            (on.length > max ? `\n… 외 ${on.length - max}개 (메뉴 이름으로 좁혀 보세요. 예: '카츠 품절 가능한 메뉴')` : "") +
            "\n";
        }
        text += `\n메뉴명이나 메뉴코드로 말씀하시면 바로 처리합니다. 예: '${(on[0] || rows[0]).name} 오늘 품절'`;
        excelRows = rows;
      }
      endAiSold(
        text,
        excelRows
          ? { soldExcel: { store: storeName, rows: excelRows.map((i) => ({ code: i.code, name: i.name, state: aiSoldLabel(i.status) })) } }
          : undefined
      );
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`품절 목록을 조회하지 못했습니다. (${error?.message || "오류"}) 잠시 후 다시 말씀해 주세요.`);
    });
  return `[품절 목록] ${onlySold ? "지금 품절·미노출 메뉴" : "품절 처리할 수 있는 메뉴"} 조회${keyword ? ` (${keyword})` : ""}`;
};
// 방금 보여 준 품절 목록 (매장·찾은 말). '모두 판매 상태로'처럼 목록 전체를 가리키는 말에 쓴다
let aiSoldLastList = null;
const AI_SOLD_BULK_MAX = 30;
// 품절 목록 전체를 엑셀로 받는다 (메뉴코드·메뉴명·판매상태)
const downloadAiSoldExcel = (msg) => {
  const info = msg?.soldExcel;
  if (!info || !Array.isArray(info.rows) || info.rows.length === 0) return;
  const font = { name: "맑은 고딕", sz: 10 };
  const head = ["메뉴코드", "메뉴명", "판매상태"].map((v) => ({
    v,
    t: "s",
    s: { font: { ...font, bold: true }, fill: { fgColor: { rgb: "E2E8F0" } }, alignment: { horizontal: "center" } },
  }));
  const body = info.rows.map((r) => [
    { v: String(r.code), t: "s", s: { font } },
    { v: String(r.name), t: "s", s: { font } },
    { v: String(r.state), t: "s", s: { font, alignment: { horizontal: "center" } } },
  ]);
  const ws = xlsxUtils.aoa_to_sheet([head, ...body]);
  ws["!cols"] = [{ wch: 14 }, { wch: 40 }, { wch: 12 }];
  const wb = xlsxUtils.book_new();
  xlsxUtils.book_append_sheet(wb, ws, "품절 대상 메뉴");
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const store = String(info.store || "").replace(/[\\/:*?"<>|]/g, "").trim();
  xlsxWriteFile(wb, `품절대상메뉴_${store ? store + "_" : ""}${ymd}.xlsx`);
};
// 지금 판매상태로 메뉴를 골라 한 번에 바꾼다 ('현재 계속품절 메뉴를 오늘만 품절로', 2026-12-17)
//  그 매장에서 지금 그 상태인 메뉴를 찾아 방금 목록으로 삼고, 목록 전체 바꾸기와 같은 확인 표를 거친다
const startAiSoldFrom = (storeCd, from, status) => {
  const fromNum = aiSoldNum(AI_SOLD_STATUS[from]);
  const fromLabel = aiSoldLabel(fromNum);
  if (AI_SOLD_STATUS[status] && aiSoldNum(AI_SOLD_STATUS[status]) === fromNum) {
    pushAiChatLocal("assistant", `지금 '${fromLabel}' 상태인 메뉴를 같은 '${fromLabel}' 상태로 바꾸는 요청이라 바꿀 내용이 없습니다.`, true);
    return `[품절] 지금 상태와 바꿀 상태가 같아 처리하지 않음 (${fromLabel})`;
  }
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  aiSoldFetchAll(storeCd)
    .then(({ items }) => {
      aiChatLoading.value = false;
      const hit = items.filter((i) => i.status === fromNum);
      const storeName = aiSoldStoreName(storeCd);
      if (hit.length === 0) {
        endAiSold(`${storeName ? `${storeName}에 ` : ""}지금 '${fromLabel}' 상태인 메뉴가 없습니다. 바꿀 내용이 없습니다.`);
        return;
      }
      aiSoldLastList = { storeCd, codes: hit.map((i) => i.code) };
      startAiSoldBulk(storeCd, status);
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`판매상태를 확인하지 못했습니다. (${error?.message || "오류"}) 잠시 후 다시 말씀해 주세요.`);
    });
  return `[품절 준비] 지금 '${fromLabel}' 상태인 메뉴 전체${AI_SOLD_STATUS[status] ? ` → ${aiSoldLabel(aiSoldNum(AI_SOLD_STATUS[status]))}` : ""}`;
};
// 방금 목록의 메뉴들을 한 번에 바꾼다: 지금 상태를 다시 조회해 바뀌는 메뉴만 확인 표에 넣는다
const startAiSoldBulk = (storeCd, status) => {
  const last = aiSoldLastList;
  if (!last || last.storeCd !== storeCd) {
    pushAiChatLocal("assistant", "먼저 '품절 현황'처럼 말씀해 목록을 본 뒤, '모두 판매 상태로'처럼 말씀해 주세요.", true);
    return "[품절] 앞에서 본 목록이 없어 처리하지 않음";
  }
  if (!AI_SOLD_STATUS[status]) {
    askAiSoldStatus(`메뉴 ${last.codes.length}개를 어떤 상태로 바꿀까요? 아래에서 골라 주세요.`, { bulk: true, storeCd }, true, storeCd);
    return "[품절 준비] 목록 전체: 바꿀 상태 답 대기";
  }
  const after = aiSoldNum(AI_SOLD_STATUS[status]);
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  const seq = ++aiEditSeq;
  aiSoldFetchAll(storeCd)
    .then(({ mode, items }) => {
      aiChatLoading.value = false;
      const codes = new Set(last.codes);
      // 판매중으로 되돌리기는 목록에서 품절·미노출인 메뉴만, 그 밖에는 목록의 메뉴 가운데 상태가 달라지는 메뉴
      const targets = items.filter((i) => codes.has(i.code) && i.status !== after);
      if (targets.length === 0) {
        endAiSold(`방금 목록의 메뉴는 모두 이미 '${aiSoldLabel(after)}' 상태입니다. 바꿀 내용이 없습니다.`);
        return;
      }
      if (targets.length > AI_SOLD_BULK_MAX) {
        endAiSold(
          `바꿀 메뉴가 ${targets.length}개입니다. 한 번에 ${AI_SOLD_BULK_MAX}개까지만 바꿀 수 있습니다. 메뉴 이름으로 목록을 좁힌 뒤 다시 말씀해 주세요. 예: '카츠 품절 현황'`
        );
        return;
      }
      const storeName = aiSoldStoreName(storeCd);
      aiEditPending.value = {
        seq,
        row: { lngCode: "", strName: `메뉴 ${targets.length}개` },
        changes: {},
        sold: { storeCd, mode, after, items: targets },
      };
      const warns = [];
      if (after === 4) warns.push("확인: 미노출로 바꾸면 주문 화면에 이 메뉴들이 보이지 않습니다.");
      if (after === 1 || after === 2) warns.push(`확인: 메뉴 ${targets.length}개를 한 번에 품절로 바꿉니다.`);
      aiChatMessages.value.push({
        role: "assistant",
        content: `${storeName ? `${storeName}의 ` : ""}메뉴 ${targets.length}개의 판매상태를 아래와 같이 바꿉니다. 수정 저장을 누르면 모두 바로 저장됩니다.`,
        editRows: targets.map((i) => ({ label: `[${i.code}] ${i.name}`, before: aiSoldLabel(i.status), after: aiSoldLabel(after) })),
        editWarns: warns,
        editSeq: seq,
        local: true,
      });
      aiChatStep.value = "editConfirm";
      scrollAiChatLog();
      focusAiChatInput();
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`판매상태를 확인하지 못했습니다. (${error?.message || "오류"}${aiErrWhere(error)}) 잠시 후 다시 말씀해 주세요.`);
    });
  return `[품절 확인 대기] 방금 목록의 메뉴 전체: 판매상태 → ${aiSoldLabel(after)}`;
};
// ===== 메뉴키(포스 화면 버튼): 이미 등록된 메뉴의 조회·추가·삭제 (2026-12-09) =====
// 추가는 고른 화면의 마지막 자리(매장의 포스 전체), 삭제는 매장의 포스 전체에서 그 메뉴 버튼만 지우고 자리는 빈칸으로 둔다
const AI_KEY_PICK_MAX = 40;
const AI_KEY_SAVE_MAX = 30;
// 포스번호가 이 값 이상이면 테이블포스·QR ORDER 용이라 메뉴키 조회·추가·삭제에서 뺀다 (2026-12-09 요청)
const AI_KEY_POS_LIMIT = 90;
const AI_KEY_SCOPE_NOTE = "포스·키오스크 메뉴키를 설정합니다. 테이블포스·QR오더 메뉴키는 각 설정 화면에서 따로 작업해 주세요.";
// 기기 목록 정리: 기기번호 1~89, 같은 구역·번호는 한 번만, 번호 순
const aiKeyCleanDevices = (res) => {
  const seen = new Set();
  return (res?.data?.pos || [])
    .filter((p) => {
      const no = Number(p.lngCode);
      const key = `${p.lngAreaCode}|${p.lngCode}`;
      if (!(no > 0 && no < AI_KEY_POS_LIMIT) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Number(a.lngCode) - Number(b.lngCode));
};
// 매장의 포스·키오스크 목록 (2026-12-30 키오스크 추가. 키오스크 목록은 MST44_052INS 와 같은 getKioskList)
const aiKeyLoadDevices = async (storeCd) => {
  const [posRes, kioskRes] = await Promise.all([getPosList(groupCd.value, storeCd), getKioskList(groupCd.value, storeCd)]);
  return { poses: aiKeyCleanDevices(posRes), kiosks: aiKeyCleanDevices(kioskRes) };
};
const aiKeyDevName = (device) => (device === "KIOSK" ? "키오스크" : "포스");
// 매장의 기기 목록(device = POS 포스 / KIOSK 키오스크)과, 화면 목록(화면이 있는 가장 앞 번호 기기 기준, 2026-12-30)
const aiKeyLoadPos = async (storeCd, withScreens, device = "POS") => {
  const poses = aiKeyCleanDevices(await (device === "KIOSK" ? getKioskList : getPosList)(groupCd.value, storeCd));
  let screens = [];
  if (withScreens) {
    for (const pos of poses) {
      const scrRes = await getScreenList(groupCd.value, storeCd, pos.lngAreaCode, pos.lngCode);
      screens = (scrRes?.data?.ScreenList || [])
        .map((x) => ({ SCREEN_NO: String(x.intScreenNo), SCREEN_NM: String(x.strScreenName ?? "") }))
        .sort((a, b) => Number(a.SCREEN_NO) - Number(b.SCREEN_NO));
      if (screens.length > 0) break;
    }
  }
  return { poses, screens };
};
const aiKeyNorm = (v) => String(v ?? "").replace(/\s+/g, "").replace(/화면$/, "").toLowerCase();
// 한 메뉴가 놓인 자리: 포스마다 같으면 한 번만, 다르면 포스별로 쓴다
// kioskSet: 키오스크인 "구역|기기번호" (없으면 모두 포스로 본다, 2026-12-30)
const aiKeyPosText = (list, posTotal, kioskSet = null) => {
  if (list.length === 0) return "없음";
  const byPos = new Map();
  const isKiosk = (k) => !!kioskSet && kioskSet.has(`${k.AREA_CD}|${k.POS_NO}`);
  list.forEach((k) => {
    const pos = `${k.AREA_CD}|${k.POS_NO}`;
    if (!byPos.has(pos)) byPos.set(pos, { no: String(k.POS_NO), kiosk: isKiosk(k), spots: [] });
    byPos.get(pos).spots.push(`「${k.SCREEN_NM || `${k.SCREEN_NO}번 화면`}」 ${k.KEY_SEQ}번 칸`);
  });
  const groups = new Map();
  byPos.forEach((v) => {
    const sig = v.spots.join(", ");
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig).push(v);
  });
  const hasKiosk = !!kioskSet && kioskSet.size > 0;
  if (groups.size === 1 && byPos.size >= posTotal) return [...groups.keys()][0];
  const devText = (vs) =>
    [
      vs.filter((v) => !v.kiosk).length ? `포스 ${vs.filter((v) => !v.kiosk).map((v) => v.no).join("·")}` : "",
      vs.filter((v) => v.kiosk).length ? `키오스크 ${vs.filter((v) => v.kiosk).map((v) => v.no).join("·")}` : "",
    ]
      .filter(Boolean)
      .join(", ");
  return (
    [...groups.entries()].map(([sig, vs]) => `${devText(vs)}: ${sig}`).join("\n") +
    (byPos.size < posTotal ? `\n(${hasKiosk ? "포스·키오스크" : "포스"} ${posTotal}대 가운데 ${byPos.size}대에만 있음)` : "")
  );
};
const aiKeyActionName = (action) => (action === "add" ? "추가" : action === "remove" ? "삭제" : "조회");
// 품절·메뉴키가 같은 고르기 목록을 쓰므로, 고른 뒤 어느 쪽으로 이어 갈지 정한다
const aiSoldOrKey = (edit) => (String(edit?.keyAction ?? "").trim() ? startAiKey(edit) : startAiSold(edit));
// 메뉴키 요청 처리 (반환값은 대화 기록용 요약)
// 이 계정의 메뉴 목록에 「메뉴키 설정」 화면이 있는지 (목록을 못 읽었으면 true)
const aiKeyScreenAllowed = () => {
  const list = aiSoldVuex.state.minorCategory || [];
  return list.length === 0 || list.some((m) => /MST05_(004|011)INS.xml/.test(String(m?.strUrl || "")));
};
// 메뉴키 작업의 지금 조건(돌아가기용)과, 단계별 돌아가기 버튼 목록
let aiKeyLastEdit = null;
const AI_KEY_BACK_LABEL = { store: "매장 다시 선택", menu: "메뉴 다시 선택", screen: "화면 다시 선택", cell: "칸 다시 선택" };
const aiKeyBackList = (kinds) =>
  kinds
    .filter((k) => k !== "store" || (!!aiSoldNamedStore && aiSoldStoreList().length > 1))
    .map((k) => ({ kind: k, label: AI_KEY_BACK_LABEL[k] }));
// 돌아가기 버튼은 맨 마지막 말풍선에서만 누를 수 있다
const aiKeyBackLive = (msg) => aiChatMessages.value[aiChatMessages.value.length - 1] === msg;
const startAiKey = (editIn) => {
  let edit = aiUseLastMenu(editIn);
  // 메뉴 이름 없이 작업만 말한 경우('메뉴키 추가'): 그 작업을 기억해 두고 메뉴 이름부터 묻는다
  const saidAction = String(edit.keyAction ?? "").trim();
  const noMenu = !String(edit.target ?? "").trim() && !(Array.isArray(edit.keyCodes) && edit.keyCodes.length > 0);
  if (noMenu && /^(add|remove|show)$/.test(saidAction)) edit = { ...edit, keyAction: "ask", keyWant: saidAction };
  const action = String(edit.keyAction ?? "").trim();
  aiKeyLastEdit = edit;
  const what = aiKeyActionName(action);
  const storeCd = aiSoldStoreCd();
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  // 메뉴를 말하지 않은 요청('메뉴키 설정'): 설명을 먼저 보여 주고, 매장을 모르면 매장부터 고르게 한 뒤 메뉴 이름을 묻는다
  if (action === "ask") {
    if (!edit.keyIntroDone) {
      pushAiChatLocal(
        "assistant",
        "메뉴키(포스·키오스크 화면 버튼)에 이미 등록된 메뉴를 넣거나 뺄 수 있습니다.\n" +
          "- 넣기: 화면을 고른 뒤, 비어 있는 칸 번호를 골라 넣습니다.\n" +
          "- 빼기: 그 자리는 빈칸으로 남습니다.\n" +
          "- 자리 옮기기: 「마스터관리 > POS 마스터 > 메뉴키 설정」 화면에서 해 주세요.\n" +
          "- 포스와 키오스크 메뉴키를 설정할 수 있습니다. 둘 다 있는 매장은 넣을 때 어느 기기인지 묻습니다.\n" +
          "- 테이블포스·QR오더 메뉴키는 각 설정 화면에서 따로 작업해 주세요.",
        true
      );
      edit = { ...edit, keyIntroDone: true };
    }
    if (storeCd) {
      aiChatMessages.value.push({
        role: "assistant",
        content: edit.keyWant
          ? `메뉴키${edit.keyWant === "add" ? "에 넣을" : edit.keyWant === "remove" ? "에서 뺄" : " 위치를 확인할"} 메뉴 이름을 말씀해 주세요.\n- 예: 「로스카츠」`
          : "메뉴키에 넣거나 뺄 메뉴를 말씀해 주세요.\n" +
            "- 넣기: 「로스카츠 메뉴키 추가」\n" +
            "- 빼기: 「로스카츠 메뉴키에서 빼줘」\n" +
            "- 위치 확인: 「로스카츠 메뉴키 어디 있어」",
        soldStore: aiSoldStorePrefix(storeCd).replace(/의 $/, "\n"),
        keyRows: [],
        keyHideTable: true,
        keyBack: aiKeyBackList(["store"]),
        local: true,
      });
      scrollAiChatLog();
      focusAiChatInput();
      aiNameWait = { kind: "key", want: String(edit.keyWant || "show") };
      return `[메뉴키 준비] 매장 ${aiSoldStoreName(storeCd) || storeCd} 정함, ${edit.keyWant ? `할 일 ${edit.keyWant}, ` : ""}메뉴 이름 대기`;
    }
  }
  if (!storeCd) {
    const stores = aiSoldStoreList();
    if (stores.length === 0) {
      pushAiChatLocal("assistant", "메뉴키는 매장별로 저장됩니다. 위쪽에서 매장을 고른 뒤 다시 말씀해 주세요.", true);
      return "[메뉴키] 매장을 고르지 않아 처리하지 않음";
    }
    const said = aiSoldMatchStores(aiSoldLastUserText());
    const options = (said.length > 1 ? said : stores.length <= 10 ? stores : []).slice(0, 10);
    aiSoldPickCtx = { kind: "store", edit };
    aiSoldPickSeq.value += 1;
    aiChatStep.value = "soldPick";
    if (options.length > 0) {
      aiChatMessages.value.push({
        role: "assistant",
        content: "메뉴키는 매장별로 저장됩니다. 어느 매장인지 골라 주세요.",
        soldPick: options.map((x) => ({ key: `s${x.code}`, label: String(x.name), store: x })),
        soldSeq: aiSoldPickSeq.value,
        local: true,
      });
    } else {
      pushAiChatLocal("assistant", `메뉴키는 매장별로 저장됩니다. 어느 매장인지 매장 이름을 말씀해 주세요. (예: ${stores[0].name})`);
    }
    return "[메뉴키 준비] 매장 선택 대기";
  }
  // 배치된 메뉴·배치되지 않은 메뉴 목록 (2026-12-10)
  if (action === "list" || action === "unplaced") return showAiKeyList(storeCd, action);
  const picked = Array.isArray(edit.keyCodes) ? edit.keyCodes.map((c) => String(c)) : [];
  let rows = [];
  if (picked.length > 0) {
    rows = aiMenuRows().filter((r) => picked.includes(String(r.lngCode)));
  } else {
    rows = findAiEditTargets(edit.target, edit.targetAliases || []);
    const loose = String(edit.target ?? "").replace(/\s+/g, "");
    if (rows.length === 0 && loose.length >= 2) {
      rows = aiMenuRows().filter((r) => aiSoldLooseHit(String(r.strName ?? "").replace(/\s+/g, ""), loose));
    }
  }
  // 한두 글자 다른 이름이 있으면 그 메뉴인지 묻고, 없어도 하던 일을 기억해 고쳐 말한 이름으로 이어간다 (2026-12-10)
  if (rows.length === 0 && String(edit.target ?? "").trim() && aiAskNearMenu(edit, storeCd)) {
    return `[${edit.keyAction ? "메뉴키" : "품절"}] '${edit.target}' 메뉴 없음: 비슷한 이름 고르기 대기`;
  }
  // 없는 메뉴를 메뉴키에 넣으려 하면 새 메뉴로 등록할지 묻고, 등록을 마치면 메뉴키 설정으로 이어 간다 (2026-12-21)
  if (rows.length === 0 && action === "add" && String(edit.target ?? "").trim() && !isCommonMenuReadOnly.value) {
    aiKeyRegName = String(edit.target).trim();
    aiChatStep.value = "keyRegAsk";
    pushAiChatLocal(
      "assistant",
      `'${aiKeyRegName}' 메뉴가 없습니다. 새 메뉴로 등록하고 메뉴키까지 만들까요? (네 / 아니오)`,
      true
    );
    return `[메뉴키] '${aiKeyRegName}' 메뉴 없음: 새 메뉴 등록 여부 확인`;
  }
  if (rows.length === 0) {
    pushAiChatLocal(
      "assistant",
      String(edit.target ?? "").trim()
        ? `'${edit.target}' 메뉴를 찾지 못했습니다. 메뉴명이나 메뉴코드를 다시 확인해 주세요.`
        : `메뉴키에 ${what}할 메뉴의 메뉴명이나 메뉴코드를 말씀해 주세요.`,
      true
    );
    return `[메뉴키] 대상 메뉴 없음: ${edit.target || "-"}`;
  }
  const total = rows.length;
  rows = rows.slice(0, AI_KEY_PICK_MAX);
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  Promise.all([
    aiKeyGetPos(groupCd.value, storeCd, rows.map((r) => String(r.lngCode)).join(",")),
    aiKeyLoadDevices(storeCd),
  ])
    .then(async ([res, devInfo]) => {
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "조회 실패");
      if (devInfo.poses.length === 0 && devInfo.kiosks.length === 0) {
        aiChatLoading.value = false;
        endAiSold("이 매장에는 메뉴키를 넣을 포스·키오스크가 없습니다. (포스번호 90 이상인 테이블포스·QR ORDER 포스는 제외합니다)");
        return;
      }
      // (2026-12-30) 추가는 포스·키오스크 가운데 한 기기 종류에 넣는다. 둘 다 있으면 묻고, 하나만 있으면 그 기기로
      let device = String(edit.keyDevice || "");
      if (action === "add" && !device) {
        if (devInfo.poses.length > 0 && devInfo.kiosks.length > 0) {
          aiChatLoading.value = false;
          aiSoldPickCtx = { kind: "info", storeCd };
          aiSoldPickSeq.value += 1;
          aiChatStep.value = "soldPick";
          aiChatMessages.value.push({
            role: "assistant",
            content: "이 매장에는 포스와 키오스크가 모두 있습니다. 어느 기기의 메뉴키에 넣을까요?",
            soldPick: ["POS", "KIOSK"].map((d) => ({
              key: `d${d}`,
              label: aiKeyDevName(d),
              run: () => startAiKey({ ...edit, keyDevice: d }),
            })),
            soldSeq: aiSoldPickSeq.value,
            soldStore: aiSoldStorePrefix(storeCd),
            keyBack: aiKeyBackList(["menu", "store"]),
            local: true,
          });
          scrollAiChatLog();
          focusAiChatInput();
          return;
        }
        device = devInfo.poses.length > 0 ? "POS" : "KIOSK";
      }
      let screens = [];
      if (action === "add") {
        screens = (await aiKeyLoadPos(storeCd, true, device)).screens;
      }
      aiChatLoading.value = false;
      const kioskSet = new Set(devInfo.kiosks.map((k) => `${k.lngAreaCode}|${k.lngCode}`));
      const list = (res.data.List || []).filter((k) => Number(k.POS_NO) < AI_KEY_POS_LIMIT);
      const posTotal = devInfo.poses.length + devInfo.kiosks.length;
      const items = rows.map((r) => {
        const keys = list.filter((k) => String(k.MENU_CD) === String(r.lngCode));
        return {
          row: r,
          code: String(r.lngCode),
          name: String(r.strName ?? ""),
          price: `${formatAiPrice(r.lngPrice)}원`,
          keys,
          pos: aiKeyPosText(keys, posTotal, kioskSet),
        };
      });
      aiKeyProceed(action === "add" ? { ...edit, keyDevice: device } : edit, action, storeCd, items, screens, posTotal, total);
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`메뉴키 위치를 확인하지 못했습니다. (${error?.message || "오류"}) 잠시 후 다시 말씀해 주세요.`);
    });
  return `[메뉴키 ${what} 준비] '${edit.target || picked.join(",")}' 위치 확인 중`;
};
// 메뉴 여러 개 가운데 고르게 한다 (체크)
const showAiKeyList = (storeCd, action) => {
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  (async () => {
    // (2026-12-30) 포스·키오스크 화면을 모두 본다. 둘 다 있으면 화면 이름 앞에 기기 종류를 붙인다
    const devInfo = await aiKeyLoadDevices(storeCd);
    if (devInfo.poses.length === 0 && devInfo.kiosks.length === 0) throw new Error("NOPOS");
    const both = devInfo.poses.length > 0 && devInfo.kiosks.length > 0;
    const devScreens = [];
    for (const d of ["POS", "KIOSK"]) {
      if ((d === "POS" ? devInfo.poses : devInfo.kiosks).length === 0) continue;
      (await aiKeyLoadPos(storeCd, true, d)).screens.forEach((sc) => devScreens.push({ ...sc, device: d }));
    }
    const placed = new Set();
    const byScreen = [];
    for (const sc of devScreens) {
      const res = await aiKeyGetScreen2(groupCd.value, String(storeCd), String(sc.SCREEN_NO), sc.device);
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "조회 실패");
      const seen = new Map();
      (res.data.List || [])
        .filter((k) => Number(k.POS_NO) < AI_KEY_POS_LIMIT && String(k.KEY_NO) === "6" && !["", "0"].includes(String(k.MENU_CD ?? "").trim()))
        .forEach((k) => {
          const code = String(k.MENU_CD);
          if (!seen.has(code)) seen.set(code, Number(k.KEY_SEQ));
          placed.add(code);
        });
      byScreen.push({
        name: `${both ? `${aiKeyDevName(sc.device)} ` : ""}「${sc.SCREEN_NM || `${sc.SCREEN_NO}번 화면`}」`,
        no: `${sc.device}_${sc.SCREEN_NO}`,
        keys: [...seen.entries()].sort((a, b) => a[1] - b[1]),
      });
    }
    return { byScreen, placed };
  })()
    .then(({ byScreen, placed }) => {
      aiChatLoading.value = false;
      const all = aiMenuRows();
      const nameOf = new Map(all.map((r) => [String(r.lngCode), String(r.strName ?? "")]));
      const ask = (content, options) => {
        aiSoldPickCtx = { kind: "info", storeCd };
        aiSoldPickSeq.value += 1;
        aiChatStep.value = "soldPick";
        aiChatMessages.value.push({ role: "assistant", content, soldPick: options, soldSeq: aiSoldPickSeq.value, soldStore: aiSoldStorePrefix(storeCd), local: true });
        scrollAiChatLog();
        focusAiChatInput();
      };
      if (action === "list") {
        if (placed.size === 0) {
          endAiSold("이 매장의 메뉴키에 배치된 메뉴가 없습니다.");
          return;
        }
        ask(
          `메뉴키에 배치된 메뉴는 ${placed.size}개입니다. 화면을 고르면 그 화면에 놓인 메뉴를 보여 드립니다.`,
          byScreen
            .filter((x) => x.keys.length > 0)
            .map((x) => ({
              key: `k${x.no}`,
              label: `${x.name} ${x.keys.length}개`,
              run: () => {
                endAiSold(`${x.name} 화면에 배치된 메뉴 ${x.keys.length}개\n` + x.keys.map(([code, seq]) => `- ${seq}번 칸: [${code}] ${nameOf.get(code) || ""}`).join("\n"));
                return `[메뉴키 목록] ${x.name} 화면 ${x.keys.length}개 보여 줌`;
              },
            }))
        );
        return;
      }
      // 배치되지 않은 메뉴: 대분류별 개수 → (많으면 소분류) → 메뉴를 체크해 바로 넣는다. 미사용 메뉴는 뺀다
      const rest = all.filter((r) => !placed.has(String(r.lngCode)) && !isAiInactive(r));
      if (rest.length === 0) {
        endAiSold("사용 중인 메뉴는 모두 메뉴키에 배치되어 있습니다.");
        return;
      }
      const groupBy = (rows, keyFn) => {
        const map = new Map();
        rows.forEach((r) => {
          const k = String(keyFn(r) ?? "");
          if (!map.has(k)) map.set(k, []);
          map.get(k).push(r);
        });
        return [...map.entries()];
      };
      const showRows = (title, rows) => {
        const items = rows.slice(0, AI_KEY_PICK_MAX).map((r) => ({
          row: r,
          code: String(r.lngCode),
          name: String(r.strName ?? ""),
          price: `${formatAiPrice(r.lngPrice)}원`,
          keys: [],
          pos: "없음",
        }));
        aiKeyAskMenus(
          { target: title, targetAliases: [], targetExcept: [], soldStatus: "", soldScope: "menu", keyAction: "add", keyScreen: "" },
          storeCd,
          items,
          `${title}에서 메뉴키에 배치되지 않은 메뉴는 ${rows.length}개입니다. 메뉴키에 넣을 메뉴가 있으면 체크한 뒤 [선택한 메뉴 처리]를 눌러 주세요.` +
            (rows.length > items.length ? ` (앞 ${items.length}개만 표시)` : "")
        );
        return `[메뉴키 미배치 목록] ${title} ${rows.length}개 보여 줌`;
      };
      ask(
        `메뉴키에 배치되지 않은 메뉴는 ${rest.length}개입니다 (사용 중인 메뉴 ${all.filter((r) => !isAiInactive(r)).length}개 가운데). 대분류를 고르면 그 메뉴를 보여 드립니다.`,
        groupBy(rest, (r) => r.lngMainGroup).map(([main, rows]) => {
          const mainName = aiMainName(main) || "분류 없음";
          return {
            key: `g${main}`,
            label: `${mainName} ${rows.length}개`,
            run: () => {
              const subs = groupBy(rows, (r) => r.lngSubGroup);
              if (rows.length > AI_KEY_PICK_MAX && subs.length > 1) {
                ask(
                  `${mainName}에서 배치되지 않은 메뉴는 ${rows.length}개입니다. 소분류를 골라 주세요.`,
                  subs.map(([sub, srows]) => {
                    const subName = aiSubName(main, sub) || "소분류 없음";
                    return { key: `g${main}_${sub}`, label: `${subName} ${srows.length}개`, run: () => showRows(`${mainName} > ${subName}`, srows) };
                  })
                );
                return `[메뉴키 미배치 목록] ${mainName} 소분류 고르기 대기`;
              }
              return showRows(mainName, rows);
            },
          };
        })
      );
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(
        error?.message === "NOPOS"
          ? "이 매장에는 메뉴키를 넣을 포스·키오스크가 없습니다. (포스번호 90 이상인 테이블포스·QR ORDER 포스는 제외합니다)"
          : `메뉴키 배치를 확인하지 못했습니다. (${error?.message || "오류"}${aiErrWhere(error)}) 잠시 후 다시 말씀해 주세요.`
      );
    });
  return `[메뉴키 목록] ${action === "list" ? "배치된" : "배치되지 않은"} 메뉴 조회 중`;
};
const aiKeyAskMenus = (edit, storeCd, items, content) => {
  aiSoldPickCtx = { kind: "menu", edit, rows: items.map((i) => i.row), storeCd };
  aiSoldPickSeq.value += 1;
  aiChatStep.value = "soldPick";
  aiChatMessages.value.push({
    role: "assistant",
    content,
    soldPick: items.map((i) => ({
      key: `m${i.code}`,
      label: `[${i.code}] ${i.name} · ${i.price} · 현재 위치: ${i.pos.replace(/\n/g, " / ")}`,
      row: i.row,
    })),
    soldSeq: aiSoldPickSeq.value,
    soldStore: aiSoldStorePrefix(storeCd),
    soldMulti: true,
    soldChecked: [],
    keyBack: aiKeyBackList(["menu", "store"]),
    local: true,
  });
  scrollAiChatLog();
  focusAiChatInput();
};
const aiKeyConfirm = (storeCd, key, content, warns) => {
  const seq = ++aiEditSeq;
  aiEditPending.value = { seq, row: key.items[0].row, changes: {}, key: { ...key, storeCd } };
  aiChatMessages.value.push({
    role: "assistant",
    content,
    keyRows: key.items.map((i) => ({ code: i.code, name: i.name, price: i.price, pos: i.pos, after: i.after })),
    keyAfter: true,
    keyConfirm: true,
    keyBack: aiKeyBackList(key.action === "add" ? ["cell", "screen"] : ["menu"]),
    keyNote: AI_KEY_SCOPE_NOTE,
    editWarns: warns,
    editSeq: seq,
    soldStore: aiSoldStorePrefix(storeCd),
    local: true,
  });
  aiChatStep.value = "editConfirm";
  scrollAiChatLog();
  focusAiChatInput();
};
const aiKeyProceed = (edit, action, storeCd, items, screens, posTotal, total) => {
  const picked = Array.isArray(edit.keyCodes) && edit.keyCodes.length > 0;
  if (items.length === 1) aiLastMenu = { code: items[0].code, name: items[0].name };
  const more = total > items.length ? ` (앞 ${items.length}개만 표시. 없으면 메뉴 이름을 더 자세히 말씀해 주세요)` : "";
  if (action === "show") {
    aiChatStep.value = "intent";
    aiChatMessages.value.push({
      role: "assistant",
      content: `메뉴키(포스·키오스크 화면 버튼) 위치입니다.${more}`,
      keyRows: items.map((i) => ({ code: i.code, name: i.name, price: i.price, pos: i.pos, act: i.keys.length > 0 ? "remove" : "add" })),
      keyRowAct: true,
      soldStore: aiSoldStorePrefix(storeCd),
      local: true,
    });
    runAiEditQueue();
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  if (action === "remove") {
    const placed = items.filter((i) => i.keys.length > 0);
    if (placed.length === 0) {
      endAiSold(
        items.length === 1
          ? `[${items[0].code}] ${items[0].name} 메뉴는 이 매장의 메뉴키에 놓여 있지 않습니다. 삭제할 버튼이 없습니다.`
          : `'${edit.target}'에 해당하는 메뉴 ${items.length}개는 모두 이 매장의 메뉴키에 놓여 있지 않습니다. 삭제할 버튼이 없습니다.`
      );
      return;
    }
    if (!picked && placed.length > 1) {
      aiKeyAskMenus(
        edit,
        storeCd,
        placed,
        `'${edit.target}'에 해당하는 메뉴 가운데 메뉴키에 놓인 메뉴가 ${placed.length}개입니다. 메뉴키에서 뺄 메뉴를 체크한 뒤 [선택한 메뉴 처리]를 눌러 주세요.${more}`
      );
      return;
    }
    const targets = placed.slice(0, AI_KEY_SAVE_MAX).map((i) => ({ ...i, after: "삭제 (자리는 빈칸)" }));
    aiKeyConfirm(
      storeCd,
      { action, items: targets },
      `메뉴 ${targets.length}개를 메뉴키에서 뺍니다. 저장을 누르면 이 매장의 포스·키오스크 전체(테이블포스·QR ORDER 포스 제외)에서 바로 삭제됩니다.` +
        (placed.length < items.length ? ` 고른 메뉴 가운데 ${items.length - placed.length}개는 메뉴키에 없어 뺐습니다.` : ""),
      ["확인: 삭제하면 포스·키오스크 화면에서 이 버튼이 사라지고, 품절 관리 대상에서도 빠집니다. 다른 버튼의 자리는 바뀌지 않습니다."]
    );
    return;
  }
  // 추가
  if (!picked && items.length > 1) {
    aiKeyAskMenus(
      edit,
      storeCd,
      items,
      `'${edit.target}'에 해당하는 메뉴가 ${total}개입니다. 메뉴키에 넣을 메뉴를 체크한 뒤 [선택한 메뉴 처리]를 눌러 주세요.${more}`
    );
    return;
  }
  const device = edit.keyDevice === "KIOSK" ? "KIOSK" : "POS";
  const devName = aiKeyDevName(device);
  if (screens.length === 0) {
    endAiSold(
      `이 매장에는 ${devName} 메뉴 화면이 없어 메뉴키를 넣을 수 없습니다. 「${device === "KIOSK" ? "메뉴키설정(kiosk)" : "메뉴키 설정"}」 화면에서 화면을 먼저 만들어 주세요.`
    );
    return;
  }
  let screen = null;
  if (String(edit.keyScreenNo ?? "") !== "") {
    screen = screens.find((s) => String(s.SCREEN_NO) === String(edit.keyScreenNo)) || null;
  } else if (aiKeyNorm(edit.keyScreen)) {
    const want = aiKeyNorm(edit.keyScreen);
    const exact = screens.filter((s) => aiKeyNorm(s.SCREEN_NM) === want);
    const hits = exact.length > 0 ? exact : screens.filter((s) => aiKeyNorm(s.SCREEN_NM).includes(want));
    if (hits.length === 1) screen = hits[0];
  }
  if (!screen && screens.length === 1) screen = screens[0];
  if (!screen) {
    // 넣을 화면 고르기: 같은 소분류 메뉴가 가장 많이 놓인 화면을 추천으로 맨 위에 둔다
    const keyEdit = { ...edit, keyCodes: items.map((i) => i.code) };
    const ask = (recNo) => {
      const sorted = [...screens].sort((a, b) => (String(b.SCREEN_NO) === recNo) - (String(a.SCREEN_NO) === recNo));
      const options = sorted.slice(0, 40).map((s) => ({
        key: `k${s.SCREEN_NO}`,
        name: String(s.SCREEN_NM || `${s.SCREEN_NO}번 화면`),
        label: String(s.SCREEN_NM || `${s.SCREEN_NO}번 화면`),
        rec: String(s.SCREEN_NO) === recNo,
        screen: s,
      }));
      aiSoldPickCtx = { kind: "screen", edit: keyEdit, options, storeCd };
      aiSoldPickSeq.value += 1;
      aiChatStep.value = "soldPick";
      aiChatMessages.value.push({
        role: "assistant",
        content: `메뉴 ${items.length}개를 ${devName} 메뉴키에 넣습니다.`,
        keyRows: items.map((i) => ({ code: i.code, name: i.name, price: i.price, pos: i.pos })),
        keyAsk: "넣을 화면을 골라 주세요." + (recNo ? " (주황 = 같은 소분류 메뉴가 가장 많은 화면)" : ""),
        keyScreens: options,
        keyScreenSel: "",
        keyBack: aiKeyBackList(["menu"]),
        soldSeq: aiSoldPickSeq.value,
        soldStore: aiSoldStorePrefix(storeCd),
        local: true,
      });
      scrollAiChatLog();
      focusAiChatInput();
    };
    aiChatLoading.value = true;
    aiKeyGetTarget(groupCd.value, String(storeCd), String(nowStoreCd.value || "0"), String(items[0].row.lngSubGroup ?? "0"))
      .then((res) => {
        const hit = (res?.data?.List || []).find((x) => String(x.lngStoreCode) === String(storeCd));
        return hit && Number(hit.MATCH_CNT) > 0 ? String(hit.intScreenNo) : "";
      })
      .catch(() => "")
      .then((recNo) => {
        aiChatLoading.value = false;
        ask(recNo);
      });
    return;
  }
  const screenName = `${devName} 「${screen.SCREEN_NM || `${screen.SCREEN_NO}번 화면`}」`;
  // 고른 화면의 버튼 배치를 읽어, 그 화면이 있는 모든 포스에서 비어 있는 칸만 번호로 고르게 한다
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  aiKeyGetScreen2(groupCd.value, String(storeCd), String(screen.SCREEN_NO), device)
    .then((res) => {
      aiChatLoading.value = false;
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "조회 실패");
      const keys = (res.data.List || []).filter((k) => Number(k.POS_NO) < AI_KEY_POS_LIMIT);
      const posCnt = (res.data.PosList || []).filter((p) => Number(p.POS_NO) < AI_KEY_POS_LIMIT).length;
      // 이미 그 화면의 모든 포스에 놓인 메뉴는 뺀다
      const todo = items.filter((i) => {
        const here = new Set(keys.filter((k) => String(k.KEY_NO) === "6" && String(k.MENU_CD) === i.code).map((k) => `${k.AREA_CD}|${k.POS_NO}`));
        return !(here.size > 0 && here.size >= posCnt);
      });
      if (todo.length === 0) {
        endAiSold(
          items.length === 1
            ? `[${items[0].code}] ${items[0].name} 메뉴는 이미 ${screenName} 화면에 놓여 있습니다.`
            : `고른 메뉴 ${items.length}개는 모두 이미 ${screenName} 화면에 놓여 있습니다.`
        );
        return;
      }
      // 칸별 사용 여부: 한 포스라도 버튼이 있으면 쓰는 칸 (번호를 보여 주지 않는다)
      const used = new Map();
      keys.forEach((k) => {
        const seq = Number(k.KEY_SEQ);
        if (!used.has(seq)) used.set(seq, { name: String(k.KEY_NM || k.MENU_CD || ""), pos: new Set() });
        used.get(seq).pos.add(`${k.AREA_CD}|${k.POS_NO}`);
      });
      const maxUsed = Math.max(0, ...used.keys());
      const isFree = (seq) => !used.has(seq);
      const targets = todo.slice(0, AI_KEY_SAVE_MAX);
      const pickedSeq = Number(edit.keyCellSeq) || 0;
      if (pickedSeq > 0) {
        if (!isFree(pickedSeq)) {
          endAiSold(`${screenName} ${pickedSeq}번 칸에는 이미 '${used.get(pickedSeq).name}' 버튼이 있습니다. 다시 말씀해 주세요.`);
          return;
        }
        // 메뉴가 여러 개면 고른 칸부터 비어 있는 칸에 차례로 넣는다
        let seq = pickedSeq;
        const rowsOut = [];
        for (const i of targets) {
          while (!isFree(seq) && seq <= 990) seq += 1;
          if (seq > 990) break;
          rowsOut.push({ ...i, seq, after: `${screenName} ${seq}번 칸에 추가` });
          seq += 1;
        }
        const warns = [];
        if (posCnt > 1) warns.push(`확인: 이 화면이 있는 ${devName} ${posCnt}대 전체에 같은 칸으로 넣습니다.`);
        if (rowsOut.some((i) => i.keys.length > 0)) warns.push("확인: 이미 다른 자리에 놓인 메뉴입니다. 기존 버튼은 그대로 두고 하나 더 넣습니다.");
        aiKeyConfirm(
          storeCd,
          { action, items: rowsOut, screenNo: String(screen.SCREEN_NO), screenName, device },
          `메뉴 ${rowsOut.length}개를 ${screenName} 화면에 넣습니다. 저장을 누르면 바로 저장됩니다.`,
          warns
        );
        return;
      }
      // 배치도: 마지막으로 쓰는 쪽까지(빈칸이 모자라면 한 쪽 더) 보여 준다.
      // 한 쪽 = 포스 5칸 x 6줄(메뉴키 설정 화면과 같다), 키오스크 4칸 x 4줄(메뉴키설정(kiosk) 화면과 같다)
      const per = AI_KEY_PAGE_CELLS[device] || 30;
      const freeIn = (to) => Array.from({ length: to }, (_, n) => n + 1).filter(isFree).length;
      let pages = Math.max(1, Math.ceil(maxUsed / per));
      if (freeIn(pages * per) < targets.length) pages += 1;
      pages = Math.min(pages, 33);
      let rec = 0;
      for (let seq = 1; seq <= pages * per; seq += 1) {
        if (isFree(seq)) {
          rec = seq;
          break;
        }
      }
      const free = [];
      const cells = [];
      for (let p = 1; p <= pages; p += 1) {
        const row = [];
        for (let seq = (p - 1) * per + 1; seq <= p * per; seq += 1) {
          const u = used.get(seq);
          if (!u) free.push(seq);
          row.push({ seq, free: !u, rec: seq === rec, name: u ? u.name : "", part: !!u && u.pos.size < posCnt });
        }
        cells.push({ page: p, cells: row });
      }
      aiSoldPickCtx = { kind: "cell", edit: { ...edit, keyCodes: items.map((i) => i.code), keyScreenNo: String(screen.SCREEN_NO) }, free, storeCd };
      aiSoldPickSeq.value += 1;
      aiChatStep.value = "soldPick";
      aiChatMessages.value.push({
        role: "assistant",
        content: `${screenName} 화면의 버튼 배치입니다.`,
        keyRows: [],
        keyHideTable: true,
        keyAsk:
          "넣을 자리의 번호를 골라 주세요. 번호가 있는 칸만 고를 수 있습니다." +
          (rec ? ` (주황 = 추천 ${rec}번: 모든 ${devName}에서 비어 있는 가장 위쪽 칸)` : "") +
          (targets.length > 1 ? ` 메뉴 ${targets.length}개는 고른 칸부터 빈칸에 차례로 들어갑니다.` : ""),
        keyCells: cells,
        keyCols: AI_KEY_PAGE_COLS[device] || 5,
        keySel: 0,
        keyBack: aiKeyBackList(["screen", "menu"]),
        soldSeq: aiSoldPickSeq.value,
        soldStore: aiSoldStorePrefix(storeCd),
        local: true,
      });
      scrollAiChatLog();
      focusAiChatInput();
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`화면의 버튼 배치를 확인하지 못했습니다. (${error?.message || "오류"}) 잠시 후 다시 말씀해 주세요.`);
    });
};
// 배치도에서 칸 번호를 고른 경우
// 화면 고르기에서 화면 버튼을 누름: 선택만 한다 (다른 화면을 누르면 바뀐다)
const selectAiKeyScreen = (msg, o) => {
  if (aiChatStep.value !== "soldPick" || aiChatLoading.value || !msg || !o || msg.soldSeq !== aiSoldPickSeq.value) return;
  const target = aiChatMessages.value.find((m) => m.keyScreens && m.soldSeq === msg.soldSeq) || msg;
  target.keyScreenSel = o.key;
};
const aiKeyScreenPicked = (msg) => (msg?.keyScreens || []).find((o) => o.key === msg.keyScreenSel) || null;
// 배치도에서 번호를 누름: 그 칸을 선택만 한다 (다른 번호를 누르면 바뀐다)
const selectAiKeyCell = (msg, seq) => {
  if (aiChatStep.value !== "soldPick" || aiChatLoading.value || !msg || msg.soldSeq !== aiSoldPickSeq.value) return;
  const target = aiChatMessages.value.find((m) => m.keyCells && m.soldSeq === msg.soldSeq) || msg;
  target.keySel = seq;
};
const pickAiKeyCell = (seq) => {
  const ctx = aiSoldPickCtx;
  if (aiChatStep.value !== "soldPick" || !ctx || ctx.kind !== "cell" || aiChatLoading.value) return;
  aiSoldPickCtx = null;
  pushAiChatLocal("user", `${seq}번 칸`);
  aiChatStep.value = "intent";
  const summary = startAiKey({ ...ctx.edit, keyCellSeq: seq });
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: `${seq}번 칸 선택` },
    { role: "assistant", content: summary },
  ].slice(-12);
  scrollAiChatLog();
  focusAiChatInput();
};
// 위치 표의 줄 버튼([빼기]): 그 메뉴 하나로 같은 흐름(확인 표 → 저장)을 탄다. 바로 지우지 않는다
const rowAiKey = (row, act) => {
  const edit = aiKeyLastEdit;
  if (aiChatLoading.value || !edit || !row || !act) return;
  aiSoldPickCtx = null;
  aiEditPending.value = null;
  const said = `[${row.code}] ${row.name} ${act === "add" ? "메뉴키에 넣기" : "메뉴키에서 빼기"}`;
  pushAiChatLocal("user", said);
  aiChatStep.value = "intent";
  const summary = startAiKey({ ...edit, keyAction: act, keyWant: "", target: String(row.name), keyCodes: [String(row.code)], keyScreenNo: "", keyScreen: "", keyCellSeq: 0 });
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: said },
    { role: "assistant", content: summary },
  ].slice(-12);
  scrollAiChatLog();
  focusAiChatInput();
};
// 앞 단계로 돌아가기: 매장·메뉴·화면·칸을 다시 고른다 (그 뒤 단계에서 고른 것만 지우고 같은 흐름을 다시 탄다)
const backAiKey = (b) => {
  const edit = aiKeyLastEdit;
  if (aiChatLoading.value || !edit || !b) return;
  aiSoldPickCtx = null;
  aiEditPending.value = null;
  pushAiChatLocal("user", b.label);
  aiChatStep.value = "intent";
  const want = String(edit.keyWant || (edit.keyAction === "ask" ? "" : edit.keyAction) || "").trim();
  let next;
  if (b.kind === "cell") next = { ...edit, keyCellSeq: 0 };
  else if (b.kind === "screen") next = { ...edit, keyScreenNo: "", keyScreen: "", keyCellSeq: 0 };
  else {
    if (b.kind === "store") aiSoldNamedStore = null;
    next = { ...edit, keyAction: want || "ask", keyWant: want, target: "", keyCodes: [], keyScreenNo: "", keyScreen: "", keyCellSeq: 0, keyDevice: "", keyIntroDone: true };
  }
  const summary = startAiKey(next);
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: b.label },
    { role: "assistant", content: summary },
  ].slice(-12);
  scrollAiChatLog();
  focusAiChatInput();
};
// 메뉴키 저장 (추가: putMenuKeys 지정한 칸, 삭제: removeMenuKeys)
const saveAiKey = async () => {
  const pending = aiEditPending.value;
  if (aiChatStep.value !== "editConfirm" || !pending || !pending.key || aiChatLoading.value) return;
  const { key } = pending;
  if (key.storeCd !== aiSoldStoreCd()) {
    endAiSold("매장이 바뀌어 메뉴키 작업을 멈췄습니다. 다시 말씀해 주세요.");
    return;
  }
  pushAiChatLocal("user", "저장");
  aiChatLoading.value = true;
  const done = [];
  const fails = [];
  try {
    if (key.action === "remove") {
      const res = await aiKeyRemove(groupCd.value, key.storeCd, key.items.map((i) => i.code).join(","));
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "저장 실패");
      (res.data.List || []).forEach((r) => {
        const it = key.items.find((i) => i.code === String(r.MENU_CD));
        if (!it) return;
        if (r.RESULT === "OK") done.push(it);
        else fails.push(`[${it.code}] ${it.name}: ${r.RESULT === "NOTFOUND" ? "메뉴키에 없음" : r.MESSAGE || r.RESULT}`);
      });
    } else {
      const res = await aiKeyPut2(
        groupCd.value,
        key.storeCd,
        key.screenNo,
        key.items.map((i) => ({ MENU_CD: i.code, KEY_NAME: i.name, KEY_SEQ: String(i.seq) })),
        key.device || "POS"
      );
      if (String(res?.data?.RESULT_CD) !== "00") throw new Error(res?.data?.RESULT_NM || "저장 실패");
      const rows = res.data.List || [];
      if (String(res.data.SAVED) !== "Y") {
        // 한 곳이라도 다른 버튼이 있으면 아무것도 넣지 않는다
        rows
          .filter((r) => r.RESULT === "OCCUPIED" || r.RESULT === "INVALID" || r.RESULT === "ERROR")
          .forEach((r) => {
            const it = key.items.find((i) => i.code === String(r.MENU_CD));
            fails.push(
              `${aiKeyDevName(key.device)} ${r.POS_NO} ${r.KEY_SEQ}번 칸` +
                (r.RESULT === "OCCUPIED" ? `에 다른 버튼('${r.OTHER_KEY_NAME || "-"}')이 있습니다` : `: ${r.MESSAGE || r.RESULT}`) +
                (it ? ` ([${it.code}] ${it.name})` : "")
            );
          });
        if (fails.length === 0) fails.push("넣을 수 없는 칸이 있습니다");
        fails.unshift(`한 ${aiKeyDevName(key.device)}라도 자리가 막혀 있으면 아무것도 넣지 않습니다`);
      } else {
        key.items.forEach((it) => {
          if (rows.some((r) => String(r.MENU_CD) === it.code && r.RESULT === "OK")) done.push(it);
        });
      }
    }
  } catch (error) {
    fails.push(error?.message || "오류");
  } finally {
    aiChatLoading.value = false;
  }
  const what = aiKeyActionName(key.action);
  for (const it of done) {
    await writeAiMenuLog(
      "UPDATE",
      it.code,
      JSON.stringify({ menuKey: it.pos }),
      `AI 메뉴키 ${what} (매장 ${key.storeCd}${key.action === "add" ? `, ${aiKeyDevName(key.device)} 화면 ${key.screenNo}, ${it.seq}번 칸` : ""})`
    );
  }
  aiAssistHistory.value = [];
  endAiSold(
    (done.length > 0
      ? key.action === "remove"
        ? `메뉴 ${done.length}개를 메뉴키에서 뺐습니다.`
        : `메뉴 ${done.length}개를 ${key.screenName} 화면에 넣었습니다. (${done.map((i) => `${i.seq}번 칸`).join(", ")})`
      : `메뉴키를 ${what}하지 못했습니다.`) +
      (fails.length > 0 ? ` 처리하지 못한 내용: ${fails.join(" / ")}` : "") +
      (done.length > 0 ? `\n※ ${AI_KEY_SCOPE_NOTE}` : "")
  );
};
// 품절 요청을 끝낸다(안내만 하고 처리하지 않는 경우 포함). 이어서 처리할 메뉴가 있으면 넘어간다
// extra: 말풍선에 덧붙일 값 (예: 품절 목록의 엑셀 자료 soldExcel)
const endAiSold = (text, extra) => {
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  if (extra) aiChatMessages.value.push({ role: "assistant", content: text, local: true, plain: true, ...extra });
  else pushAiChatLocal("assistant", text, true);
  runAiEditQueue();
  scrollAiChatLog();
  focusAiChatInput();
};
// 품절 처리 중 고르기(매장·메뉴): 잡아 둔 요청과 고르는 차례 번호 (지난 목록은 누를 수 없게)
let aiSoldPickCtx = null;
const aiSoldPickSeq = ref(0);
const pickAiSold = (item) => {
  const ctx = aiSoldPickCtx;
  if (aiChatStep.value !== "soldPick" || !ctx || aiChatLoading.value) return;
  aiSoldPickCtx = null;
  pushAiChatLocal("user", String(item.label ?? ""));
  let summary = "";
  if (item.status) {
    aiChatStep.value = "intent";
    summary = ctx.bulk ? startAiSoldBulk(ctx.storeCd, item.status) : startAiSold({ ...ctx.edit, soldStatus: item.status });
  } else if (item.store) {
    aiSoldNamedStore = item.store;
    summary = aiSoldOrKey(ctx.edit);
  } else if (item.row) {
    summary = aiSoldOrKey({
      ...ctx.edit,
      target: String(item.row.lngCode),
      targetAliases: [],
      ...(ctx.edit.keyAction ? { keyCodes: [String(item.row.lngCode)] } : {}),
    });
  } else if (item.screen) {
    summary = startAiKey({ ...ctx.edit, keyScreenNo: String(item.screen.SCREEN_NO) });
  } else if (typeof item.run === "function") {
    summary = item.run();
  }
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: `${item.label} 선택` },
    { role: "assistant", content: summary },
  ].slice(-12);
  scrollAiChatLog();
  focusAiChatInput();
};
// 상태 음영 상자 색: 판매중 녹색, 당일품절 주황, 계속품절 진한 빨강, 미노출 회색, 품절 대상 아님 옅은 회색
const aiSoldStateColor = (num) =>
  ({
    0: { bg: "#dcfce7", fg: "#166534" },
    1: { bg: "#ffedd5", fg: "#c2410c" },
    2: { bg: "#dc2626", fg: "#ffffff" },
    4: { bg: "#e5e7eb", fg: "#374151" },
  })[num] || { bg: "#f1f5f9", fg: "#64748b" };
// 본사 계정이면 어느 매장 이야기인지 문장 앞에 매장명을 붙인다 (매장 계정은 본인 매장뿐이라 붙이지 않는다)
const aiSoldStorePrefix = (storeCd) => {
  if (String(aiSoldUser().lngPositionType ?? "") !== "1") return "";
  const name = aiSoldStoreName(storeCd);
  return name ? `${name}의 ` : "";
};
// 바꿀 상태를 목록에서 고르게 한다 ('오늘만', '계속'처럼 입력해도 된다)
// current: 지금 상태 숫자를 알면 넘긴다. 그 상태와 같은 선택지는 빼고 보여 준다 (2026-12-16)
const askAiSoldStatus = (content, ctx, withSale, storeCd, current) => {
  let options = [
    { key: "today", label: "오늘만 품절 (당일품절)", status: "today" },
    { key: "keep", label: "계속 품절 (다시 풀 때까지)", status: "keep" },
    { key: "hide", label: "미노출 (주문 화면에서 숨김)", status: "hide" },
  ];
  if (withSale) options.unshift({ key: "sale", label: "판매중", status: "sale" });
  if (current !== undefined && current !== null) options = options.filter((o) => aiSoldNum(AI_SOLD_STATUS[o.status]) !== current);
  aiSoldPickCtx = { kind: "status", options, ...ctx };
  aiSoldPickSeq.value += 1;
  aiChatStep.value = "soldPick";
  aiChatMessages.value.push({
    role: "assistant",
    content,
    soldStore: aiSoldStorePrefix(storeCd),
    soldPick: options,
    soldSeq: aiSoldPickSeq.value,
    local: true,
  });
  scrollAiChatLog();
  focusAiChatInput();
};
// 체크한 메뉴 여러 개를 한 번에 처리한다 (한 개면 한 개 처리와 같다)
const pickAiSoldMany = (msg, all = false) => {
  const ctx = aiSoldPickCtx;
  if (aiChatStep.value !== "soldPick" || !ctx || ctx.kind !== "menu" || aiChatLoading.value) return;
  const picked = (msg?.soldPick || []).filter((p) => p.row && (all || (msg.soldChecked || []).includes(p.key)));
  if (picked.length === 0) return;
  if (picked.length === 1) {
    pickAiSold(picked[0]);
    return;
  }
  aiSoldPickCtx = null;
  pushAiChatLocal("user", `메뉴 ${picked.length}개 선택: ${picked.map((p) => p.row.strName).slice(0, 5).join(", ")}${picked.length > 5 ? " 외" : ""}`);
  if (!ctx.edit.keyAction) aiSoldLastList = { storeCd: ctx.storeCd, codes: picked.map((p) => String(p.row.lngCode)) };
  aiChatStep.value = "intent";
  const summary = ctx.edit.keyAction
    ? startAiKey({ ...ctx.edit, keyCodes: picked.map((p) => String(p.row.lngCode)) })
    : startAiSoldBulk(ctx.storeCd, String(ctx.edit.soldStatus ?? ""));
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: `메뉴 ${picked.length}개 선택` },
    { role: "assistant", content: summary },
  ].slice(-12);
  scrollAiChatLog();
  focusAiChatInput();
};
// 고르는 중에 글자로 답한 경우: 매장 이름·메뉴코드·메뉴명이 하나로 정해지면 고른 것으로 본다. 아니면 AI 가 새 말로 처리한다
const handleAiSoldLocalInput = (text) => {
  const ctx = aiSoldPickCtx;
  if (aiChatStep.value !== "soldPick" || !ctx) return false;
  const t = String(text ?? "").trim();
  if (/^(취소|그만)/.test(t)) {
    pushAiChatLocal("user", t);
    aiSoldPickCtx = null;
    endAiSold(ctx.edit?.keyAction ? "메뉴키 작업을 취소했습니다." : "품절 처리를 취소했습니다.");
    return true;
  }
  if (ctx.kind === "status") {
    const key = /미노출|숨기|숨김/.test(t)
      ? "hide"
      : /계속/.test(t)
        ? "keep"
        : /오늘|당일|하루/.test(t)
          ? "today"
          : /판매|풀어|해제/.test(t)
            ? "sale"
            : "";
    const hit = ctx.options.find((o) => o.key === key);
    if (hit) {
      pickAiSold(hit);
      return true;
    }
  } else if (ctx.kind === "store") {
    const hits = aiSoldMatchStores(t);
    if (hits.length === 1) {
      pickAiSold({ label: String(hits[0].name), store: hits[0] });
      return true;
    }
    if (hits.length > 1) {
      pushAiChatLocal("user", t);
      aiSoldPickSeq.value += 1;
      aiChatMessages.value.push({
        role: "assistant",
        content: `'${t}'에 해당하는 매장이 ${hits.length}개입니다. 골라 주세요.`,
        soldPick: hits.slice(0, 10).map((x) => ({ key: `s${x.code}`, label: String(x.name), store: x })),
        soldSeq: aiSoldPickSeq.value,
        local: true,
      });
      scrollAiChatLog();
      return true;
    }
  } else if (ctx.kind === "cell") {
    const num = Number((t.match(/^(\d{1,3})\s*(번|번\s*칸|칸)?$/) || [])[1] || 0);
    if (num > 0) {
      if ((ctx.free || []).includes(num)) {
        pickAiKeyCell(num);
      } else {
        pushAiChatLocal("user", t);
        pushAiChatLocal("assistant", `${num}번 칸은 고를 수 없습니다. 배치도에서 번호가 보이는 칸을 골라 주세요.`, true);
        scrollAiChatLog();
      }
      return true;
    }
  } else if (ctx.kind === "screen") {
    const want = aiKeyNorm(t);
    const hits = want ? (ctx.options || []).filter((o) => aiKeyNorm(o.screen.SCREEN_NM).includes(want)) : [];
    if (hits.length === 1) {
      pickAiSold(hits[0]);
      return true;
    }
  } else if (ctx.kind === "menu") {
    if (/^(전부|모두|전체|다)(요|\s|$)/.test(t)) {
      const msg = [...aiChatMessages.value].reverse().find((x) => x.soldMulti && x.soldSeq === aiSoldPickSeq.value);
      if (msg) {
        pickAiSoldMany(msg, true);
        return true;
      }
    }
    const flat = t.replace(/\s+/g, "");
    const hits = (ctx.rows || []).filter(
      (r) => String(r.lngCode) === flat || String(r.strName ?? "").replace(/\s+/g, "") === flat
    );
    if (hits.length === 1) {
      pickAiSold({ label: `[${hits[0].lngCode}] ${hits[0].strName}`, row: hits[0] });
      return true;
    }
  }
  // 고른 것이 아니면 새 말로 보고 AI 가 처리한다
  aiSoldPickCtx = null;
  aiChatStep.value = "intent";
  return false;
};
// 품절 요청 처리 (반환값은 대화 기록용 요약). 매장 방식·지금 상태는 조회가 필요해 확인 표는 조금 뒤에 나온다
const startAiSold = (editIn) => {
  const edit = aiUseLastMenu(editIn);
  const status = String(edit.soldStatus ?? "").trim();
  const scope = String(edit.soldScope ?? "menu").trim() || "menu";
  const storeCd = aiSoldStoreCd();
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  if (!storeCd) {
    // 매장을 모르면 요청을 잡아 두고 매장을 고르게 한다 (고르면 이 요청을 이어서 처리한다)
    const stores = aiSoldStoreList();
    if (stores.length === 0) {
      pushAiChatLocal("assistant", "품절은 매장별로 저장됩니다. 위쪽에서 매장을 고른 뒤 다시 말씀해 주세요.", true);
      return "[품절] 매장을 고르지 않아 처리하지 않음";
    }
    const said = aiSoldMatchStores(aiSoldLastUserText());
    const options = (said.length > 1 ? said : stores.length <= 10 ? stores : []).slice(0, 10);
    aiSoldPickCtx = { kind: "store", edit };
    aiSoldPickSeq.value += 1;
    aiChatStep.value = "soldPick";
    if (options.length > 0) {
      aiChatMessages.value.push({
        role: "assistant",
        content: "품절은 매장별로 저장됩니다. 어느 매장인지 골라 주세요.",
        soldPick: options.map((x) => ({ key: `s${x.code}`, label: String(x.name), store: x })),
        soldSeq: aiSoldPickSeq.value,
        local: true,
      });
    } else {
      pushAiChatLocal(
        "assistant",
        `품절은 매장별로 저장됩니다. 어느 매장인지 매장 이름을 말씀해 주세요. (예: ${stores[0].name})`
      );
    }
    return "[품절 준비] 매장 선택 대기";
  }
  // 품절 목록 보기
  if (status === "list" || status === "listSold") {
    const kw = aiSoldMatchStores(String(edit.target ?? "")).length > 0 ? "" : String(edit.target ?? "").trim();
    return showAiSoldList(storeCd, kw, status === "listSold", edit.targetAliases || []);
  }
  // 지금 판매상태로 고른 메뉴 전체 ('현재 계속품절 메뉴를 오늘만 품절로', 2026-12-17)
  const soldFrom = String(edit.soldFrom ?? "").trim();
  if (AI_SOLD_STATUS[soldFrom] && !String(edit.target ?? "").trim() && (scope === "menu" || scope === "listed")) {
    return startAiSoldFrom(storeCd, soldFrom, status);
  }
  // 방금 본 목록 전체를 가리키는 말 ('모두 판매 상태로'). 메뉴를 말하지 않고 상태만 말한 경우도 방금 목록이 있으면 그 목록으로 본다
  if (
    scope === "listed" ||
    (scope === "menu" && !String(edit.target ?? "").trim() && AI_SOLD_STATUS[status] && aiSoldLastList && aiSoldLastList.storeCd === storeCd)
  ) {
    return startAiSoldBulk(storeCd, status);
  }
  // 코너·소분류 전체 품절은 아직 대신 처리하지 않는다 (매장 방식에 맞는 화면을 안내)
  if (scope !== "menu") {
    const what = scope === "corner" ? "코너" : "소분류";
    pushAiChatLocal(
      "assistant",
      `'${edit.target || what}' ${what} 전체 품절은 아직 이 도우미가 대신 처리하지 못합니다. ` +
        (scope === "corner"
          ? "코너를 쓰는 매장은 '코너 영업정보 설정' 화면에서 코너의 판매상태를 바꿔 주세요. "
          : "") +
        "메뉴 이름을 하나씩 말씀하시면(예: '아메리카노 오늘 품절') 바로 처리해 드립니다.",
      true
    );
    return `[품절] ${what} 전체 품절은 안내만 함: ${edit.target || "-"}`;
  }
  let rows = findAiEditTargets(edit.target, edit.targetAliases || []);
  if (rows.length === 0) {
    const loose = String(edit.target ?? "").replace(/\s+/g, "");
    rows = aiMenuRows().filter((r) => aiSoldLooseHit(String(r.strName ?? "").replace(/\s+/g, ""), loose));
  }
  // 상태를 말하지 않고 이름만 말했는데 그 말이 들어간 메뉴가 더 있으면, 이름이 똑같은 메뉴 하나로 정하지 않고 모두 보여 주고 고르게 한다
  if (rows.length === 1 && !AI_SOLD_STATUS[status]) {
    const word = String(edit.target ?? "").replace(/\s+/g, "");
    if (word.length >= 2 && String(rows[0].lngCode) !== word) {
      const wide = aiMenuRows().filter((r) => String(r.strName ?? "").replace(/\s+/g, "").includes(word));
      // 다른 표기로 찾은 메뉴(예: '라떼' → 'Latte')는 넓혀 찾은 목록에 없어도 빼지 않는다 (2026-12-09)
      const first = rows[0];
      const merged = wide.some((r) => String(r.lngCode) === String(first.lngCode)) ? wide : [first, ...wide];
      if (merged.length > 1) rows = merged;
    }
  }
  // 빼 달라고 한 말: 한 글자는 메뉴명이 그 글자로 시작할 때, 두 글자 이상은 메뉴명에 들어 있을 때 뺀다 (예: 'D/T 제외')
  const excepts = (edit.targetExcept || []).map((x) => String(x ?? "").replace(/\s+/g, "").toLowerCase()).filter(Boolean);
  if (excepts.length > 0 && rows.length > 1) {
    const before = rows.length;
    rows = rows.filter((r) => {
      const name = String(r.strName ?? "").replace(/\s+/g, "").toLowerCase();
      return !excepts.some((x) => (x.length === 1 ? name.startsWith(x) : name.includes(x)));
    });
    if (rows.length === 0) {
      pushAiChatLocal("assistant", `'${edit.target}' 메뉴 ${before}개가 모두 제외 조건(${(edit.targetExcept || []).join(", ")})에 해당해 남는 메뉴가 없습니다. 조건을 다시 말씀해 주세요.`, true);
      return `[품절] '${edit.target}' 제외: ${(edit.targetExcept || []).join(", ")} → 남는 메뉴 없음`;
    }
  }
  const exceptNote = excepts.length > 0 ? ` (제외: ${(edit.targetExcept || []).join(", ")})` : "";
  // 한두 글자 다른 이름이 있으면 그 메뉴인지 묻고, 없어도 하던 일을 기억해 고쳐 말한 이름으로 이어간다 (2026-12-10)
  if (rows.length === 0 && String(edit.target ?? "").trim() && aiAskNearMenu(edit, storeCd)) {
    return `[${edit.keyAction ? "메뉴키" : "품절"}] '${edit.target}' 메뉴 없음: 비슷한 이름 고르기 대기`;
  }
  if (rows.length === 0) {
    pushAiChatLocal(
      "assistant",
      String(edit.target ?? "").trim()
        ? `'${edit.target}' 메뉴를 찾지 못했습니다. 메뉴명이나 메뉴코드를 다시 확인해 주세요.`
        : "품절 처리할 메뉴의 메뉴명이나 메뉴코드를 말씀해 주세요.",
      true
    );
    if (!String(edit.target ?? "").trim()) {
      const st = String(edit.soldStatus ?? "").trim();
      aiNameWait = { kind: "sold", status: AI_SOLD_STATUS[st] ? st : "ask" };
      return "[품절 준비] 할 일 품절 처리, 메뉴 이름 대기";
    }
    return `[품절] 대상 메뉴 없음: ${edit.target || "-"}`;
  }
  if (rows.length > 1) {
    // 같은 말이 들어간 메뉴가 여러 개면 그 매장의 품절 대상 메뉴만 지금 상태·분류·판매가와 함께 보여 주고 고르게 한다
    const found = rows;
    aiChatStep.value = "soldWait";
    aiChatLoading.value = true;
    aiSoldFetchAll(storeCd)
      .then(({ items }) => {
        aiChatLoading.value = false;
        const byCode = new Map(items.map((i) => [String(i.code), i.status]));
        const targets = found.filter((r) => byCode.has(String(r.lngCode)));
        const skipped = found.length - targets.length;
        const storeName = aiSoldStoreName(storeCd);
        if (targets.length === 0) {
          endAiSold(
            `'${edit.target}'에 해당하는 메뉴는 ${found.length}개 있지만${exceptNote}, ${storeName ? `${storeName}에서 ` : ""}품절 관리할 수 있는 메뉴는 없습니다. 품절은 포스 메뉴키나 테이블포스 분류에 배치된 메뉴만 처리할 수 있습니다.`
          );
          return;
        }
        if (targets.length === 1) {
          aiChatStep.value = "intent";
          startAiSold({ ...edit, target: String(targets[0].lngCode), targetAliases: [], targetExcept: [] });
          scrollAiChatLog();
          focusAiChatInput();
          return;
        }
        const options = targets.slice(0, 40);
        aiSoldPickCtx = { kind: "menu", edit, rows: options, storeCd };
        aiSoldPickSeq.value += 1;
        aiChatStep.value = "soldPick";
        aiChatMessages.value.push({
          role: "assistant",
          content:
            `'${edit.target}'에 해당하는 품절 대상 메뉴가 ${targets.length}개입니다${exceptNote}. 처리할 메뉴를 체크한 뒤 [선택한 메뉴 처리]를 눌러 주세요. 여러 개를 한 번에 고를 수 있고, '전부'라고 입력하면 모두 고릅니다.` +
            (targets.length > options.length ? ` (앞 ${options.length}개만 표시. 없으면 메뉴 이름을 더 자세히 말씀해 주세요)` : "") +
            (skipped > 0 ? ` 이름이 맞는 메뉴 가운데 ${skipped}개는 포스 메뉴키에 배치되지 않아 품절 대상이 아니므로 빼고 보여 드립니다.` : ""),
          soldPick: options.map((r) => ({
            key: `m${r.lngCode}`,
            label:
              `[${r.lngCode}] ${r.strName} · ${aiMainName(r.lngMainGroup) || "-"} > ${aiSubName(r.lngMainGroup, r.lngSubGroup) || "-"} · ${formatAiPrice(r.lngPrice)}원` +
              (isAiInactive(r) ? " · 미사용" : ""),
            row: r,
            stateNum: byCode.get(String(r.lngCode)),
            state: aiSoldLabel(byCode.get(String(r.lngCode))),
          })),
          soldSeq: aiSoldPickSeq.value,
          soldStore: aiSoldStorePrefix(storeCd),
          soldMulti: true,
          soldChecked: [],
          local: true,
        });
        scrollAiChatLog();
        focusAiChatInput();
      })
      .catch((error) => {
        aiChatLoading.value = false;
        endAiSold(`판매상태를 확인하지 못했습니다. (${error?.message || "오류"}${aiErrWhere(error)}) 잠시 후 다시 말씀해 주세요.`);
      });
    return `[품절 준비] '${edit.target}' 후보 ${rows.length}개${exceptNote}, 선택 대기`;
  }
  const row = rows[0];
  const title = `[${row.lngCode}] ${row.strName}`;
  aiLastMenu = { code: String(row.lngCode), name: String(row.strName ?? "") };
  // 메뉴재고 품절을 쓰는 메뉴는 재고 수량으로 품절이 정해지므로 안내만 한다
  if (["1", "true", "Y"].includes(String(row.blnSoldOutYN ?? ""))) {
    pushAiChatLocal(
      "assistant",
      `${title} 메뉴는 '메뉴재고 품절'을 쓰는 메뉴입니다. 이 메뉴의 품절은 메뉴재고 수량으로 정해지므로 이 도우미가 바꾸지 않습니다. 메뉴재고를 관리하는 곳에서 수량을 확인해 주세요.`,
      true
    );
    return `[품절] ${title}: 메뉴재고 품절 메뉴라 안내만 함`;
  }
  if (status === "ask" || !AI_SOLD_STATUS[status]) {
    // 지금 상태를 먼저 확인해 안내에 보여 준다. 품절·미노출 상태면 '판매중'도 고를 수 있게 한다 (2026-12-16)
    const askCtx = { edit: { ...edit, target: String(row.lngCode), targetAliases: [] } };
    const askPlain = () => askAiSoldStatus(`${title} 메뉴를 어떤 상태로 바꿀까요? 아래에서 골라 주세요.`, askCtx, false, storeCd);
    aiChatStep.value = "soldWait";
    aiChatLoading.value = true;
    aiSoldLookup(storeCd, row)
      .then((info) => {
        aiChatLoading.value = false;
        if (!info.found) {
          // 품절 대상이 아니면 상태를 고르게 하지 않고 바로 알린다
          endAiSold(
            `${title} 메뉴는 이 매장의 품절 대상 목록에 없습니다. 품절은 포스 메뉴키나 테이블포스 분류에 배치된 메뉴만 처리할 수 있습니다. 메뉴를 먼저 배치한 뒤 다시 말씀해 주세요.`
          );
          return;
        }
        askAiSoldStatus(
          `${title} 메뉴는 지금 '${aiSoldLabel(info.before)}' 상태입니다. 어떤 상태로 바꿀까요? 아래에서 골라 주세요.`,
          askCtx,
          info.before !== 0,
          storeCd,
          info.before
        );
      })
      .catch(() => {
        // 지금 상태를 읽지 못해도 고르기는 그대로 한다 (저장 전 확인 단계에서 다시 조회한다)
        aiChatLoading.value = false;
        askPlain();
      });
    return `[품절 준비] ${title}: 당일품절·계속품절 가운데 어느 쪽인지 답 대기`;
  }
  // 매장 방식과 지금 상태를 확인한 뒤 확인 표를 보여 준다
  aiChatStep.value = "soldWait";
  aiChatLoading.value = true;
  const after = aiSoldNum(AI_SOLD_STATUS[status]);
  const seq = ++aiEditSeq;
  aiSoldLookup(storeCd, row)
    .then((info) => {
      aiChatLoading.value = false;
      if (!info.found) {
        endAiSold(
          `${title} 메뉴는 이 매장의 품절 대상 목록에 없습니다. 품절은 포스 메뉴키나 테이블포스 분류에 배치된 메뉴만 처리할 수 있습니다. 메뉴를 먼저 배치한 뒤 다시 말씀해 주세요.`
        );
        return;
      }
      if (info.before === after) {
        endAiSold(`${title} 메뉴는 지금도 '${aiSoldLabel(after)}' 상태입니다. 바꿀 내용이 없습니다.`);
        return;
      }
      aiEditPending.value = { seq, row, changes: {}, sold: { storeCd, mode: info.mode, before: info.before, after } };
      const warns = [];
      if (after === 4) warns.push("확인: 미노출로 바꾸면 주문 화면에 이 메뉴가 보이지 않습니다.");
      aiChatMessages.value.push({
        role: "assistant",
        content: `${title} 메뉴의 판매상태를 아래와 같이 바꿉니다. 수정 저장을 누르면 바로 저장됩니다. (${aiSoldStoreName(storeCd) ? `${aiSoldStoreName(storeCd)}, ` : ""}${AI_SOLD_MODE_TEXT[info.mode] || "매장"}${info.corner ? `, ${info.corner}` : ""})`,
        editRows: [{ label: "판매상태", before: aiSoldLabel(info.before), after: aiSoldLabel(after) }],
        editWarns: warns,
        editSeq: seq,
        local: true,
      });
      aiChatStep.value = "editConfirm";
      scrollAiChatLog();
      focusAiChatInput();
    })
    .catch((error) => {
      aiChatLoading.value = false;
      endAiSold(`판매상태를 확인하지 못했습니다. (${error?.message || "오류"}${aiErrWhere(error)}) 잠시 후 다시 말씀해 주세요.`);
    });
  return `[품절 확인 대기] ${title}: 판매상태 → ${aiSoldLabel(after)}`;
};
// 품절 저장: 매장 방식에 맞는 기존 저장 API 를 쓴다 (둘 다 mstMenuSoldInfo 에 저장하고 변경 기록을 남긴다)
const saveAiSold = async () => {
  const pending = aiEditPending.value;
  if (aiChatStep.value !== "editConfirm" || !pending || !pending.row || !pending.sold || aiChatLoading.value) return;
  const { row, sold } = pending;
  if (sold.storeCd !== aiSoldStoreCd()) {
    endAiSold("매장이 바뀌어 품절 처리를 멈췄습니다. 다시 말씀해 주세요.");
    return;
  }
  pushAiChatLocal("user", "수정 저장");
  aiChatLoading.value = true;
  let failText = "";
  try {
    const codes = Array.isArray(sold.items) ? sold.items.map((i) => String(i.code)) : [String(row.lngCode)];
    if (sold.mode === 9) {
      const res = await aiSoldTpSave(
        groupCd.value,
        sold.storeCd,
        codes.map((c) => ({ MENU_CD: c, MENU_STATUS: String(sold.after) }))
      );
      if (String(res?.data?.Result) !== "00") failText = String(res?.data?.ResultMessage || "저장 실패");
    } else {
      const res = await aiSoldSaveMenu(
        groupCd.value,
        sold.storeCd,
        codes.join("\u200B"),
        codes.map(() => String(sold.after)).join("\u200B"),
        aiSoldUserNo()
      );
      if (String(res?.data?.RESULT_CD) !== "00") failText = String(res?.data?.RESULT_NM || "저장 실패");
    }
  } catch (error) {
    failText = error?.message || "오류";
  } finally {
    aiChatLoading.value = false;
  }
  if (failText) {
    pushAiChatLocal("assistant", `판매상태를 바꾸지 못했습니다. (${failText}) 잠시 후 다시 시도해 주세요.`, true);
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  aiAssistHistory.value = [];
  endAiSold(
    (Array.isArray(sold.items)
      ? `메뉴 ${sold.items.length}개를 '${aiSoldLabel(sold.after)}'(으)로 바꿨습니다.`
      : `'${row.strName}' 메뉴를 '${aiSoldLabel(sold.after)}'(으)로 바꿨습니다.`) +
      (sold.after === 1 ? " 당일품절은 오늘 하루만 적용됩니다." : "")
  );
};

// ===== KDS출력 일괄 변경 (2026-12-24) =====
// 확인 표에 보여 줄 메뉴 수 (나머지는 '외 N개'로 줄여 보여 주고, 저장은 모두 한다)
const AI_KDS_SHOW_ROWS = 50;
const isAiKdsBulk = (e) => {
  // KDS출력 조회만 ('KDS 1인 메뉴', '아메리카노 KDS 몇이야') (2026-12-24)
  if (String(e?.kdsList ?? "") === "1") return true;
  const scope = String(e?.kdsScope ?? "").trim();
  if (["all", "main", "sub", "name"].includes(scope)) return true;
  // 메뉴를 말하지 않고 지금 KDS 값으로만 고른 경우 ('KDS 0인 메뉴 전부 1로')
  return aiNum(e?.kdsFrom) >= 0 && !String(e?.target ?? "").trim();
};
const endAiKdsBulk = (text, summary) => {
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  pushAiChatLocal("assistant", text, true);
  return summary;
};
const startAiKdsBulk = (edit) => {
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  // 조회만: 값을 바꾸지 않고 고른 메뉴의 지금 KDS출력을 보여 준다. 메뉴 하나(menu)는 그 이름이 들어간 메뉴로 찾는다
  const listOnly = String(edit.kdsList ?? "") === "1";
  const verb = listOnly ? "볼" : "바꿀";
  const rawScope = String(edit.kdsScope ?? "").trim();
  const scope = ["all", "main", "sub", "name"].includes(rawScope)
    ? rawScope
    : listOnly && rawScope === "menu" && String(edit.target ?? "").trim()
      ? "name"
      : "all";
  const to = aiNum(edit.lngKDS);
  const from = aiNum(edit.kdsFrom);
  const target = String(edit.target ?? "").trim();
  if (!listOnly && (!Number.isInteger(to) || to < 0 || to > AI_KDS_MAX)) {
    return endAiKdsBulk(
      to > AI_KDS_MAX
        ? `KDS출력은 0~${AI_KDS_MAX} 사이의 숫자로 말씀해 주세요.`
        : "바꿀 KDS출력 값을 숫자로 말씀해 주세요. 예: 전 메뉴 KDS 1로",
      "[KDS 일괄] 새 값 없음"
    );
  }
  if (!listOnly && hasAiUnsavedChanges()) return endAiKdsBulk(aiEditBlockText(), "[KDS 일괄] 저장하지 않은 변경이 있어 처리 불가");
  let rows = aiMenuRows();
  let what = "전체 메뉴";
  const t = normAiText(target);
  if (scope === "main" || scope === "sub") {
    if (!t) return endAiKdsBulk(`KDS출력을 ${verb} ${scope === "main" ? "대분류" : "소분류"} 이름을 말씀해 주세요.`, "[KDS 일괄] 분류 이름 없음");
    const list =
      scope === "main"
        ? (MenuGroup.value || []).map((g) => ({ main: String(g.GroupCd), sub: "", name: String(g.majorGroupNm ?? "") }))
        : (SubMenuGroup.value || []).map((g) => ({ main: String(g.sublngMajor), sub: String(g.GroupCd), name: String(g.subGroupNm ?? "") }));
    // 코드나 이름이 똑같은 분류를 먼저, 없으면 이름에 그 말이 들어간 분류
    let hits = list.filter((g) => (scope === "main" ? g.main : g.sub) === target || normAiText(g.name) === t);
    if (hits.length === 0) hits = list.filter((g) => normAiText(g.name).includes(t));
    const label = scope === "main" ? "대분류" : "소분류";
    if (hits.length === 0) return endAiKdsBulk(`'${target}' ${label}를 찾지 못했습니다. ${label} 이름을 다시 확인해 주세요.`, `[KDS 일괄] ${label} 없음: ${target}`);
    const keys = new Set(hits.map((g) => (scope === "main" ? g.main : `${g.main}|${g.sub}`)));
    rows = rows.filter((r) =>
      keys.has(scope === "main" ? String(r.lngMainGroup) : `${r.lngMainGroup}|${r.lngSubGroup}`)
    );
    what = `${[...new Set(hits.map((g) => g.name))].join(", ")} ${label} 메뉴`;
  } else if (scope === "name") {
    if (!t) return endAiKdsBulk(`KDS출력을 ${verb} 메뉴 이름에 들어간 말을 말씀해 주세요. 예: 라떼 들어간 메뉴 KDS ${listOnly ? "값" : "2로"}`, "[KDS 일괄] 이름 조건 없음");
    const terms = [t, ...(edit.targetAliases || []).map(normAiText).filter((a) => a && a !== t)];
    rows = rows.filter((r) => aiMenuNameHit(r, terms));
    what = `이름에 '${target}' 들어간 메뉴`;
  }
  if (from >= 0) {
    rows = rows.filter((r) => Number(aiKdsText(r.lngKDS)) === from);
    what += ` 가운데 지금 KDS출력 ${from}인 메뉴`;
  }
  // 빼 달라고 한 말: 한 글자는 메뉴명이 그 글자로 시작할 때, 두 글자 이상은 메뉴명에 들어 있을 때 뺀다
  const excepts = (edit.targetExcept || []).map((x) => String(x ?? "").replace(/\s+/g, "").toLowerCase()).filter(Boolean);
  if (excepts.length > 0) {
    rows = rows.filter((r) => {
      const name = String(r.strName ?? "").replace(/\s+/g, "").toLowerCase();
      return !excepts.some((x) => (x.length === 1 ? name.startsWith(x) : name.includes(x)));
    });
    what += ` (제외: ${(edit.targetExcept || []).join(", ")})`;
  }
  // 메뉴 목록에 같은 메뉴코드가 두 줄 이상 있는 경우가 있어 메뉴코드마다 한 번만 센다
  const seenCodes = new Set();
  rows = rows.filter((r) => {
    const code = String(r.lngCode);
    if (seenCodes.has(code)) return false;
    seenCodes.add(code);
    return true;
  });
  if (rows.length === 0) return endAiKdsBulk(`${what}가 없습니다. 조건을 다시 말씀해 주세요.`, `[KDS ${listOnly ? "조회" : "일괄"}] 대상 없음: ${what}`);
  if (listOnly) return showAiKdsList(rows, what, from, rawScope === "menu" ? String(edit.target ?? "").trim() : "");
  const items = rows
    .filter((r) => Number(aiKdsText(r.lngKDS)) !== to)
    .map((r) => ({ code: String(r.lngCode), name: String(r.strName ?? ""), before: aiKdsText(r.lngKDS) }));
  const same = rows.length - items.length;
  if (items.length === 0) {
    return endAiKdsBulk(`${what} ${rows.length}개는 모두 이미 KDS출력 ${to}입니다. 바꿀 내용이 없습니다.`, `[KDS 일괄] ${what}: 모두 이미 ${to}`);
  }
  const seq = ++aiEditSeq;
  aiEditPending.value = { seq, row: { lngCode: "", strName: `메뉴 ${items.length}개` }, changes: {}, kdsBulk: { to, what, items } };
  const shown = items.slice(0, AI_KDS_SHOW_ROWS);
  const editRows = shown.map((i) => ({ label: `[${i.code}] ${i.name}`, before: i.before, after: String(to) }));
  if (items.length > shown.length) editRows.push({ label: `외 ${items.length - shown.length}개`, before: "", after: "" });
  const storeName = !isStoreImageFeatureEnabled.value && clickedStoreNm.value ? String(clickedStoreNm.value) : "";
  const warns = items.length >= 20 ? [`확인: 메뉴 ${items.length}개의 KDS출력을 한 번에 바꿉니다.`] : [];
  aiChatMessages.value.push({
    role: "assistant",
    content:
      `${storeName ? `${storeName}의 ` : ""}${what} ${items.length}개의 KDS출력을 ${aiKdsTo(to)} 바꿉니다.` +
      (same > 0 ? ` 이미 KDS출력 ${to}인 메뉴 ${same}개는 뺐습니다.` : "") +
      " 수정 저장을 누르면 모두 바로 저장됩니다.",
    editRows,
    editWarns: warns,
    editSeq: seq,
    local: true,
  });
  aiChatStep.value = "editConfirm";
  return `[KDS 일괄 확인 대기] ${what} ${items.length}개: KDS출력 → ${to}${same > 0 ? ` (이미 ${to}인 ${same}개 뺌)` : ""}`;
};
// KDS출력 조회 결과 보여 주기 (2026-12-24)
//  메뉴 하나를 물었고 이름이 똑같은 메뉴가 있으면 그 값을 먼저 한 문장으로 답한다.
//  지금 값을 말하지 않았으면 값별 메뉴 수를 먼저 보여 주고, 메뉴가 많으면(50개 넘음) KDS출력이 0이 아닌 메뉴만 나열한다
const AI_KDS_LIST_ROWS = 50;
const showAiKdsList = (rows, what, from, menuName) => {
  const storeName = !isStoreImageFeatureEnabled.value && clickedStoreNm.value ? String(clickedStoreNm.value) : "";
  const where = storeName ? `${storeName}의 ` : "";
  const line = (r) => `- [${r.lngCode}] ${r.strName}: KDS출력 ${aiKdsText(r.lngKDS)}`;
  const listPart = (list) =>
    list.slice(0, AI_KDS_LIST_ROWS).map(line).join("\n") + (list.length > AI_KDS_LIST_ROWS ? `\n… 외 ${list.length - AI_KDS_LIST_ROWS}개` : "");
  let text = "";
  let pick = null;
  if (menuName) {
    const key = normAiText(menuName);
    pick = rows.find((r) => normAiText(r.strName) === key || String(r.lngCode) === menuName) || (rows.length === 1 ? rows[0] : null);
    if (pick) text += `${where}'${pick.strName}'의 KDS출력은 ${aiKdsText(pick.lngKDS)}입니다.\n`;
    const others = rows.filter((r) => r !== pick);
    if (others.length > 0) text += `\n${pick ? "이름이 비슷한 다른 메뉴" : `${where}이름에 '${menuName}' 들어간 메뉴`} ${others.length}개\n` + listPart(others) + "\n";
  } else if (from >= 0) {
    text += `${where}${what} ${rows.length}개입니다.\n` + listPart(rows) + "\n";
  } else {
    const counts = new Map();
    rows.forEach((r) => {
      const v = Number(aiKdsText(r.lngKDS));
      counts.set(v, (counts.get(v) || 0) + 1);
    });
    text +=
      `${where}${what} ${rows.length}개의 KDS출력\n` +
      [...counts.entries()].sort((a, b) => a[0] - b[0]).map(([v, n]) => `- KDS출력 ${v} : ${n}개`).join("\n") +
      "\n";
    const nonZero = rows.filter((r) => Number(aiKdsText(r.lngKDS)) !== 0);
    if (rows.length > AI_KDS_LIST_ROWS) {
      text += nonZero.length > 0 ? `\nKDS출력이 0이 아닌 메뉴 ${nonZero.length}개\n` + listPart(nonZero) + "\n" : "\nKDS출력이 0이 아닌 메뉴는 없습니다.\n";
    } else {
      text += "\n" + listPart([...nonZero, ...rows.filter((r) => !nonZero.includes(r))]) + "\n";
    }
  }
  const sample = pick || rows[0];
  text += pick
    ? `\n바꾸려면 '${pick.strName} KDS 1로'처럼 말씀해 주세요.`
    : `\n바꾸려면 '${from >= 0 ? `KDS ${from}인 메뉴 전부 ${aiKdsTo(from === 0 ? 1 : 0)}` : `${sample.strName} KDS 1로`}'처럼 말씀해 주세요.`;
  if (pick) aiLastMenu = { code: String(pick.lngCode), name: String(pick.strName ?? "") };
  return endAiKdsBulk(text, `[KDS 조회] ${what}${menuName ? ` (${menuName})` : ""}: ${rows.length}개`);
};
// 일괄 저장: 메뉴 목록의 그 행들에 값을 넣고 기존 저장 로직(확인창 없이)으로 한 번에 저장
const saveAiKdsBulk = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const pending = aiEditPending.value;
  if (aiChatStep.value !== "editConfirm" || !pending?.kdsBulk || aiChatLoading.value) return;
  if (aiStoreGuardFails()) return;
  pushAiChatLocal("user", "수정 저장");
  if (hasAiUnsavedChanges()) {
    pushAiChatLocal("assistant", aiEditBlockText(), true);
    scrollAiChatLog();
    return;
  }
  const { to, what, items } = pending.kdsBulk;
  aiChatLoading.value = true;
  let saved = false;
  let failText = "";
  const done = [];
  try {
    for (const it of items) {
      // 같은 메뉴코드의 줄이 여러 개면 모두 같은 값으로 맞춘다
      const idxs = (rowData.value || []).map((r, i) => (String(r.lngCode) === it.code ? i : -1)).filter((i) => i >= 0);
      if (idxs.length === 0) continue;
      for (const idx of idxs) {
        changeRow.value = idx;
        await setAiField("lngKDS", String(to));
      }
      done.push(it);
    }
    if (done.length === 0) {
      failText = "메뉴 목록에서 대상 메뉴를 찾지 못했습니다. 다시 조회한 뒤 말씀해 주세요.";
    } else {
      saved = (await saveButton({ skipConfirm: true })) === true;
      if (!saved) {
        failText = "저장하지 못했습니다. 화면에 나온 안내를 확인해 주세요. 메뉴 목록에 바뀐 값이 남아 있으면 다시 조회해 주세요.";
      }
    }
  } finally {
    aiChatLoading.value = false;
  }
  if (!saved) {
    pushAiChatLocal("assistant", failText, true);
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  // 변경 기록: 메뉴마다 남긴다 (바뀐 값은 비고에. 10개씩 나눠 보낸다)
  aiChatLoading.value = true;
  try {
    for (let i = 0; i < done.length; i += 10) {
      await Promise.all(
        done
          .slice(i, i + 10)
          .map((it) => writeAiMenuLog("UPDATE", it.code, "", `AI KDS출력 일괄 변경 ${it.before} → ${to} (${what})`))
      );
    }
  } finally {
    aiChatLoading.value = false;
  }
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  aiAssistHistory.value = [];
  const missed = items.length - done.length;
  pushAiChatLocal(
    "assistant",
    `메뉴 ${done.length}개의 KDS출력을 ${aiKdsTo(to)} 바꿨습니다.` +
      (missed > 0 ? ` 메뉴 목록에서 찾지 못한 ${missed}개는 바꾸지 않았습니다.` : "") +
      " 포스·KDS에는 수신받은 뒤 반영됩니다.",
    true
  );
  aiChatSavedAndIdle.value = true;
  scrollAiChatLog();
  focusAiChatInput();
};

// 수정 요청 처리 (반환값은 대화 기록용 요약)
const startAiEdit = (edit) => {
  // 품절·판매 재개·미노출 요청은 품절 처리로 넘긴다 (2026-12-09)
  // 이미 등록된 메뉴의 메뉴키 추가·삭제·위치 조회 (2026-12-09)
  if (String(edit?.keyAction ?? "").trim()) return startAiKey(edit);
  if (String(edit?.soldStatus ?? "").trim()) return startAiSold(edit);
  // KDS출력 일괄 변경: 전체·대분류·소분류·이름 포함·지금 KDS 값으로 고른 메뉴 (2026-12-24)
  if (isAiKdsBulk(edit)) return startAiKdsBulk(edit);
  aiEditWarnIn = readAiEditWarn(edit);
  const changes = readAiEditChanges(edit);
  const ask = readAiEditAsk(edit);
  const pending = aiEditPending.value;
  // 대상 없이 바꿀 값만 말하면(예: '가격은 6000원으로') 준비 중인 메뉴에 합친다
  if (!String(edit.target ?? "").trim() && pending && pending.row) {
    return prepareAiEdit(pending.row, { ...pending.changes, ...changes }, ask);
  }
  if (hasAiUnsavedChanges()) {
    aiEditPending.value = null;
    aiChatStep.value = "intent";
    pushAiChatLocal("assistant", aiEditBlockText(), true);
    return "[수정] 저장하지 않은 변경이 있어 수정 불가";
  }
  let rows = findAiEditTargets(edit.target, edit.targetAliases || []);
  // 같은 이름의 메뉴가 여러 개인데 지금 판매가로 가리켰으면('5000원짜리') 그 판매가의 메뉴만 남긴다 (2026-12-09)
  const targetPrice =
    edit.targetPrice === undefined || edit.targetPrice === null || String(edit.targetPrice).trim() === ""
      ? -1
      : Number(edit.targetPrice);
  if (rows.length > 1 && targetPrice >= 0) {
    const byPrice = rows.filter((r) => Number(r.lngPrice) === targetPrice);
    if (byPrice.length > 0) rows = byPrice;
  }
  // 준비 중인 메뉴를 다시 가리키면(예: 확인 표를 본 뒤 '판매가는 6000원') 이전에 말한 변경과 합친다
  if (rows.length === 1 && pending && pending.row && String(rows[0].lngCode) === String(pending.row.lngCode)) {
    return prepareAiEdit(pending.row, { ...pending.changes, ...changes }, ask);
  }
  if (rows.length === 0) {
    aiEditPending.value = null;
    aiChatStep.value = "intent";
    pushAiChatLocal(
      "assistant",
      String(edit.target ?? "").trim()
        ? `'${edit.target}' 메뉴를 찾지 못했습니다. 메뉴명이나 메뉴코드를 다시 확인해 주세요.`
        : "수정할 메뉴의 메뉴명이나 메뉴코드를 말씀해 주세요.",
      true
    );
    return `[수정] 대상 메뉴 없음: ${edit.target || "-"}`;
  }
  if (rows.length > 1) {
    const candidates = rows.slice(0, AI_SEARCH_MAX_ROWS);
    aiEditPending.value = { seq: ++aiEditSeq, row: null, changes, candidates, ask };
    aiChatMessages.value.push({
      role: "assistant",
      content:
        `'${edit.target}'에 해당하는 메뉴가 ${rows.length}개입니다. 수정할 메뉴를 선택해 주세요.` +
        (rows.length > candidates.length ? ` (앞 ${candidates.length}개만 표시)` : ""),
      editPick: candidates,
      local: true,
    });
    aiChatStep.value = "editPick";
    return `[수정] '${edit.target}' 후보 ${rows.length}개, 선택 대기`;
  }
  return prepareAiEdit(rows[0], changes, ask);
};

const pickAiEditTarget = (row) => {
  const pending = aiEditPending.value;
  if (aiChatStep.value !== "editPick" || !pending || aiChatLoading.value) return;
  pushAiChatLocal("user", `[${row.lngCode}] ${row.strName}`);
  const summary = prepareAiEdit(row, pending.changes, pending.ask);
  // 대화 기록은 user/assistant 쌍으로 붙인다 (다음 질문을 더해도 user 로 시작하도록 짝수 개 유지)
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: `[${row.lngCode}] ${row.strName} 선택` },
    { role: "assistant", content: summary },
  ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
  scrollAiChatLog();
  focusAiChatInput();
};

// 대상 메뉴가 정해졌을 때: 분류 확인 → (필요하면 소분류 선택) → 변경 전/후 확인
const prepareAiEdit = (row, changes, ask = []) => {
  const c = { ...changes };
  // 메뉴명 앞·뒤에 붙일 글자: 지금 메뉴명(또는 함께 말한 새 메뉴명)에 붙인다. 이미 붙어 있으면 다시 붙이지 않는다 (2026-12-09)
  const affixBase = c.strName !== undefined ? c.strName : String(row.strName ?? "");
  const affix = { prefix: c.namePrefix || "", suffix: c.nameSuffix || "" };
  if (affix.prefix || affix.suffix) {
    c.strName =
      (affix.prefix && !affixBase.startsWith(affix.prefix) ? affix.prefix : "") +
      affixBase +
      (affix.suffix && !affixBase.endsWith(affix.suffix) ? affix.suffix : "");
  }
  delete c.namePrefix;
  delete c.nameSuffix;
  // 메뉴명 확인 문장: 이번 요청에 메뉴명 변경이 있으면 새로 받은 것, 없으면 같은 메뉴를 준비하던 앞의 것을 이어받는다
  const prevPending = aiEditPending.value;
  let nameWarn = null;
  if (aiEditWarnIn.has) {
    if (aiEditWarnIn.warn) {
      let suggestName = "";
      if (aiEditWarnIn.suggest) {
        suggestName =
          aiEditWarnIn.kind === "suffix"
            ? String(row.strName ?? "") + aiEditWarnIn.suggest
            : aiEditWarnIn.kind === "prefix"
            ? aiEditWarnIn.suggest + String(row.strName ?? "")
            : aiEditWarnIn.suggest;
      }
      nameWarn = { warn: aiEditWarnIn.warn, suggestName };
    }
  } else if (prevPending && prevPending.row && String(prevPending.row.lngCode) === String(row.lngCode)) {
    nameWarn = prevPending.nameWarn || null;
  }
  aiEditWarnIn = { has: false, warn: "", suggest: "", kind: "name" };
  const notes = [];
  if (c.lngMainGroup && !aiMainName(c.lngMainGroup)) {
    notes.push("말씀하신 대분류를 찾지 못했습니다.");
    delete c.lngMainGroup;
  }
  // 소분류만 말하면 그 소분류가 속한 대분류를 찾는다 (지금 대분류에 있으면 그대로)
  if (c.lngSubGroup && !c.lngMainGroup && !aiSubName(row.lngMainGroup, c.lngSubGroup)) {
    const owners = (SubMenuGroup.value || []).filter((i) => String(i.GroupCd) === c.lngSubGroup);
    if (owners.length === 1) {
      c.lngMainGroup = String(owners[0].sublngMajor);
    }
  }
  const mainAfter = c.lngMainGroup ?? String(row.lngMainGroup);
  if (c.lngSubGroup && !aiSubName(mainAfter, c.lngSubGroup)) {
    notes.push("말씀하신 소분류를 찾지 못했습니다.");
    delete c.lngSubGroup;
  }
  // 지금 값과 같은 항목은 뺀다 (대분류가 바뀌면 소분류는 남긴다)
  const mainChanged = c.lngMainGroup !== undefined && c.lngMainGroup !== String(row.lngMainGroup);
  if (!mainChanged) delete c.lngMainGroup;
  if (c.strName !== undefined && c.strName === String(row.strName)) delete c.strName;
  if (c.lngPrice !== undefined && Number(c.lngPrice) === Number(row.lngPrice)) delete c.lngPrice;
  if (!mainChanged && c.lngSubGroup !== undefined && c.lngSubGroup === String(row.lngSubGroup)) {
    delete c.lngSubGroup;
  }
  if (c.lngTax !== undefined && aiEditFieldText("lngTax", row) === aiEditFieldText("lngTax", c)) {
    delete c.lngTax;
  }
  if (c.blnInactive !== undefined && isAiInactive(row) === (c.blnInactive === "1")) delete c.blnInactive;
  if (c.lngKDS !== undefined && aiKdsText(row.lngKDS) === aiKdsText(c.lngKDS)) delete c.lngKDS;

  aiEditPending.value = { seq: ++aiEditSeq, row, changes: c, nameWarn: c.strName !== undefined ? nameWarn : null };
  const title = `[${row.lngCode}] ${row.strName}`;
  if (notes.length > 0) pushAiChatLocal("assistant", notes.join(" "), true);

  if (Object.keys(c).length === 0) {
    // 지금과 같은 대분류만 말하면 그 대분류 안에서 소분류를 바꾸려는 뜻으로 보고 소분류를 고르게 한다 (2026-11-27)
    const sameMain =
      changes.lngMainGroup !== undefined &&
      String(changes.lngMainGroup) === String(row.lngMainGroup) &&
      !changes.lngSubGroup &&
      notes.length === 0;
    if (sameMain) {
      aiEditPending.value.subMain = String(row.lngMainGroup);
      aiChatStep.value = "editSub";
      pushAiChatLocal(
        "assistant",
        `지금도 '${aiMainName(row.lngMainGroup)}' 대분류입니다. 바꿀 소분류를 선택해 주세요. (지금: ${aiEditFieldText("lngSubGroup", row)})`
      );
      return `[수정 준비] ${title}: 같은 대분류, 소분류 선택 대기`;
    }
    // 바꿀 항목을 이미 말했으면(예: '가격변경') 항목을 다시 묻지 않고 그 항목의 새 값만 묻는다 (2026-12-07)
    const askList = AI_EDIT_FIELDS.filter((f) => (ask || []).includes(f.key) && changes?.[f.key] === undefined);
    if (askList.length > 0 && notes.length === 0) {
      aiChatStep.value = "intent";
      const names = askList.map((f) => f.label).join("·");
      const now = askList
        .map((f) => (askList.length > 1 ? `${f.label} ` : "") + aiEditFieldText(f.key, row))
        .join(", ");
      pushAiChatLocal("assistant", `${title} 메뉴의 새 ${names}${aiObjParticle(names)} 말씀해 주세요. (지금: ${now})`);
      // 한 항목의 새 값을 물었으면 다음 답(값만)은 화면이 바로 받는다 (handleAiEditAskValue, 2026-12-23)
      aiEditPending.value.askWait = askList.map((f) => f.key);
      aiEditPending.value.askStore = String(nowStoreCd.value ?? "");
      return `[수정 준비] ${title}: ${names} 새 값 대기`;
    }
    aiChatStep.value = "intent";
    // 말한 값이 모두 지금 값과 같으면 그렇다고 알린다 (같은 질문만 되풀이하지 않게)
    const askedSame = Object.keys(changes || {}).length > 0 && notes.length === 0;
    // 같은 값이면 어느 매장의 지금 값인지 함께 알린다 (2026-12-23 #3586: 다른 매장을 바꾸려던 것을 알아채지 못해 같은 말을 되풀이함)
    const sameFields = AI_EDIT_FIELDS.filter((f) => changes?.[f.key] !== undefined);
    const sameStore = !isStoreImageFeatureEnabled.value && clickedStoreNm.value ? String(clickedStoreNm.value) : "";
    let sameText = "";
    if (askedSame && sameFields.length > 0) {
      sameText =
        (sameStore ? `${sameStore}의 ` : "") +
        `${title} 메뉴는 지금도 ${sameFields.map((f) => `${f.label} ${aiEditFieldText(f.key, row)}`).join(", ")}입니다.` +
        (sameStore ? " 다른 매장의 메뉴라면 매장을 바꾼 뒤 다시 말씀해 주세요." : "") +
        " ";
    } else if (askedSame) {
      sameText = "말씀하신 값이 지금 값과 같습니다. ";
    }
    pushAiChatLocal(
      "assistant",
      sameText + `${title} 메뉴에서 바꿀 내용을 말씀해 주세요. (메뉴명·판매가·대분류·소분류·과세구분·사용여부·KDS출력)`
    );
    return `[수정 준비] ${title}: 바꿀 내용 대기`;
  }
  // 대분류만 바꾸면 소분류를 새로 골라야 한다
  if (mainChanged && !c.lngSubGroup) {
    const subs = (SubMenuGroup.value || []).filter((i) => String(i.sublngMajor) === c.lngMainGroup);
    if (subs.length === 0) {
      delete c.lngMainGroup;
      aiChatStep.value = "intent";
      pushAiChatLocal(
        "assistant",
        "선택한 대분류에 등록된 소분류가 없어 분류를 바꿀 수 없습니다. 다른 대분류를 말씀해 주세요.",
        true
      );
      return `[수정 준비] ${title}: 대분류에 소분류 없음`;
    }
    if (subs.length === 1) {
      c.lngSubGroup = String(subs[0].GroupCd);
      pushAiChatLocal(
        "assistant",
        `소분류가 하나뿐이라 '[${subs[0].GroupCd}] ${subs[0].subGroupNm}'(으)로 자동 선택합니다.`,
        true
      );
    } else {
      aiChatStep.value = "editSub";
      pushAiChatLocal("assistant", "소분류를 선택해 주세요.");
      return `[수정 준비] ${title}: 대분류 ${aiMainName(c.lngMainGroup)}, 소분류 선택 대기`;
    }
  }
  return showAiEditConfirm();
};

// 변경 전/후 표 + 수정 저장/취소
const showAiEditConfirm = () => {
  const { row, changes } = aiEditPending.value;
  const after = { ...row, ...changes };
  // 저장 전에 한 번 더 확인할 것: 오타·뜻 모를 메뉴명(AI 판단), 지금 값과 크게 다른 판매가 (2026-12-09)
  const warns = [];
  const nameWarn = aiEditPending.value.nameWarn;
  if (nameWarn && changes.strName !== undefined) {
    const suggest = nameWarn.suggestName && nameWarn.suggestName !== changes.strName ? nameWarn.suggestName : "";
    aiEditPending.value.suggestName = suggest;
    warns.push(
      `확인: ${nameWarn.warn}` +
        (suggest
          ? ` 추천 메뉴명은 '${suggest}' 입니다. 추천 메뉴명으로 하려면 '추천'이라고 입력하고, 입력하신 그대로면 수정 저장을 눌러 주세요.`
          : " 입력하신 그대로 맞으면 수정 저장을 눌러 주세요.")
    );
  }
  const priceWarn = aiEditPriceWarn(row, changes);
  if (priceWarn) warns.push(`확인: ${priceWarn}`);
  const rows = AI_EDIT_FIELDS.filter(
    (f) => f.key in changes || (f.key === "lngSubGroup" && "lngMainGroup" in changes)
  ).map((f) => ({
    label: f.label,
    before: aiEditFieldText(f.key, row),
    after: aiEditFieldText(f.key, after),
  }));
  aiChatMessages.value.push({
    role: "assistant",
    content: `[${row.lngCode}] ${row.strName} 메뉴를 아래와 같이 수정합니다. 수정 저장을 누르면 바로 저장됩니다.`,
    editRows: rows,
    editWarns: warns,
    editSeq: aiEditPending.value.seq,
    local: true,
  });
  aiChatStep.value = "editConfirm";
  return `[수정 확인 대기] [${row.lngCode}] ${row.strName}: ${rows
    .map((r) => `${r.label} ${r.before} → ${r.after}`)
    .join(", ")}${warns.length > 0 ? ` (확인 요청: ${warns.join(" ")})` : ""}`;
};

const cancelAiEdit = () => {
  if (aiChatStep.value !== "editConfirm" || aiChatLoading.value) return;
  pushAiChatLocal("user", "취소");
  aiEditPending.value = null;
  aiChatStep.value = "intent";
  aiAssistHistory.value = [];
  pushAiChatLocal("assistant", "수정을 취소했습니다. 원하시는 작업을 입력해 주세요.", true);
  runAiEditQueue();
  scrollAiChatLog();
  focusAiChatInput();
};

// 수정 저장: 메뉴 목록에서 그 행을 선택하고(상세정보 표시) 값을 그리드에 넣은 뒤 기존 저장 로직(확인창 없이)으로 저장
const saveAiEdit = async () => {
  if (aiEditPending.value?.kdsBulk) return saveAiKdsBulk();
  if (aiEditPending.value?.key) return saveAiKey();
  if (aiEditPending.value?.sold) return saveAiSold();
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const pending = aiEditPending.value;
  if (aiChatStep.value !== "editConfirm" || !pending || !pending.row || aiChatLoading.value) return;
  if (aiStoreGuardFails()) return;
  pushAiChatLocal("user", "수정 저장");
  if (hasAiUnsavedChanges()) {
    pushAiChatLocal("assistant", aiEditBlockText(), true);
    scrollAiChatLog();
    return;
  }
  const { row, changes } = pending;
  const code = String(row.lngCode);
  aiChatLoading.value = true;
  let saved = false;
  let failText = "";
  let beforeJson = "";
  try {
    // 수정 로그의 '수정 전' 값: 저장하기 전에 DB(slsMenu) 현재 행을 받아 둔다
    beforeJson = await fetchAiMenuSnapshot(code);
    const idx = await focusAiMenuRow(code);
    // 상세정보가 그 메뉴로 바뀌었는지 확인한 뒤에만 값을 넣는다
    if (idx < 0 || String(gridvalue3.value) !== code) {
      failText = "메뉴 목록에서 이 메뉴를 선택하지 못했습니다. 메뉴명/코드 검색칸을 비우고 다시 조회한 뒤 수정해 주세요.";
    } else {
      changeRow.value = idx;
      if (changes.strName !== undefined) {
        gridvalue6.value = changes.strName;
        await setAiField("strName", changes.strName);
      }
      if (changes.lngPrice !== undefined) {
        gridvalue10.value = formatAiPrice(changes.lngPrice);
        await setAiField("lngPrice", changes.lngPrice);
      }
      if (changes.lngMainGroup !== undefined) {
        gridvalue1.value = changes.lngMainGroup;
        setSubCd3();
        await setAiField("lngMainGroup", changes.lngMainGroup);
      }
      if (changes.lngSubGroup !== undefined) {
        gridvalue2.value = changes.lngSubGroup;
        await setAiField("lngSubGroup", changes.lngSubGroup);
      }
      if (changes.lngTax !== undefined) {
        gridvalue12.value = changes.lngTax;
        await setAiField("lngTax", changes.lngTax);
      }
      if (changes.blnInactive !== undefined) {
        gridvalue13.value = changes.blnInactive;
        await setAiField("blnInactive", changes.blnInactive);
      }
      if (changes.lngKDS !== undefined) {
        gridvalue38.value = changes.lngKDS;
        await setAiField("lngKDS", changes.lngKDS);
      }
      saved = (await saveButton({ skipConfirm: true })) === true;
      if (!saved) {
        failText = "수정하지 못했습니다. 화면에 나온 안내를 확인해 주세요. 메뉴 목록에 바뀐 값이 남아 있으면 다시 조회해 주세요.";
      }
    }
  } finally {
    aiChatLoading.value = false;
  }
  if (saved) {
    // 수정 로그: 수정 후 값은 서버가 slsMenu 에서 다시 읽고, 바뀐 항목도 서버가 전후를 비교해 남긴다
    aiChatLoading.value = true;
    await writeAiMenuLog("UPDATE", code, beforeJson, "AI 메뉴 관리 수정");
    aiChatLoading.value = false;
    aiEditPending.value = null;
    aiChatStep.value = "intent";
    aiAssistHistory.value = [];
    pushAiChatLocal("assistant", `'${changes.strName || row.strName}' 메뉴를 수정했습니다.`, true);
    aiChatSavedAndIdle.value = true;
    if (aiEditQueue.length > 0) {
      aiChatSavedAndIdle.value = false;
      runAiEditQueue();
    }
  } else {
    pushAiChatLocal("assistant", failText, true);
  }
  scrollAiChatLog();
  focusAiChatInput();
};

// 화면에서 끝낼 수 있는 입력(수정 메뉴 선택·소분류 선택·수정 저장/취소)은 AI를 부르지 않는다
// 수정할 항목 이름만 말했는지 (값이 없는 말). '과세'·'사용'·'미사용'처럼 값 자체인 말은 AI 가 처리한다 (2026-11-27)
const AI_EDIT_FIELD_WORDS = [
  { re: /^(메뉴명|메뉴이름|이름)$/, field: "strName" },
  { re: /^(판매가|가격|단가)$/, field: "lngPrice" },
  { re: /^(대분류|분류)$/, field: "lngMainGroup" },
  { re: /^소분류$/, field: "lngSubGroup" },
  { re: /^(과세구분|과세여부|면세여부)$/, field: "lngTax" },
  { re: /^사용여부$/, field: "blnInactive" },
  { re: /^kds(출력|값|설정)?$/i, field: "lngKDS" },
];
const aiEditFieldOnly = (text) => {
  const base = String(text || "")
    .replace(/\s+/g, "")
    .replace(/[.!?~]+$/, "");
  // 뒤에 붙은 '변경해줘' 등을 뗀 말, 거기서 조사까지 뗀 말 순으로 본다 ('판매가'의 '가'를 조사로 떼지 않게 원래 말부터)
  const noVerb = base.replace(/(변경|수정|바꾸기|바꿀래|바꿔|바꿔줘|바꿔주세요|변경해줘|수정해줘|바꾸고싶어|바꾸려고)(요)?$/, "");
  const plain = noVerb.replace(/요$/, "");
  const candidates = [base, noVerb, plain, plain.replace(/(을|를|은|는|이|가)$/, "")];
  for (const t of candidates) {
    const hit = AI_EDIT_FIELD_WORDS.find((w) => w.re.test(t));
    if (hit) return hit.field;
  }
  return "";
};
const askAiEditField = (pending, field, text) => {
  const row = pending.row;
  const title = `[${row.lngCode}] ${row.strName}`;
  const label = (AI_EDIT_FIELDS.find((f) => f.key === field) || {}).label || field;
  const now = aiEditFieldText(field, row);
  pushAiChatLocal("user", text);
  if (field === "lngMainGroup") {
    aiChatStep.value = "editMain";
    pushAiChatLocal("assistant", `바꿀 대분류를 선택해 주세요. (지금: ${now})`);
  } else if (field === "lngSubGroup") {
    pending.subMain = String(row.lngMainGroup);
    aiChatStep.value = "editSub";
    pushAiChatLocal("assistant", `바꿀 소분류를 선택해 주세요. (지금: ${now})`);
  } else {
    pending.askField = field;
    aiChatStep.value = "editValue";
    const ask = {
      strName: "새 메뉴명을 입력해 주세요.",
      lngPrice: "새 판매가를 숫자로 입력해 주세요. (예: 12000)",
      lngTax: "과세 또는 면세로 입력해 주세요.",
      blnInactive: "사용 또는 미사용으로 입력해 주세요.",
      lngKDS: `새 KDS출력 값을 숫자로 입력해 주세요. (0~${AI_KDS_MAX})`,
    }[field];
    pushAiChatLocal("assistant", `${ask} (지금: ${now})`);
  }
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: text },
    { role: "assistant", content: `[수정 준비] ${title}: ${label} 값 대기` },
  ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
  scrollAiChatLog();
  focusAiChatInput();
};
// editValue 단계 답: 값을 읽어 변경 전/후 확인으로 넘긴다. 읽지 못하면 다시 묻는다
const parseAiEditPrice = (text) => {
  const t = String(text || "").replace(/[\s,원]/g, "");
  if (/^\d+$/.test(t)) return Number(t);
  const m = t.match(/^(?:(\d+)만)?(?:(\d+)천)?$/);
  if (m && (m[1] || m[2])) return Number(m[1] || 0) * 10000 + Number(m[2] || 0) * 1000;
  return -1;
};
const answerAiEditValue = (pending, text) => {
  const field = pending.askField;
  const t = String(text || "").trim();
  let changes = null;
  if (field === "strName" && t !== "") changes = { strName: t.slice(0, 50) };
  if (field === "lngPrice") {
    const p = parseAiEditPrice(t);
    if (p >= 0) changes = { lngPrice: String(p) };
  }
  if (field === "lngTax") {
    if (/면세/.test(t)) changes = { lngTax: "2" };
    else if (/과세/.test(t)) changes = { lngTax: "0" };
  }
  if (field === "blnInactive") {
    if (/미사용|사용\s*안/.test(t)) changes = { blnInactive: "1" };
    else if (/^사용/.test(t)) changes = { blnInactive: "0" };
  }
  if (field === "lngKDS") {
    const m = t.replace(/\s+/g, "").match(/^(?:kds(?:출력)?)?(\d{1,2})(?:번|으로|로)?$/i);
    if (m && Number(m[1]) <= AI_KDS_MAX) changes = { lngKDS: String(Number(m[1])) };
  }
  if (!changes && /^(취소|그만|아니)/.test(t)) {
    pushAiChatLocal("user", t);
    aiEditPending.value = null;
    aiChatStep.value = "intent";
    aiAssistHistory.value = [];
    pushAiChatLocal("assistant", "수정을 취소했습니다. 원하시는 작업을 입력해 주세요.", true);
    scrollAiChatLog();
    return true;
  }
  pushAiChatLocal("user", t);
  if (!changes) {
    pushAiChatLocal("assistant", "알아듣지 못했습니다. 다시 입력해 주세요. (그만두려면 '취소')", true);
    scrollAiChatLog();
    return true;
  }
  delete pending.askField;
  const summary = prepareAiEdit(pending.row, changes);
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: t },
    { role: "assistant", content: summary },
  ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
  scrollAiChatLog();
  focusAiChatInput();
  return true;
};

const handleAiEditLocalInput = (text) => {
  const pending = aiEditPending.value;
  if (!pending) return false;
  if (aiChatStep.value === "editPick") {
    const row = (pending.candidates || []).find(
      (r) => String(r.lngCode) === text || normAiText(r.strName) === normAiText(text)
    );
    if (row) {
      pickAiEditTarget(row);
      return true;
    }
  }
  // 분류를 고르는 중 '취소' (2026-11-27)
  if ((aiChatStep.value === "editMain" || aiChatStep.value === "editSub") && /^(취소|그만)/.test(text)) {
    pushAiChatLocal("user", text);
    aiEditPending.value = null;
    aiChatStep.value = "intent";
    aiAssistHistory.value = [];
    pushAiChatLocal("assistant", "수정을 취소했습니다. 원하시는 작업을 입력해 주세요.", true);
    scrollAiChatLog();
    return true;
  }
  if (aiChatStep.value === "editMain" || aiChatStep.value === "editSub") {
    const g = aiChatGroupChoices.value.find(
      (c) => c.code === text || normAiText(c.name) === normAiText(text)
    );
    if (g) {
      chooseAiChatGroup(g);
      return true;
    }
  }
  if (aiChatStep.value === "editValue" && pending.row && pending.askField) {
    return answerAiEditValue(pending, text);
  }
  // 메뉴를 정한 뒤 바꿀 항목 이름만 말한 경우(예: '대분류', '판매가 바꿀래'): AI 에 다시 묻지 않고 바로 고르게 하거나 값을 묻는다
  //  (2026-11-27: AI 에 보내면 값이 없어 같은 질문을 되풀이하거나, 바꿀 수 있는 분류를 못 바꾼다고 답함)
  if (aiChatStep.value === "intent" && pending.row && Object.keys(pending.changes || {}).length === 0) {
    const field = aiEditFieldOnly(text);
    if (field) {
      askAiEditField(pending, field, text);
      return true;
    }
  }
  if (aiChatStep.value === "editConfirm") {
    if (pending.row && pending.suggestName && /^추천/.test(String(text || "").trim())) {
      pushAiChatLocal("user", text);
      aiEditWarnIn = { has: true, warn: "", suggest: "", kind: "name" };
      const summary = prepareAiEdit(pending.row, { ...pending.changes, strName: pending.suggestName });
      aiAssistHistory.value = [
        ...aiAssistHistory.value,
        { role: "user", content: "추천 메뉴명으로 변경" },
        { role: "assistant", content: summary || "처리했습니다." },
      ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
      scrollAiChatLog();
      focusAiChatInput();
      return true;
    }
    if (AI_CHAT_CONFIRM_WORDS.includes(text) || /^(수정\s*)?저장/.test(text)) {
      saveAiEdit();
      return true;
    }
    if (/^(취소|아니|그만)/.test(text)) {
      cancelAiEdit();
      return true;
    }
  }
  return false;
};

// 등록 중에 조회·질문으로 보는 말과, 답한 뒤 다시 보여 줄 등록 단계 질문
const AI_SIDE_ASK_RE = /(찾아|조회|검색|보여\s*줘|뭐야|뭔가요|무엇|어떻게|어디서|알려|매출|팔린)/;
const AI_REGISTER_REASK = {
  name: "메뉴명을 입력해 주세요.",
  price: "판매가를 입력해 주세요.",
  main: "대분류를 선택해 주세요.",
  sub: "소분류를 선택해 주세요.",
  confirm: "입력하신 내용이 맞는지 확인해 주세요.",
};

// 시작·조회·수정·질문 단계 입력: 작업 종류를 AI(chatAssist)로 판단한다
// keepStep: 등록 중에 들어온 조회·질문이면 그 등록 단계 (답한 뒤 그 단계로 돌아감)
// fromQueue: 여러 메뉴 수정의 다음 문장을 화면이 대신 보내는 경우 (대기열을 건드리지 않는다)
const sendAiAssist = async (text, keepStep = "", fromQueue = false) => {
  if (!keepStep && (handleAiSoldLocalInput(text) || handleAiEditLocalInput(text))) return;
  const userMsgIndex = aiChatMessages.value.length;
  pushAiChatLocal("user", text);
  const history = [...aiAssistHistory.value, { role: "user", content: text }].slice(
    -AI_ASSIST_MAX_MESSAGES
  );
  aiChatLoading.value = true;
  scrollAiChatLog();
  let errorText = "AI 요청 중 오류가 발생했습니다.";
  try {
    const res = await chatAssist(
      groupCd.value,
      nowStoreCd.value,
      JSON.stringify(history),
      buildAiGroupList(),
      buildAiMenuStats()
    );
    if (res.data.RESULT_CD !== "00") {
      errorText = res.data.RESULT_NM;
      throw new Error(errorText);
    }
    aiChatTestMode.value = res.data.RESULT_NM === "TEST_MODE";
    const nameWait = aiNameWait;
    aiNameWait = null;
    const waitEdit = res.data.EDIT || {};
    const waitHandled = res.data.INTENT === "edit" && (String(waitEdit.soldStatus ?? "").trim() || String(waitEdit.keyAction ?? "").trim());
    if (nameWait && !keepStep && !waitHandled && res.data.INTENT !== "register" && aiIsBareName(text) && aiNameResolves(text)) {
      // 메뉴 이름을 물은 뒤 이름만 답한 경우: AI가 되묻거나 조회로 답해도 물어 둔 일(품절·메뉴키)로 이어간다
      res.data.INTENT = "edit";
      res.data.EDIT_MORE = [];
      res.data.EDIT = {
        target: String(text).trim(),
        targetAliases: [],
        targetExcept: [],
        soldStatus: nameWait.kind === "sold" ? nameWait.status : "",
        soldScope: "menu",
        keyAction: nameWait.kind === "key" ? nameWait.want : "",
        keyScreen: "",
      };
    }
    const intent = res.data.INTENT;
    if (keepStep) {
      let sideSummary;
      if (AI_INFO_INTENTS.includes(intent)) {
        sideSummary = await runAiInfoIntent(intent, res.data);
      } else if (isCommonMenuReadOnly.value) {
        sideSummary = COMMON_MENU_READONLY_TEXT;
        pushAiChatLocal("assistant", sideSummary, true);
      } else {
        sideSummary = "메뉴 등록 중에는 다른 메뉴를 수정하거나 새로 등록할 수 없습니다. 지금 메뉴를 마치거나 새 대화에서 해 주세요.";
        pushAiChatLocal("assistant", sideSummary, true);
      }
      aiAssistHistory.value = [...history, { role: "assistant", content: sideSummary }];
      aiChatStep.value = keepStep;
      pushAiChatLocal("assistant", AI_REGISTER_REASK[keepStep]);
      return;
    }
    // 매장 계정 + 공통 메뉴: 등록·수정 요청은 안내만 하고 조회·매출·질문만 처리
    // 메뉴키·품절은 메뉴 마스터가 아니라 그 매장이 직접 관리하는 설정이라 조회 전용 계정도 할 수 있다 (2026-12-09)
    const storeKeyEdit = intent === "edit" && !!String(res.data.EDIT?.keyAction ?? "").trim();
    const storeSoldEdit = intent === "edit" && !!String(res.data.EDIT?.soldStatus ?? "").trim();
    // 메뉴키는 「메뉴키 설정」 화면 권한이 있는 계정만 (계정의 메뉴 목록을 못 읽은 경우는 막지 않는다)
    if (isCommonMenuReadOnly.value && storeKeyEdit && !aiKeyScreenAllowed()) {
      const noKey = "메뉴키 설정 화면 권한이 없습니다. 관리자에게 문의해 주세요.";
      aiEditPending.value = null;
      pushAiChatLocal("assistant", noKey, true);
      aiAssistHistory.value = [...history, { role: "assistant", content: noKey }];
      return;
    }
    if (isCommonMenuReadOnly.value && (intent === "register" || intent === "edit" || intent === "groupAdd") && !storeKeyEdit && !storeSoldEdit) {
      aiEditPending.value = null;
      pushAiChatLocal("assistant", COMMON_MENU_READONLY_TEXT, true);
      aiAssistHistory.value = [...history, { role: "assistant", content: COMMON_MENU_READONLY_TEXT }];
      return;
    }
    if (intent === "register") {
      aiAssistHistory.value = [];
      if (res.data.HAS_MENU_INFO === "Y") {
        // 메뉴 정보가 있으면 AI가 정리한 메뉴 정보(REPLY, 없으면 입력 문장)를 등록 대화(chatMenu)의 첫 입력으로 보낸다.
        // 입력 문장과 같으면 그 말풍선을 그대로 쓰고, 다르면(예: '등록해줘' → '아메리카노') 넘기는 말은 화면에 보이지 않게 한다
        const registerText = String(res.data.REPLY || "").trim() || text;
        if (registerText === text) {
          aiChatMessages.value.splice(userMsgIndex);
        } else {
          aiChatHideNextUser = true;
        }
        aiEditPending.value = null;
        aiChatStep.value = "name";
        aiChatHistoryStart.value = aiChatMessages.value.length;
        aiChatLoading.value = false;
        aiChatText.value = registerText;
        await sendAiChat();
      } else {
        startAiRegister();
      }
      return;
    }
    // 대분류·소분류 새로 만들기 (2026-12-18, #3464 '이벤트 대그룹 신규 생성'). 소분류인데 대분류를 말하지 않았으면 대분류부터 고르게 한다
    if (intent === "groupAdd") {
      aiEditPending.value = null;
      if (!fromQueue) aiEditQueue = [];
      const newMain = String(res.data.NEW_MAIN_NAME || "").trim();
      const newSub = String(res.data.NEW_SUB_NAME || "").trim();
      let groupSummary;
      if (!newMain && !newSub) {
        groupSummary = "만들 분류 이름을 말씀해 주세요. 예: '이벤트 대분류 만들어 줘', 'HOT BEVERAGE에 시즌 소분류 만들어 줘'";
        pushAiChatLocal("assistant", groupSummary, true);
        aiChatStep.value = "intent";
      } else {
        groupSummary = handleAiNewGroup(newSub ? "SUB" : "MAIN", newSub || newMain, null, "assist", String(res.data.SEARCH?.mainGroup ?? ""));
      }
      aiAssistHistory.value = [...history, { role: "assistant", content: groupSummary || "처리했습니다." }];
      return;
    }
    let summary;
    if (intent === "edit") {
      // 한 문장에 메뉴 여러 개: 두 번째부터 대기열에 두고 하나씩 처리한다. 확인 중에 값만 고쳐 말한 경우는 대기열을 그대로 둔다
      const moreEdits = (Array.isArray(res.data.EDIT_MORE) ? res.data.EDIT_MORE : [])
        .map((t) => String(t || "").trim())
        .filter(Boolean)
        .slice(0, 9);
      if (!fromQueue && (moreEdits.length > 0 || !aiEditPending.value)) aiEditQueue = moreEdits;
      if (!fromQueue && moreEdits.length > 0) {
        pushAiChatLocal("assistant", `메뉴 ${moreEdits.length + 1}개를 순서대로 수정합니다. 하나씩 확인해 주세요.`, true);
      }
      summary = startAiEdit(res.data.EDIT || {});
    } else {
      aiEditPending.value = null;
      if (!fromQueue) aiEditQueue = [];
      aiChatStep.value = "intent";
      summary = await runAiInfoIntent(intent, res.data);
    }
    aiAssistHistory.value = [...history, { role: "assistant", content: summary || "처리했습니다." }];
    // 첫 메뉴를 못 찾았으면 다음 요청으로 넘어간다
    if (intent === "edit" && aiChatStep.value === "intent") runAiEditQueue();
  } catch (error) {
    // 실패한 질문은 대화에서 빼고 입력창에 되돌린다
    aiChatMessages.value.splice(userMsgIndex);
    aiChatText.value = text;
    Swal.fire({
      title: "AI 대화",
      text: errorText,
      icon: "error",
      confirmButtonText: "확인",
    });
  } finally {
    aiChatLoading.value = false;
    scrollAiChatLog();
    focusAiChatInput();
  }
};

// 같은 매장에 같은 메뉴코드가 있으면 저장 프로시저(MERGE)가 기존 메뉴를 덮어쓰므로, 조회된 메뉴와 대화 중 다른 메뉴의 코드를 모두 사용 중으로 본다
const getUsedMenuCodes = (exceptIndex) => {
  const used = new Set(
    (rowData.value || [])
      .map((r) => String(r.lngCode ?? ""))
      .filter((c) => c !== "" && c !== "undefined")
  );
  aiChatItems.value.forEach((item, idx) => {
    if (idx !== exceptIndex && item.lngCode) used.add(item.lngCode);
  });
  return used;
};

// 메뉴코드 예시: 같은 대분류·소분류의 4~9자리 코드 중 가장 큰 번호 + 1 (사용 중이면 다음 번호, 9자리 이하)
const suggestMenuCode = (item, used) => {
  const codes = (rowData.value || [])
    .filter(
      (r) =>
        String(r.lngMainGroup) === item.lngMainGroup &&
        String(r.lngSubGroup) === item.lngSubGroup
    )
    .map((r) => String(r.lngCode ?? ""))
    .filter((c) => /^\d{4,9}$/.test(c))
    .map(Number);
  if (codes.length === 0) return "";
  return findFreeMenuCode(Math.max(...codes) + 1, used);
};

// start 부터 올라가며 사용 중이 아닌 첫 번호 (4~9자리 범위)
const findFreeMenuCode = (start, used) => {
  let next = Math.max(start, 1000);
  while (next <= 999999999 && used.has(String(next))) next++;
  return next <= 999999999 ? String(next) : "";
};

// 적용 가능: 메뉴명·판매가·대분류·소분류(normalizeAiRow) + 메뉴코드 숫자 4~9자리
const refreshAiChatComplete = (item) => {
  item.complete = item.baseComplete && /^\d{4,9}$/.test(item.lngCode || "");
};

// 메뉴코드 제안·중복 확인: DB(slsMenu, 분류가 삭제된 메뉴 포함) 기준 프로시저를 쓰고, 대화 중 다른 메뉴의 코드도 피한다.
// 프로시저가 아직 없거나 오류면 화면에 조회된 메뉴 목록 기준으로 계산한다
// inputCode 가 있으면 그 코드의 사용 여부(inputUsed)와, 사용 중일 때의 다음 빈 번호(code)를 돌려준다
const fetchMenuCodeSuggestion = async (item, inputCode, index) => {
  const result = await fetchMenuCodeSuggestionByGroup(item, inputCode, index);
  if (inputCode || result.code) return result;
  // 분류에 기존 메뉴가 없어 제안할 번호가 없으면 '대분류코드 + 소분류코드 + 10' 으로 만든다 (4~9자리일 때만).
  // 이미 쓰는 번호면 그 다음 빈 번호
  const base = `${item.lngMainGroup ?? ""}${item.lngSubGroup ?? ""}10`;
  if (/^\d{4,9}$/.test(base)) {
    const checked = await fetchMenuCodeSuggestionByGroup(item, base, index);
    const code = checked.inputUsed ? checked.code : base;
    if (code) return { code, inputUsed: false };
  }
  // 메뉴코드(lngCode)는 DB 에서 INT 라 자릿수가 커지면 오류가 나므로, 위 규칙으로 9자리 안에서 만들 수 없으면 6자리로 자동 생성한다
  return { code: await suggestSixDigitMenuCode(item, index), inputUsed: false };
};

// 6자리 메뉴코드 자동 생성: 메뉴코드 생성 규칙과 같게 같은 분류의 6자리 코드 중 가장 큰 번호 + 1 부터,
// 그 분류에 6자리 코드가 없으면 100000 부터 비어 있는 번호를 차례로 찾는다 (DB 중복 확인 포함). 못 찾으면 빈 문자열
const SIX_DIGIT_MIN = 100000;
const SIX_DIGIT_MAX = 999999;
const suggestSixDigitMenuCode = async (item, index) => {
  const used = getUsedMenuCodes(index);
  const groupSix = (rowData.value || [])
    .filter(
      (r) =>
        String(r.lngMainGroup) === String(item.lngMainGroup) &&
        String(r.lngSubGroup) === String(item.lngSubGroup)
    )
    .map((r) => String(r.lngCode ?? ""))
    .filter((c) => /^\d{6}$/.test(c))
    .map(Number);
  // 다음 빈 6자리 번호 (끝까지 없으면 100000 부터 다시)
  const nextFreeSix = (start) => {
    for (let n = Math.max(start, SIX_DIGIT_MIN); n <= SIX_DIGIT_MAX; n++) {
      if (!used.has(String(n))) return n;
    }
    for (let n = SIX_DIGIT_MIN; n < start && n <= SIX_DIGIT_MAX; n++) {
      if (!used.has(String(n))) return n;
    }
    return 0;
  };
  let candidate = nextFreeSix(groupSix.length > 0 ? Math.max(...groupSix) + 1 : SIX_DIGIT_MIN);
  // 화면 목록에 없는 메뉴(분류가 지워진 메뉴 등)와도 겹치지 않게 DB 로 확인한다
  for (let i = 0; candidate && i < 20; i++) {
    const checked = await fetchMenuCodeSuggestionByGroup(item, String(candidate), index);
    if (!checked.inputUsed) return String(candidate);
    used.add(String(candidate));
    candidate = nextFreeSix(candidate + 1);
  }
  return "";
};

// 분류 기준 메뉴코드 제안·중복 확인 (fetchMenuCodeSuggestion 에서 사용)
const fetchMenuCodeSuggestionByGroup = async (item, inputCode, index) => {
  const chatUsed = new Set(
    aiChatItems.value.filter((it, i) => i !== index && it.lngCode).map((it) => it.lngCode)
  );
  try {
    let start = inputCode;
    let inputUsed = false;
    for (let i = 0; i < 20; i++) {
      const res = await getMenuCodeSuggestion(
        groupCd.value,
        nowStoreCd.value,
        item.lngMainGroup,
        item.lngSubGroup,
        start
      );
      if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
      const row = (res.data.List || [])[0] || {};
      if (i === 0 && inputCode) {
        inputUsed = String(row.INPUT_USED) === "1" || chatUsed.has(inputCode);
      }
      const code = row.SUGGEST_CODE || "";
      if (!code || !chatUsed.has(code)) return { code, inputUsed };
      start = String(Number(code) + 1);
    }
  } catch (error) {
    // 화면 목록 기준으로 계산 (아래)
  }
  const used = getUsedMenuCodes(index);
  if (inputCode) {
    const inputUsed = used.has(inputCode);
    return {
      code: inputUsed ? findFreeMenuCode(Number(inputCode) + 1, used) : inputCode,
      inputUsed,
    };
  }
  return { code: suggestMenuCode(item, used), inputUsed: false };
};

// 메뉴코드 단계 입력 처리. 화면에서 끝냈으면 true (서버로 보내지 않음)
const handleAiChatCodeInput = async (text) => {
  const lastIndex = aiChatItems.value.length - 1;
  const current = aiChatItems.value[lastIndex];
  if (!current) {
    aiChatStep.value = "name";
    return false;
  }
  if (/^\d+$/.test(text)) {
    pushAiChatLocal("user", text);
    if (!/^\d{4,9}$/.test(text)) {
      pushAiChatLocal("assistant", "메뉴코드는 숫자 4~9자리로 입력해 주세요.");
      return true;
    }
    aiChatLoading.value = true;
    const { code: nextFree, inputUsed } = await fetchMenuCodeSuggestion(current, text, lastIndex);
    aiChatLoading.value = false;
    if (inputUsed) {
      // 겹치면 입력한 번호 다음의 빈 번호를 새로 제안한다
      const proposal = nextFree;
      pushAiChatLocal("assistant", `메뉴코드 ${text}는 이미 사용 중입니다.`, true);
      if (proposal) {
        current.lngCode = proposal;
        refreshAiChatComplete(current);
        aiChatMessages.value.push({
          role: "assistant",
          content: aiCodeProposalText(proposal),
          codeConfirm: true,
          local: true,
        });
      } else {
        pushAiChatLocal("assistant", "비어 있는 번호를 찾지 못했습니다. 메뉴코드를 숫자 4~9자리로 다시 입력해 주세요.");
      }
      return true;
    }
    current.lngCode = text;
    refreshAiChatComplete(current);
    confirmAiChatMenuCode(current);
    return true;
  }
  if (!current.lngCode) {
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", "메뉴코드를 숫자 4~9자리로 입력해 주세요.");
    return true;
  }
  if (AI_CHAT_CONFIRM_WORDS.includes(text) || /^(이\s*)?(코드|메뉴코드)?\s*(사용|확정)/.test(text)) {
    pushAiChatLocal("user", text);
    confirmAiChatMenuCode(current);
    return true;
  }
  // 메뉴코드는 확정해야 다음으로 넘어간다 (다른 문장은 AI로 보내지 않고 다시 묻는다)
  pushAiChatLocal("user", text);
  pushAiChatLocal(
    "assistant",
    `메뉴코드 ${current.lngCode}를 사용하려면 '사용'이라고 말씀해 주세요. 변경을 원하시면 숫자로 메뉴코드를 4~9자리로 입력해 주세요.`
  );
  return true;
};

// 메뉴코드 확정 → 주방출력·할인적용 설정 → 메뉴 상세 설정이 필요한지 묻는다
const confirmAiChatMenuCode = (current) => {
  pushAiChatLocal("assistant", `메뉴코드를 ${current.lngCode}로 확정했습니다.`, true);
  // 뒤 단계에서 수정하러 왔으면(메뉴코드·분류 변경) 주방출력·할인은 다시 묻지 않고 돌아간다
  if (aiChatReturnTo) {
    goAiChatReturnStep();
    return;
  }
  goAiChatSettingRefStep(current);
};

// 주방출력·할인적용 다음 항목으로. 최종 확인에서 한 항목만 고치러 왔으면 바로 돌아간다
const nextAiChatSetting = (current, index) => {
  if (aiChatReturnTo) {
    goAiChatReturnStep();
    return;
  }
  askAiChatSetting(current, index);
};

/**
 * 주방출력(lngKPG)·할인적용(lngDiscount + discountYN) 설정: 같은 매장의 사용 중·판매가 있음·주메뉴종속 아닌 메뉴를
 * 항목별로 따로 묶고 값마다 최근 등록 대표 메뉴를 보여 준다. 값이 1개면 묻지 않고 그 값으로, 2개 이상이면 어느 메뉴와 같게 할지 고르게 한다.
 * 순서: 주방출력 → 할인적용 → 메뉴 상세 설정 질문.
 * DB 프로시저(usp_VUE_MST01_003INS_AI_GET_SETTING_REF)를 쓰고, 없거나 오류면 화면 메뉴 목록으로 계산한다 (최근 = 메뉴코드가 큰 것)
 */
const AI_SETTING_STEPS = [
  {
    type: "KPG",
    label: "주방출력",
    guide:
      "아래 메뉴 중 하나를 고르면 그 메뉴와 같은 주방출력(같은 주방 프린터)으로 설정됩니다. 주방에 출력하지 않으려면 '주방 미출력'을 골라 주세요.",
  },
  {
    type: "DISCOUNT",
    label: "할인적용",
    guide:
      "아래 메뉴 중 하나를 고르면 그 메뉴와 같은 할인 유형(할인여부·적용 할인)으로 설정됩니다. 지금 정하지 않으려면 '나중에 설정'을 고르고, 저장한 뒤 '할인선택' 탭에서 정해 주세요.",
  },
];
const aiChatSettingRefs = ref({ KPG: [], DISCOUNT: [] });
const aiChatSettingType = ref("");
// 주방출력 선택지 맨 위에 항상 붙이는 '주방 미출력' (값 99, 화면에 값은 표시하지 않음)
const AI_KPG_NO_PRINT = { value: "99", noPrint: true, lngCode: "NOPRINT", strName: "주방 미출력" };
// 할인적용 선택지 맨 위에 항상 붙이는 '나중에 설정' (값 0, 화면에 값은 표시하지 않음, 할인여부는 바꾸지 않음)
const AI_DISCOUNT_LATER = { value: "0", noPrint: true, lngCode: "LATER", strName: "나중에 설정" };
// 선택지 표시: 메뉴명 (가격원) - [메뉴코드]
const describeSettingRefMenu = (r) =>
  r.noPrint ? r.strName : `${r.strName} (${formatAiPrice(r.lngPrice)}원) - [${r.lngCode}]`;

const loadAiChatSettingRefs = async () => {
  try {
    const res = await getSettingReference(groupCd.value, nowStoreCd.value);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const list = res.data.List || [];
    // 프로시저가 아직 바뀌기 전(조합으로 묶던 형식)이면 화면 목록으로 계산한다
    if (list.length > 0 && !list[0].SETTING_TYPE) throw new Error("old format");
    const toRef = (r) => ({
      value: String(r.SETTING_VALUE),
      discountYN: String(r.discountYN),
      lngCode: String(r.lngCode),
      strName: r.strName,
      lngPrice: String(r.lngPrice),
      count: Number(r.MENU_CNT) || 0,
    });
    return {
      KPG: list.filter((r) => r.SETTING_TYPE === "KPG").map(toRef),
      DISCOUNT: list.filter((r) => r.SETTING_TYPE === "DISCOUNT").map(toRef),
    };
  } catch (error) {
    // 화면 메뉴 목록 기준 (프로시저 변경 전 등)
    const menus = (rowData.value || []).filter(
      (r) =>
        !r.new &&
        String(r.blnInactive ?? "0") !== "1" &&
        Number(r.lngPrice) > 0 &&
        String(r.blnCondimentprice ?? "0") !== "1"
    );
    const groupBy = (getValue) => {
      const groups = new Map();
      menus.forEach((r) => {
        const key = String(getValue(r));
        const g = groups.get(key);
        if (!g) {
          groups.set(key, { rep: r, count: 1 });
        } else {
          g.count++;
          if (Number(r.lngCode) > Number(g.rep.lngCode)) g.rep = r;
        }
      });
      return [...groups.entries()]
        .sort((a, b) => b[1].count - a[1].count)
        .map(([value, { rep, count }]) => ({
          value,
          discountYN: String(rep.discountYN ?? 1),
          lngCode: String(rep.lngCode),
          strName: rep.strName,
          lngPrice: String(rep.lngPrice ?? 0),
          count,
        }));
    };
    return {
      KPG: groupBy((r) => r.lngKPG ?? 0),
      DISCOUNT: groupBy((r) => r.lngDiscount ?? 1),
    };
  }
};

const setAiChatSettingRef = (current, type, refItem) => {
  const name = refItem.noPrint ? "" : `${refItem.strName}(${refItem.lngCode})`;
  if (type === "KPG") {
    current.lngKPG = refItem.value;
    current.kpgRefName = name;
  } else {
    current.lngDiscount = refItem.value;
    // 나중에 설정(0)은 할인여부를 바꾸지 않는다
    current.discountYN = refItem.noPrint ? undefined : refItem.discountYN;
    current.discountRefName = name;
    current.discountLater = !!refItem.noPrint;
  }
};

// 항목 하나(type)를 정한다: 값이 0개면 기본값, 1개면 자동, 2개 이상이면 선택. 끝나면 다음 항목 또는 상세 설정 질문
const askAiChatSetting = (current, index) => {
  const step = AI_SETTING_STEPS[index];
  if (!step) {
    goAiChatDetailAskStep();
    return;
  }
  let refs = aiChatSettingRefs.value[step.type] || [];
  if (step.type === "KPG") {
    // 미출력(99) 묶음은 대표 메뉴 대신 '주방 미출력' 하나로 보여 준다.
    // 출력 묶음이 1개뿐이고 미출력 메뉴가 없으면 묻지 않고, 그 밖에는 '주방 미출력'을 맨 위에 붙여 고르게 한다
    const printRefs = refs.filter((r) => String(r.value) !== "99");
    const hasNoPrint = printRefs.length !== refs.length;
    refs = printRefs.length === 1 && !hasNoPrint ? printRefs : [AI_KPG_NO_PRINT, ...printRefs];
    aiChatSettingRefs.value = { ...aiChatSettingRefs.value, KPG: refs };
  } else if (step.type === "DISCOUNT") {
    // 할인적용 0 묶음은 대표 메뉴 대신 '나중에 설정' 하나로, 맨 위에 보여 준다.
    // 값이 1개뿐이고 0인 메뉴가 없으면 묻지 않는다
    const valueRefs = refs.filter((r) => String(r.value) !== "0");
    const hasZero = valueRefs.length !== refs.length;
    refs = valueRefs.length === 1 && !hasZero ? valueRefs : [AI_DISCOUNT_LATER, ...valueRefs];
    aiChatSettingRefs.value = { ...aiChatSettingRefs.value, DISCOUNT: refs };
  }
  if (refs.length === 0) {
    pushAiChatLocal("assistant", `참고할 메뉴가 없어 ${step.label}은 기본값으로 둡니다.`, true);
    nextAiChatSetting(current, index + 1);
  } else if (refs.length === 1) {
    setAiChatSettingRef(current, step.type, refs[0]);
    pushAiChatLocal(
      "assistant",
      `${step.label}은 기존 메뉴와 같이 설정했습니다. (${describeSettingRefMenu(refs[0])})`,
      true
    );
    nextAiChatSetting(current, index + 1);
  } else {
    aiChatSettingType.value = step.type;
    pushAiChatLocal("assistant", `${step.label}을 어느 메뉴와 동일하게 설정할까요?\n${step.guide}`);
    aiChatStep.value = "settingRef";
  }
};

const goAiChatSettingRefStep = async (current) => {
  aiChatLoading.value = true;
  aiChatSettingRefs.value = await loadAiChatSettingRefs();
  aiChatLoading.value = false;
  askAiChatSetting(current, 0);
  scrollAiChatLog();
  focusAiChatInput();
};

const chooseAiChatSettingRef = (refItem) => {
  const current = aiChatItems.value.find((i) => !i.finished);
  if (!current || aiChatStep.value !== "settingRef") return;
  const index = AI_SETTING_STEPS.findIndex((s) => s.type === aiChatSettingType.value);
  const step = AI_SETTING_STEPS[index];
  setAiChatSettingRef(current, step.type, refItem);
  pushAiChatLocal(
    "assistant",
    refItem.noPrint
      ? `${step.label}을 '${refItem.strName}'(으)로 설정했습니다.`
      : `${step.label}을 '${refItem.strName}' 메뉴와 같이 설정했습니다.`,
    true
  );
  nextAiChatSetting(current, index + 1);
};

// 대표 메뉴 고르기 입력: 메뉴코드·메뉴명 (항상 화면에서 끝냄)
const handleAiChatSettingRefInput = (text) => {
  pushAiChatLocal("user", text);
  const key = text.replace(/^.*\[(\d+)\]\s*$/, "$1").trim();
  const refs = aiChatSettingRefs.value[aiChatSettingType.value] || [];
  const found =
    refs.find((r) => r.lngCode === key || String(r.strName).trim() === key) ||
    (/미출력|출력\s*안|나중/.test(text) ? refs.find((r) => r.noPrint) : null);
  if (found) {
    chooseAiChatSettingRef(found);
  } else {
    pushAiChatLocal("assistant", "목록에 있는 메뉴를 선택해 주세요.");
  }
  return true;
};

// 메뉴명 오타 확인: 이미 물어본 메뉴명 (새 대화에서 비움)
const aiChatTypoAsked = new Set();
// 오타 확인 버튼은 메뉴 기본 정보 단계(메뉴명~메뉴코드)에서만 누를 수 있다 (다국어 등 뒤 단계는 바뀐 이름과 어긋남)
const AI_TYPO_FIX_STEPS = ["name", "price", "main", "sub", "confirm", "code"];
const answerAiChatTypo = (msg, accept) => {
  if (msg.typoDone || aiChatLoading.value || !AI_TYPO_FIX_STEPS.includes(aiChatStep.value)) return;
  msg.typoDone = true;
  const { from, to, key } = msg.typoFix;
  const item = aiChatItems.value.find((i) => i.key === key && !i.finished);
  if (accept && item && item.strName === from) {
    item.strName = to;
    pushAiChatLocal("user", `'${to}'(으)로 변경`);
    pushAiChatLocal("assistant", `메뉴명을 '${to}'(으)로 바꿨습니다.`, true);
  } else {
    pushAiChatLocal("user", "그대로 사용");
    pushAiChatLocal("assistant", `메뉴명은 '${from}' 그대로 사용합니다.`, true);
  }
  scrollAiChatLog();
  focusAiChatInput();
};

// 자동생성 메뉴코드 안내 문구 (처음 제안·중복으로 다시 제안할 때 같은 문구)
const aiCodeProposalText = (code) =>
  `자동생성 메뉴코드 : ${code}\n자동생성 메뉴코드를 사용하시겠습니까?\n변경을 원하시면 숫자로 메뉴코드를 4~9자리로 입력해 주세요.`;

// 메뉴코드 예시 말풍선의 '이 코드 사용' 버튼
const useSuggestedAiChatCode = () => {
  const current = aiChatItems.value[aiChatItems.value.length - 1];
  if (aiChatStep.value !== "code" || !current || !current.lngCode || aiChatLoading.value) return;
  pushAiChatLocal("user", "사용");
  confirmAiChatMenuCode(current);
  scrollAiChatLog();
  focusAiChatInput();
};
// 등록할 메뉴 목록은 매 답변마다 새로 오므로, 이미 적용한 메뉴는 이름·가격으로 기억해 적용됨 표시를 유지한다
const aiChatAppliedKeys = new Set();
// 등록할 메뉴 행 키 (완료한 메뉴와 작성 중인 메뉴가 섞여도 겹치지 않게)
let aiChatItemSeq = 0;

const aiItemKey = (item) => `${item.strName}|${item.lngPrice}`;

// 답변을 기다리는 동안 입력창이 비활성화되어 포커스가 빠지므로, 끝나면 입력창으로 되돌린다
const aiChatTextareaRef = ref(null);
const focusAiChatInput = async () => {
  await nextTick();
  if (aiChatTextareaRef.value) aiChatTextareaRef.value.focus();
};

const scrollAiChatLog = async () => {
  await nextTick();
  if (aiChatLogRef.value) {
    aiChatLogRef.value.scrollTop = aiChatLogRef.value.scrollHeight;
  }
};

// 메뉴 개별 설정 브랜드(공통메뉴 아님)는 매장을 골라야 그 매장 메뉴로 AI 기능을 쓸 수 있다
// (매장 미선택이어도 AI 버튼은 누를 수 있게 두고, 누르면 매장 선택을 안내한다)
// PickStore 매장 콤보의 「선택」은 값 0 이다 (-1·빈 값도 미선택으로 본다)
const aiNeedsStorePick = computed(
  () =>
    !isStoreImageFeatureEnabled.value &&
    ["", "-1", "0"].includes(String(pickedStoreCd.value ?? ""))
);
// AI 메뉴 관리를 쓰지 않는 매장 그룹 (버튼 비활성화)
const AI_DISABLED_STORE_GROUPS = [3015];
// AI 사용 제한 (공통코드 997: 매장그룹 전체 또는 매장그룹 + 권한 그룹, 2026-12-10). 목록을 받기 전·못 받았을 때는 제한으로 본다
const aiUseLimitRows = ref(null);
loadAiUseLimitRows().then((rows) => {
  aiUseLimitRows.value = rows;
});
const aiDisabledGroup = computed(
  () =>
    AI_DISABLED_STORE_GROUPS.includes(Number(groupCd.value)) ||
    isAiUseLimited(aiUseLimitRows.value, groupCd.value, userData.lngUserAdminID)
);
// AI 대화를 마지막으로 연 매장 (그룹|매장). 매장이 바뀌면 이전 매장 대화는 새로 시작한다
let aiChatStoreKey = "";
// 보내기·최종 등록·수정 저장 직전 확인: AI 처리는 대화를 연 매장(선택된 매장)으로만 한다.
// 매장 미선택이거나 대화를 연 뒤 매장이 바뀌었으면 막고 대화창을 닫는다
const aiStoreGuardFails = () => {
  const storeKey = `${groupCd.value}|${nowStoreCd.value}`;
  if (!aiNeedsStorePick.value && afterSearch.value && storeKey === aiChatStoreKey) return false;
  Swal.fire({
    title: "경고",
    text: aiNeedsStorePick.value
      ? "매장을 선택해 주십시오."
      : storeKey !== aiChatStoreKey
        ? "조회한 매장이 바뀌었습니다. 매장을 다시 조회한 뒤 AI 메뉴 관리를 열어 주세요."
        : "메뉴 목록을 다시 조회한 뒤 AI 메뉴 관리를 열어 주세요.",
    icon: "warning",
    confirmButtonText: "확인",
  });
  aiChatOpen.value = false;
  return true;
};

// ===== PnC# AI 도우미에서 넘겨받은 메뉴 (2026-11-25) =====
// 통합 AI 가 메뉴명·판매가·분류·과세구분을 순서대로 받아 sessionStorage 에 넘긴다.
// 이 화면에서 매장을 고르고 조회한 뒤 [AI로 이어서 등록]을 누르면, 받은 값을 한 문장으로 이 화면 AI 에 보내
// 기존 등록 흐름(메뉴코드 → 주방출력·할인 → 이미지 → … → 저장)을 그대로 이어 간다. 기존 동작은 바꾸지 않는다
const AI_HANDOFF_MAX_AGE_MS = 30 * 60 * 1000;
const aiHandoff = ref(null);
const readAiHandoff = () => {
  try {
    const raw = sessionStorage.getItem(AI_MENU_HANDOFF_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || !d.NAME || !d.SUB_CD || Date.now() - Number(d.at || 0) > AI_HANDOFF_MAX_AGE_MS) {
      sessionStorage.removeItem(AI_MENU_HANDOFF_KEY);
      return;
    }
    aiHandoff.value = d;
  } catch (e) {
    aiHandoff.value = null;
  }
};
const clearAiHandoff = () => {
  aiHandoff.value = null;
  try {
    sessionStorage.removeItem(AI_MENU_HANDOFF_KEY);
  } catch (e) {
    // 저장소를 못 쓰면 화면 표시만 지운다
  }
};
const aiHandoffGuide = computed(() => {
  const d = aiHandoff.value;
  if (!d) return "";
  if (String(d.STORE_CD) !== "0") return `매장 '${d.STORE_NM}'을(를) 선택하고 조회한 뒤 눌러 주세요`;
  return "조회한 뒤 눌러 주세요";
});
const continueAiHandoff = async () => {
  const d = aiHandoff.value;
  if (!d) return;
  if (String(d.STORE_CD) !== "0" && String(nowStoreCd.value) !== String(d.STORE_CD)) {
    Swal.fire({ title: "안내", text: `매장 '${d.STORE_NM}'을(를) 선택하고 조회해 주세요.`, icon: "warning", confirmButtonText: "확인" });
    return;
  }
  if (!afterSearch.value) {
    Swal.fire({ title: "안내", text: "조회를 먼저 진행해주세요.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  // 작성 중인 AI 대화가 있으면 새로 시작한다 (넘겨받은 메뉴로 처음부터)
  resetAiChat();
  openAiChat();
  if (!aiChatOpen.value) return;
  await nextTick();
  const tax = d.TAX === "2" ? "면세" : "과세";
  aiChatText.value = `${d.NAME} ${d.PRICE}원, 대분류 ${d.MAIN_NM}, 소분류 ${d.SUB_NM}, ${tax} 메뉴 등록해줘`;
  clearAiHandoff();
  await sendAiChat();
};
onMounted(readAiHandoff);
onActivated(readAiHandoff);

// ===== PnC# AI 도우미에서 '이 메뉴 보기' (2026-11-27) =====
// AI 창 메뉴 관리 결과에서 메뉴를 누르면 이 화면이 열리고, 조회된 목록에서 그 메뉴 줄을 선택해 상세정보를 보여 준다.
// 공통 메뉴 브랜드는 바로 조회한다. 매장별 메뉴 브랜드는 그 매장이 선택·조회되면(지금 매장이 맞으면 바로) 선택한다
const AI_FOCUS_MAX_AGE_MS = 10 * 60 * 1000;
const aiFocusHandoff = ref(null);
const applyAiFocusHandoff = async () => {
  const d = aiFocusHandoff.value;
  if (!d || !afterSearch.value || (rowData.value || []).length === 0) return;
  const storeOk = isStoreImageFeatureEnabled.value || String(nowStoreCd.value) === String(d.STORE_CD);
  if (!storeOk) return;
  aiFocusHandoff.value = null;
  // 목록 그리드가 그려질 때까지 잠깐 기다린 뒤 선택한다
  await nextTick();
  await new Promise((r) => setTimeout(r, 300));
  if ((await focusAiMenuRow(d.CODE)) < 0) {
    Swal.fire({
      title: "안내",
      text: `메뉴 목록에서 '[${d.CODE}] ${d.NAME || ""}' 메뉴를 찾지 못했습니다.`,
      icon: "warning",
      confirmButtonText: "확인",
    });
  }
};
const readAiFocusHandoff = async () => {
  let d = null;
  try {
    const raw = sessionStorage.getItem(AI_MENU_FOCUS_KEY);
    if (!raw) return;
    sessionStorage.removeItem(AI_MENU_FOCUS_KEY);
    d = JSON.parse(raw);
  } catch (e) {
    return;
  }
  if (!d || !d.CODE || Date.now() - Number(d.at || 0) > AI_FOCUS_MAX_AGE_MS) return;
  if (String(d.GROUP_CD) !== String(groupCd.value)) return;
  aiFocusHandoff.value = d;
  if (isStoreImageFeatureEnabled.value) {
    if (!afterSearch.value) await searchButton();
  } else if (String(nowStoreCd.value) !== String(d.STORE_CD)) {
    Swal.fire({
      title: "안내",
      text: `매장 '${d.STORE_NM || d.STORE_CD}'을(를) 선택하면 '[${d.CODE}] ${d.NAME || ""}' 메뉴로 이동합니다.`,
      icon: "info",
      confirmButtonText: "확인",
    });
  }
  await applyAiFocusHandoff();
};
watch(
  () => [afterSearch.value, rowData.value, nowStoreCd.value],
  () => {
    applyAiFocusHandoff();
  }
);
// 이 화면이 이미 떠 있을 때(보고 있는 중·기존 탭으로 이동) AI 창이 보내는 알림. 지금 보이는 화면만 읽는다
let aiFocusScreenActive = false;
const onAiFocusEvent = () => {
  if (aiFocusScreenActive) readAiFocusHandoff();
};
onMounted(() => {
  aiFocusScreenActive = true;
  window.addEventListener(AI_MENU_FOCUS_EVENT, onAiFocusEvent);
  readAiFocusHandoff();
});
onActivated(() => {
  aiFocusScreenActive = true;
  readAiFocusHandoff();
});
onDeactivated(() => {
  aiFocusScreenActive = false;
});
onBeforeUnmount(() => {
  aiFocusScreenActive = false;
  window.removeEventListener(AI_MENU_FOCUS_EVENT, onAiFocusEvent);
});

const openAiChat = () => {
  if (aiDisabledGroup.value) return;
  if (aiNeedsStorePick.value) {
    Swal.fire({
      title: "경고",
      text: "매장을 선택해 주십시오.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (afterSearch.value == false) {
    Swal.fire({
      title: "경고",
      text: "조회를 먼저 진행해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  // 다른 매장으로 바꿔 조회했으면 이전 매장의 대화·작성 중인 메뉴는 버리고 새로 시작한다
  const storeKey = `${groupCd.value}|${nowStoreCd.value}`;
  if (aiChatStoreKey && aiChatStoreKey !== storeKey) {
    resetAiChat();
  }
  aiChatStoreKey = storeKey;
  aiChatOpen.value = true;
  if (!aiChatPos.value) {
    centerAiChatPopup();
  }
  // 대분류가 하나도 없으면 메뉴를 등록할 수 없으므로 처음에 안내한다
  if ((MenuGroup.value || []).length === 0 && aiChatMessages.value.length === 0) {
    pushAiChatLocal(
      "assistant",
      "이 매장에는 등록된 대분류가 없어 메뉴를 등록할 수 없습니다. 대분류코드등록 화면에서 대분류·소분류를 먼저 등록해 주세요.",
      true
    );
  }
  scrollAiChatLog();
  focusAiChatInput();
};

const resetAiChat = () => {
  aiChatWantKey.value = false;
  aiChatMessages.value = [];
  aiChatItems.value = [];
  aiChatText.value = "";
  aiChatTestMode.value = false;
  aiChatStep.value = "intent";
  aiChatHistoryStart.value = 0;
  aiAssistHistory.value = [];
  aiEditPending.value = null;
  aiEditQueue = [];
  aiChatPendingImage.value = null;
  aiChatPendingLang.value = null;
  aiChatSavedAndIdle.value = false;
  aiChatAppliedKeys.clear();
  aiChatTypoAsked.clear();
  aiChatReturnTo = "";
  aiLastResultCodes.value = null;
  aiTimeBands.value = {};
};

// 최종 등록(저장) 직후 아무것도 더 하지 않은 상태에서 닫으면 대화창을 모두 초기화한다
const aiChatSavedAndIdle = ref(false);
const closeAiChat = () => {
  if (aiChatSavedAndIdle.value) {
    resetAiChat();
  }
  aiChatZoomImage.value = null;
  aiChatOpen.value = false;
};

/**
 * 초간단 메뉴등록: '메뉴명 판매가' 한 줄 → AI가 메뉴명·판매가를 나누고 소분류를 고름(못 고르면 가장 작은 소분류 코드)
 * → 메뉴코드 자동 → 기존 저장 로직으로 바로 저장(할인 0, 주방출력 1) → 변경 로그 → 메뉴키 자동 배치 여부를 묻는다
 * 기존 AI 메뉴 관리(대화 등록)와는 따로 동작한다
 */
const QUICK_GUIDE_LINES = [
  { label: "분류", text: "메뉴명으로 알맞은 소분류를 찾아 넣고, 대분류는 자동으로 연결됩니다. 찾지 못하면 가장 작은 소분류 코드에 넣습니다." },
  { label: "메뉴코드", text: "자동 생성됩니다." },
  { label: "기본값", text: "할인 0(나중에 설정)\n주방출력 1(기본 출력)" },
  { label: "메뉴키", text: "등록 후 메뉴키 자동배치 확인을 진행합니다." },
  { label: "주의", text: "입력하시면 바로 등록되니, 저장 후 메뉴 정보를 꼭 확인해 주세요." },
];
const quickOpen = ref(false);
const quickMessages = ref([]);
const quickText = ref("");
const quickLoading = ref(false);
const quickTestMode = ref(false);
// input 메뉴 입력 / keyAsk 메뉴키 배치 여부 / keyStores 메뉴키 매장 선택(공통 메뉴 브랜드)
const quickStep = ref("input");
// 버튼이 있는 말풍선 번호: 가장 최근 것만 누를 수 있다
const quickSeq = ref(0);
// 방금 등록한 메뉴 (메뉴키 배치용): { code, name, main, sub }
const quickLast = ref(null);
const quickKeyStores = ref([]);
const quickKeyChecked = ref([]);
const quickLogRef = ref(null);
const quickInputRef = ref(null);
const quickDisplayMessages = computed(() => [
  {
    role: "assistant",
    content: "메뉴명과 판매가만 입력하시면 바로 등록해 드립니다. 예: 레몬에이드 4500",
    guide: true,
  },
  ...quickMessages.value,
  ...(quickLoading.value ? [{ role: "assistant", content: "처리하고 있습니다...", typing: true }] : []),
]);
const pushQuick = (role, content, extra = {}) => {
  quickMessages.value.push({ role, content, ...extra });
};
const scrollQuickLog = async () => {
  await nextTick();
  if (quickLogRef.value) quickLogRef.value.scrollTop = quickLogRef.value.scrollHeight;
};
const focusQuickInput = async () => {
  await nextTick();
  if (quickInputRef.value) quickInputRef.value.focus();
};

const openQuickMenu = () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  if (aiDisabledGroup.value) return;
  if (aiNeedsStorePick.value) {
    Swal.fire({ title: "경고", text: "매장을 선택해 주십시오.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  if (afterSearch.value == false) {
    Swal.fire({ title: "경고", text: "조회를 먼저 진행해주세요.", icon: "warning", confirmButtonText: "확인" });
    return;
  }
  // 다른 매장으로 바꿔 조회했으면 이전 대화는 지우고 새로 시작한다
  const storeKey = `${groupCd.value}|${nowStoreCd.value}`;
  if (quickStoreKey && quickStoreKey !== storeKey) {
    quickMessages.value = [];
    quickStep.value = "input";
    quickLast.value = null;
  }
  quickStoreKey = storeKey;
  quickOpen.value = true;
  scrollQuickLog();
  focusQuickInput();
};
let quickStoreKey = "";
const closeQuickMenu = () => {
  quickOpen.value = false;
};
const onQuickEnter = (e) => {
  if (e.isComposing || e.shiftKey) return;
  e.preventDefault();
  sendQuickMenu();
};

// 분류를 찾지 못했을 때: 가장 작은 소분류 코드 (그 소분류의 대분류가 연결됨)
const findSmallestSubGroup = () =>
  [...(SubMenuGroup.value || [])].sort(
    (a, b) => Number(a.GroupCd) - Number(b.GroupCd) || Number(a.sublngMajor) - Number(b.sublngMajor)
  )[0] || null;

const sendQuickMenu = async () => {
  const text = quickText.value.trim();
  if (text === "" || quickLoading.value) return;
  // 메뉴키 배치 여부에 '네'·'아니요'로 답한 경우
  if (quickStep.value === "keyAsk") {
    if (AI_CHAT_CONFIRM_WORDS.includes(text) || /^(예|네|응|좋아|배치)/.test(text)) {
      quickText.value = "";
      answerQuickMenuKey(true);
      return;
    }
    if (/^(아니|아뇨|괜찮|필요\s*없|안\s*해|no)/i.test(text)) {
      quickText.value = "";
      answerQuickMenuKey(false);
      return;
    }
    // 그 밖의 말은 다음 메뉴 등록으로 본다 (메뉴키는 배치하지 않음)
  }
  // 선택된 매장으로만 등록한다 (매장 미선택·매장 변경·조회 전이면 막음)
  if (aiNeedsStorePick.value || !afterSearch.value || `${groupCd.value}|${nowStoreCd.value}` !== quickStoreKey) {
    Swal.fire({
      title: "경고",
      text: aiNeedsStorePick.value ? "매장을 선택해 주십시오." : "매장을 다시 조회한 뒤 초간단 메뉴등록을 열어 주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    quickOpen.value = false;
    return;
  }
  quickText.value = "";
  quickStep.value = "input";
  pushQuick("user", text);
  if (hasAiUnsavedChanges()) {
    pushQuick("assistant", "메뉴 목록에 저장하지 않은 변경이 있어 등록할 수 없습니다. 먼저 저장하시거나 다시 조회해 주세요.");
    scrollQuickLog();
    return;
  }
  quickLoading.value = true;
  scrollQuickLog();
  try {
    const res = await quickMenu(groupCd.value, nowStoreCd.value, text, buildAiGroupList());
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    quickTestMode.value = res.data.RESULT_NM === "TEST_MODE";
    if (res.data.OK !== "Y") {
      pushQuick("assistant", res.data.REPLY || "메뉴명과 판매가를 함께 입력해 주세요. 예: 레몬에이드 4500");
      return;
    }
    const name = String(res.data.STR_NAME || "").trim();
    // 판매가 0원도 일반 메뉴로 등록한다 (옵션·선택 메뉴, 무료 대여 등. 2026-12-28 #3802)
    const price = String(res.data.PRICE ?? "").replace(/[^0-9]/g, "");
    if (!name || price === "") {
      pushQuick("assistant", "메뉴명과 판매가를 함께 입력해 주세요. 예: 레몬에이드 4500");
      return;
    }
    // 분류: AI가 고른 소분류가 화면 목록에 있으면 그대로, 없으면 가장 작은 소분류 코드
    let subItem = (SubMenuGroup.value || []).find(
      (i) =>
        String(i.GroupCd) === String(res.data.SUB_GROUP || "") &&
        (!res.data.MAIN_GROUP || String(i.sublngMajor) === String(res.data.MAIN_GROUP))
    );
    const byName = !!subItem;
    if (!subItem) subItem = findSmallestSubGroup();
    if (!subItem) {
      pushQuick(
        "assistant",
        "이 매장에는 등록된 소분류가 없어 메뉴를 등록할 수 없습니다. 대그룹 코드 등록 화면에서 분류를 먼저 등록해 주세요."
      );
      return;
    }
    const item = normalizeAiRow(
      {
        strName: name,
        lngPrice: price,
        lngMainGroup: String(subItem.sublngMajor),
        lngSubGroup: String(subItem.GroupCd),
        lngTax: "0",
        strNote: "",
      },
      0
    );
    // 기본값: 할인 0(나중에 설정, 할인여부는 그대로), 주방출력 1(출력)
    item.lngDiscount = "0";
    item.lngKPG = "1";
    // 메뉴코드: 묻지 않고 자동 생성 (분류 기준 → 대분류+소분류+10 → 9자리를 넘으면 6자리 빈 번호)
    const { code } = await fetchMenuCodeSuggestion(item, "", -1);
    item.lngCode = code;
    if (!item.lngCode) {
      pushQuick("assistant", "비어 있는 메뉴코드를 찾지 못해 등록하지 못했습니다. 메뉴코드 목록에서 직접 등록해 주세요.");
      return;
    }
    refreshAiChatComplete(item);
    await applyAiRow(item);
    if (!item.applied) {
      pushQuick("assistant", "메뉴 목록에 넣지 못했습니다. 화면에 나온 안내를 확인해 주세요.");
      return;
    }
    const saved = (await saveButton({ skipConfirm: true })) === true;
    if (!saved) {
      pushQuick(
        "assistant",
        "등록하지 못했습니다. 화면에 나온 안내를 확인해 주세요. 메뉴 목록에 새 행이 남아 있으면 다시 조회해 주세요."
      );
      return;
    }
    // 신규 등록 로그는 저장 직후 바로 남긴다 (2026-12-24 #3655)
    //  메뉴키 답변까지 미루면, 답하지 않고 창을 닫은 등록은 기록이 남지 않았다. 메뉴키 배치는 배치한 경우에만 따로 남긴다
    await writeAiMenuLog("INSERT", item.lngCode, "", "초간단 메뉴등록");
    quickLast.value = { code: item.lngCode, name, main: item.lngMainGroup, sub: item.lngSubGroup };
    pushQuick(
      "assistant",
      `'${name}'(${formatAiPrice(price)}원) 메뉴를 등록했습니다.\n` +
        `· 메뉴코드: ${item.lngCode}\n` +
        `· 분류: ${item.mainName} > ${item.subName} (${
          byName ? "메뉴명으로 찾은 분류입니다" : "알맞은 분류를 찾지 못해 가장 작은 소분류 코드에 넣었습니다"
        })\n` +
        "· 할인 0(나중에 설정)\n" +
        "· 주방출력 1(기본 출력)\n" +
        "분류가 맞지 않으면 메뉴 목록에서 이 메뉴를 선택하신 뒤 상세정보에서 바꿔 주세요."
    );
    pushQuick("assistant", "메뉴키도 자동으로 배치해 드릴까요?", { keyAsk: true, seq: ++quickSeq.value });
    quickStep.value = "keyAsk";
  } catch (error) {
    pushQuick("assistant", `처리하지 못했습니다. (${error.message || "오류"}) 잠시 후 다시 시도해 주세요.`);
  } finally {
    quickLoading.value = false;
    scrollQuickLog();
    focusQuickInput();
  }
};

// 메뉴키 배치 여부 답변
const answerQuickMenuKey = (yes) => {
  if (!["keyAsk", "keyStores"].includes(quickStep.value) || quickLoading.value || !quickLast.value) return;
  if (!yes) {
    pushQuick("user", quickStep.value === "keyStores" ? "취소" : "아니오");
    pushQuick("assistant", "메뉴키는 배치하지 않았습니다. 다음 메뉴를 입력해 주세요.");
    quickStep.value = "input";
    scrollQuickLog();
    focusQuickInput();
    return;
  }
  pushQuick("user", "예");
  const stores = getAiChatKeyStoreList();
  if (stores.length === 0) {
    pushQuick("assistant", "메뉴키를 배치할 매장을 찾지 못했습니다. 메뉴키 설정 화면에서 배치해 주세요.");
    quickStep.value = "input";
    scrollQuickLog();
    return;
  }
  // 매장별 메뉴(특정 매장 조회)는 그 매장에 바로, 공통 메뉴(매장코드 0)는 매장을 골라서 배치
  if (String(nowStoreCd.value) !== "0") {
    placeQuickMenuKey(stores);
    return;
  }
  quickKeyStores.value = stores;
  quickKeyChecked.value = [];
  pushQuick("assistant", "메뉴키를 배치할 매장을 선택해 주세요.", { keyStores: true, seq: ++quickSeq.value });
  quickStep.value = "keyStores";
  scrollQuickLog();
};

const confirmQuickKeyStores = () => {
  if (quickStep.value !== "keyStores" || quickLoading.value || quickKeyChecked.value.length === 0) return;
  const stores = quickKeyStores.value.filter((s) => quickKeyChecked.value.includes(s.code));
  pushQuick("user", stores.map((s) => s.name).join(", "));
  placeQuickMenuKey(stores);
};

// 매장마다 같은 소분류 메뉴가 가장 많이 놓인 화면(없으면 첫 화면)의 마지막 메뉴 다음 자리에, 그 매장 포스 전체로 배치
const placeQuickMenuKey = async (stores) => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const last = quickLast.value;
  if (!last) return;
  quickLoading.value = true;
  scrollQuickLog();
  // 메뉴키를 실제로 배치한 경우에만 남긴다 (등록 로그는 저장 직후 이미 남김)
  let logText = "";
  try {
    const res = await getMenuKeyTarget(groupCd.value, stores.map((s) => s.code).join(","), nowStoreCd.value, last.sub);
    if (res.data.RESULT_CD !== "00") throw new Error(res.data.RESULT_NM);
    const targets = res.data.List || [];
    if (targets.length === 0) {
      pushQuick("assistant", "선택하신 매장에 메뉴 화면이 없어 메뉴키를 배치하지 못했습니다. 메뉴키 설정 화면에서 확인해 주세요.");
      return;
    }
    // (2026-12-30) 포스가 없고 키오스크만 있는 매장은 키오스크에 넣는다. 포스가 있으면 전처럼 포스
    const deviceOf = {};
    for (const t of targets) {
      const sc = String(t.lngStoreCode);
      try {
        const posRes = await getPosList(groupCd.value, sc);
        deviceOf[sc] = (posRes?.data?.pos || []).some((p) => Number(p.lngCode) > 0 && Number(p.lngCode) < 90) ? "POS" : "KIOSK";
      } catch (e) {
        deviceOf[sc] = "POS";
      }
    }
    const res2 = await appendMenuKeys(
      groupCd.value,
      last.code,
      last.name,
      targets.map((t) => ({ STORE_CD: String(t.lngStoreCode), SCREEN_NO: String(t.intScreenNo), DEVICE: deviceOf[String(t.lngStoreCode)] }))
    );
    if (res2.data.RESULT_CD !== "00") throw new Error(res2.data.RESULT_NM);
    const rows = res2.data.List || [];
    const lines = stores.map((s) => {
      const t = targets.find((x) => String(x.lngStoreCode) === String(s.code));
      if (!t) return `· ${s.name}: 메뉴 화면이 없어 배치하지 못했습니다.`;
      const counts = {};
      rows
        .filter((r) => String(r.STORE_CD) === String(s.code))
        .forEach((r) => {
          const k = AI_KEY_RESULT_TEXT[r.RESULT] || r.RESULT;
          counts[k] = (counts[k] || 0) + 1;
        });
      const posText = Object.entries(counts)
        .map(([k, v]) => `${k} ${v}대`)
        .join(", ");
      const screenText = `'${t.strScreenName || "이름 없음"}' 화면(${t.intScreenNo}번)`;
      const why =
        Number(t.MATCH_CNT) > 0
          ? `같은 소분류 메뉴가 ${t.MATCH_CNT}개 있는 화면입니다`
          : "같은 소분류 메뉴가 있는 화면이 없어 첫 화면에 배치했습니다";
      return `· ${s.name}: ${screenText}의 마지막 메뉴 다음 자리 — ${why}. (${deviceOf[String(s.code)] === "KIOSK" ? "키오스크" : "포스"}: ${posText || "결과 없음"})`;
    });
    if (rows.some((r) => r.RESULT === "OK")) {
      logText = `초간단 메뉴등록 메뉴키 배치(${stores
        .map((s) => {
          const t = targets.find((x) => String(x.lngStoreCode) === String(s.code));
          return t ? `${s.name} ${t.intScreenNo}번 화면` : `${s.name} 화면 없음`;
        })
        .join(", ")})`;
    }
    pushQuick("assistant", `메뉴키를 배치했습니다.\n${lines.join("\n")}\n포스에서 환경수신 후 확인해 주세요. 다음 메뉴를 입력해 주세요.`);
  } catch (error) {
    pushQuick("assistant", `메뉴키를 배치하지 못했습니다. (${error.message || "오류"}) 메뉴키 설정 화면에서 확인해 주세요.`);
  } finally {
    // 메뉴 값은 바뀌지 않으므로 수정 전 값은 보내지 않는다 (보내면 서버가 메뉴 전체와 비교해 모든 칸이 바뀐 것으로 기록된다)
    if (logText) writeAiMenuLog("UPDATE", last.code, "", logText);
    quickStep.value = "input";
    quickLoading.value = false;
    scrollQuickLog();
    focusQuickInput();
  }
};

const onAiChatEnter = (e) => {
  if (e.isComposing || e.shiftKey) return;
  e.preventDefault();
  sendAiChat();
};

// 수정할 항목의 새 값을 물은 뒤 값만 답하면 AI 를 거치지 않고 화면이 바로 받는다 (2026-12-23 #3576)
//  AI 가 앞 대화(다른 매장에서 같은 이름으로 바꾼 기록)를 보고 '지금 메뉴명과 같습니다'라고 잘못 답해 저장하지 못했다
//  받은 값은 지금처럼 변경 전/후 확인 표로 보여 주고 [수정 저장]을 눌러야 저장된다. 같은 값인지는 지금 매장의 목록 값과 비교한다
//  다른 요청으로 보이는 말, 자모만 따로 남은 글자(오타 확인 필요), 숫자가 아닌 판매가는 지금처럼 AI 로 보낸다
const AI_EDIT_ASK_CMD_RE = /변경|바꿔|바꾸|바꿀|수정|등록|삭제|취소|그만|품절|메뉴키|조회|찾아|보여|매출|아니|말고/;
const handleAiEditAskValue = (text) => {
  const p = aiEditPending.value;
  if (aiChatStep.value !== "intent" || !p || !p.row || !Array.isArray(p.askWait) || p.askWait.length !== 1) return false;
  const t = String(text ?? "").trim();
  if (!t || AI_EDIT_ASK_CMD_RE.test(t)) return false;
  const key = p.askWait[0];
  let value = "";
  if (key === "strName") {
    if (t.length > 50 || /^\d+$/.test(t) || /[ㄱ-ㅎㅏ-ㅣ]/.test(t)) return false;
    value = t;
  } else if (key === "lngPrice") {
    const m = t.replace(/[\s,]/g, "").match(/^(\d{1,9})원?$/);
    if (!m) return false;
    value = String(Number(m[1]));
  } else {
    return false;
  }
  // 물은 뒤 매장을 바꿨으면 받지 않는다. 지금 매장의 목록에서 같은 메뉴를 다시 찾는다 (없으면 AI 로 보낸다)
  if (String(nowStoreCd.value ?? "") !== String(p.askStore ?? "")) return false;
  const row = aiMenuRows().find((r) => String(r.lngCode) === String(p.row.lngCode));
  if (!row) return false;
  pushAiChatLocal("user", t);
  const summary = prepareAiEdit(row, { ...p.changes, [key]: value }, []);
  // 대화 기록은 user/assistant 쌍으로 붙인다 (다음 질문을 AI 에 보낼 때 앞 대화로 쓴다)
  aiAssistHistory.value = [
    ...aiAssistHistory.value,
    { role: "user", content: t },
    { role: "assistant", content: summary },
  ].slice(-(AI_ASSIST_MAX_MESSAGES - 1));
  return true;
};

const sendAiChat = async () => {
  const text = aiChatText.value.trim();
  if (text === "" || aiChatLoading.value) return;
  if (AI_CHAT_WANT_KEY_RE.test(text)) aiChatWantKey.value = true;
  if (aiStoreGuardFails()) return;
  // 저장 뒤 새 대화를 시작했으면 닫아도 초기화하지 않는다
  aiChatSavedAndIdle.value = false;
  // 시작(작업 판단)·조회·질문·메뉴 수정 단계는 chatAssist 로 처리한다 (등록 단계는 아래 기존 chatMenu 흐름)
  if (["intent", "editPick", "editMain", "editSub", "editValue", "editConfirm", "soldPick"].includes(aiChatStep.value)) {
    aiChatText.value = "";
    if (handleAiEditAskValue(text)) {
      scrollAiChatLog();
      focusAiChatInput();
      return;
    }
    // AI 로 보낸 뒤에는 값만 받는 대기를 끝낸다 (나중에 입력한 숫자를 엉뚱한 메뉴의 값으로 받지 않게)
    if (aiEditPending.value) delete aiEditPending.value.askWait;
    await sendAiAssist(text);
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  // 등록 중(메뉴명~소분류·확인)에 조회·질문을 하면 도우미로 답한 뒤 같은 등록 단계로 돌아온다
  if (["price", "main", "sub", "confirm"].includes(aiChatStep.value) && AI_CHAT_WANT_KEY_RE.test(text) && !/\d/.test(text)) {
    aiChatText.value = "";
    pushAiChatLocal("user", text);
    pushAiChatLocal("assistant", "등록을 마치면 이 메뉴의 메뉴키 설정을 이어서 진행합니다.\n" + AI_REGISTER_REASK[aiChatStep.value], true);
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  if (AI_REGISTER_REASK[aiChatStep.value] && AI_SIDE_ASK_RE.test(text)) {
    aiChatText.value = "";
    await sendAiAssist(text, aiChatStep.value);
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  // 메뉴코드·상세 설정·최종 확인 단계에서 메뉴명·판매가·분류·과세를 고쳐 달라고 하면 AI로 보내 반영하고, 끝나면 원래 단계로 돌아온다
  // (메뉴코드 단계에서 숫자만 입력하면 메뉴코드 입력으로 본다)
  // 주방출력·할인 선택, 이미지·메뉴옵션·다국어·메뉴키 단계는 메뉴명·가격이 섞인 답도 오므로 항목 이름을 말한 경우만 수정 요청으로 본다
  const editFromStep =
    ((["detailAsk", "options", "final"].includes(aiChatStep.value) ||
      (aiChatStep.value === "code" && !/^\d+$/.test(text))) &&
      AI_CHAT_EDIT_RE.test(text)) ||
    (AI_CHAT_EDIT_EXTRA_STEPS.includes(aiChatStep.value) && AI_CHAT_EDIT_STRICT_RE.test(text))
      ? aiChatStep.value
      : null;
  if (
    !editFromStep &&
    ((aiChatStep.value === "code" && (await handleAiChatCodeInput(text))) ||
    (aiChatStep.value === "image" && handleAiChatImageInput(text)) ||
    (aiChatStep.value === "imageConfirm" && handleAiChatImageConfirmInput(text)) ||
    (aiChatStep.value === "options" && handleAiChatOptionsInput(text)) ||
    (aiChatStep.value === "optionGroup" && handleAiChatOptionGroupInput(text)) ||
    (aiChatStep.value === "multiLang" && handleAiChatMultiLangInput(text)) ||
    (aiChatStep.value === "detailAsk" && handleAiChatDetailAskInput(text)) ||
    (aiChatStep.value === "newGroup" && (await handleAiNewGroupAnswer(text))) ||
    (aiChatStep.value === "keyRegAsk" && handleAiKeyRegAnswer(text)) ||
    (aiChatStep.value === "newGroupMain" && handleAiNewGroupMainInput(text)) ||
    (aiChatStep.value === "newGroupName" && handleAiNewGroupNameInput(text)) ||
    (aiChatStep.value === "final" && handleAiChatFinalInput(text)) ||
    (aiChatStep.value === "settingRef" && handleAiChatSettingRefInput(text)) ||
    (["menuKeyStore", "menuKeyDevice", "menuKeyScreen", "menuKeyCell"].includes(aiChatStep.value) && handleAiChatMenuKeyInput(text)))
  ) {
    aiChatText.value = "";
    scrollAiChatLog();
    focusAiChatInput();
    return;
  }
  // 턴 제한은 지금 작성 중인 메뉴의 대화에만 적용한다 (메뉴가 끝날 때마다 AI 대화 기록을 새로 시작)
  const userTurns = aiChatMessages.value
    .slice(aiChatHistoryStart.value)
    .filter((m) => m.role === "user" && !m.local).length;
  if (userTurns >= AI_CHAT_MAX_TURNS) {
    Swal.fire({
      title: "AI 대화",
      text: "이 메뉴의 대화가 길어졌습니다. 새 대화로 시작해 주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  // 도우미가 등록 대화로 넘긴 말(사용자가 직접 쓴 말과 다른 경우)은 서버에는 보내고 화면에는 보이지 않게 한다
  aiChatMessages.value.push({ role: "user", content: text, hidden: aiChatHideNextUser });
  aiChatHideNextUser = false;
  aiChatText.value = "";
  aiChatLoading.value = true;
  scrollAiChatLog();

  const stepAtSend = aiChatStep.value;
  // 대분류·소분류 선택지가 하나뿐이면 응답 처리 뒤 자동으로 선택해 보낸다
  let autoChoice = null;
  // AI에는 지금 작성 중인 메뉴 1개만 보낸다 (완료한 메뉴는 화면에서만 관리)
  const finishedItems = aiChatItems.value.filter((i) => i.finished);
  const prevCurrent = aiChatItems.value.find((i) => !i.finished) || null;
  let errorText = "AI 요청 중 오류가 발생했습니다.";
  try {
    const currentItems = prevCurrent
      ? [
          {
            strName: prevCurrent.strName,
            lngPrice: prevCurrent.lngPrice,
            lngMainGroup: prevCurrent.lngMainGroup,
            lngSubGroup: prevCurrent.lngSubGroup,
            lngTax: prevCurrent.lngTax,
            strNote: prevCurrent.note,
          },
        ]
      : [];
    const serverMessages = aiChatMessages.value
      .slice(aiChatHistoryStart.value)
      .filter((m) => !m.local)
      .map((m) => ({ role: m.role, content: m.content }));
    const res = await chatMenu(
      groupCd.value,
      nowStoreCd.value,
      JSON.stringify(serverMessages),
      JSON.stringify(currentItems),
      buildAiGroupList()
    );
    if (res.data.RESULT_CD !== "00") {
      errorText = res.data.RESULT_NM;
      throw new Error(errorText);
    }
    aiChatTestMode.value = res.data.RESULT_NM === "TEST_MODE";
    // 등록을 그만두고 다른 일을 하려는 말(예: '메뉴키 추가로'): 작성 중이던 메뉴는 버리고 도우미가 그 말을 이어서 처리한다 (2026-12-09)
    if (res.data.STEP === "leave") {
      aiChatMessages.value.pop(); // 방금 넣은 내 말풍선은 도우미가 다시 넣는다
      aiChatItems.value = finishedItems;
      aiChatStep.value = "intent";
      const leftName = String(prevCurrent?.strName ?? "").trim();
      if (leftName) {
        const note = `[메뉴 등록 중단] 사용자가 새 메뉴 등록을 그만두고 다른 일을 요청함, 대상 메뉴 ${leftName}`;
        const hist = [...aiAssistHistory.value];
        const last = hist[hist.length - 1];
        if (last && last.role === "assistant") hist[hist.length - 1] = { ...last, content: `${last.content}\n${note}` };
        else {
          // 서버는 user 로 시작해 user/assistant 가 번갈아 오는 기록만 받는다
          if (hist.length % 2 === 0) hist.push({ role: "user", content: `${leftName} 새 메뉴 등록` });
          hist.push({ role: "assistant", content: note });
        }
        aiAssistHistory.value = hist;
      }
      await sendAiAssist(text);
      return;
    }
    // 목록에 없는 대분류·소분류 이름: 새로 만들지 묻고, 만들면 그 분류를 고른 것처럼 이어서 보낸다 (2026-12-18)
    // 작성 중인 메뉴의 값은 그대로 둔다 (수정 요청 중이면 기존 흐름대로 다시 고르게 함)
    const newMainName = String(res.data.NEW_MAIN_NAME || "").trim();
    const newSubName = String(res.data.NEW_SUB_NAME || "").trim();
    if (!editFromStep && (newMainName || newSubName)) {
      handleAiNewGroup(newSubName ? "SUB" : "MAIN", newSubName || newMainName, prevCurrent);
      return;
    }
    // 서버로 다시 보낼 때는 한 메시지(content), 화면에는 확인·질문 두 말풍선(parts)
    // AI가 안내 문장을 비워 보내면 다음 단계(STEP)에 맞는 질문으로 대신한다
    const AI_STEP_FALLBACK_ASK = {
      name: "메뉴명을 입력해 주세요.",
      price: "판매가를 입력해 주세요.",
      main: "대분류를 선택해 주세요.",
      sub: "소분류를 선택해 주세요.",
      confirm: "입력하신 내용이 맞는지 확인해 주세요.",
      code: "과세구분은 기본 과세로 설정됩니다. 변경이 필요하시면 말씀해 주세요.",
    };
    // 메뉴명과 판매가가 한 번에 들어와 AI가 확인 질문(confirm)을 하면, 묻지 않고 바로 확정해 다음 항목(대분류 등)으로 넘어간다.
    // 대분류·소분류 단계면 아래에서 선택지가 바로 붙는다 (잘못 나뉜 값은 상세 설정·최종 확인 단계에서 '메뉴명 …으로' 처럼 고칠 수 있음)
    const confirmList = res.data.List || [];
    const confirmRow = confirmList[confirmList.length - 1];
    if (!editFromStep && res.data.STEP === "confirm" && confirmRow && confirmRow.strName && Number(confirmRow.lngPrice) > 0) {
      const checked = normalizeAiRow(confirmRow, 0);
      const nextStep = !checked.lngMainGroup ? "main" : !checked.lngSubGroup ? "sub" : "code";
      res.data.STEP = nextStep;
      res.data.CONFIRM = `메뉴명 '${checked.strName}', 판매가 ${formatAiPrice(checked.lngPrice)}원으로 입력했습니다.`;
      res.data.REPLY = AI_STEP_FALLBACK_ASK[nextStep];
    }
    // 뒤 단계에서 분류가 아닌 항목(메뉴명·판매가·과세)만 고친 경우: AI가 다음 질문을 대분류 등으로 잘못 보내도
    // 대분류·소분류는 이전 값을 그대로 두고 바로 원래 단계(최종 확인 등)로 돌아간다 (메뉴코드도 유지됨)
    if (editFromStep && prevCurrent && !/(대분류|소분류|분류)/.test(text)) {
      const editedRow = (res.data.List || [])[(res.data.List || []).length - 1];
      if (editedRow) {
        editedRow.lngMainGroup = prevCurrent.lngMainGroup;
        editedRow.lngSubGroup = prevCurrent.lngSubGroup;
      }
      res.data.STEP = "code";
      res.data.REPLY = "";
    }
    // 수정 요청으로 모든 항목이 그대로 정해져 있으면(step=code) 질문 없이 확인 문장만 보여 주고 원래 단계로 돌아간다
    const editDone = editFromStep && (res.data.STEP === "code" || !res.data.STEP);
    // 뒤 단계에서 분류를 바꾸느라 대분류·소분류를 다시 고르게 되면, 메뉴코드까지 정한 뒤 원래 단계로 돌아간다
    // (최종 확인의 「수정」으로 들어온 중이면 최종 확인으로 돌아가는 것을 유지한다)
    if (editFromStep && editFromStep !== "code" && !editDone && !aiChatReturnTo) {
      aiChatReturnTo = editFromStep;
    }
    if (!res.data.REPLY && !editDone) {
      // 원인 확인용: 빈 안내가 온 응답을 개발자 도구 콘솔에 남긴다
      console.warn("[AI로 간편메뉴 추가] 빈 안내 응답", res.data);
    }
    const { confirmText, replyText } = editDone
      ? { confirmText: res.data.CONFIRM || "요청하신 내용을 반영했습니다.", replyText: "" }
      : splitAiChatReply(
          res.data.CONFIRM || "",
          res.data.REPLY || AI_STEP_FALLBACK_ASK[res.data.STEP] || "등록할 메뉴 정보를 정리했습니다."
        );
    aiChatMessages.value.push({
      role: "assistant",
      content: [confirmText, replyText].filter((t) => t).join("\n"),
      parts: [
        ...(confirmText ? [{ text: confirmText, plain: true }] : []),
        ...(replyText ? [{ text: replyText, plain: false }] : []),
      ],
    });
    const list = res.data.List || [];
    // 메뉴명 답변으로 새 메뉴가 생기고 AI가 판매가 질문으로 넘어갔으면(메뉴 이름만 받은 경우), 메뉴명은 숫자·가격이 있어도 입력한 그대로 쓴다.
    // 문장 속에 가격 등이 함께 있어 AI가 확인 질문(confirm)을 한 경우에는 AI가 나눈 값을 그대로 둔다
    if (stepAtSend === "name" && res.data.STEP === "price" && !prevCurrent && list.length > 0) {
      list[list.length - 1].strName = text;
    }
    // 작성 중인 메뉴: AI가 돌려준 값으로 바꾸고, AI가 다루지 않는 값(메뉴코드·이미지·옵션그룹·다국어)은 이어받는다.
    // AI가 메뉴를 비워 보내면(관계없는 말 등) 이전 값을 그대로 둔다
    let nextCurrent = prevCurrent;
    if (list.length > 0) {
      const item = normalizeAiRow(list[list.length - 1], 0);
      // 대분류·소분류가 바뀌면 이전 분류 기준으로 정한 메뉴코드는 버린다 (소분류까지 다시 정해지면 새 분류 기준으로 다시 제안)
      const sameGroup =
        prevCurrent &&
        prevCurrent.lngMainGroup === item.lngMainGroup &&
        prevCurrent.lngSubGroup === item.lngSubGroup;
      nextCurrent = {
        ...item,
        key: prevCurrent ? prevCurrent.key : `ai${++aiChatItemSeq}`,
        lngCode: sameGroup ? prevCurrent.lngCode : "",
        imageFile: prevCurrent ? prevCurrent.imageFile : null,
        imageName: prevCurrent ? prevCurrent.imageName : "",
        lngChain: prevCurrent ? prevCurrent.lngChain : "",
        chainName: prevCurrent ? prevCurrent.chainName : "",
        strNameE: prevCurrent ? prevCurrent.strNameE : "",
        multiLang: prevCurrent ? prevCurrent.multiLang : null,
        lngKPG: prevCurrent ? prevCurrent.lngKPG : undefined,
        lngDiscount: prevCurrent ? prevCurrent.lngDiscount : undefined,
        discountYN: prevCurrent ? prevCurrent.discountYN : undefined,
        kpgRefName: prevCurrent ? prevCurrent.kpgRefName : "",
        discountRefName: prevCurrent ? prevCurrent.discountRefName : "",
        discountLater: prevCurrent ? prevCurrent.discountLater : false,
        menuKeyTargets: prevCurrent ? prevCurrent.menuKeyTargets : null,
        finished: false,
        applied: aiChatAppliedKeys.has(aiItemKey(item)),
      };
      refreshAiChatComplete(nextCurrent);
    }
    aiChatItems.value = nextCurrent ? [...finishedItems, nextCurrent] : [...finishedItems];
    // 메뉴명 오타가 의심되면 바꿀지 한 번 묻는다 (같은 메뉴명은 한 번만, 묻는 동안에도 등록 흐름은 이어짐)
    const typo = String(res.data.TYPO_SUGGESTION || "").trim();
    if (typo && nextCurrent && typo !== nextCurrent.strName && !aiChatTypoAsked.has(nextCurrent.strName)) {
      aiChatTypoAsked.add(nextCurrent.strName);
      aiChatMessages.value.push({
        role: "assistant",
        content: `메뉴명 '${nextCurrent.strName}'에 오타가 있는 것 같아요. '${typo}'(으)로 바꿀까요?`,
        typoFix: { from: nextCurrent.strName, to: typo, key: nextCurrent.key },
        local: true,
      });
    }
    aiChatStep.value = AI_CHAT_STEP_TEXT[res.data.STEP] ? res.data.STEP : "name";
    // 작성 중인 메뉴가 없는데 code 단계라고 오면(관계없는 말 등) 메뉴명 단계로 둔다
    if (aiChatStep.value === "code" && !nextCurrent) {
      aiChatStep.value = "name";
    }
    // 수정 요청을 반영했으면 원래 단계로 돌아간다 (최종 확인이면 바뀐 정보로 다시 보여 줌)
    // 메뉴코드 단계에서 고친 경우는 아래 메뉴코드 안내(step=code)로 다시 돌아간다
    if (editDone && nextCurrent && editFromStep !== "code") {
      // 메뉴코드는 이미 확정돼 있으므로 다시 묻지 않는다
      aiChatHistoryStart.value = aiChatMessages.value.length;
      resumeAiChatStep(editFromStep);
    }

    // 대분류·소분류: 선택지가 하나뿐이면 묻지 않고 자동 선택, 하나도 없으면 안내
    if (aiChatStep.value === "main" || aiChatStep.value === "sub") {
      const label = aiChatStep.value === "main" ? "대분류" : "소분류";
      const choices = aiChatGroupChoices.value;
      if (choices.length === 0) {
        pushAiChatLocal(
          "assistant",
          aiChatStep.value === "main"
            ? "등록된 대분류가 없습니다. 새로 만들 대분류 이름을 입력해 주세요."
            : "선택한 대분류에 등록된 소분류가 없습니다. 새로 만들 소분류 이름을 입력하거나 다른 대분류를 말씀해 주세요.",
          true
        );
      } else if (choices.length === 1 && !aiChatNewGroupKind.value) {
        // 선택지가 하나뿐이면 자동 선택. 단 '+ 신규 추가'가 함께 보이는 단계(등록 대화의 대분류·소분류)는 새로 만들 수도 있으므로 고르게 둔다 (2026-12-21)
        pushAiChatLocal(
          "assistant",
          `${label}가 하나뿐이라 '[${choices[0].code}] ${choices[0].name}'(으)로 자동 선택합니다.`,
          true
        );
        autoChoice = choices[0];
      }
    }

    // 소분류까지 정해지면 화면이 메뉴코드 예시를 안내한다 (작성 중인 메뉴만)
    const last = nextCurrent;
    if (aiChatStep.value === "code" && last) {
      // 이 메뉴의 AI 단계(메뉴명~소분류)가 끝났으므로 다음 메뉴부터 AI 대화 기록을 새로 시작한다
      aiChatHistoryStart.value = aiChatMessages.value.length;
      if (!last.lngCode) {
        const { code } = await fetchMenuCodeSuggestion(last, "", aiChatItems.value.length - 1);
        last.lngCode = code;
        refreshAiChatComplete(last);
      }
      if (last.lngCode) {
        aiChatMessages.value.push({
          role: "assistant",
          content: aiCodeProposalText(last.lngCode),
          codeConfirm: true,
          local: true,
        });
      } else {
        // 분류 기준·'대분류코드 + 소분류코드 + 10'·6자리 빈 번호 모두로도 만들지 못한 경우에만 사람이 입력한다
        pushAiChatLocal(
          "assistant",
          "비어 있는 메뉴코드를 찾지 못해 자동생성할 수 없습니다. 메뉴코드를 숫자 4~9자리로 입력해 주세요."
        );
      }
    }
  } catch (error) {
    // 실패한 질문은 대화 기록에서 빼고 입력창에 되돌린다 (user/assistant 순서 유지)
    aiChatMessages.value.pop();
    aiChatText.value = text;
    Swal.fire({
      title: "AI 대화",
      text: errorText,
      icon: "error",
      confirmButtonText: "확인",
    });
  } finally {
    aiChatLoading.value = false;
    scrollAiChatLog();
    focusAiChatInput();
  }
  // 선택지가 하나뿐인 대분류·소분류는 사용자가 고른 것처럼 바로 보낸다
  if (autoChoice) {
    chooseAiChatGroup(autoChoice);
  }
};

/**
 * 그리드 행 삭제 버튼 함수
 */

const deleteRow = () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  // 현재 선택된 행이 신규행인지 확인
  if (rowIndex.value === undefined || rowIndex.value === null) {
    Swal.fire({
      title: "경고",
      text: "삭제할 행을 선택하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  // 신규행 확인 방법 1: created 배열에 포함되어 있는지 확인
  const isNewRowInCreated = updateDeleteInsertrowIndex.value.created?.includes(rowIndex.value) || false;
  
  // 신규행 확인 방법 2: rowData의 new 속성 또는 sequence 확인
  const currentRow = rowData.value[rowIndex.value];
  const isNewRowByProperty = currentRow?.new === true || currentRow?.sequence?.toString().startsWith('new') || false;

  // 신규행이 아닌 경우 경고 메시지 표시
  if (!isNewRowInCreated && !isNewRowByProperty) {
    Swal.fire({
      title: "경고",
      text: "신규로 추가된 행만 삭제할 수 있습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  // 신규행인 경우에만 삭제 실행
  deleteRow3.value = !deleteRow3.value;
};

watch(gridvalue9, () => {
  const selectedCode = gridvalue9.value;
  if (selectedCode == "") {
    filteredapproveType.value = [];
    return;
  }
  filteredapproveType.value = approveGroup.value.filter(
    (item) => item.strDCode1 == selectedCode
  );
});

const saveDeliveryMenuTab = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const targetStoreCd = resolveDeliveryStoreCdForApi();
  const targetMenuCd = normalizeDeliveryParam(
    selectedMenuCodeForDelivery.value || gridvalue3.value
  );
  const targetMenuName = String(gridvalue6.value ?? "").trim();

  const rowsToSave = (deliveryMenuRows.value || [])
    .map((row) => {
      const code = normalizeDeliveryParam(row?.code);
      const useMulti =
        isDeliveryMenuNoStoreMode.value && isMultiNameDeliveryRow(row);
      if (useMulti) {
        const menuNames = Array.from(
          { length: multiDeliveryMenuNameCount },
          (_, index) => String(row?.menuNames?.[index] ?? "").trim()
        );
        const originalMenuNames = Array.from(
          { length: multiDeliveryMenuNameCount },
          (_, index) => String(row?.originalMenuNames?.[index] ?? "").trim()
        );
        const changed = menuNames.some(
          (name, index) => name !== originalMenuNames[index]
        );
        return { code, useMulti: true, menuNames, changed };
      }
      const menuName = String(row?.menuName ?? "").trim();
      const originalMenuName = String(row?.originalMenuName ?? "").trim();
      return {
        code,
        useMulti: false,
        menuName,
        changed: menuName !== originalMenuName,
      };
    })
    .filter((row) => row.code && row.changed);

  if (rowsToSave.length === 0) {
    Swal.fire({
      title: "경고",
      text: "변경된 배달메뉴명이 없습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  if (!targetMenuCd || (!isDeliveryMenuNoStoreMode.value && !targetStoreCd)) {
    Swal.fire({
      title: "경고",
      text: isDeliveryMenuNoStoreMode.value
        ? "메뉴코드를 확인해주세요."
        : "매장, 메뉴코드를 확인해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  const duplicateNameMessage = isDeliveryMenuNoStoreMode.value
    ? findDuplicateDeliveryNameMessage(targetMenuName, deliveryMenuRows.value)
    : "";
  if (duplicateNameMessage) {
    Swal.fire({
      title: "경고",
      text: duplicateNameMessage,
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  Swal.fire({
    title: "저장",
    text: "배달메뉴 설정을 저장 하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  }).then(async (result) => {
    if (!result.isConfirmed) return;

    store.state.loading = true;
    try {
      for (const row of rowsToSave) {
        const targetDeliveryCd = row.code;
        const savePayloadBase = {
          GROUP_CD: groupCd.value,
          STORE_CD: targetStoreCd,
          MENU_CD: targetMenuCd,
          DELIVERY_CD: targetDeliveryCd,
          STR_NAME: targetMenuName,
        };
        if (row.useMulti) {
          row.menuNames.forEach((name, index) => {
            savePayloadBase[`STR_INFO${index + 1}`] = name;
          });
        } else {
          // C# saveDeliveryMenuMap이 STR_INFO1~10을 모두 받으므로 단일 저장도 빈값 포함 전송
          savePayloadBase.STR_INFO1 = row.menuName;
          for (let i = 2; i <= multiDeliveryMenuNameCount; i++) {
            savePayloadBase[`STR_INFO${i}`] = "";
          }
        }

        let saveRes = await saveDeliveryMenuMap({
          ...savePayloadBase,
          OVERWRITE_YN: "N",
        });

        if (extractResultCode(saveRes) === "97") {
          // 무매장(9999·3287): 덮어쓰기 없이 경고만 / 매장단위(3048): 기존 예/아니오
          if (isDeliveryMenuNoStoreMode.value) {
            const duplicateMenuCdForMsg = extractDuplicateMenuCd(saveRes);
            const duplicateNameForMsg = extractDuplicateName(saveRes);
            let warningText = "";
            if (duplicateNameForMsg && duplicateMenuCdForMsg) {
              warningText = `「${duplicateNameForMsg}」이(가) 메뉴코드 ${duplicateMenuCdForMsg}와 중복됩니다. 다시 입력해주세요.`;
            } else if (duplicateNameForMsg) {
              warningText = `「${duplicateNameForMsg}」이(가) 이미 사용 중입니다. 다시 입력해주세요.`;
            } else if (duplicateMenuCdForMsg) {
              warningText = `메뉴코드 ${duplicateMenuCdForMsg}와 배달메뉴명이 중복됩니다. 다시 입력해주세요.`;
            } else {
              warningText =
                extractResultName(saveRes) ||
                "중복된 메뉴명/배달메뉴명이 있습니다. 다시 입력해주세요.";
            }
            await Swal.fire({
              title: "경고",
              text: warningText,
              icon: "warning",
              confirmButtonText: "확인",
            });
            return;
          }

          let duplicateMenuCdForMsg = extractDuplicateMenuCd(saveRes);
          try {
            if (!duplicateMenuCdForMsg) {
              const duplicateCheckRes = await getDeliveryMenuMap(
                groupCd.value,
                targetStoreCd,
                targetDeliveryCd,
                ""
              );
              const targetInfo1 = String(row.menuName ?? "")
                .trim()
                .toLowerCase();
              const duplicateRow = extractDeliveryMapList(duplicateCheckRes).find(
                (item) => {
                  const rowInfo1 = String(
                    item?.strInfo1 ?? item?.STR_INFO1 ?? item?.STRINFO1 ?? ""
                  )
                    .trim()
                    .toLowerCase();
                  const rowMenuCd = normalizeDeliveryParam(
                    item?.lngCode ?? item?.MENU_CD ?? item?.lngcode ?? item?.menuCd
                  );
                  return rowInfo1 === targetInfo1 && rowMenuCd !== targetMenuCd;
                }
              );
              duplicateMenuCdForMsg = normalizeDeliveryParam(
                duplicateRow?.lngCode ??
                  duplicateRow?.MENU_CD ??
                  duplicateRow?.lngcode ??
                  duplicateRow?.menuCd
              );
            }
          } catch (_) {}

          const duplicateConfirm = await Swal.fire({
            title: "중복 배달메뉴명",
            text: duplicateMenuCdForMsg
              ? `${duplicateMenuCdForMsg} 메뉴코드가 이미 해당 배달메뉴명을 사용 중입니다. 그래도 저장하시겠습니까?`
              : "다른 메뉴코드에 중복된 배달메뉴명이 있습니다. 그래도 저장하시겠습니까?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "예",
            cancelButtonText: "아니오",
          });

          if (!duplicateConfirm.isConfirmed) {
            return;
          }

          saveRes = await saveDeliveryMenuMap({
            ...savePayloadBase,
            OVERWRITE_YN: "Y",
          });
        }

        if (extractResultCode(saveRes) !== "00") {
          Swal.fire({
            title: "저장이 실패되었습니다.",
            text: extractResultName(saveRes) || "저장 중 오류가 발생했습니다.",
            confirmButtonText: "확인",
          });
          return;
        }
      }

      Swal.fire({
        title: "저장 되었습니다.",
        confirmButtonText: "확인",
      });
      await loadDeliveryMenuName();
    } catch (error) {
      Swal.fire({
        title: "저장이 실패되었습니다.",
        confirmButtonText: "확인",
      });
    } finally {
      store.state.loading = false;
    }
  });
};

/**
 *  저장 버튼 함수
 */

// options.skipConfirm: AI로 간편메뉴 추가의 최종 등록처럼 이미 확인을 받은 경우 확인창 없이 저장한다 (저장 성공 여부를 돌려줌)
const saveButton = (options = {}) => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  if (selectedMenu.value === 4) {
    saveDeliveryMenuTab();
    return;
  }
  //comsole.log(updateRow.value);
  if (afterSearch.value == false) {
    Swal.fire({
      title: "경고",
      text: "조회를 먼저 진행해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  const saveIndices = getMenuCodeRowIndicesToSave(
    updateRow.value,
    updateDeleteInsertrowIndex.value,
    confirmData.value
  );
  const deletedCount = updateDeleteInsertrowIndex.value.deleted?.length ?? 0;
  const hasFileUploadChange = uploadImages.value.length > 0;

  if (
    saveIndices.length === 0 &&
    deletedCount === 0 &&
    !hasFileUploadChange &&
    !discountChanged.value
  ) {
    Swal.fire({
      title: "경고",
      text: "변경된 사항이 없습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  const rowsToSave = saveIndices.map((index) => updateRow.value[index]);

  const updatedMissingMenuNameText = getUpdatedRowsMissingMenuNameSwalText(
    updateRow.value,
    saveIndices,
    updateDeleteInsertrowIndex.value
  );

  if (updatedMissingMenuNameText) {
    Swal.fire({
      title: "경고",
      text: updatedMissingMenuNameText,
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  const missingRequiredLabel = findFirstMissingMenuCodeRequiredLabel(
    rowsToSave,
    isNewAutoMenuCode.value
  );

  if (missingRequiredLabel) {
    Swal.fire({
      title: "경고",
      text: `${missingRequiredLabel} 항목이 미입력 되어 있습니다. 확인해 주세요.`,
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  const saveMenuCodes = rowsToSave
    .map((item) => item.lngCode)
    .filter((code) => code !== "" && code !== undefined && code !== null);
  const validateRow2 = new Set(saveMenuCodes).size === saveMenuCodes.length;

  if (validateRow2 == false) {
    Swal.fire({
      title: "경고",
      text: "중복된 메뉴코드가 존재합니다. 확인해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  // 확인창 다음의 실제 저장 (기존 저장 로직 그대로). 저장에 성공하면 true
  const runSave = async () => {
    let saved = false;
      if (
        showImageGroupScopeControls.value &&
        imageScope.value === "STORE" &&
        uploadImages.value.length > 0 &&
        !getEffectiveImageStoreCode()
      ) {
        Swal.fire({
          title: "경고",
          text: "매장별 이미지 저장 시 저장 매장을 선택하세요.",
          icon: "warning",
          confirmButtonText: "확인",
        });
        return;
      }
      store.state.loading = true;
      try {
        const deletedRow = updateRow.value.filter((_, index) =>
          updateDeleteInsertrowIndex.value.deleted.includes(index)
        );
        const updatedAndInsertRow = saveIndices.map(
          (index) => updateRow.value[index]
        );

        //console.log(updatedAndInsertRow);
        //comsole.log(updateDeleteInsertrowIndex.value);
        //comsole.log(updatedAndInsertRow);
        const filterAndMap = (key, defaultValue) =>
          updatedAndInsertRow
            .map((item) => {
              const value = item[key];
              if (key === "blnSoldOutYN") {
                return normalizeSoldOutYn(value, defaultValue ?? "0");
              }
              if (
                defaultValue !== undefined &&
                (value === undefined || value === null || value === "")
              ) {
                return defaultValue;
              }
              return value;
            })
            .join("\u200B");

        const deleteCd = deletedRow.map((item) => item.lngCode);

        //comsole.log(updatedAndInsertRow);
        //comsole.log(deleteCd.join(","));
        //comsole.log(filterAndMap("lngMainGroup"));

        const res = await saveMenuCode(
          groupCd.value,
          nowStoreCd.value,
          filterAndMap("lngMainGroup"),
          filterAndMap("lngSubGroup"),
          filterAndMap("lngCode"),
          filterAndMap("dtmFromDate"),
          filterAndMap("dtmToDate"),
          filterAndMap("strName"),
          filterAndMap("strNameE"),
          filterAndMap("lngDCPrice"),
          filterAndMap("lngChain"),
          filterAndMap("lngPrice"),
          filterAndMap("blnDCPriceYN"),
          filterAndMap("lngTax"),
          filterAndMap("blnInactive"),
          filterAndMap("lngDiscount"),
          filterAndMap("intCustCount"),
          filterAndMap("blnCondimentprice"),
          filterAndMap("lngOrder"),
          filterAndMap("lngKPG"),
          filterAndMap("strBarCode"),
          filterAndMap("blnReceipt"),
          filterAndMap("lngMenuOption"),
          filterAndMap("blnFloat"),
          filterAndMap("strIcon"),
          filterAndMap("blnKitSingle"),
          filterAndMap("lngSubTitle"),
          filterAndMap("blnServing"),
          filterAndMap("blnOpen"),
          filterAndMap("blnDeliveryYN"),
          filterAndMap("blnSoldOutYN", "0"),
          filterAndMap("strNutrInfo"),
          filterAndMap("strCntryOrg"),
          filterAndMap("strMenuComment"),
          filterAndMap("strUserFileName"),
          filterAndMap("lngType"),
          filterAndMap("dtmStart"),
          filterAndMap("dtmEnd"),
          filterAndMap("lngKDS"),
          filterAndMap("strNameK"),
          filterAndMap("discountYN"),
          filterAndMap("strBigo"),
          isNewAutoMenuCode.value == true ? 1 : 0,
          deleteCd.join(",")
        );
        assertApiSuccess(res, "saveMenuCode failed");
        //console.log(res);
        //console.log(res);

        //comsole.log(updatedAndInsertRow);

        //comsole.log(uploadImages.value);
        //comsole.log(updateRow.value);

        const formData = new FormData();

        let storecode = nowStoreCd.value;
        if (
          showImageGroupScopeControls.value &&
          imageScope.value === "STORE"
        ) {
          storecode = getEffectiveImageStoreCode();
        } else if (isStoreImageFeatureEnabled.value) {
          storecode = groupCd.value;
        }

        if (groupCd.value == "1989" || groupCd.value == "1750") {
          storecode = groupCd.value;
        }

        formData.append("groupCd", groupCd.value);

        uploadImages.value.forEach((file, index) => {
          const existedName = uploadImagesCd.value[index];

          let newFileName =
            String(storecode).padStart(10, 0) +
            "_" +
            String(existedName).padStart(10, 0) +
            ".jpg";

          //console.log(newFileName);
          const newFile = new File([file], newFileName, { type: file.type });
          formData.append(`file${index}`, newFile);
        });

        if (uploadImages.value.length >= 1) {
          try {
            const res2 = await uploadFile(formData);
            // console.log(res2);
          } catch (error) {
            store.state.loading = false;
          } finally {
            store.state.loading = false;
          }
        }

        // 할인선택 변경이 있을 때만 저장
        if (discountChanged.value) {
          try {
            const res3 = await saveDiscountCode(
              groupCd.value,
              nowStoreCd.value,
              filterAndMap("lngCode"),
              filterAndMap("strAmtCodeList"),
              filterAndMap("lngPrice"),
              filterAndMap("discountYN"),
              isNewAutoMenuCode.value == true ? 1 : 0
            );
            
            // console.log(res3);
            
            // 저장 후 원본 데이터 업데이트 및 플래그 초기화
            updatedAndInsertRow.forEach((item) => {
              const menuCode = item.lngCode?.toString();
              if (menuCode) {
                originalDiscountData.value[menuCode] = item.strAmtCodeList || "";
              }
            });
            discountChangedMenus.clear();
            discountChanged.value = false;
          } catch (error) {
            // console.error("할인선택 저장 실패:", error);
            // 에러 발생 시에도 계속 진행
          }
        }

        // AI로 간편메뉴 추가에서 확인한 다국어: 메뉴 저장 뒤 MST44_066INS 와 같은 방식으로 저장 (없으면 아무것도 안 함)
        await saveAiMultiLangForSavedMenus(updatedAndInsertRow);

        saved = true;
        Swal.fire({
          title: "저장 되었습니다.",
          confirmButtonText: "확인",
        });
        store.state.loading = false;
      } catch (error) {
        //comsole.log(error);

        Swal.fire({
          title: "저장이 실패되었습니다.",
          text: error?.message || "",
          confirmButtonText: "확인",
        });
      } finally {
        store.state.loading = false;

        // 파일 input 리셋
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
          fileInput.value = "";
        }

        searchButton();
      }
    return saved;
  };

  if (options.skipConfirm === true) {
    return runSave();
  }
  Swal.fire({
    title: "저장",
    text: "저장 하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
  }).then(async (result) => {
    if (result.isConfirmed) {
      await runSave();
    }
  });
};

/**
 * 입력창 수정 데이터 갱신
 */

const updatedRowData = (newvalue) => {
  //console.log(newvalue);
  updateRow.value = newvalue;
};
const updatedList2 = ref([]);
/**
 * 입력창 수정 데이터 갱신
 */

const updatedRowData2 = (newvalue) => {
  for (var i = 0; i < newvalue.length; i++) {
    if (newvalue[i].checkbox == true) {
      const findrow = clickrowData2.value.find(
        (item) => item.menuCd == newvalue[i].menuCd
      );
      findrow.checkbox = true;
    } else {
      const findrow = clickrowData2.value.find(
        (item) => item.menuCd == newvalue[i].menuCd
      );
      findrow.checkbox = false;
    }
  }
  clickrowData2.value = [...clickrowData2.value];

  const temp = ref([]);
  for (var i = 0; i < clickrowData2.value.length; i++) {
    if (clickrowData2.value[i].checkbox == true) {
      temp.value.push(clickrowData2.value[i].menuCd);
    }
  }

  const findrow = rowData.value.find(
    (item) => item.lngCode == gridvalue5.value
  );

  if (findrow) {
    findrow.checkedMenu = temp.value.join(",");
  }
};

/**
 * 입력창 수정 데이터 갱신
 */

const updatedRowData3 = (newvalue) => {
  for (var i = 0; i < newvalue.length; i++) {
    if (newvalue[i].checkbox == true) {
      const findrow = filteredrowData3.value.find(
        (item) => item.lngCode == newvalue[i].lngCode
      );
      findrow.checkbox = true;
    } else {
      const findrow = filteredrowData3.value.find(
        (item) => item.lngCode == newvalue[i].lngCode
      );
      findrow.checkbox = false;
    }
  }
  filteredrowData3.value = [...filteredrowData3.value];

  const temp = ref([]);
  for (var i = 0; i < filteredrowData3.value.length; i++) {
    if (filteredrowData3.value[i].checkbox != true) {
      temp.value.push(filteredrowData3.value[i].lngCode);
    }
  }

  const findrow = rowData.value.find(
    (item) => item.lngCode == gridvalue5.value
  );

  if (findrow) {
    findrow.unchecklngCode = temp.value.join(",");
  }
};
watch(filteredrowData3, () => {
  changeColid.value = "unchecklngCode";
  //comsole.log(filteredrowData3.value);
  const arr = filteredrowData3.value
    .filter((item) => item.checkbox != true)
    .map((item) => item.lngCode);
  //comsole.log(arr);
  changeValue2.value = arr.join(";");
  if (arr.length > 0) {
    changeNow.value = !changeNow.value;
  }
});
watch(clickrowData2, () => {
  // changeColid.value = 'checkedMenu'
  // const arr = clickrowData2.value.filter(item=> item.checkbox == true ).map(item => item.menuCd)
  // //comsole.log(arr)
  // changeValue2.value = arr.join(',')
  // if(arr.length > 0){
  // changeNow.value = !changeNow.value
  // }
});

/**
 * 데이터셋 상세정보 셋팅
 */

const clickedRowData2 = (e) => {
  const clickedRow = rowData.value.find(
    (item) => item.lngCode == gridvalue3.value.toString()
  );
  if (clickedRow) {
    changeRow.value = rowIndex.value;
    changeColid.value = "strAmtCodeList";

    if (e[0] == undefined || e[0] == false) {
      clickedRow.strAmtCodeList = clickedRow.strAmtCodeList
        .replace(e[1], "")
        .replace(/;;+/g, ";");
      changeValue2.value = clickedRow.strAmtCodeList
        .replace(e[1], "")
        .replace(/;;+/g, ";");
    } else {
      //comsole.log(clickedRow);
      changeValue2.value = clickedRow.strAmtCodeList
        .split(";")
        .filter((item) => item !== "")
        .filter((item) => {
          const finditem = rowData2.value.find(
            (item2) => item2.lngMenu == "0" && item2.lngCode == item
          );
          if (finditem) {
            return false;
          } else {
            return true;
          }
        })
        .concat(e[1])
        .map(Number)
        .sort((a, b) => a - b)
        .map(String)
        .join(";");
    }

    changeNow.value = !changeNow.value;
  }
};

const initFocus = ref(true);

/**
 * 페이지 로딩 시 초기화 (롤백)
 */
/**
 * 페이지 초기화
 */

const initAll = () => {
  selectedMenu.value = 1;
  clickrowData4.value = [];
  filteredrowData5.value = [];
  if (rowData.value.length > 0) {
    rowData.value = [];
  }
  if (rowData2.value.length > 0) {
    rowData2.value = [];
  }

  clickrowData2.value = [];
  updateRow.value = [];
  forsearchMain.value = -1;
  forsearchSub.value = -1;
  searchWord3.value = "";
  searchWord2.value = "";
  gridvalue1.value = "";
  gridvalue2.value = "";
  gridvalue3.value = "";
  gridvalue4.value = "";
  gridvalue5.value = "";
  gridvalue6.value = "";
  gridvalue7.value = "";
  gridvalue8.value = "";
  gridvalue9.value = "";
  gridvalue10.value = "";
  gridvalue11.value = "";
  gridvalue12.value = "";
  gridvalue13.value = "";
  gridvalue14.value = "";
  gridvalue15.value = "";
  gridvalue16.value = "";
  gridvalue17.value = "";
  gridvalue18.value = "";
  gridvalue19.value = "";
  gridvalue20.value = "";
  gridvalue21.value = "";
  gridvalue22.value = "";
  gridvalue23.value = "";
  gridvalue24.value = "";
  gridvalue25.value = "";
  gridvalue32.value = "";
  gridvalue33.value = "";

  gridvalue34.value = false;
  gridvalue35.value = false;
  gridvalue36.value = false;
  gridvalue37.value = false;

  gridvalue38.value = "";
  gridvalue39.value = "";
  gridvalue100.value = "";
  gridvalue40.value = "";
  gridvalue41.value = "";
  gridvalue42.value = "";
  selectedMenuCodeForDelivery.value = "";
  //initFocus.value = !initFocus.value
  fileName.value = "";
  fileSize.value = "";
  fileName2.value = "";
  imageScope.value = "COMMON";
  imageStoreCd.value = normalizeImageStoreCd(pickedStoreCd.value);

  isNewAutoMenuCode.value = false;
  isNew.value = false;
  disableMenuAuto.value = true;
  uploadImages.value = [];
  uploadImagesCd.value = [];
  // 할인선택 관련 초기화
  originalDiscountData.value = {};
  discountChangedMenus.clear();
  discountChanged.value = false;
  discountBaseCodes.value = [];
};

const searchPayCd = (e) => {
  const value = e.target.value;
  searchWord2.value = value;
};
const uploadImage = ref({ name: "" });
const uploadImages = ref([]);
const uploadImagesCd = ref([]);
const fileSize = ref();
const fileName2 = ref();
const fileDownloadUrl = ref();
const randomuuid = ref();
const maxSize = 2 * 1024 * 1024;
const handleFileUpload = async (e) => {
  if (e.target.files.length == 0) {
    return;
  }
  fileSize.value = e.target.files[0].size;
  if (fileSize.value > maxSize) {
    Swal.fire({
      title: "경고",
      text: "파일 크기가 2MB를 초과합니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    e.target.value = "";
    return;
  }
  fileName2.value = e.target.files[0].name;
  //console.log(fileName2.value);
  changeColid.value = "strUserFileName";
  changeValue2.value = fileName2.value;
  //comsole.log(changeValue2.value);
  changeNow.value = !changeNow.value;

  const file = e.target.files[0];
  uploadImage.value = new File([file], changeValue2.value, { type: file.type });
  
  // 같은 메뉴코드에 대한 기존 파일 제거
  const existingIndex = uploadImagesCd.value.findIndex(cd => cd === gridvalue3.value);
  if (existingIndex !== -1) {
    uploadImages.value.splice(existingIndex, 1);
    uploadImagesCd.value.splice(existingIndex, 1);
  }
  
  // 새 파일 추가
  uploadImages.value.push(uploadImage.value);
  uploadImagesCd.value.push(gridvalue3.value);
  
  // 파일 input 리셋 (같은 파일을 다시 선택할 수 있도록)
  e.target.value = "";
  //comsole.log(uploadImages.value);
};

const handleFileDelete = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  if (!showImageGroupScopeControls.value || imageScope.value !== "STORE") {
    Swal.fire({
      title: "경고",
      text: "공통 여부가 '매장별'일 때만 파일 삭제가 가능합니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (!getEffectiveImageStoreCode()) {
    Swal.fire({
      title: "경고",
      text: "저장 매장을 선택하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  if (!gridvalue3.value) {
    Swal.fire({
      title: "경고",
      text: "메뉴를 선택하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  const result = await Swal.fire({
    title: "확인",
    text: "정말 삭제하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "삭제",
    cancelButtonText: "취소",
  });
  if (!result.isConfirmed) {
    return;
  }


  if (currentImageFileName.value) {
    try {
      const deleteFormData = new FormData();
      deleteFormData.append("groupCd", groupCd.value);
      deleteFormData.append("fileName", currentImageFileName.value);
      await deleteFile(deleteFormData);
      Swal.fire({
        title: "이미지 파일을 삭제 하였습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
    } catch (error) {
      Swal.fire({
        title: "오류",
        text: "파일 삭제에 실패했습니다.",
        icon: "error",
        confirmButtonText: "확인",
      });
      store.state.loading = false;
      return;
    } finally {
      store.state.loading = false;
    }
  }

  changeColid.value = "strUserFileName";
  changeValue2.value = "";
  changeNow.value = !changeNow.value;

  fileName.value = "";
  fileName2.value = "";
  fileSize.value = "";
  uploadImage.value = { name: "" };

  const existingIndex = uploadImagesCd.value.findIndex(
    (cd) => cd === gridvalue3.value
  );
  if (existingIndex !== -1) {
    uploadImages.value.splice(existingIndex, 1);
    uploadImagesCd.value.splice(existingIndex, 1);
  }

  const fileInput = document.getElementById("fileInput");
  if (fileInput) {
    fileInput.value = "";
  }
};

const refreshImageMeta = async () => {
  if (!gridvalue3.value || !currentImageFileName.value) {
    fileSize.value = "";
    return;
  }
  try {
    const response = await axios.get(
      `https://www.pncapi.kr/MenuImage/Image/${currentImageFileName.value}?v=${Date.now()}`
    );
    fileSize.value = response.headers["content-length"];
  } catch (error) {
    fileSize.value = "";
  }
};

watch([imageScope, imageStoreCd], async () => {
  if (!showImageGroupScopeControls.value) {
    return;
  }
  if (selectedMenu.value !== 3) {
    return;
  }
  // 이미지 대상/저장 매장 변경 시 파일명 표시도 현재 규칙에 맞춰 동기화
  fileName2.value = currentImageFileName.value || "";
  await refreshImageMeta();
});

const downloadFile = async () => {
  ////console.log(store.state.StoreToken);
  try {
    const response = await axios.get(
      `https://www.pncapi.kr/MenuImage/Image/${currentImageFileName.value}`,
      {
        responseType: "blob", // 응답을 Blob 형태로 받음
      }
    );

    const blob = response.data;
    const url = window.URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = `${currentImageFileName.value}`; // 다운로드 파일명 설정
    downloadLink.click();

    // 다운로드 후 Blob URL 해제
    window.URL.revokeObjectURL(url);
  } catch (error) {
    ////console.log(error);
    Swal.fire({
      title: "오류",
      text: "파일 다운로드 실패",
      icon: "error",
      confirmButtonText: "확인",
    });
  }
};

// const handleImageError = (e) => {
//   e.target.src = "http://211.238.145.30:8085/images/noimage2.png";
// };

const disabledKPG = ref(true);
const disableKPG = (e) => {
  const kpg = e.target.value;
  if (kpg == 1) {
    disabledKPG.value = true;
    showKPG.value = true;
  } else {
    disabledKPG.value = false;
    showKPG.value = true;
    gridvalue18.value = "1";
    changeColid.value = "lngKPG";
    changeValue2.value = "1";
    changeNow.value = !changeNow.value;
  }
};
const showKPG = ref(true);
const resetKPG = (e) => {
  if (e.target.value == "1" || e.target.value == "99") {
    showKPG.value = true;
  } else {
    showKPG.value = false;
  }
};

const showPopUp = ref(false);
const showDeliveryCopyPopUp = ref(false);
const deliveryCopyTargetStoreCd = ref("");
const deliveryCopyBaseStoreLabel = computed(() => {
  const baseStoreCd = normalizeDeliveryParam(deliveryStoreCd.value);
  if (!baseStoreCd) return "미선택";
  const hit = (imageStoreOptions.value || []).find(
    (item) => String(item.lngStoreCode) === baseStoreCd
  );
  if (!hit) return `[${baseStoreCd}]`;
  return `[${hit.lngStoreCode}] ${hit.strName}`;
});
const rowData4 = ref([]);
const rowData5 = ref([]);
/**
 * 할인설정복사 팝업
 */

const copyButton2 = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const res = await getAmountListByMenuCode(groupCd.value, gridvalue3.value);
  rowData4.value = res.data.List;
  rowData5.value = res.data.List2;
  showPopUp.value = true;
};
/**
 * 할인설정복사 팝업 - 복사 함수
 */

const copyButton = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  if (selectedMenuCd.value.length == 0) {
    Swal.fire({
      title: "경고",
      text: "복사할 메뉴코드를 선택하세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  try {
    store.state.loading = true;
    const res = await copyMenuListByCode(
      groupCd.value,
      gridvalue3.value,
      selectedMenuCd.value.join("\u200b")
    );

    if (res.data.RESULT_CD == "00") {
      Swal.fire({
        title: "성공",
        text: "복사를 완료하였습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
    } else {
      Swal.fire({
        title: "실패",
        text: `복사에 실패하였습니다. ${res.data.RESULT_NM}`,
        icon: "error",
        confirmButtonText: "확인",
      });
    }
  } catch (error) {
  } finally {
    store.state.loading = false;
  }
};

const closePopUp = () => {
  showPopUp.value = false;
};
const openDeliveryCopyPopUp = () => {
  if (!normalizeDeliveryParam(deliveryStoreCd.value)) {
    Swal.fire({
      title: "경고",
      text: "기준 매장을 선택해야 배달메뉴복사가 가능합니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (!normalizeDeliveryParam(selectedMenuCodeForDelivery.value || gridvalue3.value)) {
    Swal.fire({
      title: "경고",
      text: "복사할 기준 메뉴를 먼저 선택해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  deliveryCopyTargetStoreCd.value = "";
  showDeliveryCopyPopUp.value = true;
};
const closeDeliveryCopyPopUp = () => {
  showDeliveryCopyPopUp.value = false;
};
const copyDeliveryMenuToStore = async () => {
  if (blockCommonMenuEdit()) return; // 매장 계정 + 공통 메뉴는 조회만
  const baseStoreCd = normalizeDeliveryParam(deliveryStoreCd.value);
  const targetStoreCd = normalizeDeliveryParam(deliveryCopyTargetStoreCd.value);
  const menuCd = normalizeDeliveryParam(selectedMenuCodeForDelivery.value || gridvalue3.value);
  const menuNm = String(gridvalue6.value ?? "").trim();

  if (!baseStoreCd) {
    Swal.fire({
      title: "경고",
      text: "기준 매장을 선택해야 배달메뉴복사가 가능합니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (!targetStoreCd) {
    Swal.fire({
      title: "경고",
      text: "복사할 대상 매장을 선택해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (!menuCd) {
    Swal.fire({
      title: "경고",
      text: "기준 메뉴코드를 선택해주세요.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }
  if (baseStoreCd === targetStoreCd) {
    Swal.fire({
      title: "경고",
      text: "기준 매장과 대상 매장이 같습니다.",
      icon: "warning",
      confirmButtonText: "확인",
    });
    return;
  }

  const confirm = await Swal.fire({
    title: "복사",
    text: "기준 매장의 해당 메뉴에 대한 모든 배달사 설정을 대상 매장으로 복사하시겠습니까?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "복사",
    cancelButtonText: "취소",
  });
  if (!confirm.isConfirmed) return;

  try {
    store.state.loading = true;
    const res = await copyDeliveryMenuMap({
      GROUP_CD: groupCd.value,
      BASE_STORE_CD: baseStoreCd,
      TARGET_STORE_CD: targetStoreCd,
      MENU_CD: menuCd,
      STR_NAME: menuNm,
    });

    if (res?.data?.RESULT_CD === "00") {
      Swal.fire({
        title: "성공",
        text: "복사를 완료하였습니다.",
        icon: "success",
        confirmButtonText: "확인",
      });
      showDeliveryCopyPopUp.value = false;
      if (targetStoreCd === normalizeDeliveryParam(deliveryStoreCd.value)) {
        await loadDeliveryMenuName();
      }
      return;
    }

    Swal.fire({
      title: "실패",
      text: `복사에 실패하였습니다. ${res?.data?.RESULT_NM ?? ""}`,
      icon: "error",
      confirmButtonText: "확인",
    });
  } catch (error) {
    Swal.fire({
      title: "실패",
      text: "복사 처리 중 오류가 발생했습니다.",
      icon: "error",
      confirmButtonText: "확인",
    });
  } finally {
    store.state.loading = false;
  }
};

const searchWord5 = ref("");

const selectedMenuCd = ref([]);
/**
 * 체크된 데이터 갱신
 */

const checkedRowData5 = (e) => {
  selectedMenuCd.value = e.map((item) => item.menuCd);
};

const movePage = () => {
  if (
    store.state.minorCategory.filter((item) =>
      item.strUrl.includes("MIMASTER::MST44_064INS.xml")
    ).length +
      store.state.minorCategory.filter((item) =>
        item.strUrl.includes("MIMASTER::MST44_062INS.xml")
      ).length ==
    2
  ) {
    return;
  }
  if (
    store.state.minorCategory.filter((item) =>
      item.strUrl.includes("MIMASTER::MST44_064INS.xml")
    ).length > 0
  ) {
    store.state.moveOtherTab = {
      strUrl: "MIMASTER::MST44_064INS.xml",
      lngProgramID: 744064,
      strTitle: "주방출력관리",
    };
  } else if (
    store.state.minorCategory.filter((item) =>
      item.strUrl.includes("MIMASTER::MST44_062INS.xml")
    ).length > 0
  ) {
    store.state.moveOtherTab = {
      strUrl: "MIMASTER::MST44_062INS.xml",
      lngProgramID: 744062,
      strTitle: "출력관리",
    };
  }
  // store.state.moveOtherTab = {
  //   strUrl: "MIMASTER::MST01_033INS.xml",
  //   lngProgramID: 73762,
  //   strTitle: "메뉴 코드 등록.",
  // };
};

/* ─────────────────────────────────────────────────────────────
 * 주방출력 설정 팝업 (2026-12-17)
 * 예전 [주방출력설정] 버튼은 주방출력관리 화면으로 옮겨 주기만 해서, 현재 값을 볼 수 없고 다시 이 탭으로 돌아와야 했다.
 * 이제 버튼 옆에 현재 주방출력그룹을 보여 주고, 버튼은 이 자리에서 바꾸는 팝업을 연다.
 * 저장 범위는 주방출력관리(MST44_064INS) 메뉴설정 탭과 같다.
 *  - 매장 계정 + 공통메뉴 + 매장별 허용 그룹(STORE_KPG_ENABLED_GROUPS): 로그인 매장에만 저장 (slsStoreKPG)
 *  - 매장 계정 + 공통메뉴 + 그 밖의 그룹: 바꿀 수 없음 (브랜드 전체가 바뀌므로, 공통메뉴 조회 전용 규칙과 같음)
 *  - 본사 계정, 또는 공통메뉴가 아닌 그룹: 메뉴 자체 값(slsMenu.lngKPG)에 저장
 * ───────────────────────────────────────────────────────────── */
const kpgGroups = ref([]); // 주방출력그룹 목록 [{ lngGroupCd, lngGroupNm }]
const kpgStoreMap = ref({}); // 이 매장이 따로 정한 값 { 메뉴코드: lngKPG } (없는 메뉴는 본사 값을 따름)
const kpgOpen = ref(false);
const kpgPick = ref("");
const kpgMenu = ref({ code: "", name: "", current: "", common: "", isOwn: false });
const kpgPop = useFloatPopup({ width: 560, height: 720, minWidth: 420, minHeight: 360 });

const kpgStoreScope = computed(
  () =>
    isStoreAccountUser.value &&
    isStoreImageFeatureEnabled.value &&
    STORE_KPG_ENABLED_GROUPS.includes(String(groupCd.value))
);
const kpgReadOnly = computed(() => isCommonMenuReadOnly.value && !kpgStoreScope.value);
const kpgStoreCd = computed(() => String(store.state.userData.lngPosition || ""));
const kpgStoreName = computed(() => {
  const hit = (store.state.storeCd || []).find((s) => String(s?.lngStoreCode) === kpgStoreCd.value);
  return hit?.strName || "이 매장";
});

const kpgGroupName = (value) => {
  if (value === undefined || value === null || value === "") return "설정 안 됨";
  const hit = kpgGroups.value.find((g) => String(g.lngGroupCd) === String(value));
  // -99 는 시스템 코드: 옵션메뉴일 때 메인메뉴와 같은 프린터로 출력 (그룹마다 '미출력' 등 다른 이름으로 저장돼 있어 뜻을 고정해 보여 준다)
  if (String(value) === "-99") return "[-99] (옵션메뉴 시) 메인메뉴 출력과 동일출력";
  // 이름이 같은 그룹(예: 미출력 7·99)이 있어 코드를 앞에 붙인다
  return hit ? `[${hit.lngGroupCd}] ${hit.lngGroupNm}` : `[${value}] (목록에 없는 코드)`;
};
// 마지막으로 조회한(저장된) 메뉴 자체 값
const kpgCommonValue = (code) =>
  (confirmData.value || []).find((r) => String(r.lngCode) === String(code))?.lngKPG;
// 이 매장이 따로 정한 값이 있는지
const kpgHasOwn = (code) => Object.prototype.hasOwnProperty.call(kpgStoreMap.value, String(code));
const kpgCurrentValue = (code) => {
  if (kpgStoreScope.value && kpgHasOwn(code)) {
    return kpgStoreMap.value[String(code)];
  }
  return kpgCommonValue(code);
};
// 버튼 옆 표시 문구
const kpgNowText = computed(() => {
  const code = gridvalue3.value;
  if (!code || kpgCommonValue(code) === undefined) return "";
  const name = kpgGroupName(kpgCurrentValue(code));
  if (!kpgStoreScope.value) return name;
  return `${name} (${kpgHasOwn(code) ? "매장 설정" : "공통설정"})`;
});

// 조회 때 같이 불러온다. 실패해도 메뉴 조회는 그대로 두고 표시만 비운다
const loadKpgInfo = async () => {
  try {
    const res = await kpgGetGroups(groupCd.value);
    kpgGroups.value = res?.data?.List || [];
  } catch (_) {
    kpgGroups.value = [];
  }
  kpgStoreMap.value = {};
  if (!kpgStoreScope.value || !kpgStoreCd.value) return;
  try {
    const res = await kpgGetStoreList(groupCd.value, kpgStoreCd.value);
    const map = {};
    // 매장 값이 없으면 lngKPG 가 빈 값으로 온다 → 본사 값을 따르는 메뉴이므로 담지 않는다
    (res?.data?.MENULIST || []).forEach((r) => {
      if (r.lngKPG !== undefined && r.lngKPG !== null && String(r.lngKPG) !== "") {
        map[String(r.lngCode)] = r.lngKPG;
      }
    });
    kpgStoreMap.value = map;
  } catch (_) {
    kpgStoreMap.value = {};
  }
};

const openKpgPopup = async () => {
  const code = gridvalue3.value;
  if (afterClick.value || !code) {
    Swal.fire({ title: "안내", text: "왼쪽 메뉴 목록에서 메뉴를 먼저 눌러 주세요.", icon: "info", confirmButtonText: "확인" });
    return;
  }
  const saved = (confirmData.value || []).find((r) => String(r.lngCode) === String(code));
  if (!saved) {
    Swal.fire({ title: "안내", text: "새로 추가한 메뉴는 먼저 [저장]한 뒤 주방출력을 정해 주세요.", icon: "info", confirmButtonText: "확인" });
    return;
  }
  if (kpgGroups.value.length === 0) {
    store.state.loading = true;
    try {
      await loadKpgInfo();
    } finally {
      store.state.loading = false;
    }
  }
  const current = kpgCurrentValue(code);
  kpgMenu.value = {
    code,
    name: saved.strName || "",
    current: current ?? "",
    common: saved.lngKPG ?? "",
    isOwn: kpgStoreScope.value && kpgHasOwn(code),
  };
  kpgPick.value = String(current ?? "");
  kpgOpen.value = true;
  await nextTick();
  kpgPop.place();
};

const closeKpgPopup = () => {
  kpgOpen.value = false;
};

const onKpgHeadDown = (event) => {
  if (event.button !== 0) return;
  if (event.target.closest("button")) return;
  kpgPop.startDrag(event);
};

const saveKpgPopup = async () => {
  if (kpgReadOnly.value) return;
  const code = kpgMenu.value.code;
  const pick = String(kpgPick.value);
  if (!code || pick === "" || pick === String(kpgMenu.value.current)) return;

  const ok = await Swal.fire({
    title: "저장할까요?",
    html: `[${code}] ${kpgMenu.value.name}<br>${kpgGroupName(kpgMenu.value.current)} → ${kpgGroupName(pick)}`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "저장",
    cancelButtonText: "취소",
    confirmButtonColor: "#3085d6",
  });
  if (!ok.isConfirmed) return;

  store.state.loading = true;
  try {
    let res;
    if (kpgStoreScope.value) {
      res = await kpgSaveStore(groupCd.value, kpgStoreCd.value, String(code), pick);
    } else {
      res = await kpgSaveCommon(groupCd.value, nowStoreCd.value, String(code), pick);
    }
    if (res?.data?.RESULT_CD && res.data.RESULT_CD !== "00") {
      throw new Error(res.data.RESULT_NM || "저장 실패");
    }

    if (kpgStoreScope.value) {
      kpgStoreMap.value = { ...kpgStoreMap.value, [String(code)]: pick };
    } else {
      // 메뉴 자체 값이 바뀌었으므로, 이 화면이 갖고 있는 값도 맞춘다.
      // 그래야 나중에 이 화면 [저장]이 예전 값으로 되돌리지 않는다 (저장된 값과 같으므로 수정으로도 잡히지 않음)
      const row = (confirmData.value || []).find((r) => String(r.lngCode) === String(code));
      if (row) row.lngKPG = pick;
      if (String(gridvalue3.value) === String(code)) {
        gridvalue18.value = pick;
        changeColid.value = "lngKPG";
        changeValue2.value = pick;
        changeNow.value = !changeNow.value;
      }
    }
    kpgMenu.value = { ...kpgMenu.value, current: pick, isOwn: kpgStoreScope.value };
    if (!kpgStoreScope.value) kpgMenu.value.common = pick;

    await Swal.fire({ title: "저장했습니다", text: `주방출력그룹: ${kpgGroupName(pick)}`, icon: "success", confirmButtonText: "확인" });
  } catch (error) {
    Swal.fire({ title: "저장하지 못했습니다", text: String(error?.message || error), icon: "error", confirmButtonText: "확인" });
  } finally {
    store.state.loading = false;
  }
};

const exporttoExcel = ref(false);
const documentTitle = ref("");
const defaultExportShowColumns = ["strBarCode", "strBigo"];
const exportExcelShowColumnsMain = ref([...defaultExportShowColumns]);
const exportExcelColumnHeadersMain = ref({});
const exportRestoreBackupMap = ref(null);
const exportRestoreTimer = ref(null);
const restoreExcelExportRows = () => {
  const backup = exportRestoreBackupMap.value;
  if (!backup) return;
  for (const [row, prevValues] of backup.entries()) {
    if (!row || !prevValues) continue;
    for (const [fieldName, oldValue] of Object.entries(prevValues)) {
      if (oldValue === undefined) delete row[fieldName];
      else row[fieldName] = oldValue;
    }
  }
  rowData.value = [...rowData.value];
  exportRestoreBackupMap.value = null;
  exportExcelShowColumnsMain.value = [...defaultExportShowColumns];
  exportExcelColumnHeadersMain.value = {};
  if (exportRestoreTimer.value) {
    clearTimeout(exportRestoreTimer.value);
    exportRestoreTimer.value = null;
  }
};
const onMainGridExportDone = () => {
  restoreExcelExportRows();
  store.state.loading = false;
};
const pulseGridExcelExport = async () => {
  exporttoExcel.value = false;
  await nextTick();
  exporttoExcel.value = true;
};
const resolveDeliveryMenuNameFromMapRow = (row) =>
  String(
    row?.strInfo1 ??
      row?.STRINFO1 ??
      row?.STR_INFO1 ??
      row?.strDeliveryMenuName ??
      row?.STR_DELIVERY_MENU_NAME ??
      ""
  ).trim();
const excelButton = async () => {
  try {
    // console.log("[MST01_003INS][EXCEL] click", {
    //   selectedMenu: selectedMenu.value,
    //   rowCount: Array.isArray(rowData.value) ? rowData.value.length : 0,
    //   exporttoExcelBefore: exporttoExcel.value,
    // });
    if (exportRestoreTimer.value) {
      clearTimeout(exportRestoreTimer.value);
      exportRestoreTimer.value = null;
    }

    documentTitle.value = "메뉴코드";
    exportExcelShowColumnsMain.value = [...defaultExportShowColumns];
    exportExcelColumnHeadersMain.value = {};

    // [임시 비활성화] 배달메뉴설정 탭(selectedMenu === 4) 엑셀 확장 로직
    // 검수/배포 안정화를 위해 아래 로직 전체를 막고, 초기 공통 엑셀 추출만 수행합니다.
    // if (selectedMenu.value === 4) {
    //   const exportStoreCd = normalizeDeliveryParam(deliveryStoreCd.value || nowStoreCd.value);
    //   ... 배달사별 동적 컬럼 생성/매핑/원복 로직 ...
    // }
    await pulseGridExcelExport();

    // console.log("[MST01_003INS][EXCEL] trigger sent", {
    //   exporttoExcelAfter: exporttoExcel.value,
    //   documentTitle: documentTitle.value,
    // });
  } catch (e) {
    // console.error("[MST01_003INS][EXCEL] failed", e);
    Swal.fire({
      title: "실패",
      text: "엑셀 추출 처리 중 오류가 발생했습니다.",
      icon: "error",
      confirmButtonText: "확인",
    });
  }
};
</script>

<style scoped>
/* 메뉴키·품절 대화의 버튼 구분 (2026-12-09): 선택지와 같은 색이라 다음에 누를 버튼을 알아보기 어려웠다
   진행 = 연두(채움), 돌아가기 = 옅은 회색 점선. 밝은·어두운 화면에서 같은 색으로 보이게 색을 직접 정한다 */
.mst003-chat-bubble .pnc-sub-btn.mst003-key-go {
  color: #ffffff;
  border-color: #4d7c0f;
  background-color: #65a30d;
  font-weight: 700;
}
.mst003-chat-bubble .pnc-sub-btn.mst003-key-go:hover:not(:disabled) {
  background-color: #4d7c0f;
}
.mst003-chat-bubble .pnc-sub-btn.mst003-key-go:disabled {
  opacity: 0.5;
}
.mst003-chat-bubble .pnc-sub-btn.mst003-key-back {
  color: #475569;
  border: 1px dashed #94a3b8;
  background-color: #f8fafc;
  box-shadow: none;
}
.mst003-chat-bubble .pnc-sub-btn.mst003-key-back:hover:not(:disabled) {
  background-color: #e2e8f0;
}
.mst003-chat-bubble .pnc-sub-btn.mst003-key-back:disabled {
  opacity: 0.5;
}

.mst003-page {
  --mst003-label-col: 7rem;
  --mst003-item-gap: 0.75rem;
  --mst003-control-border: #cbd5e1;
  --mst003-control-focus-border: #3b82f6;
  --mst003-control-h: 1.75rem;
  --mst003-control-radius: 0.375rem;
  --mst003-cell-py: 0.125rem;
}

.mst003-search-grid {
  width: 100%;
  min-width: 0;
  --mst003-control-h: 2rem;
}

.mst003-search-grid .mst003-cell {
  max-width: 52rem;
}

.mst003-filter-stack {
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--mst003-item-gap);
}

/* 메뉴분류 select — 메뉴명/코드 input과 동일 높이·체감 */
.mst003-filter-stack input.mst003-control {
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  box-sizing: border-box;
  padding: 0 0.5rem !important;
  font-size: 0.875rem !important;
  line-height: calc(var(--mst003-control-h) - 2px) !important;
}

.mst003-filter-stack select.mst003-control {
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  box-sizing: border-box;
  padding: 0 1.75rem 0 0.5rem !important;
  font-size: 0.875rem !important;
  line-height: calc(var(--mst003-control-h) - 2px) !important;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-color: #fff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' d='M3 4.5 6 7.5 9 4.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 0.75rem;
}

.mst003-filter-stack .mst003-dual-control {
  align-items: stretch;
  min-height: var(--mst003-control-h);
}

.mst003-filter-stack .mst003-dual-control select.mst003-control {
  align-self: stretch;
}

.mst003-cell {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--mst003-item-gap);
}

.mst003-sg-label {
  flex: 0 0 var(--mst003-label-col);
  width: var(--mst003-label-col);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(17 24 39);
}

.mst003-cell-field {
  min-width: 0;
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  width: 100%;
}

.mst003-cell-field:not(.mst003-dual-control):not(.mst003-vselect-slot) > * {
  min-width: 0;
  width: 100%;
}

.mst003-control {
  box-sizing: border-box;
  height: var(--mst003-control-h);
  min-height: var(--mst003-control-h);
  max-height: var(--mst003-control-h);
  width: 100%;
  min-width: 0;
  border-radius: var(--mst003-control-radius);
  border: 1px solid var(--mst003-control-border);
  background: #fff;
  padding: 0 0.5rem;
  font-size: 0.875rem;
  line-height: 1;
}

.mst003-page select.mst003-control,
.mst003-page input.mst003-control {
  border: 1px solid var(--mst003-control-border) !important;
  border-radius: var(--mst003-control-radius) !important;
}

.mst003-control:focus,
.mst003-control:focus-visible {
  border-color: var(--mst003-control-focus-border) !important;
  outline: none;
  box-shadow: 0 0 0 2px rgb(59 130 246 / 0.25);
}

.mst003-control:disabled {
  background: #f3f4f6;
}

.mst003-pick-slot :deep(> .flex) {
  width: 100%;
  min-width: 0;
  margin-left: 0 !important;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-start;
  gap: 0.5rem !important;
}

.mst003-pick-slot :deep(> .flex > div.shrink-0.font-semibold) {
  display: none !important;
}

/* 상단 매장명: 그룹·속성·매장 = 3:4:5 */
.mst003-pick-slot :deep(> .flex > div:has(#storeGroup)) {
  flex: 3 1 0 !important;
  min-width: 0;
  width: auto !important;
}

.mst003-pick-slot :deep(#storeGroup) {
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
}

.mst003-pick-slot :deep(> .flex > div:has(> select:not(#storeGroup))) {
  flex: 4 1 0 !important;
  min-width: 0;
  width: auto !important;
}

.mst003-pick-slot :deep(> .flex > div:has(> select:not(#storeGroup)) > select) {
  width: 100% !important;
  min-width: 0 !important;
  max-width: 100% !important;
}

.mst003-pick-slot :deep(> .flex > div:has(.pickstore-vs-shell)) {
  flex: 5 1 0 !important;
  min-width: 0;
  max-width: none !important;
  width: auto !important;
}

.mst003-pick-slot :deep(select) {
  box-sizing: border-box;
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  border: 1px solid var(--mst003-control-border) !important;
  border-radius: var(--mst003-control-radius) !important;
  font-size: 0.875rem;
  line-height: 1;
}

.mst003-pick-slot :deep(select:focus) {
  border-color: var(--mst003-control-focus-border) !important;
}

.mst003-pick-slot :deep(.pickstore-vs-shell:focus-within) {
  border-color: var(--mst003-control-focus-border) !important;
}

.mst003-pick-slot :deep(.custom-select),
.mst003-pick-slot :deep(.pickstore-vs-shell) {
  width: 100% !important;
  max-width: 100% !important;
  margin-left: 0 !important;
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  border-radius: var(--mst003-control-radius) !important;
  overflow: hidden;
  border: 1px solid var(--mst003-control-border) !important;
  box-sizing: border-box;
}

.mst003-pick-slot :deep(.custom-select .vs__dropdown-toggle),
.mst003-pick-slot :deep(.pickstore-vs-shell .vs__dropdown-toggle) {
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  padding: 0 0.375rem !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.mst003-pick-slot :deep(.pickstore-vs-shell .vs__dropdown-toggle:focus-within) {
  box-shadow: none !important;
}

.mst003-pick-slot :deep(.vs__selected-options) {
  min-height: 0 !important;
  padding: 0 !important;
}

.mst003-pick-slot :deep(.vs__selected) {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1 !important;
}

.mst003-pick-slot :deep(.vs__search) {
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1 !important;
}

.mst003-vselect-slot :deep(.custom-select2) {
  width: 100% !important;
  min-width: 0 !important;
  border-radius: var(--mst003-control-radius) !important;
  overflow: hidden;
}

.mst003-vselect-slot :deep(.vs__dropdown-toggle) {
  height: var(--mst003-control-h) !important;
  min-height: var(--mst003-control-h) !important;
  max-height: var(--mst003-control-h) !important;
  padding: 0 0.375rem !important;
  border: 1px solid var(--mst003-control-border) !important;
  border-radius: var(--mst003-control-radius) !important;
}

.mst003-vselect-slot :deep(.vs__dropdown-toggle:focus-within) {
  border-color: var(--mst003-control-focus-border) !important;
}

.mst003-vselect-slot :deep(.vs__selected-options),
.mst003-vselect-slot :deep(.vs__selected),
.mst003-vselect-slot :deep(.vs__search) {
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  line-height: 1 !important;
}

.mst003-section-title {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.25rem;
  color: #111827;
}

/* 서브타이틀 레이블 기호: 왼쪽 파란 세로 바 (PUR03_006INS .pur306-grid-title 과 동일) */
.mst003-title-bar {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mst003-title-bar::before {
  content: "";
  flex: 0 0 0.25rem;
  width: 0.25rem;
  height: 1.05em;
  border-radius: 999px;
  background: #2563eb;
}

.mst003-detail-panel {
  /* 상세 탭 전용 — 기본 대비 약 7% 축소 */
  --mst003-detail-control-h: 1.625rem;
  --mst003-detail-font: 0.8125rem;
  --mst003-detail-row-h: 2.5rem;
  --mst003-detail-cell-py: 0.4375rem;
  --mst003-detail-scrollbar-thumb: #1e40af;
  --mst003-detail-scrollbar-thumb-hover: #1e3a8a;
  --mst003-detail-scrollbar-track: #e8eef7;
  scrollbar-width: auto;
  scrollbar-color: var(--mst003-detail-scrollbar-thumb) var(--mst003-detail-scrollbar-track);
}

.mst003-detail-panel::-webkit-scrollbar {
  width: 0.75rem;
}

.mst003-detail-panel::-webkit-scrollbar-track {
  background: var(--mst003-detail-scrollbar-track);
  border-radius: 0.375rem;
}

.mst003-detail-panel::-webkit-scrollbar-thumb {
  background: var(--mst003-detail-scrollbar-thumb);
  border-radius: 0.375rem;
  border: 2px solid var(--mst003-detail-scrollbar-track);
}

.mst003-detail-panel::-webkit-scrollbar-thumb:hover {
  background: var(--mst003-detail-scrollbar-thumb-hover);
}

.mst003-form-grid {
  display: grid;
  grid-template-columns: var(--mst003-label-col) minmax(0, 1fr) var(--mst003-label-col) minmax(
      0,
      1fr
    );
  grid-auto-rows: var(--mst003-detail-row-h, 2.5rem);
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #fff;
}

.mst003-detail-panel .mst003-form-grid > * {
  box-sizing: border-box;
  min-height: var(--mst003-detail-row-h);
  align-self: stretch;
}

.mst003-form-label {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: var(--mst003-detail-row-h, 2rem);
  padding: var(--mst003-detail-cell-py, 0.1875rem) 0.375rem;
  border: 1px solid #e5e7eb;
  background: #edf2f7;
  color: #5c5c5c;
  font-size: var(--mst003-detail-font, 0.8125rem);
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  overflow: visible;
  word-break: keep-all;
}

.mst003-form-label--required {
  color: #2563eb;
  font-weight: 700;
}

.mst003-form-label--with-info {
  gap: 0.375rem;
}

.mst003-info-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 0.75rem;
  height: 0.75rem;
  border: none;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}

.mst003-info-btn__icon {
  display: block;
  width: 100%;
  height: 100%;
}

.mst003-info-btn:hover {
  opacity: 0.8;
}

.mst003-info-tooltip-host {
  position: relative;
  display: inline-flex;
  vertical-align: middle;
}

.mst003-info-tooltip {
  position: absolute;
  left: 50%;
  top: calc(100% + 0.375rem);
  z-index: 30;
  width: max-content;
  max-width: 12rem;
  transform: translateX(-50%);
  border-radius: 0.375rem;
  background-color: #1e293b;
  padding: 0.375rem 0.5rem;
  font-size: 0.6875rem;
  font-weight: 500;
  line-height: 1.35;
  color: #fff;
  text-align: center;
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.18);
  pointer-events: none;
  white-space: nowrap;
}

.mst003-info-tooltip::before {
  content: "";
  position: absolute;
  left: 50%;
  bottom: 100%;
  transform: translateX(-50%);
  border: 5px solid transparent;
  border-bottom-color: #1e293b;
}

.mst003-form-value {
  display: flex;
  align-items: center;
  min-height: var(--mst003-detail-row-h, 2rem);
  min-width: 0;
  padding: var(--mst003-detail-cell-py, 0.1875rem) 0.375rem;
  border: 1px solid #e5e7eb;
  background: #fff;
  overflow: visible;
}

.mst003-form-value--inline {
  flex-wrap: nowrap;
  align-items: center;
  gap: 0.5rem 0.875rem;
}

.mst003-detail-panel .mst003-form-value--inline label {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: var(--mst003-detail-font);
  line-height: 1.25;
  white-space: nowrap;
  color: #374151;
  flex-shrink: 0;
}

.mst003-detail-panel .mst003-form-value--inline input[type="radio"],
.mst003-detail-panel .mst003-form-value--inline input[type="checkbox"] {
  width: 0.875rem;
  height: 0.875rem;
  min-height: 0;
  max-height: none;
  margin: 0;
  flex-shrink: 0;
}

.mst003-detail-panel .mst003-form-value--inline label:has(input[type="checkbox"]) {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: var(--mst003-detail-font);
  line-height: 1.25;
  white-space: nowrap;
  color: #374151;
  flex-shrink: 0;
}

.mst003-grid-void {
  min-height: var(--mst003-detail-row-h, 2.5rem) !important;
  padding: 0 !important;
  margin: 0;
  border: none !important;
  background: transparent;
  visibility: hidden;
  pointer-events: none;
  overflow: hidden;
}

.mst003-field-span3 {
  grid-column: 2 / -1;
  min-width: 0;
}

.mst003-detail-panel--delivery {
  /* 왼쪽 '메뉴분류' 필터 라인과 상단 정렬 (탭 36px 기준) */
  padding-top: 1rem;
}

.mst003-form-grid--delivery-compact {
  --mst003-detail-row-h: 1.875rem;
  --mst003-detail-control-h: 1.375rem;
  --mst003-detail-cell-py: 0.1875rem;
  margin-top: 0;
}

.mst003-form-grid--delivery-compact .mst003-baemin-pair-cell {
  padding-top: 0.125rem;
  padding-bottom: 0.125rem;
}

.mst003-form-grid--delivery-compact .mst003-baemin-pair-cell .mst003-control {
  height: var(--mst003-detail-control-h);
  min-height: var(--mst003-detail-control-h);
  max-height: var(--mst003-detail-control-h);
}

.mst003-baemin-merged-label {
  grid-column: 1;
  grid-row: span 5;
  height: auto;
  min-height: 100%;
  align-self: stretch;
}

.mst003-baemin-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0;
  padding: 0 !important;
  min-width: 0;
}

.mst003-baemin-pair-cell {
  display: flex;
  align-items: center;
  min-width: 0;
  padding: var(--mst003-detail-cell-py, 0.1875rem) 0.375rem;
  border-right: 1px solid #e5e7eb;
}

.mst003-baemin-pair-cell:last-child {
  border-right: none;
}

.mst003-baemin-pair-cell .mst003-control {
  width: 100%;
  max-width: 100%;
}

.mst003-inline-field {
  display: flex;
  min-width: 0;
  flex-direction: row;
  align-items: center;
  gap: 0.375rem;
}

.mst003-inline-field__label {
  flex: 0 0 auto;
  font-size: var(--mst003-detail-font, 0.8125rem);
  font-weight: 600;
  color: #374151;
  white-space: nowrap;
}

.mst003-detail-panel .mst003-form-grid .mst003-control--menu-code {
  width: 7.8rem;
  max-width: 7.8rem;
  flex: 0 0 7.8rem;
  min-width: 0;
}

.mst003-detail-panel .mst003-form-grid .mst003-auto-check {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: var(--mst003-detail-font);
  line-height: 1.25;
  white-space: nowrap;
  color: #374151;
}

.mst003-detail-panel .mst003-form-grid .mst003-auto-check input[type="checkbox"] {
  width: 0.875rem;
  height: 0.875rem;
  min-height: 0;
  max-height: none;
  margin: 0;
  flex-shrink: 0;
}

.mst003-detail-panel .mst003-form-grid select.mst003-control,
.mst003-detail-panel .mst003-form-grid .mst003-control,
.mst003-detail-panel .mst003-form-grid input[type="date"].mst003-control,
.mst003-detail-panel .mst003-form-grid input[type="time"].mst003-control {
  border: 1px solid var(--mst003-control-border) !important;
  border-radius: var(--mst003-control-radius) !important;
}

.mst003-detail-panel .mst003-form-grid .mst003-control:focus,
.mst003-detail-panel .mst003-form-grid .mst003-control:focus-visible,
.mst003-detail-panel .mst003-form-grid select.mst003-control:focus {
  border-color: var(--mst003-control-focus-border) !important;
}

.mst003-detail-panel .mst003-form-grid .mst003-control,
.mst003-detail-panel .mst003-form-grid .mst003-form-value select:not(.mst003-control),
.mst003-detail-panel
  .mst003-form-grid
  .mst003-form-value
  input:not([type="radio"]):not([type="checkbox"]):not(.mst003-control),
.mst003-detail-panel .mst003-form-grid .mst003-field-span3 .mst003-control,
.mst003-detail-panel .mst003-form-grid .mst003-field-span3 select:not(.mst003-control) {
  height: var(--mst003-detail-control-h);
  min-height: var(--mst003-detail-control-h);
  max-height: var(--mst003-detail-control-h);
  font-size: var(--mst003-detail-font);
  line-height: 1.2;
}

.mst003-detail-panel .mst003-form-grid input[type="date"],
.mst003-detail-panel .mst003-form-grid input[type="time"] {
  height: var(--mst003-detail-control-h);
  min-height: var(--mst003-detail-control-h);
  max-height: var(--mst003-detail-control-h);
  font-size: var(--mst003-detail-font);
  line-height: 1.2;
}

/* 보조버튼 스타일 — 상단 button search/save/excel(메인)과 구분되는 화면 내 보조 액션 */
.mst003-sub-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 2rem;
  padding: 0 0.875rem;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  color: #374151;
  border: 1px solid #6b7280;
  border-radius: 0.375rem;
  background: #fff;
}

.mst003-sub-btn:hover:not(:disabled) {
  background: #eff6ff;
  border-color: #60a5fa;
  color: #1d4ed8;
}

.mst003-sub-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.mst003-detail-panel .mst003-form-grid .mst003-sub-btn {
  font-size: var(--mst003-detail-font);
}

/* AI로 추가 버튼 — 보라색으로 강조 (크기는 옆 추가·삭제 버튼과 같음) */
.mst003-sub-btn.mst003-ai-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border-color: #7c3aed;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
  font-weight: 600;
}

.mst003-sub-btn.mst003-ai-add-btn:hover:not(:disabled) {
  border-color: #6d28d9;
  background: linear-gradient(135deg, #7c3aed, #4f46e5);
  color: #fff;
}

/* AI 메뉴 관리 버튼 강조 애니메이션: 보라색 빛 번짐 + 반짝임이 지나감 (조회 후 누를 수 있을 때만) */
.mst003-sub-btn.mst003-ai-add-btn {
  position: relative;
  overflow: hidden;
}

.mst003-sub-btn.mst003-ai-add-btn:not(:disabled) {
  animation: mst003-ai-glow 2.4s ease-in-out infinite;
}

.mst003-sub-btn.mst003-ai-add-btn:not(:disabled)::after {
  content: "";
  position: absolute;
  top: 0;
  left: -60%;
  width: 40%;
  height: 100%;
  background: linear-gradient(
    100deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.55) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: skewX(-20deg);
  animation: mst003-ai-shine 2.4s linear infinite;
  pointer-events: none;
}

.mst003-sub-btn.mst003-ai-add-btn:not(:disabled) .mst003-ai-add-icon {
  animation: mst003-ai-bob 2.4s ease-in-out infinite;
}

@keyframes mst003-ai-glow {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.45);
  }
  50% {
    box-shadow: 0 0 0 0.3rem rgba(139, 92, 246, 0);
  }
}

/* 쉬는 시간 없이 계속 지나가도록 한 바퀴 전체를 이동에 쓴다 */
@keyframes mst003-ai-shine {
  0% {
    left: -60%;
  }
  100% {
    left: 130%;
  }
}

@keyframes mst003-ai-bob {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  25% {
    transform: translateY(-1px) rotate(-8deg);
  }
  75% {
    transform: translateY(-1px) rotate(8deg);
  }
}

/* 움직임 줄이기 설정을 켠 사용자에게는 애니메이션을 끈다 */
@media (prefers-reduced-motion: reduce) {
  .mst003-sub-btn.mst003-ai-add-btn:not(:disabled),
  .mst003-sub-btn.mst003-ai-add-btn:not(:disabled) .mst003-ai-add-icon,
  .mst003-sub-btn.mst003-ai-add-btn:not(:disabled)::after {
    animation: none;
  }
}

.mst003-ai-add-icon {
  width: 1.1rem;
  height: 1.1rem;
  flex-shrink: 0;
}

/* AI 대화 팝업 테스트 모드 안내 */
.mst003-ai-test {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #b45309;
}

/* AI 대화 팝업 (Teleport to body) */
.mst003-chat-mask {
  position: fixed;
  inset: 0;
  z-index: 10050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.45);
}

.mst003-chat-popup {
  /* 위치는 스크립트(left/top), 크기는 오른쪽 아래 모서리로 조정 */
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: min(60rem, calc(100vw - 2rem));
  height: min(50rem, calc(100vh - 2rem));
  min-width: 26rem;
  min-height: 24rem;
  max-width: 100vw;
  max-height: 100vh;
  resize: both;
  overflow: hidden;
  padding: 1rem 1.25rem;
  border-radius: 0.5rem;
  background: #fff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
}

.mst003-chat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  cursor: move;
  user-select: none;
  touch-action: none;
}

.mst003-chat-head button {
  cursor: pointer;
}

.mst003-chat-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #1e293b;
}

/* 팝업 제목 옆 처리 중인 매장명 (메뉴 개별 설정 브랜드) */
.mst003-chat-store {
  margin-left: 0.25rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #6d28d9;
}

.mst003-chat-log {
  flex: 1 1 0;
  min-height: 12rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #f8fafc;
}

/* 말풍선: AI는 왼쪽(로봇 얼굴 + 꼬리), 사용자는 오른쪽(꼬리) */
.mst003-chat-row {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  max-width: 85%;
}

.mst003-chat-row--ai {
  align-self: flex-start;
}

.mst003-chat-row--user {
  align-self: flex-end;
}

.mst003-chat-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.9rem;
  height: 1.9rem;
  flex-shrink: 0;
  border-radius: 9999px;
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
}

.mst003-chat-avatar svg {
  width: 1.25rem;
  height: 1.25rem;
}

/* 로봇 움직임: 평소에는 천천히 끄덕이며 눈을 깜빡이고, 답변 작성 중에는 빠르게 통통 튄다 */
.mst003-chat-avatar {
  animation: mst003-robot-bob 2.4s ease-in-out infinite;
}

.mst003-chat-avatar--typing {
  animation: mst003-robot-hop 0.6s ease-in-out infinite;
}

.mst003-robot-eyes {
  transform-box: fill-box;
  transform-origin: center;
  animation: mst003-robot-blink 3.2s ease-in-out infinite;
}

@keyframes mst003-robot-bob {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-2px) rotate(-6deg);
  }
}

@keyframes mst003-robot-hop {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

@keyframes mst003-robot-blink {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }
  96% {
    transform: scaleY(0.1);
  }
}

.mst003-chat-bubble {
  position: relative;
  min-width: 0;
  padding: 0.55rem 0.8rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-all;
}

.mst003-chat-row--ai .mst003-chat-bubble {
  background: #fff;
  border: 1px solid #ddd6fe;
  border-bottom-left-radius: 0.25rem;
  color: #1e293b;
}

.mst003-chat-row--user .mst003-chat-bubble {
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  border-bottom-right-radius: 0.25rem;
  color: #fff;
}

/* 조정한 이미지 미리보기 (등록 이미지 1792×1344 를 가로 220px 로 줄여 표시) */
.mst003-chat-img {
  display: block;
  width: 220px;
  height: 165px;
  margin-top: 0.4rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #fff;
}

.mst003-chat-img-wrap {
  position: relative;
  width: 220px;
}

.mst003-chat-img {
  cursor: zoom-in;
}

.mst003-chat-img-zoom {
  position: absolute;
  right: 0.3rem;
  bottom: 0.3rem;
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.15rem 0.45rem;
  border-radius: 9999px;
  background: rgba(15, 23, 42, 0.65);
  color: #fff;
  font-size: 0.75rem;
}

.mst003-chat-img-zoom svg {
  width: 0.9rem;
  height: 0.9rem;
}

/* 주방출력설정 버튼 옆 현재 값 */
.mst003-kpg-now {
  flex: 0 1 auto;
  min-width: 0;
  margin-right: 0.5rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.25;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}

/* 주방출력 설정 팝업 */
.mst003-kpg-mask {
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgba(15, 23, 42, 0.35);
}
.mst003-kpg-pop {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
}
.mst003-kpg-head {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.9rem;
  background: #1e3a8a;
  color: #fff;
  font-weight: 700;
  cursor: move;
  user-select: none;
}
.mst003-kpg-x {
  font-size: 1.3rem;
  line-height: 1;
  color: #fff;
}
.mst003-kpg-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.9rem 1rem;
  font-size: 0.875rem;
  color: #1e293b;
}
.mst003-kpg-step {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0.4rem 0 0.35rem;
  font-weight: 700;
}
.mst003-kpg-num {
  display: inline-flex;
  width: 1.4rem;
  height: 1.4rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: #2563eb;
  color: #fff;
  font-size: 0.8rem;
}
.mst003-kpg-box {
  margin-bottom: 0.6rem;
  padding: 0.55rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #f8fafc;
  line-height: 1.6;
}
.mst003-kpg-strong {
  color: #c2410c;
}
.mst003-kpg-sub {
  margin-top: 0.2rem;
  font-size: 0.8rem;
  color: #475569;
}
.mst003-kpg-warn {
  margin-bottom: 0.4rem;
  padding: 0.45rem 0.7rem;
  border-radius: 0.375rem;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 0.8rem;
}
.mst003-kpg-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.4rem;
  margin-bottom: 0.6rem;
}
.mst003-kpg-item {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.45rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  cursor: pointer;
}
.mst003-kpg-item.is-picked {
  border-color: #f97316;
  background: #fff7ed;
}
.mst003-kpg-item-name {
  min-width: 0;
  flex: 1;
  word-break: keep-all;
  line-height: 1.3;
}
.mst003-kpg-tag {
  flex-shrink: 0;
  padding: 0 0.4rem;
  border-radius: 9999px;
  background: #e2e8f0;
  color: #334155;
  font-size: 0.72rem;
  font-weight: 700;
}
.mst003-kpg-foot {
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.6rem 1rem;
  border-top: 1px solid #e2e8f0;
}
.mst003-kpg-save {
  border-color: #65a30d;
  background: #84cc16;
  color: #fff;
}
.mst003-kpg-save:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.mst003-kpg-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
  background: linear-gradient(135deg, transparent 50%, #94a3b8 50%, #94a3b8 62%, transparent 62%, transparent 74%, #94a3b8 74%);
}

/* 확대 보기 (AI 대화 팝업 위) */
.mst003-zoom-mask {
  position: fixed;
  inset: 0;
  z-index: 10060;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 23, 42, 0.7);
  cursor: zoom-out;
}

.mst003-zoom-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.mst003-zoom-img {
  width: min(660px, 90vw);
  height: auto;
  aspect-ratio: 1792 / 1344;
  border-radius: 0.375rem;
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}

.mst003-zoom-caption {
  font-size: 0.8125rem;
  color: #e2e8f0;
}

.mst003-chat-confirm-btns {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.4rem;
}

/* 메뉴키: 매장 체크박스·매장별 화면 라디오 */
.mst003-chat-check-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0.15rem 0.75rem;
  max-height: 12rem;
  overflow-y: auto;
  margin-top: 0.3rem;
}

.mst003-chat-key-store {
  margin-top: 0.4rem;
  padding-top: 0.3rem;
  border-top: 1px dashed #ddd6fe;
}

.mst003-chat-key-store-name {
  font-weight: 700;
  color: #4c1d95;
}

/* 최종 확인 표 */
.mst003-chat-summary th {
  width: 5rem;
}

/* 최종 확인 표 항목별 「수정」 버튼 */
.mst003-chat-lang td.mst003-summary-edit {
  width: 3.5rem;
  padding: 0.1rem 0.4rem;
  text-align: center;
}

.mst003-summary-edit-btn {
  padding: 0.05rem 0.5rem;
  border: 1px solid #c4b5fd;
  border-radius: 0.25rem;
  background: #f5f3ff;
  color: #6d28d9;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.mst003-summary-edit-btn:hover:not(:disabled) {
  background: #ede9fe;
}

.mst003-summary-edit-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 최종 확인: AI 주의 문구(빨강)와 최종 등록 버튼(빨강) */
.mst003-ai-caution {
  margin-top: 0.4rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #dc2626;
}

.pnc-sub-btn.mst003-final-btn {
  color: #fff;
  border-color: #dc2626;
  background-color: #dc2626;
}

.pnc-sub-btn.mst003-final-btn:hover:not(:disabled) {
  border-color: #b91c1c;
  background-color: #b91c1c;
}

/* AI 메뉴 도우미 시작 안내의 입력 예시 */
.mst003-chat-examples-title {
  margin-top: 0.5rem;
  font-size: 0.8125rem;
  font-weight: 700;
  color: #7c3aed; /* AI 봇 아이콘 색 */
}

.mst003-chat-examples {
  margin-top: 0.15rem;
  font-size: 0.8125rem;
  color: #6b7280;
}

.mst003-chat-examples li {
  line-height: 1.5;
}

.mst003-chat-examples-label {
  display: inline-block;
  min-width: 4.5rem;
  font-weight: 600;
  color: #4b5563;
}

/* AI 메뉴 조회 결과 표 (행을 누르면 메뉴 목록에서 이동) */
.mst003-chat-result-wrap {
  max-height: 16rem;
  overflow-y: auto;
}

/* 메뉴 매출 표 하단 합계 — 앞 N개 합계(연한 배경) / 전체 합계(굵게) */
.mst003-chat-result-foot td {
  font-weight: 600;
  background: #f5f3ff;
  border-top: 1px solid #c4b5fd;
}

.mst003-chat-result-foot--all td {
  font-weight: 700;
  background: #ede9fe;
  color: #4c1d95;
}

.mst003-chat-result th {
  width: auto;
  white-space: nowrap;
}

.mst003-chat-result-row {
  cursor: pointer;
}

.mst003-chat-result-row:hover td {
  background: #f5f3ff;
}

/* 다국어 제안 표 */
.mst003-chat-lang {
  margin-top: 0.4rem;
  border-collapse: collapse;
  font-size: 0.8125rem;
}

.mst003-chat-lang th,
.mst003-chat-lang td {
  padding: 0.2rem 0.6rem;
  border: 1px solid #e2e8f0;
  text-align: left;
  white-space: normal;
}

.mst003-chat-lang th {
  width: 4.5rem;
  background: #f5f3ff;
  font-weight: 600;
  color: #4c1d95;
}

/* AI 말풍선 안 입력 항목 이름 강조 */
.mst003-chat-key {
  color: #dc2626;
  font-weight: 700;
}

/* 말풍선 꼬리 */
.mst003-chat-bubble::after {
  content: "";
  position: absolute;
  bottom: -1px;
  width: 0;
  height: 0;
  border-style: solid;
}

.mst003-chat-row--ai .mst003-chat-bubble::after {
  left: -0.45rem;
  border-width: 0 0 0.6rem 0.6rem;
  border-color: transparent transparent #ddd6fe transparent;
}

.mst003-chat-row--user .mst003-chat-bubble::after {
  right: -0.45rem;
  border-width: 0 0.6rem 0.6rem 0;
  border-color: transparent transparent #6366f1 transparent;
}

.mst003-chat-empty {
  font-size: 0.8125rem;
  color: #64748b;
}

/* 말풍선 안 대분류·소분류 라디오 (세로 배열) */

.mst003-chat-choice {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0;
  white-space: normal;
  cursor: pointer;
}

/* 질문 말풍선 안의 라디오 선택지: 질문 아래 점선으로 구분 */
.mst003-chat-choices-inline {
  margin-top: 0.4rem;
  padding-top: 0.3rem;
  border-top: 1px dashed #ddd6fe;
  white-space: normal;
}

.mst003-chat-choice:hover {
  color: #6d28d9;
}

/* 분류 선택 목록의 '+ 대분류/소분류 신규 추가' (등록 계열이라 연두, 2026-12-21). 밝은·어두운 화면에서 같은 색 */
.mst003-chat-choice.mst003-chat-choice-new {
  margin-top: 0.3rem;
  padding: 0.2rem 0.6rem;
  width: fit-content;
  border: 1px dashed #65a30d;
  border-radius: 0.375rem;
  background-color: #f7fee7;
  color: #3f6212;
  font: inherit;
  font-weight: 600;
}
.mst003-chat-choice.mst003-chat-choice-new:hover:not(:disabled) {
  background-color: #ecfccb;
  color: #365314;
}
.mst003-chat-choice.mst003-chat-choice-new:disabled {
  opacity: 0.5;
  cursor: default;
}

/* 등록할 메뉴 표: 대화창보다 넉넉하게 (대화창은 남는 높이를 씀) */
/* 등록할 메뉴: 한 번에 하나씩 등록하므로 머리줄 + 한 줄 높이에 맞춤 (남는 높이는 대화창으로) */
.mst003-chat-items {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  min-width: 0;
}

.mst003-chat-items-title {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;
  padding-bottom: 0.25rem;
}

.mst003-chat-items-hint {
  font-size: 0.75rem;
  font-weight: 400;
  color: #64748b;
}

.mst003-chat-table {
  flex: 0 0 auto;
  max-height: 6rem;
  overflow: auto;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
}

.mst003-chat-tbl {
  width: 100%;
  min-width: 34rem;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.8125rem;
}

.mst003-chat-tbl th,
.mst003-chat-tbl td {
  padding: 0.3rem 0.5rem;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: middle;
}

.mst003-chat-tbl thead th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f1f5f9;
  font-weight: 600;
  color: #334155;
  text-align: left;
}

.mst003-chat-tbl thead th.text-right {
  text-align: right;
}

.mst003-chat-tbl thead th.text-center {
  text-align: center;
}
.mst003-col-name {
  width: 28%;
}
.mst003-col-price {
  width: 14%;
}
.mst003-col-group {
  width: 18%;
}
.mst003-col-code {
  width: 12%;
}
.mst003-col-state {
  width: 10%;
}

.mst003-chat-input {
  display: flex;
  align-items: flex-end;
  gap: 0.5rem;
  min-width: 0;
}

/* 초간단 메뉴등록: 버튼(보라 테두리)·팝업(마스크가 가운데 정렬, AI 대화창보다 작게)·번개 아이콘 */
.mst003-sub-btn.mst003-quick-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  border-color: #8b5cf6;
  color: #6d28d9;
  font-weight: 600;
}

.mst003-sub-btn.mst003-quick-btn:hover:not(:disabled) {
  border-color: #6d28d9;
  background: #f5f3ff;
  color: #5b21b6;
}

.mst003-chat-popup.mst003-quick-popup {
  position: relative;
  width: min(42rem, calc(100vw - 2rem));
  height: min(40rem, calc(100vh - 2rem));
  min-width: 22rem;
  min-height: 22rem;
}

.mst003-chat-head.mst003-quick-head {
  cursor: default;
}

.mst003-chat-avatar.mst003-quick-avatar {
  background: linear-gradient(135deg, #f59e0b, #f97316);
}

.mst003-quick-guide .mst003-chat-examples-label {
  min-width: 4rem;
  flex-shrink: 0;
}

/* 초간단 안내: 항목 이름 옆에 설명, 설명이 여러 줄이면 설명 시작선에 맞춰 줄바꿈 */
.mst003-quick-guide li {
  display: flex;
  gap: 0.25rem;
  white-space: normal;
}

.mst003-quick-guide-text {
  white-space: pre-line;
}

/* 초간단 범위 안내 (메뉴코드 등록만 / 상세 설정은 AI 메뉴관리) — 눈에 띄게 */
.mst003-quick-scope {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin-top: 0.6rem;
  padding: 0.55rem 0.7rem;
  border: 1px solid #c4b5fd;
  border-radius: 0.5rem;
  background: #f5f3ff;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.45;
  color: #5b21b6;
}

.mst003-quick-scope svg {
  flex-shrink: 0;
  width: 1.05rem;
  height: 1.05rem;
  margin-top: 0.1rem;
  color: #7c3aed;
}

.mst003-quick-scope b {
  font-weight: 800;
  color: #4c1d95;
}

/* 보내기 버튼: 입력창과 같은 높이 (공통 버튼의 고정 높이 2rem 대신 입력창 높이에 맞춤) */
.pnc-sub-btn.mst003-chat-send {
  align-self: stretch;
  height: auto;
}

/* AI 이용 안내: 입력창 아래 작은 회색 글씨 */
.mst003-chat-notice {
  flex-shrink: 0;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #9ca3af;
  text-align: center;
}

.mst003-chat-textarea {
  flex: 1 1 0;
  min-width: 0;
  resize: none;
  padding: 0.375rem 0.5rem;
  font-size: 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
}
/* 메뉴키 표 (2026-12-09): PC 는 표 그대로, 좁은 화면(모바일)은 가로로 밀리지 않게 메뉴마다 한 묶음으로 세로 표시 */
.mst003-key-table .mst003-key-nowrap {
  white-space: nowrap;
}
.mst003-key-table .mst003-key-price {
  text-align: right;
}
.mst003-key-table .mst003-key-pos {
  white-space: pre-line;
  min-width: 13rem;
}
@media (max-width: 640px) {
  .mst003-key-table,
  .mst003-key-table tbody {
    display: block;
    width: 100%;
    border: 0;
  }
  .mst003-key-table thead {
    display: none;
  }
  .mst003-key-table tr {
    display: block;
    margin-top: 6px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
    overflow: hidden;
  }
  .mst003-key-table td {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    border: 0;
    border-top: 1px solid #e2e8f0;
    padding: 5px 8px;
    text-align: left;
    white-space: normal;
    min-width: 0;
  }
  .mst003-key-table td:first-child {
    border-top: 0;
  }
  .mst003-key-table td::before {
    content: attr(data-label);
    flex: none;
    width: 4.2rem;
    color: #64748b;
    font-weight: 600;
  }
  .mst003-key-table .mst003-key-nowrap,
  .mst003-key-table .mst003-key-price {
    white-space: normal;
    text-align: left;
  }
  .mst003-key-table .mst003-key-pos {
    white-space: pre-line;
    min-width: 0;
  }
}
</style>
