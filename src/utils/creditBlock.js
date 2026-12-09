/**
 * 청구등록 여신 차단 안내 — 옛 POS 청구등록(STK01_001POS) IsItBlocked 와 같은 기준
 * 서버: usp_crtIsItBlocked (MISTOCK getCreditBlock / VUEPOS getCreditBlock2)
 *
 * - lngSeq = 0                      → 해당 없음 (안내 없음)
 * - lngCreditSts = 4, blnNoBlock 0 → 청구등록 차단 (신규·저장·삭제 막음)
 * - lngCreditSts = 4, blnNoBlock 1 → 차단 매장이지만 임시 허용 (안내만)
 * - 그 밖(3: 내용증명 발송)          → 안내만
 */

const isTrue = (v) => {
  const s = String(v ?? "").trim().toLowerCase();
  return s === "true" || s === "1" || s === "y";
};

const escapeHtml = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const formatAmount = (v) => {
  const n = Number(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? Math.trunc(n).toLocaleString("ko-KR") : "0";
};

/**
 * @param {object|undefined} row getCreditBlock 응답 List[0]
 * @returns {{ show: boolean, blocked: boolean, title: string, html: string }}
 */
export const buildCreditNotice = (row) => {
  const none = { show: false, blocked: false, title: "", html: "" };
  if (!row || String(row.lngSeq ?? "0").trim() === "0") return none;

  const storeName = escapeHtml(row.strStoreName);
  const contact = `${escapeHtml(row.strHQName)} ${escapeHtml(row.strHQTel)}`.trim();
  const contactLine = contact ? `<br><br>문의 - ${contact}` : "";

  if (String(row.lngCreditSts ?? "").trim() === "4") {
    const allowed = isTrue(row.blnNoBlock);
    return {
      show: true,
      blocked: !allowed,
      title: "청구등록 차단 매장",
      html:
        `<b>공급중단최소금액 ${formatAmount(row.dblMinBlock)}원</b><br><br>` +
        `${storeName} 청구등록 차단 매장입니다.` +
        (allowed
          ? "<br><b>청구등록이 임시로 허용되었습니다.</b>"
          : "<br>신규 청구·저장·삭제를 할 수 없습니다.") +
        contactLine,
    };
  }

  return {
    show: true,
    blocked: false,
    title: "알림",
    html:
      `<b>내용증명최소금액 ${formatAmount(row.dblMinReceipt)}원</b><br><br>` +
      "미 입금 2회 매장입니다.<br>" +
      "내용증명 발송 후 7일 경과 시 청구등록을 하실 수 없으니<br>" +
      "영업에 지장이 없도록 참고 하시기 바랍니다." +
      contactLine,
  };
};
