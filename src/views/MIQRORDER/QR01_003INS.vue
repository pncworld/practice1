<!-- /*--############################################################################
# Filename : QR01_003INS.vue
# Description : QR ORDER > 테이블 QR 발급·인쇄
#   테이블(115 slsTable → QR DB 복사본)마다 QR 코드(mstQrTable) 발급·재발급·사용 중지 (발급한 코드는 모두 mstQrIssuedCode 대장에 남겨 다시 발급하지 않음, 2026-12-31)
#   2026-12-24 QR 배정: 매장에 QR 배정 → 테이블 자동 매핑 → 남은 수는 SP(여분) (mstQrSpare, 스티커에는 SP-03 만 찍힘)
#   QR 이미지는 브라우저에서 만듦 (qrcode). 인쇄 = 세움판 / A4 스티커 6칸·12칸 (인쇄 창에서 PDF 로 저장 가능)
#   내려받기 = SVG·PNG ZIP (파일 이름: QR명, 같은 이름은 뒤에 _2·_3), 엑셀 = 주소 목록
# Date : 2026-12-23
################################################################################*/ -->
<template>
  <div class="qr013-page flex h-full min-h-0 flex-col pl-5">
    <div class="flex shrink-0 items-center justify-between w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center space-x-2 pr-5">
        <button data-qr-tip="고른 매장의 테이블 QR 과 여분 QR 을 불러옵니다. 아무것도 바뀌지 않습니다." class="button search md:w-auto w-14" @click="searchButton">조회</button>
        <button data-qr-tip="QR 만들기·여분 QR·테이블에 붙이기·사용 중지·인쇄 등 하고 싶은 일을 고르면 한 단계씩 안내합니다." class="button w-auto qr013-wz-btn" @click="openWz()">
          <svg class="qr013-wz-btn-ic" viewBox="0 0 16 16" aria-hidden="true"><rect x="2.5" y="2" width="11" height="12.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5 6l1.2 1.2L8.5 5M5 10.5l1.2 1.2 2.3-2.2M10 6.2h1.5M10 10.7h1.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
          QR 작업 선택
        </button>
        <button data-qr-tip="QR 을 카드 모양으로 한눈에 봅니다. 아무것도 바뀌지 않습니다." class="button search w-auto" @click="openCards">QR 전체보기</button>
        <button data-qr-tip="체크한 QR 을 인쇄합니다. 체크하지 않으면 지금 목록 전체를 인쇄합니다. 아무것도 바뀌지 않습니다." class="button print w-auto" @click="openPrint">인쇄</button>
        <button data-qr-tip="지금 목록을 엑셀 파일로 내려받습니다. 아무것도 바뀌지 않습니다." class="button excel w-auto" @click="exportExcel">엑셀</button>
        <button data-qr-tip="체크한 QR 을 그림 파일(PNG)로 묶어 내려받습니다. 체크하지 않으면 지금 탭의 목록 전체입니다. 아무것도 바뀌지 않습니다." class="button w-auto qr013-zip-btn" @click="downloadZip('png')"><svg class="qr013-zip-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>PNG ZIP</button>
        <button data-qr-tip="체크한 QR 을 크게 키워도 깨지지 않는 그림 파일(SVG)로 묶어 내려받습니다. 체크하지 않으면 지금 탭의 목록 전체입니다. 아무것도 바뀌지 않습니다." class="button w-auto qr013-zip-btn" @click="downloadZip('svg')"><svg class="qr013-zip-ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>SVG ZIP</button>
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
          <div class="qr013-label">POS 배치</div>
          <div class="qr013-cell-field min-w-0">
            <select v-model="tableKind" class="qr013-input" :disabled="!keyLayout" data-qr-tip="POS 테이블 화면에 키로 놓인 테이블만 QR 을 만들 수 있습니다. 목록만 걸러 보여 주고 아무것도 바뀌지 않습니다.">
              <option value="all">전체</option>
              <option value="used">배치된 테이블 (QR 대상)</option>
              <option value="unused">배치 안 된 테이블</option>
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

    <!-- 처음 안내 (2026-12-31) -->
    <div class="qr013-guide mt-3" role="note">
      <svg class="qr013-guide-ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.3" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M8 7.2v3.8M8 4.8v.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
      <span>먼저 <b>매장을 선택</b>하고 <b>[조회]</b>한 후, 필요하신 작업이 있으시면 <b>[QR 작업 선택]</b> 버튼을 눌러 주세요.</span>
    </div>

    <div class="qr013-body mt-3 min-h-0 flex-1">
      <div class="qr013-left">
        <div class="qr013-subbar">
          <div class="qr013-tabs" role="tablist">
            <button data-qr-tip="테이블에 붙어 있는 QR 목록을 봅니다." type="button" role="tab" class="qr013-tab" :class="{ 'qr013-tab--on': tab === 'table' }" :aria-selected="tab === 'table'" @click="setTab('table')">
              테이블 QR 발급 <span class="qr013-tab-n">{{ tables.length }}</span>
            </button>
            <button data-qr-tip="보관 중이거나 테이블에 붙인 여분 QR 목록을 봅니다." type="button" role="tab" class="qr013-tab" :class="{ 'qr013-tab--on': tab === 'spare' }" :aria-selected="tab === 'spare'" @click="setTab('spare')">
              여분QR 발급 <span class="qr013-tab-n">{{ spareLeft }}</span>
            </button>
          </div>
          <!-- 숫자 요약: 탭 줄 안에 늘 자리 잡음 (조회 전 -, 조회해도 그리드가 밀리지 않음) -->
          <div class="qr013-stats">
            <div class="qr013-stat" data-qr-tip="POS 테이블 화면에 키로 놓인 테이블 수입니다. 이 테이블들에 QR 을 만들 수 있습니다.">
              <span class="qr013-stat-l">QR 대상</span>
              <span class="qr013-stat-v">{{ loadedStore.cd ? targetCount : "-" }}</span>
            </div>
            <div class="qr013-stat qr013-stat--ok" data-qr-tip="QR 이 만들어진 테이블 수입니다.">
              <span class="qr013-stat-l">QR 발급</span>
              <span class="qr013-stat-v">{{ loadedStore.cd ? issuedCount : "-" }}</span>
            </div>
            <div class="qr013-stat" :class="{ 'qr013-stat--todo': loadedStore.cd && targetCount - issuedCount > 0 }" data-qr-tip="아직 QR 이 없는 테이블 수입니다. [QR 작업 선택] → 「테이블 QR 만들기」로 만듭니다.">
              <span class="qr013-stat-l">미발급</span>
              <span class="qr013-stat-v">{{ loadedStore.cd ? Math.max(0, targetCount - issuedCount) : "-" }}</span>
            </div>
            <div class="qr013-stat qr013-stat--sp" data-qr-tip="테이블에 붙이지 않고 보관 중인 여분 QR 수입니다.">
              <span class="qr013-stat-l">여분 보관</span>
              <span class="qr013-stat-v">{{ loadedStore.cd ? spareLeft : "-" }}</span>
            </div>
          </div>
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
                <th>여분 QR명</th>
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
                <td :class="{ 'qr013-sp-off': Number(sp.blnReplaced) }">{{ sp.lngTableCode ? (Number(sp.blnReplaced) ? `${sp.strTableLabel} 에서 떼어 냄 · 사용 안 함` : `연결: ${sp.strTableLabel}`) : "보관 중" }}</td>
                <td class="qr013-sp-memo-tx">{{ sp.strMemo }}</td>
                <td class="qr013-sp-url">{{ sp.strUrl }}</td>
                <td>{{ sp.dtmIssue }}</td>
                <td>{{ sp.strIssueUser }}</td>
              </tr>
              <tr v-if="!spareRows.length">
                <td colspan="7" class="qr013-sp-empty">여분 QR 이 없습니다. [QR 작업 선택] → 「여분 QR 만들기」로 만들 수 있습니다.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-if="loadedStore.cd && !keyLayout" class="qr013-hint qr013-hint--warn mt-1">POS 키 배치 자료가 없어 POS 테이블 전체를 보여 줍니다.</p>
        <p v-if="tab === 'table'" class="qr013-hint mt-1">
          체크한 테이블만 인쇄·내려받기 합니다. 체크하지 않으면 지금 목록에 보이는 테이블 중 QR 이 있는 테이블이 대상입니다. QR 을 만들거나 바꾸려면 위의 [QR 작업 선택]을 누르세요.
        </p>
        <p v-else class="qr013-hint mt-1">
          여분 QR 은 테이블에 연결하지 않은 예비 QR 입니다. 스티커에는 여분 QR명이 찍힙니다. 체크하지 않으면 보관 중인 여분 QR 이 인쇄·내려받기 대상입니다.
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
              <span v-if="cur.isSpare" class="qr013-on">{{ cur.lngLinkTable ? `여분 QR · 연결: ${cur.strTableLabel}` : "여분 QR · 보관 중" }}</span>
              <span v-else :class="Number(cur.blnUse) ? 'qr013-on' : 'qr013-off'">{{ Number(cur.blnUse) ? "사용" : "사용 중지" }}</span>
              <span v-if="!cur.isSpare && cur.strSpareNo">스티커 {{ cur.strSpareNo }}</span>
              <span>발급 {{ cur.dtmIssue || "-" }} {{ cur.strIssueUser || "" }}</span>
            </div>
            <div class="qr013-prev-btns">
              <button data-qr-tip="이 QR 의 주소를 복사합니다. 아무것도 바뀌지 않습니다." type="button" class="pnc-sub-btn" @click="copyUrl(cur.strUrl)">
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
            <p class="qr013-hint">이 테이블은 아직 QR 이 없습니다. [QR 작업 선택] → 「테이블 QR 만들기」로 만듭니다.</p>
          </template>
          <p v-else class="qr013-hint">왼쪽에서 테이블을 누르면 QR 을 보여 줍니다.</p>
        </div>
        <p class="qr013-hint mt-2">
          재발급하면 QR 주소가 바뀌어 예전에 붙인 QR 은 바로 못 씁니다. 바뀌기 전 주소는 다른 매장·테이블에 다시 쓰이지 않습니다. 사용 중지는 새로 들어오는 손님만 막고, 이미 주문 중인 손님은 계속 주문할 수 있습니다.
        </p>
      </div>
    </div>
  </div>

  <!-- 버튼 설명 (마우스를 올리면 바로 뜸) -->
  <Teleport to="body">
    <div v-if="tip.text" class="qr013-tip" role="tooltip" :style="{ left: tip.x + 'px', top: tip.y + 'px' }">{{ tip.text }}</div>
  </Teleport>

  <!-- 작업 도우미 (2026-12-31): 원하는 작업을 고르면 단계별로 따라가며 진행 -->
  <Teleport to="body">
    <div v-if="wz.open" class="qr013-backdrop" @mousedown.self.prevent>
      <div class="qr013-pop" role="dialog" aria-modal="true" aria-label="QR 작업 도우미" :style="wzPop.style" @mousedown.stop>
        <div class="qr013-pop-head" @mousedown="wzPop.startDrag">
          <h2 class="qr013-pop-title">QR 작업 도우미 · {{ loadedStore.nm }}</h2>
          <div class="qr013-pop-actions" @mousedown.stop>
            <button data-qr-tip="작업을 그만두고 닫습니다. [저장]·[발급] 등을 누르기 전이면 아무것도 바뀌지 않습니다." type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="closeWz">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              닫기
            </button>
          </div>
        </div>

        <div class="qr013-wz">
          <!-- 0. 작업 고르기 -->
          <template v-if="!wz.task">
            <p class="qr013-wz-q">원하시는 작업을 선택해 주세요.</p>
            <div class="qr013-wz-tasks">
              <button data-qr-tip="이 작업을 시작합니다. 바로 바뀌지 않고, 마지막 확인 단계에서 한 번 더 묻습니다." v-for="k in WZ_TASKS" :key="k.id" type="button" class="qr013-wz-task" @click="startTask(k.id)">
                <span class="qr013-wz-ic" :class="`qr013-wz-ic--${k.tone}`" aria-hidden="true">{{ k.mark }}</span>
                <span class="qr013-wz-tt">
                  <b>{{ k.title }}</b>
                  <small>{{ k.when }}</small>
                </span>
              </button>
            </div>
          </template>

          <template v-else>
            <!-- 단계 표시 -->
            <div class="qr013-wz-top">
              <button data-qr-tip="하던 작업을 그만두고 처음 작업 목록으로 돌아갑니다. 아무것도 바뀌지 않습니다." type="button" class="pnc-sub-btn pnc-sub-btn--gray qr013-wz-back" @click="wzBackToTasks">
                <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6.5 4 2.5 8l4 4M3 8h10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
                작업 다시 고르기
              </button>
              <b class="qr013-wz-name">{{ wzTask.title }}</b>
              <ol class="qr013-wz-steps">
                <li v-for="(s, i) in wzTask.steps" :key="s" :class="{ 'is-on': wz.step === i, 'is-done': wz.step > i }">
                  <span class="qr013-wz-no">{{ wz.step > i ? "✓" : i + 1 }}</span>{{ s }}
                </li>
              </ol>
            </div>

            <!-- 지금 단계에서 할 일 (문장으로 안내) -->
            <div class="qr013-wz-ask">
              <p v-if="wzQ.lead" class="qr013-wz-lead">{{ wzQ.lead }}</p>
              <p class="qr013-wz-q">{{ wzQ.ask }}</p>
              <p v-if="wz.err" class="qr013-wz-err" role="alert">{{ wz.err }}</p>
              <p v-if="wzQ.note" class="qr013-wz-note">{{ wzQ.note }}</p>
            </div>

            <!-- 테이블 고르기 (테이블 QR 만들기 · 사용 중지 · 재발급 · 인쇄) -->
            <div v-if="wzShowSeatPick" class="qr013-wz-body qr013-wz-body--fill">
              <template v-if="wzPickItems.length">
                <div class="qr013-as-pickhead">
                  <span class="qr013-pick-count">
                    <template v-if="wz.task === 'first'">QR 을 만들 테이블 <b class="qr013-pick-n">{{ wz.pick.length }}개</b> · 뺀 테이블 <b class="qr013-pick-n qr013-pick-n--off">{{ wzPickItems.length - wz.pick.length }}개</b></template>
                    <template v-else>고른 것 <b class="qr013-pick-n">{{ wz.pick.length }}개</b> / 전체 {{ wzPickItems.length }}개</template>
                  </span>
                  <button data-qr-tip="보이는 것을 모두 체크합니다." type="button" class="qr013-mini-btn" @click="wz.pick = wzPickItems.map((x) => x.key)">전체 선택</button>
                  <button data-qr-tip="체크를 모두 뺍니다." type="button" class="qr013-mini-btn" @click="wz.pick = []">전체 해제</button>
                </div>
                <div class="qr013-seatgrp-wrap">
                  <div v-for="g in groupItems(wzPickItems)" :key="g.name" class="qr013-seatgrp">
                    <label
                      class="qr013-seatgrp-nm qr013-grp-chk"
                      :class="{ 'is-off': groupOn(g) === 0 }"
                      :data-qr-tip="`${g.name} 묶음 ${g.items.length}개를 한 번에 체크하거나 뺍니다.`">
                      <input type="checkbox" :checked="groupOn(g) === g.items.length" :indeterminate.prop="groupOn(g) > 0 && groupOn(g) < g.items.length" @change="toggleGroup(g, $event.target.checked)" />
                      <span>{{ g.name }}<small>{{ groupOn(g) }}/{{ g.items.length }}</small></span>
                    </label>
                    <div class="qr013-seatgrp-list">
                      <label v-for="x in g.items" :key="x.key" class="qr013-pick" :class="wz.pick.includes(x.key) ? 'qr013-pick--on' : 'qr013-pick--off'">
                        <input v-model="wz.pick" type="checkbox" :value="x.key" />
                        {{ x.name }}
                      </label>
                    </div>
                  </div>
                </div>
              </template>
              <p v-else class="qr013-wz-empty">{{ wzEmptyMsg }}</p>
              <label v-if="wz.task === 'first' && spareLeft > 0 && wz.pick.length" class="qr013-as-opt">
                <input v-model="wz.useSpare" type="checkbox" />
                보관 중인 여분 QR {{ spareLeft }}장을 먼저 붙임 (그 여분 QR 스티커를 해당 테이블에 붙임)
              </label>
            </div>

            <!-- 사용 중지 · 인쇄: 할 일 먼저 고르기 -->
            <div v-if="wz.task === 'use' && wz.step === 0" class="qr013-wz-body">
              <div class="qr013-wz-outs">
                <button data-qr-tip="다음 단계에서 막을 테이블을 고릅니다. 아직 바뀌지 않습니다." type="button" class="qr013-wz-out" @click="wzChoose('use', 0)"><b>사용 중지</b><small>이 테이블에서 QR 주문을 못 하게 막습니다</small></button>
                <button data-qr-tip="다음 단계에서 다시 열 테이블을 고릅니다. 아직 바뀌지 않습니다." type="button" class="qr013-wz-out" @click="wzChoose('use', 1)"><b>다시 사용</b><small>막아 둔 테이블에서 다시 QR 주문을 받습니다</small></button>
              </div>
            </div>
            <div v-if="wz.task === 'print' && wz.step === 0" class="qr013-wz-body">
              <div class="qr013-wz-outs">
                <button data-qr-tip="다음 단계에서 인쇄할 테이블 QR 을 고릅니다." type="button" class="qr013-wz-out" @click="wzChoose('kind', 'table')"><b>테이블 QR</b><small>테이블에 붙이는 QR</small></button>
                <button data-qr-tip="다음 단계에서 인쇄할 여분 QR 을 고릅니다." type="button" class="qr013-wz-out" @click="wzChoose('kind', 'spare')"><b>여분 QR</b><small>보관해 두는 예비 QR</small></button>
                <button data-qr-tip="다음 단계에서 테이블 QR 과 보관 중인 여분 QR 을 한꺼번에 고릅니다." type="button" class="qr013-wz-out" @click="wzChoose('kind', 'all')"><b>전체</b><small>테이블 QR + 여분 QR 한꺼번에</small></button>
              </div>
            </div>

            <!-- 여분 QR 만들기 ①: 장 수 -->
            <div v-if="wz.task === 'spare' && wz.step === 0" class="qr013-wz-body">
              <div class="qr013-wz-input">
                <input
                  v-model.number="wz.count"
                  class="qr013-wz-num"
                  :class="{ 'is-err': wz.err || wzCountErr }"
                  type="number"
                  min="1"
                  :max="spareLimit"
                  step="1"
                  aria-label="발급할 여분 QR 수"
                  @keydown.enter.prevent="wzNext" />
                <span>장</span>
                <span class="qr013-hint">1회 최대 {{ spareLimit }}장까지 발급할 수 있습니다.</span>
              </div>
              <p v-if="wzCountErr" class="qr013-as-err">{{ wzCountErr }}</p>
            </div>

            <!-- 여분 QR 만들기 ②: 이름 -->
            <div v-if="wz.task === 'spare' && wz.step === 1" class="qr013-wz-body">
              <div class="qr013-wz-input">
                <span>이름</span>
                <input v-model="wz.name" class="qr013-as-name qr013-wz-text" :class="{ 'is-err': wz.err || wzNameErr }" type="text" maxlength="20" placeholder="SP" aria-label="여분 QR명" @keydown.enter.prevent="wzNext" />
              </div>
              <div class="qr013-as-fmts" role="radiogroup" aria-label="번호 붙이는 방식">
                <label v-for="f in SPARE_NAME_FMTS" :key="f.code" class="qr013-as-fmt" :class="{ 'qr013-as-fmt--on': wz.fmt === f.code }">
                  <input v-model="wz.fmt" type="radio" :value="f.code" />
                  {{ spareNameOf(wzNameBase, f.code, 1) }}
                </label>
              </div>
              <p v-if="wzNameErr" class="qr013-as-err">{{ wzNameErr }}</p>
            </div>

            <!-- 여분 QR 메모 ①: 여분 QR 고르기 -->
            <div v-if="wz.task === 'memo' && wz.step === 0" class="qr013-wz-body">
              <div class="qr013-lk-spares">
                <button data-qr-tip="이 여분 QR 에 메모를 남깁니다." v-for="sp in spareRows" :key="sp.intSpareNo" type="button" class="qr013-lk-sp" @click="pickMemoSpare(sp)">
                  {{ sp.strSpareNo }}
                </button>
                <span v-if="!spareRows.length" class="qr013-wz-empty">여분 QR 이 없습니다. 「여분 QR 만들기」로 먼저 만들어 주세요.</span>
                <button v-if="!spareRows.length" type="button" class="pnc-sub-btn qr013-btn-reg" data-qr-tip="여분 QR 만들기로 바로 갑니다. 아직 아무것도 바뀌지 않습니다." @click="startTask('spare')">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
                  여분 QR 만들러 가기
                </button>
              </div>
            </div>
            <!-- 여분 QR 메모 ②: 메모 적기 -->
            <div v-if="wz.task === 'memo' && wz.step === 1" class="qr013-wz-body">
              <div class="qr013-wz-input">
                <input
                  v-model="wz.memo"
                  class="qr013-as-name qr013-wz-text qr013-wz-memo"
                  :class="{ 'is-err': wz.err || wzMemoErr }"
                  type="text"
                  maxlength="100"
                  placeholder="예: 3번 테이블 스티커 교체용"
                  aria-label="메모"
                  @keydown.enter.prevent="wzNext" />
                <span class="qr013-hint">{{ String(wz.memo || "").length }} / 100자</span>
              </div>
              <p v-if="wzMemoErr" class="qr013-as-err">{{ wzMemoErr }}</p>
            </div>

            <!-- 여분 QR 테이블에 붙이기 ①: 여분 QR 고르기 -->
            <div v-if="wz.task === 'link' && wz.step === 0" class="qr013-wz-body">
              <div class="qr013-lk-spares">
                <button data-qr-tip="이 여분 QR 을 테이블에 붙입니다. 다음 단계에서 테이블을 고릅니다." v-for="sp in linkFree" :key="sp.intSpareNo" type="button" class="qr013-lk-sp" @click="pickLinkSpare(sp)">
                  {{ sp.strSpareNo }}
                </button>
                <span v-if="!linkFree.length" class="qr013-wz-empty">보관 중인 여분 QR 이 없습니다. 「여분 QR 만들기」로 먼저 만들어 주세요.</span>
                <button v-if="!linkFree.length" type="button" class="pnc-sub-btn qr013-btn-reg" data-qr-tip="여분 QR 만들기로 바로 갑니다. 아직 아무것도 바뀌지 않습니다." @click="startTask('spare')">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
                  여분 QR 만들러 가기
                </button>
              </div>
              <div v-if="linkFree.length" class="qr013-wz-input">
                <span class="qr013-hint">스캐너가 있으면 여기를 누르고 스티커를 찍어도 됩니다.</span>
                <input
                  v-model="wz.scan"
                  class="qr013-as-name qr013-lk-scan"
                  placeholder="스티커 QR 스캔"
                  aria-label="스티커 QR 스캔"
                  @keydown.enter.prevent="onLinkScan" />
              </div>
            </div>

            <!-- 여분 QR 테이블에 붙이기 ②: 테이블 고르기 -->
            <div v-if="wz.task === 'link' && wz.step === 1" class="qr013-wz-body qr013-wz-body--fill">
              <div class="qr013-seatgrp-wrap">
                <div v-for="g in groupItems(linkSeatItems)" :key="g.name" class="qr013-seatgrp">
                  <div class="qr013-seatgrp-nm">{{ g.name }}</div>
                  <div class="qr013-seatgrp-list">
                    <button v-for="x in g.items" :key="x.key" type="button" class="qr013-seat" :class="{ 'qr013-seat--qr': x.t.strQrCode }" :data-qr-tip="x.t.strQrCode ? '지금 QR 이 붙어 있는 테이블입니다. 고르면 확인 단계에서 바꿀지 한 번 더 묻습니다.' : 'QR 이 없는 테이블입니다. 고르면 확인 단계로 넘어갑니다.'" @click="onSeat(x.t)">
                      {{ x.name }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 확인 단계 -->
            <div v-if="wzIsConfirm" class="qr013-wz-body">
              <ul class="qr013-wz-sum">
                <li v-for="(line, i) in wzSummary" :key="i" :class="{ 'is-warn': line.warn }">{{ line.text }}</li>
              </ul>
            </div>

            <!-- 인쇄·전달 단계 -->
            <div v-if="wzIsOutput" class="qr013-wz-body">
              <div class="qr013-wz-outs">
                <button data-qr-tip="인쇄 화면을 엽니다. QR 은 바뀌지 않습니다." type="button" class="qr013-wz-out qr013-wz-out--ico" @click="wzOutput('print')"><span class="qr013-out-ico qr013-out-ico--print" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M7 9V3.5h10V9M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17M7 14h10v6.5H7z"/></svg></span><b>인쇄</b><small>세움판·A4 스티커로 바로 인쇄</small></button>
                <button data-qr-tip="PNG 그림 파일로 내려받습니다. QR 은 바뀌지 않습니다." type="button" class="qr013-wz-out qr013-wz-out--ico" @click="wzOutput('png')"><span class="qr013-out-ico qr013-out-ico--png" aria-hidden="true"><svg viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" x="3.5" y="3.5" width="17" height="17" rx="2"/><circle fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" cx="9" cy="9" r="1.6"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m20.5 15-4.5-4.5L5.5 20.5"/></svg></span><b>PNG ZIP</b><small>QR 이미지 파일 (제작처 전달용)</small></button>
                <button data-qr-tip="SVG 그림 파일로 내려받습니다. QR 은 바뀌지 않습니다." type="button" class="qr013-wz-out qr013-wz-out--ico" @click="wzOutput('svg')"><span class="qr013-out-ico qr013-out-ico--svg" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 19.5 19.5 12l2 2-7.5 7.5zM18 13l-1.5-7.5L3 2.5l3 13.5L13.5 18zM3 2.5l7.6 7.6"/><circle fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" cx="11" cy="11" r="1.8"/></svg></span><b>SVG ZIP</b><small>크게 키워도 깨지지 않는 이미지</small></button>
                <button data-qr-tip="매장·테이블·QR 주소·QR 이미지를 엑셀로 내려받습니다. QR 은 바뀌지 않습니다." type="button" class="qr013-wz-out qr013-wz-out--ico" @click="wzOutput('excel')"><span class="qr013-out-ico qr013-out-ico--excel" aria-hidden="true"><svg viewBox="0 0 24 24"><rect fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" x="3.5" y="3.5" width="17" height="17" rx="2"/><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M3.5 9h17M3.5 14.5h17M9.5 9v11.5"/></svg></span><b>엑셀</b><small>QR 주소·QR 이미지 목록 (대소문자 그대로 쓰게 안내)</small></button>
              </div>
            </div>

            <!-- 아래 버튼 -->
            <div class="qr013-wz-foot">
              <button data-qr-tip="앞 단계로 돌아가 다시 고릅니다. 아무것도 바뀌지 않습니다." v-if="wz.step > 0 && !wzIsOutput" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="wz.step -= 1">← 이전</button>
              <span class="qr013-wz-gap"></span>
              <button v-if="wzIsConfirm" type="button" class="pnc-sub-btn qr013-btn-reg qr013-wz-next" data-qr-tip="위에 보이는 내용대로 실제로 반영합니다." @click="wzDo">{{ wzTask.doLabel }}</button>
              <button data-qr-tip="다음 단계로 갑니다. 아직 아무것도 바뀌지 않습니다." v-else-if="!wzIsOutput && !wzNoChoice" type="button" class="pnc-sub-btn qr013-btn-reg qr013-wz-next" @click="wzNext">다음 →</button>
              <button data-qr-tip="작업을 마치고 닫습니다." v-else type="button" class="pnc-sub-btn qr013-wz-next" @click="closeWz">끝내기</button>
            </div>
          </template>
        </div>
        <div class="qr013-resize" @mousedown.stop="wzPop.startResize"></div>
      </div>
    </div>
  </Teleport>

  <!-- 전체 보기 (QR 카드) -->
  <Teleport to="body">
    <div v-if="cardsOpen" class="qr013-backdrop" @mousedown.self.prevent>
      <div class="qr013-pop" role="dialog" aria-modal="true" aria-label="QR 전체보기" :style="cardsPop.style" @mousedown.stop>
        <div class="qr013-pop-head" @mousedown="cardsPop.startDrag">
          <h2 class="qr013-pop-title">QR 전체보기 ({{ cards.length }}개) · {{ loadedStore.nm }}</h2>
          <div class="qr013-pop-actions" @mousedown.stop>
            <button data-qr-tip="닫습니다." type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="cardsOpen = false">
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
            <button data-qr-tip="프린터로 보냅니다. QR 은 바뀌지 않습니다." type="button" class="pnc-sub-btn" @click="runPrint">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 6V2.5h7V6M4.5 11.5H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-1.5" fill="none" stroke="currentColor" stroke-width="1.3" /><rect x="4.5" y="9" width="7" height="4.5" fill="none" stroke="currentColor" stroke-width="1.3" /></svg>
              인쇄
            </button>
            <button data-qr-tip="인쇄하지 않고 닫습니다." type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="printOpen = false">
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
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";
import QRCode from "qrcode";
import JSZip from "jszip";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import Realgrid from "@/components/realgrid.vue";
import { rgGetInstance } from "@/components/realgridInstanceRegistry";
import { insertPageLog } from "@/customFunc/customFunc";
import { useFloatPopup } from "@/utils/floatPopup";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { qrAssignQr, qrGetPrintConfig, qrGetTableList, qrImageUrl, qrIssueTableQr, qrLinkSpares, qrSaveSpareMemo, qrSetTableUse } from "@/api/qrorder";

const store = useStore();
onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

/* ---------- 버튼 설명 (2026-12-31): 무슨 버튼인지 마우스를 올리면 바로 알려 줌 ---------- */
const tip = reactive({ text: "", x: 0, y: 0 });
const onTipOver = (e) => {
  const el = e.target && e.target.closest ? e.target.closest("[data-qr-tip]") : null;
  if (!el) {
    tip.text = "";
    return;
  }
  const r = el.getBoundingClientRect();
  const w = 300;
  tip.x = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  tip.y = r.bottom + 8 + 80 > window.innerHeight ? Math.max(8, r.top - 8 - 64) : r.bottom + 8;
  tip.text = el.getAttribute("data-qr-tip") || "";
};
const hideTip = () => {
  tip.text = "";
};
onMounted(() => {
  document.addEventListener("mouseover", onTipOver);
  document.addEventListener("mousedown", hideTip, true);
});
onBeforeUnmount(() => {
  document.removeEventListener("mouseover", onTipOver);
  document.removeEventListener("mousedown", hideTip, true);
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
/** 짧은 알림: 오른쪽 위에 잠깐 떴다 사라짐 (주소 복사 등) */
const toast = (text) => Swal.fire({ toast: true, position: "top-end", icon: "success", title: text, showConfirmButton: false, timer: 1600, timerProgressBar: true });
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
const keyLayout = ref(true); // false = 이 매장 POS 키 배치 자료가 QR DB 에 없어 테이블 전체를 보여 줌
const keyword = ref("");
const onKeyword = (e) => {
  keyword.value = e.target.value;
};
/** POS 배치: 배치된 테이블 = POS 테이블 화면에 키로 배치된 테이블 (기본, QR 대상), 배치 안 된 테이블 = 그 밖 */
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

/* ---------- 발급 규칙 (등록·변경은 모두 [QR 작업 선택] 도우미에서, 2026-12-31) ---------- */
// 여분 QR: 1회 최대 = 테이블 수의 30% 올림 (2026-12-31 변경: 보관 합계 한도 → 1회 한도). 기본값 0장
// 여분 QR명: 이름(기본 SP) + 번호 방식. 번호는 같은 이름·방식의 마지막 번호 다음부터 (서버와 같은 규칙)
const SPARE_NAME_FMTS = [
  { code: "N", sep: "", width: 2 },
  { code: "D", sep: "-", width: 2 },
  { code: "U", sep: "_", width: 2 },
  { code: "D3", sep: "-", width: 3 },
];
const spareFmtOf = (code) => SPARE_NAME_FMTS.find((f) => f.code === code) || SPARE_NAME_FMTS[1];
const spareNameOf = (base, code, no) => {
  const f = spareFmtOf(code);
  return `${base}${f.sep}${String(no).padStart(f.width, "0")}`;
};
const escRe = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** QR 이 없는 QR 대상 테이블 (POS 좌석 화면에 배치, 테이블명 있음) */
const todoTables = computed(() =>
  tables.value.filter((t) => Number(t.blnPlaced) && !t.strQrCode && !Number(t.blnSrcMissing) && String(t.strTableName || "").trim() !== "" && Number(t.lngTableCode) <= 9999)
);
/* ---------- QR 작업 도우미 (2026-12-31): 「원하시는 작업을 선택해 주세요」 → 단계별로 따라가며 진행 ---------- */
// 기존에 발급된 테이블 QR 은 사용자가 「재발급」 또는 「여분 QR 테이블에 붙이기」에서 확인했을 때만 바뀜
// (테이블 QR 만들기 = QR 없는 테이블만, 여분 QR 만들기 = 테이블과 상관없음)
const WZ_TASKS = [
  { id: "first", mark: "+", tone: "reg", title: "테이블 QR 만들기", when: "매장에 처음 QR 을 만들 때, 새 테이블이 생겼을 때 (QR 없는 테이블만, extra·대기 테이블은 빼고)", steps: ["테이블 고르기", "확인", "인쇄·전달"], confirmStep: 1, outStep: 2, doLabel: "배정" },
  { id: "spare", mark: "+", tone: "reg", title: "여분 QR 만들기", when: "스티커가 망가지거나 없어질 때를 대비해 예비 스티커를 미리 만들 때", steps: ["몇 장", "이름", "확인", "인쇄·전달"], confirmStep: 2, outStep: 3, doLabel: "발급" },
  { id: "link", mark: "⇄", tone: "sel", title: "여분 QR 테이블에 붙이기", when: "망가지거나 없어진 스티커를 여분 스티커로 바꿀 때, QR 없는 테이블에 여분을 쓸 때", steps: ["여분 QR 고르기", "테이블 고르기", "확인"], confirmStep: 2, outStep: -1, doLabel: "저장" },
  { id: "print", mark: "▤", tone: "info", title: "QR 인쇄·제작처에 넘기기", when: "스티커를 직접 인쇄하거나, 제작 업체에 QR 이미지·주소를 넘길 때", steps: ["무엇을", "고르기", "인쇄·전달"], confirmStep: -1, outStep: 2, doLabel: "" },
  { id: "use", mark: "‖", tone: "stop", title: "테이블 QR 사용 중지 · 다시 사용", when: "테이블을 없애거나 잠시 QR 주문을 막을 때 (QR 주소는 그대로, 언제든 되돌림)", steps: ["할 일", "테이블 고르기", "확인"], confirmStep: 2, outStep: -1, doLabel: "사용 중지" },
  { id: "memo", mark: "✎", tone: "info", title: "여분 QR 메모 남기기", when: "여분 QR 을 어디에 두었는지, 무엇에 쓸지 적어 둘 때", steps: ["여분 QR 고르기", "메모 적기", "확인"], confirmStep: 2, outStep: -1, doLabel: "저장" },
  { id: "reissue", mark: "↻", tone: "warn", title: "QR 주소 바꾸기 (재발급)", when: "QR 사진이 퍼져 매장 밖에서 주문될 우려가 있을 때만 (기존 스티커는 바로 못 씀)", steps: ["테이블 고르기", "확인", "인쇄·전달"], confirmStep: 1, outStep: 2, doLabel: "재발급" },
];
const wz = reactive({
  open: false, task: "", step: 0, pick: [], useSpare: true, use: 0, kind: "table",
  count: 1, name: "SP", fmt: "D", scan: "", sel: 0, pairs: [], out: [], result: "", err: "", memo: "",
});
const wzPop = useFloatPopup({ width: 960, height: 860, minWidth: 600, minHeight: 440, maxHeightRatio: 0.94 });
watch(() => wz.open, (v) => v && wzPop.place());
const wzTask = computed(() => {
  const k = WZ_TASKS.find((x) => x.id === wz.task) || WZ_TASKS[0];
  return k.id === "use" ? { ...k, doLabel: wz.use ? "다시 사용" : "사용 중지" } : k;
});
const wzIsConfirm = computed(() => !!wz.task && wz.step === wzTask.value.confirmStep);
const wzIsOutput = computed(() => !!wz.task && wz.step === wzTask.value.outStep);
/** 테이블(대상) 고르는 단계: 테이블 QR 만들기·재발급은 첫 단계, 사용 중지·인쇄는 할 일을 먼저 고른 뒤 */
/** 고를 여분 QR 이 하나도 없는 단계: [다음] 대신 「여분 QR 만들러 가기」만 보임 */
const wzNoChoice = computed(() => wz.step === 0 && ((wz.task === "link" && !linkFree.value.length) || (wz.task === "memo" && !spareRows.value.length)));
const wzShowSeatPick = computed(() => (["first", "reissue"].includes(wz.task) && wz.step === 0) || (["use", "print"].includes(wz.task) && wz.step === 1));

/** 테이블 한 칸 (고르기·짝짓기 공통). 묶음 = POS 좌석 화면 이름 */
const seatItem = (t) => ({
  key: Number(t.lngTableCode),
  name: t.strTableName || `테이블 ${t.lngTableCode}`,
  group: (t.screens && t.screens[0] && t.screens[0].name) || "화면에 배치 안 된 테이블",
  t,
});
const groupItems = (list) => {
  const m = new Map();
  for (const x of list) {
    if (!m.has(x.group)) m.set(x.group, []);
    m.get(x.group).push(x);
  }
  return [...m].map(([name, items]) => ({ name, items }));
};
/** 묶음(화면) 안에서 체크된 수 */
const groupOn = (g) => g.items.filter((x) => wz.pick.includes(x.key)).length;
/** 묶음 통째로 체크·해제 (예: 포장·배달 화면 전체 빼기) */
const toggleGroup = (g, on) => {
  const keys = g.items.map((x) => x.key);
  const rest = wz.pick.filter((k) => !keys.includes(k));
  wz.pick = on ? [...rest, ...keys] : rest;
};
const okSeat = (t) => String(t.strTableName || "").trim() !== "" && !Number(t.blnSrcMissing) && Number(t.lngTableCode) <= 9999;
const wzPickItems = computed(() => {
  if (wz.task === "first") return todoTables.value.map(seatItem);
  if (wz.task === "use") return tables.value.filter((t) => t.strQrCode && Number(t.blnUse) === (wz.use ? 0 : 1)).map(seatItem);
  if (wz.task === "reissue") return tables.value.filter((t) => t.strQrCode && okSeat(t)).map(seatItem);
  if (wz.task === "print") {
    const spareList = spares.value
      .filter((sp) => !sp.lngTableCode)
      .sort((a, b) => a.intSpareNo - b.intSpareNo)
      .map((sp) => ({ key: `sp_${sp.intSpareNo}`, name: sp.strSpareNo, group: "보관 중인 여분 QR", sp }));
    const tableList = tables.value.filter((t) => t.strUrl).map(seatItem);
    if (wz.kind === "spare") return spareList;
    if (wz.kind === "all") return [...tableList, ...spareList];
    return tableList;
  }
  return [];
});
/** 지금 단계에서 묻는 말: lead(무엇을 하는지) · ask(지금 할 일) · note(덧붙임) */
const wzQ = computed(() => {
  const t = wz.task;
  const st = wz.step;
  if (wzIsOutput.value) return { lead: wz.result, ask: "스티커를 만들 방법을 골라 주세요.", note: `대상 ${wz.out.length}개` };
  if (wzIsConfirm.value) {
    if (t === "spare") return { lead: "", ask: `총 ${Number(wz.count)}개의 여분 QR 을 생성합니다.`, note: `맞으면 [${wzTask.value.doLabel}]을 눌러 주세요.` };
    return { lead: "아래 내용으로 진행합니다.", ask: `맞으면 [${wzTask.value.doLabel}]을 눌러 주세요.`, note: "" };
  }
  if (t === "spare" && st === 0) {
    return { lead: "여분 QR 을 발급합니다.", ask: "발급할 여분 QR 수를 입력해 주세요.", note: "추후에 매칭된 테이블 QR 이 있을 경우 이 여분 QR 로 대체하여 사용이 가능합니다." };
  }
  if (t === "spare" && st === 1) {
    return {
      lead: `여분 QR ${Number(wz.count)}장의 이름을 정합니다.`,
      ask: `QR 이름은 ${sparePreviewOf(wzNameBase.value, wz.fmt, 1)} 형태로 생성합니다.`,
      note: "스티커에 찍히는 이름입니다. (실제 테이블 이름이 아님) 바꾸려면 이름을 고치거나 번호 모양을 골라 주세요.",
    };
  }
  if (t === "first") return { lead: "테이블에 QR 을 새로 만듭니다.", ask: "QR 을 만들 테이블을 골라 주세요.", note: "QR 이 없는 테이블만 보입니다. extra·대기 테이블처럼 QR 이 필요 없는 테이블은 체크를 빼 주세요. 이미 QR 이 있는 테이블은 바뀌지 않습니다." };
  if (t === "link" && st === 0) return { lead: "여분 QR 을 테이블에 붙입니다.", ask: "붙일 여분 QR 을 골라 주세요.", note: "스티커에 찍힌 이름을 누르면 됩니다." };
  if (t === "link") return { lead: `${linkSpareName.value} 을(를) 붙입니다.`, ask: "어느 테이블에 붙일까요?", note: "초록색 테이블은 지금 QR 이 붙어 있는 테이블입니다. 고르면 그 QR 대신 이 여분 QR 을 씁니다." };
  if (t === "memo" && st === 0) return { lead: "여분 QR 에 메모를 남깁니다.", ask: "메모를 남길 여분 QR 을 골라 주세요.", note: "" };
  if (t === "memo") return { lead: `${(memoSpare.value || {}).strSpareNo || ""} 에 메모를 남깁니다.`, ask: "메모를 적어 주세요.", note: "비우고 저장하면 메모가 지워집니다. 100자까지 적을 수 있습니다." };
  if (t === "print" && st === 0) return { lead: "QR 을 인쇄하거나 제작처에 넘깁니다.", ask: "무엇을 인쇄할까요?", note: "" };
  if (t === "print") return { lead: wz.kind === "spare" ? "여분 QR 을 인쇄합니다." : wz.kind === "all" ? "테이블 QR 과 여분 QR 을 함께 인쇄합니다." : "테이블 QR 을 인쇄합니다.", ask: "인쇄할 QR 을 골라 주세요.", note: "아무것도 고르지 않으면 전체를 인쇄합니다." };
  if (t === "use" && st === 0) return { lead: "테이블 QR 을 막거나 다시 엽니다.", ask: "무엇을 할까요?", note: "" };
  if (t === "use") {
    return wz.use
      ? { lead: "사용 중지한 테이블 QR 을 다시 씁니다.", ask: "다시 QR 주문을 받을 테이블을 골라 주세요.", note: "" }
      : { lead: "테이블 QR 을 사용 중지합니다.", ask: "QR 주문을 막을 테이블을 골라 주세요.", note: "QR 주소는 그대로라 나중에 「다시 사용」으로 되돌릴 수 있습니다." };
  }
  if (t === "reissue") return { lead: "테이블 QR 주소를 바꿉니다. (재발급)", ask: "QR 주소를 바꿀 테이블을 골라 주세요.", note: "스티커만 망가졌다면 재발급 대신 「여분 QR 테이블에 붙이기」를 써 주세요." };
  return { lead: "", ask: "", note: "" };
});
const wzEmptyMsg = computed(() => {
  if (wz.task === "first") return "QR 이 없는 테이블이 없습니다. 모든 테이블에 QR 이 있습니다.";
  if (wz.task === "use") return wz.use ? "사용 중지된 테이블이 없습니다." : "사용 중인 테이블 QR 이 없습니다.";
  if (wz.task === "print" && wz.kind === "spare") return "보관 중인 여분 QR 이 없습니다.";
  if (wz.task === "print" && wz.kind === "all") return "인쇄할 QR 이 없습니다. 「테이블 QR 만들기」나 「여분 QR 만들기」를 먼저 해 주세요.";
  return "QR 이 있는 테이블이 없습니다. 「테이블 QR 만들기」를 먼저 해 주세요.";
});

/* 여분 QR 만들기 */
const wzNameBase = computed(() => String(wz.name ?? "").trim() || "SP");
const wzCountErr = computed(() => {
  const n = wz.count;
  if (n === "" || !Number.isInteger(Number(n)) || Number(n) < 1) return "1 이상 숫자로 넣어 주세요.";
  if (Number(n) > spareLimit.value) return `여분 QR 은 1회 최대 ${spareLimit.value}장까지 발급할 수 있습니다.`;
  return "";
});
const wzNameErr = computed(() =>
  /^[가-힣A-Za-z0-9 _-]{1,20}$/.test(wzNameBase.value) ? "" : "이름은 한글·영문·숫자·공백·-·_ 로 20자까지 넣어 주세요."
);

/* 여분 QR 테이블에 붙이기 */
const linkFree = computed(() =>
  spares.value
    .filter((sp) => !sp.lngTableCode && !wz.pairs.some((p) => p.spareNo === sp.intSpareNo))
    .sort((a, b) => a.intSpareNo - b.intSpareNo)
);
const linkSeatItems = computed(() => tables.value.filter(okSeat).map(seatItem));
const linkSpareName = computed(() => (spares.value.find((x) => x.intSpareNo === wz.sel) || {}).strSpareNo || "");
/** ① 여분 QR 을 누르면 바로 ② 테이블 고르기로 */
const pickLinkSpare = (sp) => {
  wz.sel = sp.intSpareNo;
  wz.scan = "";
  wz.pairs = [];
  wz.step = 1;
};
const onLinkScan = () => {
  const v = String(wz.scan || "").trim();
  if (!v) return;
  const m = v.match(/\/t\/([A-Za-z0-9]{4,16})/);
  const code = m ? m[1] : v;
  const sp = spares.value.find((x) => x.strQrCode === code || String(x.strSpareNo).toLowerCase() === v.toLowerCase());
  if (!sp) {
    wz.scan = "";
    return wzFail(`「${v}」 은(는) 이 매장의 여분 QR 이 아닙니다. 다시 찍어 주세요.`);
  }
  if (sp.lngTableCode) {
    wz.scan = "";
    return wzFail(`${sp.strSpareNo} 은(는) 이미 테이블에 붙어 있습니다. 다른 여분 QR 을 골라 주세요.`);
  }
  pickLinkSpare(sp);
};
/** ② 테이블을 누르면 바로 확인 단계로 */
const onSeat = (t) => {
  const sp = spares.value.find((x) => x.intSpareNo === wz.sel);
  if (!sp) {
    wz.step = 0;
    return wzFail("먼저 붙일 여분 QR 을 골라 주세요.");
  }
  wz.pairs = [{ spareNo: sp.intSpareNo, strSpareNo: sp.strSpareNo, tableCode: Number(t.lngTableCode), label: tableLabel(t), hasQr: !!t.strQrCode }];
  wz.step = 2;
};
/** 사용 중지·인쇄 첫 단계: 할 일을 누르면 바로 다음 단계로 */
const wzChoose = (what, v) => {
  if (what === "use") wz.use = v;
  else wz.kind = v;
  wz.pick = [];
  wz.step = 1;
};

/* 여분 QR 메모 */
const memoSpare = computed(() => spares.value.find((x) => x.intSpareNo === wz.sel) || null);
const pickMemoSpare = (sp) => {
  wz.sel = sp.intSpareNo;
  wz.memo = sp.strMemo || "";
  wz.step = 1;
};
const wzMemoErr = computed(() => (String(wz.memo || "").trim().length > 100 ? "메모는 100자까지 넣을 수 있습니다." : ""));

/** 잘못 넣었을 때: 이 단계에 머물며 빨간 글씨로 알려 주고 입력칸에 커서를 둠 */
const wzFail = async (msg) => {
  wz.err = msg;
  await nextTick();
  const el = document.querySelector(".qr013-wz .qr013-wz-body input:not([type=checkbox]):not([type=radio])");
  if (el) {
    el.focus();
    if (el.select) el.select();
  }
  return false;
};
// 단계를 옮기거나 다시 입력하면 안내를 지움
watch(
  () => [wz.task, wz.step, wz.count, wz.name, wz.fmt, wz.memo, wz.pick.length, wz.pairs.length, wz.sel],
  () => {
    wz.err = "";
  }
);
/** 서버가 거절하면 고칠 단계로 돌아가 알려 줌 */
const wzBackWith = (msg) => {
  const t = wz.task;
  let to = 0;
  if (t === "spare") to = /이름/.test(msg) ? 1 : 0;
  else if (t === "link") to = /테이블/.test(msg) ? 1 : 0;
  else if (t === "memo") to = 1;
  else if (t === "use") to = 1;
  wz.step = to;
  nextTick(() => wzFail(`${msg} 다시 입력해 주세요.`));
};

/* 단계 이동 */
const openWz = async (task) => {
  if (!(storeCd.value > 0)) return warn("먼저 매장을 선택하고 [조회]한 후, 필요하신 작업이 있으시면 [QR 작업 선택] 버튼을 눌러 주세요.");
  if (!(await needLoaded())) return;
  wz.task = "";
  wz.open = true;
  if (task) startTask(task);
};
const startTask = (id) => {
  Object.assign(wz, { task: id, step: 0, pick: [], useSpare: true, use: 0, kind: tab.value === "spare" ? "spare" : "table", count: 1, name: "SP", fmt: "U", scan: "", sel: 0, pairs: [], out: [], result: "", err: "", memo: "" });
  if (id === "first") wz.pick = todoTables.value.map((t) => Number(t.lngTableCode));
};
const wzBackToTasks = () => {
  wz.task = "";
  wz.step = 0;
};
const closeWz = () => {
  wz.open = false;
};
const pickedTables = () => {
  const set = new Set(wz.pick);
  return tables.value.filter((t) => set.has(Number(t.lngTableCode)));
};
/** 확인 단계: 테이블 이름은 3개만 보이고 나머지는 "외 N개 테이블" */
const namesOf = (list, fn) => list.slice(0, 3).map(fn).join(", ") + (list.length > 3 ? ` 외 ${list.length - 3}개 테이블` : "");
const wzNext = () => {
  if (wz.task === "print") {
    const set = new Set(wz.pick);
    const items = wz.pick.length ? wzPickItems.value.filter((x) => set.has(x.key)) : wzPickItems.value;
    if (!items.length) return wzFail(wzEmptyMsg.value);
    wz.out = items.map((x) => (x.sp ? spareItem(x.sp) : x.t));
    wz.result = "";
    wz.step = wzTask.value.outStep;
    return;
  }
  if (wz.task === "spare") {
    if (wz.step === 0 && wzCountErr.value) return wzFail(wzCountErr.value);
    if (wz.step === 1 && wzNameErr.value) return wzFail(wzNameErr.value);
  } else if (wz.task === "link") {
    if (wz.step === 0) return wzFail("붙일 여분 QR 을 눌러 주세요.");
    if (!wz.pairs.length) return wzFail("테이블을 눌러 주세요.");
  } else if (wz.task === "memo") {
    if (wz.step === 0) return wzFail("메모를 남길 여분 QR 을 눌러 주세요.");
    if (wzMemoErr.value) return wzFail(wzMemoErr.value);
    if (String(wz.memo || "").trim() === String((memoSpare.value || {}).strMemo || "")) return wzFail("메모가 바뀌지 않았습니다. 고칠 내용을 적어 주세요.");
  } else if (wz.task === "use" && wz.step === 0) {
    return wzFail("위에서 할 일을 눌러 주세요.");
  } else if (!wz.pick.length) {
    return wzFail(wzPickItems.value.length ? "테이블을 하나 이상 체크해 주세요." : wzEmptyMsg.value);
  }
  wz.step += 1;
};
const sparePreviewOf = (base, fmtCode, n) => {
  const f = spareFmtOf(fmtCode);
  const re = new RegExp(`^${escRe(base)}${escRe(f.sep)}(\\d+)$`, "i");
  const used = new Set(spares.value.map((sp) => String(sp.strSpareNo).toLowerCase()));
  const last = spares.value.reduce((m, sp) => {
    const hit = re.exec(String(sp.strSpareNo));
    return hit ? Math.max(m, Number(hit[1])) : m;
  }, 0);
  const names = [];
  for (let no = last + 1; names.length < n; no++) {
    const nm = spareNameOf(base, f.code, no);
    if (!used.has(nm.toLowerCase())) names.push(nm);
  }
  return n === 1 ? names[0] : `${names[0]} ~ ${names[names.length - 1]}`;
};
const wzSummary = computed(() => {
  const out = [];
  if (wz.task === "first") {
    const list = pickedTables();
    out.push({ text: `QR 이 없는 테이블 ${list.length}개에 QR 을 새로 만듭니다.` });
    out.push({ text: `테이블: ${namesOf(list, tableLabel)}` });
    if (wz.useSpare && spareLeft.value > 0) out.push({ text: `보관 중인 여분 QR ${Math.min(spareLeft.value, list.length)}장을 먼저 붙입니다. 배정 뒤 어느 스티커를 어느 테이블에 붙일지 알려 드립니다.` });
    out.push({ text: "이미 QR 이 있는 테이블은 바뀌지 않습니다." });
  } else if (wz.task === "spare") {
    out.push({ text: `QR 이름은 ${sparePreviewOf(wzNameBase.value, wz.fmt, Number(wz.count))} 로 생성합니다. (실제 테이블 이름이 아님)` });
    out.push({ text: "추후에 매칭된 테이블 QR 이 있을 경우 이 여분 QR 로 대체하여 사용이 가능합니다." });
    out.push({ text: "지금 테이블에 붙어 있는 QR 은 바뀌지 않습니다." });
  } else if (wz.task === "link") {
    for (const p of wz.pairs) {
      out.push({ text: `${p.strSpareNo} 을(를) ${p.label} 테이블에 붙입니다.` });
      out.push(p.hasQr
        ? { warn: true, text: "이 테이블에 붙어 있던 QR 은 더 이상 쓸 수 없습니다. 예전 스티커는 떼어 주세요." }
        : { text: "이 테이블은 QR 이 없어서 바로 연결됩니다." });
    }
  } else if (wz.task === "memo") {
    const sp = memoSpare.value || {};
    const m = String(wz.memo || "").trim();
    out.push({ text: `${sp.strSpareNo} 의 메모를 ${m ? `「${m}」(으)로` : "지워서 비워"} 둡니다.` });
    if (sp.strMemo) out.push({ text: `지금 메모: 「${sp.strMemo}」` });
  } else if (wz.task === "use") {
    const list = pickedTables();
    out.push({ text: `${list.length}개 테이블을 ${wz.use ? "다시 사용" : "사용 중지"}합니다: ${namesOf(list, tableLabel)}` });
    out.push({ text: wz.use ? "QR 주소는 그대로이고, 붙어 있는 스티커로 다시 주문할 수 있습니다." : "새로 들어오는 손님은 주문할 수 없고, 이미 주문 중인 손님은 계속 주문할 수 있습니다. QR 주소는 그대로입니다." });
  } else if (wz.task === "reissue") {
    const list = pickedTables();
    out.push({ text: `테이블: ${namesOf(list, tableLabel)}` });
    out.push({ warn: true, text: `${list.length}개 테이블의 QR 주소가 바뀝니다. 지금 붙어 있는 스티커는 바로 못 쓰고, 새 스티커를 인쇄해 바꿔 붙여야 합니다.` });
    out.push({ text: "바뀌기 전 주소는 다른 매장·테이블에 다시 쓰이지 않습니다." });
  }
  return out;
});
const wzDo = async () => {
  const g = groupCd.value;
  const s = storeCd.value;
  if (wz.task === "first") {
    const codes = [...wz.pick];
    const useSpare = wz.useSpare && spareLeft.value > 0;
    const res = await run(() => qrAssignQr(g, s, 0, useSpare, null, codes));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    const d = dataOf(res);
    await loadTables();
    const set = new Set(codes);
    wz.out = tables.value.filter((t) => set.has(Number(t.lngTableCode)) && t.strUrl);
    const linked = Array.isArray(d.linked) ? d.linked : [];
    const lab = (code) => tableLabel(tables.value.find((x) => Number(x.lngTableCode) === Number(code)) || { lngTableCode: code });
    wz.result =
      `테이블 ${d.mapped || 0}개에 QR 을 만들었습니다.` +
      (linked.length ? ` 여분 스티커를 붙일 테이블: ${linked.map((x) => `${x.strSpareNo} → ${lab(x.lngTableCode)}`).join(", ")}` : "");
    wz.step = wzTask.value.outStep;
  } else if (wz.task === "spare") {
    const res = await run(() => qrAssignQr(g, s, Number(wz.count), false, { name: wzNameBase.value, fmt: wz.fmt }, []));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    const d = dataOf(res);
    await loadTables();
    const nos = new Set((Array.isArray(d.spareNos) ? d.spareNos : []).map(Number));
    wz.out = spares.value.filter((sp) => nos.has(Number(sp.intSpareNo))).map(spareItem);
    wz.result = `여분 QR ${d.spareMade || 0}장을 만들었습니다. (보관 ${d.spareLeft || 0}장)`;
    wz.step = wzTask.value.outStep;
  } else if (wz.task === "link") {
    const links = wz.pairs.map((p) => ({ spareNo: p.spareNo, tableCode: p.tableCode, replace: p.hasQr ? 1 : 0 }));
    const res = await run(() => qrLinkSpares(g, s, links));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    await loadTables();
    const p0 = wz.pairs[0];
    const more = linkFree.value.length > 0;
    const r = await Swal.fire({
      icon: "success",
      title: "완료",
      text: `${p0.strSpareNo} 을(를) ${p0.label} 테이블에 붙였습니다.${more ? " 하나 더 붙일까요?" : ""}`,
      showCancelButton: more,
      confirmButtonText: more ? "하나 더" : "확인",
      cancelButtonText: "끝내기",
    });
    if (more && r.isConfirmed) startTask("link");
    else closeWz();
  } else if (wz.task === "memo") {
    const sp = memoSpare.value;
    if (!sp) return wzBackWith("여분 QR 을 찾지 못했습니다.");
    const res = await run(() => qrSaveSpareMemo(g, s, sp.intSpareNo, String(wz.memo || "").trim()));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    await loadTables();
    closeWz();
    done(`${sp.strSpareNo} 메모를 저장했습니다.`);
  } else if (wz.task === "use") {
    const codes = pickedTables().map((t) => t.lngTableCode);
    const res = await run(() => qrSetTableUse(g, s, codes, wz.use ? 1 : 0));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    await loadTables();
    closeWz();
    done(`${dataOf(res).changed || 0}개 테이블을 ${wz.use ? "다시 사용으로" : "사용 중지로"} 바꿨습니다.`);
  } else if (wz.task === "reissue") {
    const codes = pickedTables().map((t) => t.lngTableCode);
    const res = await run(() => qrIssueTableQr(g, s, codes, "reissue"));
    if (!res) return;
    if (!isOk(res)) return wzBackWith(msgOf(res));
    await loadTables();
    const set = new Set(codes.map(Number));
    wz.out = tables.value.filter((t) => set.has(Number(t.lngTableCode)) && t.strUrl);
    wz.result = `${dataOf(res).issued || 0}개 테이블의 QR 주소를 바꿨습니다. 새 스티커를 인쇄해 바꿔 붙여 주세요.`;
    wz.step = wzTask.value.outStep;
  }
};
/** 인쇄·전달: 도우미가 고른 대상만 (화면 체크와 상관없이) */
const outOverride = ref(null);
const withOut = async (list, fn) => {
  outOverride.value = list;
  try {
    await fn();
  } finally {
    outOverride.value = null;
  }
};
const wzOutput = async (type) => {
  if (!wz.out.length) return warn("대상이 없습니다.");
  const list = [...wz.out];
  if (type === "print") {
    closeWz();
    await withOut(list, openPrint);
  } else if (type === "png" || type === "svg") {
    await withOut(list, () => downloadZip(type));
  } else {
    await writeQrExcel({
      title: `QR 주소 목록 · ${loadedStore.value.nm}`,
      sub: `조회 일시: ${nowText()} · 총 ${list.length}개 · ${XL_NOTE}`,
      cols: QR_SEND_COLS,
      rows: list.map(qrSendRow),
      sheet: "QR 주소",
      file: `QR주소_${storeFileName()}_${today()}.xlsx`,
    });
  }
};

/** 인쇄·내려받기 대상: 체크한 테이블 (없으면 QR 있는 테이블 전체) */
const outputTargets = () => {
  if (outOverride.value) return outOverride.value; // 작업 도우미 「인쇄·전달」 단계
  if (tab.value === "spare") {
    const set = new Set(spareChecked.value);
    const base = spareChecked.value.length ? spareRows.value.filter((sp) => set.has(sp.intSpareNo)) : spareRows.value.filter((sp) => !sp.lngTableCode);
    return base.map(spareItem);
  }
  const base = checked.value.length ? checkedTables() : viewList.value;
  return base.filter((t) => t.strUrl);
};
const noOutputMsg = () =>
  tab.value === "spare" ? "보관 중인 여분 QR 이 없습니다. [QR 작업 선택] → 「여분 QR 만들기」로 만들 수 있습니다." : "QR 이 있는 테이블이 없습니다. [QR 작업 선택] → 「테이블 QR 만들기」를 먼저 해 주세요.";

const copyUrl = async (url) => {
  try {
    await navigator.clipboard.writeText(url);
    toast("주소를 복사했습니다.");
  } catch (e) {
    warn("복사하지 못했습니다. 주소를 직접 선택해 복사해 주세요.");
  }
};

/* ---------- 내려받기·엑셀 ---------- */
const safeName = (s) => String(s ?? "").replace(/[\\/:*?"<>|\s]+/g, "_").replace(/^_+|_+$/g, "");
const fileBase = (t) => {
  if (t.isSpare) return safeName(t.strSpareNo);
  // 사람은 테이블명으로 부르므로 파일 이름에 테이블번호(ID)를 넣지 않음 (12/31)
  return safeName(tableLabel(t)) || `테이블_${t.lngTableCode}`;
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
      const base = fileBase(t);
      let name = base;
      for (let k = 2; used.has(name); k += 1) name = `${base}_${k}`;
      used.add(name);
      if (type === "svg") {
        zip.file(`${name}.svg`, await svgOf(t.strUrl));
      } else {
        const dataUrl = await QRCode.toDataURL(t.strUrl, { errorCorrectionLevel: "M", margin: 2, width: 1024 });
        zip.file(`${name}.png`, dataUrl.split(",")[1], { base64: true });
      }
    }
    const blob = await zip.generateAsync({ type: "blob" });
    saveBlob(blob, `QR_${storeFileName()}_${tab.value === "spare" ? "여분_" : ""}${type.toUpperCase()}_${today()}.zip`);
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
    if (!list.length) return warn("내보낼 여분 QR 이 없습니다.");
    await writeQrExcel({
      title: `여분 QR 목록 · ${loadedStore.value.nm}`,
      sub: `조회 일시: ${nowText()} · 총 ${list.length}개 · ${XL_NOTE}`,
      cols: [
        { h: "No", w: 6, align: "center" },
        { h: "매장명", w: 26 },
        { h: "여분 QR명", w: 14, align: "center" },
        { h: "상태", w: 24 },
        { h: "메모", w: 24 },
        { h: "QR 주소", w: 46, link: true },
        { h: "QR 이미지", w: 15, align: "center", qr: true },
        { h: "발급일시", w: 20, align: "center" },
        { h: "발급자", w: 12, align: "center" },
      ],
      rows: list.map((sp, i) => [
        i + 1,
        loadedStore.value.nm || "",
        sp.strSpareNo,
        sp.lngTableCode ? `연결: ${sp.strTableLabel}` : "보관 중",
        sp.strMemo || "",
        sp.strUrl || "",
        sp.strUrl || "",
        sp.dtmIssue || "",
        sp.strIssueUser || "",
      ]),
      sheet: "여분 QR",
      file: `여분QR_${storeFileName()}_${today()}.xlsx`,
    });
    return;
  }
  const base = checked.value.length ? checkedTables() : viewList.value;
  if (!base.length) return warn("내보낼 테이블이 없습니다.");
  await writeQrExcel({
    title: `테이블 QR 목록 · ${loadedStore.value.nm}`,
    sub: `조회 일시: ${nowText()} · 총 ${base.length}개 · ${XL_NOTE}`,
    cols: [
      { h: "No", w: 6, align: "center" },
      { h: "매장명", w: 26 },
      { h: "화면명", w: 14, align: "center" },
      { h: "테이블명", w: 14, align: "center" },
      { h: "QR명 (스티커 글자)", w: 20, align: "center" },
      { h: "QR 주소", w: 46, link: true },
      { h: "QR 이미지", w: 15, align: "center", qr: true },
      { h: "상태", w: 22, align: "center" },
      { h: "발급일시", w: 20, align: "center" },
      { h: "발급자", w: 12, align: "center" },
    ],
    rows: base.map((t, i) => [
      i + 1,
      loadedStore.value.nm || "",
      t.strScreenName || "",
      t.strTableName || "",
      t.strUrl ? tableLabel(t) : "",
      t.strUrl || "",
      t.strUrl || "",
      stateNm(t),
      t.dtmIssue || "",
      t.strIssueUser || "",
    ]),
    sheet: "테이블 QR",
    file: `테이블QR_${storeFileName()}_${today()}.xlsx`,
  });
};

/* ---------- 엑셀 (2026-12-31): 제목 · 안내 · 머리글 · 테두리 · 줄무늬, QR 주소는 링크, QR 이미지 칸 (exceljs) ---------- */
const XL_FONT = "맑은 고딕";
const XL_BORDER = { style: "thin", color: { argb: "FFCBD5E1" } };
const XL_BOX = { top: XL_BORDER, bottom: XL_BORDER, left: XL_BORDER, right: XL_BORDER };
const XL_QR_PX = 92; // QR 이미지 한 변 (픽셀)
const XL_QR_PAD = 16; // QR 이미지 위아래 여백 합 (픽셀)
/**
 * cols 의 qr: true 칸은 그 줄 값(QR 주소)으로 QR 이미지를 넣는다. link: true 칸은 눌러서 여는 링크.
 * @param {{ title: string, sub: string, cols: { h: string, w: number, align?: string, link?: boolean, qr?: boolean }[], rows: any[][], sheet: string, file: string }} o
 */
const writeQrExcel = async (o) => {
  store.state.loading = true;
  try {
    const mod = await import("exceljs");
    const ExcelJS = mod.default || mod;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(o.sheet, { views: [{ state: "frozen", ySplit: 3 }] });
    const n = o.cols.length;
    const hasQr = o.cols.some((c) => c.qr);
    ws.columns = o.cols.map((c) => ({ width: c.w }));
    ws.mergeCells(1, 1, 1, n);
    ws.mergeCells(2, 1, 2, n);
    const t1 = ws.getCell(1, 1);
    t1.value = o.title;
    t1.font = { name: XL_FONT, size: 15, bold: true, color: { argb: "FF0F172A" } };
    t1.alignment = { vertical: "middle" };
    ws.getRow(1).height = 28;
    const t2 = ws.getCell(2, 1);
    t2.value = o.sub;
    t2.font = { name: XL_FONT, size: 10, color: { argb: "FF475569" } };
    t2.alignment = { vertical: "middle" };
    ws.getRow(2).height = 20;
    const head = ws.getRow(3);
    head.height = 22;
    o.cols.forEach((col, c) => {
      const x = head.getCell(c + 1);
      x.value = col.h;
      x.font = { name: XL_FONT, size: 11, bold: true, color: { argb: "FFFFFFFF" } };
      x.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1E3A8A" } };
      x.alignment = { horizontal: "center", vertical: "middle" };
      x.border = XL_BOX;
    });
    for (let i = 0; i < o.rows.length; i++) {
      const row = ws.getRow(i + 4);
      row.height = hasQr ? Math.round((XL_QR_PX + XL_QR_PAD) * 0.75) : 20;
      for (let c = 0; c < n; c++) {
        const col = o.cols[c];
        const v = o.rows[i][c];
        const x = row.getCell(c + 1);
        if (col.qr) x.value = "";
        else if (col.link && v) x.value = { text: String(v), hyperlink: String(v) };
        else x.value = v ?? "";
        x.font = { name: XL_FONT, size: 11, color: { argb: col.link ? "FF1D4ED8" : "FF1F2937" }, underline: !!col.link };
        x.fill = { type: "pattern", pattern: "solid", fgColor: { argb: i % 2 ? "FFF8FAFC" : "FFFFFFFF" } };
        x.alignment = { horizontal: col.align || "left", vertical: "middle" };
        x.border = XL_BOX;
        if (col.qr && v) {
          const dataUrl = await QRCode.toDataURL(String(v), { errorCorrectionLevel: "M", margin: 1, width: 1024 }); // 엑셀에 보이는 크기는 XL_QR_PX 그대로, 원본만 촘촘하게
          const id = wb.addImage({ base64: dataUrl, extension: "png" });
          // 칸 안 위치는 EMU(1px = 9525)로 직접 준다. 소수점 칸 번호는 exceljs 가 칸 너비를 잘못 환산해 어긋남
          const leftPx = Math.max(0, (col.w * 7 + 5 - XL_QR_PX) / 2);
          const topPx = XL_QR_PAD / 2;
          ws.addImage(id, {
            tl: { nativeCol: c, nativeColOff: Math.round(leftPx * 9525), nativeRow: i + 3, nativeRowOff: Math.round(topPx * 9525) },
            ext: { width: XL_QR_PX, height: XL_QR_PX },
            editAs: "oneCell",
          });
        }
      }
    }
    ws.autoFilter = { from: { row: 3, column: 1 }, to: { row: 3 + o.rows.length, column: n } };
    const buf = await wb.xlsx.writeBuffer();
    saveBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), o.file);
  } catch (e) {
    warn("엑셀 파일을 만들지 못했습니다.");
  } finally {
    store.state.loading = false;
  }
};
/** 엑셀 안내 줄의 조회 일시 (예: 2026-12-31 14:05) */
const nowText = () => {
  const d = new Date();
  const p2 = (v) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
const XL_NOTE = "QR 주소는 대문자·소문자를 그대로 써야 합니다. (예: 5L7AkJ4j 를 5l7akj4j 로 바꾸면 열리지 않음)";
/** 제작처 넘기기용 한 줄: No · 매장명 · 화면명 · 테이블명 · QR명 · QR 주소 (여분 QR 은 화면명 없이 테이블명 '여분 QR') */
const qrSendRow = (t, i) => [
  i + 1,
  loadedStore.value.nm || "",
  t.isSpare ? "" : (t.screens || []).map((x) => x.name).join(", ") || t.strScreenName || "",
  t.isSpare ? "여분 QR" : t.strTableName || "",
  tableLabel(t),
  t.strUrl || "",
  t.strUrl || "",
];
const QR_SEND_COLS = [
  { h: "No", w: 6, align: "center" },
  { h: "매장명", w: 26 },
  { h: "화면명", w: 14, align: "center" },
  { h: "테이블명", w: 14, align: "center" },
  { h: "QR명 (스티커 글자)", w: 20, align: "center" },
  { h: "QR 주소", w: 46, link: true },
  { h: "QR 이미지", w: 15, align: "center", qr: true },
];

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

.qr013-guide {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  margin-right: 1.25rem;
  padding: 0.5rem 0.875rem;
  border: 1px solid #fcd34d;
  border-radius: 0.375rem;
  background: #fffbeb;
  font-size: 0.9375rem;
  color: #334155;
}
.qr013-guide b {
  color: #1e3a8a;
  font-weight: 700;
}
.qr013-guide-ic {
  width: 1.125rem;
  height: 1.125rem;
  flex: 0 0 1.125rem;
  color: #2563eb;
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
/* 위 버튼줄 PNG·SVG ZIP (인쇄·엑셀과 같은 파랑) */
.qr013-zip-btn {
  gap: 0.3rem;
  background-color: #5782ff;
  color: #fff;
}
.qr013-zip-ic {
  width: 1.125rem;
  height: 1.125rem;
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
  color: #1e3a8a;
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
.qr013-stats .qr013-stat {
  gap: 0.375rem;
  padding: 0 0.625rem;
}
.qr013-stats .qr013-stat-l {
  font-size: 0.75rem;
}
.qr013-stats .qr013-stat-v {
  font-size: 1rem;
}
.qr013-stats {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  gap: 0.375rem;
  align-items: center;
  min-width: 0;
  margin-left: 0.5rem;
}
.qr013-hint--warn {
  color: #b45309;
  font-weight: 600;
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
/* 위 버튼줄 [QR 작업 선택] (작업 도우미) */
.qr013-wz-btn {
  background: #fffbeb;
  border: 1px solid #f59e0b;
  color: #92400e;
  font-weight: 700;
}
.qr013-wz-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}
.qr013-wz-btn-ic {
  width: 1rem;
  height: 1rem;
  flex: 0 0 1rem;
}
.qr013-wz-btn:hover {
  background: #fef3c7;
}
.qr013-sp-off {
  color: #94a3b8;
}
.qr013-mini-btn {
  height: 1.75rem;
  padding: 0 0.625rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
  font-size: 0.8125rem;
  color: #334155;
}
.qr013-mini-btn:hover {
  background: #f1f5f9;
}
/* 테이블 고르기 (화면별 묶음) */
.qr013-as-pickhead {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  flex-basis: 100%;
}
.qr013-seatgrp-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-basis: 100%;
  max-height: 22rem;
  overflow: auto;
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #f8fafc;
}
.qr013-seatgrp {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 0.5rem;
  align-items: start;
}
.qr013-seatgrp + .qr013-seatgrp {
  padding-top: 0.625rem;
  border-top: 1px solid #e2e8f0;
}
.qr013-seatgrp-nm {
  padding-top: 0.4rem;
  font-size: 0.875rem;
  font-weight: 700;
  color: #1e3a8a;
  word-break: keep-all;
}
.qr013-seatgrp-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.qr013-pick {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.25rem;
  padding: 0 0.625rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
  font-size: 0.9375rem;
  cursor: pointer;
}
.qr013-pick input,
.qr013-grp-chk input {
  width: 1rem;
  height: 1rem;
  accent-color: #ea580c;
}
.qr013-pick--on {
  border-color: #94a3b8;
  background: #fff;
  color: #0f172a;
  font-weight: 700;
}
.qr013-pick--off {
  border-style: dashed;
  border-color: #cbd5e1;
  background: #f1f5f9;
  color: #94a3b8;
  text-decoration: line-through;
}
.qr013-pick-count {
  margin-right: 0.25rem;
  font-size: 0.9375rem;
  color: #334155;
}
.qr013-pick-n {
  color: #1e3a8a;
  font-size: 1.0625rem;
}
.qr013-pick-n--off {
  color: #64748b;
}
/* 묶음(화면명): 누르면 묶음 통째로 체크·해제 */
.qr013-grp-chk {
  display: flex;
  align-items: flex-start;
  gap: 0.375rem;
  cursor: pointer;
}
.qr013-grp-chk span {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.qr013-grp-chk small {
  font-size: 0.75rem;
  font-weight: 400;
  color: #64748b;
}
.qr013-grp-chk.is-off {
  color: #94a3b8;
}
/* 작업 도우미 */
.qr013-wz {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 0.875rem;
  min-height: 0;
  padding: 1rem 1.25rem 1.25rem;
  overflow: auto;
  font-size: 0.9375rem;
  color: #1f2937;
}
.qr013-wz > :not(.qr013-wz-body--fill) {
  flex-shrink: 0;
}
.qr013-wz-q {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}
.qr013-wz-tasks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 0.625rem;
}
.qr013-wz-task {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  padding: 0.875rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
  text-align: left;
}
.qr013-wz-task:hover {
  border-color: #fb923c;
  background: #fff7ed;
}
.qr013-wz-ic {
  display: inline-flex;
  flex: 0 0 2.25rem;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  font-size: 1.125rem;
  font-weight: 700;
}
.qr013-wz-ic--reg {
  background: #ecfccb;
  color: #3f6212;
}
.qr013-wz-ic--sel {
  background: #ffedd5;
  color: #c2410c;
}
.qr013-wz-ic--info {
  background: #f1f5f9;
  color: #334155;
}
.qr013-wz-ic--stop {
  background: #fee2e2;
  color: #b91c1c;
}
.qr013-wz-ic--warn {
  background: #fef3c7;
  color: #92400e;
}
.qr013-wz-tt {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.qr013-wz-tt b {
  font-size: 1rem;
  color: #0f172a;
}
.qr013-wz-tt small {
  font-size: 0.8125rem;
  line-height: 1.45;
  color: #2f4a8a;
}
.qr013-wz-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}
.qr013-wz-top .qr013-wz-steps {
  margin-left: auto;
}
.qr013-wz-name {
  font-size: 1.0625rem;
  color: #0f172a;
}
.qr013-wz-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.qr013-wz-steps li {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.3rem 0.75rem 0.3rem 0.375rem;
  border: 1px solid #e2e8f0;
  border-radius: 9999px;
  background: #f8fafc;
  font-size: 0.875rem;
  color: #94a3b8;
}
.qr013-wz-steps li.is-on {
  border-color: #fb923c;
  background: #fff7ed;
  color: #c2410c;
  font-weight: 700;
}
.qr013-wz-steps li.is-done {
  color: #3f6212;
}
.qr013-wz-no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 9999px;
  background: #e2e8f0;
  color: #334155;
  font-size: 0.8125rem;
  font-weight: 700;
}
.qr013-wz-steps li.is-on .qr013-wz-no {
  background: #fb923c;
  color: #fff;
}
.qr013-wz-steps li.is-done .qr013-wz-no {
  background: #bef264;
  color: #3f6212;
}
.qr013-wz-body {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.625rem;
}
/* 테이블 목록이 있는 단계: 남은 높이를 목록이 채우고 목록만 스크롤 (스크롤 하나) */
.qr013-wz-body--fill {
  flex: 1 1 auto;
  flex-direction: column;
  flex-wrap: nowrap;
  align-items: stretch;
  min-height: 0;
}
/* 세로로 쌓을 때 가로용 flex-basis:100% 가 세로 100% 로 바뀌지 않게 */
.qr013-wz-body--fill > * {
  flex: 0 0 auto;
}
.qr013-wz-body--fill > .qr013-seatgrp-wrap {
  flex: 1 1 0;
  min-height: 8rem;
  max-height: none;
}
.qr013-wz-ask {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.qr013-wz-lead {
  font-size: 0.9375rem;
  font-weight: 600;
  color: #1e3a8a;
}
.qr013-tip {
  position: fixed;
  z-index: 10100;
  width: 300px;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  background: #1e293b;
  color: #fff;
  font-size: 0.8125rem;
  line-height: 1.45;
  box-shadow: 0 6px 16px rgb(15 23 42 / 0.25);
  pointer-events: none;
  word-break: keep-all;
}
.qr013-wz-err {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #fca5a5;
  border-radius: 0.375rem;
  background: #fef2f2;
  color: #b91c1c;
  font-weight: 700;
}
.qr013-wz-num.is-err,
.qr013-wz-text.is-err {
  border-color: #ef4444;
  background: #fef2f2;
}
.qr013-wz-text {
  height: 2.75rem;
  font-size: 1.0625rem;
}
.qr013-wz-memo {
  width: 28rem;
  max-width: 100%;
}
.qr013-sp-memo-tx {
  color: #334155;
}
.qr013-wz-note {
  font-size: 0.875rem;
  line-height: 1.5;
  color: #1e3a8a;
}
.qr013-wz-input {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  flex-basis: 100%;
  font-weight: 600;
}
.qr013-wz-num {
  width: 7rem;
  height: 2.75rem;
  padding: 0 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  font-size: 1.25rem;
  font-weight: 700;
  text-align: right;
}
.qr013-wz-guide {
  flex-basis: 100%;
  font-weight: 600;
  color: #334155;
}
.qr013-wz-radios {
  display: flex;
  gap: 0.375rem;
  flex-basis: 100%;
}
/* 할 수 없는 상태 안내 (빈 목록 등): 빨간 느낌표 + 옅은 빨강 바탕으로 눈에 띄게 */
.qr013-wz-empty {
  display: flex;
  flex-basis: 100%;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  border: 1px solid #fca5a5;
  border-radius: 0.375rem;
  background: #fef2f2;
  color: #b91c1c;
  font-weight: 700;
  text-align: center;
}
.qr013-wz-empty::before,
.qr013-wz-err::before {
  content: "!";
  display: inline-flex;
  flex: 0 0 1.25rem;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 9999px;
  background: #dc2626;
  color: #fff;
  font-size: 0.8125rem;
  font-weight: 800;
  line-height: 1;
}
.qr013-wz-sum {
  display: flex;
  flex-basis: 100%;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.75rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  background: #f8fafc;
}
.qr013-wz-sum li {
  line-height: 1.5;
}
.qr013-wz-sum li.is-warn {
  color: #b91c1c;
  font-weight: 700;
}
.qr013-wz-ok {
  flex-basis: 100%;
  padding: 0.625rem 0.875rem;
  border-radius: 0.375rem;
  background: #f7fee7;
  color: #3f6212;
  font-weight: 700;
}
.qr013-wz-outs {
  display: grid;
  flex-basis: 100%;
  grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
  gap: 0.5rem;
}
.qr013-wz-out {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
  text-align: left;
}
.qr013-wz-out:hover {
  border-color: #fb923c;
  background: #fff7ed;
}
.qr013-wz-out small {
  font-size: 0.8125rem;
  color: #2f4a8a;
}
/* 인쇄·전달 방법: 왼쪽 아이콘으로 한눈에 구분 (옅은 바탕 + 색 아이콘) */
.qr013-wz-out--ico {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  grid-template-rows: auto auto;
  column-gap: 0.75rem;
  row-gap: 0.125rem;
  align-items: center;
}
.qr013-wz-out--ico > b {
  grid-column: 2;
  align-self: end;
}
.qr013-wz-out--ico > small {
  grid-column: 2;
  align-self: start;
}
.qr013-out-ico {
  grid-row: 1 / span 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
}
.qr013-out-ico svg {
  width: 1.375rem;
  height: 1.375rem;
}
.qr013-out-ico--print {
  background: #f1f5f9;
  color: #334155;
}
.qr013-out-ico--png {
  background: #eef2ff;
  color: #4f46e5;
}
.qr013-out-ico--svg {
  background: #fdf2f8;
  color: #be185d;
}
.qr013-out-ico--excel {
  background: #ecfdf3;
  color: #107c41;
}
/* 아래 버튼 줄: 내용이 길어 스크롤돼도 팝업 아래에 늘 보이게 */
.qr013-wz-foot {
  position: sticky;
  bottom: -1.25rem;
  z-index: 1;
  display: flex;
  align-items: center;
  margin-top: auto;
  margin-bottom: -1.25rem;
  padding: 0.75rem 0 1.25rem;
  border-top: 1px solid #e2e8f0;
  background: #fff;
}
.qr013-wz-gap {
  flex: 1;
}
.qr013-wz-next {
  min-width: 6rem;
  justify-content: center;
  font-weight: 700;
}
/* 여분 QR 테이블에 붙이기 */
.qr013-lk-step {
  display: flex;
  flex-basis: 100%;
  flex-direction: column;
  gap: 0.5rem;
}
.qr013-lk-tt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-weight: 700;
  color: #334155;
}
.qr013-lk-scan {
  width: 22rem;
  max-width: 100%;
}
.qr013-lk-spares {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.qr013-lk-sp {
  min-height: 2.25rem;
  padding: 0 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
  font-weight: 700;
}
.qr013-lk-sp--on {
  border-color: #fb923c;
  background: #fb923c;
  color: #fff;
}
.qr013-lk-legend {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.8125rem;
  font-weight: 400;
  color: #1e3a8a;
}
.qr013-lg {
  display: inline-block;
  width: 0.875rem;
  height: 0.875rem;
  margin-left: 0.375rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.2rem;
  background: #fff;
}
.qr013-lg--qr {
  border-color: #86efac;
  background: #f0fdf4;
}
.qr013-lg--pick {
  border-color: #fb923c;
  background: #fb923c;
}
.qr013-seat {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 4.5rem;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.9375rem;
  line-height: 1.2;
}
.qr013-seat--qr {
  border-color: #86efac;
  background: #f0fdf4;
  color: #15803d;
}
.qr013-seat--pick {
  border-color: #ea580c;
  background: #fb923c;
  color: #fff;
  font-weight: 700;
}
.qr013-seat small {
  font-size: 0.75rem;
}
.qr013-as-sum {
  flex-direction: column;
  align-items: flex-start;
  font-weight: 700;
}
.qr013-as-name {
  width: 10rem;
  height: 2.25rem;
  padding: 0 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  font-size: 0.9375rem;
}
.qr013-as-fmts {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.qr013-as-fmt {
  display: inline-flex;
  gap: 0.25rem;
  align-items: center;
  height: 2.25rem;
  padding: 0 0.625rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.25rem;
  background: #fff;
  font-size: 0.9375rem;
  cursor: pointer;
}
.qr013-as-fmt--on {
  border-color: #fb923c;
  background: #fff7ed;
  color: #c2410c;
  font-weight: 700;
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

/* 노트북 화면 (1366×768, 1920×1080 배율 125~150%: 보이는 세로 650~720px) — 작업 도우미 여백·높이 줄임 */
@media (max-height: 820px) {
  .qr013-wz {
    gap: 0.5rem;
    padding: 0.625rem 1rem 1rem;
  }
  .qr013-wz-foot {
    bottom: -1rem;
    margin-bottom: -1rem;
    padding: 0.5rem 0 1rem;
  }
  .qr013-wz-ask {
    gap: 0.15rem;
    padding: 0.5rem 0.875rem;
  }
  .qr013-wz-q {
    font-size: 1.0625rem;
  }
  .qr013-wz-lead,
  .qr013-wz-note {
    font-size: 0.8125rem;
  }
  .qr013-wz-steps li {
    padding: 0.15rem 0.625rem 0.15rem 0.25rem;
    font-size: 0.8125rem;
  }
  .qr013-wz-no {
    width: 1.25rem;
    height: 1.25rem;
  }
  .qr013-pick {
    min-height: 1.875rem;
    padding: 0 0.5rem;
  }
  .qr013-seat {
    min-height: 2.25rem;
  }
  .qr013-seatgrp-wrap {
    gap: 0.375rem;
  }
  .qr013-seatgrp + .qr013-seatgrp {
    padding-top: 0.375rem;
  }
  .qr013-seatgrp-list {
    gap: 0.25rem;
  }
  .qr013-wz-task {
    padding: 0.625rem 0.875rem;
  }
}
</style>
