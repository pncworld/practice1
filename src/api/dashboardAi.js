import axios from "axios";
import { commonUrl2 } from "./common";
import router from "@/router";
import store from "@/store";

/**
 * 기본 대시보드 AI 매출 질문창 (MISALES/SLS00_002AI.asmx)
 * - 조회 범위(매장)는 서버가 토큰의 사용자 기준으로 정한다. 화면에서 그룹·매장 코드를 보내지 않는다.
 */
const api2 = axios.create({
  // API 기본 URL. 로컬 검증: .env.development.local 에 VUE_APP_AI_API_BASE 가 있으면 개발 서버에서만 그 주소(로컬 ASMX)로 보낸다 (운영 빌드는 읽지 않음)
  baseURL: process.env.VUE_APP_AI_API_BASE || commonUrl2,
  timeout: 300000, // AI 호출 2회(해석·요약) + 조회. 고객 질문은 사내 로컬 AI(CPU)라 더 오래 걸릴 수 있다 (2026-11-25)
});

api2.interceptors.request.use(
  (config) => {
    const token = store.state.StoreToken;

    config.headers["Authorization"] = `Bearer ${token}`;

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api2.interceptors.response.use(
  (response) => {
    if (response.headers.authorization) {
      let newtoken = response.headers.authorization.substring(7);

      store.state.StoreToken = newtoken;
    }
    return response;
  },
  (error) => {
    if (error.response && error.response.status == 401) {
      store.commit("clearSession");
      router.push("/");
    }
    return Promise.reject(error);
  }
);

/** 로그인 계정의 AI 조회 범위 (SCOPE_TYPE: BLOCK / BRAND / SUPERVISOR / HQ / STORE) */
export const getDashboardAiScope = () => {
  return api2.post("/MISALES/SLS00_002AI.asmx/getAiScope", {});
};

/** 로그인 계정의 즐겨찾기 질문 (바꾼 칸만, List: [{ SLOT, QUESTION }]) — 2026-12-01 */
export const getAiFavQst = () => {
  return api2.post("/MISALES/SLS00_002AI.asmx/getAiFavQst", {});
};

/**
 * 즐겨찾기 질문 저장 — 2026-12-01
 * @param {Array<string|{Q: string, C: string}>} questions 8칸 문구 또는 { Q: 문구, C: 색 이름 } (빈 문구 칸은 기본 문구, 빈 색은 자동 색)
 */
export const saveAiFavQst = (questions) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/saveAiFavQst", {
    QUESTIONS: JSON.stringify(questions),
  });
};

/**
 * 매출 질문
 * @param {Array<{role: "user"|"assistant", content: string}>} messages 대화 기록 (user 로 시작·끝)
 */
export const chatDashboardSales = (messages) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/chatSales", {
    MESSAGES: JSON.stringify(messages),
  });
};

/**
 * 매출 질문 — 도구 사용 방식 (2026-11-26). 입력·응답 형식은 chatDashboardSales 와 같다
 * 서버 getAiScope 의 TOOL_YN 이 Y 인 계정만 부른다. 고객 질문·오류는 서버가 기존 방식(chatSales)으로 처리한다
 * @param {Array<{role: "user"|"assistant", content: string}>} messages 대화 기록 (user 로 시작·끝)
 */
export const chatDashboardSalesTool = (messages) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/chatSalesTool", {
    MESSAGES: JSON.stringify(messages),
  });
};

/**
 * 고객 원본 자료 신청: 신청번호(24시간 유효)를 받는다. 원본 자료는 내려오지 않고 담당자가 따로 추출한다
 * @param {string} exportKey 고객 목록 응답의 EXPORT_KEY
 */
/**
 * 고객 목록 엑셀: 화면에 일부만 받은 고객 목록을 버튼을 누를 때 서버가 같은 조건으로 전체 다시 조회해 준다 (2026-11-26)
 * @param {string} exportKey 고객 목록 응답의 EXPORT_KEY
 */
export const getCustomerExportRows = (exportKey) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/getCustomerExportRows", {
    EXPORT_KEY: exportKey,
  });
};

export const requestCustomerExport = (exportKey) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/requestCustomerExport", {
    EXPORT_KEY: exportKey,
  });
};

/**
 * 메뉴 등록 진행 (매장 → 메뉴명 → 판매가 → 대분류 → 소분류 → 과세구분 → 확인 순서를 서버가 정한다)
 * @param {Array<{role: "user"|"assistant", content: string}>} messages 등록 대화 기록 (user 로 끝)
 * @param {object|null} draft 지금까지 받은 값 (서버가 돌려준 DRAFT 그대로)
 */
export const chatDashboardMenuRegister = (messages, draft) => {
  return api2.post("/MISALES/SLS00_002AI.asmx/chatMenuRegister", {
    MESSAGES: JSON.stringify(messages),
    DRAFT: draft ? JSON.stringify(draft) : "",
  });
};
