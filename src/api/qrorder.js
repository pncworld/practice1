// QR ORDER 대그룹 화면 API (MIQRORDER QR01_001INS~QR01_004INS)
// 114 ASMX 가 권한(usp_VUE_QR01_GET_USER_SCOPE)을 확인한 뒤 QR API 관리용 주소(/api/admin/*)로 넘겨 QR DB 에 바로 저장한다
// 응답: { RESULT_CD: "00" 성공 / "98" 입력값 오류 / "99" 오류, RESULT_NM: 안내 문구, DATA: QR API data }
import axios from "axios";
import store from "@/store";
import router from "@/router";
import { commonUrl2 } from "./common";

const api2 = axios.create({
  baseURL: commonUrl2,
  timeout: 100000,
});

api2.interceptors.request.use(
  (config) => {
    config.headers["Authorization"] = `Bearer ${store.state.StoreToken}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api2.interceptors.response.use(
  (response) => {
    if (response.headers.authorization) {
      store.state.StoreToken = response.headers.authorization.substring(7);
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status == 401) {
      store.commit("clearSession");
      router.push("/");
      return new Promise(() => {});
    }
    return Promise.reject(error);
  }
);

// 모든 WebMethod 는 (GROUP_CD, STORE_CD, DATA) — DATA 는 QR API 로 넘길 값(JSON 문자열)
const call = (screen, method, groupCd, storeCd, data) =>
  api2.post(`/MIQRORDER/${screen}.asmx/${method}`, {
    GROUP_CD: String(groupCd ?? ""),
    STORE_CD: String(storeCd ?? "0"),
    DATA: JSON.stringify(data ?? {}),
  });

/* QR01_001INS QR 옵션 관리 */
export const qrGetOptGroupList = (groupCd, storeCd) => call("QR01_001INS", "getOptGroupList", groupCd, storeCd);
export const qrGetOptChoiceList = (groupCd, storeCd, optGroupCode) =>
  call("QR01_001INS", "getOptChoiceList", groupCd, storeCd, { optGroupCode });
export const qrGetOptMenuList = (groupCd, storeCd) => call("QR01_001INS", "getOptMenuList", groupCd, storeCd);
/** group: { optGroupCode(0=새로), name, kind(O/S), mustSel, minSel, maxSel, langs{1,2,4} }, choices: [{ menuCode, isDefault }] */
export const qrSaveOptGroup = (groupCd, storeCd, group, choices) =>
  call("QR01_001INS", "saveOptGroup", groupCd, storeCd, { group, choices });
export const qrDeleteOptGroup = (groupCd, storeCd, optGroupCode) =>
  call("QR01_001INS", "deleteOptGroup", groupCd, storeCd, { optGroupCode });
export const qrGetOptAttachList = (groupCd, storeCd, menuCode) =>
  call("QR01_001INS", "getOptAttachList", groupCd, storeCd, { menuCode });
/** groups: [옵션 그룹 코드] (순서대로, 빈 배열이면 연결 모두 뺌) */
export const qrSaveOptAttach = (groupCd, storeCd, menuCode, groups) =>
  call("QR01_001INS", "saveOptAttach", groupCd, storeCd, { menuCode, groups });
export const qrCopyOptions = (groupCd, storeCd, fromStoreCode) =>
  call("QR01_001INS", "copyOptions", groupCd, storeCd, { fromStoreCode });

/* QR01_002INS 매장 QR오더 설정 */
export const qrGetStoreConfig = (groupCd, storeCd) => call("QR01_002INS", "getStoreConfig", groupCd, storeCd);
export const qrGetStoreConfigList = (groupCd) => call("QR01_002INS", "getStoreConfigList", groupCd, 0);
export const qrSaveStoreConfig = (groupCd, storeCd, config) =>
  call("QR01_002INS", "saveStoreConfig", groupCd, storeCd, { config });
/** 매장 문자 알림 시험 문자 — alert = { strAlertTel1, strAlertTel2, strAlertTel3 } (저장 안 해도 됨) */
export const qrSendAlertTest = (groupCd, storeCd, alert) =>
  call("QR01_002INS", "sendAlertTest", groupCd, storeCd, { alert });

/* QR01_003INS 테이블 QR 발급·인쇄 */
export const qrGetTableList = (groupCd, storeCd) => call("QR01_003INS", "getTableList", groupCd, storeCd);
/** mode: "new" 코드 없는 테이블만 / "reissue" 코드를 바꿈 */
export const qrIssueTableQr = (groupCd, storeCd, tableCodes, mode) =>
  call("QR01_003INS", "issueTableQr", groupCd, storeCd, { tableCodes, mode });
export const qrSetTableUse = (groupCd, storeCd, tableCodes, use) =>
  call("QR01_003INS", "setTableUse", groupCd, storeCd, { tableCodes, use });
/** QR 배정 (2026-12-24): QR 없는 테이블 자동 매핑 + SP(여분) spareCount 장. useSpare = 보관 중인 SP 먼저 연결
 *  spareName (2026-12-31, 생략 가능): { name: 여분 QR명(기본 SP), fmt: 번호 방식 N|D|U|D3 }
 *  tableCodes (2026-12-31, 생략 가능): 이번에 QR 을 만들 테이블만 (생략하면 QR 없는 대상 테이블 전체) */
export const qrAssignQr = (groupCd, storeCd, spareCount, useSpare, spareName, tableCodes) =>
  call("QR01_003INS", "assignQr", groupCd, storeCd, {
    spareCount,
    useSpare: useSpare ? 1 : 0,
    ...(spareName ? { spareName: spareName.name, spareFmt: spareName.fmt } : {}),
    ...(Array.isArray(tableCodes) ? { tableCodes } : {}),
  });
/** 여분 QR 좌석 지정 (2026-12-31): links = [{ spareNo, tableCode, replace(1 = 이미 QR 있는 좌석 바꿈) }]. ASMX 는 assignQr 그대로 */
export const qrLinkSpares = (groupCd, storeCd, links) =>
  call("QR01_003INS", "assignQr", groupCd, storeCd, { links });
/** SP(여분) 메모 저장 (SP 번호는 스티커 글자라 고치지 않음) */
export const qrSaveSpareMemo = (groupCd, storeCd, spareNo, memo) =>
  call("QR01_003INS", "saveSpareMemo", groupCd, storeCd, { spareNo, memo });
/** 인쇄 양식(로고·문구)용 매장 QR오더 설정 */
export const qrGetPrintConfig = (groupCd, storeCd) => call("QR01_003INS", "getPrintConfig", groupCd, storeCd);

/* QR01_004INS 배너 관리 (storeCd 0 = 브랜드 공통) */
export const qrGetBannerList = (groupCd, storeCd) => call("QR01_004INS", "getBannerList", groupCd, storeCd);
export const qrGetBanner = (groupCd, storeCd, bannerNo) => call("QR01_004INS", "getBanner", groupCd, storeCd, { bannerNo });
/** banner: mstQrBanner 칸, langs: { 1|2|4: { strImageFile, strPopupImageFile, strPostTitle, strPostBody } }, stores: [매장 코드] */
export const qrSaveBanner = (groupCd, storeCd, banner, langs, stores) =>
  call("QR01_004INS", "saveBanner", groupCd, storeCd, { banner, langs, stores });
/** 이동할 메뉴 고르기 (storeCd 0 = 브랜드 공통 메뉴) */
export const qrGetBannerMenuList = (groupCd, storeCd) => call("QR01_004INS", "getMenuList", groupCd, storeCd);
/** 브랜드 공통 배너를 보여 줄 매장 고르기 (QR 설정이 있는 매장) */
export const qrGetBannerStoreList = (groupCd) => call("QR01_004INS", "getStoreList", groupCd, 0);
export const qrDeleteBanner = (groupCd, storeCd, bannerNo) =>
  call("QR01_004INS", "deleteBanner", groupCd, storeCd, { bannerNo });

/* QR 전용 이미지 올리기 (QR 서버 저장). kind: banner | popup | post | logo → DATA.path 를 저장 값으로 씀 */
export const qrUploadImage = (groupCd, storeCd, kind, file) => {
  const fd = new FormData();
  fd.append("GROUP_CD", String(groupCd ?? ""));
  fd.append("STORE_CD", String(storeCd ?? "0"));
  fd.append("KIND", kind);
  fd.append("file0", file);
  return api2.post("/MIQRORDER/QR01_Image.ashx", fd, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 120000,
  });
};

/** QR 서버 이미지 공개 주소 (DB 에는 경로만 저장) */
export const QR_UPLOAD_BASE = "https://qrorder.pncworld.com/upload/";
export const qrImageUrl = (path) => (path ? QR_UPLOAD_BASE + path : "");
