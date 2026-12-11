/**
 * 공지사항 본문 이미지·첨부파일 주소 보정 (2026-12-11)
 *
 * 예전 MiPlatform 공지는 파일을 예전 웹 서버에 올렸고, 주소가 두 가지 형태로 저장돼 있다.
 *   1) 절대 주소  http://www.pncoffice.net/Storage/Notice/image/2017/xxx.jpg  (지금은 응답하지 않는 주소)
 *   2) 상대 경로  /Storage/Notice/...
 * 예전 Storage\Notice 폴더를 API 서버(pncapi.kr)의 Storage\Notice 아래로 복사해 두고,
 * 화면에 보여 줄 때만 주소를 API 서버 주소로 바꾼다. DB 에 저장된 값은 바꾸지 않는다.
 * 새 화면이 올린 파일(https://pncapi.kr/Storage/Notice/{연도}/{매장그룹}/...)은 그대로 둔다.
 */
import { PNC_API_ORIGIN } from "@/constants/pncHosts";

const LEGACY_HOST = /https?:\/\/(?:www\.)?pncoffice\.(?:net|com)(?::\d+)?(?=\/Storage\/Notice\/)/gi;
const RELATIVE_SRC = /((?:src|href)\s*=\s*["'])(\/Storage\/Notice\/)/gi;

/** 본문 HTML 안의 예전 이미지·링크 주소를 API 서버 주소로 바꾼다 */
export const fixNoticeHtml = (html) =>
  String(html || "")
    .replace(LEGACY_HOST, PNC_API_ORIGIN)
    .replace(RELATIVE_SRC, `$1${PNC_API_ORIGIN}$2`);

/** 첨부파일 주소 하나를 API 서버 주소로 바꾼다 */
export const fixNoticeUrl = (url) => {
  const s = String(url || "").trim();
  if (!s) return "";
  if (s.startsWith("/Storage/Notice/")) return PNC_API_ORIGIN + s;
  return s.replace(LEGACY_HOST, PNC_API_ORIGIN);
};

/**
 * 작성자 PC·회사 공유 폴더 경로로 저장된 이미지 (file://..., C:\...)
 * Word·Outlook 내용을 복사해 붙여넣으면 파일은 올라가지 않고 이 경로만 본문에 남는다.
 * 서버에 파일이 없어서 다른 사람 화면에는 보이지 않는다.
 */
const LOCAL_IMG = /<img\b[^>]*\bsrc\s*=\s*(["'])\s*(?:file:|[a-zA-Z]:[\\/])[^"']*\1[^>]*>/gi;

/** 본문 HTML 안에 내 PC 경로 이미지가 몇 개 있는지 (저장 전 안내용) */
export const countLocalImages = (html) => (String(html || "").match(LOCAL_IMG) || []).length;

const LOCAL_IMG_NOTE =
  '<span style="display:inline-block;margin:4px 0;padding:6px 10px;border:1px dashed #cbd5e1;border-radius:6px;' +
  'background:#f8fafc;color:#64748b;font-size:13px;line-height:1.4;">' +
  "작성자 PC에만 있는 이미지라 표시할 수 없습니다</span>";

/** 보여 줄 때만: 내 PC 경로 이미지를 깨진 그림 대신 안내 글로 바꾼다 (수정 화면의 에디터 내용에는 쓰지 않는다) */
export const hideLocalImages = (html) => String(html || "").replace(LOCAL_IMG, LOCAL_IMG_NOTE);
