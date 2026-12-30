<!-- /*--############################################################################
# Filename : QR01_001INS.vue
# Description : QR ORDER > QR 옵션 관리 (옵션 그룹 / 선택지 / 메뉴 연결)
#   QR DB 전용 마스터(mstQrOptGroup·mstQrOptGroupLang·mstQrOptChoice·mstQrOptAttach)
#   저장 경로: 화면 → 114 MIQRORDER/QR01_001INS.asmx → QR API /api/admin → QR DB (저장 즉시 손님 화면 반영)
# Date : 2026-12-23
################################################################################*/ -->
<template>
  <div class="qr011-page flex h-full min-h-0 flex-col pl-5">
    <div class="flex shrink-0 items-center justify-between w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center space-x-2 pr-5">
        <button class="button search md:w-auto w-14" @click="searchButton">조회</button>
        <button v-if="tab === 'group'" class="button new w-auto" @click="newGroup">신규</button>
        <button class="button save w-auto" @click="saveButton">저장</button>
        <button v-if="tab === 'group'" class="button delete w-auto" @click="deleteGroup">삭제</button>
        <button class="button copy w-auto" @click="openCopy">옵션 복사</button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div class="qr011-search-panel mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
      <div class="qr011-search-grid min-w-0">
        <div class="qr011-cell">
          <div class="qr011-label">매장</div>
          <div class="qr011-cell-field qr011-pick-slot min-w-0">
            <PickStore
              compact-search-bar
              :compact-store-combo-max-rem="96"
              main-name=""
              :setDynamicStoreClass="'!h-8 !p-0'"
              @update:storeGroup="onGroup"
              @update:storeCd="onStore"
              @storeNm="(v) => (storeNm = v)"></PickStore>
          </div>
        </div>
      </div>
    </div>

    <!-- 탭: 옵션 그룹 / 메뉴 연결 (선택 = 주황 밑줄, MST05_011INS 탭과 같은 모양) -->
    <div class="qr011-tabs mt-3" role="tablist">
      <button
        type="button"
        role="tab"
        class="qr011-tab"
        :class="{ 'qr011-tab--on': tab === 'group' }"
        :aria-selected="tab === 'group'"
        @click="changeTab('group')">
        옵션 그룹
      </button>
      <button
        type="button"
        role="tab"
        class="qr011-tab"
        :class="{ 'qr011-tab--on': tab === 'attach' }"
        :aria-selected="tab === 'attach'"
        @click="changeTab('attach')">
        메뉴 연결
      </button>
    </div>

    <!-- 옵션 그룹 -->
    <div v-if="tab === 'group'" class="qr011-body mt-2 min-h-0 flex-1">
      <div class="qr011-left">
        <div class="qr011-title">옵션 그룹 <span class="qr011-count">{{ groups.length }}개</span></div>
        <div class="qr011-grid">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="1"
            :rowData="groupRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="groupFocus"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="onGroupClick"></Realgrid>
        </div>
      </div>

      <div class="qr011-right">
        <div class="qr011-title">
          {{ form.optGroupCode ? `옵션 그룹 ${form.optGroupCode}` : "새 옵션 그룹" }}
          <span v-if="dirtyGroup" class="qr011-dirty">수정 중</span>
        </div>
        <div class="qr011-form">
          <label class="qr011-flabel" for="qr011-name">그룹 이름</label>
          <input id="qr011-name" v-model="form.name" class="qr011-input" maxlength="100" placeholder="예: 사이즈, 토핑 추가" />

          <div class="qr011-flabel">그룹 종류</div>
          <div class="qr011-radio">
            <label><input v-model="form.kind" type="radio" value="O" /> 옵션 (사이즈·토핑 등 덧붙이는 선택)</label>
            <label><input v-model="form.kind" type="radio" value="S" /> 세트 구성 (세트의 메인·음료 고르기)</label>
          </div>

          <label class="qr011-flabel" for="qr011-seltype">선택 개수</label>
          <select id="qr011-seltype" v-model="form.selType" class="qr011-input qr011-sel" @change="applyType">
            <option value="">기존 방식 (최소~최대, 서로 다른 메뉴)</option>
            <option value="N">단일</option>
            <optgroup label="중복선택 (같은 메뉴 여러 개)">
              <option value="Y">중복선택 2~20개</option>
              <option value="M">중복선택 · 수량 제한 없음</option>
              <option value="C">중복선택 · 객수만큼 선택 가능</option>
              <option value="F">중복선택 · 4인 기준 1개</option>
            </optgroup>
            <option value="U">최대 인원수만큼 필수 선택</option>
            <optgroup label="전체 자동 선택">
              <option value="A">전체 자동 선택 (1개 해제 가능)</option>
              <option value="AN">전체 자동 선택 (해제 불가)</option>
              <option value="P">전체 자동 선택 (4인 기준 1개)</option>
            </optgroup>
          </select>

          <div class="qr011-flabel">선택 규칙</div>
          <div class="qr011-rule">
            <label class="qr011-check"><input v-model="form.mustSel" type="checkbox" :disabled="typeLock.must" @change="onMustChange" /> 필수 선택</label>
            <span>최소</span>
            <input v-model="form.minSel" class="qr011-input qr011-num" inputmode="numeric" maxlength="2" :disabled="typeLock.min" v-on="minDigits" />
            <span>최대</span>
            <input v-model="form.maxSel" class="qr011-input qr011-num" inputmode="numeric" maxlength="2" :disabled="typeLock.max" v-on="maxDigits" />
            <span class="qr011-hint">{{ typeHint }}</span>
          </div>

          <div class="qr011-flabel">디자인 스타일</div>
          <div class="qr011-radio">
            <label><input v-model="form.designType" type="radio" value="01" /> 이미지 버튼형</label>
            <label><input v-model="form.designType" type="radio" value="02" /> 텍스트형</label>
            <label><input v-model="form.designType" type="radio" value="03" /> 상품형 (이미지·가격)</label>
          </div>

          <label class="qr011-flabel" for="qr011-desc">옵션 설명</label>
          <textarea id="qr011-desc" v-model="form.desc" class="qr011-input qr011-desc" maxlength="1000" rows="2" placeholder="손님 화면 (i) 버튼에 보일 설명. 비우면 버튼이 안 보입니다"></textarea>

          <label class="qr011-flabel" for="qr011-en">영어</label>
          <div class="qr011-lang">
            <input id="qr011-en" v-model="form.langs[1]" class="qr011-input" maxlength="100" placeholder="이름 (비우면 한국어)" />
            <input v-model="form.descLangs[1]" class="qr011-input" maxlength="1000" placeholder="설명 (비우면 한국어)" aria-label="영어 설명" />
          </div>
          <label class="qr011-flabel" for="qr011-cn">중국어</label>
          <div class="qr011-lang">
            <input id="qr011-cn" v-model="form.langs[2]" class="qr011-input" maxlength="100" placeholder="이름 (비우면 한국어)" />
            <input v-model="form.descLangs[2]" class="qr011-input" maxlength="1000" placeholder="설명 (비우면 한국어)" aria-label="중국어 설명" />
          </div>
          <label class="qr011-flabel" for="qr011-jp">일본어</label>
          <div class="qr011-lang">
            <input id="qr011-jp" v-model="form.langs[4]" class="qr011-input" maxlength="100" placeholder="이름 (비우면 한국어)" />
            <input v-model="form.descLangs[4]" class="qr011-input" maxlength="1000" placeholder="설명 (비우면 한국어)" aria-label="일본어 설명" />
          </div>
        </div>

        <div class="qr011-subbar">
          <div class="qr011-title">선택지 <span class="qr011-count">{{ choices.length }}개</span></div>
          <div class="qr011-subbtns">
            <button type="button" class="pnc-sub-btn qr011-btn-add" @click="openMenuPick">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              선택지 추가
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="choiceSel < 0" @click="moveChoice(-1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12V4M4.5 7.5 8 4l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              위로
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="choiceSel < 0" @click="moveChoice(1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4v8M4.5 8.5 8 12l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              아래로
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="choiceSel < 0" @click="toggleDefault">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6" /><circle cx="8" cy="8" r="2" fill="currentColor" /></svg>
              미리 선택
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" :disabled="choiceSel < 0" @click="removeChoice">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              빼기
            </button>
          </div>
        </div>
        <div class="qr011-grid qr011-grid--sub">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="2"
            :rowData="choiceRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="choiceFocus"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="(i) => (choiceSel = i)"></Realgrid>
        </div>
      </div>
    </div>

    <!-- 메뉴 연결 -->
    <div v-else class="qr011-body mt-2 min-h-0 flex-1">
      <div class="qr011-left">
        <div class="qr011-subbar">
          <div class="qr011-title">메뉴 <span class="qr011-count">{{ attachMenuRows.length }}개</span></div>
          <div class="qr011-subbtns">
            <div class="qr011-seg qr011-seg--sm">
              <button type="button" :class="{ on: menuFilter === 'layout' }" @click="menuFilter = 'layout'">QR 배치 메뉴</button>
              <button type="button" :class="{ on: menuFilter === 'choice' }" @click="menuFilter = 'choice'">옵션 선택지</button>
              <button type="button" :class="{ on: menuFilter === 'attached' }" @click="menuFilter = 'attached'">옵션 붙은 메뉴</button>
              <button type="button" :class="{ on: menuFilter === 'all' }" @click="menuFilter = 'all'">전체</button>
            </div>
            <input
              class="qr011-input qr011-find"
              placeholder="메뉴명·코드 (초성 가능)"
              :value="menuKeyword"
              @compositionstart="onMenuKeyword"
              @compositionupdate="onMenuKeyword"
              @compositionend="onMenuKeyword"
              @input="onMenuKeyword" />
          </div>
        </div>
        <div class="qr011-grid">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="4"
            :rowData="attachMenuRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="menuFocus"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="onMenuClick"></Realgrid>
        </div>
      </div>

      <div class="qr011-right">
        <div class="qr011-subbar">
          <div class="qr011-title">
            {{ attachMenu ? `${attachMenu.strName} (${attachMenu.lngCode}) 에 붙은 옵션 그룹` : "왼쪽에서 메뉴를 고르세요" }}
            <span v-if="dirtyAttach" class="qr011-dirty">수정 중</span>
          </div>
          <div class="qr011-subbtns">
            <button type="button" class="pnc-sub-btn qr011-btn-add" :disabled="!attachMenu" @click="openGroupPick">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              그룹 추가
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="attachSel < 0" @click="moveAttach(-1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12V4M4.5 7.5 8 4l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              위로
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="attachSel < 0" @click="moveAttach(1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4v8M4.5 8.5 8 12l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              아래로
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" :disabled="attachSel < 0" @click="removeAttach">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              빼기
            </button>
          </div>
        </div>
        <div class="qr011-grid">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="5"
            :rowData="attachRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="attachFocus"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="(i) => (attachSel = i)"></Realgrid>
        </div>
        <p class="qr011-note">
          옵션 선택지 메뉴에 옵션 그룹을 붙이면 그 아래 단계(하위 옵션)가 됩니다. 메뉴 → 옵션 → 하위 옵션 3단계까지 붙일 수 있습니다.
        </p>
      </div>
    </div>
  </div>

  <!-- 선택지 메뉴 고르기 -->
  <Teleport to="body">
    <div v-if="menuPickOpen" class="qr011-backdrop" @mousedown.self.prevent>
      <div class="qr011-pop" role="dialog" aria-modal="true" aria-label="선택지 메뉴 고르기" :style="menuPop.style" @mousedown.stop>
        <div class="qr011-pop-head" @mousedown="menuPop.startDrag">
          <h2 class="qr011-pop-title">선택지 메뉴 고르기</h2>
          <div class="qr011-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn qr011-btn-add" @click="addChoiceFromPick">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              추가
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="menuPickOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr011-pop-bar">
          <input
            class="qr011-input qr011-find"
            placeholder="메뉴명·코드 (초성 가능)"
            :value="pickKeyword"
            @compositionstart="onPickKeyword"
            @compositionupdate="onPickKeyword"
            @compositionend="onPickKeyword"
            @input="onPickKeyword" />
          <span class="qr011-hint">행을 고르고 [추가] 또는 두 번 누르면 선택지 끝에 들어갑니다. 이미 들어간 메뉴는 목록에서 빠집니다.</span>
        </div>
        <div class="qr011-pop-grid">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="3"
            :rowData="pickRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="(i) => (pickSel = i)"
            @dblclickedRowData="addChoiceFromPick"></Realgrid>
        </div>
        <div class="qr011-resize" @mousedown.stop="menuPop.startResize"></div>
      </div>
    </div>
  </Teleport>

  <!-- 옵션 그룹 고르기 (메뉴 연결) -->
  <Teleport to="body">
    <div v-if="groupPickOpen" class="qr011-backdrop" @mousedown.self.prevent>
      <div class="qr011-pop" role="dialog" aria-modal="true" aria-label="옵션 그룹 고르기" :style="groupPop.style" @mousedown.stop>
        <div class="qr011-pop-head" @mousedown="groupPop.startDrag">
          <h2 class="qr011-pop-title">옵션 그룹 고르기</h2>
          <div class="qr011-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn qr011-btn-add" @click="addAttachFromPick">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              추가
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="groupPickOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr011-pop-bar">
          <span class="qr011-hint">행을 고르고 [추가] 또는 두 번 누르면 연결 끝에 들어갑니다. 이미 붙은 그룹은 목록에서 빠집니다.</span>
        </div>
        <div class="qr011-pop-grid">
          <Realgrid
            :progname="'QR01_001INS_VUE'"
            :progid="1"
            :rowData="groupPickRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :documentTitle="'QR01_001INS'"
            @selectedIndex="(i) => (groupPickSel = i)"
            @dblclickedRowData="addAttachFromPick"></Realgrid>
        </div>
        <div class="qr011-resize" @mousedown.stop="groupPop.startResize"></div>
      </div>
    </div>
  </Teleport>

  <!-- 옵션 복사 -->
  <Teleport to="body">
    <div v-if="copyOpen" class="qr011-backdrop" @mousedown.self.prevent>
      <div class="qr011-pop" role="dialog" aria-modal="true" aria-label="옵션 복사" :style="copyPop.style" @mousedown.stop>
        <div class="qr011-pop-head" @mousedown="copyPop.startDrag">
          <h2 class="qr011-pop-title">옵션 복사</h2>
          <div class="qr011-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn qr011-btn-add" :disabled="!copyFrom" @click="runCopy">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M3 10V4a1 1 0 0 1 1-1h6" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>
              복사
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="copyOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr011-copy-body">
          <p>같은 브랜드 다른 매장의 옵션 그룹·선택지·메뉴 연결을 지금 매장 <b>{{ storeNm }}({{ storeCd }})</b> 으로 모두 복사합니다.</p>
          <p class="qr011-hint">지금 매장에 옵션 그룹이 하나도 없을 때만 복사할 수 있습니다. 지금 매장에 없는 메뉴를 쓰는 선택지는 "연결된 메뉴 없음"으로 표시됩니다.</p>
          <label class="qr011-flabel" for="qr011-copyfrom">복사할 원본 매장</label>
          <select id="qr011-copyfrom" v-model="copyFrom" class="qr011-input">
            <option value="">원본 매장을 고르세요</option>
            <option v-for="s in copyStores" :key="s.lngStoreCode" :value="s.lngStoreCode">
              {{ s.strStoreName || "(이름 없음)" }}({{ s.lngStoreCode }})
            </option>
          </select>
          <p v-if="!copyStores.length" class="qr011-hint">QR 설정이 저장된 다른 매장이 없습니다. 매장 QR오더 설정 화면에서 먼저 저장해 주세요.</p>
        </div>
        <div class="qr011-resize" @mousedown.stop="copyPop.startResize"></div>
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
  qrCopyOptions,
  qrDeleteOptGroup,
  qrGetOptAttachList,
  qrGetOptChoiceList,
  qrGetOptGroupList,
  qrGetOptMenuList,
  qrGetStoreConfigList,
  qrSaveOptAttach,
  qrSaveOptGroup,
} from "@/api/qrorder";

const store = useStore();

onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 공통 ---------- */
const groupCd = ref(store.state.userData?.lngStoreGroup ?? 0);
const storeCd = ref(0);
const storeNm = ref("");
const tab = ref("group");

const isOk = (res) => res?.data?.RESULT_CD === "00";
const msgOf = (res) => res?.data?.RESULT_NM || "처리하지 못했습니다.";
const dataOf = (res) => res?.data?.DATA || {};

const warn = (text) => Swal.fire({ icon: "warning", title: "확인", text, confirmButtonText: "확인" });
const done = (text) => Swal.fire({ icon: "success", title: "완료", text, confirmButtonText: "확인" });
const ask = async (text, yes = "확인", no = "취소") =>
  (await Swal.fire({ icon: "question", text, showCancelButton: true, confirmButtonText: yes, cancelButtonText: no })).isConfirmed;
const askLeave = () => ask("이동하면 수정한 내용이 초기화됩니다. 이동할까요?", "이동", "계속 수정");

/** 서버 호출마다 로딩 표시 */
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

const digitsOn = (setter) => {
  const h = makeDigitsOnlyHandlers({ setValue: setter });
  return {
    keydown: h.onKeydown,
    beforeinput: h.onBeforeInput,
    paste: h.onPaste,
    compositionstart: h.onCompositionStart,
    compositionupdate: h.onCompositionUpdate,
    compositionend: h.onCompositionEnd,
    input: h.onInput,
  };
};

/** 그리드 포커스를 다시 맞춤 (같은 번호도 다시 적용되게 -1 을 거침) */
const refocus = async (focusRef, index) => {
  focusRef.value = -1;
  await nextTick();
  focusRef.value = index;
};

/* ---------- 매장 ---------- */
const clearAll = () => {
  groups.value = [];
  menus.value = [];
  resetForm();
  groupSel.value = -1;
  attachMenu.value = null;
  attaches.value = [];
  attachSnap.value = "[]";
};

const onGroup = (v) => {
  if (Number(v) !== Number(groupCd.value)) {
    groupCd.value = Number(v) || 0;
    clearAll();
  }
};
const onStore = (v) => {
  if (Number(v) !== Number(storeCd.value)) {
    storeCd.value = Number(v) || 0;
    clearAll();
  }
};

const searchButton = async () => {
  if (!(storeCd.value > 0)) {
    warn("매장을 골라 주세요.");
    return;
  }
  if ((dirtyGroup.value || dirtyAttach.value) && !(await askLeave())) return;
  await loadGroups();
  await loadMenus();
  if (tab.value === "group") {
    const idx = form.value.optGroupCode ? groups.value.findIndex((g) => g.lngOptGroupCode === form.value.optGroupCode) : -1;
    if (idx >= 0) await selectGroupAt(idx);
    else resetForm();
  } else if (attachMenu.value) {
    await loadAttaches(attachMenu.value);
  }
};

const changeTab = async (next) => {
  if (tab.value === next) return;
  if (tab.value === "group" && dirtyGroup.value && !(await askLeave())) return;
  if (tab.value === "attach" && dirtyAttach.value && !(await askLeave())) return;
  if (tab.value === "group" && dirtyGroup.value) restoreGroup();
  if (tab.value === "attach" && dirtyAttach.value) attaches.value = JSON.parse(attachSnap.value);
  tab.value = next;
};

/* ---------- 옵션 그룹 ---------- */
const groups = ref([]);
const groupSel = ref(-1);
const groupFocus = ref(-1);

const kindNm = (k) => (k === "S" ? "세트 구성" : "옵션");

/* 옵션 선택 개수 유형 (탭오더 DUPL_YN 코드, 설계안 11-3). 빈 값 = 기존 최소~최대 방식 — 서버(options.js)와 같은 규칙 */
const SEL_CAP = 20;
const AUTO_ALL = ["A", "AN", "P"]; // 전체 자동 선택: 선택지 전부 미리 선택
const MULTI = ["Y", "M", "C", "F", "U", "P"]; // 같은 메뉴 여러 개 → 최대가 선택지 수보다 커도 됨
const ruleText = (type, min, max) =>
  ({
    N: "단일",
    Y: `중복 ${max}개`,
    M: "수량 제한 없음",
    C: "객수만큼",
    F: "4인 기준 1개",
    U: "인원수만큼 필수",
    A: "전체 자동(해제 가능)",
    AN: "전체 자동(해제 불가)",
    P: "전체 자동(4인 기준)",
  })[type || ""] || `${min}~${max}`;
const groupRows = computed(() =>
  groups.value.map((g) => ({
    lngOptGroupCode: g.lngOptGroupCode,
    strOptGroupName: g.strOptGroupName,
    strGroupKindNm: kindNm(g.strGroupKind),
    strMustNm: Number(g.blnMustSel) ? "필수" : "선택",
    strSelRange: ruleText(g.strSelType, g.intMinSel, g.intMaxSel),
    intChoiceCnt: Number(g.intChoiceCnt) || 0,
    intAttachCnt: Number(g.intAttachCnt) || 0,
    strCheckNm: Number(g.intMissingCnt) > 0 ? `연결된 메뉴 없음 ${g.intMissingCnt}개` : "",
  }))
);

const loadGroups = async () => {
  const res = await run(() => qrGetOptGroupList(groupCd.value, storeCd.value));
  if (!res) return;
  if (!isOk(res)) {
    warn(msgOf(res));
    return;
  }
  groups.value = dataOf(res).groups || [];
};

const emptyForm = () => ({
  optGroupCode: 0,
  name: "",
  kind: "O",
  mustSel: false,
  minSel: "0",
  maxSel: "1",
  selType: "",
  designType: "02",
  desc: "",
  langs: { 1: "", 2: "", 4: "" },
  descLangs: { 1: "", 2: "", 4: "" },
});
const form = ref(emptyForm());
const choices = ref([]); // { menuCode, menuName, price, isDefault, missing }
const groupSnap = ref(JSON.stringify({ f: emptyForm(), c: [] }));
const choiceSel = ref(-1);
const choiceFocus = ref(-1);

const dirtyGroup = computed(() => JSON.stringify({ f: form.value, c: choices.value }) !== groupSnap.value);
const takeGroupSnap = () => {
  groupSnap.value = JSON.stringify({ f: form.value, c: choices.value });
};
const restoreGroup = () => {
  const s = JSON.parse(groupSnap.value);
  form.value = s.f;
  choices.value = s.c;
};
const resetForm = () => {
  form.value = emptyForm();
  choices.value = [];
  choiceSel.value = -1;
  takeGroupSnap();
};

const minDigits = digitsOn((v) => (form.value.minSel = v));
const maxDigits = digitsOn((v) => {
  form.value.maxSel = v;
  if (form.value.selType === "Y") applyType();
});

/** 유형마다 잠그는 칸: must 필수 / min 최소 / max 최대 / def 미리 선택 */
const typeLock = computed(() => {
  const t = form.value.selType;
  if (!t) return { must: false, min: false, max: false, def: false };
  return { must: t === "AN", min: true, max: t !== "Y", def: AUTO_ALL.includes(t) };
});
const typeHint = computed(() => {
  const t = form.value.selType;
  if (!t) return "개";
  if (t === "Y") return `개 (2~${SEL_CAP}, 필수면 최소 = 최대)`;
  if (["C", "F", "U", "P"].includes(t)) return "개수는 손님 인원수로 정해집니다";
  if (AUTO_ALL.includes(t)) return "선택지 전부 미리 선택";
  return "유형에 따라 자동";
});
/** 유형 규칙대로 필수·최소·최대·미리 선택을 다시 채움 (서버 applySelType 과 같은 규칙) */
const applyType = () => {
  const f = form.value;
  const t = f.selType;
  const n = choices.value.length;
  const must01 = () => (f.mustSel ? "1" : "0");
  if (!t) {
    if (f.mustSel && Number(f.minSel) < 1) f.minSel = "1";
    if (!f.mustSel) f.minSel = "0";
    return;
  }
  if (t === "N") {
    f.minSel = must01();
    f.maxSel = "1";
    if (choices.value.filter((c) => c.isDefault).length > 1) choices.value = choices.value.map((c) => ({ ...c, isDefault: false }));
  } else if (t === "Y") {
    if (!(Number(f.maxSel) >= 2)) f.maxSel = "2";
    if (Number(f.maxSel) > SEL_CAP) f.maxSel = String(SEL_CAP);
    f.minSel = f.mustSel ? f.maxSel : "0";
  } else if (["M", "C", "F", "U", "P"].includes(t)) {
    f.minSel = must01();
    f.maxSel = String(SEL_CAP);
  } else if (t === "A") {
    f.maxSel = String(n);
    f.minSel = f.mustSel ? String(n) : "0";
  } else if (t === "AN") {
    f.mustSel = true;
    f.minSel = String(n);
    f.maxSel = String(n);
  }
  if (AUTO_ALL.includes(t) && choices.value.some((c) => !c.isDefault)) {
    choices.value = choices.value.map((c) => ({ ...c, isDefault: true }));
  }
};
const onMustChange = () => applyType();
// 선택지를 넣거나 빼면 A·AN 의 개수를 다시 계산
// (그룹을 불러온 직후에는 저장된 값 그대로 둠 — 불러오자마자 "수정 중" 이 되지 않게)
watch(
  () => choices.value.length,
  (len) => {
    if (!form.value.selType) return;
    if (len === JSON.parse(groupSnap.value).c.length) return;
    applyType();
  }
);

const choiceRows = computed(() =>
  choices.value.map((c, i) => ({
    intChoiceSeq: i + 1,
    lngMenuCode: c.menuCode,
    strMenuName: c.menuName || "",
    lngPrice: c.price ?? "",
    strDefaultNm: c.isDefault ? "●" : "",
    strStateNm: c.missing ? "연결된 메뉴 없음" : "",
  }))
);

const selectGroupAt = async (index) => {
  const g = groups.value[index];
  if (!g) return;
  const res = await run(() => qrGetOptChoiceList(groupCd.value, storeCd.value, g.lngOptGroupCode));
  if (!res) return;
  if (!isOk(res)) {
    warn(msgOf(res));
    return;
  }
  groupSel.value = index;
  form.value = {
    optGroupCode: g.lngOptGroupCode,
    name: g.strOptGroupName,
    kind: g.strGroupKind === "S" ? "S" : "O",
    mustSel: Number(g.blnMustSel) === 1,
    minSel: String(g.intMinSel),
    maxSel: String(g.intMaxSel),
    selType: g.strSelType || "",
    designType: g.strDesignType || "02",
    desc: g.strGroupDesc || "",
    langs: { 1: g.langs?.[1] || "", 2: g.langs?.[2] || "", 4: g.langs?.[4] || "" },
    descLangs: { 1: g.descLangs?.[1] || "", 2: g.descLangs?.[2] || "", 4: g.descLangs?.[4] || "" },
  };
  choices.value = (dataOf(res).choices || []).map((c) => ({
    menuCode: c.lngMenuCode,
    menuName: c.strMenuName || "",
    price: c.lngPrice,
    isDefault: Number(c.blnDefault) === 1,
    missing: Number(c.blnSrcMissing) === 1 || Number(c.blnNoMenu) === 1,
  }));
  choiceSel.value = -1;
  takeGroupSnap();
};

const onGroupClick = async (index) => {
  if (index === groupSel.value && !dirtyGroup.value) return;
  if (dirtyGroup.value && !(await askLeave())) {
    await refocus(groupFocus, groupSel.value);
    return;
  }
  await selectGroupAt(index);
};

const newGroup = async () => {
  if (!(storeCd.value > 0)) {
    warn("매장을 골라 조회해 주세요.");
    return;
  }
  if (dirtyGroup.value && !(await askLeave())) return;
  groupSel.value = -1;
  resetForm();
};

const saveGroup = async () => {
  if (!(storeCd.value > 0)) return warn("매장을 골라 조회해 주세요.");
  const f = form.value;
  if (!f.name.trim()) return warn("그룹 이름을 입력해 주세요.");
  if (!choices.value.length) return warn("선택지를 하나 이상 넣어 주세요.");
  if (f.selType === "Y" && !(Number(f.maxSel) >= 2 && Number(f.maxSel) <= SEL_CAP)) return warn(`중복선택 개수는 2~${SEL_CAP} 사이로 입력해 주세요.`);
  applyType();
  const minSel = Number(f.minSel);
  const maxSel = Number(f.maxSel);
  const defCnt = choices.value.filter((c) => c.isDefault).length;
  if (!(maxSel >= 1)) return warn("최대 선택 수를 1 이상으로 입력해 주세요.");
  if (minSel > maxSel) return warn("최소 선택 수가 최대 선택 수보다 큽니다.");
  if (f.mustSel && minSel < 1) return warn("필수 선택 그룹은 최소 선택 수가 1 이상이어야 합니다.");
  if (!MULTI.includes(f.selType) && maxSel > choices.value.length) {
    return warn(`최대 선택 수(${maxSel})가 선택지 수(${choices.value.length})보다 큽니다.`);
  }
  if (f.selType === "N" && defCnt > 1) return warn("단일 선택 그룹은 미리 선택을 1개만 할 수 있습니다.");
  if (!AUTO_ALL.includes(f.selType) && defCnt > maxSel) return warn("미리 선택된 선택지가 최대 선택 수보다 많습니다.");
  if (!dirtyGroup.value && f.optGroupCode) return warn("바뀐 내용이 없습니다.");
  if (!(await ask("저장할까요? 저장하면 손님 화면에 바로 반영됩니다.", "저장", "취소"))) return;

  const res = await run(() =>
    qrSaveOptGroup(
      groupCd.value,
      storeCd.value,
      {
        optGroupCode: f.optGroupCode || 0,
        name: f.name.trim(),
        kind: f.kind,
        mustSel: f.mustSel ? 1 : 0,
        minSel,
        maxSel,
        selType: f.selType,
        designType: f.designType,
        desc: f.desc.trim(),
        langs: f.langs,
        descLangs: f.descLangs,
      },
      choices.value.map((c) => ({ menuCode: c.menuCode, isDefault: c.isDefault ? 1 : 0 }))
    )
  );
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const code = dataOf(res).optGroupCode;
  await loadGroups();
  const idx = groups.value.findIndex((g) => g.lngOptGroupCode === code);
  if (idx >= 0) {
    await selectGroupAt(idx);
    await refocus(groupFocus, idx);
  }
  done("저장했습니다.");
};

const deleteGroup = async () => {
  const f = form.value;
  if (!f.optGroupCode) return warn("지울 옵션 그룹을 골라 주세요.");
  const g = groups.value.find((x) => x.lngOptGroupCode === f.optGroupCode);
  if (g && Number(g.intAttachCnt) > 0) {
    return warn(`이 옵션 그룹을 쓰는 메뉴가 ${g.intAttachCnt}개 있습니다. [메뉴 연결]에서 먼저 빼 주세요.`);
  }
  if (!(await ask(`옵션 그룹 "${f.name}"(${f.optGroupCode}) 을 지울까요? 선택지도 함께 지워지고 되돌릴 수 없습니다.`, "삭제", "취소"))) return;
  const res = await run(() => qrDeleteOptGroup(groupCd.value, storeCd.value, f.optGroupCode));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  groupSel.value = -1;
  resetForm();
  await loadGroups();
  done("삭제했습니다.");
};

/* 선택지 편집 */
const moveChoice = async (dir) => {
  const i = choiceSel.value;
  const j = i + dir;
  if (i < 0 || j < 0 || j >= choices.value.length) return;
  const list = choices.value.slice();
  [list[i], list[j]] = [list[j], list[i]];
  choices.value = list;
  choiceSel.value = j;
  await refocus(choiceFocus, j);
};
const toggleDefault = async () => {
  const i = choiceSel.value;
  if (i < 0) return;
  if (typeLock.value.def) return warn("전체 자동 선택 유형은 선택지가 모두 미리 선택됩니다.");
  const list = choices.value.map((c) => ({ ...c }));
  const on = !list[i].isDefault;
  if (on && Number(form.value.maxSel) === 1) list.forEach((c) => (c.isDefault = false));
  list[i].isDefault = on;
  choices.value = list;
  await refocus(choiceFocus, i);
};
const removeChoice = async () => {
  const i = choiceSel.value;
  if (i < 0) return;
  choices.value = choices.value.filter((_, k) => k !== i);
  choiceSel.value = -1;
};

/* ---------- 메뉴 목록 (선택지 고르기·메뉴 연결) ---------- */
const menus = ref([]);
const loadMenus = async () => {
  const res = await run(() => qrGetOptMenuList(groupCd.value, storeCd.value));
  if (!res) return;
  if (!isOk(res)) {
    warn(msgOf(res));
    return;
  }
  menus.value = dataOf(res).menus || [];
};

const menuMatch = (m, kw) => {
  const k = (kw || "").trim();
  if (!k) return true;
  return String(m.lngCode).includes(k) || matchNameWithChoseong(m.strName || "", k);
};

const menuPickOpen = ref(false);
const menuPop = useFloatPopup({ width: 760, height: 560, minWidth: 480, minHeight: 320 });
watch(menuPickOpen, (v) => v && menuPop.place());
const pickKeyword = ref("");
const pickSel = ref(-1);
const onPickKeyword = (e) => {
  pickKeyword.value = e.target.value;
  pickSel.value = -1;
};
const pickList = computed(() => {
  const used = new Set(choices.value.map((c) => c.menuCode));
  return menus.value.filter((m) => !used.has(m.lngCode) && menuMatch(m, pickKeyword.value));
});
const pickRows = computed(() =>
  pickList.value.map((m) => ({
    lngCode: m.lngCode,
    strName: m.strName,
    lngPrice: m.lngPrice,
    strLayoutNm: Number(m.blnInLayout) ? "O" : "",
    strChoiceNm: Number(m.blnIsChoice) ? "O" : "",
  }))
);

const openMenuPick = async () => {
  if (!(storeCd.value > 0)) return warn("매장을 골라 조회해 주세요.");
  if (!menus.value.length) await loadMenus();
  pickKeyword.value = "";
  pickSel.value = -1;
  menuPickOpen.value = true;
};
const addChoiceFromPick = async () => {
  const m = pickList.value[pickSel.value];
  if (!m) return warn("추가할 메뉴를 골라 주세요.");
  choices.value = [
    ...choices.value,
    { menuCode: m.lngCode, menuName: m.strName, price: m.lngPrice, isDefault: typeLock.value.def, missing: false },
  ];
  pickSel.value = -1;
};

/* ---------- 메뉴 연결 ---------- */
const menuFilter = ref("layout");
const menuKeyword = ref("");
const onMenuKeyword = (e) => {
  menuKeyword.value = e.target.value;
};
const attachMenuList = computed(() =>
  menus.value.filter((m) => {
    if (menuFilter.value === "layout" && !Number(m.blnInLayout)) return false;
    if (menuFilter.value === "choice" && !Number(m.blnIsChoice)) return false;
    if (menuFilter.value === "attached" && !Number(m.intAttachCnt)) return false;
    return menuMatch(m, menuKeyword.value);
  })
);
const attachMenuRows = computed(() =>
  attachMenuList.value.map((m) => ({
    lngCode: m.lngCode,
    strName: m.strName,
    lngPrice: m.lngPrice,
    strKindNm: [Number(m.blnInLayout) ? "QR 배치" : "", Number(m.blnIsChoice) ? "옵션 선택지" : ""].filter(Boolean).join(" · "),
    intAttachCnt: Number(m.intAttachCnt) || 0,
  }))
);
const menuFocus = ref(-1);
const menuSel = ref(-1);
// 목록이 바뀌면(필터·검색) 선택 번호가 어긋나므로 비움
watch(attachMenuList, () => {
  menuSel.value = -1;
});

const attachMenu = ref(null);
const attaches = ref([]); // { optGroupCode, name, kind, must, min, max }
const attachSnap = ref("[]");
const attachSel = ref(-1);
const attachFocus = ref(-1);
const dirtyAttach = computed(() => JSON.stringify(attaches.value) !== attachSnap.value);

const attachRows = computed(() =>
  attaches.value.map((a, i) => ({
    intAttachSeq: i + 1,
    lngOptGroupCode: a.optGroupCode,
    strOptGroupName: a.name || "(옵션 그룹 없음)",
    strGroupKindNm: kindNm(a.kind),
    strRuleNm: `${Number(a.must) ? "필수" : "선택"} ${ruleText(a.selType, a.min, a.max)}`,
  }))
);

const loadAttaches = async (menu) => {
  const res = await run(() => qrGetOptAttachList(groupCd.value, storeCd.value, menu.lngCode));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  attachMenu.value = menu;
  attaches.value = (dataOf(res).attaches || []).map((a) => ({
    optGroupCode: a.lngOptGroupCode,
    name: a.strOptGroupName,
    kind: a.strGroupKind,
    must: a.blnMustSel,
    min: a.intMinSel,
    max: a.intMaxSel,
    selType: a.strSelType || "",
  }));
  attachSnap.value = JSON.stringify(attaches.value);
  attachSel.value = -1;
  return true;
};

const onMenuClick = async (index) => {
  const m = attachMenuList.value[index];
  if (!m) return;
  if (attachMenu.value && attachMenu.value.lngCode === m.lngCode && !dirtyAttach.value) return;
  if (dirtyAttach.value && !(await askLeave())) {
    await refocus(menuFocus, menuSel.value);
    return;
  }
  if (await loadAttaches(m)) menuSel.value = index;
};

const moveAttach = async (dir) => {
  const i = attachSel.value;
  const j = i + dir;
  if (i < 0 || j < 0 || j >= attaches.value.length) return;
  const list = attaches.value.slice();
  [list[i], list[j]] = [list[j], list[i]];
  attaches.value = list;
  attachSel.value = j;
  await refocus(attachFocus, j);
};
const removeAttach = () => {
  const i = attachSel.value;
  if (i < 0) return;
  attaches.value = attaches.value.filter((_, k) => k !== i);
  attachSel.value = -1;
};

const groupPickOpen = ref(false);
const groupPop = useFloatPopup({ width: 820, height: 520, minWidth: 480, minHeight: 300 });
watch(groupPickOpen, (v) => v && groupPop.place());
const groupPickSel = ref(-1);
const groupPickList = computed(() => {
  const used = new Set(attaches.value.map((a) => a.optGroupCode));
  return groups.value.filter((g) => !used.has(g.lngOptGroupCode));
});
const groupPickRows = computed(() => {
  const all = groupRows.value;
  const used = new Set(attaches.value.map((a) => a.optGroupCode));
  return all.filter((r) => !used.has(r.lngOptGroupCode));
});
const openGroupPick = async () => {
  if (!attachMenu.value) return;
  if (!groups.value.length) await loadGroups();
  if (!groups.value.length) return warn("옵션 그룹이 없습니다. [옵션 그룹]에서 먼저 만들어 주세요.");
  groupPickSel.value = -1;
  groupPickOpen.value = true;
};
const addAttachFromPick = () => {
  const g = groupPickList.value[groupPickSel.value];
  if (!g) return warn("추가할 옵션 그룹을 골라 주세요.");
  attaches.value = [
    ...attaches.value,
    {
      optGroupCode: g.lngOptGroupCode,
      name: g.strOptGroupName,
      kind: g.strGroupKind,
      must: g.blnMustSel,
      min: g.intMinSel,
      max: g.intMaxSel,
      selType: g.strSelType || "",
    },
  ];
  groupPickSel.value = -1;
};

const saveAttach = async () => {
  if (!attachMenu.value) return warn("왼쪽에서 메뉴를 골라 주세요.");
  if (!dirtyAttach.value) return warn("바뀐 내용이 없습니다.");
  if (!(await ask("저장할까요? 저장하면 손님 화면에 바로 반영됩니다.", "저장", "취소"))) return;
  const menu = attachMenu.value;
  const res = await run(() =>
    qrSaveOptAttach(groupCd.value, storeCd.value, menu.lngCode, attaches.value.map((a) => a.optGroupCode))
  );
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  await loadMenus();
  await loadGroups();
  await loadAttaches(menu);
  const idx = attachMenuList.value.findIndex((m) => m.lngCode === menu.lngCode);
  menuSel.value = idx;
  if (idx >= 0) await refocus(menuFocus, idx);
  done("저장했습니다.");
};

const saveButton = () => (tab.value === "group" ? saveGroup() : saveAttach());

/* ---------- 옵션 복사 ---------- */
const copyOpen = ref(false);
const copyPop = useFloatPopup({ width: 560, height: 360, minWidth: 420, minHeight: 280 });
watch(copyOpen, (v) => v && copyPop.place());
const copyStores = ref([]);
const copyFrom = ref("");

const openCopy = async () => {
  if (!(storeCd.value > 0)) return warn("받을 매장을 골라 조회해 주세요.");
  const res = await run(() => qrGetStoreConfigList(groupCd.value));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  copyStores.value = (dataOf(res).stores || []).filter((s) => Number(s.lngStoreCode) !== Number(storeCd.value));
  copyFrom.value = "";
  copyOpen.value = true;
};
const runCopy = async () => {
  if (!copyFrom.value) return;
  if (!(await ask("옵션을 복사할까요? 복사하면 손님 화면에 바로 반영됩니다.", "복사", "취소"))) return;
  const res = await run(() => qrCopyOptions(groupCd.value, storeCd.value, copyFrom.value));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  copyOpen.value = false;
  resetForm();
  await loadGroups();
  await loadMenus();
  done(`옵션 그룹 ${d.groups || 0}개, 선택지 ${d.choices || 0}개, 메뉴 연결 ${d.attaches || 0}개를 복사했습니다.`);
};
</script>

<style scoped>
.qr011-search-panel {
  /* 조회 AREA 통일 (기준 STK32_001INS): 콤보 높이 2rem·테두리 #cbd5e1, 매장 콤보 18rem, 그룹·구분 콤보 8rem */
  --qr011-pad: 6.5rem;
  --qr011-gap: 2.5rem;
  --qr011-ctl-w: 18rem;
  --qr011-sub-w: 8rem;
  --qr011-border: #cbd5e1;
  padding: 0.75rem var(--qr011-pad);
}
.qr011-search-grid {
  display: grid;
  grid-template-columns: repeat(1, max-content);
  justify-content: start;
  column-gap: var(--qr011-gap);
  row-gap: 0.625rem;
  align-items: center;
  width: 100%;
  min-width: 0;
}
@media (max-width: 1280px) {
  .qr011-search-panel {
    --qr011-pad: 2rem;
    --qr011-gap: 1.5rem;
  }
}
.qr011-cell {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  min-width: 0;
  min-height: 2rem;
}
.qr011-label {
  flex: 0 0 auto;
  width: max-content;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(17 24 39);
  white-space: nowrap;
}
.qr011-cell-field {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;
}
/* 매장 PickStore (compact) — 안쪽 제목 숨김, 그룹·구분 콤보는 작게, 매장 콤보는 --ctl-w */
.qr011-pick-slot :deep(> div.flex.text-base) {
  width: auto !important;
  max-width: none !important;
  min-width: 0;
  margin: 0 !important;
  align-items: center;
  gap: 0.5rem !important;
}
.qr011-pick-slot :deep(> div.flex > div:first-child) {
  display: none;
}
.qr011-pick-slot :deep(select) {
  box-sizing: border-box;
  width: var(--qr011-sub-w) !important;
  height: 2rem !important;
  border: 1px solid var(--qr011-border) !important;
  border-radius: 0.375rem;
}
.qr011-pick-slot :deep(.relative.min-w-0.flex-1) {
  flex: 0 0 var(--qr011-ctl-w) !important;
  width: var(--qr011-ctl-w) !important;
  min-width: 0 !important;
  max-width: var(--qr011-ctl-w) !important;
}
.qr011-pick-slot :deep(.pickstore-vs-shell) {
  box-sizing: border-box;
  width: 100% !important;
  max-width: none !important;
  height: 2rem !important;
  border: 1px solid var(--qr011-border) !important;
}

/* 탭 */
.qr011-tabs {
  display: flex;
  align-items: flex-end;
  gap: 0.25rem;
  margin-right: 1.25rem;
  border-bottom: 1px solid #e2e8f0;
}
.qr011-tab {
  margin-bottom: -1px;
  padding: 0.375rem 0.875rem;
  border-bottom: 3px solid transparent;
  font-size: 1.125rem;
  font-weight: 700;
  color: #94a3b8;
  white-space: nowrap;
}
.qr011-tab:hover {
  color: #475569;
}
.qr011-tab.qr011-tab--on {
  border-bottom-color: #f97316;
  color: #0f172a;
}

.qr011-seg {
  display: inline-flex;
  width: auto !important;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  overflow: hidden;
  background: #fff;
}
.qr011-seg button {
  height: 2rem;
  padding: 0 1rem;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #475569;
  border-right: 1px solid #cbd5e1;
}
.qr011-seg button:last-child {
  border-right: 0;
}
/* 선택 표시는 주황 (화면이 파랑 일색이라 선택=주황) */
.qr011-seg button.on {
  background: #fff7ed;
  color: #c2410c;
  box-shadow: inset 0 -2px 0 #f97316;
}
.qr011-seg--sm button {
  height: 1.75rem;
  padding: 0 0.6rem;
}

.qr011-body {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 1rem;
  padding-right: 1.25rem;
}
.qr011-left,
.qr011-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.qr011-title {
  position: relative;
  padding-left: 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 2rem;
}
.qr011-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 3px;
  border-radius: 2px;
  background: #2563eb;
}
.qr011-count {
  margin-left: 0.35rem;
  font-weight: 500;
  color: #64748b;
  font-size: 0.8rem;
}
.qr011-dirty {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #c2410c;
  background: #fff7ed;
  border: 1px solid #fdba74;
  border-radius: 999px;
}
.qr011-grid {
  flex: 1 1 auto;
  min-height: 16rem;
  height: 62vh;
}
.qr011-grid--sub {
  height: 30vh;
  min-height: 10rem;
}
.qr011-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.25rem 0;
}
.qr011-subbtns {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}
/* 등록 계열 버튼은 연두 */
.qr011-btn-add {
  color: #3f6212;
  border-color: #bef264;
  background-color: #f7fee7;
}
.qr011-btn-add:hover:not(:disabled) {
  background-color: #ecfccb;
  border-color: #a3e635;
}

.qr011-form {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr);
  gap: 0.4rem 0.75rem;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.qr011-flabel {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}
.qr011-input {
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
  width: 100%;
}
.qr011-num {
  width: 3.5rem;
  text-align: right;
}
.qr011-num:disabled,
.qr011-sel:disabled {
  background: #f1f5f9;
  color: #475569;
}
.qr011-desc {
  height: auto;
  min-height: 3.25rem;
  padding: 0.4rem 0.6rem;
  line-height: 1.4;
  resize: vertical;
}
/* 다국어: 이름(짧게) + 설명(넓게) 한 줄 */
.qr011-lang {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 0.5rem;
  min-width: 0;
}
.qr011-find {
  width: 14rem;
}
.qr011-radio {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1.25rem;
  font-size: 0.85rem;
}
.qr011-radio label,
.qr011-check {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
}
.qr011-rule {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.qr011-hint {
  font-size: 0.78rem;
  color: #64748b;
}
.qr011-note {
  margin-top: 0.4rem;
  font-size: 0.78rem;
  color: #64748b;
}

/* 팝업 (useFloatPopup: 제목 줄 이동, 오른쪽 아래 모서리 크기 조절) */
.qr011-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgb(15 23 42 / 0.35);
}
.qr011-pop {
  position: fixed;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 20px 40px rgb(15 23 42 / 0.25);
  overflow: hidden;
}
.qr011-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: move;
}
.qr011-pop-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
}
.qr011-pop-actions {
  display: flex;
  gap: 0.35rem;
  cursor: default;
}
.qr011-pop-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding: 0.5rem 0.75rem;
}
.qr011-pop-grid {
  flex: 1 1 auto;
  min-height: 0;
  padding: 0 0.75rem 0.75rem;
}
.qr011-copy-body {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
}
.qr011-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
}
</style>
