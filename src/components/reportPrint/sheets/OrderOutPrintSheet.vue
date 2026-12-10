<!-- 주문출고서(거래명세서) 인쇄 시트 — STK05_013RPT, 옛 Crystal STK05_013RPT_RPT 양식 (2026-12-10)
     발주서 시트 공통 CSS(PO_SHEET_CSS) 를 그대로 씀 -->
<template>
  <article class="po-sheet">
    <template v-if="isFirst">
      <div class="po-sheet__title-box">
        <h1 class="po-sheet__title">거래명세서(주문출고)</h1>
      </div>

      <div class="po-sheet__top-meta">
        <div class="po-sheet__top-item">
          <span class="po-sheet__k"><span class="po-sheet__mark">◆</span> 배송기사</span>
          <span class="po-sheet__v">{{ page.shipping }}</span>
        </div>
        <div class="po-sheet__top-item">
          <template v-if="page.moveNo">
            <span class="po-sheet__k"><span class="po-sheet__mark">◆</span> 출고번호</span>
            <span class="po-sheet__v">{{ page.moveNo }}</span>
          </template>
        </div>
        <div class="po-sheet__top-item">
          <span class="po-sheet__k"><span class="po-sheet__mark">◆</span> 출고일자</span>
          <span class="po-sheet__v">{{ formatDate(page.moveDate) }}</span>
        </div>
      </div>
    </template>

    <!-- 둘째 장부터: 어느 출고의 이어지는 장인지 표시 -->
    <div
      v-if="!isFirst"
      style="display:flex;justify-content:space-between;align-items:center;margin:0 0 6px;font-weight:700;font-size:13px;">
      <span>거래명세서(주문출고) - 앞 장에서 계속</span>
      <span>
        <template v-if="page.moveNo">출고번호 {{ page.moveNo }} · </template>출고일자 {{ formatDate(page.moveDate) }}
        · {{ page.voucherPage }} / {{ page.voucherPageCount }}
      </span>
    </div>

    <table class="po-sheet__party-table">
      <colgroup>
        <col class="po-party-lbl" />
        <col class="po-party-val" />
        <col class="po-party-lbl" />
        <col class="po-party-val" />
        <col class="po-party-lbl" />
        <col class="po-party-val" />
        <col class="po-party-lbl" />
        <col class="po-party-val" />
      </colgroup>
      <thead>
        <tr>
          <th colspan="4" class="po-party-hd">공 급 자</th>
          <th colspan="4" class="po-party-hd">공 급 받 는 자</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th>사업자번호</th>
          <td colspan="3"><span class="po-party-cell">{{ page.suppRegistNo }}</span></td>
          <th>사업자번호</th>
          <td colspan="3"><span class="po-party-cell">{{ page.recvRegistNo }}</span></td>
        </tr>
        <tr>
          <th>상호</th>
          <td><span class="po-party-cell">{{ page.suppName }}</span></td>
          <th>성명</th>
          <td><span class="po-party-cell">{{ page.suppDirector }}</span></td>
          <th>상호</th>
          <td><span class="po-party-cell">{{ page.recvName }}</span></td>
          <th>성명</th>
          <td><span class="po-party-cell">{{ page.recvDirector }}</span></td>
        </tr>
        <tr>
          <th>전화번호</th>
          <td colspan="3"><span class="po-party-cell">{{ page.suppTel }}</span></td>
          <th>전화번호</th>
          <td colspan="3"><span class="po-party-cell">{{ page.recvTel }}</span></td>
        </tr>
        <tr>
          <th>주소</th>
          <td colspan="3"><span class="po-party-cell">{{ page.suppAddress }}</span></td>
          <th>주소</th>
          <td colspan="3"><span class="po-party-cell">{{ page.recvAddress }}</span></td>
        </tr>
      </tbody>
    </table>

    <table class="po-sheet__table">
      <colgroup>
        <col class="po-col-code" />
        <col class="po-col-name" />
        <col class="po-col-unit" />
        <col class="po-col-qty" />
        <col class="po-col-price" />
        <col class="po-col-price" />
        <col class="po-col-price" />
        <col class="po-col-amt" />
      </colgroup>
      <thead>
        <tr>
          <th class="po-col-code">자재코드</th>
          <th class="po-col-name">자재명</th>
          <th class="po-col-unit">단위</th>
          <th class="po-col-qty">수량</th>
          <th class="po-col-price">단가</th>
          <th class="po-col-price">공급가</th>
          <th class="po-col-price">부가세</th>
          <th class="po-col-amt">금액</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(line, idx) in page.lines" :key="`${line.stockId}-${idx}`">
          <td class="po-col-code">{{ line.stockId }}</td>
          <td class="po-col-name">
            <span class="po-name-text">{{ line.stockName }}</span>
          </td>
          <td class="po-col-unit">{{ line.unitName }}</td>
          <td class="po-col-qty">{{ formatQty(line.qty) }}</td>
          <td class="po-col-price">{{ formatAmt(line.unitPrice) }}</td>
          <td class="po-col-price">{{ formatAmt(line.supply) }}</td>
          <td class="po-col-price">{{ formatAmt(line.tax) }}</td>
          <td class="po-col-amt">{{ formatAmt(line.total) }}</td>
        </tr>
        <tr v-if="!page.lines.length">
          <td colspan="8" class="po-sheet__empty-line">출고 품목이 없습니다.</td>
        </tr>
        <!-- 합계는 마지막 장에 한 번만. tfoot 은 종이를 넘치면 브라우저가 장마다 다시 그려서 본문 행으로 둠 -->
        <tr v-if="isLast">
          <td colspan="5" class="po-sheet__sum-label">합계</td>
          <td class="po-col-price">{{ formatAmt(page.sumSupply) }}</td>
          <td class="po-col-price">{{ formatAmt(page.sumTax) }}</td>
          <td class="po-col-amt">{{ formatAmt(page.sumTotal) }}</td>
        </tr>
        <!-- 장이 이어질 때: 다음 장에 계속 -->
        <tr v-else>
          <td colspan="8" style="text-align:center;font-weight:700;">
            - 다음 장에 계속 ({{ page.voucherPage }} / {{ page.voucherPageCount }}) -
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="isLast && (page.comments || page.demandComments)" class="po-sheet__comments">
      <div class="po-sheet__comments-hd">◎ 메모 ◎</div>
      <div class="po-sheet__comments-bd">
        <div v-if="page.comments">출고 메모: {{ page.comments }}</div>
        <div v-if="page.demandComments">청구 메모: {{ page.demandComments }}</div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed, defineProps } from "vue";

const props = defineProps({
  page: { type: Object, required: true },
});

const isFirst = computed(() => props.page?.isFirstPage !== false);
const isLast = computed(() => props.page?.isLastPage !== false);

function toNum(v) {
  if (v === null || v === undefined || v === "") return 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

function formatAmt(v) {
  return toNum(v).toLocaleString("ko-KR");
}

function formatQty(v) {
  const n = toNum(v);
  if (Number.isInteger(n)) return n.toLocaleString("ko-KR");
  return n.toLocaleString("ko-KR", { maximumFractionDigits: 3 });
}

function formatDate(v) {
  const s = String(v ?? "").trim();
  if (/^\d{8}$/.test(s)) return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return s.slice(0, 10);
}
</script>
