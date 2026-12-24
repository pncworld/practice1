/*--############################################################################
# Filename : MST37_tpCommon.js
# Description : 테이블POS 메뉴 속성 화면(MST37_074INS ~ MST37_078INS) 공통
#               - 매장 키 규칙, 메뉴 목록 불러오기, 입력 검사
# Date : 2026-12-04
################################################################################*/
import { getMenuCodeEnroll, getMenuList } from "@/api/master";
import store from "@/store";

/** 다국어 언어 (lngLanguageID) */
export const TP_LANGS = [
  { id: 0, key: "ko", label: "한국어" },
  { id: 1, key: "en", label: "English" },
  { id: 2, key: "zh", label: "中文" },
  { id: 4, key: "ja", label: "日本語" },
];

/** 공통메뉴 브랜드 여부 */
export const isCommonMenuBrand = (userData) =>
  String(userData?.intCommonMenu ?? userData?.lngCommonMenu ?? "") === "1";

/**
 * mstMultilingual · slsConTable 에 쓰는 매장코드 : 다른 화면과 같이 고른 매장 그대로
 * (userData 인자는 예전 호출과 맞추려고 남겨 둠)
 */
// eslint-disable-next-line no-unused-vars
export const textStoreOf = (userData, storeCd) => Number(storeCd) || 0;

/** 매장이 골라졌는지 (-1 미선택, 0 전체) */
export const isRealStore = (storeCd) => {
  const s = String(storeCd ?? "");
  return s !== "" && s !== "-1" && s !== "0";
};

/**
 * 메뉴 목록 (메뉴코드관리와 같은 getMenuCodeEnroll) + 대·중분류 이름
 * 반환 : { menus: [{menuCd, menuNm, lngPrice, inactive, imageFile, majorGroupCd, majorGroupNm, subGroupCd, subGroupNm}], mainGroups, subGroups }
 */
export const loadTpMenus = async (groupCd, storeCd) => {
  /* 공통 메뉴 매장그룹(lngCommonMenu 1)은 메뉴가 매장코드 0 에만 있다 (다른 메뉴 화면과 같은 규칙).
     메뉴 목록만 0 에서 가져오고, 속성 저장은 고른 매장 그대로 */
  const u = store.state.userData || {};
  const menuStoreCd = String(u.intCommonMenu ?? u.lngCommonMenu) === "1" ? "0" : storeCd;
  const [resCode, resMenu] = await Promise.all([getMenuCodeEnroll(groupCd, menuStoreCd), getMenuList(groupCd, menuStoreCd)]);
  const mainGroups = resMenu.data.menuGroup || [];
  const subGroups = resMenu.data.submenuGroup || [];
  const mainNm = new Map(mainGroups.map((g) => [String(g.GroupCd), g.majorGroupNm]));
  const subNm = new Map(subGroups.map((g) => [String(g.sublngMajor) + "_" + String(g.GroupCd), g.subGroupNm]));
  const seen = new Set();
  const menus = (resCode.data.MENULIST || [])
    .filter((m) => {
      const k = String(m.lngCode ?? "");
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((m) => {
      const main = String(m.lngMainGroup ?? "");
      const sub = String(m.lngSubGroup ?? "");
      return {
        menuCd: String(m.lngCode),
        menuNm: m.strName ?? "",
        lngPrice: Number(m.lngPrice) || 0,
        inactive: ["1", "true"].includes(String(m.blnInactive).toLowerCase()),
        // 메뉴 이미지 : 올린 파일 이름이 있으면 서버 파일명(매장·메뉴코드 규칙)으로 보여 줌
        imageFile: String(m.strUserFileName ?? "").trim() !== "" ? String(m.strUserFileName2 ?? "").trim() : "",
        majorGroupCd: main,
        majorGroupNm: mainNm.get(main) ?? main,
        subGroupCd: sub,
        subGroupNm: subNm.get(main + "_" + sub) ?? sub,
      };
    });
  return { menus, mainGroups, subGroups };
};

/** 메뉴 필터 (대분류, 중분류, 코드·이름 검색) */
export const filterTpMenus = (menus, { main = "", sub = "", text = "" } = {}) => {
  const t = String(text).trim().toLowerCase();
  return menus.filter((r) => {
    if (main !== "" && r.majorGroupCd !== main) return false;
    if (sub !== "" && r.subGroupCd !== sub) return false;
    if (t && !r.menuCd.toLowerCase().includes(t) && !String(r.menuNm || "").toLowerCase().includes(t)) return false;
    return true;
  });
};

/**
 * 글 값 검사 (가이드 2장 4·5번, 4장)
 * 문제가 없으면 "" , 있으면 안내 문구
 */
export const checkTpText = (s, { max = 510 } = {}) => {
  const v = String(s ?? "");
  if (v.includes("|")) return "| (세로줄) 문자는 넣을 수 없습니다.";
  // 이모지(기본 영역 밖 글자)는 전송 중 깨짐. ★ ♥ ✔ 같은 기본 영역 기호는 됨
  if (/[\uD800-\uDFFF]/.test(v) || v.includes("️")) return "이모지는 쓸 수 없습니다. (★ ♥ ✔ 같은 기호는 됩니다)";
  if (v.length > max) return `${max}자까지 입력할 수 있습니다. (지금 ${v.length}자, 줄바꿈 포함)`;
  return "";
};

/** 0 이상 정수만 (빈 값 허용) */
export const isTpNumber = (s) => String(s ?? "").trim() === "" || /^\d+$/.test(String(s).trim());

export const formatPrice = (v) => String(v ?? "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
