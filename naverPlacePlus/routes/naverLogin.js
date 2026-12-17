/**
 * "네이버 아이디로 로그인"
 *
 * 가이드 슬라이드 16 "네이버 아이디 로그인을 사용하는 이유"에 나온 대로,
 * 이건 플레이스+ 약관동의 페이지(/embed/terms) 안에서 뜨는 로그인과는
 * 별개로, 우리 서버가 "이 사용자가 누구인지(naverUniqueId)"를 알아내기 위해
 * 직접 붙이는 OAuth 로그인입니다. 이후 모든 플레이스 API 호출의
 * X-Naver-Unique-Id 헤더 값이 여기서 나옵니다.
 *
 * 흐름:
 *   1. GET /naver/login/start   → 네이버 로그인 인가 페이지로 리다이렉트
 *   2. (사용자가 네이버 계정으로 로그인/동의)
 *   3. GET /naver/login/callback → code를 Access Token으로 교환 → 프로필 조회
 *      → naverUniqueId 확보 → /naver/places
 *      (이미 동의한 계정을 embed/terms 로 보내면 네이버가 to 콜백을
 *       호출하지 않아 목록까지 가지 못한다)
 */

const express = require("express");
const router = express.Router();

const {
  buildAuthorizeUrl,
  exchangeCodeForToken,
  getProfile,
} = require("../services/naverIdLogin");
const { getAccessToken } = require("../services/naverAuth");
const {
  getAgreementSummary,
  hasAllRequiredAgreements,
  listConnectedBusinesses,
} = require("../services/placeApi");
const { getBaseUrl } = require("../services/baseUrl");
const {
  rememberNaverUser,
  rememberStoreId,
  clearNaverUser,
  readNaverSession,
  hasConsent,
} = require("../services/npSession");
const { renderLayout, escapeHtml } = require("../ui/layout");
const { getPosSession, hasStalePosCookie, newState } = require("../services/posSession");
const { saveStep } = require("../services/pncApi");
const { toNotice, noticeUrl, storePlaceOf } = require("./naverPosFlow");
const { requirePosSession } = require("../services/posOnlyGuard");

// 운영: POS 발급 주소로 들어온 접속이 아니면 로그인 화면을 열지 않는다
router.use(requirePosSession);

function getRedirectUri() {
  // 네이버 개발자센터에 등록한 Callback URL 과 글자 하나까지 같아야 합니다.
  // Host 헤더(localhost vs localhost:80)를 쓰면 등록값과 어긋나 로그인 설정 오류가 납니다.
  const registered = process.env.NAVER_REDIRECT_URI;
  if (registered) return registered;
  return new URL(
    "/naver/login/callback",
    String(process.env.BASE_URL || "http://localhost").replace(/\/$/, "")
  ).toString();
}

function handleNaverLogout(req, res) {
  // POS 연동: 다른 네이버 계정으로 바꿔 로그인 → 이번 로그인 정보만 지우고 새 state 로 다시 로그인
  const pos = getPosSession(req);
  if (pos) {
    pos.loginUniqueId = "";
    pos.check = null;
    pos.state = newState();
    res.set("Cache-Control", "no-store");
    const posAuthorizeUrl = buildAuthorizeUrl({ redirectUri: getRedirectUri(), state: pos.state });
    const posLogoutUrl = new URL("https://nid.naver.com/nidlogin.logout");
    posLogoutUrl.searchParams.set("returl", posAuthorizeUrl);
    return res.redirect(posLogoutUrl.toString());
  }

  const session = readNaverSession(req);
  const storeId = req.query.storeId || session.storeId || "demo-store-1";
  clearNaverUser(res);
  rememberStoreId(res, storeId);
  res.set("Cache-Control", "no-store");

  const authorizeUrl = buildAuthorizeUrl({
    redirectUri: getRedirectUri(),
    state: storeId,
  });
  const logoutUrl = new URL("https://nid.naver.com/nidlogin.logout");
  logoutUrl.searchParams.set("returl", authorizeUrl);
  res.redirect(logoutUrl.toString());
}

function handleNaverLogoutClosed(req, res) {
  res.set("Cache-Control", "no-store");
  res.type("html").send(`<!DOCTYPE html>
<html lang="ko">
<head><meta charset="utf-8"><title>로그아웃</title></head>
<body><script>window.close();</script></body>
</html>`);
}

router.get("/logout", handleNaverLogout);

/**
 * STEP 1. 네이버 로그인 시작
 * GET /naver/login/start?storeId=xxx
 */
router.get("/start", (req, res) => {
  // POS 연동: state 는 무작위 값으로 만들어 서버 세션에 보관하고 콜백에서 대조한다
  const pos = getPosSession(req);
  if (pos) {
    pos.state = newState();
    return res.redirect(buildAuthorizeUrl({ redirectUri: getRedirectUri(), state: pos.state }));
  }
  if (hasStalePosCookie(req)) return toNotice(req, res, "3001");

  const storeId = req.query.storeId || "demo-store-1";

  // 데모 간소화: state에 storeId를 그대로 실어 보냅니다.
  // 실서비스에서는 CSRF 방지를 위해 예측 불가능한 난수를 세션/쿠키에 저장해두고
  // 콜백에서 그 값과 일치하는지 반드시 검증해야 합니다.
  const state = storeId;

  const authorizeUrl = buildAuthorizeUrl({
    redirectUri: getRedirectUri(),
    state,
  });

  res.redirect(authorizeUrl);
});

/**
 * STEP 2. 네이버 로그인 콜백
 * GET /naver/login/callback?code=xxx&state=xxx
 */
/**
 * POS 연동 로그인 콜백
 *  - state 대조 → Unique ID 확보 → LOGIN 저장
 *  - 이미 연동돼 있으면(전화·메일 가입 포함) CHECKED(Y) 저장 → 필수 약관이 빠져 있으면 약관, 아니면 P2 상태 확인
 *  - 연동 없으면 CHECKED(N) 저장 → 필수 약관 모두 동의면 업체 선택, 아니면 약관
 *  - 로그인 취소·실패 → FAIL 4004
 */
async function handlePosCallback(req, res, pos) {
  const { code, state, error, error_description: errorDescription } = req.query;

  const failLogin = async (msg) => {
    try {
      const saved = await saveStep(pos.reqId, "FAIL", { resCd: "4004", errMsg: msg });
      if (!saved.ok) return toNotice(req, res, saved.resCd);
    } catch (saveErr) {
      console.error("[naver/login/callback] FAIL 저장 실패:", saveErr.message);
    }
    return res.redirect(noticeUrl("4004"));
  };

  if (error) {
    console.error("[naver/login/callback] 로그인 거부/오류:", error, errorDescription);
    return failLogin(`${error} ${errorDescription || ""}`);
  }
  if (!code || !state || state !== pos.state) {
    console.error("[naver/login/callback] state 불일치 또는 code 없음");
    return failLogin("state mismatch");
  }
  pos.state = "";

  let naverUniqueId;
  try {
    const loginAccessToken = await exchangeCodeForToken({ code, state });
    const profile = await getProfile(loginAccessToken);
    naverUniqueId = profile.id;
  } catch (err) {
    console.error("[naver/login/callback] 로그인 처리 실패:", err.response?.data || err.message);
    return failLogin(err.message);
  }
  pos.loginUniqueId = naverUniqueId;
  pos.check = null;

  try {
    const saved = await saveStep(pos.reqId, "LOGIN", { naverUniqueId });
    if (!saved.ok) return toNotice(req, res, saved.resCd);
  } catch (err) {
    console.error("[naver/login/callback] LOGIN 저장 실패:", err.message);
    return toNotice(req, res, "4009");
  }

  const storeId = `${pos.storeGroup}-${pos.storeCode}`;
  let nextPath = "/naver/terms/start";
  try {
    const placeAccessToken = await getAccessToken(storeId, process.env.DEMO_REFRESH_TOKEN);
    const connected = await listConnectedBusinesses({ accessToken: placeAccessToken, naverUniqueId });
    // 한 계정에 매장이 여러 개일 수 있으므로, 이 매장에 연동된 플레이스로만 판단한다
    const biz = storePlaceOf(connected, pos);
    const linkYn = biz ? "Y" : "N";
    const placeName = biz ? biz.businessName || biz.name || "" : "";

    const saved = await saveStep(pos.reqId, "CHECKED", {
      linkYn,
      naverUniqueId,
      placeId: biz ? biz.placeId : "",
      placeName,
    });
    if (!saved.ok) return toNotice(req, res, saved.resCd);
    pos.check = {
      linkYn,
      uid: naverUniqueId,
      placeId: biz ? String(biz.placeId) : "",
      placeName,
      count: connected.length,
      synced: saved.syncYn === "Y",
    };

    // 이미 연동된 계정도 필수 약관(사업자 정보제공 동의 포함)이 빠져 있으면 약관 페이지로 보낸다.
    const summary = await getAgreementSummary({ accessToken: placeAccessToken, naverUniqueId });
    const agreedAll = hasAllRequiredAgreements(summary);
    if (biz) {
      nextPath = agreedAll ? "/naver/start/status" : "/naver/terms/start";
    } else {
      nextPath = agreedAll ? "/naver/places" : "/naver/terms/start";
    }
  } catch (checkErr) {
    console.error(
      "[naver/login/callback] 동의여부 조회 실패, 약관 페이지로 진행:",
      checkErr.response?.data || checkErr.message
    );
    try {
      await saveStep(pos.reqId, "CHECKFAIL", { errMsg: checkErr.message });
    } catch (saveErr) {
      console.error("[naver/login/callback] CHECKFAIL 저장 실패:", saveErr.message);
    }
  }

  return res.redirect(nextPath);
}

router.get("/callback", async (req, res) => {
  const pos = getPosSession(req);
  if (pos) return handlePosCallback(req, res, pos);
  if (hasStalePosCookie(req)) return toNotice(req, res, "3001");

  const { code, state, error, error_description: errorDescription } = req.query;
  const storeId = state || readNaverSession(req).storeId || "demo-store-1";

  if (!code && !error) {
    const startUrl = new URL("/naver/start", new URL(getRedirectUri()).origin);
    startUrl.searchParams.set("storeId", storeId);
    return res.redirect(startUrl.toString());
  }

  if (error) {
    console.error("[naver/login/callback] 로그인 거부/오류:", error, errorDescription);
    return res.status(400).send(
      renderLayout({
        title: "로그인 취소",
        heading: "네이버 로그인이 취소되었습니다",
        body: `
          <p class="msg">${escapeHtml(errorDescription || error)}</p>
          <div class="actions-after"><a class="btn btn-primary" href="/naver/start?consent=1">처음으로</a></div>
        `,
      })
    );
  }

  try {
    const loginAccessToken = await exchangeCodeForToken({ code, state });
    const profile = await getProfile(loginAccessToken);
    const naverUniqueId = profile.id;
    rememberNaverUser(res, storeId, naverUniqueId);

    let nextPath = "/naver/terms/start";
    let showConsent = false;
    try {
      const placeAccessToken = await getAccessToken(
        storeId,
        process.env.DEMO_REFRESH_TOKEN
      );
      const connected = await listConnectedBusinesses({
        accessToken: placeAccessToken,
        naverUniqueId,
      });
      if (connected.length) {
        // 이미 연동된 계정도 필수 약관(사업자 정보제공 동의 포함)이 빠져 있으면 약관 페이지로 보낸다.
        const summary = await getAgreementSummary({
          accessToken: placeAccessToken,
          naverUniqueId,
        });
        nextPath = hasAllRequiredAgreements(summary)
          ? "/naver/places"
          : "/naver/terms/start";
      } else if (!hasConsent(req)) {
        nextPath = "/naver/start";
        showConsent = true;
      } else {
        const summary = await getAgreementSummary({
          accessToken: placeAccessToken,
          naverUniqueId,
        });
        if (hasAllRequiredAgreements(summary)) {
          nextPath = "/naver/places";
        }
      }
    } catch (checkErr) {
      console.error(
        "[naver/login/callback] 동의여부 조회 실패, 약관 페이지로 진행:",
        checkErr.response?.data || checkErr.message
      );
    }

    const nextUrl = new URL(nextPath, getBaseUrl(req));
    if (showConsent) nextUrl.searchParams.set("consent", "1");
    nextUrl.searchParams.set("storeId", storeId);
    nextUrl.searchParams.set("naverUniqueId", naverUniqueId);
    return res.redirect(nextUrl.toString());
  } catch (err) {
    console.error("[naver/login/callback] 로그인 처리 실패:", err.response?.data || err.message);
    return res.status(502).send(
      renderLayout({
        title: "로그인 실패",
        heading: "네이버 로그인 처리 중 오류가 발생했습니다",
        body: `
          <p class="msg">잠시 후 다시 시도해주세요.</p>
          <div class="actions-after"><a class="btn btn-primary" href="/naver/start?consent=1">처음으로</a></div>
        `,
      })
    );
  }
});

module.exports = router;
module.exports.handleNaverLogout = handleNaverLogout;
module.exports.handleNaverLogoutClosed = handleNaverLogoutClosed;
