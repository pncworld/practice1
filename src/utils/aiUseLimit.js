/**
 * AI 사용 제한 (공통코드 997, 2026-12-10)
 *
 * dbo.mstCommonDetail strMCode = '997' 한 줄이 제한 대상 하나다.
 *  - strDCode : 매장그룹 번호
 *  - strSCode : 비어 있으면 그 매장그룹 전체, 값이 있으면 그 권한 그룹(lngUserAdminID)만. 여러 개는 쉼표로 나열 (예: 10,20)
 * 매출 AI 는 서버 프로시저(usp_VUE_SLS00_002AI_GET_STORE_SCOPE)가 같은 공통코드로 막는다.
 * 이 파일은 메뉴 AI(메뉴코드등록 화면·모바일 메뉴 관리) 버튼을 같은 기준으로 막는 데 쓴다.
 */
import { getCommonList } from "@/api/common";

export const AI_USE_LIMIT_CODE = "997";

// 화면 사이에서 다시 쓴다 (5분까지)
const CACHE_MS = 5 * 60 * 1000;
let cache = null; // { at, rows }

/** 제한 목록 [{ group, admins: [] }]. 읽지 못하면 null (isAiUseLimited 가 제한으로 본다) */
export const loadAiUseLimitRows = async () => {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.rows;
  }
  try {
    const res = await getCommonList(AI_USE_LIMIT_CODE);
    if (res?.data?.RESULT_CD !== "00") return null;
    const rows = (res.data.List || []).map((r) => ({
      group: String(r.strDCode ?? "").trim(),
      admins: String(r.strSCode ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter((v) => v !== ""),
    }));
    cache = { at: Date.now(), rows };
    return rows;
  } catch (error) {
    return null;
  }
};

/**
 * 이 매장그룹·권한 그룹이 AI 사용 제한 대상인지.
 * 목록을 읽지 못했으면(null) 제한으로 본다 — 제한 대상에게 AI 가 열리는 일을 막기 위해서다
 */
export const isAiUseLimited = (rows, groupCd, userAdminId) => {
  if (!Array.isArray(rows)) return true;
  const group = String(groupCd ?? "").trim();
  const admin = String(userAdminId ?? "").trim();
  return rows.some((r) => r.group === group && (r.admins.length === 0 || r.admins.includes(admin)));
};
