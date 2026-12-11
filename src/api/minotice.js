import axios from "axios";
import store from "@/store";
import router from "@/router";
import { commonUrl, commonUrl2 } from "./common";

const url = commonUrl;
const url2 = commonUrl2;
// Axios 인스턴스 생성 (기본 설정)
const api = axios.create({
  baseURL: url, // API 기본 URL
  timeout: 30000, // 요청 타임아웃 설정
});
const api2 = axios.create({
  baseURL: url2, // API 기본 URL
  timeout: 100000, // 요청 타임아웃 설정
});

api2.interceptors.request.use(
  (config) => {
    const token = store.state.StoreToken;
    //comsole.log(token);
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
      //alert("로그인 시간이 1분 이상 지났습니다. 재로그인 해주세요.");
      store.commit("clearSession");
      router.push("/");
      return new Promise(() => {});
    }
    return new Promise(() => {});
  }
);

export const getNoticeList2 = (
  groupCd,
  storeCd,
  adminid,
  index,
  searchoption,
  sv,
  lang
) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeList2", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminid,
    INDEX: index,
    SEARCHO: searchoption,
    SEARCHV: sv,
    LANG: lang,
  });
};
export const getNoticeDocCount = (groupCd, storeCd, adminid, so, sv) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeDocCount", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminid,
    SEARCHO: so,
    SEARCHV: sv,
  });
};
export const getInitNoticeInfo = (groupCd) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getInitNoticeInfo", {
    GROUP_CD: groupCd,
  });
};
export const getAdminUserList = (groupCd, adminCd) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getAdminUserList", {
    GROUP_CD: groupCd,
    ADMIN_CD: adminCd,
  });
};
export const getTeamUserList = (groupCd, adminCd) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getTeamUserList", {
    GROUP_CD: groupCd,
    TEAM_CD: adminCd,
  });
};
export const getSCUserList = (groupCd, sccds) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getSCUserList", {
    GROUP_CD: groupCd,
    SC_CD: sccds,
  });
};
export const saveNoticeDoc = (
  writer,
  groupCd,
  allstore,
  adminlist,
  teamlist,
  sclist,
  storelist,
  important,
  topdist,
  posdown,
  apppush,
  pnotice,
  pfdate,
  ptdate,
  allinform,
  informfdate,
  informtdate,
  realarm,
  realarmfdate,
  realarmtdate,
  pass,
  ntype,
  subject,
  body,
  seq,
  filecount,
  savetype,
  noticeseq
) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/saveNoticeDoc", {
    WRITER: writer,
    GROUP_CD: groupCd,
    ALLSTORE: allstore,
    ADMINLIST: adminlist,
    TEAMLIST: teamlist,
    SCLIST: sclist,
    STORELIST: storelist,
    IMPORTANT: important,
    TOP_DIST: topdist,
    POS_DOWN: posdown,
    APP_PUSH: apppush,
    P_NOTICE: pnotice,
    P_FDATE: pfdate,
    P_TDATE: ptdate,
    ALL_INFORM: allinform,
    INFORMF_DATE: informfdate,
    INFORMT_DATE: informtdate,
    REALARM: realarm,
    REALARMF_DATE: realarmfdate,
    REALARMT_DATE: realarmtdate,
    PASSWORD: pass,
    NOTICE_TYPE: ntype,
    SUBJECT: subject,
    BODY: body,
    SEQUENCE: seq,
    FILE_COUNT: filecount,
    SAVETYPE: savetype,
    NOTICE_SEQ: noticeseq,
  });
};

export const saveNoticeFileInsert = (
  groupCd,
  noticeseq,
  seqno,
  filepath,
  file,
  filesize
) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/saveNoticeFileInsert", {
    GROUP_CD: groupCd,
    NOTICE_SEQ: noticeseq,
    SEQNO: seqno,
    FILE_PATH: filepath,
    STR_FILE: file,
    FILE_SIZE: filesize,
  });
};
export const getNoticeDocDetail = (groupCd, storeCd, adminid, seqid) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeDocDetail", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMINID: adminid,
    SEQNO: seqid,
  });
};
export const deleteNoticeDoc = (seqid) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/deleteNoticeDoc", {
    SEQNO: seqid,
  });
};
export const deleteNoticeFiles = (groupcd, noticeseq, seqid) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/deleteNoticeFiles", {
    GROUP_CD: groupcd,
    NOTICE_SEQ: noticeseq,
    SEQNO: seqid,
  });
};
export const deleteFiles = (filename) => {
  return api2.post(
    "/MINOTICE/FileDelete.ashx",
    {
      filename: filename,
    },
    {
      headers: {
        "Content-Type": "application/json", // 일부 서버에서 필요할 수 있음
      },
    }
  );
};

// ===== 2026-12-10 공지사항 화면 개편 (기존 함수는 변경 없음) =====

/** 공지 저장 + 예약공지 — payload 키는 NOT01_001INS.asmx/saveNoticeDocReserve 파라미터와 같음 */
export const saveNoticeDocReserve = (payload) => {
  return api2.post(
    "/MINOTICE/NOT01_001INS.asmx/saveNoticeDocReserve",
    payload
  );
};

/** 공지 읽음 기록 (웹) */
export const setNoticeReadInfo = (seqno, groupCd, storeCd, userSeq) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/setNoticeReadInfo", {
    SEQNO: seqno,
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    USER_SEQ: userSeq,
  });
};

/** 매장별 공지 확인 여부 — unreadOnly "1" 이면 미확인 매장만 */
export const getNoticeReadStatus = (seqno, groupCd, unreadOnly) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeReadStatus", {
    SEQNO: seqno,
    GROUP_CD: groupCd,
    UNREAD_ONLY: unreadOnly,
  });
};

/** 로그인 후 띄울 팝업공지 */
export const getPopupNotice = (groupCd, storeCd, adminId) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getPopupNotice", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminId,
  });
};

/** 공지 첨부·본문 이미지 업로드 → API 서버 Storage/Notice/{연도}/{매장그룹}/ */
export const uploadNoticeFile = (formData) => {
  return api2.post("/MINOTICE/FileUpload.ashx", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

/** 공지 목록 (정렬 옵션) sortType: 1=상단게시 먼저(기존), 2=등록순 / pageSize: 한 페이지 건수 — usp_VUE_NOT01_001INS_GET_LIST */
export const getNoticeListSorted = (groupCd, storeCd, adminId, index, searchOption, searchValue, lang, sortType, pageSize) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeListSorted", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminId,
    INDEX: index,
    SEARCHO: searchOption,
    SEARCHV: searchValue,
    LANG: lang,
    SORT_TYPE: sortType,
    PAGE_SIZE: pageSize || 20, // 한 페이지 건수 (화면 높이에 맞춤, 5~100)
  });
};

/** 안 읽은 공지 수 (계정 단위, 최근 30일) — 상단 공지사항 버튼 숫자 표시 */
export const getNoticeUnreadCount = (groupCd, storeCd, adminId, userNo) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeUnreadCount", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminId,
    USER_NO: userNo,
  });
};

/** 웹에서 공지를 읽으면 계정 단위 읽음 기록 (모바일과 같은 기록) */
export const setNoticeUserRead = (groupCd, storeCd, seqno, userNo) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/setNoticeUserRead", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    SEQNO: seqno,
    USER_NO: userNo,
  });
};

/** 공지 목록 — 상세 조회 조건(구분·유형·작성기간) 포함. 조건이 있을 때만 쓴다 */
export const getNoticeListFiltered = (groupCd, storeCd, adminId, index, searchOption, searchValue, lang, sortType, pageSize, filter) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeListFiltered", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminId,
    INDEX: index,
    SEARCHO: searchOption,
    SEARCHV: searchValue,
    LANG: lang,
    SORT_TYPE: sortType,
    PAGE_SIZE: pageSize || 20,
    IMPORTANT: filter?.important || "",
    NOTICE_TYPE: filter?.noticeType || "",
    WRITE_FROM: filter?.from || "",
    WRITE_TO: filter?.to || "",
  });
};

/** 공지 건수 — 상세 조회 조건(구분·유형·작성기간) 포함 */
export const getNoticeDocCountFiltered = (groupCd, storeCd, adminId, searchOption, searchValue, filter) => {
  return api2.post("/MINOTICE/NOT01_001INS.asmx/getNoticeDocCountFiltered", {
    GROUP_CD: groupCd,
    STORE_CD: storeCd,
    ADMIN_ID: adminId,
    SEARCHO: searchOption,
    SEARCHV: searchValue,
    IMPORTANT: filter?.important || "",
    NOTICE_TYPE: filter?.noticeType || "",
    WRITE_FROM: filter?.from || "",
    WRITE_TO: filter?.to || "",
  });
};
