<!-- /*--############################################################################
# Filename : QR01_002INS.vue
# Description : QR ORDER > 매장 QR오더 설정 (QR 사용·주문 시간·언어·재스캔 시간·배너 사용·크기·넘김 시간·인쇄 양식)
#   2026-12-24 POS 인증키 칸 뺌: 인증키는 POS API getStoreInfo 가 처음 요청 때 만들어 저장 (화면 발급 없음)
#   QR DB 전용 마스터 mstQrStoreConfig (매장마다 한 줄)
#   저장 경로: 화면 → 114 MIQRORDER/QR01_002INS.asmx → QR API /api/admin → QR DB
# Date : 2026-12-23
################################################################################*/ -->
<template>
  <div class="qr012-page flex h-full min-h-0 flex-col pl-5">
    <div class="flex shrink-0 items-center justify-between w-full overflow-y-hidden">
      <PageName></PageName>
      <div class="flex justify-center space-x-2 pr-5">
        <button class="button search md:w-auto w-14" @click="searchButton">조회</button>
        <button class="button save w-auto" @click="saveConfig">저장</button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div class="qr012-search-panel mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
      <div class="qr012-search-grid min-w-0">
        <div class="qr012-cell">
          <div class="qr012-label">매장</div>
          <div class="qr012-cell-field qr012-pick-slot min-w-0">
            <PickStore
              ref="pickStoreRef"
              compact-search-bar
              :compact-store-combo-max-rem="96"
              main-name=""
              :setDynamicStoreClass="'!h-8 !p-0'"
              @update:storeGroup="onGroup"
              @update:storeCd="onStore"
              @storeNm="(v) => (pickStoreNm = v)"></PickStore>
          </div>
        </div>
      </div>
    </div>

    <div class="qr012-body mt-3 min-h-0 flex-1">
      <!-- 매장을 아직 조회하지 않음 -->
      <div v-if="!cur.storeCd" class="qr012-empty">
        <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="7" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.5" /><rect x="28" y="7" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.5" /><rect x="7" y="28" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.5" /><path d="M28 28h5v5h-5zM36 36h5v5h-5zM36 28h5M28 41v-3" fill="none" stroke="currentColor" stroke-width="2.5" /></svg>
        <p class="qr012-empty-t">위 [매장]에서 매장을 고르고 [조회]를 눌러 주세요</p>
        <p class="qr012-hint">고른 매장 한 곳의 QR 주문 설정을 보여 줍니다.</p>
      </div>

      <div v-else class="qr012-wrap">
        <!-- 매장 머리: 매장명 + 지금 상태 요약 -->
        <div class="qr012-head">
          <div class="qr012-head-main">
            <div class="qr012-store">{{ cur.storeNm }} <span class="qr012-store-cd">{{ cur.storeCd }}</span></div>
            <div class="qr012-chips">
              <span class="qr012-chips-lb">설정정보 요약 :</span>
              <span v-if="!cfg.blnExists" class="qr012-chip qr012-chip--gray">미설정 · 기본값으로 보여 줌</span>
              <span class="qr012-chip">QR 주문 {{ cfg.blnUse ? "사용" : "미사용" }}</span>
              <span class="qr012-chip">주문 받는 시간 {{ cfg.strOrderFromTime && cfg.strOrderToTime ? `${cfg.strOrderFromTime}~${cfg.strOrderToTime}` : "제한 없음" }}</span>
              <span class="qr012-chip">언어 {{ langSummary }}</span>
              <span class="qr012-chip">배너 {{ cfg.blnUseBanner ? (cfg.lngBannerSize === 2 ? "띠 배너" : "큰 배너") : "미사용" }}</span>
              <span v-if="dirty" class="qr012-chip qr012-chip--dirty">수정 중 · [저장]을 눌러 주세요</span>
            </div>
          </div>
        </div>
        <p v-if="!cfg.blnStoreInQr" class="qr012-warn">
          이 매장은 QR DB 기준 데이터(115 → QR DB 동기화)에 없어서 저장할 수 없습니다. 기준 데이터 동기화를 먼저 해 주세요.
        </p>

        <div class="qr012-main">
        <div class="qr012-cards">
          <!-- 주문 -->
          <section class="qr012-card qr012-card--order">
            <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 5h12l-1.2 7.2a1.5 1.5 0 0 1-1.5 1.3H6.7a1.5 1.5 0 0 1-1.5-1.3L4 5Zm0 0-.6-2H1.5M7 17a1 1 0 1 0 0-.01M14 17a1 1 0 1 0 0-.01"/></svg></span><span class="qr012-card-tt">주문<small>손님 주문 화면에 들어오기·주문·호출</small></span></h3>
            <div class="qr012-tbl">
            <label class="qr012-item" v-on="hlOn('use')">
              <span class="qr012-item-txt"><b>QR 주문 사용</b><small>끄면 손님이 QR 을 찍어도 주문 화면에 들어올 수 없습니다</small></span>
              <span class="qr012-switch"><input v-model="cfg.blnUse" type="checkbox" role="switch" /><i aria-hidden="true"></i></span>
            </label>
            <div class="qr012-item">
              <span class="qr012-item-txt"><b>결제 방식</b><small>주문만 받고 계산은 POS 에서 합니다</small></span>
              <span class="qr012-fixed">후불</span>
            </div>
            <label class="qr012-item" v-on="hlOn('cust')">
              <span class="qr012-item-txt"><b>인원 입력</b><small>첫 주문 때 손님에게 인원을 물어봅니다</small></span>
              <span class="qr012-switch"><input v-model="cfg.blnAskCustCnt" type="checkbox" role="switch" /><i aria-hidden="true"></i></span>
            </label>
            <label class="qr012-item" v-on="hlOn('call')">
              <span class="qr012-item-txt"><b>직원 호출</b><small>손님 화면에 [직원 호출] 버튼을 보여 줍니다 (호출 항목은 다국어관리 호출 1~20)</small></span>
              <span class="qr012-switch"><input v-model="cfg.blnUseCall" type="checkbox" role="switch" /><i aria-hidden="true"></i></span>
            </label>
            <div class="qr012-item qr012-item--col" v-on="hlOn('time')">
              <span class="qr012-item-txt"><b>주문 받는 시간</b><small>비워 두면 시간 제한 없이 받습니다</small></span>
              <div class="qr012-row">
                <input v-model="cfg.strOrderFromTime" type="time" class="qr012-input qr012-time" aria-label="주문 시작 시각" />
                <span>~</span>
                <input v-model="cfg.strOrderToTime" type="time" class="qr012-input qr012-time" aria-label="주문 끝 시각" />
                <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="clearTime">시간 제한 없음</button>
              </div>
            </div>
            <div class="qr012-item qr012-item--col" v-on="hlOn('closed')">
              <label class="qr012-item-txt" for="qr012-closed"><b>마감 안내 문구</b><small>주문 받는 시간이 아닐 때 손님 화면에 보여 줍니다</small></label>
              <input id="qr012-closed" v-model="cfg.strClosedMsg" class="qr012-input" maxlength="200" placeholder="예: 지금은 주문 시간이 아닙니다. 직원에게 문의해 주세요." />
            </div>
            <div class="qr012-item qr012-item--col" v-on="hlOn('lang')">
              <span class="qr012-item-txt"><b>손님 화면 언어</b><small>손님이 고를 수 있는 언어 (한국어는 늘 사용)</small></span>
              <div class="qr012-pills" role="group" aria-label="손님 화면 언어">
                <label class="qr012-pill qr012-pill--on qr012-pill--lock"><input type="checkbox" checked disabled />한국어</label>
                <label v-for="l in LANG_OPTS" :key="l.id" class="qr012-pill" :class="{ 'qr012-pill--on': langs.includes(l.id) }">
                  <input v-model="langs" type="checkbox" :value="l.id" />{{ l.name }}
                </label>
              </div>
            </div>
            </div>
          </section>

          <div class="qr012-col">
            <!-- 배너 -->
            <section class="qr012-card qr012-card--banner">
              <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="2.5" y="4" width="15" height="9" rx="1.5"/><path d="M5 10.5 8 7.5l2.5 2.5 2-2 2.5 2.5M8 16h4"/></svg></span><span class="qr012-card-tt">배너<small>메뉴 화면 맨 위 배너</small></span></h3>
            <div class="qr012-tbl">
              <label class="qr012-item" v-on="hlOn('banner')">
                <span class="qr012-item-txt"><b>배너 사용</b><small>메뉴 화면 맨 위에 이벤트·안내 배너를 보여 줍니다</small></span>
                <span class="qr012-switch"><input v-model="cfg.blnUseBanner" type="checkbox" role="switch" /><i aria-hidden="true"></i></span>
              </label>
              <div class="qr012-item qr012-item--col" :class="{ 'qr012-item--dim': !cfg.blnUseBanner }" v-on="hlOn('banner')">
                <span class="qr012-item-txt"><b>배너 크기</b><small>매장마다 한 가지 크기만 씁니다. [배너 관리]에서 이 매장 배너는 이 크기로 만들어집니다</small></span>
                <div class="qr012-sizes" role="radiogroup" aria-label="배너 크기">
                  <label class="qr012-size" :class="{ 'qr012-size--on': cfg.lngBannerSize === 1 }">
                    <input v-model="cfg.lngBannerSize" type="radio" :value="1" :disabled="!cfg.blnUseBanner" />
                    <span class="qr012-size-pic qr012-size-pic--big"></span>
                    <span><b>큰 배너</b><small>1080 × 400 · 이벤트·신메뉴</small></span>
                  </label>
                  <label class="qr012-size" :class="{ 'qr012-size--on': cfg.lngBannerSize === 2 }">
                    <input v-model="cfg.lngBannerSize" type="radio" :value="2" :disabled="!cfg.blnUseBanner" />
                    <span class="qr012-size-pic qr012-size-pic--strip"></span>
                    <span><b>띠 배너</b><small>1080 × 180 · 짧은 공지</small></span>
                  </label>
                </div>
              </div>
              <div class="qr012-item" :class="{ 'qr012-item--dim': !cfg.blnUseBanner }" v-on="hlOn('banner')">
                <label class="qr012-item-txt" for="qr012-slide"><b>배너 넘김</b><small>배너가 여러 장이면 이 시간마다 다음 장 (2~30초, 기본 4)</small></label>
                <span class="qr012-unit"><input id="qr012-slide" v-model="cfg.intBannerSlideSec" class="qr012-input qr012-num" inputmode="numeric" maxlength="2" :disabled="!cfg.blnUseBanner" v-on="slideDigits" />초</span>
              </div>
            </div>
            </section>

            <!-- 시간 기준 -->
            <section class="qr012-card qr012-card--time">
              <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/></svg></span><span class="qr012-card-tt">시간 기준<small>다시 찍기·접수 대기 안내 시간</small></span></h3>
            <div class="qr012-tbl">
              <div class="qr012-item" v-on="hlOn('scan')">
                <label class="qr012-item-txt" for="qr012-scan"><b>QR 다시 찍기</b><small>이 시간이 지나면 매장 안이라도 QR 을 다시 찍어야 주문·호출할 수 있습니다 (5~1440분, 기본 30)</small></label>
                <span class="qr012-unit"><input id="qr012-scan" v-model="cfg.intScanValidMin" class="qr012-input qr012-num" inputmode="numeric" maxlength="4" v-on="scanDigits" />분</span>
              </div>
              <div class="qr012-item" v-on="hlOn('wait')">
                <label class="qr012-item-txt" for="qr012-wait"><b>POS 미수신 안내</b><small>POS 가 이 시간 넘게 주문을 안 가져가면 손님 화면에 접수 대기 안내 (10~600초, 기본 420)</small></label>
                <span class="qr012-unit"><input id="qr012-wait" v-model="cfg.intPosWaitSec" class="qr012-input qr012-num" inputmode="numeric" maxlength="3" v-on="waitDigits" />초</span>
              </div>
            </div>
            </section>

            <!-- 매장 문자 알림 -->
            <section class="qr012-card qr012-card--alert">
              <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><rect x="5.5" y="1.5" width="9" height="17" rx="1.5"/><path d="M8.5 15.5h3"/></svg></span><span class="qr012-card-tt">매장 문자 알림<small>포스 연결 장애 시 안내 문자 발송</small></span></h3>
            <div class="qr012-tbl">
              <label class="qr012-item">
                <span class="qr012-item-txt"><b>문자 알림 사용</b><small>POS 미수신 안내 시간({{ cfg.intPosWaitSec || 420 }}초) 초과 시에도 포스와 연동이 안 될 경우 문자를 발송합니다</small></span>
                <span class="qr012-switch"><input v-model="cfg.blnUseAlert" type="checkbox" role="switch" /><i aria-hidden="true"></i></span>
              </label>
              <div class="qr012-item qr012-item--col">
                <span class="qr012-item-txt"><b>알림 받을 번호</b><small>휴대폰 번호를 숫자만 넣어 주세요 (최대 3개)</small></span>
                <div class="qr012-row">
                  <input v-for="i in 3" :key="i" v-model="cfg['strAlertTel' + i]" class="qr012-input qr012-tel" inputmode="numeric" maxlength="11" :placeholder="'번호 ' + i" :aria-label="'알림 받을 번호 ' + i" v-on="telDigits[i - 1]" />
                  <button type="button" class="pnc-sub-btn" @click="sendAlertTest">
                    <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 2 7 9M14 2l-4.5 12L7 9 2 6.5 14 2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                    시험 문자
                  </button>
                </div>
              </div>
            </div>
            </section>
          </div>

          <!-- QR 인쇄 양식 -->
          <section class="qr012-card qr012-card--print">
            <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M5.5 7V2.5h9V7M5.5 14.5h-2a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v5.5a1 1 0 0 1-1 1h-2M5.5 11.5h9v6h-9z"/></svg></span><span class="qr012-card-tt"><span class="qr012-tt-row">QR 인쇄 양식<em class="qr012-opt">선택</em><small class="qr012-tt-side">{{ printCustom ? "로고·문구를 직접 정했습니다" : "스티커를 따로 만들면 비워 두세요" }}</small></span></span>
              <button type="button" class="qr012-fold" :aria-expanded="printOpen" @click="printOpen = !printOpen">{{ printOpen ? "접기" : "바꾸기" }}</button></h3>
            <div v-show="printOpen" class="qr012-tbl">
            <div class="qr012-item qr012-item--col" v-on="hlOn('logo')">
              <span class="qr012-item-txt"><b>로고</b><small>jpg·png·webp 2MB 이하, 가로로 긴 이미지가 잘 맞습니다. 없으면 매장명을 인쇄합니다</small></span>
              <div class="qr012-row">
                <div class="qr012-logo">
                  <img v-if="cfg.strPrintLogoFile" :src="qrImageUrl(cfg.strPrintLogoFile)" alt="인쇄 로고" />
                  <span v-else class="qr012-hint">로고 없음</span>
                </div>
                <label class="pnc-sub-btn qr012-btn-add">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  로고 올리기
                  <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="uploadLogo" />
                </label>
                <button v-if="cfg.strPrintLogoFile" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="cfg.strPrintLogoFile = ''">로고 빼기</button>
              </div>
            </div>
            <div class="qr012-item qr012-item--col" v-on="hlOn('pmsg')">
              <label class="qr012-item-txt" for="qr012-pmsg"><b>큰 문구</b><small>비우면 「{{ DEFAULT_PRINT_MSG }}」</small></label>
              <input id="qr012-pmsg" v-model="cfg.strPrintMsg" class="qr012-input" maxlength="100" :placeholder="DEFAULT_PRINT_MSG" />
            </div>
            <div class="qr012-item qr012-item--col" v-on="hlOn('psub')">
              <label class="qr012-item-txt" for="qr012-psub"><b>작은 문구</b><small>비우면 기본 다국어 안내</small></label>
              <input id="qr012-psub" v-model="cfg.strPrintSubMsg" class="qr012-input" maxlength="200" :placeholder="DEFAULT_PRINT_SUB" />
            </div>
            </div>
          </section>

          <!-- 현재 상태 (저장된 매장만) -->
          <section class="qr012-card qr012-card--info qr012-card--info">
            <h3 class="qr012-card-t"><span class="qr012-card-ic" aria-hidden="true"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5"/><path d="M10 9v5M10 6.2v.1"/></svg></span><span class="qr012-card-tt">현재 상태<small>저장·POS 개점 기록 (읽기만)</small></span></h3>
            <div class="qr012-tbl">
            <template v-if="cfg.blnExists">
              <div class="qr012-info"><span>매출일자</span><b>{{ fmtDate(cfg.strSalesDate) || "-" }}</b><small>POS 개점 때 바뀜</small></div>
              <div class="qr012-info"><span>메뉴 변경</span><b>{{ cfg.dtmMenuChanged || "-" }}</b></div>
              <div class="qr012-info"><span>등록</span><b>{{ cfg.dtmInsert || "-" }}</b><small>{{ cfg.strInsertUser || "" }}</small></div>
              <div class="qr012-info"><span>수정</span><b>{{ cfg.dtmUpdate || "-" }}</b><small>{{ cfg.strUpdateUser || "" }}</small></div>
            </template>
            <p v-else class="qr012-hint qr012-info-empty">아직 저장하지 않은 매장입니다. 보이는 값은 기본값이며 [저장]을 누르면 이 매장에 적용됩니다.</p>
            </div>
          </section>
        </div>

        <!-- 미리보기: 설정을 바꾸면 바로 바뀜. 왼쪽 항목에 마우스를 올리면 그 자리를 주황 테두리로 표시 -->
        <aside class="qr012-preview" aria-label="미리보기">
          <div class="qr012-pv-title">손님 화면 미리보기</div>
          <div class="qr012-phone">
            <div class="qr012-ph-notch"></div>
            <div class="qr012-ph-screen">
              <div class="qr012-ph-top">
                <div class="qr012-ph-store">{{ cur.storeNm }}</div>
                <div class="qr012-ph-langs" :class="{ 'qr012-hl': hl === 'lang' }">
                  <span v-for="(c, i) in langCodes" :key="c" :class="{ on: i === 0 }">{{ c }}</span>
                </div>
              </div>
              <div class="qr012-ph-table">테이블 12</div>

              <div v-if="cfg.blnUseBanner" class="qr012-ph-banner" :class="[cfg.lngBannerSize === 2 ? 'strip' : 'big', { 'qr012-hl': hl === 'banner' }]">
                <span>{{ cfg.lngBannerSize === 2 ? "띠 배너 · 짧은 공지" : "큰 배너 · 이벤트·신메뉴" }}</span>
                <i class="dots"><b></b><b></b><b></b></i>
              </div>
              <div v-else-if="hl === 'banner'" class="qr012-ph-nobanner qr012-hl">배너 미사용</div>

              <div v-if="cfg.strOrderFromTime && cfg.strOrderToTime" class="qr012-ph-time" :class="{ 'qr012-hl': hl === 'time' }">
                주문 시간 {{ cfg.strOrderFromTime }} ~ {{ cfg.strOrderToTime }}
              </div>

              <div class="qr012-ph-tabs"><span class="on">추천</span><span>메인</span><span>사이드</span><span>음료</span></div>
              <div class="qr012-ph-menus">
                <div v-for="n in 4" :key="n" class="qr012-ph-menu"><i></i><span><b></b><em></em></span></div>
              </div>

              <div v-if="cfg.blnAskCustCnt && hl === 'cust'" class="qr012-ph-pop qr012-hl">
                <b>몇 분이세요?</b>
                <div><span>1</span><span>2</span><span class="on">3</span><span>4</span><span>5+</span></div>
              </div>
              <div v-if="hl === 'scan' || hl === 'wait'" class="qr012-ph-pop qr012-hl">
                <template v-if="hl === 'scan'">
                  <b>QR 을 다시 찍어 주세요</b>
                  <small>{{ cfg.intScanValidMin || 30 }}분이 지나 다시 확인이 필요합니다</small>
                </template>
                <template v-else>
                  <b>주문을 접수하고 있습니다</b>
                  <small>{{ cfg.intPosWaitSec || 420 }}초 넘게 매장 확인이 늦어지면 이 안내가 나옵니다</small>
                </template>
              </div>

              <div class="qr012-ph-bottom">
                <span v-if="cfg.blnUseCall" class="call" :class="{ 'qr012-hl': hl === 'call' }">직원 호출</span>
                <span class="cart">장바구니 · 주문하기</span>
              </div>

              <!-- QR 주문 미사용 / 주문 시간 밖: 손님이 보는 막힘 화면 -->
              <div v-if="!cfg.blnUse || hl === 'closed' || (hl === 'time' && nowClosed)" class="qr012-ph-block" :class="{ 'qr012-hl': hl === 'use' || hl === 'closed' }">
                <b>{{ !cfg.blnUse ? "지금은 QR 주문을 받지 않습니다" : "주문 시간이 아닙니다" }}</b>
                <small>{{ cfg.blnUse ? cfg.strClosedMsg || "주문 받는 시간에 다시 이용해 주세요." : "직원에게 주문해 주세요." }}</small>
              </div>
            </div>
          </div>

          <div class="qr012-pv-title mt-4">QR 스티커 미리보기</div>
          <div class="qr012-sticker" :class="{ 'qr012-hl': ['logo', 'pmsg', 'psub'].includes(hl) }">
            <img v-if="cfg.strPrintLogoFile" class="logo" :src="qrImageUrl(cfg.strPrintLogoFile)" alt="" />
            <div class="store" :class="{ small: cfg.strPrintLogoFile }">{{ cur.storeNm }}</div>
            <div class="msg">{{ cfg.strPrintMsg || DEFAULT_PRINT_MSG }}</div>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="qr" v-html="sampleQr"></div>
            <div class="tbl">테이블 12</div>
            <div class="sub">{{ cfg.strPrintSubMsg || DEFAULT_PRINT_SUB }}</div>
          </div>
          <p class="qr012-hint mt-1">실제 QR 과 테이블 이름은 [테이블 QR 발급·인쇄]에서 테이블마다 들어갑니다.</p>
        </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import QRCode from "qrcode";
import { insertPageLog } from "@/customFunc/customFunc";
import { makeDigitsOnlyHandlers } from "@/utils/inputRestrict";
import {
  qrGetStoreConfig,
  qrImageUrl,
  qrSaveStoreConfig,
  qrSendAlertTest,
  qrUploadImage,
} from "@/api/qrorder";

const store = useStore();
onMounted(async () => {
  await insertPageLog(store.state.activeTab2);
});

const DEFAULT_PRINT_MSG = "QR 을 찍고 주문하세요";
const DEFAULT_PRINT_SUB = "Scan to order · 扫码点餐 · QRコードで注文";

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
const fmtDate = (s) => (s && s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}` : s || "");
const toTime = (s) => (s && s.length === 4 ? `${s.slice(0, 2)}:${s.slice(2)}` : "");

/* ---------- 매장 ---------- */
const groupCd = ref(store.state.userData?.lngStoreGroup ?? 0);
const pickStoreCd = ref(0);
const pickStoreRef = ref(null);
const pickStoreNm = ref("");
const cur = ref({ storeCd: 0, storeNm: "" });

const onGroup = (v) => {
  if (Number(v) !== Number(groupCd.value)) {
    groupCd.value = Number(v) || 0;
    cur.value = { storeCd: 0, storeNm: "" };
    setCfg(null);
  }
};
const onStore = (v) => {
  pickStoreCd.value = Number(v) || 0;
  // 콤보에서 다른 매장을 고르면 보던 설정을 비움 (콤보 매장과 설정 매장이 다르게 보이지 않게). 고치던 내용이 있으면 [조회] 때 묻기 위해 둠
  if (cur.value.storeCd && pickStoreCd.value !== cur.value.storeCd && !dirty.value) {
    cur.value = { storeCd: 0, storeNm: "" };
    setCfg(null);
  }
};

/* ---------- 미리보기 (손님 화면·QR 스티커) ---------- */
const LANG_OPTS = [
  { id: "1", name: "영어", code: "EN" },
  { id: "2", name: "중국어", code: "中" },
  { id: "4", name: "일본어", code: "日" },
];
/** 머리 요약·미리보기용 언어 */
const langSummary = computed(() => ["한국어", ...LANG_OPTS.filter((l) => langs.value.includes(l.id)).map((l) => l.name)].join("·"));
const langCodes = computed(() => ["KO", ...LANG_OPTS.filter((l) => langs.value.includes(l.id)).map((l) => l.code)]);
/** 설정 항목에 마우스·포커스가 오면 손님 화면 미리보기에서 그 자리를 표시 */
const hl = ref("");
const hlOn = (k) => ({ mouseenter: () => (hl.value = k), mouseleave: () => (hl.value = ""), focusin: () => (hl.value = k), focusout: () => (hl.value = "") });
/** 지금 시각이 주문 받는 시간 밖인지 (미리보기 안내용) */
const nowClosed = computed(() => {
  const c = cfg.value;
  if (!c.strOrderFromTime || !c.strOrderToTime) return false;
  const d = new Date();
  const now = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const a = c.strOrderFromTime;
  const b = c.strOrderToTime;
  return a < b ? !(now >= a && now < b) : !(now >= a || now < b); // 끝 시각이 다음 날이면(22:00~02:00) 넘어가는 구간
});
const sampleQr = ref("");
QRCode.toString("https://qrorder.pncworld.com/t/SAMPLE01", { type: "svg", errorCorrectionLevel: "M", margin: 1 })
  .then((v) => (sampleQr.value = v))
  .catch(() => (sampleQr.value = ""));

/** QR 인쇄 양식은 선택 입력: 접어 두고, 직접 정한 값이 있으면 펼쳐서 보여 줌 */
const printOpen = ref(false);
const printCustom = computed(() => Boolean(cfg.value.strPrintLogoFile || cfg.value.strPrintMsg || cfg.value.strPrintSubMsg));

/* ---------- 설정 ---------- */
const emptyCfg = () => ({
  blnExists: 0,
  blnStoreInQr: 1,
  blnUse: false,
  blnAskCustCnt: false,
  blnUseCall: true,
  strOrderFromTime: "",
  strOrderToTime: "",
  strClosedMsg: "",
  intPosWaitSec: "420",
  intScanValidMin: "30",
  intBannerSlideSec: "4",
  blnUseBanner: true,
  lngBannerSize: 1,
  strPrintLogoFile: "",
  strPrintMsg: "",
  strPrintSubMsg: "",
  blnUseAlert: false,
  strAlertTel1: "",
  strAlertTel2: "",
  strAlertTel3: "",
});
const cfg = ref(emptyCfg());
const langs = ref([]);
const snap = ref("");
const editPart = () => {
  const c = cfg.value;
  return JSON.stringify([
    c.blnUse, c.blnAskCustCnt, c.blnUseCall, c.strOrderFromTime, c.strOrderToTime, c.strClosedMsg,
    String(c.intPosWaitSec), String(c.intScanValidMin), String(c.intBannerSlideSec), c.blnUseBanner, c.lngBannerSize,
    c.strPrintLogoFile, c.strPrintMsg, c.strPrintSubMsg, langs.value.slice().sort(),
    c.blnUseAlert, c.strAlertTel1, c.strAlertTel2, c.strAlertTel3,
  ]);
};
const dirty = computed(() => cur.value.storeCd > 0 && editPart() !== snap.value);

const setCfg = (d) => {
  const c = emptyCfg();
  if (d) {
    c.blnExists = Number(d.blnExists) || 0;
    c.blnStoreInQr = Number(d.blnStoreInQr) || 0;
    c.blnUse = Number(d.blnUse) === 1;
    c.blnAskCustCnt = Number(d.blnAskCustCnt) === 1;
    c.blnUseCall = Number(d.blnUseCall) === 1;
    c.strOrderFromTime = toTime(d.strOrderFromTime);
    c.strOrderToTime = toTime(d.strOrderToTime);
    c.strClosedMsg = d.strClosedMsg || "";
    c.intPosWaitSec = String(d.intPosWaitSec ?? 420);
    c.intScanValidMin = String(d.intScanValidMin ?? 30);
    c.intBannerSlideSec = String(d.intBannerSlideSec ?? 4);
    c.blnUseBanner = d.blnUseBanner === undefined ? true : Number(d.blnUseBanner) === 1;
    c.lngBannerSize = Number(d.lngBannerSize) === 2 ? 2 : 1;
    c.strPrintLogoFile = d.strPrintLogoFile || "";
    c.strPrintMsg = d.strPrintMsg || "";
    c.strPrintSubMsg = d.strPrintSubMsg || "";
    c.blnUseAlert = Number(d.blnUseAlert) === 1;
    c.strAlertTel1 = d.strAlertTel1 || "";
    c.strAlertTel2 = d.strAlertTel2 || "";
    c.strAlertTel3 = d.strAlertTel3 || "";
    c.strSalesDate = d.strSalesDate;
    c.dtmMenuChanged = d.dtmMenuChanged;
    c.dtmInsert = d.dtmInsert;
    c.strInsertUser = d.strInsertUser;
    c.dtmUpdate = d.dtmUpdate;
    c.strUpdateUser = d.strUpdateUser;
  }
  cfg.value = c;
  langs.value = String(d?.strLanguages || "0")
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x && x !== "0");
  snap.value = editPart();
  printOpen.value = Boolean(c.strPrintLogoFile || c.strPrintMsg || c.strPrintSubMsg);
};

const loadConfig = async (storeCode, storeName) => {
  const res = await run(() => qrGetStoreConfig(groupCd.value, storeCode));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  const d = dataOf(res).config || {};
  cur.value = { storeCd: storeCode, storeNm: d.strStoreName || storeName || "" };
  setCfg(d);
  return true;
};

const searchButton = async () => {
  // 실수를 줄이려고 고른 매장 하나만 보여 줌 (매장을 비우고 전체 매장을 보는 조회는 없음)
  const cd = pickStoreCd.value;
  if (!(cd > 0)) return warn("매장을 골라 주세요.");
  if (dirty.value && !(await askLeave())) return;
  await loadConfig(cd, pickStoreNm.value);
};

const clearTime = () => {
  cfg.value.strOrderFromTime = "";
  cfg.value.strOrderToTime = "";
};

const scanDigits = digitsOn((v) => (cfg.value.intScanValidMin = v));
const slideDigits = digitsOn((v) => (cfg.value.intBannerSlideSec = v));
const waitDigits = digitsOn((v) => (cfg.value.intPosWaitSec = v));
const telDigits = [1, 2, 3].map((i) => digitsOn((v) => (cfg.value["strAlertTel" + i] = v)));
const isMobile = (v) => /^01\d{8,9}$/.test(v);

const inRange = (v, min, max) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max;
};

const saveConfig = async () => {
  const c = cfg.value;
  if (!cur.value.storeCd) return warn("매장을 골라 조회해 주세요.");
  if (!c.blnStoreInQr) return warn("이 매장은 QR DB 기준 데이터에 없어서 저장할 수 없습니다.");
  if (!!c.strOrderFromTime !== !!c.strOrderToTime) return warn("주문 시작·끝 시각은 둘 다 넣거나 둘 다 비워 주세요.");
  if (c.strOrderFromTime && c.strOrderFromTime === c.strOrderToTime) return warn("주문 시작 시각과 끝 시각이 같습니다.");
  if (!inRange(c.intScanValidMin, 5, 1440)) return warn("QR 다시 스캔 시간은 5~1440 분으로 입력해 주세요.");
  if (!inRange(c.intBannerSlideSec, 2, 30)) return warn("배너 넘김 시간은 2~30 초로 입력해 주세요.");
  if (!inRange(c.intPosWaitSec, 10, 600)) return warn("POS 미수신 안내 시간은 10~600 초로 입력해 주세요.");
  const tels = [c.strAlertTel1, c.strAlertTel2, c.strAlertTel3];
  const badTel = tels.findIndex((t) => t && !isMobile(t));
  if (badTel >= 0) return warn(`알림 받을 번호 ${badTel + 1}을 휴대폰 번호(01로 시작, 10~11자리)로 입력해 주세요.`);
  if (c.blnUseAlert && !tels.some(Boolean)) return warn("문자 알림을 쓰려면 알림 받을 번호를 하나 이상 넣어 주세요.");
  if (c.blnExists && !dirty.value) return warn("바뀐 내용이 없습니다.");
  if (!(await ask("저장할까요? 손님 화면은 다음 입장·새로고침부터 반영됩니다.", "저장", "취소"))) return;

  const body = {
    blnUse: c.blnUse ? 1 : 0,
    blnAskCustCnt: c.blnAskCustCnt ? 1 : 0,
    blnUseCall: c.blnUseCall ? 1 : 0,
    lngPayType: 1,
    strOrderFromTime: c.strOrderFromTime.replace(":", ""),
    strOrderToTime: c.strOrderToTime.replace(":", ""),
    strClosedMsg: c.strClosedMsg,
    strLanguages: ["0", ...langs.value].join(","),
    intPosWaitSec: Number(c.intPosWaitSec),
    intScanValidMin: Number(c.intScanValidMin),
    intBannerSlideSec: Number(c.intBannerSlideSec),
    blnUseBanner: c.blnUseBanner ? 1 : 0,
    lngBannerSize: c.lngBannerSize,
    strPrintLogoFile: c.strPrintLogoFile,
    strPrintMsg: c.strPrintMsg,
    strPrintSubMsg: c.strPrintSubMsg,
    blnUseAlert: c.blnUseAlert ? 1 : 0,
    strAlertTel1: c.strAlertTel1,
    strAlertTel2: c.strAlertTel2,
    strAlertTel3: c.strAlertTel3,
  };
  const res = await run(() => qrSaveStoreConfig(groupCd.value, cur.value.storeCd, body));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const code = cur.value.storeCd;
  await loadConfig(code, cur.value.storeNm);
  done("저장했습니다.");
};

/** 시험 문자: 지금 입력된 번호로 보냄 (저장 안 해도 됨). */
const sendAlertTest = async () => {
  const c = cfg.value;
  if (!cur.value.storeCd) return warn("매장을 골라 조회해 주세요.");
  const tels = [c.strAlertTel1, c.strAlertTel2, c.strAlertTel3];
  const badTel = tels.findIndex((t) => t && !isMobile(t));
  if (badTel >= 0) return warn(`알림 받을 번호 ${badTel + 1}을 휴대폰 번호(01로 시작, 10~11자리)로 입력해 주세요.`);
  const list = [...new Set(tels.filter(Boolean))];
  if (!list.length) return warn("시험 문자를 받을 번호를 하나 이상 넣어 주세요.");
  if (!(await ask(`${list.join(", ")} 번호로 시험 문자를 보낼까요?`, "보내기", "취소"))) return;
  const res = await run(() =>
    qrSendAlertTest(groupCd.value, cur.value.storeCd, {
      strAlertTel1: c.strAlertTel1,
      strAlertTel2: c.strAlertTel2,
      strAlertTel3: c.strAlertTel3,
    })
  );
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  const failed = Array.isArray(d.failed) ? d.failed : [];
  if (failed.length) return warn(`${failed.map((x) => `${x.tel}: ${x.message}`).join(" / ")} 번호는 보내지 못했습니다.`);
  done("시험 문자를 보냈습니다. 휴대폰에서 확인해 주세요.");
};

const uploadLogo = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) return warn("이미지는 2MB 이하만 올릴 수 있습니다.");
  const res = await run(() => qrUploadImage(groupCd.value, cur.value.storeCd, "logo", file));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  cfg.value.strPrintLogoFile = dataOf(res).path || "";
};
</script>

<style scoped>
.qr012-search-panel {
  /* 조회 AREA 통일 (기준 STK32_001INS): 콤보 높이 2rem·테두리 #cbd5e1, 매장 콤보 18rem, 그룹·구분 콤보 8rem */
  --qr012-pad: 6.5rem;
  --qr012-gap: 2.5rem;
  --qr012-ctl-w: 18rem;
  --qr012-sub-w: 8rem;
  --qr012-border: #cbd5e1;
  padding: 0.75rem var(--qr012-pad);
}
.qr012-search-grid {
  display: grid;
  grid-template-columns: repeat(1, max-content);
  justify-content: start;
  column-gap: var(--qr012-gap);
  row-gap: 0.625rem;
  align-items: center;
  width: 100%;
  min-width: 0;
}
@media (max-width: 1280px) {
  .qr012-search-panel {
    --qr012-pad: 2rem;
    --qr012-gap: 1.5rem;
  }
}
.qr012-cell {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  min-width: 0;
  min-height: 2rem;
}
.qr012-label {
  flex: 0 0 auto;
  width: max-content;
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(17 24 39);
  white-space: nowrap;
}
.qr012-cell-field {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;
}
/* 매장 PickStore (compact) — 안쪽 제목 숨김, 그룹·구분 콤보는 작게, 매장 콤보는 --ctl-w */
.qr012-pick-slot :deep(> div.flex.text-base) {
  width: auto !important;
  max-width: none !important;
  min-width: 0;
  margin: 0 !important;
  align-items: center;
  gap: 0.5rem !important;
}
.qr012-pick-slot :deep(> div.flex > div:first-child) {
  display: none;
}
.qr012-pick-slot :deep(select) {
  box-sizing: border-box;
  width: var(--qr012-sub-w) !important;
  height: 2rem !important;
  border: 1px solid var(--qr012-border) !important;
  border-radius: 0.375rem;
}
.qr012-pick-slot :deep(.relative.min-w-0.flex-1) {
  flex: 0 0 var(--qr012-ctl-w) !important;
  width: var(--qr012-ctl-w) !important;
  min-width: 0 !important;
  max-width: var(--qr012-ctl-w) !important;
}
.qr012-pick-slot :deep(.pickstore-vs-shell) {
  box-sizing: border-box;
  width: 100% !important;
  max-width: none !important;
  height: 2rem !important;
  border: 1px solid var(--qr012-border) !important;
}

.qr012-body {
  padding-right: 1.25rem;
  overflow-y: auto;
}
/* 매장을 조회하기 전 */
.qr012-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  height: 100%;
  min-height: 20rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.5rem;
  color: #94a3b8;
}
.qr012-empty svg {
  width: 3.5rem;
  height: 3.5rem;
}
.qr012-empty-t {
  font-size: 1.05rem;
  font-weight: 700;
  color: #334155;
}
.qr012-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-bottom: 1.5rem;
}
/* 매장 머리 */
.qr012-head {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.625rem 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
}
.qr012-store {
  font-size: 1.125rem;
  font-weight: 700;
  color: #0f172a;
}
.qr012-store-cd {
  margin-left: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #94a3b8;
}
.qr012-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  row-gap: 0.25rem;
  margin-top: 0.375rem;
  font-size: 0.9375rem;
}
/* 요약은 글자로만 (테두리·둥근 모양 없이), 사이는 옅은 세로선 */
.qr012-chips-lb {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
  font-weight: 700;
  color: #1f2937;
}
.qr012-chips-lb::before {
  content: "•";
  margin-right: 0.375rem;
  color: #64748b;
}
.qr012-chip {
  font-weight: 600;
  color: #475569;
}
.qr012-chip + .qr012-chip::before {
  content: "";
  display: inline-block;
  width: 1px;
  height: 0.8125rem;
  margin: 0 0.625rem;
  background: #cbd5e1;
  vertical-align: -0.0625rem;
}
/* 요약 항목은 모두 같은 색 (사용·미사용도 글자로만 구분). 색은 [저장] 안내에만 */
.qr012-chip--gray {
  color: #64748b;
}
.qr012-chip--dirty {
  color: #c2410c;
  font-weight: 700;
}
.qr012-warn {
  padding: 0.5rem 0.75rem;
  font-size: 0.8125rem;
  color: #9a3412;
  background: #fff7ed;
  border: 1px solid #fdba74;
  border-radius: 0.5rem;
}
/* 본문: 설정 카드 | 미리보기 */
.qr012-main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 21rem;
  gap: 1.25rem;
  align-items: start;
}
.qr012-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  align-items: start;
}
.qr012-col {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
}
@media (max-width: 1400px) {
  .qr012-cards {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 1100px) {
  .qr012-main {
    grid-template-columns: minmax(0, 1fr);
  }
}
/* 영역: 메뉴 등록(MST01_003INS)과 같은 모양 — 제목(아이콘 + 15px 굵게) 아래 회색 라벨 칸 + 흰 값 칸 표 */
.qr012-card {
  --qr012-c: #475569;
  min-width: 0;
}
.qr012-card--order { --qr012-c: #2563eb; }
.qr012-card--banner { --qr012-c: #db2777; }
.qr012-card--time { --qr012-c: #0d9488; }
.qr012-card--print { --qr012-c: #7c3aed; }
.qr012-card--alert { --qr012-c: #ea580c; }
.qr012-card--info { --qr012-c: #64748b; }
.qr012-card-t {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.qr012-card-ic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1.25rem;
  height: 1.25rem;
  color: var(--qr012-c);
}
.qr012-card-ic svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.qr012-card-tt {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  font-size: 1.0625rem;
  font-weight: 800;
  line-height: 1.25rem;
  color: #111827;
}
.qr012-card-tt small {
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}
.qr012-tt-row {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}
.qr012-card-tt small.qr012-tt-side {
  margin: 0 0 0 0.25rem;
}
.qr012-opt {
  padding: 0.05rem 0.4rem;
  border-radius: 0.25rem;
  background: #e2e8f0;
  font-size: 0.7rem;
  font-style: normal;
  font-weight: 700;
  line-height: 1.3;
  color: #64748b;
}
.qr012-fold {
  margin-left: auto;
  padding: 0.2rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #475569;
}
.qr012-fold:hover {
  background: #f1f5f9;
}
/* 표 */
.qr012-tbl {
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  overflow: hidden;
  background: #fff;
}
/* 설정 한 줄 = 라벨 칸(이름) | 값 칸(스위치·입력 + 아래 설명) */
.qr012-item {
  display: grid;
  grid-template-columns: 8.5rem minmax(0, 1fr);
  grid-template-rows: auto auto;
  min-height: 2.5rem;
  border-top: 1px solid #e5e7eb;
}
.qr012-tbl > .qr012-item:first-child {
  border-top: 0;
}
label.qr012-item {
  cursor: pointer;
}
.qr012-item-txt {
  display: contents;
}
.qr012-item-txt b {
  grid-column: 1;
  grid-row: 1 / span 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.4375rem 0.5rem;
  border-right: 1px solid #e5e7eb;
  background: #edf2f7;
  color: #1f2937;
  font-size: 0.9375rem;
  font-weight: 700;
  text-align: center;
  word-break: keep-all;
}
.qr012-item > :not(.qr012-item-txt) {
  grid-column: 2;
  grid-row: 1;
  justify-self: start;
  align-self: center;
  margin: 0.4375rem 0.625rem 0;
}
.qr012-item > input.qr012-input {
  justify-self: stretch;
  width: auto;
}
.qr012-item-txt small {
  grid-column: 2;
  grid-row: 2;
  padding: 0.25rem 0.625rem 0.4375rem;
  font-size: 0.875rem;
  line-height: 1.4;
  color: #475569;
}
.qr012-item--col > .qr012-row,
.qr012-item--col > .qr012-pills,
.qr012-item--col > .qr012-sizes {
  justify-self: stretch;
}
.qr012-item--dim > :not(.qr012-item-txt),
.qr012-item--dim .qr012-item-txt small {
  opacity: 0.45;
}
.qr012-fixed {
  flex: 0 0 auto;
  padding: 0.2rem 0.7rem;
  border-radius: 999px;
  background: #f1f5f9;
  font-size: 0.85rem;
  font-weight: 700;
  color: #334155;
}
/* 켜기/끄기 스위치 (켜짐 = 초록) */
.qr012-switch {
  position: relative;
  flex: 0 0 auto;
  width: 2.75rem;
  height: 1.5rem;
}
.qr012-switch input {
  position: absolute;
  inset: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.qr012-switch i {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #cbd5e1;
  transition: background 0.18s;
}
.qr012-switch i::after {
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
.qr012-switch input:checked + i {
  background: #22c55e;
}
.qr012-switch input:checked + i::after {
  transform: translateX(1.25rem);
}
.qr012-switch input:focus-visible + i {
  outline: 2px solid #f97316;
  outline-offset: 2px;
}
/* 언어 고르기 (누르는 알약 버튼, 선택 = 주황) */
.qr012-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.qr012-pill {
  display: inline-flex;
  align-items: center;
  height: 2.25rem;
  padding: 0 0.9rem;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
  background: #fff;
  font-size: 1rem;
  font-weight: 600;
  color: #475569;
  cursor: pointer;
  user-select: none;
}
.qr012-pill input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.qr012-pill--on {
  border-color: #f97316;
  background: #fff7ed;
  color: #c2410c;
}
.qr012-pill--on::before {
  content: "✓";
  margin-right: 0.3rem;
}
.qr012-pill--lock {
  cursor: default;
  opacity: 0.75;
}
/* 배너 크기 (그림 카드) */
.qr012-sizes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}
.qr012-size {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  cursor: pointer;
}
.qr012-size input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.qr012-size b {
  display: block;
  font-size: 1rem;
  color: #0f172a;
}
.qr012-size small {
  font-size: 0.875rem;
  color: #64748b;
}
.qr012-size--on {
  border-color: #f97316;
  background: #fff7ed;
}
.qr012-size-pic {
  display: block;
  width: 100%;
  border-radius: 0.375rem;
  background: linear-gradient(135deg, #fdba74, #fb7185);
}
.qr012-size-pic--big {
  aspect-ratio: 1080 / 400;
}
.qr012-size-pic--strip {
  aspect-ratio: 1080 / 180;
  margin-bottom: auto;
}
.qr012-unit {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  flex: 0 0 auto;
  font-size: 0.875rem;
  color: #475569;
}
.qr012-input {
  height: 2.25rem;
  padding: 0 0.6rem;
  font-size: 1rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
  width: 100%;
}
.qr012-input:focus {
  outline: none;
  border-color: #f97316;
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.15);
}
.qr012-num {
  width: 4.5rem;
  text-align: right;
  font-weight: 700;
}
.qr012-time {
  width: 8.5rem;
}
.qr012-tel {
  width: 9.5rem;
  min-width: 0;
  flex: 1 1 8rem;
  max-width: 11rem;
}
.qr012-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.875rem;
}
.qr012-hint {
  font-size: 0.875rem;
  color: #475569;
}
.qr012-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12rem;
  height: 3.5rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.5rem;
  background: #fff;
}
.qr012-logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.qr012-btn-add {
  color: #3f6212;
  border-color: #bef264;
  background-color: #f7fee7;
}
.qr012-btn-add:hover:not(:disabled) {
  background-color: #ecfccb;
  border-color: #a3e635;
}
/* 현재 상태 (읽기만): 라벨 칸 | 값 */
.qr012-info {
  display: grid;
  grid-template-columns: 8.5rem auto 1fr;
  align-items: center;
  gap: 0 0.5rem;
  min-height: 2.5rem;
  border-top: 1px solid #e5e7eb;
  font-size: 0.9375rem;
}
.qr012-tbl > .qr012-info:first-child {
  border-top: 0;
}
.qr012-info span {
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  border-right: 1px solid #e5e7eb;
  background: #edf2f7;
  color: #1f2937;
  font-size: 0.9375rem;
  font-weight: 700;
}
.qr012-info b {
  padding-left: 0.125rem;
  font-weight: 600;
  color: #111827;
}
.qr012-info small {
  color: #64748b;
}
.qr012-info-empty {
  margin: 0;
  padding: 0.75rem 1rem;
}

/* ---------- 미리보기 ---------- */
.qr012-preview {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.qr012-pv-title {
  position: relative;
  align-self: stretch;
  margin-bottom: 0.5rem;
  padding-left: 0.6rem;
  font-size: 1rem;
  font-weight: 700;
  color: #1e293b;
}
.qr012-pv-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.2rem;
  bottom: 0.2rem;
  width: 3px;
  border-radius: 2px;
  background: #2563eb;
}
.qr012-pv-title small {
  margin-left: 0.25rem;
  font-weight: 500;
  color: #94a3b8;
}
/* 마우스를 올린 설정 = 미리보기 그 자리 주황 테두리 */
.qr012-hl {
  outline: 2.5px solid #f97316 !important;
  outline-offset: 2px;
  border-radius: 0.375rem;
}
.qr012-phone {
  position: relative;
  width: 17rem;
  padding: 0.6rem;
  border-radius: 2.25rem;
  background: #1f2937;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
}
.qr012-ph-notch {
  position: absolute;
  top: 0.6rem;
  left: 50%;
  z-index: 3;
  width: 5rem;
  height: 1.1rem;
  transform: translateX(-50%);
  border-radius: 0 0 0.75rem 0.75rem;
  background: #1f2937;
}
.qr012-ph-screen {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  height: 31rem;
  padding: 1.5rem 0.75rem 0.75rem;
  border-radius: 1.75rem;
  background: #fff;
  overflow: hidden;
}
.qr012-ph-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}
.qr012-ph-store {
  min-width: 0;
  overflow: hidden;
  font-size: 0.8rem;
  font-weight: 800;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #0f172a;
}
.qr012-ph-langs {
  display: flex;
  gap: 0.15rem;
  flex: 0 0 auto;
}
.qr012-ph-langs span {
  padding: 0.05rem 0.3rem;
  border-radius: 0.25rem;
  background: #f1f5f9;
  font-size: 0.6rem;
  font-weight: 700;
  color: #64748b;
}
.qr012-ph-langs span.on {
  background: #1f2937;
  color: #fff;
}
.qr012-ph-table {
  font-size: 0.68rem;
  color: #94a3b8;
}
.qr012-ph-banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #fdba74, #fb7185);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 800;
}
.qr012-ph-banner.big {
  aspect-ratio: 1080 / 400;
}
.qr012-ph-banner.strip {
  aspect-ratio: 1080 / 180;
}
.qr012-ph-banner .dots {
  position: absolute;
  bottom: 0.25rem;
  display: flex;
  gap: 0.2rem;
}
.qr012-ph-banner .dots b {
  width: 0.3rem;
  height: 0.3rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
}
.qr012-ph-banner .dots b:first-child {
  background: #fff;
}
.qr012-ph-banner.strip .dots {
  display: none;
}
.qr012-ph-nobanner {
  padding: 0.4rem;
  font-size: 0.68rem;
  text-align: center;
  color: #94a3b8;
}
.qr012-ph-time {
  padding: 0.3rem 0.5rem;
  border-radius: 0.375rem;
  background: #f1f5f9;
  font-size: 0.66rem;
  font-weight: 600;
  color: #475569;
}
.qr012-ph-tabs {
  display: flex;
  gap: 0.6rem;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.68rem;
  color: #94a3b8;
}
.qr012-ph-tabs span {
  padding-bottom: 0.25rem;
}
.qr012-ph-tabs .on {
  font-weight: 800;
  color: #0f172a;
  border-bottom: 2px solid #0f172a;
}
.qr012-ph-menus {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.qr012-ph-menu {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.qr012-ph-menu i {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.5rem;
  background: #f1f5f9;
}
.qr012-ph-menu span {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.3rem;
}
.qr012-ph-menu b,
.qr012-ph-menu em {
  display: block;
  height: 0.45rem;
  border-radius: 999px;
  background: #e2e8f0;
}
.qr012-ph-menu b {
  width: 70%;
}
.qr012-ph-menu em {
  width: 40%;
}
.qr012-ph-bottom {
  display: flex;
  gap: 0.4rem;
  margin-top: auto;
}
.qr012-ph-bottom span {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 2.1rem;
  border-radius: 0.6rem;
  font-size: 0.7rem;
  font-weight: 800;
}
.qr012-ph-bottom .call {
  flex: 0 0 4.5rem;
  border: 1.5px solid #1f2937;
  color: #1f2937;
}
.qr012-ph-bottom .cart {
  flex: 1;
  background: #1f2937;
  color: #fff;
}
.qr012-ph-pop {
  position: absolute;
  left: 0.75rem;
  right: 0.75rem;
  bottom: 3.5rem;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25);
  text-align: center;
}
.qr012-ph-pop b {
  font-size: 0.8rem;
  color: #0f172a;
}
.qr012-ph-pop small {
  font-size: 0.66rem;
  color: #64748b;
}
.qr012-ph-pop div {
  display: flex;
  justify-content: center;
  gap: 0.3rem;
}
.qr012-ph-pop div span {
  width: 1.6rem;
  height: 1.6rem;
  line-height: 1.6rem;
  border-radius: 50%;
  background: #f1f5f9;
  font-size: 0.68rem;
  font-weight: 700;
}
.qr012-ph-pop div span.on {
  background: #1f2937;
  color: #fff;
}
.qr012-ph-block {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.94);
  text-align: center;
}
.qr012-ph-block b {
  font-size: 0.85rem;
  color: #0f172a;
}
.qr012-ph-block small {
  font-size: 0.7rem;
  color: #64748b;
}
/* QR 스티커 (인쇄 양식과 같은 모양) */
.qr012-sticker {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  width: 13rem;
  padding: 0.9rem 0.75rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.75rem;
  background: #fff;
  text-align: center;
}
.qr012-sticker .logo {
  max-width: 70%;
  max-height: 2.25rem;
  object-fit: contain;
}
.qr012-sticker .store {
  font-size: 0.9rem;
  font-weight: 700;
  color: #1f2937;
}
.qr012-sticker .store.small {
  font-size: 0.7rem;
  color: #4b5563;
}
.qr012-sticker .msg {
  font-size: 0.9rem;
  font-weight: 800;
  color: #ea580c;
}
.qr012-sticker .qr {
  width: 7rem;
  height: 7rem;
  padding: 0.3rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}
.qr012-sticker .qr :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}
.qr012-sticker .tbl {
  padding: 0.1rem 0.9rem;
  border-radius: 999px;
  background: #1f2937;
  font-size: 0.85rem;
  font-weight: 800;
  color: #fff;
}
.qr012-sticker .sub {
  font-size: 0.62rem;
  color: #4b5563;
}
</style>
