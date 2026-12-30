<!-- /*--############################################################################
# Filename : QR01_003INS.vue
# Description : QR ORDER > 테이블 QR 발급·인쇄
#   테이블(115 slsTable → QR DB 복사본)마다 QR 코드(mstQrTable) 발급·재발급·사용 중지
#   2026-12-24 QR 배정: 매장에 QR 배정 → 테이블 자동 매핑 → 남은 수는 SP(여분) (mstQrSpare, 스티커에는 SP-03 만 찍힘)
#   QR 이미지는 브라우저에서 만듦 (qrcode). 인쇄 = 세움판 / A4 스티커 6칸·12칸 (인쇄 창에서 PDF 로 저장 가능)
#   내려받기 = SVG·PNG ZIP (파일 이름: 테이블번호_테이블명), 엑셀 = 주소 목록
# Date : 2026-12-23
################################################################################*/ -->
<template>
  <div class="qr013-page flex h-full min-h-0 flex-col pl-5">
    <div class="flex shrink-0 items-center justify-between w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center space-x-2 pr-5">
        <button class="button search md:w-auto w-14" @click="searchButton">조회</button>
        <button class="button new w-auto" @click="openAssign">QR 일괄배정</button>
        <button class="button search w-auto" @click="openCards">전체 보기</button>
        <button class="button print w-auto" @click="openPrint">인쇄</button>
        <button class="button excel w-auto" @click="exportExcel">엑셀</button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div class="qr013-search-panel mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
      <!-- 1줄: 매장 · 구분 / 2줄: 화면명+테이블(같은 칸, 화면명 콤보는 그룹 콤보 아래·테이블은 매장 콤보 아래) · QR 발급 -->
      <div class="qr013-search-grid min-w-0">
        <div class="qr013-cell">
          <div class="qr013-label">매장</div>
          <div class="qr013-cell-field qr013-pick-slot min-w-0">
            <PickStore
              compact-search-bar
              :compact-store-combo-max-rem="96"
              main-name=""
              :setDynamicStoreClass="'!h-8 !p-0'"
              @update:storeGroup="onGroup"
              @update:storeCd="onStore"
              @storeNm="(v) => (pickStoreNm = v)"></PickStore>
          </div>
        </div>
        <div class="qr013-cell">
          <div class="qr013-label">구분</div>
          <div class="qr013-cell-field min-w-0">
            <select v-model="tableKind" class="qr013-input" :disabled="!keyLayout">
              <option value="all">전체</option>
              <option value="used">사용 테이블 (POS 키 배치)</option>
              <option value="unused">미사용 테이블</option>
            </select>
          </div>
        </div>
        <div class="qr013-cell">
          <div class="qr013-label">화면·테이블</div>
          <div class="qr013-cell-field qr013-pair min-w-0">
            <select v-model="screenSel" class="qr013-input qr013-input--screen" :disabled="!screenOptions.length">
              <option value="">전체</option>
              <option v-for="n in screenOptions" :key="n" :value="n">{{ n }}</option>
            </select>
            <input
              class="qr013-input"
              aria-label="테이블 번호·이름"
              placeholder="테이블 번호·이름"
              :value="keyword"
              @compositionstart="onKeyword"
              @compositionupdate="onKeyword"
              @compositionend="onKeyword"
              @input="onKeyword" />
          </div>
        </div>
        <div class="qr013-cell">
          <div class="qr013-label">QR 발급</div>
          <div class="qr013-cell-field min-w-0">
            <select v-model="qrSel" class="qr013-input">
              <option value="all">전체</option>
              <option value="issued">QR 발급 테이블</option>
              <option value="none">QR 미발급 테이블</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <div class="qr013-body mt-3 min-h-0 flex-1">
      <div class="qr013-left">
        <div class="qr013-subbar">
          <div class="qr013-tabs" role="tablist">
            <button type="button" role="tab" class="qr013-tab" :class="{ 'qr013-tab--on': tab === 'table' }" :aria-selected="tab === 'table'" @click="setTab('table')">
              테이블 QR 발급 <span class="qr013-tab-n">{{ tables.length }}</span>
            </button>
            <button type="button" role="tab" class="qr013-tab" :class="{ 'qr013-tab--on': tab === 'spare' }" :aria-selected="tab === 'spare'" @click="setTab('spare')">
              여분QR 발급 <span class="qr013-tab-n">{{ spareLeft }}</span>
            </button>
          </div>
          <div v-if="tab === 'table'" class="qr013-subbtns">
            <button type="button" class="pnc-sub-btn qr013-btn-reg" :disabled="!checked.length" @click="assignChecked">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              선택 배정
            </button>
            <button type="button" class="pnc-sub-btn" :disabled="!checked.length" @click="setUse(1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              사용
            </button>
            <button type="button" class="pnc-sub-btn qr013-btn-stop" :disabled="!checked.length" @click="setUse(0)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              사용 중지
            </button>
            <button type="button" class="pnc-sub-btn qr013-btn-warn" :disabled="!checked.length" @click="reissue">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 6A4.8 4.8 0 1 0 13 9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /><path d="M13 3v3.2H9.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              재발급
            </button>
            <button type="button" class="pnc-sub-btn" @click="downloadZip('png')">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v7.5M4.5 7 8 10.5 11.5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              PNG ZIP
            </button>
            <button type="button" class="pnc-sub-btn" @click="downloadZip('svg')">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v7.5M4.5 7 8 10.5 11.5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              SVG ZIP
            </button>
          </div>
          <div v-else class="qr013-subbtns">
            <button type="button" class="pnc-sub-btn" @click="downloadZip('png')">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v7.5M4.5 7 8 10.5 11.5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              PNG ZIP
            </button>
            <button type="button" class="pnc-sub-btn" @click="downloadZip('svg')">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v7.5M4.5 7 8 10.5 11.5 7M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
              SVG ZIP
            </button>
          </div>
        </div>
        <!-- 숫자 요약: QR 대상 테이블 · 발급 · SP(여분) -->
        <div v-if="loadedStore.cd" class="qr013-stats">
          <div class="qr013-stat">
            <span class="qr013-stat-l">QR 대상 테이블</span>
            <span class="qr013-stat-v">{{ targetCount }}</span>
          </div>
          <div class="qr013-stat qr013-stat--ok">
            <span class="qr013-stat-l">QR 발급</span>
            <span class="qr013-stat-v">{{ issuedCount }}</span>
          </div>
          <div class="qr013-stat" :class="{ 'qr013-stat--todo': targetCount - issuedCount > 0 }">
            <span class="qr013-stat-l">미발급</span>
            <span class="qr013-stat-v">{{ Math.max(0, targetCount - issuedCount) }}</span>
          </div>
          <div class="qr013-stat qr013-stat--sp">
            <span class="qr013-stat-l">SP(여분) 보관</span>
            <span class="qr013-stat-v">{{ spareLeft }}</span>
            <span class="qr013-stat-s">/ 한도 {{ spareLimit }}</span>
          </div>
          <span v-if="!keyLayout" class="qr013-count">POS 키 배치 자료가 없어 POS 테이블 전체를 보여 줍니다</span>
        </div>
        <div v-show="tab === 'table'" class="qr013-grid">
          <Realgrid
            :progname="'QR01_003INS_VUE'"
            :progid="1"
            :rowData="viewRows"
            :showCheckBar="true"
            :checkRowAuto="false"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :documentTitle="'QR01_003INS'"
            @gridReady="onGridReady"
            @selectedIndex="onRow"
            @checkedRowData="onChecked"></Realgrid>
        </div>
        <!-- SP(여분) 목록: 연결 안 된 SP 먼저, 연결된 SP 는 아래에 (스티커 이름으로 어느 테이블에 붙었는지 확인) -->
        <div v-show="tab === 'spare'" class="qr013-spwrap">
          <table class="qr013-sp">
            <colgroup>
              <col style="width: 3.5rem" />
              <col style="width: 6rem" />
              <col style="width: 10rem" />
              <col />
              <col style="width: 18rem" />
              <col style="width: 9rem" />
              <col style="width: 6rem" />
            </colgroup>
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="모두 선택" :checked="spareRows.length > 0 && spareChecked.length === spareRows.length" @change="checkAllSpare($event.target.checked)" /></th>
                <th>SP 번호</th>
                <th>상태</th>
                <th>메모 (보관 위치 등)</th>
                <th>QR 주소</th>
                <th>발급일시</th>
                <th>발급자</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="sp in spareRows" :key="sp.intSpareNo" :class="{ 'qr013-sp--cur': cur && cur.isSpare && cur.intSpareNo === sp.intSpareNo, 'qr013-sp--linked': sp.lngTableCode }" @click="onSpareRow(sp)">
                <td @click.stop><input v-model="spareChecked" type="checkbox" :value="sp.intSpareNo" :aria-label="sp.strSpareNo + ' 선택'" /></td>
                <td class="qr013-sp-no">{{ sp.strSpareNo }}</td>
                <td>{{ sp.lngTableCode ? `연결: ${sp.strTableLabel}` : "보관 중" }}</td>
                <td @click.stop>
                  <input
                    class="qr013-sp-memo"
                    maxlength="100"
                    :aria-label="sp.strSpareNo + ' 메모'"
                    :value="sp.strMemo"
                    @keydown.enter.prevent="$event.target.blur()"
                    @blur="saveMemo(sp, $event.target.value)" />
                </td>
                <td class="qr013-sp-url">{{ sp.strUrl }}</td>
                <td>{{ sp.dtmIssue }}</td>
                <td>{{ sp.strIssueUser }}</td>
              </tr>
              <tr v-if="!spareRows.length">
                <td colspan="7" class="qr013-sp-empty">SP(여분) QR 이 없습니다. [QR 일괄배정]에서 만들 수 있습니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="tab === 'table'" class="qr013-hint mt-1">
          체크한 테이블만 인쇄·내려받기 합니다. 체크하지 않으면 지금 목록에 보이는 테이블 중 QR 이 있는 테이블이 대상입니다. 테이블에 QR 을 만들려면 [QR 일괄배정]을 누르거나, 테이블을 체크하고 [선택 배정]을 누르세요.
        </p>
        <p v-else class="qr013-hint mt-1">
          SP(여분)는 테이블에 연결하지 않은 예비 QR 입니다. 스티커에는 SP 번호만 찍혀 손님은 예비인지 알 수 없습니다. 체크하지 않으면 보관 중인 SP 가 인쇄·내려받기 대상입니다.
        </p>
      </div>

      <!-- 미리보기 -->
      <div class="qr013-right">
        <div class="qr013-title">미리보기</div>
        <div class="qr013-preview">
          <template v-if="cur && cur.strUrl">
            <div class="qr013-prev-name">{{ tableLabel(cur) }}</div>
            <ul v-if="cur.screens && cur.screens.length" class="qr013-prev-screens">
              <li v-for="(sc, i) in cur.screens" :key="i">
                <span class="qr013-prev-scr">{{ sc.name }}</span>
                <span v-if="cur.strTableName">표기명 {{ sc.name }}·{{ cur.strTableName }}</span>
              </li>
            </ul>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="qr013-prev-qr" v-html="curSvg"></div>
            <div class="qr013-prev-url">{{ cur.strUrl }}</div>
            <div class="qr013-prev-meta">
              <span v-if="cur.isSpare" class="qr013-on">{{ cur.lngLinkTable ? `SP(여분) · 연결: ${cur.strTableLabel}` : "SP(여분) · 보관 중" }}</span>
              <span v-else :class="Number(cur.blnUse) ? 'qr013-on' : 'qr013-off'">{{ Number(cur.blnUse) ? "사용" : "사용 중지" }}</span>
              <span v-if="!cur.isSpare && cur.strSpareNo">스티커 {{ cur.strSpareNo }}</span>
              <span>발급 {{ cur.dtmIssue || "-" }} {{ cur.strIssueUser || "" }}</span>
            </div>
            <div class="qr013-prev-btns">
              <button type="button" class="pnc-sub-btn" @click="copyUrl(cur.strUrl)">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M3 10V4a1 1 0 0 1 1-1h6" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>
                주소 복사
              </button>
              <a class="pnc-sub-btn" :href="cur.strUrl" target="_blank" rel="noopener">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
                손님 화면 열기
              </a>
            </div>
          </template>
          <template v-else-if="cur">
            <div class="qr013-prev-name">{{ tableLabel(cur) }}</div>
            <ul v-if="cur.screens && cur.screens.length" class="qr013-prev-screens">
              <li v-for="(sc, i) in cur.screens" :key="i">
                <span class="qr013-prev-scr">{{ sc.name }}</span>
                <span v-if="cur.strTableName">표기명 {{ sc.name }}·{{ cur.strTableName }}</span>
              </li>
            </ul>
            <p class="qr013-hint">이 테이블은 아직 QR 이 없습니다. [선택 배정] 또는 [QR 일괄배정]으로 QR 을 연결합니다.</p>
          </template>
          <p v-else class="qr013-hint">왼쪽에서 테이블을 누르면 QR 을 보여 줍니다.</p>
        </div>
        <p class="qr013-hint mt-2">
          재발급하면 QR 주소가 바뀌어 예전에 붙인 QR 은 바로 못 씁니다. 사용 중지는 새로 들어오는 손님만 막고, 이미 주문 중인 손님은 계속 주문할 수 있습니다.
        </p>
      </div>
    </div>
  </div>

  <!-- QR 배정: 매장에 QR 배정 → QR 없는 테이블 자동 매핑 → 남은 수는 SP(여분) -->
  <Teleport to="body">
    <div v-if="assignOpen" class="qr013-backdrop" @mousedown.self.prevent>
      <div class="qr013-pop" role="dialog" aria-modal="true" aria-label="QR 일괄배정" :style="assignPop.style" @mousedown.stop>
        <div class="qr013-pop-head" @mousedown="assignPop.startDrag">
          <h2 class="qr013-pop-title">QR 일괄배정 · {{ loadedStore.nm }}</h2>
          <div class="qr013-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn qr013-btn-reg" @click="runAssign">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              배정
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="assignOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr013-assign">
          <div class="qr013-as-tbl">
          <div class="qr013-as-row">
            <div class="qr013-as-lb">QR 대상 테이블</div>
            <div class="qr013-as-val"><b>{{ targetCount }}개</b> <span class="qr013-hint">(POS 좌석 화면에 키로 배치되고 테이블명이 있는 테이블)</span></div>
          </div>
          <div class="qr013-as-row">
            <div class="qr013-as-lb">테이블 매핑</div>
            <div class="qr013-as-val">
              <template v-if="todoCount > 0">
                QR 이 없는 테이블 <b>{{ todoCount }}개</b>에 화면 → 키 순서대로 QR 을 연결합니다.
                <label v-if="spareLeft > 0" class="qr013-as-opt">
                  <input v-model="assignUseSpare" type="checkbox" />
                  보관 중인 SP(여분) {{ spareLeft }}장을 먼저 연결 (그 SP 스티커를 해당 테이블에 붙임)
                </label>
              </template>
              <template v-else>모든 테이블에 QR 이 있습니다. 이미 QR 이 있는 테이블은 바꾸지 않습니다.</template>
            </div>
          </div>
          <div class="qr013-as-row">
            <div class="qr013-as-lb">SP(여분) 추가</div>
            <div class="qr013-as-val">
              <input
                v-model.number="assignSpare"
                class="qr013-as-num"
                type="number"
                min="0"
                :max="spareRoom"
                step="1"
                aria-label="SP(여분) 추가 장 수" />
              장
              <span class="qr013-hint">
                한도 {{ spareLimit }}장 (테이블 수의 30%, 올림) · 매핑 후 남는 SP {{ spareAfterMap }}장 → 최대 {{ spareRoom }}장 추가
              </span>
              <p v-if="assignErr" class="qr013-as-err">{{ assignErr }}</p>
            </div>
          </div>
          <div class="qr013-as-row qr013-as-row--sum">
            <div class="qr013-as-lb">배정 결과</div>
            <div class="qr013-as-val qr013-as-sum">
              테이블 {{ todoCount }}개 연결<span v-if="assignUseSpare && spareLeft > 0 && todoCount > 0"> (SP {{ Math.min(spareLeft, todoCount) }}장 사용)</span>
              · SP(여분) {{ spareAfterMap + (Number(assignSpare) || 0) }}장 보관
            </div>
          </div>
          </div>
          <p class="qr013-as-note">
            SP 번호는 매장마다 SP-01 부터 이어서 붙고 바꿀 수 없습니다. 스티커에는 SP 번호만 찍혀 손님은 예비 QR 인지 알 수 없습니다. 배정한 뒤 [인쇄] 또는 PNG·SVG ZIP 으로 제작처에 넘기세요.
          </p>
        </div>
        <div class="qr013-resize" @mousedown.stop="assignPop.startResize"></div>
      </div>
    </div>
  </Teleport>

  <!-- 전체 보기 (QR 카드) -->
  <Teleport to="body">
    <div v-if="cardsOpen" class="qr013-backdrop" @mousedown.self.prevent>
      <div class="qr013-pop" role="dialog" aria-modal="true" aria-label="QR 전체 보기" :style="cardsPop.style" @mousedown.stop>
        <div class="qr013-pop-head" @mousedown="cardsPop.startDrag">
          <h2 class="qr013-pop-title">QR 전체 보기 ({{ cards.length }}개) · {{ loadedStore.nm }}</h2>
          <div class="qr013-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="cardsOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr013-cards">
          <div v-for="c in cards" :key="itemKey(c.t)" class="qr013-card" :class="{ 'qr013-card--off': !Number(c.t.blnUse) }">
            <div class="qr013-card-name">{{ tableLabel(c.t) }}</div>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="qr013-card-qr" v-html="c.svg"></div>
            <div v-if="!Number(c.t.blnUse)" class="qr013-off">사용 중지</div>
          </div>
        </div>
        <div class="qr013-resize" @mousedown.stop="cardsPop.startResize"></div>
      </div>
    </div>
  </Teleport>

  <!-- 인쇄 설정 -->
  <Teleport to="body">
    <div v-if="printOpen" class="qr013-backdrop" @mousedown.self.prevent>
      <div class="qr013-pop" role="dialog" aria-modal="true" aria-label="QR 인쇄" :style="printPop.style" @mousedown.stop>
        <div class="qr013-pop-head" @mousedown="printPop.startDrag">
          <h2 class="qr013-pop-title">QR 인쇄 ({{ printTargets.length }}개)</h2>
          <div class="qr013-pop-actions" @mousedown.stop>
            <button type="button" class="pnc-sub-btn" @click="runPrint">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6V2.5h7V6M4.5 11.5H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-1.5" fill="none" stroke="currentColor" stroke-width="1.3" /><rect x="4.5" y="9" width="7" height="4.5" fill="none" stroke="currentColor" stroke-width="1.3" /></svg>
              인쇄
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="printOpen = false">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>
        <div class="qr013-print-body">
          <div class="qr013-print-opts">
            <div class="qr013-flabel">양식</div>
            <div class="qr013-radio">
              <label v-for="l in LAYOUTS" :key="l.id">
                <input v-model="layoutId" type="radio" :value="l.id" /> {{ l.name }}
              </label>
            </div>
            <div class="qr013-flabel">큰 문구</div>
            <div class="qr013-text">{{ printCfg.msg }}</div>
            <div class="qr013-flabel">작은 문구</div>
            <div class="qr013-text">{{ printCfg.sub }}</div>
            <div class="qr013-flabel">로고</div>
            <div class="qr013-text">
              <img v-if="printCfg.logoUrl" :src="printCfg.logoUrl" alt="인쇄 로고" class="qr013-logo" />
              <span v-else>없음 (매장명 인쇄)</span>
            </div>
          </div>
          <p class="qr013-hint">
            {{ layout.desc }} QR 한 변 {{ layout.qrMm }}mm. 문구·로고는 [매장 QR오더 설정]에서 바꿉니다. PDF 로 받으려면 인쇄 창에서 대상(프린터)을 "PDF로 저장"으로 고르세요. 인쇄 창의 배율은 100%(실제 크기), 여백은 "없음"으로 두세요.
          </p>
          <!-- 미리보기: 인쇄와 같은 HTML·CSS 를 그대로 그림 (스티커 한 칸, 화면에 맞게 축소) -->
          <div class="qr013-sample">
            <div class="qr013-sample-box" :style="samplePreview.box">
              <iframe class="qr013-sample-frame" title="인쇄 미리보기" :srcdoc="samplePreview.html" :style="samplePreview.frame"></iframe>
            </div>
          </div>
        </div>
        <div class="qr013-resize" @mousedown.stop="printPop.startResize"></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";
import QRCode from "qrcode";
import JSZip from "jszip";
import * as XLSX from "xlsx";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import Realgrid from "@/components/realgrid.vue";
import { rgGetInstance } from "@/components/realgridInstanceRegistry";
import { insertPageLog } from "@/customFunc/customFunc";
import { useFloatPopup } from "@/utils/floatPopup";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { qrAssignQr, qrGetPrintConfig, qrGetTableList, qrImageUrl, qrIssueTableQr, qrSaveSpareMemo, qrSetTableUse } from "@/api/qrorder";

const store = useStore();
onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

const DEFAULT_PRINT_MSG = "QR 을 찍고 주문하세요";
const DEFAULT_PRINT_SUB = "Scan to order · 扫码点餐 · QRコードで注文";
/** QR 한 변은 2.5cm 보다 작게 인쇄하지 않음 (휴대폰 인식) */
const LAYOUTS = [
  { id: "stand", name: "세움판 (A4 한 장에 2개, 접어서 세움)", desc: "A4 를 가로로 반 접는 세움판입니다. 접는 선 위아래에 같은 QR 이 하나씩 들어갑니다.", cols: 1, rows: 1, wMm: 190, hMm: 128, qrMm: 70, stand: true },
  { id: "a4-6", name: "A4 스티커 6칸 (2×3)", desc: "A4 한 장에 2열 3줄, 6개를 인쇄합니다.", cols: 2, rows: 3, wMm: 95, hMm: 92, qrMm: 50 },
  { id: "a4-12", name: "A4 스티커 12칸 (3×4)", desc: "A4 한 장에 3열 4줄, 12개를 인쇄합니다.", cols: 3, rows: 4, wMm: 63, hMm: 69, qrMm: 32 },
];

const isOk = (res) => res?.data?.RESULT_CD === "00";
const msgOf = (res) => res?.data?.RESULT_NM || "처리하지 못했습니다.";
const dataOf = (res) => res?.data?.DATA || {};
const warn = (text) => Swal.fire({ icon: "warning", title: "확인", text, confirmButtonText: "확인" });
const done = (text) => Swal.fire({ icon: "success", title: "완료", text, confirmButtonText: "확인" });
const ask = async (text, yes = "확인", no = "취소") =>
  (await Swal.fire({ icon: "question", text, showCancelButton: true, confirmButtonText: yes, cancelButtonText: no })).isConfirmed;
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
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** 인쇄·미리보기 이름: 표기명(화면명·테이블명, 화면 1곳일 때) → 테이블명 → 번호 */
const tableLabel = (t) => t.strLabel || t.strTableName || `테이블 ${t.lngTableCode}`;
/** 테이블·SP(여분) 항목 구분 키 (전체 보기 카드 등) */
const itemKey = (t) => (t.isSpare ? `sp${t.intSpareNo}` : `t${t.lngTableCode}`);
const svgOf = (url) => QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1 });

/* ---------- 매장 ---------- */
const groupCd = ref(store.state.userData?.lngStoreGroup ?? 0);
const storeCd = ref(0);
const pickStoreNm = ref("");
const loadedStore = ref({ cd: 0, nm: "" });
const clearAll = () => {
  tables.value = [];
  spares.value = [];
  spareChecked.value = [];
  targetCount.value = 0;
  spareLimit.value = 0;
  spareLeft.value = 0;
  checked.value = [];
  cur.value = null;
  loadedStore.value = { cd: 0, nm: "" };
};
const onGroup = (v) => {
  if (Number(v) !== Number(groupCd.value)) {
    groupCd.value = Number(v) || 0;
    clearAll();
  }
};
/** 매장을 고르면 그 매장의 화면명(POS 좌석 화면) 콤보 목록만 불러옴. 테이블 목록은 [조회] 때 */
const onStore = (v) => {
  if (Number(v) !== Number(storeCd.value)) {
    storeCd.value = Number(v) || 0;
    clearAll();
    screenNames.value = [];
    screenSel.value = "";
    if (storeCd.value > 0) loadScreens();
  }
};

/* ---------- 목록 ---------- */
const tables = ref([]);
/** 탭: table = 테이블 QR, spare = SP(여분) QR */
const tab = ref("table");
const spares = ref([]);
const spareChecked = ref([]); // 체크된 SP 번호(intSpareNo)
const targetCount = ref(0); // QR 대상 테이블 수 (배치된 테이블)
const spareLimit = ref(0); // SP(여분) 한도 (테이블 수의 30% 올림)
const spareLeft = ref(0); // 연결 안 된 SP
/** QR 대상 테이블 중 QR 이 있는 수 */
const issuedCount = computed(() => tables.value.filter((t) => Number(t.blnPlaced) && t.strQrCode).length);
/** SP 목록: 보관 중 먼저(번호 순), 연결된 SP 는 아래 */
const spareRows = computed(() =>
  [...spares.value].sort((a, b) => (a.lngTableCode ? 1 : 0) - (b.lngTableCode ? 1 : 0) || a.intSpareNo - b.intSpareNo)
);
/** SP 를 미리보기·인쇄·내려받기에 쓰는 모양으로 (이름 = SP 번호) */
const spareItem = (sp) => ({
  isSpare: true,
  intSpareNo: sp.intSpareNo,
  strSpareNo: sp.strSpareNo,
  strLabel: sp.strSpareNo,
  strTableName: "",
  lngTableCode: 0,
  lngLinkTable: sp.lngTableCode || 0,
  strTableLabel: sp.strTableLabel || "",
  strUrl: sp.strUrl,
  blnUse: 1,
  dtmIssue: sp.dtmIssue,
  strIssueUser: sp.strIssueUser,
});
const setTab = (v) => {
  if (tab.value === v) return;
  tab.value = v;
  checked.value = [];
  spareChecked.value = [];
  cur.value = null;
  curSvg.value = "";
};
const checkAllSpare = (on) => {
  spareChecked.value = on ? spareRows.value.map((sp) => sp.intSpareNo) : [];
};
const onSpareRow = async (sp) => {
  cur.value = spareItem(sp);
  curSvg.value = await svgOf(sp.strUrl);
};
/** SP 메모 저장 (칸을 벗어나거나 Enter). 이름(SP-03)은 스티커 글자라 고치지 않음 */
const saveMemo = async (sp, value) => {
  const memo = String(value ?? "").trim();
  if (memo === (sp.strMemo || "")) return;
  const res = await run(() => qrSaveSpareMemo(groupCd.value, storeCd.value, sp.intSpareNo, memo));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  sp.strMemo = memo;
};
const keyLayout = ref(true); // false = 이 매장 POS 키 배치 자료가 QR DB 에 없어 테이블 전체를 보여 줌
const keyword = ref("");
const onKeyword = (e) => {
  keyword.value = e.target.value;
};
/** 구분: 사용 테이블 = POS 테이블 화면에 키로 배치된 테이블 (기본), 미사용 = 배치 안 된 테이블 */
const tableKind = ref("used");
/** 체크 칸: 행을 눌러도 체크되지 않게(:checkRowAuto false) 하고, 체크 칸은 「선택」 제목을 달고 넓혀 누르기 쉽게 */
const onGridReady = (id) => {
  const gv = rgGetInstance(id)?.gridView;
  if (!gv) return;
  gv.setCheckBar({ width: 56, headText: "선택", checkLocation: "left", itemGap: 4 });
  // 상태 칸: 사용 중지 = 빨강, 사용 = 초록 (gridReady 는 조회 때마다 오므로 매번 다시 걸어도 됨)
  if (gv.columnByName?.("strStateNm")) {
    gv.setColumnProperty("strStateNm", "styleCallback", (grid, cell) => {
      const v = String(cell.value || "");
      if (v.startsWith("사용 중지")) return { styleName: "qr013-grid-stop" };
      if (v.startsWith("사용")) return { styleName: "qr013-grid-use" };
      return {};
    });
  }
};
/** 화면명(POS 좌석 화면 = 테이블 AREA) 콤보: 매장을 고르면 불러옴, POS 화면 순서 그대로 */
const screenSel = ref("");
const screenNames = ref([]);
const screenNamesOf = (list) => {
  const names = [];
  for (const t of list || []) for (const sc of t.screens || []) if (sc.name && !names.includes(sc.name)) names.push(sc.name);
  return names;
};
const screenOptions = computed(() => screenNames.value);
const loadScreens = async () => {
  const reqCd = storeCd.value;
  const res = await run(() => qrGetTableList(groupCd.value, reqCd));
  if (reqCd !== storeCd.value || !res || !isOk(res)) return;
  screenNames.value = screenNamesOf(dataOf(res).tables);
};
watch(screenOptions, (list) => {
  if (screenSel.value && !list.includes(screenSel.value)) screenSel.value = "";
});
/** QR 발급 여부: all = 전체, issued = QR 이 있는 테이블만, none = QR 이 없는 테이블만 */
const qrSel = ref("all");
const kindList = computed(() => {
  let list = tables.value;
  if (qrSel.value === "issued") list = list.filter((t) => Boolean(t.strQrCode));
  else if (qrSel.value === "none") list = list.filter((t) => !t.strQrCode);
  if (tableKind.value !== "all" && keyLayout.value) {
    const used = tableKind.value === "used";
    list = list.filter((t) => Boolean(Number(t.blnPlaced)) === used);
  }
  if (screenSel.value) list = list.filter((t) => (t.screens || []).some((sc) => sc.name === screenSel.value));
  return list;
});
const viewList = computed(() => {
  const k = keyword.value.trim();
  if (!k) return kindList.value;
  return kindList.value.filter(
    (t) =>
      String(t.lngTableCode).includes(k) ||
      matchNameWithChoseong(t.strTableName || "", k) ||
      matchNameWithChoseong(t.strKeyName || "", k) ||
      matchNameWithChoseong(t.strScreenName || "", k)
  );
});
/** 상태 한 칸: QR 없음 / 사용 / 사용 중지 (+ POS 테이블에서 없어진 테이블 표시) */
const stateNm = (t) => {
  const base = !t.strQrCode ? "QR 없음" : Number(t.blnUse) ? "사용" : "사용 중지";
  if (t.strQrCode && t.strSpareNo) return `${base} · 스티커 ${t.strSpareNo}`; // SP(여분)를 연결한 테이블: 붙은 스티커 글자
  if (Number(t.blnSrcMissing)) return `${base} · 테이블 미등록`; // 키 배치에는 있지만 POS 테이블 마스터(slsTable)에 번호가 없음
  return base;
};
const viewRows = computed(() =>
  viewList.value.map((t) => ({
    lngTableCode: t.lngTableCode,
    strTableName: t.strTableName || "",
    strKeyName: t.strKeyName || "",
    strScreenName: t.strScreenName || "",
    strQrCode: t.strQrCode || "",
    strStateNm: stateNm(t),
    dtmIssue: t.dtmIssue || "",
    strIssueUser: t.strIssueUser || "",
    strUrl: t.strUrl || "",
  }))
);
// 검색어가 바뀌면 그리드를 다시 그리므로 체크도 비움
watch(viewList, () => {
  checked.value = [];
});

const checked = ref([]); // 체크된 테이블 번호
const onChecked = (rows) => {
  checked.value = (Array.isArray(rows) ? rows : []).map((r) => Number(r.lngTableCode));
};
const checkedTables = () => {
  const set = new Set(checked.value);
  return tables.value.filter((t) => set.has(Number(t.lngTableCode)));
};

const cur = ref(null);
const curSvg = ref("");
const onRow = async (index) => {
  const t = viewList.value[index];
  cur.value = t || null;
  curSvg.value = t && t.strUrl ? await svgOf(t.strUrl) : "";
};

const loadTables = async () => {
  const reqCd = storeCd.value;
  const res = await run(() => qrGetTableList(groupCd.value, reqCd));
  if (reqCd !== storeCd.value) return false; // 불러오는 사이 다른 매장을 고름 → 이 결과는 버림
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  const d = dataOf(res);
  tables.value = d.tables || [];
  spares.value = d.spares || [];
  spareChecked.value = [];
  targetCount.value = Number(d.targetCount) || 0;
  spareLimit.value = Number(d.spareLimit) || 0;
  spareLeft.value = Number(d.spareLeft) || 0;
  screenNames.value = screenNamesOf(tables.value);
  keyLayout.value = d.keyLayout !== false;
  loadedStore.value = { cd: reqCd, nm: d.storeName || pickStoreNm.value };
  checked.value = [];
  if (cur.value && cur.value.isSpare) {
    const sp = spares.value.find((x) => x.intSpareNo === cur.value.intSpareNo);
    cur.value = sp ? spareItem(sp) : null;
    curSvg.value = sp ? await svgOf(sp.strUrl) : "";
  } else if (cur.value) {
    const again = tables.value.find((t) => t.lngTableCode === cur.value.lngTableCode) || null;
    cur.value = again;
    curSvg.value = again && again.strUrl ? await svgOf(again.strUrl) : "";
  }
  return true;
};

const searchButton = async () => {
  if (!(storeCd.value > 0)) return warn("매장을 골라 주세요.");
  if ((await loadTables()) && !tables.value.length) {
    warn("이 매장은 테이블이 없습니다. POS 테이블 설정을 먼저 해 주세요. (115 → QR DB 기준 데이터 복사 뒤에 보입니다)");
  }
};

/** 버튼 전 확인: 매장만 고르고 [조회] 를 안 눌렀으면 먼저 조회한 뒤 이어서 진행 */
const needLoaded = async () => {
  if (!(storeCd.value > 0)) {
    warn("매장을 골라 주세요.");
    return false;
  }
  if (Number(loadedStore.value.cd) !== Number(storeCd.value)) {
    await searchButton();
    return Number(loadedStore.value.cd) === Number(storeCd.value) && tables.value.length > 0;
  }
  return true;
};

/* ---------- 발급·재발급·사용 ---------- */
/* ---------- QR 배정 (2026-12-24) ---------- */
// 매장에 QR 배정 → QR 없는 QR 대상 테이블에 화면 → 키 순으로 자동 매핑 → 남은 수는 SP(여분)
// SP 한도: 테이블 수의 30% 올림 (보관 중인 SP 포함). 기본값 = 한도까지, 0 장 가능
const assignOpen = ref(false);
const assignPop = useFloatPopup({ width: 720, height: 460, minWidth: 520, minHeight: 360 });
watch(assignOpen, (v) => v && assignPop.place());
const assignSpare = ref(0);
const assignUseSpare = ref(true);
/** QR 이 없는 QR 대상 테이블 수 */
const todoCount = computed(() => tables.value.filter((t) => Number(t.blnPlaced) && !t.strQrCode).length);
/** 매핑에 SP 를 쓰고 남는 보관 SP */
const spareAfterMap = computed(() =>
  assignUseSpare.value ? Math.max(0, spareLeft.value - todoCount.value) : spareLeft.value
);
/** 이번에 더 만들 수 있는 SP */
const spareRoom = computed(() => Math.max(0, spareLimit.value - spareAfterMap.value));
const assignErr = computed(() => {
  const n = assignSpare.value;
  if (n === "" || !Number.isInteger(Number(n)) || Number(n) < 0) return "SP(여분) 장 수는 0 이상 정수로 넣어 주세요.";
  if (Number(n) > spareRoom.value) return `SP(여분)는 ${spareRoom.value}장까지 추가할 수 있습니다. (한도 ${spareLimit.value}장)`;
  return "";
});
watch(assignUseSpare, () => {
  if (Number(assignSpare.value) > spareRoom.value) assignSpare.value = spareRoom.value;
});
const openAssign = async () => {
  if (!(await needLoaded())) return;
  if (!(targetCount.value > 0)) return warn("QR 대상 테이블이 없습니다. POS 좌석 화면에 테이블 키를 먼저 배치해 주세요.");
  assignUseSpare.value = true;
  assignSpare.value = spareRoom.value;
  assignOpen.value = true;
};
const runAssign = async () => {
  if (assignErr.value) return warn(assignErr.value);
  const spareCount = Number(assignSpare.value) || 0;
  const useSpare = assignUseSpare.value && spareLeft.value > 0;
  if (!todoCount.value && !spareCount) return warn("연결할 테이블도, 추가할 SP(여분)도 없습니다.");
  const parts = [];
  if (todoCount.value) parts.push(`테이블 ${todoCount.value}개에 QR 연결`);
  if (spareCount) parts.push(`SP(여분) ${spareCount}장 추가`);
  if (!(await ask(`${parts.join(", ")}. 배정할까요?`, "배정", "취소"))) return;
  const res = await run(() => qrAssignQr(groupCd.value, storeCd.value, spareCount, useSpare));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  assignOpen.value = false;
  await loadTables();
  const linked = Array.isArray(d.linked) ? d.linked : [];
  const label = (code) => {
    const t = tables.value.find((x) => Number(x.lngTableCode) === Number(code));
    return t ? tableLabel(t) : `테이블 ${code}`;
  };
  let html = `테이블 ${d.mapped || 0}개에 QR 을 연결했습니다.<br>SP(여분) ${d.spareMade || 0}장을 만들었습니다. (보관 ${d.spareLeft || 0}장)`;
  if (linked.length) {
    const lines = linked.map((x) => `${esc(x.strSpareNo)} → ${esc(label(x.lngTableCode))}`).join("<br>");
    html += `<br><br><b>아래 SP 스티커를 해당 테이블에 붙여 주세요.</b><br>${lines}`;
  }
  if (d.issued) html += "<br><br>새로 연결한 테이블은 [인쇄] 또는 PNG·SVG ZIP 으로 스티커를 만들어 주세요.";
  Swal.fire({ icon: "success", title: "QR 일괄배정 완료", html, confirmButtonText: "확인" });
};

/** 선택 배정: 체크한 테이블 중 QR 이 없는 테이블에만 새 QR 을 연결 (이미 QR 이 있는 테이블은 그대로) */
const assignChecked = async () => {
  if (!(await needLoaded())) return;
  const targets = checkedTables().filter((t) => !t.strQrCode && !Number(t.blnSrcMissing));
  if (!targets.length) return warn("QR 이 없는 테이블을 체크해 주세요. 이미 QR 이 있는 테이블은 [재발급]을 쓰세요.");
  const names = targets.slice(0, 5).map(tableLabel).join(", ") + (targets.length > 5 ? ` 외 ${targets.length - 5}개` : "");
  if (!(await ask(`${names} (${targets.length}개) 테이블에 QR 을 새로 배정할까요?`, "배정", "취소"))) return;
  const res = await run(() => qrIssueTableQr(groupCd.value, storeCd.value, targets.map((t) => t.lngTableCode), "new"));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  await loadTables();
  const skip = d.skipped ? ` (${d.skipped}개는 테이블명이 없거나 이미 QR 이 있어 건너뜀)` : "";
  done(`${d.issued || 0}개 테이블에 QR 을 배정했습니다.${skip} [인쇄] 또는 PNG·SVG ZIP 으로 스티커를 만들어 주세요.`);
};

const reissue = async () => {
  if (!(await needLoaded())) return;
  const targets = checkedTables().filter((t) => t.strQrCode && !Number(t.blnSrcMissing));
  if (!targets.length) return warn("재발급할 테이블(QR 이 있는 테이블)을 체크해 주세요.");
  const names = targets.slice(0, 5).map(tableLabel).join(", ") + (targets.length > 5 ? ` 외 ${targets.length - 5}개` : "");
  const r = await Swal.fire({
    icon: "warning",
    title: "QR 재발급",
    html: `${esc(names)}<br><br><b>재발급하면 QR 주소가 바뀌어 지금 붙어 있는 QR 은 바로 못 씁니다.</b><br>새 QR 을 인쇄해 바꿔 붙여야 합니다. 재발급할까요?`,
    showCancelButton: true,
    confirmButtonText: "재발급",
    cancelButtonText: "취소",
  });
  if (!r.isConfirmed) return;
  const res = await run(() => qrIssueTableQr(groupCd.value, storeCd.value, targets.map((t) => t.lngTableCode), "reissue"));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  await loadTables();
  done(`${d.issued || 0}개를 재발급했습니다. 새 QR 을 인쇄해 바꿔 붙여 주세요.`);
};

const setUse = async (use) => {
  if (!(await needLoaded())) return;
  const targets = checkedTables().filter((t) => t.strQrCode && Number(t.blnUse) !== use);
  if (!targets.length) return warn(use ? "사용으로 바꿀 테이블이 없습니다." : "사용 중지할 테이블이 없습니다.");
  const text = use
    ? `${targets.length}개 테이블 QR 을 사용으로 바꿀까요?`
    : `${targets.length}개 테이블 QR 을 사용 중지할까요? 새로 들어오는 손님은 주문할 수 없고, 이미 주문 중인 손님은 계속 주문할 수 있습니다.`;
  if (!(await ask(text, use ? "사용" : "사용 중지", "취소"))) return;
  const res = await run(() => qrSetTableUse(groupCd.value, storeCd.value, targets.map((t) => t.lngTableCode), use));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  await loadTables();
  done(`${dataOf(res).changed || 0}개를 바꿨습니다.`);
};

/** 인쇄·내려받기 대상: 체크한 테이블 (없으면 QR 있는 테이블 전체) */
const outputTargets = () => {
  if (tab.value === "spare") {
    const set = new Set(spareChecked.value);
    const base = spareChecked.value.length ? spareRows.value.filter((sp) => set.has(sp.intSpareNo)) : spareRows.value.filter((sp) => !sp.lngTableCode);
    return base.map(spareItem);
  }
  const base = checked.value.length ? checkedTables() : viewList.value;
  return base.filter((t) => t.strUrl);
};
const noOutputMsg = () =>
  tab.value === "spare" ? "보관 중인 SP(여분) QR 이 없습니다. [QR 일괄배정]에서 만들 수 있습니다." : "QR 이 있는 테이블이 없습니다. 먼저 [QR 일괄배정] 또는 [선택 배정]을 해 주세요.";

const copyUrl = async (url) => {
  try {
    await navigator.clipboard.writeText(url);
    done("주소를 복사했습니다.");
  } catch (e) {
    warn("복사하지 못했습니다. 주소를 직접 선택해 복사해 주세요.");
  }
};

/* ---------- 내려받기·엑셀 ---------- */
const safeName = (s) => String(s ?? "").replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "");
const fileBase = (t) => {
  if (t.isSpare) return safeName(t.strSpareNo);
  const nm = safeName(tableLabel(t));
  return nm ? `${t.lngTableCode}_${nm}` : String(t.lngTableCode);
};
const saveBlob = (blob, name) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
};
const storeFileName = () => safeName(`${loadedStore.value.nm}_${loadedStore.value.cd}`);

const downloadZip = async (type) => {
  if (!(await needLoaded())) return;
  const targets = outputTargets();
  if (!targets.length) return warn(noOutputMsg());
  store.state.loading = true;
  try {
    const zip = new JSZip();
    const used = new Set();
    for (const t of targets) {
      let name = fileBase(t);
      while (used.has(name)) name += "_";
      used.add(name);
      if (type === "svg") {
        zip.file(`${name}.svg`, await svgOf(t.strUrl));
      } else {
        const dataUrl = await QRCode.toDataURL(t.strUrl, { errorCorrectionLevel: "M", margin: 2, width: 1024 });
        zip.file(`${name}.png`, dataUrl.split(",")[1], { base64: true });
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    saveBlob(blob, `QR_${storeFileName()}_${tab.value === "spare" ? "SP_" : ""}${type.toUpperCase()}_${today()}.zip`);
  } catch (e) {
    warn("QR 파일을 만들지 못했습니다.");
  } finally {
    store.state.loading = false;
  }
};

const exportExcel = async () => {
  if (!(await needLoaded())) return;
  if (tab.value === "spare") {
    const set = new Set(spareChecked.value);
    const list = spareChecked.value.length ? spareRows.value.filter((sp) => set.has(sp.intSpareNo)) : spareRows.value;
    if (!list.length) return warn("내보낼 SP(여분) QR 이 없습니다.");
    const rows = list.map((sp) => ({
      SP번호: sp.strSpareNo,
      상태: sp.lngTableCode ? `연결: ${sp.strTableLabel}` : "보관 중",
      메모: sp.strMemo || "",
      QR주소: sp.strUrl || "",
      발급일시: sp.dtmIssue || "",
      발급자: sp.strIssueUser || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [{ wch: 10 }, { wch: 22 }, { wch: 24 }, { wch: 44 }, { wch: 18 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SP(여분) QR");
    XLSX.writeFile(wb, `SP여분QR_${storeFileName()}_${today()}.xlsx`);
    return;
  }
  const base = checked.value.length ? checkedTables() : viewList.value;
  if (!base.length) return warn("내보낼 테이블이 없습니다.");
  const rows = base.map((t) => ({
    테이블번호: t.lngTableCode,
    테이블명: t.strTableName || "",
    표기명: t.strKeyName || "",
    화면명: t.strScreenName || "",
    QR코드: t.strQrCode || "",
    QR주소: t.strUrl || "",
    상태: stateNm(t),
    발급일시: t.dtmIssue || "",
    발급자: t.strIssueUser || "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [{ wch: 10 }, { wch: 14 }, { wch: 22 }, { wch: 22 }, { wch: 12 }, { wch: 44 }, { wch: 22 }, { wch: 18 }, { wch: 12 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "테이블 QR");
  XLSX.writeFile(wb, `테이블QR_${storeFileName()}_${today()}.xlsx`);
};

/* ---------- 전체 보기 ---------- */
const cardsOpen = ref(false);
const cardsPop = useFloatPopup({ width: 1100, height: 720, minWidth: 520, minHeight: 360 });
watch(cardsOpen, (v) => v && cardsPop.place());
const cards = ref([]);
const openCards = async () => {
  if (!(await needLoaded())) return;
  const targets = outputTargets();
  if (!targets.length) return warn(noOutputMsg());
  store.state.loading = true;
  try {
    const list = [];
    for (const t of targets) list.push({ t, svg: await svgOf(t.strUrl) });
    cards.value = list;
  } finally {
    store.state.loading = false;
  }
  cardsOpen.value = true;
};

/* ---------- 인쇄 ---------- */
const printOpen = ref(false);
const printPop = useFloatPopup({ width: 760, height: 640, minWidth: 520, minHeight: 420 });
watch(printOpen, (v) => v && printPop.place());
const layoutId = ref("a4-6");
const layout = computed(() => LAYOUTS.find((l) => l.id === layoutId.value) || LAYOUTS[1]);
const printTargets = ref([]);
const printCfg = ref({ msg: DEFAULT_PRINT_MSG, sub: DEFAULT_PRINT_SUB, logoUrl: "", storeName: "" });
const sampleSvg = ref("");
/** 인쇄 미리보기: 스티커 한 칸을 인쇄와 같은 HTML 로, 화면 폭 380px 안에 맞게 축소 (1mm = 3.78px) */
const samplePreview = computed(() => {
  const l = layout.value;
  const t = printTargets.value[0];
  const wPx = l.wMm * 3.78;
  const hPx = l.hMm * 3.78;
  const k = Math.min(1, 380 / wPx);
  const tile = t ? tileHtml(t, sampleSvg.value, printCfg.value, l) : "";
  return {
    html: `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${printCss(l)} html,body{background:transparent;overflow:hidden} .tile{border:0.2mm dashed #bbb}</style></head><body>${tile}</body></html>`,
    box: { width: `${wPx * k}px`, height: `${hPx * k}px` },
    frame: { width: `${wPx}px`, height: `${hPx}px`, transform: `scale(${k})` },
  };
});

const openPrint = async () => {
  if (!(await needLoaded())) return;
  const targets = outputTargets();
  if (!targets.length) return warn(noOutputMsg());
  const res = await run(() => qrGetPrintConfig(groupCd.value, storeCd.value));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const c = dataOf(res).config || {};
  printCfg.value = {
    msg: c.strPrintMsg || DEFAULT_PRINT_MSG,
    sub: c.strPrintSubMsg || DEFAULT_PRINT_SUB,
    logoUrl: qrImageUrl(c.strPrintLogoFile),
    storeName: c.strStoreName || loadedStore.value.nm,
  };
  printTargets.value = targets;
  sampleSvg.value = await svgOf(targets[0].strUrl);
  printOpen.value = true;
};

const tileHtml = (t, svg, cfg, l) => `
  <div class="tile" style="width:${l.wMm}mm;height:${l.hMm}mm">
    ${cfg.logoUrl ? `<img class="logo" src="${esc(cfg.logoUrl)}" alt=""><div class="store store--small">${esc(cfg.storeName)}</div>` : `<div class="store">${esc(cfg.storeName)}</div>`}
    <div class="msg">${esc(cfg.msg)}</div>
    <div class="qr" style="width:${l.qrMm}mm;height:${l.qrMm}mm">${svg}</div>
    <div class="table">${esc(tableLabel(t))}</div>
    <div class="sub">${esc(cfg.sub)}</div>
  </div>`;

/** 인쇄 CSS (미리보기도 같은 CSS) — 칸 높이를 넘지 않게: 줄 간격 1.15, 칸 사이 간격 작게, 넘치면 칸 안에서 잘림 */
const printCss = (l) => {
  const fs = l.qrMm >= 50 ? 1 : l.qrMm >= 40 ? 0.86 : 0.72;
  return `
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; color: #111; line-height: 1.15; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; page-break-after: always; overflow: hidden; }
.page:last-child { page-break-after: auto; }
.grid { display: grid; justify-content: center; align-content: center; }
.grid .tile { border: 0.2mm dashed #bbb; }
.stand { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.stand .half { height: 138mm; display: flex; align-items: center; justify-content: center; }
.stand .flip { transform: rotate(180deg); }
.stand .fold { width: 200mm; border-top: 0.3mm dashed #999; }
.tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${1.6 * fs}mm; padding: ${3 * fs}mm; text-align: center; overflow: hidden; background: #fff; }
.tile > * { flex: 0 0 auto; max-width: 100%; }
.logo { max-width: 70%; max-height: ${12 * fs}mm; object-fit: contain; }
/* 색: 매장명 진회색, 큰 문구 주황(주문 유도), QR 은 옅은 테두리 둥근 틀, 테이블 이름은 진회색 바탕 흰 글자 둥근 표, 작은 글자 회색 */
.store { font-size: ${13 * fs}pt; font-weight: 700; color: #1f2937; }
.store--small { font-size: ${9 * fs}pt; font-weight: 600; color: #4b5563; }
.msg { font-size: ${13 * fs}pt; font-weight: 800; color: #ea580c; }
.qr { padding: ${1.6 * fs}mm; border: 0.35mm solid #e5e7eb; border-radius: ${2.4 * fs}mm; background: #fff; }
.qr svg { width: 100%; height: 100%; display: block; }
.table { font-size: ${16 * fs}pt; font-weight: 800; color: #fff; background: #1f2937; border-radius: 999px; padding: ${0.6 * fs}mm ${4 * fs}mm; }
.sub { font-size: ${9.5 * fs}pt; color: #4b5563; }
`;
};

const buildPrintHtml = (items, cfg, l) => {
  const pages = [];
  if (l.stand) {
    for (const it of items) {
      pages.push(`<section class="page stand">
        <div class="half flip">${tileHtml(it.t, it.svg, cfg, l)}</div>
        <div class="fold"></div>
        <div class="half">${tileHtml(it.t, it.svg, cfg, l)}</div>
      </section>`);
    }
  } else {
    const per = l.cols * l.rows;
    for (let i = 0; i < items.length; i += per) {
      const cells = items.slice(i, i + per).map((it) => tileHtml(it.t, it.svg, cfg, l)).join("");
      pages.push(`<section class="page grid" style="grid-template-columns:repeat(${l.cols},${l.wMm}mm);grid-auto-rows:${l.hMm}mm">${cells}</section>`);
    }
  }
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>QR ${esc(cfg.storeName)}</title>
<style>${printCss(l)}</style></head><body>${pages.join("")}</body></html>`;
};

const runPrint = async () => {
  const l = layout.value;
  const cfg = printCfg.value;
  store.state.loading = true;
  let html = "";
  try {
    const items = [];
    for (const t of printTargets.value) items.push({ t, svg: await svgOf(t.strUrl) });
    html = buildPrintHtml(items, cfg, l);
  } finally {
    store.state.loading = false;
  }
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(frame);
  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  // 로고 그림을 다 받은 뒤 인쇄 (못 받으면 3초 뒤 그냥 인쇄)
  const imgs = Array.from(doc.images);
  await Promise.race([
    Promise.all(imgs.map((im) => (im.complete ? null : new Promise((r) => (im.onload = im.onerror = r))))),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  frame.contentWindow.focus();
  frame.contentWindow.print();
  setTimeout(() => frame.remove(), 60000);
};
</script>

<style scoped>
.qr013-search-panel {
  /* 조회 AREA 통일 (기준 STK32_001INS): 콤보 높이 2rem·테두리 #cbd5e1, 매장 콤보 18rem, 그룹·구분 콤보 8rem */
  --qr013-pad: 6.5rem;
  --qr013-gap: 2.5rem;
  --qr013-ctl-w: 18rem;
  --qr013-sub-w: 8rem;
  --qr013-border: #cbd5e1;
  --qr013-label-w: 4.75rem;
  padding: 0.75rem var(--qr013-pad);
}
.qr013-search-grid {
  display: grid;
  grid-template-columns: repeat(2, max-content);
  justify-content: space-between;
  column-gap: var(--qr013-gap);
  row-gap: 0.625rem;
  align-items: center;
  width: 100%;
  min-width: 0;
}
@media (max-width: 1280px) {
  .qr013-search-panel {
    --qr013-pad: 2rem;
    --qr013-gap: 1.5rem;
  }
}
/* 화면명 콤보 + 테이블 입력: 사이 간격 0.5rem = 매장 콤보 사이 간격 (테이블 입력이 매장 콤보 바로 아래) */
.qr013-pair {
  gap: 0.5rem;
}
.qr013-cell {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  min-width: 0;
  min-height: 2rem;
}
/* 체크 칸 「선택」 제목: 다른 칸 제목(mstGridInfo 헤더 #545876·흰 글자)과 같은 색 */
.qr013-grid :deep(.rg-checkbar-head),
.qr013-grid :deep(.rg-checkbar-head td) {
  background: #545876 !important;
  color: #ffffff !important;
  font-weight: 600;
}
/* 화면명 콤보: 위 줄 매장 그룹·구분 콤보 2개(8rem + 간격 0.5rem + 8rem) 끝선에 맞춤 */
.qr013-input.qr013-input--screen {
  width: calc(var(--qr013-sub-w) * 2 + 0.5rem);
}
.qr013-label {
  /* 라벨 칸 폭 통일·가운데 정렬 (2~3글자 라벨이 섞여도 콤보 시작선이 열마다 같게) */
  flex: 0 0 var(--qr013-label-w);
  width: var(--qr013-label-w);
  text-align: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(17 24 39);
  white-space: nowrap;
}
.qr013-cell-field {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;
}
/* 매장 PickStore (compact) — 안쪽 제목 숨김, 그룹·구분 콤보는 작게, 매장 콤보는 --ctl-w */
.qr013-pick-slot :deep(> div.flex.text-base) {
  width: auto !important;
  max-width: none !important;
  min-width: 0;
  margin: 0 !important;
  align-items: center;
  gap: 0.5rem !important;
}
.qr013-pick-slot :deep(> div.flex > div:first-child) {
  display: none;
}
.qr013-pick-slot :deep(select) {
  box-sizing: border-box;
  width: var(--qr013-sub-w) !important;
  height: 2rem !important;
  border: 1px solid var(--qr013-border) !important;
  border-radius: 0.375rem;
}
.qr013-pick-slot :deep(.relative.min-w-0.flex-1) {
  flex: 0 0 var(--qr013-ctl-w) !important;
  width: var(--qr013-ctl-w) !important;
  min-width: 0 !important;
  max-width: var(--qr013-ctl-w) !important;
}
.qr013-pick-slot :deep(.pickstore-vs-shell) {
  box-sizing: border-box;
  width: 100% !important;
  max-width: none !important;
  height: 2rem !important;
  border: 1px solid var(--qr013-border) !important;
}
.qr013-input {
  box-sizing: border-box;
  width: var(--qr013-ctl-w);
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.875rem;
  border: 1px solid var(--qr013-border);
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
}

.qr013-body {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(0, 3fr);
  gap: 1rem;
  padding-right: 1.25rem;
}
.qr013-left,
.qr013-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.qr013-grid {
  flex: 1 1 auto;
  height: 62vh;
  min-height: 16rem;
}
.qr013-title {
  position: relative;
  padding-left: 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 2rem;
}
.qr013-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 3px;
  border-radius: 2px;
  background: #2563eb;
}
.qr013-count {
  margin-left: 0.35rem;
  font-weight: 500;
  color: #64748b;
  font-size: 0.8rem;
}
.qr013-subbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.25rem 0;
}
.qr013-subbtns {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}
/* 되돌릴 수 없는 재발급은 주의(호박색) */
/* 사용 중지 = 빨강 (손님 주문을 막는 동작) */
.qr013-btn-stop {
  color: #b91c1c;
  border-color: #fca5a5;
  background-color: #fef2f2;
}
.qr013-btn-stop:hover:not(:disabled) {
  background-color: #fee2e2;
  border-color: #ef4444;
}
.qr013-btn-warn {
  color: #92400e;
  border-color: #fcd34d;
  background-color: #fffbeb;
}
.qr013-btn-warn:hover:not(:disabled) {
  background-color: #fef3c7;
  border-color: #f59e0b;
}
.qr013-hint {
  font-size: 0.78rem;
  color: #64748b;
}
.qr013-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
  min-height: 20rem;
  justify-content: center;
}
.qr013-prev-name {
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
}
.qr013-prev-qr {
  width: 12rem;
  height: 12rem;
  background: #fff;
}
.qr013-prev-qr :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.qr013-prev-screens {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin: 0.25rem 0 0.5rem;
  padding: 0;
  list-style: none;
  font-size: 0.8125rem;
  color: #475569;
  text-align: center;
}
.qr013-prev-scr {
  margin-right: 0.4rem;
  font-weight: 700;
  color: #1e293b;
}
.qr013-prev-url {
  font-size: 0.78rem;
  color: #334155;
  word-break: break-all;
  text-align: center;
}
.qr013-prev-meta {
  display: flex;
  gap: 0.6rem;
  flex-wrap: wrap;
  justify-content: center;
  font-size: 0.78rem;
  color: #64748b;
}
.qr013-on {
  color: #15803d;
  font-weight: 700;
}
.qr013-off {
  color: #dc2626;
  font-weight: 700;
}
.qr013-prev-btns {
  display: flex;
  gap: 0.35rem;
  flex-wrap: wrap;
  justify-content: center;
}

.qr013-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10050;
  background: rgb(15 23 42 / 0.35);
}
.qr013-pop {
  position: fixed;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 20px 40px rgb(15 23 42 / 0.25);
  overflow: hidden;
}
.qr013-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  cursor: move;
}
.qr013-pop-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e293b;
}
.qr013-pop-actions {
  display: flex;
  gap: 0.35rem;
  cursor: default;
}
.qr013-print-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.qr013-print-opts {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr);
  gap: 0.45rem 0.75rem;
  align-items: center;
}
.qr013-flabel {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}
.qr013-text {
  font-size: 0.85rem;
  color: #1e293b;
}
.qr013-radio {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.85rem;
}
.qr013-radio label {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
}
.qr013-logo {
  max-height: 2.5rem;
  max-width: 12rem;
  object-fit: contain;
}
.qr013-sample {
  display: flex;
  justify-content: center;
  padding: 0.75rem;
  background: #e2e8f0;
  border-radius: 0.375rem;
}
.qr013-sample-box {
  position: relative;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 1px 3px rgb(15 23 42 / 0.15);
}
.qr013-sample-frame {
  display: block;
  border: 0;
  transform-origin: 0 0;
}
.qr013-cards {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
  align-content: start; /* 카드가 남는 높이만큼 늘어나지 않게 */
  gap: 0.75rem;
  padding: 0.75rem;
  background: #f1f5f9;
}
.qr013-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  padding: 0.6rem;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
}
.qr013-card--off {
  opacity: 0.6;
}
.qr013-card-name {
  font-size: 0.9rem;
  font-weight: 800;
  color: #0f172a;
}
.qr013-card-qr {
  width: 8rem;
  height: 8rem;
}
.qr013-card-qr :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.qr013-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
}
/* 탭: 테이블 QR / SP(여분) QR (선택 = 주황, 화면 색 규칙) */
/* 탭: 폴더 탭 모양 (고른 탭은 흰 바탕으로 아래 내용과 이어짐) */
.qr013-tabs {
  display: flex;
  align-items: flex-end;
  gap: 0.25rem;
  padding-left: 0.25rem;
  border-bottom: 1px solid #cbd5e1;
}
.qr013-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  height: 2.375rem;
  padding: 0 1.125rem;
  margin-bottom: -1px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem 0.5rem 0 0;
  transition: color 0.15s, background-color 0.15s;
}
.qr013-tab:hover {
  color: #334155;
  background: #e2e8f0;
}
.qr013-tab--on,
.qr013-tab--on:hover {
  font-weight: 700;
  color: #c2410c;
  background: #fff;
  border-bottom-color: #fff;
}
.qr013-tab-n {
  min-width: 1.5rem;
  padding: 0 0.4rem;
  border-radius: 999px;
  background: #f1f5f9;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.25rem;
  text-align: center;
  color: #64748b;
}
.qr013-tab--on .qr013-tab-n {
  background: #ffedd5;
  color: #c2410c;
}
/* 숫자 요약: 칸마다 이름(회색 작은 글자) + 숫자(굵게). 색은 뜻대로 — 발급 초록, 미발급 빨강(남았을 때만), SP 호박색 */
.qr013-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  margin: 0.5rem 0;
}
.qr013-stat {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  height: 2rem;
  padding: 0 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  background: #f8fafc;
  line-height: 2rem;
}
.qr013-stat-l {
  font-size: 0.8125rem;
  font-weight: 500;
  color: #64748b;
}
.qr013-stat-v {
  font-size: 1.0625rem;
  font-weight: 800;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}
.qr013-stat-s {
  font-size: 0.8125rem;
  color: #94a3b8;
}
.qr013-stat--ok {
  border-color: #bbf7d0;
  background: #f0fdf4;
}
.qr013-stat--ok .qr013-stat-v {
  color: #15803d;
}
.qr013-stat--todo {
  border-color: #fecaca;
  background: #fef2f2;
}
.qr013-stat--todo .qr013-stat-v {
  color: #dc2626;
}
.qr013-stat--sp {
  border-color: #fde68a;
  background: #fffbeb;
}
.qr013-stat--sp .qr013-stat-v {
  color: #b45309;
}
/* SP(여분) 목록 */
.qr013-spwrap {
  flex: 1 1 auto;
  height: 62vh;
  min-height: 16rem;
  overflow: auto;
  border: 1px solid #cbd5e1;
}
.qr013-sp {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.8125rem;
}
.qr013-sp th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #545876;
  color: #fff;
  font-weight: 600;
  padding: 0.375rem;
  border: 1px solid #6b6f8c;
}
.qr013-sp td {
  padding: 0.25rem 0.375rem;
  border: 1px solid #e2e8f0;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.qr013-sp tbody tr {
  cursor: pointer;
}
.qr013-sp tbody tr:hover {
  background: #f8fafc;
}
.qr013-sp--cur td {
  background: #fff7ed;
}
.qr013-sp--linked td {
  color: #64748b;
}
.qr013-sp-no {
  font-weight: 700;
}
.qr013-sp-url {
  text-align: left !important;
}
.qr013-sp-memo {
  width: 100%;
  height: 1.75rem;
  padding: 0 0.375rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
}
.qr013-sp-empty {
  padding: 1.5rem !important;
  color: #64748b;
}
/* QR 배정 팝업 (등록 계열 버튼 = 연두) */
.qr013-btn-reg {
  background: #ecfccb;
  border-color: #84cc16;
  color: #3f6212;
}
/* QR 배정 팝업 본문: 메뉴 등록(MST01_003INS) 화면과 같은 표 형식 (이름 칸 회색 | 값 칸 흰색) */
.qr013-assign {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.25rem 1.25rem;
  overflow: auto;
  font-size: 0.9375rem;
  color: #1f2937;
}
.qr013-as-tbl {
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  overflow: hidden;
  background: #fff;
}
.qr013-as-row {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  min-height: 2.75rem;
}
.qr013-as-row + .qr013-as-row {
  border-top: 1px solid #d1d5db;
}
.qr013-as-lb {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.625rem;
  background: #edf2f7;
  border-right: 1px solid #d1d5db;
  font-size: 0.9375rem;
  font-weight: 700;
  color: #1f2937;
  text-align: center;
}
.qr013-as-val {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  min-width: 0;
  padding: 0.5rem 0.875rem;
  line-height: 1.5;
}
.qr013-as-val .qr013-hint {
  font-size: 0.875rem;
  color: #475569;
}
.qr013-as-opt {
  display: flex;
  flex-basis: 100%;
  gap: 0.375rem;
  align-items: center;
  margin-top: 0.125rem;
}
.qr013-as-num {
  width: 5rem;
  height: 2.25rem;
  padding: 0 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  font-size: 0.9375rem;
  text-align: right;
}
.qr013-as-err {
  flex-basis: 100%;
  font-size: 0.875rem;
  color: #dc2626;
}
.qr013-as-row--sum .qr013-as-val {
  background: #f8fafc;
}
.qr013-as-sum {
  font-weight: 700;
}
.qr013-as-note {
  font-size: 0.875rem;
  line-height: 1.55;
  color: #475569;
}
</style>

<style>
/* QR01_003INS 그리드 상태 칸 (RealGrid 셀은 scoped 스타일이 닿지 않음) */
.qr013-grid-stop {
  color: #dc2626 !important;
  font-weight: 700;
}
.qr013-grid-use {
  color: #15803d !important;
  font-weight: 700;
}
</style>
