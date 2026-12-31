// 사용법: node tools/summary.js  → data.json으로 채팅용 현황판(KPI + 전체 목록)을 출력합니다.
const fs = require("fs"), path = require("path");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data.json"), "utf8"));
const won = n => n == null ? "미확인" : Math.round(n).toLocaleString("ko-KR") + "원";
const sum = a => a.reduce((s, r) => s + (r.amount || 0), 0);
const kst = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const days = d => Math.round((new Date(kst > D.today ? kst : D.today) - new Date(d)) / 86400000);
const md = d => d ? d.slice(5).replace("-", "/").replace(/^0/, "").replace("/0", "/") : "";
const open = [...D.direct, ...D.hq];
const oldest = [...D.soldout].sort((a, b) => a.date.localeCompare(b.date))[0];
const out = [
  `📋 현황판 (기준 ${D.asof})`,
  `미처리 ${open.length}건 ${won(sum(open))} | 직출 ${D.direct.length}건 ${won(sum(D.direct))} | 본사입고 ${D.hq.length}건 ${won(sum(D.hq))}`,
  `오늘 완료 ${D.doneToday.length}건 ${won(sum(D.doneToday))} | 품절 ${D.soldout.length}품목 ${won(sum(D.soldout))}`,
  oldest ? `최우선: ${md(oldest.date)} ${oldest.vendor} ${oldest.item} ${days(oldest.date)}일째 미입고` : ""
].filter(Boolean);
const row = r => `- ${r.no} | ${r.item} | ${r.vendor} → ${r.to} | ${r.qty} | ${won(r.amount)} | ${r.status}`;
out.push("", `[직출 ${D.direct.length}건]`, ...(D.direct.length ? D.direct.map(row) : ["- 없음"]));
out.push("", `[본사입고 ${D.hq.length}건]`, ...(D.hq.length ? D.hq.map(row) : ["- 없음"]));
const S = require(path.join(__dirname, "..", "soldsort.js"));
const sold = S.sortSoldout(D.soldout);
out.push("", `[구매처 품절 ${sold.length}품목, 같은 품목·규격 작은 순]`, ...sold.map(r => { const x = S.split(r.item); return `- ${S.shortVendor(r.vendor, D.vendors)} ${x.name.replace(/\((?:SUS|S)?304\)/i, "")} ${x.spec} ${days(r.date)}일${days(r.date) >= 7 ? " ⚠" : ""} | ${r.qty || "수량 미확인"} | ${won(r.amount)}${r.eta ? ` | 입고예정 ${r.eta}` : ""}`; }));
const kt = kst > D.today ? kst : D.today, ago = dt => Math.round((new Date(kt) - new Date(dt)) / 86400000);
const recent = [...D.doneToday.map(r => ({...r, date: D.today})), ...(D.recentDone || [])].filter(r => ago(r.date) <= 2).sort((a, b) => b.date.localeCompare(a.date));
const dl = dt => { const a = ago(dt); return a === 0 ? "오늘" : a === 1 ? "어제" : md(dt); };
out.push("", `[업무완료 ${recent.length}건 ${won(sum(recent))}, 최근 2일]`, ...(recent.length ? recent.map(r => `- ${dl(r.date)} | ${r.no} | ${r.vendor} | ${r.item} | ${won(r.amount)} | ${r.note}`) : ["- 없음"]));
console.log(out.join("\n"));
