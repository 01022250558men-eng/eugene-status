/* 구매처 품절 정렬·표시 규칙 (보기 화면과 채팅 요약이 같이 씁니다)
   - 같은 품목끼리 묶고, 그 안에서 규격 작은 순 (M3 → M4 → M5, 지름이 같으면 길이 짧은 순)
   - 표시: 구매처(짧은 이름) 품목 사양 경과일   예) 세광 스텐유두렌치볼트 M3X15 22일 */
(function (root) {
  function split(item) {
    const s = String(item || "").trim();
    const m = s.match(/^(.*?)\s+([A-Za-z]{0,3}-?[\d.\/]+(?:\s*[×xX*]\s*[\d.\/]+)*)$/);
    const name = (m ? m[1] : s).trim();
    const spec = m ? m[2].replace(/\s*[×xX*]\s*/g, "X") : "";
    return { name, spec };
  }
  const groupKey = n => n.replace(/\((?:SUS|S)?304\)|\(SUS\)/gi, "").replace(/\s/g, "");
  const toNum = t => { if (t.includes("/")) { const [a, b] = t.split("/").map(Number); return b ? a / b : a; } return Number(t) || 0; };
  const sizes = spec => (spec.match(/[\d.]+(?:\/[\d.]+)?/g) || []).map(toNum);
  function shortVendor(key, vendors) {
    const v = vendors && vendors[key];
    if (v && v.short) return v.short;
    return String(key || "").replace(/화스너$|물산$|이지툴$|상사$|산업$/, "") || key;
  }
  function sortSoldout(list) {
    return [...list].sort((a, b) => {
      const A = split(a.item), B = split(b.item);
      const g = groupKey(A.name).localeCompare(groupKey(B.name), "ko");
      if (g) return g;
      const sa = sizes(A.spec), sb = sizes(B.spec);
      for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
        const d = (sa[i] ?? -1) - (sb[i] ?? -1);
        if (d) return d;
      }
      return String(a.vendor).localeCompare(String(b.vendor), "ko") || String(a.date).localeCompare(String(b.date));
    });
  }
  const api = { split, sortSoldout, shortVendor };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SoldSort = api;
})(this);
