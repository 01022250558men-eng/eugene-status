// 사용법: node tools/summary.js  → data.json으로 채팅용 현황판(KPI + 전체 목록)을 출력합니다.
const fs = require("fs"), path = require("path");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data.json"), "utf8"));
const won = n => n == null ? "미확인" : Math.round(n).toLocaleString("ko-KR") + "원";
const sum = a => a.reduce((s, r) => s + (r.amount || 0), 0);
const days = d => Math.round((new Date(D.today) - new Date(d)) / 86400000);
const md = d => d ? d.slice(5).replace("-", "/").replace(/^0/, "").replace("/0", "/") : "";
const open = [...D.direct, ...D.hq];
const oldest = [...D.soldout].sort((a, b) => a.date.localeCompare(b.date))[0];
const out = [
  `📋 현황판 (기준 ${D.asof})`,
  `미처리 ${open.length}건 ${won(sum(open))} | 직출 ${D.direct.length}건 ${won(sum(D.direct))} | 본사입고 ${D.hq.length}건 ${won(sum(D.hq))}`,
  `오늘 완료 ${D.doneToday.length}건 ${won(sum(D.doneToday))} | 품절 ${D.soldout.length}품목 ${won(sum(D.soldout))}`,
  oldest ? `최우선: ${md(oldest.date)} ${oldest.vendor} ${oldest.item} ${days(oldest.date)}일째 미입고` : ""
].filter(Boolean);
const row = r => `- ${md(r.date)} | ${r.item} | ${r.vendor} → ${r.to} | ${r.qty} | ${won(r.amount)} | ${r.status}`;
out.push("", `[직출 ${D.direct.length}건]`, ...(D.direct.length ? D.direct.map(row) : ["- 없음"]));
out.push("", `[본사입고 ${D.hq.length}건]`, ...(D.hq.length ? D.hq.map(row) : ["- 없음"]));
const sold = [...D.soldout].sort((a, b) => a.date.localeCompare(b.date));
out.push("", `[구매처 품절 ${sold.length}품목, 오래된 순]`, ...sold.map(r => `- ${r.item} | ${r.vendor} | ${r.qty || "수량 미확인"} | ${won(r.amount)} | ${md(r.date)} 발주 ${days(r.date)}일째${days(r.date) >= 7 ? " ⚠" : ""}`));
out.push("", `[오늘 완료 ${D.doneToday.length}건]`, ...D.doneToday.map(r => `- ${r.no} | ${r.vendor} | ${r.item} | ${won(r.amount)} | ${r.note}`));
console.log(out.join("\n"));
