/**
 * 청구등록(STK01_011INS) 청구마감 규칙 — MiPlatform STK01_011INS_Pop stkCommit 과 같은 기준
 *
 * - 청구마감 예외 허용 매장(stkDemandAudit.blnPermission = 1)은 규칙을 적용하지 않는다
 * - 아래 BRAND_GROUPS 매장 계정: 청구마감일이 지난 자재가 하나라도 있으면 저장 불가
 *     · 청구일자가 오늘보다 뒤면 기준 = 청구일자 00:00, 아니면 기준 = 조회 시각(dtmTodayDate)
 * - BRAND_GROUPS 본사 계정: 제한 없음
 * - 1028: 현재 시각이 청구마감일을 지난 자재가 있으면 저장 불가
 * - 그 밖의 그룹: 청구마감일이 지난 자재가 있으면 청구수량만 잠그고 저장은 가능
 *
 * 청구마감일(dtmEndDate)이 비어 있는 자재는 검사하지 않는다.
 */

export const DEMAND_CLOSE_BRAND_GROUPS = [
  "1640",
  "1751",
  "1737",
  "1777",
  "1871",
  "1782",
  "1894",
  "3100",
  "1814",
];

export const DEMAND_CLOSE_MESSAGE = "청구마감으로 인하여 청구 할 수 없습니다.";
export const DEMAND_QTY_LOCK_MESSAGE =
  "청구마감 시간이 지난 자재가 있어 청구수량을 수정할 수 없습니다.";

const pad2 = (value) => String(value).padStart(2, "0");

/** 현재 시각 yyyyMMddHHmm */
export const nowStamp = () => {
  const d = new Date();
  return (
    d.getFullYear() +
    pad2(d.getMonth() + 1) +
    pad2(d.getDate()) +
    pad2(d.getHours()) +
    pad2(d.getMinutes())
  );
};

/** 'yyyy-mm-dd hh:mm', yyyyMMddHHmm 등을 yyyyMMddHHmm 로 */
const toStamp = (value) => {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length < 8) return "";
  return digits.slice(0, 12).padEnd(12, "0");
};

/**
 * 자재 하나의 청구마감 시각이 지났는지 (청구마감일이 비어 있으면 false)
 * realgrid.vue 수량 칸 잠금과 같은 기준: 마감 시각 <= 현재 시각이면 마감
 */
export const isDemandItemClosed = (row) => {
  const end = toStamp(row?.dtmEndDate);
  return Boolean(end) && end <= nowStamp();
};

/** getDemandAudit(2) 응답 → 예외 허용 여부 (행이 없거나 실패하면 false = 규칙 적용) */
export const isDemandAuditPermitted = (res) => {
  const row = res?.data?.RESULT_CD === "00" ? res.data.List?.[0] : null;
  const value = String(row?.blnPermission ?? "").trim().toLowerCase();
  return value === "true" || value === "1";
};

/**
 * @param {object} p
 * @param {string|number} p.groupCd   매장그룹
 * @param {boolean} p.isHq            본사 계정 여부 (PC 세션 lngSubLease == 0)
 * @param {string} p.demandDate       청구일자 (yyyy-MM-dd 또는 yyyyMMdd)
 * @param {Array} p.rows              청구 상세 자재 (dtmEndDate, dtmTodayDate)
 * @param {boolean} p.permitted       청구마감 예외 허용 여부
 * @returns {{ banned: boolean, lockQty: boolean }}
 *   banned  = 저장 불가 (수량도 잠금)
 *   lockQty = 청구수량만 잠금 (저장은 가능)
 */
export const checkDemandClose = ({
  groupCd,
  isHq,
  demandDate,
  rows,
  permitted,
}) => {
  const result = { banned: false, lockQty: false };
  if (permitted) return result;

  const group = String(groupCd ?? "").trim();
  const isBrand = DEMAND_CLOSE_BRAND_GROUPS.includes(group);
  if (isBrand && isHq) return result;

  const demandDay = String(demandDate ?? "").replace(/\D/g, "").slice(0, 8);
  const demandStamp = demandDay.length === 8 ? demandDay + "0000" : "";
  const now = nowStamp();

  for (const row of rows || []) {
    const end = toStamp(row?.dtmEndDate);
    if (!end) continue;
    const today = toStamp(row?.dtmTodayDate) || now;

    if (isBrand) {
      const limit = demandStamp && demandStamp > today ? demandStamp : today;
      if (end < limit) result.banned = true;
    } else if (group === "1028" && now > end) {
      result.banned = true;
    } else if (end < today) {
      result.lockQty = true;
    }
  }
  if (result.banned) result.lockQty = true;
  return result;
};
