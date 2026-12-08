/**
 * 운영: POS 가 발급한 주소(/naver/start?t=요청ID)로 들어온 접속만 진행시킨다.
 *
 * POS 세션 없이 들어온 데모 경로(/naver/places?storeId=...&naverUniqueId=... 등)는
 * 주소에 붙은 계정 번호만으로 업체 목록·연동·해지가 되므로 운영에서는 막아야 한다.
 * 막을지 여부는 posSession.isPosOnlyMode() 가 정한다
 * (운영계 PLACE_API_ENV=production 이면 기본으로 막음).
 *
 * 로그인·약관·업체 화면 라우터 맨 앞에 router.use(requirePosSession) 로 붙인다.
 */
const {
  getPosSession,
  hasStalePosCookie,
  endPosSession,
  isPosOnlyMode,
} = require("./posSession");

function requirePosSession(req, res, next) {
  if (!isPosOnlyMode() || getPosSession(req)) return next();
  // 3001: 세션이 만료된 POS 접속 / 1005: POS 를 거치지 않은 접속
  const code = hasStalePosCookie(req) ? "3001" : "1005";
  endPosSession(req, res);
  res.set("Cache-Control", "no-store");
  return res.redirect(303, `/naver/start/notice?c=${code}`);
}

module.exports = { requirePosSession };
