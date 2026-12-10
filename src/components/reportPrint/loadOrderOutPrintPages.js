/**
 * 주문출고서(거래명세서) 인쇄 페이지 — STK05_013RPT (2026-12-10)
 * 옛 Crystal STK05_013RPT_RPT 와 같은 프로시저(usp_STK05_013RPT_RPT, flag=1 선택 출고번호) 1회 조회 후
 * 출고매장 + 입고매장 + 출고일자 + 출고번호 기준으로 한 장씩 묶음
 * (프로시저는 일부 매장그룹만 출고번호를 돌려줌 → 없으면 매장·일자 기준으로 묶임, Crystal 과 같음)
 */
import { getOrderOutPrint } from "@/api/mistock";

function toNum(v) {
  if (v === null || v === undefined || v === "") return 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

function str(row, key) {
  const v = row?.[key];
  return v === null || v === undefined ? "" : String(v).trim();
}

/** 원 단위 반올림 (Crystal 금액 표시와 같게) */
function won(v) {
  return Math.round(toNum(v));
}

/**
 * @param {string|number} groupCd
 * @param {object[]} checkedRows 조회 그리드에서 체크한 행 (lngStoreCode, lngDesStoreCode, strMoveNo)
 * @param {{ storeCd?: string|number, desStoreCd?: string|number, sdate?: string, edate?: string, shipCd?: string|number }} [opts]
 */
/*
 * A4 한 장에 들어가는 품목 줄 수 (2026-12-10 실제 인쇄로 맞춤)
 * - 첫 장: 제목·배송기사·공급자 표가 있어 22줄
 * - 둘째 장부터: 제목 없이 계속 표시·공급자 표만 있어 26줄
 * - 마지막 장은 합계·메모 자리를 남겨 위 값에서 2줄 뺌
 * 앞 장부터 꽉 채우고, 마지막 장에 합계가 들어갈 자리가 없으면 한 장 더 씀
 */
const ORDER_OUT_FIRST = 22;
const ORDER_OUT_CONT = 26;
const ORDER_OUT_LAST_RESERVE = 2;

function splitOrderOutSheets(base) {
  const lines = Array.isArray(base.lines) ? base.lines : [];
  const chunks = [];
  let i = 0;
  while (i < lines.length || chunks.length === 0) {
    const cap = chunks.length === 0 ? ORDER_OUT_FIRST : ORDER_OUT_CONT;
    const rest = lines.length - i;
    if (rest <= cap - ORDER_OUT_LAST_RESERVE) {
      chunks.push(lines.slice(i));
      break;
    }
    // 남은 줄이 이 장에 다 들어가지만 합계 자리가 없으면 1줄 남겨 다음 장으로
    const take = rest <= cap ? rest - 1 : cap;
    chunks.push(lines.slice(i, i + take));
    i += take;
  }
  const count = chunks.length;
  return chunks.map((chunk, idx) => ({
    ...base,
    key: `${base.key}__p${idx + 1}`,
    voucherPage: idx + 1,
    voucherPageCount: count,
    isFirstPage: idx === 0,
    isLastPage: idx === count - 1,
    lines: chunk,
  }));
}

export async function loadOrderOutPrintPages(groupCd, checkedRows, opts = {}) {
  const rows = (Array.isArray(checkedRows) ? checkedRows : []).filter(
    (r) => str(r, "strMoveNo") && str(r, "lngStoreCode") && str(r, "lngDesStoreCode")
  );
  if (!rows.length) return [];

  const moveNoList = rows.map((r) => str(r, "strMoveNo")).join(",");
  const srcList = rows.map((r) => str(r, "lngStoreCode")).join(",");
  const desList = rows.map((r) => str(r, "lngDesStoreCode")).join(",");

  // api 모듈은 오류 응답이면 끝나지 않는 Promise 를 돌려주므로(로딩 무한) 30초 넘으면 실패로 처리
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 30000));

  let list = [];
  try {
    const call = getOrderOutPrint(
      groupCd,
      String(opts.storeCd ?? "0"),
      String(opts.desStoreCd ?? "0"),
      String(opts.sdate ?? "").replaceAll("-", ""),
      String(opts.edate ?? "").replaceAll("-", ""),
      "1",
      moveNoList,
      srcList,
      desList,
      String(opts.shipCd ?? "0")
    );
    const res = await Promise.race([call, timeout]);
    if (!res) console.error("[loadOrderOutPrintPages] 응답 없음 (API 배포 여부 확인)");
    if (res?.data?.RESULT_CD && res.data.RESULT_CD !== "00") {
      console.error("[loadOrderOutPrintPages] RESULT", res.data.RESULT_CD, res.data.RESULT_NM);
    }
    list = res?.data?.List ?? [];
  } catch (e) {
    console.error("[loadOrderOutPrintPages]", e);
    list = [];
  }

  /** @type {Map<string, object>} */
  const vouchers = new Map();
  for (const r of Array.isArray(list) ? list : []) {
    const src = str(r, "lngStoreCode");
    const des = str(r, "lngDesStoreCode");
    const date = str(r, "dtmMoveDate").slice(0, 10);
    const moveNo = str(r, "strMoveNo");
    const key = `${src}__${des}__${date}__${moveNo}`;
    if (!vouchers.has(key)) {
      vouchers.set(key, {
        key,
        moveNo,
        moveDate: date,
        shipping: str(r, "strShipping"),
        comments: str(r, "strComments"),
        demandComments: str(r, "strDemandComments"),
        // 공급자 = 출고매장
        suppName: str(r, "strName"),
        suppRegistNo: str(r, "strRegistNo"),
        suppDirector: str(r, "strDirector"),
        suppTel: str(r, "strTel"),
        suppAddress: str(r, "strAddress"),
        // 공급받는자 = 입고매장
        recvName: str(r, "strName1"),
        recvRegistNo: str(r, "strRegistNo1"),
        recvDirector: str(r, "strDirector1"),
        recvTel: str(r, "strTel1"),
        recvAddress: str(r, "strAddress1"),
        lines: [],
      });
    }
    const v = vouchers.get(key);
    if (!v.shipping) v.shipping = str(r, "strShipping");
    v.lines.push({
      stockId: str(r, "lngItemId"),
      stockName: str(r, "strStockName"),
      unitName: str(r, "strUnitName"),
      qty: toNum(r.dblMoveQty),
      unitPrice: won(r.curUnitPrice),
      supply: won(r.curSupply),
      tax: won(r.curTax),
      total: won(r.curTotal),
    });
  }

  const pages = [];
  for (const v of vouchers.values()) {
    v.lines.sort((a, b) => a.stockId.localeCompare(b.stockId, "ko", { numeric: true }));
    v.sumSupply = v.lines.reduce((a, l) => a + l.supply, 0);
    v.sumTax = v.lines.reduce((a, l) => a + l.tax, 0);
    v.sumTotal = v.lines.reduce((a, l) => a + l.total, 0);
    pages.push(...splitOrderOutSheets(v));
  }
  return pages;
}
