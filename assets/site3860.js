/* ═══════════════ Ceaser Tech — site application ═══════════════ */

const CT = {
  phone: "+92 344 070 0168",
  tel:   "+923440700168",
  wapp:  "923440700168",   // wa.me format: no leading +
  mail:  "contact@ceasertech.com",
  addr:  "Global delivery"
};

/* ─────────── service content ─────────── */
const EVENTS = [
  ['v-blk', 'DROP ', '203.0.113.42',   ':443 ', 'sig ET-SCAN nmap-sweep'],
  ['v-blk', 'DROP ', '198.51.100.7',   ':22  ', 'brute-force · 41 attempts'],
  ['v-crt', 'ALERT', '192.0.2.88',     ':445 ', 'ATT&CK T1021 lateral move'],
  ['v-ok',  'PASS ', '203.0.113.19',   ':8443', 'mTLS client verified'],
  ['v-blk', 'DROP ', '198.51.100.204', ':3389', 'geo-block · policy WAN-IN'],
  ['v-blk', 'DROP ', '192.0.2.140',    ':80  ', 'sqli payload · UNION SELECT'],
  ['v-crt', 'ALERT', 'ad01.internal',  '--   ', 'ATT&CK T1110 password spray'],
  ['v-ok',  'PASS ', '203.0.113.61',   ':443 ', 'WAF clean · rule set 942'],
  ['v-blk', 'DROP ', '198.51.100.33',  ':161 ', 'snmp probe · public string'],
  ['v-crt', 'ALERT', 'srv-fs02',       '--   ', 'mass file rename · 1.2k/min']
];

function feedLine(e, time) {
  return `<div><span class="t">${time}</span>  <span class="${e[0]}">${e[1]}</span>  ` +
         `<b>${e[2]}</b> ${e[3]} <span class="t">${e[4]}</span></div>`;
}

function runHero() {
  const hc = document.getElementById("hc");
  if (!hc) return;
  const feed = document.getElementById("hcfeed"), clock = document.getElementById("hcclock");
  const cells = [...hc.querySelectorAll(".lc")];
  const now = () => new Date().toTimeString().slice(0, 8);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let i = 0;
  const push = () => {
    feed.insertAdjacentHTML("afterbegin", feedLine(EVENTS[i++ % EVENTS.length], now()));
    while (feed.children.length > 4) feed.lastElementChild.remove();
  };
  for (let k = 0; k < 4; k++) push();
  clock.textContent = now() + " PKT";

  if (still) { cells.forEach((c, n) => { if (n % 6 === 2) c.classList.add("on"); }); return; }
  const pulse = () => {
    for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) {
      const c = cells[Math.floor(Math.random() * cells.length)];
      c.classList.add("on");
      setTimeout(() => c.classList.remove("on"), 700 + Math.random() * 1100);
    }
  };
  pulse();
  window.__hcA = setInterval(pulse, 1300);
  window.__hcB = setInterval(push, 2500);
  window.__hcC = setInterval(() => clock.textContent = now() + " PKT", 1000);
}
function stopHero() {
  clearInterval(window.__hcA); clearInterval(window.__hcB); clearInterval(window.__hcC);
}

/* ═══════════════ SOC console — SIEM page ═══════════════
   All figures below are synthetic demonstration data.        */

const RANGES = {
  "1h":  { pts: 60, step: 1,   base: 3100, swing: 260,  labels: ["-60m","-45m","-30m","-15m","now"],
           kpi: ["1.74M","11","0","2m 58s"], marks: [[18,"m"],[41,"l"]] },
  "24h": { pts: 96, step: 15,  base: 2400, swing: 1500, labels: ["00:00","06:00","12:00","18:00","now"],
           kpi: ["41.2M","218","6","3m 41s"], marks: [[9,"l"],[27,"m"],[38,"h"],[52,"c"],[61,"m"],[74,"h"],[88,"c"]] },
  "7d":  { pts: 84, step: 120, base: 2500, swing: 1250, labels: ["Mon","Wed","Fri","Sun","now"],
           kpi: ["284M","1,516","37","4m 06s"], marks: [[7,"m"],[16,"h"],[25,"c"],[38,"m"],[47,"h"],[55,"m"],[63,"c"],[71,"h"],[79,"m"]] }
};
const KPI_LABELS = ["Events ingested", "Alerts raised", "Escalated to you", "Median time to ack"];
const KPI_DELTA = {
  "1h":  [["+4.1%","up"],["−2","up"],["0","fl"],["−12s","up"]],
  "24h": [["+6.8%","up"],["+14","dn"],["+1","dn"],["−22s","up"]],
  "7d":  [["+2.2%","up"],["−88","up"],["−4","up"],["+9s","dn"]]
};
const SEV_HEX = { c:"#E2543F", h:"#E8963C", m:"#D9B93F", l:"#74ABFF" };

function lcg(seed) { let s = seed >>> 0; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }

function series(key) {
  const r = RANGES[key], rnd = lcg(key.length * 9173 + r.pts);
  const out = [];
  for (let i = 0; i < r.pts; i++) {
    const f = i / (r.pts - 1);
    const rhythm = key === "1h" ? Math.sin(f * Math.PI * 1.4) * .35 + .65
                                : Math.pow(Math.sin(f * Math.PI * (key === "7d" ? 7 : 1) + 1.1), 2) * .8 + .2;
    let v = r.base + r.swing * rhythm + (rnd() - .5) * r.base * .16;
    if (r.marks.some(m => Math.abs(m[0] - i) < 1 && (m[1] === "c" || m[1] === "h"))) v *= 1.55;
    out.push(Math.max(320, Math.round(v)));
  }
  return out;
}

function fmt(n) {
  return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n);
}

function chartSVG(key) {
  const r = RANGES[key], d = series(key);
  const W = 940, H = 205, pl = 48, pr = 8, pt = 10, pb = 26;
  const iw = W - pl - pr, ih = H - pt - pb;
  const peak = Math.max(...d);
  const ymax = Math.ceil(peak / 1000) * 1000 || 1000;
  const X = i => pl + (i / (d.length - 1)) * iw;
  const Y = v => pt + ih - (v / ymax) * ih;

  let line = "", area = `M${X(0).toFixed(1)},${(pt + ih).toFixed(1)}`;
  d.forEach((v, i) => {
    const seg = `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`;
    line += seg; area += ` L${X(i).toFixed(1)},${Y(v).toFixed(1)}`;
  });
  area += ` L${X(d.length - 1).toFixed(1)},${(pt + ih).toFixed(1)} Z`;

  let grid = "", ylab = "";
  for (let g = 0; g <= 4; g++) {
    const v = (ymax / 4) * g, y = Y(v).toFixed(1);
    grid += `<line class="gl" x1="${pl}" y1="${y}" x2="${W - pr}" y2="${y}"/>`;
    ylab += `<text class="ax" x="${pl - 8}" y="${+y + 3.2}" text-anchor="end">${fmt(v)}</text>`;
  }
  let xlab = "";
  r.labels.forEach((L, i) => {
    const x = pl + (i / (r.labels.length - 1)) * iw;
    const anchor = i === 0 ? "start" : i === r.labels.length - 1 ? "end" : "middle";
    xlab += `<text class="ax" x="${x.toFixed(1)}" y="${H - 7}" text-anchor="${anchor}">${L}</text>`;
  });

  const marks = r.marks.map(([i, sev]) => {
    const x = X(i), y = Y(d[i] || r.base);
    return `<line x1="${x.toFixed(1)}" y1="${(pt + ih).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"
             stroke="${SEV_HEX[sev]}" stroke-width="1" stroke-dasharray="2 3" opacity=".5"/>
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${SEV_HEX[sev]}"
             stroke="#060A12" stroke-width="1.2"/>`;
  }).join("");

  return `<svg viewBox="0 0 ${W} ${H}" role="img"
    aria-label="Events per second over the selected window, peaking at ${fmt(peak)} events per second, with alert markers">
    <defs><linearGradient id="ing" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0055D6" stop-opacity=".50"/>
      <stop offset="1" stop-color="#0055D6" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}${ylab}${xlab}
    <path d="${area}" fill="url(#ing)"/>
    <path d="${line}" fill="none" stroke="#74ABFF" stroke-width="1.7"
      stroke-linejoin="round" stroke-linecap="round"/>
    ${marks}
    <line class="gl" x1="${pl}" y1="${pt + ih}" x2="${W - pr}" y2="${pt + ih}" stroke="#22304E"/>
  </svg>`;
}

/* ─────────── alert queue ─────────── */
const ALERTS = [
  { id:"CT-24817", sev:"c", time:"02:41:09", rule:"Impossible travel followed by legacy auth success",
    tech:"T1078.004", techName:"Valid Accounts: Cloud Accounts", asset:"svc-billing@corp",
    src:"Entra ID sign-in", status:["Escalated","w"],
    summary:"A service account authenticated from inside Pakistan at 02:38 and from a hosting provider in Eastern Europe three minutes later, the second attempt over a legacy protocol that bypasses multi-factor authentication. The second sign-in succeeded. This account holds delegated mailbox access.",
    evidence:`02:38:14  SignIn  svc-billing@corp  103.x.x.x    Pakistan        MFA satisfied   status=0
02:41:06  SignIn  svc-billing@corp  198.51.100.61  Frankfurt, DE   proto=IMAP4     status=0
02:41:09  Rule    R-0142 fired  confidence=high  geo-delta=5,412km / 172s
02:41:22  Query   mailbox rule enumeration observed  count=3`,
    actions:["Session tokens revoked and account disabled at 02:43 under playbook PB-014.",
             "Legacy authentication blocked tenant-wide for the affected license group.",
             "Mailbox forwarding rules enumerated — one external rule found and removed.",
             "Client escalation call placed to the named on-call contact at 02:47.",
             "Sign-in history for the preceding 30 days exported for review."],
    facts:{ "Rule":"R-0142 · Identity", "Confidence":"High", "Detected":"02:41:09 PKT",
            "Acknowledged":"+94 seconds", "Contained":"+2m 11s", "Analyst":"SOC shift C" } },

  { id:"CT-24802", sev:"c", time:"01:12:55", rule:"Mass file rename consistent with encryption",
    tech:"T1486", techName:"Data Encrypted for Impact", asset:"srv-fs02",
    src:"Sysmon · Event 11", status:["Contained","ok"],
    summary:"A single process renamed 1,208 files across three shares in 74 seconds, appending a uniform extension. Volume shadow copy deletion was attempted immediately afterwards, which is the behavioral signature of ransomware staging rather than a legitimate bulk operation.",
    evidence:`01:12:41  ProcCreate  wscript.exe -> rundll32.exe  parent=explorer.exe  user=CORP\\jmalik
01:12:48  FileRename  \\\\srv-fs02\\finance\\*  ->  *.locked   rate=16.3/s
01:13:52  ProcCreate  vssadmin.exe delete shadows /all /quiet   BLOCKED
01:13:55  Rule    R-0071 fired  files=1208  shares=3`,
    actions:["Host isolated from the network at the switch port within 38 seconds of the rule firing.",
             "Shadow copy deletion blocked by application control before it executed.",
             "Originating user account disabled and workstation wks-4471 isolated as suspected patient zero.",
             "Restore initiated from the immutable backup copy taken 01:00.",
             "Sample hash submitted for analysis; indicators pushed to the firewall blocklist."],
    facts:{ "Rule":"R-0071 · Endpoint", "Confidence":"High", "Detected":"01:12:55 PKT",
            "Acknowledged":"+21 seconds", "Contained":"+38 seconds", "Analyst":"SOC shift C" } },

  { id:"CT-24788", sev:"h", time:"23:47:31", rule:"Kerberoasting — bulk service ticket harvest",
    tech:"T1558.003", techName:"Steal or Forge Kerberos Tickets", asset:"ad01.corp.local",
    src:"Windows Security 4769", status:["In triage","w"],
    summary:"Fourteen service ticket requests using RC4 encryption were issued to a single workstation within 40 seconds, covering accounts that host has no business reason to contact. This pattern indicates offline cracking of service account passwords.",
    evidence:`23:47:03  4769  svc-sql       enc=0x17 RC4  client=wks-2210
23:47:11  4769  svc-backup    enc=0x17 RC4  client=wks-2210
23:47:19  4769  svc-reporting enc=0x17 RC4  client=wks-2210
23:47:31  Rule  R-0088 fired  distinct_spn=14  window=40s`,
    actions:["Requesting workstation identified and network-quarantined pending review.",
             "Affected service accounts flagged for password rotation to 25+ characters.",
             "AES-only encryption enforcement recommended for all remaining SPN accounts.",
             "Awaiting client confirmation before rotating credentials on production SQL services."],
    facts:{ "Rule":"R-0088 · Identity", "Confidence":"Medium-high", "Detected":"23:47:31 PKT",
            "Acknowledged":"+2m 40s", "Contained":"Pending owner approval", "Analyst":"SOC shift B" } },

  { id:"CT-24771", sev:"h", time:"22:03:12", rule:"Outbound beacon, fixed 60-second jitter to new ASN",
    tech:"T1071.001", techName:"Application Layer Protocol: Web", asset:"wks-4471",
    src:"FortiGate + Zeek", status:["Escalated","w"],
    summary:"An endpoint made 214 HTTPS connections to a single host over four hours at almost perfectly regular intervals, to a domain registered eleven days ago. Regularity at this precision is machine-generated, not human browsing.",
    evidence:`18:02:44  conn  wks-4471 -> 192.0.2.140:443  bytes_out=1284  bytes_in=402
18:03:44  conn  wks-4471 -> 192.0.2.140:443  bytes_out=1290  bytes_in=402
...       214 connections  interval σ=0.8s  domain_age=11d  ja3=a0e9f5f4...
22:03:12  Rule  R-0119 fired  periodicity=0.987`,
    actions:["Destination domain and IP blocked at both edge firewalls.",
             "Endpoint isolated; memory image captured for analysis.",
             "Indicator distributed to the threat intelligence blocklist across all monitored tenants.",
             "Correlation opened with CT-24802 — same host is suspected patient zero."],
    facts:{ "Rule":"R-0119 · Network", "Confidence":"High", "Detected":"22:03:12 PKT",
            "Acknowledged":"+68 seconds", "Contained":"+4m 02s", "Analyst":"SOC shift B" } },

  { id:"CT-24760", sev:"m", time:"20:55:40", rule:"Password spray against VPN portal",
    tech:"T1110.003", techName:"Brute Force: Password Spraying", asset:"vpn-edge-01",
    src:"FortiGate SSL VPN", status:["Auto-blocked","ok"],
    summary:"441 failed authentications against 96 distinct usernames from 7 addresses in one subnet over eleven minutes. No successful authentication occurred. Two of the usernames tried do not exist, indicating a list sourced externally rather than internal knowledge.",
    evidence:`20:44:02  vpn-auth-fail  user=a.khan     198.51.100.0/24  attempts=1
20:44:09  vpn-auth-fail  user=a.malik    198.51.100.0/24  attempts=1
...       441 failures  96 users  0 successes
20:55:40  Rule  R-0034 fired  ->  auto-block applied to 198.51.100.0/24 for 24h`,
    actions:["Source subnet automatically blocked for 24 hours under playbook PB-002.",
             "Confirmed no successful authentication from any address in the range.",
             "Attempted usernames cross-checked against the credential exposure feed — 12 appear in known breach corpora.",
             "Forced password reset recommended for those 12 accounts."],
    facts:{ "Rule":"R-0034 · Network", "Confidence":"High", "Detected":"20:55:40 PKT",
            "Acknowledged":"Automated", "Contained":"Automated, immediate", "Analyst":"SOC shift B" } },

  { id:"CT-24742", sev:"m", time:"17:21:06", rule:"Local administrator created outside change window",
    tech:"T1136.001", techName:"Create Account: Local Account", asset:"srv-app07",
    src:"Windows Security 4720", status:["Awaiting owner","off"],
    summary:"A local account was created and added to Administrators on an application server at 17:21, outside the approved change window, with no corresponding change ticket. The creating account belongs to a contractor.",
    evidence:`17:21:04  4720  target=svcadmin2  creator=CORP\\contractor.7  host=srv-app07
17:21:06  4732  member added -> Administrators
17:21:06  Rule  R-0056 fired  change_ticket=none  window=closed`,
    actions:["Account privileges left in place pending client confirmation — no evidence of malicious use.",
             "Creating account's recent activity reviewed; no other anomalies found.",
             "Query raised with the client's change manager, awaiting response.",
             "Ticket held open with a 48-hour auto-escalation timer."],
    facts:{ "Rule":"R-0056 · Endpoint", "Confidence":"Medium", "Detected":"17:21:06 PKT",
            "Acknowledged":"+6m 14s", "Contained":"N/A — awaiting owner", "Analyst":"SOC shift A" } },

  { id:"CT-24730", sev:"l", time:"14:08:52", rule:"Storage container permission changed to public",
    tech:"T1580", techName:"Cloud Infrastructure Discovery", asset:"st-billing-prod",
    src:"Azure Activity log", status:["Closed · benign","off"],
    summary:"Public read access was enabled on a storage container for eight minutes during a deployment, then reverted. Confirmed as an approved release step, though the container held no sensitive objects at the time.",
    evidence:`14:08:52  SetContainerACL  st-billing-prod/assets  public-read  by=deploy-sp
14:16:31  SetContainerACL  st-billing-prod/assets  private     by=deploy-sp
14:16:35  Rule  R-0203 resolved  exposure_window=7m 39s  objects_listed=0`,
    actions:["Verified against the deployment pipeline log — matched an approved release step.",
             "Confirmed no external listing or download during the exposure window.",
             "Recommended the pipeline be changed to use a signed URL rather than a public toggle."],
    facts:{ "Rule":"R-0203 · Cloud", "Confidence":"Confirmed benign", "Detected":"14:08:52 PKT",
            "Acknowledged":"+3m 08s", "Contained":"Self-resolved", "Analyst":"SOC shift A" } },

  { id:"CT-24719", sev:"l", time:"11:34:17", rule:"Endpoint telemetry service stopped",
    tech:"T1562.001", techName:"Impair Defenses: Disable Tools", asset:"wks-2210",
    src:"Sysmon · service control", status:["Closed · benign","off"],
    summary:"The endpoint telemetry service stopped on one workstation and did not restart for 22 minutes. Traced to a scheduled operating system update that reboots into a servicing state. Benign, but the gap is logged because attackers use the same technique deliberately.",
    evidence:`11:34:17  ServiceStop  Sysmon64  host=wks-2210  reason=SERVICE_CONTROL
11:34:19  Rule  R-0091 fired  telemetry_gap=open
11:56:44  ServiceStart Sysmon64  host=wks-2210  gap=22m 27s  patch=KB-servicing`,
    actions:["Correlated with the patch management schedule — matched a planned servicing reboot.",
             "Confirmed telemetry resumed and no events were lost outside the gap window.",
             "Gap recorded in the monthly coverage report as planned downtime."],
    facts:{ "Rule":"R-0091 · Endpoint", "Confidence":"Confirmed benign", "Detected":"11:34:19 PKT",
            "Acknowledged":"+11m", "Contained":"Self-resolved", "Analyst":"SOC shift A" } }
];

const INGEST = [
  ["fw-edge-01",    "utm/ips",        "signature 51221 · web attack blocked"],
  ["ad02",          "4624",           "logon type 3 · svc-reporting"],
  ["sysmon/wks-3318","1",             "process create · powershell.exe -enc"],
  ["entra-id",      "signin",         "MFA satisfied · conditional access pass"],
  ["fw-edge-02",    "traffic",        "session close · 4.2 MB egress"],
  ["srv-sql03",     "audit",          "schema change · dbo.invoices"],
  ["sysmon/wks-1907","3",             "network connect · 203.0.113.19:443"],
  ["ad01",          "4769",           "kerberos ticket · enc=AES256"],
  ["vpn-edge-01",   "auth",           "tunnel up · device posture ok"],
  ["fw-edge-01",    "dns",            "nxdomain burst · 22 queries"]
];

/* ─────────── markup ─────────── */
function detailCard(a) {
  return `<div class="det__hd">
      <div><span class="pill pill--${a.sev}">${{c:"Critical",h:"High",m:"Medium",l:"Low"}[a.sev]}</span>
      <strong style="margin-left:10px">${a.id}</strong>
      <span class="mono mute" style="margin-left:10px">${a.tech} · ${a.techName}</span></div>
      <span class="pill pill--${a.status[1]}">${a.status[0]}</span>
    </div>
    <div class="det__body">
      <div class="det__col">
        <h5>What happened</h5>
        <p style="font-size:14px;margin:0 0 16px;color:#C9D0DC">${a.summary}</p>
        <h5>Evidence</h5>
        <pre>${a.evidence}</pre>
      </div>
      <div class="det__col">
        <h5>Actions taken</h5>
        <ol>${a.actions.map(x => `<li>${x}</li>`).join("")}</ol>
        <h5 style="margin-top:18px">Record</h5>
        <dl>${Object.entries(a.facts).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      </div>
    </div>`;
}

function wireDash() {
  const db = document.getElementById("db");
  if (!db) return;
  let range = "24h";

  const paintKPI = () => {
    const r = RANGES[range], d = KPI_DELTA[range];
    document.getElementById("dbkpi").innerHTML = KPI_LABELS.map((L, i) => `<div class="kpi">
      <dt>${L}</dt><dd><span class="v">${r.kpi[i]}</span>
      <span class="d ${d[i][1]}">${d[i][0]}</span></dd></div>`).join("");
  };
  const paintChart = () => {
    document.getElementById("dbchart").innerHTML = chartSVG(range);
    document.getElementById("dbrange").textContent =
      { "1h":"last hour", "24h":"last 24 hours", "7d":"last 7 days" }[range];
  };
  paintKPI(); paintChart();

  db.querySelectorAll(".db__range button").forEach(b => b.addEventListener("click", () => {
    range = b.dataset.r;
    db.querySelectorAll(".db__range button").forEach(x =>
      x.setAttribute("aria-pressed", x === b));
    paintKPI(); paintChart();
  }));

  db.querySelectorAll('[role="tab"]').forEach(t => t.addEventListener("click", () => {
    db.querySelectorAll('[role="tab"]').forEach(x => x.setAttribute("aria-selected", x === t));
    db.querySelectorAll(".db__pane").forEach(p =>
      p.hidden = p.id !== "pn-" + t.dataset.t);
  }));

  const q = document.getElementById("dbq"), det = document.getElementById("dbdet");
  const pick = tr => {
    q.querySelectorAll("tbody tr").forEach(x => x.setAttribute("aria-selected", x === tr));
    det.innerHTML = detailCard(ALERTS[+tr.dataset.i]);
  };
  q.querySelectorAll("tbody tr").forEach(tr => {
    tr.addEventListener("click", () => pick(tr));
    tr.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(tr); }
    });
  });

  const clock = document.getElementById("dbclock");
  const tickEl = document.getElementById("dbtick");
  const now = () => new Date().toTimeString().slice(0, 8);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let ti = 0;
  const push = () => {
    ti = (ti + 1 + Math.floor(Math.random() * 3)) % INGEST.length;
    const e = INGEST[ti];
    tickEl.insertAdjacentHTML("afterbegin",
      `<div><span class="t">${now()}</span>  <b>${e[0]}</b> <span class="t">${e[1]}</span>  ${e[2]}</div>`);
    while (tickEl.children.length > 4) tickEl.lastElementChild.remove();
  };
  for (let i = 0; i < 4; i++) push();
  clock.textContent = now() + " PKT";
  if (!still) {
    window.__dbA = setInterval(() => clock.textContent = now() + " PKT", 1000);
    window.__dbB = setInterval(push, 2200);
  }
}
function stopDash() { clearInterval(window.__dbA); clearInterval(window.__dbB); }


/* ═══════════════ pages ═══════════════ */

function reveal() {
  const els = document.querySelectorAll(".rv:not(.in)");
  if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries, obs) => {
    // stagger via a CSS custom property so the delay costs no JS timers
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty("--i", Math.min(i, 6));
      e.target.classList.add("in");
      obs.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  els.forEach(e => io.observe(e));
}

/* Sticky-header state and scroll progress. One passive listener, coalesced
   into a single rAF, writing only a class and a custom property — no layout
   reads in the handler, so it cannot cause scroll jank. */
function wireScroll() {
  const nav = document.querySelector("header.nav");
  if (!nav || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let queued = false;
  const paint = () => {
    queued = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    nav.style.setProperty("--sp", max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle("is-scrolled", y > 16);
  };
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
  addEventListener("resize", () => {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
  paint();
}

/* Credentials wall: reveal an official badge image if the file exists.
   Nothing to edit in the HTML — drop the file in /assets/certs/ and it shows. */
/* Eyebrow hairlines draw in as their section arrives, and numeric KPI values
   count up once. Both share a single observer and neither writes layout
   properties, so this adds no measurable cost. */
function wireFlourish() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".eyebrow").forEach(e => e.classList.add("drawn"));
    return;
  }
  if (!("IntersectionObserver" in window)) return;

  const lines = new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("drawn"); o.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
  document.querySelectorAll(".eyebrow").forEach(e => lines.observe(e));

  const countUp = el => {
    const raw = el.textContent.trim();
    const m = raw.match(/^([\d.,]+)(.*)$/);
    if (!m) return;
    const target = parseFloat(m[1].replace(/,/g, ""));
    if (!isFinite(target) || target <= 0) return;
    const dp = (m[1].split(".")[1] || "").length, suffix = m[2];
    const grouped = m[1].includes(",");
    const t0 = performance.now(), dur = 750;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 3));
      let s = v.toFixed(dp);
      if (grouped) s = Number(s).toLocaleString("en-US");
      el.textContent = s + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const nums = new IntersectionObserver((es, o) => es.forEach(e => {
    if (e.isIntersecting) { countUp(e.target); o.unobserve(e.target); }
  }), { threshold: 0.5 });
  document.querySelectorAll(".kpi .v, .hc__k dd").forEach(e => nums.observe(e));
}

function wireCerts() {
  document.querySelectorAll(".cert").forEach(tile => {
    const img = tile.querySelector(".cert__img");
    if (!img) return;
    const src = img.getAttribute("src");
    if (!src) return;
    // Probe with a detached Image rather than relying on the hidden <img> to
    // fire load — a display:none image is not guaranteed to be fetched at all.
    const probe = new Image();
    probe.onload = () => { if (probe.naturalWidth > 1) tile.classList.add("has-logo"); };
    probe.onerror = () => img.remove();
    probe.src = src;
  });
}

function wireForm() {
  const btn = document.getElementById("send");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const v = id => (document.getElementById(id) || {}).value?.trim() || "";
    const note = document.getElementById("formnote");
    if (!v("f-name") || !v("f-mail")) {
      note.textContent = "Add your name and work email so we can reply.";
      note.style.color = "var(--crit)";
      return;
    }
    const body = [
      `Name: ${v("f-name")}`,
      `Organization: ${v("f-org") || "—"}`,
      `Email: ${v("f-mail")}`,
      `Phone: ${v("f-phone") || "—"}`,
      `Service: ${v("f-svc") || "Not specified"}`,
      `Environment size: ${v("f-size") || "—"}`,
      "",
      "Context:",
      v("f-msg") || "—"
    ].join("\n");
    const subject = `Scoping request — ${v("f-svc") || "General"} — ${v("f-org") || v("f-name")}`;
    location.href = `mailto:${CT.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.style.color = "";
    note.textContent = "Opening your email client — press send to deliver it.";
  });
}

document.getElementById("burger").addEventListener("click", e => {
  const n = document.getElementById("navlinks");
  n.classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", n.classList.contains("open"));
});
document.getElementById("yr").textContent = new Date().getFullYear();
wireScroll();
wireCerts();
wireFlourish();
reveal();
wireScroll();
wireCerts();
wireFlourish();
runHero();
wireDash();
wireForm();