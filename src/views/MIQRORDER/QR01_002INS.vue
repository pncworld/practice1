<!-- /*--############################################################################
# Filename : QR01_002INS.vue
# Description : QR ORDER > 매장 QR 설정 (QR 사용·주문 시간·언어·재스캔 시간·배너 넘김 시간·인쇄 양식·POS 인증키)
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
      <!-- 브랜드 QR 매장 목록 -->
      <div class="qr012-left">
        <div class="qr012-title">QR 설정 매장 <span class="qr012-count">{{ stores.length }}개</span></div>
        <div class="qr012-grid">
          <Realgrid
            :progname="'QR01_002INS_VUE'"
            :progid="1"
            :rowData="storeRows"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :moveFocusbyIndex="storeFocus"
            :documentTitle="'QR01_002INS'"
            @selectedIndex="onStoreRow"></Realgrid>
        </div>
        <p class="qr012-hint mt-1">목록을 누르면 그 매장 설정을 엽니다. 설정이 없는 매장은 위 [매장]에서 골라 [조회] 후 저장하면 목록에 생깁니다.</p>
      </div>

      <!-- 설정 -->
      <div class="qr012-right">
        <div class="qr012-title">
          {{ cur.storeCd ? `${cur.storeNm}(${cur.storeCd})` : "매장을 골라 조회해 주세요" }}
          <span v-if="cur.storeCd && !cfg.blnExists" class="qr012-badge">설정 없음 · 기본값</span>
          <span v-if="dirty" class="qr012-dirty">수정 중</span>
        </div>
        <p v-if="cur.storeCd && !cfg.blnStoreInQr" class="qr012-warn">
          이 매장은 QR DB 기준 데이터(115 → QR DB 복사)에 없어서 저장할 수 없습니다. 기준 데이터 복사를 먼저 해 주세요.
        </p>

        <div v-if="cur.storeCd" class="qr012-scroll">
          <section class="qr012-sec">
            <h3 class="qr012-sec-title">주문</h3>
            <div class="qr012-form">
              <div class="qr012-flabel">QR 주문 사용</div>
              <label class="qr012-check"><input v-model="cfg.blnUse" type="checkbox" /> 사용 (끄면 손님이 QR 로 들어올 수 없음)</label>

              <div class="qr012-flabel">결제 방식</div>
              <div class="qr012-text">후불 (주문만 받고 계산은 POS)</div>

              <div class="qr012-flabel">인원 입력</div>
              <label class="qr012-check"><input v-model="cfg.blnAskCustCnt" type="checkbox" /> 첫 주문 때 인원을 받음</label>

              <div class="qr012-flabel">직원 호출</div>
              <label class="qr012-check"><input v-model="cfg.blnUseCall" type="checkbox" /> 사용 (호출 항목은 다국어관리 호출 1~20)</label>

              <div class="qr012-flabel">주문 받는 시간</div>
              <div class="qr012-row">
                <input v-model="cfg.strOrderFromTime" type="time" class="qr012-input qr012-time" aria-label="주문 시작 시각" />
                <span>~</span>
                <input v-model="cfg.strOrderToTime" type="time" class="qr012-input qr012-time" aria-label="주문 끝 시각" />
                <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="clearTime">시간 제한 없음</button>
              </div>

              <label class="qr012-flabel" for="qr012-closed">마감 안내 문구</label>
              <input id="qr012-closed" v-model="cfg.strClosedMsg" class="qr012-input" maxlength="200" placeholder="주문 받지 않는 시간에 손님 화면에 보여 줄 문구" />

              <div class="qr012-flabel">손님 화면 언어</div>
              <div class="qr012-row">
                <label class="qr012-check"><input type="checkbox" checked disabled /> 한국어</label>
                <label class="qr012-check"><input v-model="langs" type="checkbox" value="1" /> 영어</label>
                <label class="qr012-check"><input v-model="langs" type="checkbox" value="2" /> 중국어</label>
                <label class="qr012-check"><input v-model="langs" type="checkbox" value="4" /> 일본어</label>
              </div>
            </div>
          </section>

          <section class="qr012-sec">
            <h3 class="qr012-sec-title">시간 기준</h3>
            <div class="qr012-form">
              <label class="qr012-flabel" for="qr012-scan">QR 다시 스캔</label>
              <div class="qr012-row">
                <input id="qr012-scan" v-model="cfg.intScanValidMin" class="qr012-input qr012-num" inputmode="numeric" maxlength="4" v-on="scanDigits" />
                <span>분 (5~1440, 기본 30) 지나면 매장 안이라도 QR 을 다시 찍어야 주문·호출</span>
              </div>
              <label class="qr012-flabel" for="qr012-slide">배너 넘김</label>
              <div class="qr012-row">
                <input id="qr012-slide" v-model="cfg.intBannerSlideSec" class="qr012-input qr012-num" inputmode="numeric" maxlength="2" v-on="slideDigits" />
                <span>초 (2~30, 기본 4) 마다 다음 배너</span>
              </div>
              <label class="qr012-flabel" for="qr012-wait">POS 미수신 안내</label>
              <div class="qr012-row">
                <input id="qr012-wait" v-model="cfg.intPosWaitSec" class="qr012-input qr012-num" inputmode="numeric" maxlength="3" v-on="waitDigits" />
                <span>초 (10~600, 기본 60) 넘게 POS 가 주문을 안 가져가면 손님 화면에 접수 대기 안내</span>
              </div>
            </div>
          </section>

          <section class="qr012-sec">
            <h3 class="qr012-sec-title">QR 인쇄 양식</h3>
            <div class="qr012-form">
              <div class="qr012-flabel">로고</div>
              <div class="qr012-row">
                <div class="qr012-logo">
                  <img v-if="cfg.strPrintLogoFile" :src="qrImageUrl(cfg.strPrintLogoFile)" alt="인쇄 로고" />
                  <span v-else class="qr012-hint">로고 없음 (매장명만 인쇄)</span>
                </div>
                <label class="pnc-sub-btn qr012-btn-add">
                  <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11V3M4.5 6.5 8 3l3.5 3.5M3 13h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
                  로고 올리기
                  <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" @change="uploadLogo" />
                </label>
                <button v-if="cfg.strPrintLogoFile" type="button" class="pnc-sub-btn pnc-sub-btn--gray" @click="cfg.strPrintLogoFile = ''">로고 빼기</button>
              </div>
              <label class="qr012-flabel" for="qr012-pmsg">큰 문구</label>
              <input id="qr012-pmsg" v-model="cfg.strPrintMsg" class="qr012-input" maxlength="100" :placeholder="DEFAULT_PRINT_MSG" />
              <label class="qr012-flabel" for="qr012-psub">작은 문구</label>
              <input id="qr012-psub" v-model="cfg.strPrintSubMsg" class="qr012-input" maxlength="200" :placeholder="DEFAULT_PRINT_SUB" />
              <div></div>
              <p class="qr012-hint">비우면 기본 문구로 인쇄합니다. 로고는 jpg·png·webp 2MB 이하, 가로로 긴 이미지가 잘 맞습니다.</p>
            </div>
          </section>

          <section class="qr012-sec">
            <h3 class="qr012-sec-title">POS 인증키</h3>
            <div class="qr012-form">
              <div class="qr012-flabel">인증키</div>
              <div class="qr012-row">
                <code class="qr012-key">{{ cfg.blnHasKey ? cfg.strPosAuthKey : "발급 안 됨" }}</code>
                <button
                  type="button"
                  class="pnc-sub-btn qr012-btn-add"
                  :disabled="!cfg.blnExists || !cfg.blnKeyAdmin"
                  @click="issueKey">
                  {{ cfg.blnHasKey ? "재발급" : "발급" }}
                </button>
              </div>
              <div></div>
              <p class="qr012-hint">
                POS 에 넣는 키입니다. 보기·발급은 PnC 관리자와 브랜드 최고관리자만 할 수 있습니다. 설정을 먼저 저장해야 발급할 수 있고, 재발급하면 POS 에 넣은 예전 키는 바로 못 씁니다.
              </p>
            </div>
          </section>

          <section v-if="cfg.blnExists" class="qr012-sec">
            <h3 class="qr012-sec-title">현재 상태</h3>
            <div class="qr012-form qr012-form--info">
              <div class="qr012-flabel">매출일자</div>
              <div class="qr012-text">{{ fmtDate(cfg.strSalesDate) || "-" }} <span class="qr012-hint">(POS 개점 때 바뀜)</span></div>
              <div class="qr012-flabel">메뉴 변경</div>
              <div class="qr012-text">{{ cfg.dtmMenuChanged || "-" }}</div>
              <div class="qr012-flabel">등록</div>
              <div class="qr012-text">{{ cfg.dtmInsert || "-" }} {{ cfg.strInsertUser || "" }}</div>
              <div class="qr012-flabel">수정</div>
              <div class="qr012-text">{{ cfg.dtmUpdate || "-" }} {{ cfg.strUpdateUser || "" }}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { useStore } from "vuex";
import Swal from "sweetalert2";
import PageName from "@/components/pageName.vue";
import PickStore from "@/components/pickStore.vue";
import Realgrid from "@/components/realgrid.vue";
import { insertPageLog } from "@/customFunc/customFunc";
import { makeDigitsOnlyHandlers } from "@/utils/inputRestrict";
import {
  qrGetStoreConfig,
  qrGetStoreConfigList,
  qrImageUrl,
  qrIssuePosAuthKey,
  qrSaveStoreConfig,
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
const pickStoreNm = ref("");
const cur = ref({ storeCd: 0, storeNm: "" });

const onGroup = (v) => {
  if (Number(v) !== Number(groupCd.value)) {
    groupCd.value = Number(v) || 0;
    stores.value = [];
    cur.value = { storeCd: 0, storeNm: "" };
    setCfg(null);
  }
};
const onStore = (v) => {
  pickStoreCd.value = Number(v) || 0;
};

/* ---------- 매장 목록 ---------- */
const stores = ref([]);
const storeFocus = ref(-1);
const storeSel = ref(-1);
const langNm = (s) =>
  String(s || "0")
    .split(",")
    .map((x) => ({ 0: "한", 1: "영", 2: "중", 4: "일" })[x.trim()] || "")
    .filter(Boolean)
    .join("·");
const storeRows = computed(() =>
  stores.value.map((s) => ({
    lngStoreCode: s.lngStoreCode,
    strStoreName: s.strStoreName || "",
    strUseNm: Number(s.blnUse) ? "사용" : "안 함",
    strLangNm: langNm(s.strLanguages),
    intScanValidMin: s.intScanValidMin,
    intBannerSlideSec: s.intBannerSlideSec,
    strKeyNm: Number(s.blnHasKey) ? "있음" : "없음",
    strSalesDate: fmtDate(s.strSalesDate),
    dtmUpdate: s.dtmUpdate || "",
    strUpdateUser: s.strUpdateUser || "",
  }))
);

const loadStores = async () => {
  const res = await run(() => qrGetStoreConfigList(groupCd.value));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  stores.value = dataOf(res).stores || [];
};

/* ---------- 설정 ---------- */
const emptyCfg = () => ({
  blnExists: 0,
  blnStoreInQr: 1,
  blnKeyAdmin: 0,
  blnUse: false,
  blnAskCustCnt: false,
  blnUseCall: true,
  strOrderFromTime: "",
  strOrderToTime: "",
  strClosedMsg: "",
  intPosWaitSec: "60",
  intScanValidMin: "30",
  intBannerSlideSec: "4",
  strPrintLogoFile: "",
  strPrintMsg: "",
  strPrintSubMsg: "",
  blnHasKey: 0,
  strPosAuthKey: "",
});
const cfg = ref(emptyCfg());
const langs = ref([]);
const snap = ref("");
const editPart = () => {
  const c = cfg.value;
  return JSON.stringify([
    c.blnUse, c.blnAskCustCnt, c.blnUseCall, c.strOrderFromTime, c.strOrderToTime, c.strClosedMsg,
    String(c.intPosWaitSec), String(c.intScanValidMin), String(c.intBannerSlideSec),
    c.strPrintLogoFile, c.strPrintMsg, c.strPrintSubMsg, langs.value.slice().sort(),
  ]);
};
const dirty = computed(() => cur.value.storeCd > 0 && editPart() !== snap.value);

const setCfg = (d) => {
  const c = emptyCfg();
  if (d) {
    c.blnExists = Number(d.blnExists) || 0;
    c.blnStoreInQr = Number(d.blnStoreInQr) || 0;
    c.blnKeyAdmin = Number(d.blnKeyAdmin) || 0;
    c.blnUse = Number(d.blnUse) === 1;
    c.blnAskCustCnt = Number(d.blnAskCustCnt) === 1;
    c.blnUseCall = Number(d.blnUseCall) === 1;
    c.strOrderFromTime = toTime(d.strOrderFromTime);
    c.strOrderToTime = toTime(d.strOrderToTime);
    c.strClosedMsg = d.strClosedMsg || "";
    c.intPosWaitSec = String(d.intPosWaitSec ?? 60);
    c.intScanValidMin = String(d.intScanValidMin ?? 30);
    c.intBannerSlideSec = String(d.intBannerSlideSec ?? 4);
    c.strPrintLogoFile = d.strPrintLogoFile || "";
    c.strPrintMsg = d.strPrintMsg || "";
    c.strPrintSubMsg = d.strPrintSubMsg || "";
    c.blnHasKey = Number(d.blnHasKey) || 0;
    c.strPosAuthKey = d.strPosAuthKey || "";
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
  if (!(pickStoreCd.value > 0)) return warn("매장을 골라 주세요.");
  if (dirty.value && !(await askLeave())) return;
  await loadStores();
  if (await loadConfig(pickStoreCd.value, pickStoreNm.value)) {
    storeSel.value = stores.value.findIndex((s) => Number(s.lngStoreCode) === pickStoreCd.value);
    await refocusStore(storeSel.value);
  }
};

const refocusStore = async (i) => {
  storeFocus.value = -1;
  await nextTick();
  storeFocus.value = i;
};

const onStoreRow = async (index) => {
  const s = stores.value[index];
  if (!s || Number(s.lngStoreCode) === cur.value.storeCd) return;
  if (dirty.value && !(await askLeave())) {
    await refocusStore(storeSel.value);
    return;
  }
  if (await loadConfig(Number(s.lngStoreCode), s.strStoreName)) storeSel.value = index;
};

const clearTime = () => {
  cfg.value.strOrderFromTime = "";
  cfg.value.strOrderToTime = "";
};

const scanDigits = digitsOn((v) => (cfg.value.intScanValidMin = v));
const slideDigits = digitsOn((v) => (cfg.value.intBannerSlideSec = v));
const waitDigits = digitsOn((v) => (cfg.value.intPosWaitSec = v));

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
    strPrintLogoFile: c.strPrintLogoFile,
    strPrintMsg: c.strPrintMsg,
    strPrintSubMsg: c.strPrintSubMsg,
  };
  const res = await run(() => qrSaveStoreConfig(groupCd.value, cur.value.storeCd, body));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const code = cur.value.storeCd;
  await loadStores();
  await loadConfig(code, cur.value.storeNm);
  storeSel.value = stores.value.findIndex((s) => Number(s.lngStoreCode) === code);
  await refocusStore(storeSel.value);
  done("저장했습니다.");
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

const issueKey = async () => {
  const c = cfg.value;
  if (!c.blnExists) return warn("설정을 먼저 저장해 주세요.");
  if (dirty.value) return warn("바뀐 설정을 먼저 저장해 주세요.");
  const text = c.blnHasKey
    ? "POS 인증키를 재발급할까요? 재발급하면 POS 에 넣은 예전 키는 바로 못 쓰고, POS 에 새 키를 넣어야 주문을 가져갑니다."
    : "POS 인증키를 발급할까요?";
  if (!(await ask(text, c.blnHasKey ? "재발급" : "발급", "취소"))) return;
  const res = await run(() => qrIssuePosAuthKey(groupCd.value, cur.value.storeCd));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const key = dataOf(res).strPosAuthKey || "";
  await loadConfig(cur.value.storeCd, cur.value.storeNm);
  await loadStores();
  const r = await Swal.fire({
    icon: "success",
    title: "POS 인증키",
    html: `<div style="font-family:monospace;font-size:15px;word-break:break-all;padding:8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc">${key}</div><p style="margin-top:8px;font-size:13px;color:#64748b">POS 에 이 키를 넣어 주세요.</p>`,
    showCancelButton: true,
    confirmButtonText: "복사",
    cancelButtonText: "닫기",
  });
  if (r.isConfirmed && key) {
    try {
      await navigator.clipboard.writeText(key);
      done("인증키를 복사했습니다.");
    } catch (err) {
      warn("복사하지 못했습니다. 키를 직접 선택해 복사해 주세요.");
    }
  }
};
</script>

<style scoped>
.qr012-search-panel {
  --qr012-pad: 7rem;
  --qr012-label-w: 4rem;
  padding: 0.6rem var(--qr012-pad);
  border: 1px solid #cbd5e1;
}
.qr012-search-grid {
  display: grid;
  grid-template-columns: minmax(0, 32rem);
  align-items: center;
}
@media (max-width: 1280px) {
  .qr012-search-panel {
    --qr012-pad: 2rem;
  }
}
.qr012-cell {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 2rem;
}
.qr012-label {
  flex: 0 0 var(--qr012-label-w);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
}
.qr012-cell-field {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
}
.qr012-cell-field > *,
.qr012-pick-slot :deep(> div) {
  width: 100%;
  min-width: 0;
}

.qr012-body {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  gap: 1rem;
  padding-right: 1.25rem;
}
.qr012-left,
.qr012-right {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.qr012-grid {
  flex: 1 1 auto;
  height: 64vh;
  min-height: 16rem;
}
.qr012-scroll {
  flex: 1 1 auto;
  min-height: 0;
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 0.25rem;
}
.qr012-title {
  position: relative;
  padding-left: 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  line-height: 2rem;
}
.qr012-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.5rem;
  bottom: 0.5rem;
  width: 3px;
  border-radius: 2px;
  background: #2563eb;
}
.qr012-count {
  margin-left: 0.35rem;
  font-weight: 500;
  color: #64748b;
  font-size: 0.8rem;
}
.qr012-badge {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 999px;
}
.qr012-dirty {
  margin-left: 0.5rem;
  padding: 0.1rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #c2410c;
  background: #fff7ed;
  border: 1px solid #fdba74;
  border-radius: 999px;
}
.qr012-warn {
  margin: 0.25rem 0 0.5rem;
  padding: 0.5rem 0.75rem;
  font-size: 0.8125rem;
  color: #9a3412;
  background: #fff7ed;
  border: 1px solid #fdba74;
  border-radius: 0.375rem;
}
.qr012-sec {
  margin-bottom: 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: #f8fafc;
}
/* 소제목은 제목보다 한 단계 아래라 기호를 달리 (점) */
.qr012-sec-title {
  padding: 0.45rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #334155;
  border-bottom: 1px solid #e2e8f0;
}
.qr012-sec-title::before {
  content: "•";
  margin-right: 0.35rem;
  color: #2563eb;
}
.qr012-form {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr);
  gap: 0.45rem 0.75rem;
  align-items: center;
  padding: 0.6rem 0.75rem;
}
.qr012-flabel {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #334155;
}
.qr012-text {
  font-size: 0.85rem;
  color: #1e293b;
}
.qr012-input {
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
  width: 100%;
}
.qr012-num {
  width: 4.5rem;
  text-align: right;
}
.qr012-time {
  width: 8rem;
}
.qr012-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.qr012-check {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.85rem;
  cursor: pointer;
}
.qr012-hint {
  font-size: 0.78rem;
  color: #64748b;
}
.qr012-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 12rem;
  height: 3.5rem;
  border: 1px dashed #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
}
.qr012-logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.qr012-key {
  padding: 0.3rem 0.6rem;
  font-size: 0.85rem;
  background: #fff;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  word-break: break-all;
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
</style>
