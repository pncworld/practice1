<!-- /*--############################################################################
# Filename : QR01_003INS.vue
# Description : QR ORDER > 테이블 QR 발급·인쇄
#   테이블(115 slsTable → QR DB 복사본)마다 QR 코드(mstQrTable) 발급·재발급·사용 중지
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
        <button class="button new w-auto" @click="issueNew">QR 발급</button>
        <button class="button search w-auto" @click="openCards">전체 보기</button>
        <button class="button print w-auto" @click="openPrint">인쇄</button>
        <button class="button excel w-auto" @click="exportExcel">엑셀</button>
      </div>
    </div>

    <!-- 조회 AREA -->
    <div class="qr013-search-panel mt-3 w-full min-w-0 shrink-0 rounded-lg bg-gray-200">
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
          <div class="qr013-label">테이블</div>
          <div class="qr013-cell-field min-w-0">
            <input
              class="qr013-input"
              placeholder="테이블 번호·이름"
              :value="keyword"
              @compositionstart="onKeyword"
              @compositionupdate="onKeyword"
              @compositionend="onKeyword"
              @input="onKeyword" />
          </div>
        </div>
      </div>
    </div>

    <div class="qr013-body mt-3 min-h-0 flex-1">
      <div class="qr013-left">
        <div class="qr013-subbar">
          <div class="qr013-title">
            테이블 <span class="qr013-count">{{ viewRows.length }}개 · QR 있음 {{ issuedCnt }}개 · 체크 {{ checked.length }}개</span>
          </div>
          <div class="qr013-subbtns">
            <button type="button" class="pnc-sub-btn" :disabled="!checked.length" @click="setUse(1)">
              <svg class="pnc-sub-btn__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              사용
            </button>
            <button type="button" class="pnc-sub-btn pnc-sub-btn--gray" :disabled="!checked.length" @click="setUse(0)">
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
        </div>
        <div class="qr013-grid">
          <Realgrid
            :progname="'QR01_003INS_VUE'"
            :progid="1"
            :rowData="viewRows"
            :showCheckBar="true"
            :selectionStyle="'singleRow'"
            :rowStateeditable="false"
            :setStateBar="false"
            :setFooter="false"
            :documentTitle="'QR01_003INS'"
            @selectedIndex="onRow"
            @checkedRowData="onChecked"></Realgrid>
        </div>
        <p class="qr013-hint mt-1">
          체크한 테이블만 발급·인쇄·내려받기 합니다. 체크하지 않으면 [QR 발급]은 QR 이 없는 테이블 전체, 인쇄·내려받기는 QR 이 있는 테이블 전체가 대상입니다.
        </p>
      </div>

      <!-- 미리보기 -->
      <div class="qr013-right">
        <div class="qr013-title">미리보기</div>
        <div class="qr013-preview">
          <template v-if="cur && cur.strUrl">
            <div class="qr013-prev-name">{{ tableLabel(cur) }}</div>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="qr013-prev-qr" v-html="curSvg"></div>
            <div class="qr013-prev-url">{{ cur.strUrl }}</div>
            <div class="qr013-prev-meta">
              <span :class="Number(cur.blnUse) ? 'qr013-on' : 'qr013-off'">{{ Number(cur.blnUse) ? "사용" : "사용 중지" }}</span>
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
          <p v-else-if="cur" class="qr013-hint">이 테이블은 아직 QR 이 없습니다. 체크하고 [QR 발급]을 눌러 주세요.</p>
          <p v-else class="qr013-hint">왼쪽에서 테이블을 누르면 QR 을 보여 줍니다.</p>
        </div>
        <p class="qr013-hint mt-2">
          재발급하면 QR 주소가 바뀌어 예전에 붙인 QR 은 바로 못 씁니다. 사용 중지는 새로 들어오는 손님만 막고, 이미 주문 중인 손님은 계속 주문할 수 있습니다.
        </p>
      </div>
    </div>
  </div>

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
          <div v-for="c in cards" :key="c.t.lngTableCode" class="qr013-card" :class="{ 'qr013-card--off': !Number(c.t.blnUse) }">
            <div class="qr013-card-name">{{ tableLabel(c.t) }}</div>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div class="qr013-card-qr" v-html="c.svg"></div>
            <div class="qr013-card-code">No. {{ c.t.lngTableCode }} · {{ c.t.strQrCode }}</div>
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
            {{ layout.desc }} QR 한 변 {{ layout.qrMm }}mm. 문구·로고는 [매장 QR 설정]에서 바꿉니다. PDF 로 받으려면 인쇄 창에서 대상(프린터)을 "PDF로 저장"으로 고르세요. 인쇄 창의 배율은 100%(실제 크기), 여백은 "없음"으로 두세요.
          </p>
          <div class="qr013-sample">
            <div class="qr013-tile" :style="{ width: layout.wMm * 1.6 + 'px', height: layout.hMm * 1.6 + 'px' }">
              <img v-if="printCfg.logoUrl" :src="printCfg.logoUrl" alt="" class="qr013-tile-logo" />
              <div class="qr013-tile-store" :class="{ 'qr013-tile-store--small': printCfg.logoUrl }">{{ printCfg.storeName }}</div>
              <div class="qr013-tile-msg">{{ printCfg.msg }}</div>
              <!-- eslint-disable-next-line vue/no-v-html -->
              <div class="qr013-tile-qr" :style="{ width: layout.qrMm * 1.6 + 'px' }" v-html="sampleSvg"></div>
              <div class="qr013-tile-table">{{ printTargets[0] ? tableLabel(printTargets[0]) : "" }}</div>
              <div class="qr013-tile-no">No. {{ printTargets[0]?.lngTableCode }}</div>
              <div class="qr013-tile-sub">{{ printCfg.sub }}</div>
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
import { insertPageLog } from "@/customFunc/customFunc";
import { useFloatPopup } from "@/utils/floatPopup";
import { matchNameWithChoseong } from "@/utils/choseongFilter";
import { qrGetPrintConfig, qrGetTableList, qrImageUrl, qrIssueTableQr, qrSetTableUse } from "@/api/qrorder";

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
const tableLabel = (t) => (t.strTableName ? `${t.strTableName}` : `테이블 ${t.lngTableCode}`);
const svgOf = (url) => QRCode.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 1 });

/* ---------- 매장 ---------- */
const groupCd = ref(store.state.userData?.lngStoreGroup ?? 0);
const storeCd = ref(0);
const pickStoreNm = ref("");
const loadedStore = ref({ cd: 0, nm: "" });
const clearAll = () => {
  tables.value = [];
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
const onStore = (v) => {
  if (Number(v) !== Number(storeCd.value)) {
    storeCd.value = Number(v) || 0;
    clearAll();
  }
};

/* ---------- 목록 ---------- */
const tables = ref([]);
const keyword = ref("");
const onKeyword = (e) => {
  keyword.value = e.target.value;
};
const viewList = computed(() => {
  const k = keyword.value.trim();
  if (!k) return tables.value;
  return tables.value.filter((t) => String(t.lngTableCode).includes(k) || matchNameWithChoseong(t.strTableName || "", k));
});
const stateNm = (t) => {
  if (Number(t.blnSrcMissing)) return "POS 에서 없어진 테이블";
  if (!t.strQrCode) return "QR 없음";
  return "";
};
const viewRows = computed(() =>
  viewList.value.map((t) => ({
    lngTableCode: t.lngTableCode,
    strTableName: t.strTableName || "",
    strQrCode: t.strQrCode || "",
    strUseNm: t.strQrCode ? (Number(t.blnUse) ? "사용" : "사용 중지") : "",
    strStateNm: stateNm(t),
    dtmIssue: t.dtmIssue || "",
    strIssueUser: t.strIssueUser || "",
    strUrl: t.strUrl || "",
  }))
);
const issuedCnt = computed(() => viewList.value.filter((t) => t.strQrCode).length);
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
  const res = await run(() => qrGetTableList(groupCd.value, storeCd.value));
  if (!res) return false;
  if (!isOk(res)) {
    warn(msgOf(res));
    return false;
  }
  const d = dataOf(res);
  tables.value = d.tables || [];
  loadedStore.value = { cd: storeCd.value, nm: d.storeName || pickStoreNm.value };
  checked.value = [];
  if (cur.value) {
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

const needLoaded = () => {
  if (!loadedStore.value.cd) {
    warn("매장을 골라 조회해 주세요.");
    return false;
  }
  return true;
};

/* ---------- 발급·재발급·사용 ---------- */
const issueNew = async () => {
  if (!needLoaded()) return;
  const base = checked.value.length ? checkedTables() : tables.value;
  const targets = base.filter((t) => !t.strQrCode && !Number(t.blnSrcMissing));
  if (!targets.length) {
    return warn(checked.value.length ? "체크한 테이블은 모두 QR 이 있습니다. 바꾸려면 [재발급]을 쓰세요." : "QR 이 없는 테이블이 없습니다.");
  }
  if (!(await ask(`QR 이 없는 테이블 ${targets.length}개에 QR 을 발급할까요?`, "발급", "취소"))) return;
  const res = await run(() => qrIssueTableQr(groupCd.value, storeCd.value, targets.map((t) => t.lngTableCode), "new"));
  if (!res) return;
  if (!isOk(res)) return warn(msgOf(res));
  const d = dataOf(res);
  await loadTables();
  done(`${d.issued || 0}개를 발급했습니다.${d.skipped ? ` (${d.skipped}개는 건너뜀)` : ""}`);
};

const reissue = async () => {
  if (!needLoaded()) return;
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
  if (!needLoaded()) return;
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
  const base = checked.value.length ? checkedTables() : viewList.value;
  return base.filter((t) => t.strUrl);
};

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
  const nm = safeName(t.strTableName);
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
  if (!needLoaded()) return;
  const targets = outputTargets();
  if (!targets.length) return warn("QR 이 있는 테이블이 없습니다.");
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
    saveBlob(blob, `QR_${storeFileName()}_${type.toUpperCase()}_${today()}.zip`);
  } catch (e) {
    warn("QR 파일을 만들지 못했습니다.");
  } finally {
    store.state.loading = false;
  }
};

const exportExcel = () => {
  if (!needLoaded()) return;
  const base = checked.value.length ? checkedTables() : viewList.value;
  if (!base.length) return warn("내보낼 테이블이 없습니다.");
  const rows = base.map((t) => ({
    테이블번호: t.lngTableCode,
    테이블명: t.strTableName || "",
    QR코드: t.strQrCode || "",
    QR주소: t.strUrl || "",
    사용: t.strQrCode ? (Number(t.blnUse) ? "사용" : "사용 중지") : "",
    상태: stateNm(t),
    발급일시: t.dtmIssue || "",
    발급자: t.strIssueUser || "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = [{ wch: 10 }, { wch: 18 }, { wch: 12 }, { wch: 44 }, { wch: 10 }, { wch: 22 }, { wch: 18 }, { wch: 12 }];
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
  if (!needLoaded()) return;
  const targets = outputTargets();
  if (!targets.length) return warn("QR 이 있는 테이블이 없습니다. 먼저 [QR 발급]을 해 주세요.");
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

const openPrint = async () => {
  if (!needLoaded()) return;
  const targets = outputTargets();
  if (!targets.length) return warn("QR 이 있는 테이블이 없습니다. 먼저 [QR 발급]을 해 주세요.");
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
    <div class="no">No. ${esc(t.lngTableCode)}</div>
    <div class="sub">${esc(cfg.sub)}</div>
  </div>`;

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
  const fs = l.qrMm >= 50 ? 1 : 0.72;
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>QR ${esc(cfg.storeName)}</title>
<style>
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Malgun Gothic", "Apple SD Gothic Neo", sans-serif; color: #111; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; page-break-after: always; overflow: hidden; }
.page:last-child { page-break-after: auto; }
.grid { display: grid; justify-content: center; align-content: center; }
.grid .tile { border: 0.2mm dashed #bbb; }
.stand { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.stand .half { height: 138mm; display: flex; align-items: center; justify-content: center; }
.stand .flip { transform: rotate(180deg); }
.stand .fold { width: 200mm; border-top: 0.3mm dashed #999; }
.tile { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${2.2 * fs}mm; padding: 3mm; text-align: center; }
.logo { max-width: 70%; max-height: ${14 * fs}mm; object-fit: contain; }
.store { font-size: ${15 * fs}pt; font-weight: 700; }
.store--small { font-size: ${9 * fs}pt; font-weight: 600; color: #333; }
.no { font-size: ${8 * fs}pt; color: #555; margin-top: -${1.5 * fs}mm; }
.msg { font-size: ${15 * fs}pt; font-weight: 700; }
.qr svg { width: 100%; height: 100%; display: block; }
.table { font-size: ${20 * fs}pt; font-weight: 800; }
.sub { font-size: ${8.5 * fs}pt; color: #444; }
</style></head><body>${pages.join("")}</body></html>`;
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
  --qr013-pad: 7rem;
  --qr013-label-w: 4rem;
  --qr013-gap: 3rem;
  padding: 0.6rem var(--qr013-pad);
  border: 1px solid #cbd5e1;
}
.qr013-search-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--qr013-gap);
  align-items: center;
}
@media (max-width: 1280px) {
  .qr013-search-panel {
    --qr013-pad: 2rem;
    --qr013-gap: 1.5rem;
  }
}
.qr013-cell {
  display: flex;
  align-items: center;
  min-width: 0;
  height: 2rem;
}
.qr013-label {
  flex: 0 0 var(--qr013-label-w);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
}
.qr013-cell-field {
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
}
.qr013-cell-field > *,
.qr013-pick-slot :deep(> div) {
  width: 100%;
  min-width: 0;
}
.qr013-input {
  height: 2rem;
  padding: 0 0.6rem;
  font-size: 0.875rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: #fff;
  min-width: 0;
  width: 100%;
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
  color: #b45309;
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
.qr013-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.5rem;
  background: #fff;
  text-align: center;
  box-shadow: 0 1px 3px rgb(15 23 42 / 0.15);
}
.qr013-tile-logo {
  max-width: 70%;
  max-height: 2.2rem;
  object-fit: contain;
}
.qr013-tile-store,
.qr013-tile-msg {
  font-size: 0.85rem;
  font-weight: 700;
}
.qr013-tile-qr :deep(svg) {
  width: 100%;
  height: auto;
  display: block;
}
.qr013-tile-store--small {
  font-size: 0.7rem;
  font-weight: 600;
}
.qr013-tile-no {
  font-size: 0.6rem;
  color: #475569;
}
.qr013-cards {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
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
.qr013-card-code {
  font-size: 0.72rem;
  color: #64748b;
}
.qr013-tile-table {
  font-size: 1rem;
  font-weight: 800;
}
.qr013-tile-sub {
  font-size: 0.62rem;
  color: #475569;
}
.qr013-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 16px;
  height: 16px;
  cursor: nwse-resize;
}
</style>
