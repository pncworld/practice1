/**
 * AI 도우미 말풍선의 안내 문장을 문장마다 줄을 바꿔 읽기 쉽게 한다 (2026-12-10).
 * - 한글(또는 닫는 괄호·따옴표) 뒤의 . ? ! 다음에 오는 빈칸을 줄바꿈으로 바꾼다
 * - 숫자 뒤의 점(1. 2. / 3.5)과 괄호 ( ) 안의 문장은 그대로 둔다
 * - 이미 있는 줄바꿈은 그대로 둔다
 */
export function aiBreakLines(text) {
  const s = String(text ?? "");
  if (!s) return s;
  let out = "";
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === "\n") depth = 0;
    if (depth === 0 && (ch === " " || ch === "\t") && i >= 2 && /[.?!]/.test(s[i - 1]) && /[가-힣)\]」』'"”’]/.test(s[i - 2])) {
      // 문장 끝 뒤의 빈칸들: 다음 글자가 있으면 줄을 바꾼다
      let j = i;
      while (j < s.length && (s[j] === " " || s[j] === "\t")) j += 1;
      if (j < s.length && s[j] !== "\n") out += "\n";
      i = j - 1;
      continue;
    }
    out += ch;
  }
  return out;
}
