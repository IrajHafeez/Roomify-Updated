/* Roomify Application Engine (v2.0)
 * 12 connected pages, 2D CAD-style planner with undo/redo & PNG export,
 * Three.js 3D room & house engine, paint studio, materials library, and budget/quote flow.
 */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const dk = (h, f) => {
  if (!h || h[0] !== "#" || h.length !== 7) return "#555555";
  return "#" + [1,3,5].map(i => Math.min(255, Math.max(0, Math.round(parseInt(h.substr(i,2),16) * f))).toString(16).padStart(2,"0")).join("");
};
const fmtMoney = n => "$" + Math.round(n).toLocaleString();
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

/* =========================================================
   REFINED ARCHITECTURAL SVG ICONS
   ========================================================= */
const R_ = (x,y,w,h,f,r,st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||2}" fill="${f}"${st ? ` stroke="${st}" stroke-width="0.9"` : ""}/>`;
const E_ = (x,y,a,b,f,st) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${st ? ` stroke="${st}" stroke-width="0.9"` : ""}/>`;

const IC = {
  bed:(c,d)=>R_(14,12,92,28,d,4)+R_(10,36,100,26,CR,4,"rgba(0,0,0,.08)")+R_(10,44,100,18,c,4)+R_(18,27,36,12,"#FAF8F4",4,"rgba(0,0,0,.08)")+R_(66,27,36,12,"#FAF8F4",4,"rgba(0,0,0,.08)")+R_(12,62,6,10,d,1)+R_(102,62,6,10,d,1),
  sofa:(c,d)=>R_(14,18,92,32,d,7)+R_(8,31,15,31,c,6,"rgba(0,0,0,.06)")+R_(97,31,15,31,c,6,"rgba(0,0,0,.06)")+R_(21,39,38,21,c,5,"rgba(0,0,0,.06)")+R_(61,39,38,21,c,5,"rgba(0,0,0,.06)")+R_(14,62,5,8,d,1)+R_(101,62,5,8,d,1),
  table:(c,d)=>R_(10,29,100,8,c,2,"rgba(0,0,0,.08)")+R_(18,37,6,33,d,1)+R_(96,37,6,33,d,1)+R_(24,42,72,3,d,1),
  round:(c,d)=>E_(60,31,41,8,c,"rgba(0,0,0,.08)")+R_(57,37,6,31,d,1)+E_(60,69,20,4,d),
  chair:(c,d)=>R_(38,9,44,33,c,6,"rgba(0,0,0,.08)")+R_(32,42,56,9,d,4)+R_(36,51,5,21,d,1)+R_(79,51,5,21,d,1),
  stool:(c,d)=>E_(60,32,27,8,c,"rgba(0,0,0,.08)")+R_(42,38,4,32,d,1)+R_(74,38,4,32,d,1)+R_(44,54,32,3,d,1),
  shelf:(c,d)=>R_(26,6,68,68,c,2,"rgba(0,0,0,.1)")+R_(30,10,60,60,d,1)+R_(30,28,60,3,c)+R_(30,47,60,3,c)+R_(35,14,5,14,"#C9A656")+R_(42,16,5,12,"#5B7E96")+R_(49,14,5,14,"#A85B40")+R_(35,34,6,13,"#6E8B70")+R_(43,36,5,11,"#CFAEA3")+R_(68,35,14,12,"#EAE4D8",3),
  wardrobe:(c,d)=>R_(22,6,76,68,c,3,"rgba(0,0,0,.1)")+R_(59,8,2,64,d)+R_(53,36,2,10,"#C2A168",1)+R_(65,36,2,10,"#C2A168",1),
  lamp:(c,d)=>`<polygon points="44,10 76,10 86,33 34,33" fill="${c}" stroke="rgba(0,0,0,.08)" stroke-width="0.8"/>`+R_(58,33,4,35,d,1)+E_(60,69,16,4,d),
  plant:(c,d)=>`<polygon points="45,51 75,51 70,72 50,72" fill="#9E6A4E"/>`+R_(44,49,32,5,"#8B5A40",2)+E_(46,36,8,16,c)+E_(60,26,8,20,dk(c,1.12))+E_(74,36,8,16,dk(c,0.9)),
  rug:(c,d)=>R_(8,20,104,40,c,4,"rgba(0,0,0,.08)")+`<rect x="16" y="27" width="88" height="26" rx="2" fill="none" stroke="${d}" stroke-width="1.5" stroke-dasharray="4 2"/>`,
  tv:(c,d)=>R_(14,47,92,22,c,2,"rgba(0,0,0,.1)")+R_(58,47,4,22,d)+R_(26,9,68,36,"#1E1E1E",3)+R_(30,13,60,28,"#323D4A",2),
  desk:(c,d)=>R_(8,27,104,8,c,2,"rgba(0,0,0,.08)")+R_(76,35,28,31,d,2)+R_(81,43,18,2,CR)+R_(81,53,18,2,CR)+R_(12,35,5,35,d,1),
  dresser:(c,d)=>R_(16,22,88,48,c,3,"rgba(0,0,0,.08)")+R_(20,37,80,2,d)+R_(20,53,80,2,d)+R_(52,29,16,2.5,"#C2A168",1)+R_(52,44,16,2.5,"#C2A168",1)+R_(52,60,16,2.5,"#C2A168",1),
  mirror:(c,d)=>`<ellipse cx="60" cy="39" rx="21" ry="33" fill="#DFE7EB" stroke="${c}" stroke-width="5"/>`+`<path d="M48 22 L66 56" stroke="#fff" stroke-width="3" opacity=".45"/>`,
  art:(c,d)=>R_(26,7,68,64,d,2)+R_(33,14,54,50,CR,1)+E_(60,39,14,14,c),
  fridge:(c,d)=>R_(36,6,48,68,c,4,"rgba(0,0,0,.1)")+R_(36,28,48,2,"#8F969C")+R_(75,13,3,11,"#6E747A",1)+R_(75,36,3,18,"#6E747A",1),
  dset:(c,d)=>R_(14,38,92,7,c,2,"rgba(0,0,0,.08)")+R_(22,45,6,26,d)+R_(92,45,6,26,d)+R_(22,12,22,26,d,4)+R_(76,12,22,26,d,4)+R_(24,44,18,8,d,2)+R_(78,44,18,8,d,2),
  study:(c,d)=>R_(8,34,72,7,c,2)+R_(12,41,5,28,d)+R_(72,41,5,28,d)+R_(24,12,34,22,"#222426",2)+R_(88,22,22,26,d,4)+R_(86,48,26,8,d,2)+R_(90,56,4,14,d)+R_(104,56,4,14,d),
  vanity:(c,d)=>R_(34,4,52,40,d,6)+R_(39,9,42,30,"#DFE7EB",4)+R_(18,46,84,8,c,2)+R_(22,54,6,18,d)+R_(92,54,6,18,d)+E_(60,66,14,5,d),
  tub:(c,d)=>R_(10,30,100,30,c,10,"rgba(0,0,0,.1)")+R_(18,36,84,18,"#BFE0EE",8)+R_(14,60,6,8,d)+R_(100,60,6,8,d)+R_(96,18,5,14,"#8F969C"),
  toilet:(c,d)=>R_(34,12,52,22,c,5,"rgba(0,0,0,.1)")+E_(60,48,22,14,c,"rgba(0,0,0,.1)")+E_(60,48,14,8,"#DCE9EE")+R_(50,62,20,8,d),
  basin:(c,d)=>R_(16,36,88,34,d,3)+R_(12,28,96,10,c,4,"rgba(0,0,0,.1)")+E_(60,33,26,5,"#DCE9EE")+R_(58,14,4,14,"#8F969C"),
  shower:(c,d)=>R_(24,6,72,66,"#C7DBE3",3,"rgba(0,0,0,.1)")+R_(28,10,64,58,"#EAF4F8",2)+R_(52,12,16,4,"#777777")+R_(30,70,60,4,d),
  washer:(c,d)=>R_(26,6,68,68,c,5,"rgba(0,0,0,.1)")+E_(60,44,22,22,"#9CC1D4")+E_(60,44,15,15,"#DCE9EE")+R_(32,12,18,5,"#999999"),
  stove:(c,d)=>R_(16,30,88,42,c,3,"rgba(0,0,0,.1)")+E_(38,42,9,3,"#222")+E_(82,42,9,3,"#222")+R_(24,52,72,16,"#3A3C40",3)+R_(16,24,88,8,d,2),
  sink:(c,d)=>R_(12,32,96,38,c,3,"rgba(0,0,0,.1)")+R_(14,26,92,8,"#9A9B9E",2)+R_(38,28,44,6,"#DCE9EE",3)+R_(58,14,4,14,"#777"),
  counter:(c,d)=>R_(12,30,96,40,c,3,"rgba(0,0,0,.1)")+R_(10,26,100,8,d,2)+R_(40,40,2,28,d)+R_(78,40,2,28,d),
  bench:(c,d)=>R_(12,34,96,8,c,2)+R_(14,14,92,10,d,2)+R_(20,42,6,28,d)+R_(94,42,6,28,d)+R_(14,24,4,12,d)+R_(102,24,4,12,d),
  umbrella:(c,d)=>`<polygon points="10,36 60,8 110,36" fill="${c}"/><polygon points="60,8 85,36 35,36" fill="${d}" opacity=".55"/>`+R_(58,36,4,36,"#8F9296")+E_(60,72,16,4,d),
  lounger:(c,d)=>`<polygon points="14,56 70,56 100,30 108,38 76,64 14,64" fill="${c}"/>`+R_(18,64,6,8,d)+R_(86,60,6,12,d)+R_(10,50,30,8,"#F4EFE6",4),
  swing:(c,d)=>R_(10,8,6,64,d)+R_(104,8,6,64,d)+R_(10,8,100,8,d)+R_(26,16,68,8,c,3)+R_(24,44,72,12,c,4)+R_(24,24,2,22,"#8F9296")+R_(94,24,2,22,"#8F9296"),
  firepit:(c,d)=>E_(60,48,40,18,d)+E_(60,44,32,12,"#333")+`<polygon points="46,44 54,18 60,34 66,14 74,44" fill="#D98B38"/><polygon points="54,44 60,28 66,44" fill="#C45335"/>`,
  bbq:(c,d)=>E_(60,32,34,14,c)+R_(26,28,68,12,d,6)+R_(40,40,3,32,d)+R_(77,40,3,32,d)+R_(34,52,52,3,d),
  planter:(c,d)=>R_(14,44,92,26,c,3)+E_(34,36,14,14,"#4E6E47")+E_(60,32,16,18,"#5C7F52")+E_(86,36,14,14,"#476640"),
  tree:(c,d)=>R_(54,44,12,28,"#7D5C43")+E_(60,30,34,26,c)+E_(40,38,20,16,d)+E_(80,38,20,16,d),
  hedge:(c,d)=>R_(8,30,104,38,c,12)+E_(30,36,10,6,d)+E_(64,34,12,6,d)+E_(94,38,10,6,d),
  flowers:(c,d)=>R_(10,50,100,20,"#6B4A2F",4)+[20,38,56,74,92].map((x,i)=>R_(x,36-i%2*6,3,16,"#5C7F52")+E_(x+1,34-i%2*6,7,7,i%2?c:"#E0BC68")).join(""),
  fountain:(c,d)=>E_(60,60,46,12,c)+E_(60,58,38,8,"#8DBFD4")+R_(56,32,8,26,d)+E_(60,30,18,6,c)+E_(60,28,14,4,"#8DBFD4")+R_(58,12,4,16,"#8DBFD4")
};
const ic = (k, c) => `<svg viewBox="0 0 120 80" aria-hidden="true">${(IC[k] || IC.table)(c, dk(c, 0.72))}</svg>`;

/* =========================================================
   APPLICATION STATE
   ========================================================= */
const PAGES = ["home","catalog","product","inspiration","planner","view3d","house","colors","materials","budget","designs","login"];
const blank = () => ({ room:[14,12], wall:"#F5F2EC", floor:"#C9AD88", ceil:"#FAF9F6", H:9, items:[], fx:[{k:"window",w:0,t:50,x:50,z:50,c:"#5A4636"},{k:"door",w:2,t:84,x:50,z:50,c:"#8A6A4F"},{k:"fan",w:0,t:50,x:50,z:50,c:"#E8E4DC"}] });
const mk = p => ({
  room: p[1].slice(), wall: p[2], floor: p[3], walls: [p[2],p[2],p[2],p[2]], wf: p[2], ceil: "#FAF9F6", H: 9,
  fx: [{k:"window",w:0,t:50,x:50,z:50,c:"#5A4636"},{k:"door",w:2,t:84,x:50,z:50,c:"#8A6A4F"},{k:"drum",w:0,t:50,x:50,z:50,c:"#EFE2C6"}],
  items: p[4].map(a => {
    const i = F.findIndex(f => f.n === a[0]);
    if (i < 0) return null;
    return { f:i, x:a[1]*SC, y:a[2]*SC, r:a[3]||0, c:F[i].col };
  }).filter(Boolean)
});
const SM = P.map((p, idx) => ({ n: p[0], style: p[5], roomType: p[6], desc: p[7], D: mk(p), s: 1, idx }));

let D = mk(P[1]); // Start with Warm Scandi Living loaded so Planner & 3D are immediately impressive
let sel = -1, sf = 0, fsm = false, ext = true, zoom = 1;
let HIST = [], REDO = [];
let HS = { rooms: [], cur: 0, made: false }, MODE = "room", PLMAX = 12;
let ACC = { id: null, name: "", email: "" };
let WISH = new Set(lsGet("rm:wish", [7, 8, 31]));
let PF = lsGet("rm:prefs", { cat: {}, it: {} });
let ACTIVE_PROD = 7, PROD_COLOR = F[7].col;
let CAT_SELECTED = "", FAV_ONLY = false, INSP_STYLE = "All", PAL_MOOD = "All", MAT_CAT = "All", BUDGET_SRC = "room", AUTH_MODE = "login";
let CK = false, NEXT = "";
let toastTimer = null, pendingConfirm = {};

/* =========================================================
   HELPERS & UTILITIES
   ========================================================= */
const dm = it => (it.r & 1) ? [F[it.f].h, F[it.f].w] : [F[it.f].w, F[it.f].h];
const fk = k => FX.find(a => a[0] === k) || FX[0];
const itemCost = d => (d.items || []).reduce((s, it) => s + (F[it.f] ? F[it.f].p : 0), 0);
const nl = d => { const u = [...new Set(d.items.map(i => F[i.f]?.n).filter(Boolean))]; return u.slice(0,3).join(", ") + (u.length > 3 ? ` +${u.length - 3} more` : ""); };
const nc = o => { const f = F[o.f]; return f.s === "rug" || f.s === "art" || ["Table Lamp","Flower Vase","Chandelier","Patio Umbrella"].includes(f.n); };
const hv = (h, i) => parseInt((h || "#ffffff").substr(i, 2), 16) || 0;
function lum(h) {
  const c = [1,3,5].map(i => hv(h,i)/255).map(v => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function contrastRatio(a, b) {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function cn(h) {
  h = h || "#ffffff"; let best = PAL[0], bd = 1e9;
  PAL.forEach(p => { const d = (hv(p[1],1)-hv(h,1))**2 + (hv(p[1],3)-hv(h,3))**2 + (hv(p[1],5)-hv(h,5))**2; if (d < bd) { bd = d; best = p; } });
  return bd < 750 ? best[0] : "Near " + best[0];
}
function toast(msg, ms = 2800) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
function sure(key, msg) {
  if (pendingConfirm[key]) { clearTimeout(pendingConfirm[key]); delete pendingConfirm[key]; $("toast").hidden = true; return true; }
  pendingConfirm[key] = setTimeout(() => { delete pendingConfirm[key]; }, 5000);
  toast(msg + " Click again to confirm.", 4800);
  return false;
}
function ens() {
  if (!D.walls || D.wf !== D.wall) { D.walls = [D.wall,D.wall,D.wall,D.wall]; D.wf = D.wall; }
  D.ceil = D.ceil || "#FAF9F6";
  D.H = D.H || 9;
  if (!D.fx) D.fx = [{k:"window",w:0,t:50,x:50,z:50,c:"#5A4636"},{k:"door",w:2,t:84,x:50,z:50,c:"#8A6A4F"},{k:"fan",w:0,t:50,x:50,z:50,c:"#E8E4DC"}];
}

/* =========================================================
   THEME, NAVIGATION & ROUTER
   ========================================================= */
function applyTheme(t) {
  if (t === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else document.documentElement.removeAttribute("data-theme");
  const icon = $("themeIcon");
  if (icon) {
    icon.innerHTML = t === "dark"
      ? `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`
      : `<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>`;
  }
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(cur); lsSet("rm:theme", cur);
}
function toggleMenu() {
  const m = $("mainNav"), open = m.classList.toggle("open");
  document.querySelector(".nav-toggle").setAttribute("aria-expanded", String(open));
}
function nav(h) {
  if ($("mainNav").classList.contains("open")) toggleMenu();
  if (location.hash === "#" + h) go(); else location.hash = h;
}
function go() {
  const raw = location.hash.slice(1).split("?")[0];
  const v = PAGES.includes(raw) ? raw : "home";
  document.querySelectorAll("main > section").forEach(s => { s.hidden = s.id !== v; });
  document.querySelectorAll(".main-nav a").forEach(a => {
    if (a.getAttribute("href") === "#" + v) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  updateHeaderBadges();
  if (v === "home") renderHome();
  if (v === "catalog") renderCatalog();
  if (v === "product") renderProductDetail();
  if (v === "inspiration") renderInspiration();
  if (v === "planner") { if (!ext && HS.made && HS.rooms[HS.cur]) D = HS.rooms[HS.cur]; rp(); h2nav(); }
  if (v === "view3d") v3();
  if (v === "house") h3();
  if (v === "colors") { renderPalettes(); updatePaintLab(); }
  if (v === "materials") renderMaterials();
  if (v === "budget") renderBudget();
  if (v === "designs") rd();
  if (v === "login") accUi();
  window.scrollTo(0, 0);
}
function updateHeaderBadges() {
  const n = (D.items || []).length;
  const b = $("budgetBadge");
  if (b) { b.hidden = !n; b.textContent = String(n); }
  const fc = $("favCountTop");
  if (fc) fc.textContent = String(WISH.size);
}

/* =========================================================
   MINI ARCHITECTURAL SVG PREVIEWS
   ========================================================= */
function pv(d) {
  const [w, h] = d.room, k = 10, W = w * k + 16, H = h * k + 16;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;border-radius:8px;display:block;border:1px solid rgba(0,0,0,0.08)" aria-hidden="true">
    <rect width="${W}" height="${H}" fill="${d.wall}"/>
    <rect x="8" y="8" width="${w*k}" height="${h*k}" fill="${d.floor}"/>
    ${d.items.slice().sort((a,b)=>(F[b.f]?.s==="rug")-(F[a.f]?.s==="rug")).map(it => {
      const f = F[it.f]; if (!f) return "";
      const [a, b] = dm(it);
      return `<rect x="${8+it.x/SC*k}" y="${8+it.y/SC*k}" width="${a*k}" height="${b*k}" rx="2" fill="${it.c}" stroke="rgba(0,0,0,.22)" stroke-width=".6"/>`;
    }).join("")}
  </svg>`;
}

// Architectural room elevation preview (for Color Schemes & Paint Lab)
function roomElevation(wall, floor, sofaCol, accentCol, trimCol) {
  return `<svg viewBox="0 0 360 185" style="width:100%;border-radius:10px;display:block" aria-hidden="true">
    <rect width="360" height="132" fill="${wall}"/>
    <rect y="128" width="360" height="6" fill="${trimCol || '#FFFFFF'}" opacity=".75"/>
    <rect y="134" width="360" height="51" fill="${floor}"/>
    <g opacity=".08">${[144,156,168,180].map(y=>`<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="#000" stroke-width="1"/>`).join("")}</g>
    <!-- Window -->
    <rect x="28" y="20" width="66" height="82" rx="2" fill="#E3EDF0" stroke="${trimCol || '#FAF9F6'}" stroke-width="4"/>
    <line x1="61" y1="20" x2="61" y2="102" stroke="${trimCol || '#FAF9F6'}" stroke-width="2.5"/>
    <line x1="28" y1="62" x2="94" y2="62" stroke="${trimCol || '#FAF9F6'}" stroke-width="2.5"/>
    <!-- Artwork -->
    <rect x="148" y="24" width="64" height="46" rx="1" fill="#FAF8F4" stroke="${accentCol}" stroke-width="2"/>
    <circle cx="180" cy="47" r="12" fill="${accentCol}" opacity=".85"/>
    <!-- Sofa -->
    <rect x="116" y="88" width="136" height="42" rx="6" fill="${dk(sofaCol,0.88)}"/>
    <rect x="108" y="100" width="16" height="36" rx="5" fill="${sofaCol}"/>
    <rect x="244" y="100" width="16" height="36" rx="5" fill="${sofaCol}"/>
    <rect x="122" y="108" width="61" height="26" rx="4" fill="${sofaCol}"/>
    <rect x="185" y="108" width="61" height="26" rx="4" fill="${sofaCol}"/>
    <rect x="130" y="96" width="24" height="18" rx="4" fill="${accentCol}"/>
    <!-- Coffee Table & Rug -->
    <rect x="110" y="150" width="150" height="20" rx="3" fill="${trimCol || '#EFECE5'}" opacity=".75"/>
    <rect x="146" y="138" width="76" height="7" rx="2" fill="${dk(floor,0.68)}"/>
    <rect x="155" y="145" width="4" height="14" fill="${dk(floor,0.5)}"/>
    <rect x="209" y="145" width="4" height="14" fill="${dk(floor,0.5)}"/>
    <!-- Plant -->
    <rect x="292" y="108" width="28" height="28" rx="3" fill="#9E6A4E"/>
    <ellipse cx="298" cy="92" rx="9" ry="18" fill="#55704D"/>
    <ellipse cx="312" cy="90" rx="9" ry="20" fill="#465E40"/>
  </svg>`;
}

/* =========================================================
   PRODUCT CARD COMPONENT
   ========================================================= */
function productCardHtml(f, i, opts = {}) {
  const saved = WISH.has(i);
  const swHtml = (f.swatches || []).map((c, si) =>
    `<button class="mini-sw${si === 0 ? " on" : ""}" style="background:${c}" title="Preview finish" aria-label="Preview finish ${c}" onclick="event.stopPropagation();previewCardFinish(this,${i},'${c}')"></button>`
  ).join("");
  return `<article class="prod-card" data-idx="${i}">
    <div class="prod-stage" onclick="openProduct(${i})">
      <span class="prod-style-pill">${esc(f.style)}</span>
      <button class="prod-wish${saved ? " saved" : ""}" type="button" title="${saved ? "Remove from wishlist" : "Save to wishlist"}" aria-label="Wishlist ${esc(f.n)}" onclick="event.stopPropagation();toggleWish(${i},this)">${saved ? "♥" : "♡"}</button>
      <div class="prod-svg-wrap">${ic(f.s, f.col)}</div>
    </div>
    <div class="prod-body">
      <div class="prod-meta">
        <span class="mono">${esc(f.sku)}</span>
        <span class="rating"><span class="star">★</span> ${f.rating} (${f.reviews})</span>
      </div>
      <a class="prod-title" href="#product" onclick="event.preventDefault();openProduct(${i})">${esc(f.n)}</a>
      <span class="prod-sub">${esc(f.c)} · ${f.w} × ${f.h} ft · ${esc(f.lead.split("·")[0].trim())}</span>
      <div class="prod-swatches">${swHtml}</div>
      <div class="prod-foot">
        <span class="prod-price">${fmtMoney(f.p)}</span>
        <button class="btn btn-primary btn-sm" onclick="add(${i});toast('Added ${esc(f.n)} to room plan');updateHeaderBadges()">+ Add to room</button>
      </div>
    </div>
  </article>`;
}

function previewCardFinish(btn, i, hex) {
  const card = btn.closest(".prod-card");
  if (!card) return;
  card.querySelectorAll(".mini-sw").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  const wrap = card.querySelector(".prod-svg-wrap");
  if (wrap) wrap.innerHTML = ic(F[i].s, hex);
}

function toggleWish(i, btn) {
  if (WISH.has(i)) { WISH.delete(i); toast(`Removed ${F[i].n} from saved list`); }
  else { WISH.add(i); toast(`Saved ${F[i].n} to wishlist`); }
  lsSet("rm:wish", [...WISH]);
  if (btn) { btn.classList.toggle("saved", WISH.has(i)); btn.textContent = WISH.has(i) ? "♥" : "♡"; }
  updateHeaderBadges();
  if (!$("catalog").hidden && FAV_ONLY) renderCatalog();
  if (!$("product").hidden && ACTIVE_PROD === i) renderProductDetail();
  if (!$("budget").hidden && BUDGET_SRC === "wish") renderBudget();
}

/* =========================================================
   1. HOME PAGE
   ========================================================= */
const ROOM_SVG = {
  Bedroom: `<path d="M3 16v-5a2 2 0 012-2h14a2 2 0 012 2v5"/><path d="M3 16v3M21 16v3M3 16h18"/><path d="M7 9V7a1 1 0 011-1h3v3"/>`,
  "Living Room": `<path d="M4 13v-2a2 2 0 012-2h12a2 2 0 012 2v2"/><path d="M2 15a2 2 0 012-2h16a2 2 0 012 2v3H2v-3z"/><path d="M4 18v2M20 18v2"/>`,
  "Dining Room": `<path d="M3 11h18M5 11v8M19 11v8M8 7h8v4H8z"/>`,
  Kitchen: `<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="11" x2="21" y2="11"/><circle cx="7.5" cy="7.5" r="1"/><circle cx="11.5" cy="7.5" r="1"/>`,
  Office: `<rect x="3" y="4" width="18" height="11" rx="2"/><line x1="8" y1="20" x2="16" y2="20"/><line x1="12" y1="15" x2="12" y2="20"/>`,
  "Kids Room": `<path d="M12 3l2.4 4.8 5.3.8-3.8 3.7.9 5.3-4.8-2.5-4.8 2.5.9-5.3-3.8-3.7 5.3-.8z"/>`,
  Bathroom: `<path d="M4 12h16v3a5 5 0 01-5 5H9a5 5 0 01-5-5v-3z"/><path d="M6 12V6a2 2 0 014 0"/>`,
  Garden: `<path d="M12 22V10"/><path d="M12 10c-4 0-6-3-6-6 3 0 6 2 6 6z"/><path d="M12 10c4 0 6-3 6-6-3 0-6 2-6 6z"/>`
};

function renderHome() {
  $("statItems").textContent = F.length;
  $("statPalettes").textContent = S.length;
  $("statRooms").textContent = P.length;

  $("roomChips").innerHTML = Object.entries(RT).map(([name, info]) => `
    <button class="room-tile" onclick="startRoomType('${name}')">
      <span class="room-tile-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ROOM_SVG[name] || ROOM_SVG["Living Room"]}</svg></span>
      <strong>${esc(name)}</strong>
      <span>${info.size[0]} × ${info.size[1]} ft · Est. ${info.avg}</span>
      <span class="xs mut">${esc(info.desc)}</span>
    </button>`).join("");

  $("rechome").innerHTML = recs(4).map(f => productCardHtml(f, F.indexOf(f))).join("");

  $("trend").innerHTML = SM.slice(0, 6).map((d, i) => `
    <article class="look-card">
      <div class="look-preview">${pv(d.D)}</div>
      <div class="look-body">
        <div class="row-between">
          <span class="tag">${esc(d.style)}</span>
          <span class="xs mut num">${d.D.room[0]} × ${d.D.room[1]} ft</span>
        </div>
        <h3 style="font-size:20px;margin:0">${esc(d.n)}</h3>
        <p class="xs mut" style="margin:0">${esc(nl(d.D))}</p>
        <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--line)">
          <strong class="num">${fmtMoney(itemCost(d.D))}</strong>
          <button class="btn btn-primary btn-sm" onclick="openPreset(${i})">Open layout</button>
        </div>
      </div>
    </article>`).join("");
}

function startRoomType(name) {
  const c = HR[name] || { size: RT[name].size };
  D = blank();
  D.room = (RT[name]?.size || [14,12]).slice();
  D.name = name; D.type = name;
  if (c.w) D.wall = c.w;
  if (c.f) D.floor = c.f;
  D.out = c.out ? 1 : 0;
  D.walls = [D.wall,D.wall,D.wall,D.wall]; D.wf = D.wall;
  if (D.out) D.fx = [];
  ext = true; sel = -1; sf = 0; fsm = false; HIST = []; REDO = [];
  nav("planner");
  toast(`New ${D.room[0]} × ${D.room[1]} ft ${name} ready`);
}

function openPreset(idx) {
  if (!P[idx]) return;
  D = mk(P[idx]); D.name = P[idx][0]; D.type = P[idx][6];
  ext = true; sel = -1; sf = 0; fsm = false; HIST = []; REDO = [];
  nav("planner");
}

/* =========================================================
   2. CATALOG
   ========================================================= */
function initCatalogControls() {
  const cats = [...new Set(F.map(f => f.c))];
  $("catList").innerHTML = `<button class="filter-opt active" data-cat="" onclick="selectCat('')"><span>All furniture</span><span class="cnt">${F.length}</span></button>` +
    cats.map(c => `<button class="filter-opt" data-cat="${esc(c)}" onclick="selectCat('${esc(c)}')"><span>${esc(c)}</span><span class="cnt">${F.filter(x => x.c === c).length}</span></button>`).join("");

  $("styleFilter").innerHTML = `<option value="">All styles</option>` + STYLES.map(s => `<option>${esc(s)}</option>`).join("");
  const allRooms = [...new Set(F.flatMap(f => f.rooms))];
  $("roomFilter").innerHTML = `<option value="">All rooms</option>` + allRooms.map(r => `<option>${esc(r)}</option>`).join("");

  $("cfx").innerHTML = FG.map((g, gi) => `
    <div class="card">
      <h3 style="font-size:17px;margin:0 0 10px">${esc(g)}</h3>
      <div class="row" style="gap:7px">
        ${FX.filter(a => a[4] === gi).map(a => `<button class="btn btn-sm" onclick="fadd('${a[0]}');nav('planner');toast('Added ${esc(a[1])} to planner')">+ ${esc(a[1])}</button>`).join("")}
      </div>
    </div>`).join("");
}

function selectCat(c) {
  CAT_SELECTED = c;
  document.querySelectorAll("#catList .filter-opt").forEach(b => b.classList.toggle("active", b.dataset.cat === c));
  renderCatalog();
}
function toggleFavFilter() {
  FAV_ONLY = !FAV_ONLY;
  $("favFilterBtn").classList.toggle("btn-primary", FAV_ONLY);
  $("favFilterBtn").innerHTML = `${FAV_ONLY ? "♥" : "♡"} Saved (<span id="favCountTop">${WISH.size}</span>)`;
  renderCatalog();
}
function resetCatalogFilters() {
  $("q").value = ""; $("styleFilter").value = ""; $("priceFilter").value = ""; $("roomFilter").value = ""; $("st").value = "";
  FAV_ONLY = false; $("favFilterBtn").classList.remove("btn-primary");
  selectCat("");
}
function renderCatalog() {
  const q = ($("q").value || "").trim().toLowerCase();
  const st = $("st").value;
  const sty = $("styleFilter").value;
  const pr = $("priceFilter").value;
  const rm = $("roomFilter").value;

  let list = F.map((f, i) => ({ f, i })).filter(({ f, i }) => {
    if (CAT_SELECTED && f.c !== CAT_SELECTED) return false;
    if (FAV_ONLY && !WISH.has(i)) return false;
    if (sty && f.style !== sty) return false;
    if (rm && !f.rooms.includes(rm)) return false;
    if (pr) { const [lo, hi] = pr.split("-").map(Number); if (f.p < lo || f.p > hi) return false; }
    if (q) {
      const hay = `${f.n} ${f.c} ${f.material} ${f.sku} ${f.style}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (st === "a") list.sort((x, y) => x.f.p - y.f.p);
  else if (st === "d") list.sort((x, y) => y.f.p - x.f.p);
  else if (st === "r") list.sort((x, y) => y.f.rating - x.f.rating);
  else if (st === "n") list.sort((x, y) => x.f.n.localeCompare(y.f.n));

  $("catResultCount").textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
  $("cg").innerHTML = list.length
    ? list.map(({ f, i }) => productCardHtml(f, i)).join("")
    : `<div class="empty-state" style="grid-column:1/-1"><h3>No matching pieces</h3><p>Try widening your search terms or clearing active filters.</p><button class="btn btn-primary btn-sm" onclick="resetCatalogFilters()">Reset filters</button></div>`;
}

/* =========================================================
   3. PRODUCT DETAIL PAGE
   ========================================================= */
function openProduct(i) {
  if (!F[i]) return;
  ACTIVE_PROD = i;
  PROD_COLOR = F[i].col;
  track(i);
  nav("product");
}
function renderProductDetail() {
  const f = F[ACTIVE_PROD]; if (!f) return;
  const saved = WISH.has(ACTIVE_PROD);
  $("pdBreadcrumb").innerHTML = `<a href="#home">Home</a><span>/</span><a href="#catalog">Catalog</a><span>/</span><a href="#catalog" onclick="selectCat('${esc(f.c)}')">${esc(f.c)}</a><span>/</span><strong>${esc(f.n)}</strong>`;

  const cmW = Math.round(f.w * 30.48), cmH = Math.round(f.h * 30.48);
  $("pdContent").innerHTML = `
    <div class="detail-grid">
      <div class="detail-stage">
        <div id="pdSvgBox" style="width:100%;display:grid;place-items:center">${ic(f.s, PROD_COLOR)}</div>
      </div>
      <div class="detail-info">
        <div class="row" style="gap:8px;margin-bottom:6px">
          <span class="tag tag-acc">${esc(f.style)}</span>
          <span class="tag mono">${esc(f.sku)}</span>
          <span class="rating"><span class="star">★</span> ${f.rating} (${f.reviews} reviews)</span>
        </div>
        <h1>${esc(f.n)}</h1>
        <div class="detail-price">${fmtMoney(f.p)}</div>
        <p class="mut">${esc(f.desc)}</p>

        <div style="margin:18px 0">
          <span class="small" style="font-weight:600;display:block;margin-bottom:8px">Finish: <span id="pdColorName" class="mut" style="font-weight:400">${esc(cn(PROD_COLOR))}</span></span>
          <div class="row" style="gap:8px">
            ${f.swatches.map(c => `<button class="finish-btn${c.toLowerCase() === PROD_COLOR.toLowerCase() ? " on" : ""}" style="background:${c}" title="${cn(c)}" onclick="setProdFinish('${c}')"></button>`).join("")}
          </div>
        </div>

        <div class="row" style="margin:20px 0;gap:10px">
          <label class="row small">Qty <input type="number" id="pdQty" value="1" min="1" max="12" style="width:66px"></label>
          <button class="btn btn-primary btn-lg" onclick="addProductToRoom()">Add to Room Planner</button>
          <button class="btn btn-lg" onclick="toggleWish(${ACTIVE_PROD})">${saved ? "♥ Saved" : "♡ Wishlist"}</button>
        </div>
        <p class="xs mut">${esc(f.lead)} · Eligible for multi-item project quote</p>

        <table class="spec-table">
          <tr><td>Dimensions (ft)</td><td class="num">${f.w} × ${f.h} ft</td></tr>
          <tr><td>Dimensions (cm)</td><td class="num">${cmW} × ${cmH} cm</td></tr>
          <tr><td>Primary material</td><td>${esc(f.material)}</td></tr>
          <tr><td>Best suited for</td><td>${esc(f.rooms.join(", "))}</td></tr>
          <tr><td>Availability</td><td>${esc(f.lead)}</td></tr>
        </table>

        <div class="clearance-note">
          <span aria-hidden="true">ℹ</span>
          <div><strong>Placement &amp; Care:</strong> ${esc(f.care)}</div>
        </div>
      </div>
    </div>`;

  const rel = F.map((x, idx) => ({ x, idx }))
    .filter(o => o.idx !== ACTIVE_PROD && (o.x.c !== f.c && o.x.rooms.some(r => f.rooms.includes(r))))
    .slice(0, 4);
  $("pdRelated").innerHTML = rel.map(o => productCardHtml(o.x, o.idx)).join("");
}
function setProdFinish(hex) {
  PROD_COLOR = hex;
  $("pdSvgBox").innerHTML = ic(F[ACTIVE_PROD].s, hex);
  $("pdColorName").textContent = cn(hex);
  document.querySelectorAll(".finish-btn").forEach(b => b.classList.toggle("on", b.style.background === hex || b.getAttribute("onclick").includes(hex)));
}
function addProductToRoom() {
  const q = Math.max(1, Math.min(12, +$("pdQty").value || 1));
  for (let i = 0; i < q; i++) add(ACTIVE_PROD, PROD_COLOR);
  updateHeaderBadges();
  toast(`Added ${q} × ${F[ACTIVE_PROD].n} to your room plan`);
  nav("planner");
}

/* =========================================================
   4. INSPIRATION / LOOKBOOK
   ========================================================= */
function renderInspiration() {
  const styles = ["All", ...new Set(SM.map(x => x.style))];
  $("inspFilter").innerHTML = styles.map(s => `<button class="chip${INSP_STYLE === s ? " active" : ""}" onclick="INSP_STYLE='${s}';renderInspiration()">${esc(s)}</button>`).join("");

  const list = SM.filter(x => INSP_STYLE === "All" || x.style === INSP_STYLE);
  $("inspGrid").innerHTML = list.map(d => {
    const pal = [d.D.wall, d.D.floor, ...d.D.items.slice(0,3).map(it => it.c)];
    return `<article class="look-card">
      <div class="look-preview">${pv(d.D)}</div>
      <div class="look-body">
        <div class="row-between">
          <div class="row" style="gap:6px"><span class="tag tag-acc">${esc(d.style)}</span><span class="tag">${esc(d.roomType)}</span></div>
          <span class="mono xs mut">${d.D.room[0]}×${d.D.room[1]} ft</span>
        </div>
        <h3 style="margin:0">${esc(d.n)}</h3>
        <p class="small mut" style="margin:0">${esc(d.desc)}</p>
        <div class="look-palette">${pal.map(c => `<i style="background:${c}"></i>`).join("")}</div>
        <div class="row-between" style="font-size:12.5px;color:var(--mut)">
          <span>${d.D.items.length} pieces</span>
          <strong class="num" style="color:var(--fg);font-size:15px">${fmtMoney(itemCost(d.D))}</strong>
        </div>
        <div class="row" style="margin-top:auto;padding-top:6px;gap:6px">
          <button class="btn btn-primary btn-sm" onclick="openPreset(${d.idx})">Open in 2D</button>
          <button class="btn btn-sm" onclick="openPreset(${d.idx});setTimeout(()=>nav('view3d'),10)">View 3D</button>
          <button class="btn btn-ghost btn-sm" onclick="applyPresetPalette(${d.idx})">Use palette</button>
        </div>
      </div>
    </article>`;
  }).join("");
}
function applyPresetPalette(idx) {
  const p = P[idx]; if (!p) return;
  snapUndo();
  D.wall = p[2]; D.floor = p[3]; D.walls = [p[2],p[2],p[2],p[2]]; D.wf = p[2];
  toast(`Applied palette from ${p[0]}`);
  nav("planner");
}

/* =========================================================
   5. ROOM PLANNER (2D) WITH UNDO/REDO, ZOOM, SNAP & PNG EXPORT
   ========================================================= */
function snapUndo() {
  HIST.push(JSON.stringify(D));
  if (HIST.length > 35) HIST.shift();
  REDO = [];
  syncUndoBtns();
}
function undo() {
  if (!HIST.length) return;
  REDO.push(JSON.stringify(D));
  D = JSON.parse(HIST.pop());
  if (!ext && HS.made && HS.rooms[HS.cur]) HS.rooms[HS.cur] = D;
  sel = -1; fsm = false; rp(); b3(); syncUndoBtns(); toast("Undone");
}
function redo() {
  if (!REDO.length) return;
  HIST.push(JSON.stringify(D));
  D = JSON.parse(REDO.pop());
  if (!ext && HS.made && HS.rooms[HS.cur]) HS.rooms[HS.cur] = D;
  sel = -1; fsm = false; rp(); b3(); syncUndoBtns(); toast("Redone");
}
function syncUndoBtns() {
  if ($("undoBtn")) $("undoBtn").disabled = !HIST.length;
  if ($("redoBtn")) $("redoBtn").disabled = !REDO.length;
}
function setZoom(delta) {
  zoom = Math.max(0.6, Math.min(1.6, +(zoom + delta).toFixed(2)));
  $("zoomLbl").textContent = Math.round(zoom * 100) + "%";
  rp();
}
function add(i, customColor) {
  snapUndo();
  const f = F[i]; if (!f) return;
  const it = {
    f: i,
    x: Math.max(0, (D.room[0] - f.w) / 2 * SC),
    y: Math.max(0, (D.room[1] - f.h) / 2 * SC),
    r: 0,
    c: customColor || f.col
  };
  D.items.push(it);
  settle(it);
  sel = D.items.length - 1; fsm = false;
  track(i);
  updateHeaderBadges();
}
function dupSelected() {
  const src = D.items[sel]; if (!src) return;
  snapUndo();
  const copy = JSON.parse(JSON.stringify(src));
  copy.x += 18; copy.y += 18;
  D.items.push(copy); settle(copy);
  sel = D.items.length - 1; fsm = false;
  rp(); b3(); updateHeaderBadges();
  toast(`Duplicated ${F[src.f].n}`);
}
function clearRoom() {
  if (!D.items.length) return;
  if (!sure("clearRoom", "Remove all furniture from this room?")) return;
  snapUndo(); D.items = []; sel = -1; rp(); b3(); updateHeaderBadges(); toast("Room cleared");
}
function newPlan(ask) {
  if (ask !== false && D.items.length && !sure("newplan", "Start a new empty room?")) return;
  D = blank(); ext = true; sel = -1; sf = 0; fsm = false; HIST = []; REDO = []; syncUndoBtns();
  rp(); h2nav(); b3(); updateHeaderBadges();
}

function overlappingSet() {
  const bad = new Set();
  const solids = D.items.map((it, i) => ({ it, i })).filter(o => !nc(o.it));
  for (let i = 0; i < solids.length; i++) {
    for (let j = i + 1; j < solids.length; j++) {
      const A = solids[i], B = solids[j];
      const [a, b] = dm(A.it), [c, d] = dm(B.it);
      const ax = A.it.x / SC, ay = A.it.y / SC, bx_ = B.it.x / SC, by_ = B.it.y / SC;
      if (ax < bx_ + c - 0.04 && ax + a > bx_ + 0.04 && ay < by_ + d - 0.04 && ay + b > by_ + 0.04) {
        bad.add(A.i); bad.add(B.i);
      }
    }
  }
  return bad;
}

function rp() {
  ens();
  const effSC = SC * zoom;
  $("rname").textContent = ext ? (D.name ? `— ${D.name}` : "— Draft plan") : (HS.made && D.name ? `— ${D.name} (My House)` : "");
  $("bkh").hidden = !HS.made;
  $("toh").hidden = !(ext && HS.made);
  h2nav();

  const R = $("room");
  const Wpx = D.room[0] * SC + 24, Hpx = D.room[1] * SC + 24;
  R.style.width = Wpx + "px";
  R.style.height = Hpx + "px";
  R.style.backgroundColor = D.floor;
  R.style.border = `12px solid ${D.wall}`;
  R.style.backgroundSize = `${SC}px ${SC}px`;
  R.style.transform = `scale(${zoom})`;
  R.parentElement.style.width = (Wpx * zoom + 40) + "px";
  R.parentElement.style.height = (Hpx * zoom + 38) + "px";

  // Dimension rulers
  const stepX = D.room[0] > 18 ? 4 : 2;
  const ticksX = []; for (let i = 0; i <= D.room[0]; i += stepX) ticksX.push(`<span>${i}'</span>`);
  $("rulerTop").innerHTML = ticksX.join("");
  const stepY = D.room[1] > 18 ? 4 : 2;
  const ticksY = []; for (let i = 0; i <= D.room[1]; i += stepY) ticksY.push(`<span>${i}'</span>`);
  $("rulerLeft").innerHTML = ticksY.join("");

  const ovSet = overlappingSet();
  R.innerHTML = D.items.map((it, i) => {
    const f = F[it.f]; if (!f) return "";
    const [a, b] = dm(it);
    const sd = ["bottom","right","top","left"][it.r & 3];
    const ob = ["rug","plant","round","stool","lamp","art","tree","hedge","flowers","fountain","firepit","umbrella"].includes(f.s);
    const cls = ["it", i === sel && !fsm ? "on" : "", ovSet.has(i) ? "overlap" : ""].filter(Boolean).join(" ");
    return `<div class="${cls}" data-i="${i}" style="left:${it.x}px;top:${it.y}px;width:${a*SC}px;height:${b*SC}px;background:${f.k ? "transparent" : it.c};${f.k ? "box-shadow:inset 0 0 0 1px rgba(0,0,0,.3);" : ""}${ob ? "" : `border-${sd}:4px solid #D99B26;`}z-index:${f.s === "rug" ? 1 : 2}">${f.k ? top2(f, it) : esc(f.n)}</div>`;
  }).join("") + D.fx.map((f, i) => `<div class="fx${fsm && i === sf ? " on" : ""}" data-i="${i}" title="${esc(fk(f.k)[1])}" style="${fxStyle(f)}">${fk(f.k)[2] === "w" ? "" : FGS[fk(f.k)[4]]}</div>`).join("");

  $("rw").value = D.room[0]; $("rl").value = D.room[1];
  $("cnt").textContent = D.items.length;
  $("cost").textContent = fmtMoney(itemCost(D));
  const area = D.room[0] * D.room[1];
  const occ = D.items.filter(o => !nc(o)).reduce((s, it) => { const [a, b] = dm(it); return s + a * b; }, 0);
  $("cov").textContent = Math.min(100, Math.round(occ / area * 100)) + "%";
  $("ovWarn").hidden = ovSet.size === 0;

  // Selected inspector panel
  const p = $("selp"), it = D.items[sel], fx = fsm && D.fx[sf];
  if (fx) {
    p.innerHTML = `<div class="stack" style="gap:8px">
      <strong class="small">${esc(fk(fx.k)[1])}</strong>
      <span class="xs mut">Drag along walls or across the ceiling directly on the plan.</span>
      <div class="row-between"><span class="small">Finish</span><div id="cw_fx"></div></div>
      <button class="btn btn-sm btn-danger" onclick="frmv()">Remove fixture</button>
    </div>`;
  } else if (it) {
    const f = F[it.f];
    p.innerHTML = `<div class="stack" style="gap:9px">
      <div class="row-between">
        <strong class="small">${esc(f.n)}</strong>
        <span class="mono xs mut">${esc(f.sku)}</span>
      </div>
      <span class="xs mut">${f.w} × ${f.h} ft · ${fmtMoney(f.p)} · Pos ${(it.x/SC).toFixed(1)}', ${(it.y/SC).toFixed(1)}'</span>
      <div class="row-between"><span class="small">Finish</span><div id="cw_it"></div></div>
      ${f.k ? `<div class="row-between"><span class="small">Chairs / Seat</span><div id="cw_it2"></div></div>` : ""}
      <div>
        <span class="xs mut" style="display:block;margin-bottom:5px">Orientation (${["Down","Right","Up","Left"][it.r & 3]})</span>
        <div class="row" style="gap:5px">
          <button class="btn btn-sm" onclick="face(2)">↑</button>
          <button class="btn btn-sm" onclick="face(1)">→</button>
          <button class="btn btn-sm" onclick="face(0)">↓</button>
          <button class="btn btn-sm" onclick="face(3)">←</button>
          <button class="btn btn-sm" onclick="face(((D.items[sel].r||0)+1)%4)">90°</button>
        </div>
      </div>
      <div class="row" style="gap:6px">
        <button class="btn btn-sm" style="flex:1" onclick="dupSelected()">Duplicate</button>
        <button class="btn btn-sm" style="flex:1" onclick="openProduct(${it.f})">Specs</button>
      </div>
      <button class="btn btn-sm btn-danger" onclick="snapUndo();D.items.splice(sel,1);sel=-1;rp();b3();updateHeaderBadges()">Delete piece</button>
    </div>`;
  } else {
    p.innerHTML = `<span class="small mut">Select any piece or fixture on the plan to adjust its position, finish, or orientation.</span>`;
  }
  rcws();
  rrec();
  syncUndoBtns();
  updateHeaderBadges();
}

function renderPlannerRail() {
  const q = ($("plSearch")?.value || "").trim().toLowerCase();
  const cats = [...new Set(F.map(f => f.c))].sort((a,b) => (b === "Sets") - (a === "Sets"));
  let html = cats.map(c => {
    const items = F.map((f, i) => ({ f, i })).filter(o => o.f.c === c && (!q || o.f.n.toLowerCase().includes(q)));
    if (!items.length) return "";
    return `<div class="rail-group">${esc(c)}</div>` + items.map(({ f, i }) =>
      `<button class="rail-item" onclick="add(${i});rp()"><span class="rail-thumb">${ic(f.s, f.col)}</span><span class="rail-name">${esc(f.n)}</span><span class="rail-price">${fmtMoney(f.p)}</span></button>`
    ).join("");
  }).join("");

  const fxMatches = FX.filter(a => !q || a[1].toLowerCase().includes(q));
  if (fxMatches.length) {
    html += `<div class="rail-group">Fixtures &amp; Lights</div>` + fxMatches.map(a =>
      `<button class="rail-item" onclick="fadd('${a[0]}');toast('Added ${esc(a[1])}')"><span class="rail-name">+ ${esc(a[1])}</span></button>`
    ).join("");
  }
  $("fl").innerHTML = html || `<span class="xs mut" style="padding:8px">No matching items.</span>`;
}

function rs() {
  snapUndo();
  D.room = [Math.min(26, Math.max(6, +$("rw").value || 14)), Math.min(26, Math.max(6, +$("rl").value || 12))];
  rp();
}
function th(k) { snapUndo(); D.wall = T[k][0]; D.floor = T[k][1]; D.walls = [T[k][0],T[k][0],T[k][0],T[k][0]]; D.wf = T[k][0]; rp(); toast(`Applied ${k} scheme`); }

function ovl(it, x, y, a, b) {
  return D.items.some(o => {
    if (o === it || nc(o)) return false;
    const [c, d] = dm(o), ox = o.x / SC, oy = o.y / SC;
    return x < ox + c - 0.02 && x + a > ox + 0.02 && y < oy + d - 0.02 && y + b > oy + 0.02;
  });
}
function settle(it) {
  if (nc(it)) return;
  const [a, b] = dm(it), W = D.room[0], L = D.room[1], cl = (v, m) => Math.min(Math.max(0, v), Math.max(0, m));
  const x = cl(it.x / SC, W - a), y = cl(it.y / SC, L - b);
  if (!ovl(it, x, y, a, b)) { it.x = x * SC; it.y = y * SC; return; }
  for (let r = 0.25; r <= Math.max(W, L); r += 0.25) {
    let best = null, bd = 1e9;
    for (let k = 0; k < 32; k++) {
      const t = k * Math.PI / 16, px = cl(x + Math.cos(t) * r, W - a), py = cl(y + Math.sin(t) * r, L - b);
      if (!ovl(it, px, py, a, b)) { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; } }
    }
    if (best) { it.x = best[0] * SC; it.y = best[1] * SC; return; }
  }
  it.x = x * SC; it.y = y * SC;
}
const AF = ["bed","wardrobe","shelf","tv","dresser","mirror","fridge","sofa","desk","study","vanity","tub","toilet","basin","stove","sink","counter","washer","bench"];
function autoface(it) {
  const f = F[it.f]; if (!AF.includes(f.s) || !$("af").checked) return;
  const [a, b] = dm(it), W = D.room[0] * SC, L = D.room[1] * SC;
  const d = [it.y, W - it.x - a * SC, L - it.y - b * SC, it.x], m = d.indexOf(Math.min(...d));
  if (d[m] > 0.7 * SC) return;
  const cx = it.x + a * SC / 2, cy = it.y + b * SC / 2;
  it.r = [0, 3, 2, 1][m];
  const [a2, b2] = dm(it);
  it.x = cx - a2 * SC / 2; it.y = cy - b2 * SC / 2;
  if (m === 0) it.y = 0; if (m === 2) it.y = L - b2 * SC; if (m === 3) it.x = 0; if (m === 1) it.x = W - a2 * SC;
  it.x = Math.min(Math.max(0, it.x), W - a2 * SC);
  it.y = Math.min(Math.max(0, it.y), L - b2 * SC);
}
function face(r) {
  const it = D.items[sel]; if (!it) return;
  snapUndo();
  const [a, b] = dm(it), cx = it.x + a * SC / 2, cy = it.y + b * SC / 2;
  it.r = r;
  const [a2, b2] = dm(it), W = D.room[0] * SC, L = D.room[1] * SC;
  it.x = Math.min(Math.max(0, cx - a2 * SC / 2), W - a2 * SC);
  it.y = Math.min(Math.max(0, cy - b2 * SC / 2), L - b2 * SC);
  settle(it); rp(); b3();
}

function fxStyle(f) {
  const K = fk(f.k), W = D.room[0], L = D.room[1], col = f.c;
  if (K[2] === "w") {
    const len = f.w % 2 ? L : W, hw = HW[f.k] || 1.5;
    const p = Math.min(len - hw - 0.2, Math.max(hw + 0.2, len * f.t / 100));
    const a = (p - hw) * SC, n = 2 * hw * SC, T = 12;
    const pos = [[a,-T,n,T],[W*SC,a,T,n],[a,L*SC,n,T],[-T,a,T,n]][f.w];
    return `left:${pos[0]}px;top:${pos[1]}px;width:${pos[2]}px;height:${pos[3]}px;background:${col};border:1px solid rgba(0,0,0,.45);border-radius:2px${K[4]===0?";box-shadow:inset 0 0 0 2.5px #BFE3F5":""}`;
  }
  const r = (CRD[f.k] || 1) * SC;
  return `left:${W*SC*f.x/100 - r}px;top:${L*SC*f.z/100 - r}px;width:${2*r}px;height:${2*r}px;background:color-mix(in srgb,${col} 42%,transparent);border:1.5px ${K[2]==="c"?"dashed":"solid"} rgba(31,29,26,.45);border-radius:50%;opacity:.78`;
}
function top2(f, it) {
  const k = f.k, w = f.w, h = f.h, c = it.c, c2 = it.c2 || k.cc, S = 10; let s = "";
  if (f.s === "dset") {
    if (k.t === "r") {
      s = `<rect x="${(w-k.tl)/2*S}" y="${(h-k.tw)/2*S}" width="${k.tl*S}" height="${k.tw*S}" rx="3" fill="${c}"/>`;
      for (const sd of [-1,1]) for (let i = 0; i < k.n; i++) {
        const cx = w/2 + (i-(k.n-1)/2)*k.tl/k.n, cz = h/2 + sd*(k.tw/2 + 0.7);
        s += `<rect x="${(cx-0.75)*S}" y="${(cz-0.75)*S}" width="${1.5*S}" height="${1.5*S}" rx="3" fill="${c2}"/>`;
      }
    } else {
      s = `<circle cx="${w*S/2}" cy="${h*S/2}" r="${k.tr*S}" fill="${c}"/>`;
      for (let i = 0; i < k.n; i++) {
        const t = i*2*Math.PI/k.n, R = k.tr + 0.7;
        s += `<circle cx="${(w/2+Math.cos(t)*R)*S}" cy="${(h/2+Math.sin(t)*R)*S}" r="${0.75*S}" fill="${c2}"/>`;
      }
    }
  } else if (f.s === "study") {
    s = `<rect x="0" y="0" width="${w*S}" height="${k.tw*S}" rx="3" fill="${c}"/><rect x="${(w/2-0.75)*S}" y="${(k.tw-0.1)*S}" width="${1.5*S}" height="${1.5*S}" rx="3" fill="${c2}"/>`;
  } else {
    s = `<rect x="0" y="0" width="${w*S}" height="${1.5*S}" rx="3" fill="${c}"/><rect x="${w*0.2*S}" y="0" width="${w*0.6*S}" height="${0.3*S}" fill="#9CC9E3"/><circle cx="${w*S/2}" cy="${2.25*S}" r="${0.65*S}" fill="${c2}"/>`;
  }
  return `<div style="position:absolute;left:50%;top:50%;width:${w*SC}px;height:${h*SC}px;transform:translate(-50%,-50%) rotate(${-(it.r&3)*90}deg);pointer-events:none"><svg viewBox="0 0 ${w*S} ${h*S}" width="100%" height="100%" preserveAspectRatio="none">${s}</svg></div>`;
}

// Drag & Drop (Zoom-aware + Snap-to-grid)
let dg = null, dgf = false, moved = false;
$("room").addEventListener("pointerdown", e => {
  const fxEl = e.target.closest(".fx"), itEl = e.target.closest(".it");
  moved = false;
  if (fxEl) {
    snapUndo(); sf = +fxEl.dataset.i; fsm = true; sel = -1; dgf = true; rp(); e.preventDefault(); return;
  }
  if (!itEl) { sel = -1; fsm = false; rp(); return; }
  snapUndo();
  sel = +itEl.dataset.i; fsm = false;
  const it = D.items[sel], rect = $("room").getBoundingClientRect();
  dg = { dx: (e.clientX - rect.left) / zoom - 12 - it.x, dy: (e.clientY - rect.top) / zoom - 12 - it.y };
  rp(); e.preventDefault();
});
document.addEventListener("pointermove", e => {
  const R = $("room"); if (!R) return;
  const rect = R.getBoundingClientRect();
  if (dgf) {
    const f = D.fx[sf]; if (!f) return;
    const W = D.room[0], L = D.room[1];
    const x = ((e.clientX - rect.left) / zoom - 12) / SC;
    const z = ((e.clientY - rect.top) / zoom - 12) / SC;
    const cl = v => Math.min(95, Math.max(5, v));
    if (fk(f.k)[2] === "w") {
      const d = [z, W - x, L - z, x], m = d.indexOf(Math.min(...d));
      f.w = m; f.t = cl(m % 2 ? 100 * z / L : 100 * x / W);
    } else {
      f.x = cl(100 * x / W); f.z = cl(100 * z / L);
    }
    moved = true;
    const el = R.querySelector(".fx.on"); if (el) el.style.cssText = fxStyle(f);
    return;
  }
  if (!dg) return;
  const it = D.items[sel]; if (!it) return;
  const [a, b] = dm(it);
  let nx = (e.clientX - rect.left) / zoom - 12 - dg.dx;
  let ny = (e.clientY - rect.top) / zoom - 12 - dg.dy;
  if ($("snapGrid").checked) {
    const step = SC / 2;
    nx = Math.round(nx / step) * step;
    ny = Math.round(ny / step) * step;
  }
  it.x = Math.round(Math.min(Math.max(0, nx), D.room[0] * SC - a * SC));
  it.y = Math.round(Math.min(Math.max(0, ny), D.room[1] * SC - b * SC));
  moved = true;
  const el = R.querySelector(".it.on"); if (el) { el.style.left = it.x + "px"; el.style.top = it.y + "px"; }
});
document.addEventListener("pointerup", () => {
  if (dgf) { dgf = false; if (moved) { b3(); rp(); } else { HIST.pop(); syncUndoBtns(); } return; }
  if (dg) {
    dg = null;
    if (moved) { const it = D.items[sel]; autoface(it); settle(it); rp(); b3(); }
    else { HIST.pop(); syncUndoBtns(); }
  }
});

// Keyboard shortcuts when inside Planner
document.addEventListener("keydown", e => {
  if ($("planner").hidden) return;
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && sel >= 0) { e.preventDefault(); dupSelected(); return; }
  if ((e.key === "Delete" || e.key === "Backspace") && sel >= 0 && !fsm) {
    e.preventDefault(); snapUndo(); D.items.splice(sel, 1); sel = -1; rp(); b3(); return;
  }
  if (e.key.toLowerCase() === "r" && sel >= 0 && !fsm) { face(((D.items[sel].r || 0) + 1) % 4); return; }
  const arrows = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
  if (arrows[e.key] && sel >= 0 && !fsm) {
    e.preventDefault();
    const it = D.items[sel], [a, b] = dm(it), step = e.shiftKey ? SC : SC / 4;
    it.x = Math.min(Math.max(0, it.x + arrows[e.key][0] * step), D.room[0] * SC - a * SC);
    it.y = Math.min(Math.max(0, it.y + arrows[e.key][1] * step), D.room[1] * SC - b * SC);
    rp(); b3();
  }
});

// Export 2D Floorplan as PNG
function exportPlanPng() {
  const k = 42, pad = 64, W = D.room[0] * k + pad * 2, H = D.room[1] * k + pad * 2 + 40;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d");
  x.fillStyle = "#F7F5F0"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#1F1D1A"; x.font = "bold 20px Georgia, serif";
  x.fillText(`Roomify — ${D.name || "Floor Plan"} (${D.room[0]} × ${D.room[1]} ft)`, pad, 38);
  x.fillStyle = D.wall; x.fillRect(pad - 12, pad + 4, D.room[0] * k + 24, D.room[1] * k + 24);
  x.fillStyle = D.floor; x.fillRect(pad, pad + 16, D.room[0] * k, D.room[1] * k);
  x.strokeStyle = "rgba(0,0,0,0.06)"; x.lineWidth = 1;
  for (let i = 1; i < D.room[0]; i++) { x.beginPath(); x.moveTo(pad + i*k, pad + 16); x.lineTo(pad + i*k, pad + 16 + D.room[1]*k); x.stroke(); }
  for (let j = 1; j < D.room[1]; j++) { x.beginPath(); x.moveTo(pad, pad + 16 + j*k); x.lineTo(pad + D.room[0]*k, pad + 16 + j*k); x.stroke(); }
  D.items.slice().sort((a,b)=>(F[b.f].s==="rug")-(F[a.f].s==="rug")).forEach(it => {
    const f = F[it.f], [a, b] = dm(it);
    const ix = pad + it.x/SC*k, iy = pad + 16 + it.y/SC*k, iw = a*k, ih = b*k;
    x.fillStyle = it.c; x.fillRect(ix, iy, iw, ih);
    x.strokeStyle = "rgba(0,0,0,0.35)"; x.lineWidth = 1.5; x.strokeRect(ix, iy, iw, ih);
    x.fillStyle = lum(it.c) > 0.55 ? "#1F1D1A" : "#FFFFFF";
    x.font = "600 12px Inter, sans-serif"; x.textAlign = "center";
    x.fillText(f.n, ix + iw/2, iy + ih/2 + 4, Math.max(20, iw - 6));
  });
  const a = document.createElement("a");
  a.download = `roomify-${(D.name || "floorplan").toLowerCase().replace(/\s+/g,"-")}.png`;
  a.href = cv.toDataURL("image/png"); a.click();
  toast("Floorplan PNG exported");
}

// Color swatch popovers
const sws = (fn, cur) => PAL.map(p => `<button class="sw1${cur && cur.toLowerCase() === p[1].toLowerCase() ? " on" : ""}" style="background:${p[1]}" title="${p[0]}" aria-label="${p[0]}" onclick="${fn}('${p[1]}')"></button>`).join("");
const ccw = (cur, fn, inl) => `<div class="cw${inl?" in":""}"><button class="btn btn-sm cb" type="button" onclick="this.nextElementSibling.hidden=!this.nextElementSibling.hidden"><i class="dot2" style="background:${cur}"></i>${cn(cur)}</button><div class="pg" hidden>${sws(fn, cur)}</div></div>`;
const CW = {
  cw_wall: [() => D.wall, "setWall", 0],
  cw_floor: [() => D.floor, "setFloor", 0],
  cw_floor3: [() => D.floor, "setFloor", 1],
  cw_ceil: [() => D.ceil || "#FAF9F6", "setCeil", 1],
  cw_fx: [() => D.fx && D.fx[sf] ? D.fx[sf].c : "#ffffff", "setFxC", 1],
  cw_it: [() => D.items[sel] ? D.items[sel].c : "#ffffff", "setItC", 1],
  cw_it2: [() => { const i = D.items[sel]; return i ? (i.c2 || (F[i.f].k || {}).cc || "#8A6A4F") : "#ffffff"; }, "setItC2", 1]
};
function rcws() { for (const id in CW) { const e = $(id); if (e) e.innerHTML = ccw(CW[id][0](), CW[id][1], CW[id][2]); } }
function setWall(h) { snapUndo(); D.wall = h; D.walls = [h,h,h,h]; D.wf = h; rp(); b3(); }
function setFloor(h) { snapUndo(); D.floor = h; rp(); b3(); }
function setItC(h) { if (!D.items[sel]) return; snapUndo(); D.items[sel].c = h; rp(); b3(); }
function setItC2(h) { if (!D.items[sel]) return; snapUndo(); D.items[sel].c2 = h; rp(); b3(); }
function setCeil(h) { D.ceil = h; b3(); rcws(); }
function setFxC(h) { fe("c", h); rp(); }

/* =========================================================
   6. 3D ENGINE (Three.js r128)
   ========================================================= */
let RN, SCN, CAM, ROOT, AMB, HEM, DIR, glow = [], pl = [], fans = [], spin = true, lon = true, wt = 4, gw = false;
const cs = { th: 0.48, ph: 1.0, r: 30, t: null };
const MT = c => typeof c === "string" ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0.04 }) : c;
const GM = c => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }); glow.push(m); return m; };
const mesh = (g, geo, c, x, y, z) => { const m = new THREE.Mesh(geo, MT(c)); m.position.set(x, y, z); g.add(m); return m; };
const bx = (g, w, h, d, c, x, y, z) => mesh(g, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const cy = (g, a, b, h, c, x, y, z, n) => mesh(g, new THREE.CylinderGeometry(a, b, h, n || 20), c, x, y, z);
const sp = (g, r, c, x, y, z) => mesh(g, new THREE.SphereGeometry(r, 16, 12), c, x, y, z);
const PL = (g, c, i, x, y, z, d) => { if (pl.length >= PLMAX) return; const l = new THREE.PointLight(c, i, d || 25); l.position.set(x, y, z); g.add(l); pl.push({ l, i }); };
const GLm = () => new THREE.MeshStandardMaterial({ color: "#BFE0EE", emissive: "#9CC9E3", emissiveIntensity: 0.3, transparent: true, opacity: 0.58 });
const rod = (g, a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), MT(m)); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.normalize()); g.add(q); return q; };

function chairM(g, x, z, ry, c) {
  const q = new THREE.Group(), k = dk(c, 0.72);
  bx(q, 1.5, 0.25, 1.5, c, 0, 1.5, 0);
  [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([i,j]) => bx(q, 0.14, 1.4, 0.14, k, i*0.6, 0.7, j*0.6));
  bx(q, 1.5, 1.6, 0.15, c, 0, 2.4, -0.7);
  q.position.set(x, 0, z); q.rotation.y = ry; g.add(q);
}
function chandel(kd, c) {
  const g = new THREE.Group(), GD = new THREE.MeshStandardMaterial({ color:"#C2A168", metalness:0.8, roughness:0.32 });
  const n = (a,r,y) => [Math.cos(a)*r, y, Math.sin(a)*r];
  cy(g, 0.3, 0.3, 0.12, GD, 0, -0.06, 0, 20);
  if (kd === "crystal") {
    const PR = new THREE.MeshStandardMaterial({ color:"#EAF6FF", transparent:true, opacity:0.75, roughness:0.06 });
    rod(g,[0,0,0],[0,-3,0],0.035,GD); cy(g,1.5,1.5,0.06,GD,0,-1,0,36);
    [[1.5,20],[1.1,16],[0.7,12]].forEach((t,j) => { const y = -1-j*0.5; mesh(g,new THREE.TorusGeometry(t[0],0.035,6,36),GD,0,y,0).rotation.x=Math.PI/2; for (let i=0;i<t[1];i++){ const a=i*2*Math.PI/t[1]; mesh(g,new THREE.BoxGeometry(0.07,0.5,0.07),PR,Math.cos(a)*t[0],y-0.3,Math.sin(a)*t[0]); } });
    PL(g, c, 1, 0, -2, 0, 28);
  } else if (kd === "ring") {
    [0,2.1,4.2].forEach(a => rod(g,[0,0,0],n(a,1.7,-2.2),0.015,"#222"));
    [1.7,1.0].forEach(r => mesh(g,new THREE.TorusGeometry(r,0.06,8,36),GM(c),0,-2.2,0).rotation.x=Math.PI/2);
    PL(g, c, 1, 0, -2.4, 0, 28);
  } else if (kd === "sput") {
    rod(g,[0,0,0],[0,-1.8,0],0.03,GD); sp(g,0.32,GD,0,-2,0);
    for (let i=0;i<12;i++){ const y=1-2*(i+0.5)/12,r=Math.sqrt(1-y*y),t=i*2.4,e=[Math.cos(t)*r*1.6,-2+y*1.3,Math.sin(t)*r*1.6]; rod(g,[0,-2,0],e,0.02,GD); sp(g,0.15,GM(c),...e); }
    PL(g, c, 1, 0, -2, 0, 28);
  } else if (kd === "wagon") {
    for (let i=0;i<4;i++) rod(g,[0,0,0],n(i*Math.PI/2+0.8,1.6,-2.1),0.02,"#222");
    mesh(g,new THREE.TorusGeometry(1.75,0.09,8,36),"#5A4636",0,-2.2,0).rotation.x=Math.PI/2;
    for (let i=0;i<8;i++){ const p=n(i*Math.PI/4,1.75,-2.2); sp(g,0.12,GM(c),p[0],p[1]+0.3,p[2]); }
    PL(g, c, 1, 0, -1.8, 0, 28);
  } else if (kd === "clus") {
    [1.5,2.2,1.8,2.6,2.0].forEach((l,i) => { const p=n(i*1.25,0.55,0); rod(g,[p[0],0,p[2]],[p[0],-l,p[2]],0.012,"#222"); sp(g,0.32,GM(c),p[0],-l-0.3,p[2]); });
    PL(g, c, 1, 0, -2.2, 0, 28);
  } else {
    const dm_ = new THREE.MeshStandardMaterial({ color:c, emissive:c, emissiveIntensity:0.42, transparent:true, opacity:0.86, side:THREE.DoubleSide });
    rod(g,[0,0,0],[0,-1.8,0],0.02,"#6E655A");
    mesh(g,new THREE.CylinderGeometry(1.3,1.3,1.15,36,1,true),dm_,0,-2.2,0);
    sp(g,0.28,GM("#FFE8C2"),0,-2.2,0);
    PL(g, "#FFD9A0", 0.9, 0, -2.3, 0, 28);
  }
  return g;
}

function fu(it) {
  const f = F[it.f], [a, b] = dm(it), g = new THREE.Group();
  const w = f.w, d = f.h, c = it.c, k = dk(c, 0.72), s = f.s, n = f.n, H = D.H || 9;
  if (n === "Chandelier") { g.add(chandel("crystal", c)); g.position.set(it.x/SC+a/2, H, it.y/SC+b/2); return g; }
  if (s === "bed") { bx(g,w,0.8,d,k,0,0.4,0); bx(g,w,2.4,0.3,k,0,1.2,-d/2+0.15); bx(g,w-0.2,0.7,d-0.6,CR,0,1.15,0.15); bx(g,w*0.38,0.3,1.1,"#FAF8F4",-w*0.22,1.6,-d/2+1.1); bx(g,w*0.38,0.3,1.1,"#FAF8F4",w*0.22,1.6,-d/2+1.1); bx(g,w-0.1,0.25,d*0.55,c,0,1.55,d*0.2); }
  else if (s === "sofa") { bx(g,w,1.1,d,k,0,0.55,0); bx(g,w-1.2,0.7,d-0.8,c,0,1.4,0.3); bx(g,w,1.9,0.8,c,0,1.9,-d/2+0.4); bx(g,0.6,1.6,d,c,-w/2+0.3,1.5,0); bx(g,0.6,1.6,d,c,w/2-0.3,1.5,0); }
  else if (s === "table" || s === "desk" || s === "round") {
    const tb = { Bench:1.5, "Coffee Table":1.4, "Console Table":2.8, "Kitchen Island":3, "Bar Table":3.5, "Side Table":2, "Round Side Table":2 }[n] || 2.5;
    if (s === "round") { cy(g,w/2,w/2,0.2,c,0,tb,0,32); cy(g,0.25,0.25,tb-0.2,k,0,(tb-0.2)/2,0); cy(g,w*0.25,w*0.25,0.12,k,0,0.06,0); }
    else { bx(g,w,0.2,d,c,0,tb,0); if (s === "desk") { bx(g,0.2,tb-0.1,d,k,-w/2+0.1,(tb-0.1)/2,0); bx(g,w*0.25,tb-0.3,d-0.2,k,w/2-w*0.125,(tb-0.3)/2,0); } else [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([i,j]) => bx(g,0.2,tb-0.1,0.2,k,i*(w/2-0.2),(tb-0.1)/2,j*(d/2-0.2))); }
  }
  else if (s === "chair") { bx(g,w,0.25,d,c,0,1.5,0); [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([i,j]) => bx(g,0.15,1.4,0.15,k,i*(w/2-0.1),0.7,j*(d/2-0.1))); bx(g,w,1.6,0.15,c,0,2.4,-d/2+0.1); }
  else if (s === "stool") { const h = n === "Ottoman" ? 1.3 : 2.3; if (n === "Ottoman") cy(g,w/2,w/2,h,c,0,h/2,0,24); else { cy(g,w/2,w/2,0.25,c,0,h,0,24); [0,2.1,4.2].forEach(q => cy(g,0.05,0.05,h,k,Math.cos(q)*w*0.3,h/2,Math.sin(q)*w*0.3,8)); } }
  else if (s === "shelf") { const h = { Bookshelf:6, "Shoe Rack":2.6, "Display Cabinet":5.5 }[n] || 5, BK = ["#C9A656","#5B7E96","#A85B40","#6E8B70","#CFAEA3"]; bx(g,w,h,0.1,k,0,h/2,-d/2+0.05); bx(g,0.12,h,d,c,-w/2+0.06,h/2,0); bx(g,0.12,h,d,c,w/2-0.06,h/2,0); for (let i=0;i<=4;i++) bx(g,w,0.1,d,c,0,0.05+i*(h-0.1)/4,0); for (let i=0;i<4;i++) for (let j=0;j<4;j++) bx(g,0.18,0.8,0.6,BK[(i+j)%5],-w/2+0.5+j*(w-1)/3,0.1+i*(h-0.1)/4+0.5,0); }
  else if (s === "wardrobe") { const h = { Wardrobe:6.5, "3-Door Wardrobe":7, "Kitchen Cabinet":3, "Pantry Cabinet":7 }[n] || 6.5; bx(g,w,h,d,c,0,h/2,0); const ls = n === "3-Door Wardrobe" ? [-w/6,w/6] : [0]; ls.forEach(x => bx(g,0.04,h-0.4,0.05,k,x,h/2,d/2+0.01)); }
  else if (s === "lamp") { const h = { "Floor Lamp":5.5, "Table Lamp":1.5, "Arc Lamp":6, "Reading Lamp":4.5, "Garden Lamp":4 }[n] || 5; cy(g,0.35,0.4,0.1,k,0,0.05,0); cy(g,0.04,0.04,h,k,0,h/2,0,8); mesh(g,new THREE.CylinderGeometry(0.35,0.55,0.8,20),GM("#FFE6BD"),0,h,0); PL(g,"#FFD9A0",0.5,0,h,0,14); }
  else if (s === "plant") { const z = n === "Palm Plant" ? 1.7 : n === "Flower Vase" ? 0.5 : 1; cy(g,0.45*z,0.35*z,0.8*z,"#9E6A4E",0,0.4*z,0); for (let i=0;i<7;i++){ const q=i*0.9,m=mesh(g,new THREE.ConeGeometry(0.28*z,1.8*z,6),c,Math.cos(q)*0.4*z,1.5*z,Math.sin(q)*0.4*z); m.rotation.z=-Math.cos(q)*0.35; m.rotation.x=Math.sin(q)*0.35; } }
  else if (s === "rug") { if (n.includes("Round")) { cy(g,w/2,w/2,0.06,c,0,0.03,0,40); cy(g,w/2-0.4,w/2-0.4,0.07,k,0,0.035,0,40); } else { bx(g,w,0.06,d,c,0,0.03,0); bx(g,w-0.6,0.07,d-0.6,k,0,0.035,0); } }
  else if (s === "tv") { bx(g,w,1.5,d,c,0,0.75,0); bx(g,w*0.8,2.3,0.12,"#18181A",0,2.7,0); bx(g,w*0.8-0.2,2.1,0.02,"#2E3A47",0,2.7,0.07); }
  else if (s === "dresser") { const h = { "Bedside Table":1.7, "Toy Storage":2.2, "Chest of Drawers":3.4, "Dressing Table":2.6 }[n] || 2.8; bx(g,w,h,d,c,0,h/2,0); [0.33,0.66].forEach(q => bx(g,w-0.2,0.04,0.05,k,0,h*q,d/2+0.01)); if (n === "Dressing Table") bx(g,w*0.6,2.2,0.1,"#DCE9EE",0,h+1.3,-d/2+0.1); }
  else if (s === "mirror") { bx(g,w*0.9,5.5,0.15,c,0,2.9,-d/2+0.1); bx(g,w*0.9-0.3,5.2,0.05,"#DCE9EE",0,2.9,-d/2+0.18); }
  else if (s === "art") { bx(g,w,2.4,0.12,k,0,4.6,0); bx(g,w-0.3,2.1,0.14,CR,0,4.6,0); bx(g,0.9,0.9,0.16,c,0,4.6,0); }
  else if (s === "fridge") { bx(g,w,6,d,c,0,3,0); bx(g,w,0.05,0.02,"#777",0,4,d/2+0.01); bx(g,0.08,1.2,0.08,"#666",w/2-0.3,4.8,d/2+0.05); }
  else if (s === "dset") {
    const K = f.k, c2 = it.c2 || K.cc;
    if (K.t === "r") { bx(g,K.tl,0.2,K.tw,c,0,2.4,0); [[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([i,j]) => bx(g,0.25,2.3,0.25,k,i*(K.tl/2-0.4),1.15,j*(K.tw/2-0.3))); for (const sd of [-1,1]) for (let i=0;i<K.n;i++) chairM(g,(i-(K.n-1)/2)*K.tl/K.n,sd*(K.tw/2+0.7),sd<0?0:Math.PI,c2); }
    else { cy(g,K.tr,K.tr,0.2,c,0,2.4,0,36); cy(g,0.3,0.3,2.3,k,0,1.15,0); for (let i=0;i<K.n;i++){ const t=i*2*Math.PI/K.n,R=K.tr+0.7; chairM(g,Math.cos(t)*R,Math.sin(t)*R,Math.atan2(-Math.cos(t),-Math.sin(t)),c2); } }
  }
  else if (s === "study") { const K = f.k, c2 = it.c2 || K.cc, zt = -d/2 + K.tw/2; bx(g,K.tl,0.2,K.tw,c,0,2.4,zt); bx(g,0.2,2.3,K.tw,k,-K.tl/2+0.1,1.15,zt); bx(g,K.tl*0.25,2.2,K.tw-0.2,k,K.tl/2-K.tl*0.125,1.1,zt); if (K.pc) bx(g,1.8,1.1,0.08,"#18181A",0,3.3,zt-0.5); chairM(g,0,-d/2+K.tw+0.7,Math.PI,c2); }
  else if (s === "vanity") { const K = f.k, c2 = it.c2 || K.cc, zt = -d/2 + 0.75; bx(g,w,0.2,1.5,c,0,2.3,zt); bx(g,0.15,2.2,1.4,k,-w/2+0.1,1.1,zt); bx(g,w*0.28,2.2,1.4,k,w/2-w*0.14,1.1,zt); bx(g,w*0.62,2.6,0.12,K.m===2?GM("#FFF3D6"):"#C2A168",0,4,zt-0.6); bx(g,w*0.62-0.3,2.3,0.1,"#DCE9EE",0,4,zt-0.54); cy(g,0.65,0.65,0.3,c2,0,1.7,-d/2+2.25,24); }
  else if (s === "tub") { bx(g,w,1.8,d,c,0,0.9,0); bx(g,w-0.5,0.05,d-0.5,"#9CC9E3",0,1.82,0); }
  else if (s === "toilet") { bx(g,1.3,1.4,0.6,c,0,1.7,-d/2+0.4); cy(g,0.65,0.55,1.3,c,0,0.65,0.2,24); }
  else if (s === "basin") { bx(g,w,2.6,d,k,0,1.3,0); bx(g,w+0.1,0.12,d+0.1,c,0,2.66,0); bx(g,w*0.7,2.2,0.08,"#DCE9EE",0,4.4,-d/2+0.06); }
  else if (s === "shower") { bx(g,w,0.25,d,"#DDD",0,0.12,0); bx(g,w,7,0.04,GLm(),0,3.5,d/2); bx(g,0.04,7,d,GLm(),w/2,3.5,0); }
  else if (s === "washer") { bx(g,w,3,d,c,0,1.5,0); cy(g,0.8,0.8,0.12,"#9CC1D4",0,1.6,d/2+0.01,24).rotation.x=Math.PI/2; }
  else if (s === "stove") { bx(g,w,3,d,c,0,1.5,0); bx(g,w,0.1,d,"#222",0,3.05,0); }
  else if (s === "sink") { bx(g,w,3,d,c,0,1.5,0); bx(g,w+0.1,0.12,d+0.1,"#9A9A9A",0,3.06,0); }
  else if (s === "counter") { bx(g,w,3,d,c,0,1.5,0); bx(g,w+0.1,0.15,d+0.1,"#5A5650",0,3.07,0); }
  else if (s === "bench") { bx(g,w,0.2,d,c,0,1.5,0); bx(g,w,1.2,0.15,c,0,2.3,-d/2+0.1); [-1,1].forEach(i => bx(g,0.2,1.4,d,k,i*(w/2-0.3),0.7,0)); }
  else if (s === "umbrella") { cy(g,0.05,0.05,7,"#888",0,3.5,0,8); mesh(g,new THREE.ConeGeometry(w/2,1.4,24),c,0,7.5,0); }
  else if (s === "lounger") { bx(g,w,0.3,d*0.65,c,0,1.4,d*0.17); const bk=bx(g,w,0.3,d*0.35,c,0,2.1,-d*0.33); bk.rotation.x=0.9; }
  else if (s === "swing") { [-1,1].forEach(i => bx(g,0.2,6.5,0.2,k,i*(w/2-0.2),3.25,0)); bx(g,w,0.25,0.25,k,0,6.6,0); bx(g,w-1.2,0.3,d*0.6,c,0,1.8,0); }
  else if (s === "firepit") { cy(g,w/2,w/2,1,k,0,0.5,0,16); mesh(g,new THREE.ConeGeometry(0.45,1.1,8),GM("#E08B36"),0,1.6,0); PL(g,"#E08B36",0.7,0,2,0,16); }
  else if (s === "bbq") { cy(g,0.9,0.9,0.8,"#2B2D42",0,3,0,20); bx(g,w,0.1,0.4,k,0,2,0.7); }
  else if (s === "planter") { bx(g,w,1.2,d,c,0,0.6,0); for (let i=0;i<5;i++) sp(g,0.35,"#4E6E47",-w/2+0.5+i*(w-1)/4,1.5,0); }
  else if (s === "tree") { cy(g,0.25,0.35,3,"#6B4A2F",0,1.5,0,10); sp(g,1.8,c,0,4.2,0); sp(g,1.2,dk(c,0.9),0.9,3.6,0.4); }
  else if (s === "hedge") { bx(g,w,2.6,d,c,0,1.3,0); }
  else if (s === "flowers") { bx(g,w,0.6,d,"#6B4A2F",0,0.3,0); for (let i=0;i<10;i++) sp(g,0.22,c,-w/2+0.5+i*(w-1)/9,1.1,0); }
  else if (s === "fountain") { cy(g,w/2,w/2,0.8,"#9A9A9A",0,0.4,0,32); cy(g,w/2-0.25,w/2-0.25,0.05,"#8DBFD4",0,0.82,0,32); cy(g,0.2,0.25,1.8,c,0,1.7,0,12); }
  g.position.set(it.x/SC + a/2, n === "Table Lamp" ? 1.7 : 0, it.y/SC + b/2);
  g.rotation.y = (it.r & 3) * Math.PI / 2;
  return g;
}

function frm_(g,w,h,t,c,y,z){bx(g,w,t,0.25,c,0,y+t/2,z);bx(g,w,t,0.25,c,0,y+h-t/2,z);bx(g,t,h,0.25,c,-w/2+t/2,y+h/2,z);bx(g,t,h,0.25,c,w/2-t/2,y+h/2,z);}
function curt(g,c,op){const m=op?new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:op}):c,cw=4.2,r=cy(g,0.05,0.05,cw+1.2,"#C2A168",0,7.7,0.35);r.rotation.z=Math.PI/2;for(let sd=-1;sd<=1;sd+=2)for(let i=0;i<6;i++)bx(g,0.26,7.2,0.12,m,sd*(cw/2-0.1-i*0.24),3.95,0.35);}
function wallFx(g, f) {
  const c = f.c, k = dk(c, 0.8), GL = GLm();
  if (f.k === "door" || f.k === "ddoor" || f.k === "gdoor") {
    const W = f.k === "ddoor" ? 5.6 : 3;
    frm_(g, W, 6.8, 0.2, k, 0, 0.1);
    bx(g, W-0.4, 6.5, 0.1, f.k === "gdoor" ? GL : c, 0, 3.35, 0.08);
    sp(g, 0.11, "#C2A168", W/2 - 0.5, 3.3, 0.2);
  } else if (f.k === "curtain" || f.k === "sheer") curt(g, c, f.k === "sheer" ? 0.45 : 0);
  else if (f.k === "blind") { for (let i=0;i<12;i++) bx(g,3.6,0.08,0.05,c,0,7.2-i*0.28,0.3); }
  else if (f.k === "sac" || f.k === "wac") { bx(g, f.k === "sac" ? 4 : 2.6, 1.1, 0.8, c, 0, f.k === "sac" ? 7.2 : 5, 0.4); }
  else if (f.k === "sconce") { bx(g,0.3,0.6,0.1,"#555",0,5.5,0.05); sp(g,0.24,GM(c),0,5.7,0.3); PL(g,c,0.5,0,5.7,0.6,14); }
  else if (f.k === "wfan" || f.k === "exh") { cy(g,0.8,0.8,0.12,c,0,6.4,0.1,16).rotation.x=Math.PI/2; }
  else if (f.k === "arch") { [-1.5,1.5].forEach(x=>bx(g,0.2,3.2,0.25,c,x,4.6,0.1)); mesh(g,new THREE.TorusGeometry(1.5,0.1,8,24,Math.PI),c,0,6.2,0.1); bx(g,2.8,3.2,0.04,GL,0,4.6,0.05); mesh(g,new THREE.CircleGeometry(1.45,24,0,Math.PI),GL,0,6.2,0.05); }
  else if (f.k === "round") { mesh(g,new THREE.TorusGeometry(1.4,0.12,10,36),c,0,5.5,0.1); mesh(g,new THREE.CircleGeometry(1.4,32),GL,0,5.5,0.05); }
  else {
    const ww = f.k === "bigwin" ? 6 : f.k === "french" ? 4.4 : 3.6;
    const hh = f.k === "french" ? 7.2 : f.k === "bigwin" ? 5 : 4;
    const yy = f.k === "french" ? 0 : 2.8;
    frm_(g, ww, hh, 0.2, c, yy, 0.1);
    bx(g, ww-0.4, hh-0.4, 0.04, GL, 0, yy + hh/2, 0.05);
    bx(g, 0.08, hh-0.4, 0.06, c, 0, yy + hh/2, 0.1);
  }
}
function fanB(g, n, len, c, lite) {
  cy(g,0.04,0.04,0.8,"#666",0,-0.4,0); cy(g,0.4,0.4,0.3,c,0,-0.9,0);
  const fb = new THREE.Group(); fb.position.y = -1;
  for (let i=0;i<n;i++){ const p=new THREE.Group(); p.rotation.y=i*2*Math.PI/n; bx(p,len,0.04,0.48,c,len/2+0.3,0,0); fb.add(p); }
  g.add(fb); fans.push({ o:fb, ax:"y" });
  if (lite) { sp(g,0.35,GM("#FFE9C4"),0,-1.15,0); PL(g,"#FFD9A0",0.5,0,-1.5,0,20); }
}
function ceilFx(g, f) {
  const c = f.c, CH = { chand:"crystal", ring:"ring", sput:"sput", wagon:"wagon", clus:"clus", drum:"drum" };
  if (CH[f.k]) { g.add(chandel(CH[f.k], c)); return; }
  if (f.k.startsWith("fan")) fanB(g, f.k==="fan3"?3:f.k==="fan5"?5:4, 2.2, c, f.k==="fanl");
  else if (f.k === "tube" || f.k === "strip") { bx(g,4.2,0.12,0.26,GM(c),0,-0.1,0); PL(g,c,0.7,0,-0.6,0,22); }
  else if (f.k === "panel") { bx(g,2.2,0.1,2.2,GM(c),0,-0.06,0); PL(g,c,0.7,0,-0.6,0,22); }
  else if (f.k === "cac") { bx(g,2.6,0.25,2.6,c,0,-0.12,0); }
  else { cy(g,0.02,0.02,1.5,"#222",0,-0.75,0,6); sp(g,0.32,GM(c),0,-1.7,0); PL(g,c,0.7,0,-1.9,0,22); }
}
function fxm(f) {
  const W = D.room[0], L = D.room[1], H = D.H || 9, K = fk(f.k), g = new THREE.Group();
  if (K[2] === "w") {
    const len = f.w % 2 ? L : W, hw = HW[f.k] || 1.5;
    const p = Math.min(len - hw - 0.2, Math.max(hw + 0.2, len * f.t / 100));
    g.position.set(...[[p,0,0],[W,0,p],[p,0,L],[0,0,p]][f.w]);
    g.rotation.y = [0, -Math.PI/2, Math.PI, Math.PI/2][f.w];
    wallFx(g, f);
  } else if (K[2] === "c") { g.position.set(W * f.x / 100, H, L * f.z / 100); ceilFx(g, f); }
  else { g.position.set(W * f.x / 100, 0, L * f.z / 100); bx(g, 1.3, 4.8, 1.1, f.c, 0, 2.4, 0); }
  return g;
}
function lton() {
  glow.forEach(m => m.emissiveIntensity = lon ? 1 : 0.05);
  pl.forEach(o => o.l.intensity = lon ? o.i : 0);
  const bl = $("btnLights"); if (bl) bl.textContent = "Lights: " + (lon ? "On" : "Off");
}
function dnt(n) {
  if (!AMB) return;
  AMB.intensity = n ? 0.14 : 0.44;
  HEM.intensity = n ? 0.08 : 0.22;
  DIR.intensity = n ? 0.06 : 0.30;
  SCN.background = new THREE.Color(n ? "#12151B" : "#DCE4E8");
}
function iv(on) {
  if (!cs.t) return;
  if (MODE === "house" && HS.made) {
    const ly = lay();
    if (on) { const p = ly.p[Math.min(HS.cur, ly.p.length-1)]; cs.r = 0.4; cs.ph = 1.5; cs.th = 0; cs.t.set(p.ox + p.w/2, 5, p.oz + p.l/2); }
    else { cs.r = Math.max(ly.W, ly.L) * 1.45 + 10; cs.ph = 0.92; cs.th = 0.52; cs.t.set(ly.W/2, 2, ly.L/2); }
    return;
  }
  const W = D.room[0], L = D.room[1], H = D.H || 9;
  if (on) { cs.r = 0.4; cs.ph = 1.48; cs.th = 0.2; cs.t.set(W/2, 4.8, L/2); }
  else { cs.r = Math.max(W, L) * 1.55 + 8; cs.ph = 0.96; cs.th = 0.52; cs.t.set(W/2, H/3, L/2); }
}
function camPreset(mode) {
  if (!cs.t) return;
  const W = D.room[0], L = D.room[1], H = D.H || 9;
  if (mode === "top") { cs.r = Math.max(W, L) * 1.65; cs.ph = 0.12; cs.th = 0; cs.t.set(W/2, 0, L/2); }
  else iv(0);
}
function cp() {
  const { th, ph, r, t } = cs;
  CAM.position.set(t.x + r * Math.sin(ph) * Math.sin(th), t.y + r * Math.cos(ph), t.z + r * Math.sin(ph) * Math.cos(th));
  CAM.lookAt(t);
}
function rz() {
  if (!RN) return;
  const e = RN.domElement.parentElement || $("cv"), w = e.clientWidth || 600, h = e.clientHeight || 400;
  RN.setSize(w, h, false); CAM.aspect = w / h; CAM.updateProjectionMatrix();
}
function loop() {
  requestAnimationFrame(loop);
  if (!RN || ($("view3d").hidden && $("house").hidden)) return;
  if (spin) fans.forEach(f => f.o.rotation[f.ax] += 0.14);
  cp(); RN.render(SCN, CAM);
}
function init3() {
  if (RN) return;
  RN = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  RN.setPixelRatio(Math.min(devicePixelRatio, 2));
  const el = RN.domElement; el.style.cssText = "width:100%;height:100%;display:block;touch-action:none";
  SCN = new THREE.Scene(); CAM = new THREE.PerspectiveCamera(48, 1, 0.1, 500);
  cs.t = new THREE.Vector3(); ROOT = new THREE.Group(); SCN.add(ROOT);
  AMB = new THREE.AmbientLight(0xffffff, 0.44);
  HEM = new THREE.HemisphereLight(0xffffff, 0x887766, 0.22);
  DIR = new THREE.DirectionalLight(0xffffff, 0.30); DIR.position.set(12, 30, 22);
  SCN.add(AMB, HEM, DIR); dnt(false);
  spin = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ptr = new Map();
  el.onpointerdown = e => { el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); };
  el.onpointermove = e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    if (ptr.size === 1) { cs.th -= (e.clientX - p[0]) * 0.008; cs.ph = Math.min(Math.PI - 0.05, Math.max(0.06, cs.ph - (e.clientY - p[1]) * 0.008)); }
    else if (ptr.size === 2) { const o = [...ptr.entries()].find(a => a[0] !== e.pointerId)[1]; const d0 = Math.hypot(p[0]-o[0],p[1]-o[1]), d1 = Math.hypot(e.clientX-o[0],e.clientY-o[1]); cs.r = Math.min(120, Math.max(0.3, cs.r * d0 / d1)); }
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
  };
  el.onpointerup = el.onpointercancel = e => ptr.delete(e.pointerId);
  el.addEventListener("wheel", e => { e.preventDefault(); cs.r = Math.min(120, Math.max(0.3, cs.r * (1 + e.deltaY * 0.001))); }, { passive: false });
  addEventListener("resize", rz);
  loop();
}
function save3DSnapshot() {
  if (!RN) return;
  cp(); RN.render(SCN, CAM);
  const a = document.createElement("a");
  a.download = `roomify-3d-${(D.name || "room").toLowerCase().replace(/\s+/g,"-")}.png`;
  a.href = RN.domElement.toDataURL("image/png"); a.click();
  toast("3D snapshot downloaded");
}
function roomG() {
  ens();
  const g = new THREE.Group(), W = D.room[0], L = D.room[1], H0 = D.out ? 3.5 : (D.H || 9), wl = D.walls;
  [[W/2,H0/2,0,0,W],[W,H0/2,L/2,-Math.PI/2,L],[W/2,H0/2,L,Math.PI,W],[0,H0/2,L/2,Math.PI/2,L]].forEach((p, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(p[4], H0), gw ? new THREE.MeshStandardMaterial({ color:wl[i], side:THREE.DoubleSide, transparent:true, opacity:0.4 }) : MT(wl[i]));
    m.position.set(p[0], p[1], p[2]); m.rotation.y = p[3]; g.add(m);
  });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, L), MT(D.floor));
  fl.rotation.x = -Math.PI / 2; fl.position.set(W/2, 0, L/2); g.add(fl);
  if (!D.out) {
    // Crisp architectural baseboards
    bx(g, W, 0.35, 0.08, "#EFECE5", W/2, 0.175, 0.04);
    bx(g, W, 0.35, 0.08, "#EFECE5", W/2, 0.175, L - 0.04);
    bx(g, 0.08, 0.35, L, "#EFECE5", 0.04, 0.175, L/2);
    bx(g, 0.08, 0.35, L, "#EFECE5", W - 0.04, 0.175, L/2);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, L), MT(D.ceil));
    ce.rotation.x = Math.PI / 2; ce.position.set(W/2, H0, L/2); g.add(ce);
  }
  D.items.forEach(it => { if (F[it.f]) g.add(fu(it)); });
  (D.fx || []).forEach(f => g.add(fxm(f)));
  return g;
}
function b3() {
  if (!RN) return;
  if (MODE === "room" ? $("view3d").hidden : $("house").hidden) return;
  ROOT.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); });
  while (ROOT.children.length) ROOT.remove(ROOT.children[0]);
  glow = []; pl = []; fans = [];
  if (MODE === "room") {
    PLMAX = 12; ROOT.add(roomG());
    bx(ROOT, D.room[0] + 1, 0.3, D.room[1] + 1, "#4E4943", D.room[0]/2, -0.16, D.room[1]/2);
  } else if (HS.made) {
    PLMAX = 22; const ly = lay(), keep = D;
    HS.rooms.forEach((r, i) => {
      D = r; const g = roomG(), p = ly.p[i];
      g.position.set(p.ox, 0, p.oz); ROOT.add(g);
      const s = lab(r.name); s.position.set(p.ox + p.w/2, (r.out ? 3.5 : (r.H || 9)) + 1.4, p.oz + p.l/2); ROOT.add(s);
    });
    D = keep; bx(ROOT, ly.W + 1, 0.3, ly.L + 1, "#4E4943", ly.W/2, -0.16, ly.L/2);
  }
  lton();
}
function v3() {
  if (typeof THREE === "undefined") { $("cv").innerHTML = `<p class="mut" style="padding:20px">3D engine could not load. Check your internet connection and reload.</p>`; return; }
  init3(); MODE = "room"; $("cv").appendChild(RN.domElement);
  ens(); sf = 0; wt = 4;
  $("rn3").textContent = D.name ? `— ${D.name}` : "";
  $("bkh3").hidden = !HS.made;
  ui3(); rz(); iv(0); b3();
}
function wchips() {
  $("wch").innerHTML = [["All",4],["Back",0],["Right",1],["Front",2],["Left",3]].map(a =>
    `<button class="btn btn-sm cb${wt===a[1]?" btn-primary":""}" onclick="wt=${a[1]};wchips()"><i class="dot2" style="background:${a[1]<4?D.walls[a[1]]:D.wall}"></i>${a[0]}</button>`
  ).join("");
  $("wpal").innerHTML = sws("setWc", wt < 4 ? D.walls[wt] : null);
}
function setWc(h) { if (wt === 4) { D.walls = [h,h,h,h]; D.wall = h; D.wf = h; rp(); } else D.walls[wt] = h; b3(); wchips(); }
function ui3() { $("w7").value = D.H; wchips(); fl3(); fi3(); rcws(); }
function fl3() {
  $("fxl").innerHTML = D.fx.map((f, i) => `<button class="btn btn-sm${i===sf?" btn-primary":""}" onclick="fsel(${i})">${esc(fk(f.k)[1])}</button>`).join("") || `<span class="xs mut">No fixtures yet.</span>`;
  const f = D.fx[sf]; $("fxe").hidden = !f; if (!f) return;
  const m = fk(f.k)[2]; $("fxn").textContent = fk(f.k)[1];
  $("ew").hidden = m !== "w"; $("et").hidden = m !== "w"; $("ex").hidden = m === "w"; $("ez").hidden = m === "w";
  $("fw").value = f.w; $("ft").value = f.t; $("fxx").value = f.x; $("fzz").value = f.z; rcws();
}
function fsel(i) { sf = i; fsm = true; sel = -1; fl3(); }
function fe(k, v) { const f = D.fx[sf]; if (f) { f[k] = v; b3(); } }
function fadd(k) { ens(); snapUndo(); D.fx.push({ k, w:0, t:50, x:50, z:50, c:fk(k)[3] }); sf = D.fx.length - 1; fsm = true; sel = -1; fl3(); b3(); rp(); }
function frmv() { snapUndo(); D.fx.splice(sf, 1); sf = 0; fsm = false; fl3(); b3(); rp(); }
function fi3() {
  const c = $("fcat").value;
  $("f3").innerHTML = F.map((f, i) => (!c || f.c === c)
    ? `<button class="rail-item" onclick="add(${i});b3();fi3()"><span class="rail-thumb">${ic(f.s, f.col)}</span><span class="rail-name" style="font-size:11.5px">${esc(f.n)}</span></button>` : ""
  ).join("");
  $("fpl").innerHTML = D.items.map((it, i) => `<button class="btn btn-sm" onclick="snapUndo();D.items.splice(${i},1);sel=-1;b3();fi3()">${esc(F[it.f].n)} ✕</button>`).join("") || `<span class="xs mut">No furniture placed.</span>`;
}
function tab(i) { [0,1,2].forEach(j => { $("t"+j).hidden = j !== i; $("tb"+j).classList.toggle("btn-primary", j === i); }); }

/* =========================================================
   7. MY HOUSE
   ========================================================= */
function newRoom(t, name, populated) {
  const c = HR[t] || HR["Living Room"];
  const d = c.p >= 0
    ? (populated ? mk(P[c.p]) : { room: P[c.p][1].slice(), wall: P[c.p][2], floor: P[c.p][3], walls:[P[c.p][2],P[c.p][2],P[c.p][2],P[c.p][2]], wf:P[c.p][2], ceil:"#FAF9F6", H:9, items:[], fx:[] })
    : (populated ? mk([t, c.s, c.w, c.f, c.it || []]) : { room: c.s.slice(), wall: c.w, floor: c.f, walls:[c.w,c.w,c.w,c.w], wf:c.w, ceil:"#FAF9F6", H:9, items:[], fx:[] });
  d.name = name; d.type = t; d.out = c.out ? 1 : 0;
  if (d.out) d.fx = [];
  return d;
}
function lay() {
  const n = HS.rooms.length, cols = n <= 3 ? Math.max(n, 1) : n <= 6 ? 3 : 4;
  let p = [], x = 0, z = 0, rh = 0, mw = 0;
  HS.rooms.forEach((r, i) => {
    const [w, l] = r.room;
    if (i && i % cols === 0) { z += rh + 0.8; x = 0; rh = 0; }
    p.push({ ox:x, oz:z, w, l }); x += w + 0.8; rh = Math.max(rh, l); mw = Math.max(mw, x - 0.8);
  });
  return { p, W: mw, L: z + rh };
}
function lab(t) {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const x = c.getContext("2d"); x.fillStyle = "rgba(31,29,26,0.86)"; x.fillRect(0, 0, 256, 64);
  x.fillStyle = "#FAF9F6"; x.font = "600 24px sans-serif"; x.textAlign = "center"; x.fillText(t, 128, 40);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) })); s.scale.set(6, 1.5, 1); return s;
}
function h2nav() {
  const bar = $("h2nav"); if (!bar) return;
  const active = HS.made && HS.rooms.length > 0 && !ext;
  bar.hidden = !active; if (!active) return;
  $("h2room").innerHTML = HS.rooms.map((r, i) => `<option value="${i}">${i+1}. ${esc(r.name)}</option>`).join("");
  $("h2room").value = String(Math.min(HS.cur, HS.rooms.length - 1));
  $("h2prev").disabled = HS.cur <= 0; $("h2next").disabled = HS.cur >= HS.rooms.length - 1;
}
function hswitchTo(i) {
  if (!HS.made || !HS.rooms[i]) return;
  ext = false; HS.cur = i; D = HS.rooms[i]; sel = -1; sf = 0; fsm = false; HIST = []; REDO = []; rp(); hl3();
}
function hswitch(step) { hswitchTo(Math.max(0, Math.min(HS.rooms.length - 1, HS.cur + step))); }
function hrows() {
  const n = +$("hn").value;
  $("hrows").innerHTML = Array.from({ length: n }, (_, i) =>
    `<label class="row-between small">Room ${i+1} <select onchange="HT[${i}]=this.value" style="min-height:34px">${Object.keys(HR).map(t => `<option${HT[i]===t?" selected":""}>${esc(t)}</option>`).join("")}</select></label>`
  ).join("");
}
function renderHouseStats() {
  const area = HS.rooms.reduce((s, r) => s + r.room[0] * r.room[1], 0);
  const cost = HS.rooms.reduce((s, r) => s + itemCost(r), 0);
  $("houseStats").innerHTML = [
    ["Total Rooms", HS.rooms.length],
    ["Combined Floor Area", `${area} sq ft`],
    ["Total Furnishing Est.", fmtMoney(cost)]
  ].map(([k, v]) => `<div class="card"><span class="xs mut" style="text-transform:uppercase;letter-spacing:.08em;font-weight:600">${k}</span><div style="font-family:var(--font-display);font-size:30px;margin-top:4px">${v}</div></div>`).join("");
}
function hl3() {
  renderHouseStats();
  $("hlist").innerHTML = HS.made && HS.rooms.length
    ? HS.rooms.map((r, i) => `<div class="card-flat stack" style="gap:6px;padding:12px">
        <div class="row-between"><strong class="small">${esc(r.name)}</strong><span class="mono xs mut">${r.room[0]}×${r.room[1]} ft</span></div>
        <span class="xs mut">${esc(r.type)} · ${r.items.length} pieces · ${fmtMoney(itemCost(r))}</span>
        <div class="row" style="gap:6px">
          <button class="btn btn-primary btn-sm" onclick="oroom(${i},'planner')">2D</button>
          <button class="btn btn-sm" onclick="oroom(${i},'view3d')">3D</button>
          <button class="btn btn-ghost btn-sm" onclick="hdel(${i})">Remove</button>
        </div>
      </div>`).join("")
    : `<span class="xs mut">No rooms yet. Try a one-click preset above or generate a custom layout.</span>`;
}
function loadHousePreset(kind) {
  const defs = kind === "studio" ? [["Living Room","Living Room"],["Bedroom","Sleeping Zone"],["Kitchen","Kitchen"]]
    : kind === "1bed" ? [["Living Room","Living Room"],["Bedroom","Master Bedroom"],["Kitchen","Kitchen"],["Bathroom","Bathroom"]]
    : [["Living Room","Living Room"],["Dining Room","Dining Room"],["Kitchen","Kitchen"],["Bedroom","Primary Suite"],["Office","Study"],["Garden","Garden Patio"]];
  HS.rooms = defs.map(([t, n]) => newRoom(t, n, true));
  HS.made = true; HS.cur = 0; D = HS.rooms[0]; ext = false;
  hl3(); h2nav(); iv(0); b3();
  toast(`Loaded ${kind === "studio" ? "Studio Loft" : kind === "1bed" ? "1-Bed Apartment" : "Family Home"} preset`);
}
function hmake() {
  const n = Math.max(1, Math.min(10, +$("hn").value || 3));
  const typ = HT.slice(0, n), cnt = {}, seen = {};
  typ.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
  HS.rooms = typ.map(t => { seen[t] = (seen[t] || 0) + 1; return newRoom(t, cnt[t] > 1 ? `${t} ${seen[t]}` : t, false); });
  HS.cur = 0; HS.made = true; D = HS.rooms[0]; ext = false;
  hl3(); h2nav(); iv(0); b3();
  $("hmsg").textContent = "House created. Open any room in 2D or 3D to furnish it.";
}
function oroom(i, pg) { ext = false; HS.cur = i; D = HS.rooms[i]; ens(); sel = -1; fsm = false; HIST = []; REDO = []; h2nav(); nav(pg); }
function hdel(i) {
  if (!sure("hdel" + i, `Delete ${HS.rooms[i].name}?`)) return;
  HS.rooms.splice(i, 1);
  if (!HS.rooms.length) { HS = { rooms:[], cur:0, made:false }; D = blank(); ext = true; }
  else { HS.cur = Math.min(HS.cur, HS.rooms.length - 1); D = HS.rooms[HS.cur]; }
  hl3(); h2nav(); b3();
}
function hadd() {
  const t = $("hat").value, k = HS.rooms.filter(r => r.type === t).length + 1;
  const r = newRoom(t, k > 1 ? `${t} ${k}` : t, false);
  HS.rooms.push(r); HS.made = true; HS.cur = HS.rooms.length - 1; D = r; ext = false;
  hl3(); h2nav(); b3(); toast(`${r.name} added`);
}
function hsave() {
  if (!ACC.id) { needLogin("Sign in to save your house."); return; }
  lsSet(uk("house"), HS); $("hmsg").textContent = "House saved locally."; toast("House saved");
}
function hload() {
  if (!ACC.id) { needLogin("Sign in to load your saved house."); return; }
  const h = lsGet(uk("house"), null);
  if (!h || !h.rooms?.length) { $("hmsg").textContent = "No saved house found."; return; }
  HS = h; HS.made = true; HS.cur = Math.min(HS.cur || 0, HS.rooms.length - 1); D = HS.rooms[HS.cur]; ext = false;
  hl3(); h2nav(); iv(0); b3(); toast("Saved house opened");
}
function hclear() {
  if (!HS.rooms.length || !sure("hclear", "Delete all rooms in My House?")) return;
  HS = { rooms:[], cur:0, made:false }; D = blank(); ext = true; hl3(); h2nav(); b3();
}
function toHouse() {
  if (!ext || !HS.made) return;
  const r = JSON.parse(JSON.stringify(D));
  r.name = r.name || `Room ${HS.rooms.length + 1}`; r.type = r.type || "Custom";
  HS.rooms.push(r); HS.cur = HS.rooms.length - 1; D = r; ext = false;
  hl3(); h2nav(); nav("house"); toast("Added room to My House");
}
function h3() {
  if (typeof THREE === "undefined") { $("cvh").innerHTML = `<p class="mut" style="padding:20px">3D engine unavailable.</p>`; return; }
  if (!HS.made || !HS.rooms.length) {
    HS.rooms = [["Living Room","Living Room"],["Bedroom","Master Bedroom"],["Kitchen","Kitchen"],["Bathroom","Bathroom"]].map(([t, n]) => newRoom(t, n, true));
    HS.made = true; HS.cur = 0;
  }
  init3(); MODE = "house"; $("cvh").appendChild(RN.domElement);
  hrows(); hl3(); rz(); iv(0); b3();
}

/* =========================================================
   8. COLOR SCHEMES STUDIO
   ========================================================= */
function renderPalettes() {
  const moods = ["All", "Neutral", "Warm", "Cool", "Earthy", "Moody"];
  $("paletteMoods").innerHTML = moods.map(m => `<button class="chip${PAL_MOOD === m ? " active" : ""}" onclick="PAL_MOOD='${m}';renderPalettes()">${m}</button>`).join("");
  const list = S.map((p, idx) => ({ p, idx })).filter(o => PAL_MOOD === "All" || o.p.mood === PAL_MOOD);
  $("sc").innerHTML = list.map(({ p, idx }) => `
    <article class="palette-card">
      <div class="palette-room-preview">${roomElevation(p.colors[0][1], p.colors[2][1], p.colors[3][1], p.colors[1][1], p.colors[0][1])}</div>
      <div class="palette-body">
        <div class="row-between">
          <span class="tag tag-acc">${esc(p.mood)}</span>
          <span class="xs mut">${esc(p.rooms)}</span>
        </div>
        <h3 style="margin:0">${esc(p.name)}</h3>
        <p class="xs mut" style="margin:0">${esc(p.desc)}</p>
        <div class="sw-strip">
          ${p.colors.map(([nm, hx]) => `<button class="sw-chip" title="Copy ${nm} (${hx})" onclick="copyHex('${hx}','${esc(nm)}')"><i style="background:${hx}"></i><small>${hx}</small></button>`).join("")}
        </div>
        <button class="btn btn-primary btn-sm btn-block" style="margin-top:auto" onclick="applyS(${idx})">Apply to active room</button>
      </div>
    </article>`).join("");
}
function copyHex(hex, name) {
  try { navigator.clipboard.writeText(hex); } catch (e) {}
  toast(`Copied ${name} (${hex})`);
}
function applyS(idx) {
  const p = S[idx]; if (!p) return;
  snapUndo();
  const c = p.colors.map(x => x[1]);
  D.wall = c[0]; D.walls = [c[0],c[0],c[0],c[0]]; D.wf = c[0];
  D.floor = c[2];
  D.items.forEach((it, k) => { it.c = c[2 + (k % 3)]; });
  toast(`Applied ${p.name} to your room`);
  nav("planner");
}
function syncHexInput() {
  const v = $("ccHex").value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) { $("cc").value = v; updatePaintLab(); }
}
function updatePaintLab() {
  const v = $("cc").value.toUpperCase();
  $("ccHex").value = v;
  const ratio = contrastRatio(v, D.floor);
  const b = $("contrastBadge");
  b.textContent = `Wall/Floor Contrast ${ratio.toFixed(2)}:1`;
  b.className = "tag " + (ratio >= 2 ? "tag-ok" : ratio >= 1.4 ? "tag-warn" : "tag-bad");
  $("paintPreview").innerHTML = roomElevation(v, D.floor, "#6E7866", "#B8845B", "#FAF9F6") +
    `<p class="xs mut" style="margin:10px 0 0;text-align:center">Previewing <strong>${cn(v)}</strong> (${v}) against current floor <strong>${cn(D.floor)}</strong></p>`;
}
function useC(t) {
  const v = $("cc").value;
  snapUndo();
  if (t === "w") { D.wall = v; D.walls = [v,v,v,v]; D.wf = v; $("cm").textContent = "Wall color updated."; }
  else if (t === "f") { D.floor = v; $("cm").textContent = "Floor color updated."; }
  else if (sel >= 0 && D.items[sel]) { D.items[sel].c = v; $("cm").textContent = `Applied to ${F[D.items[sel].f].n}.`; }
  else { $("cm").textContent = "Select a furniture piece in the Room Planner first."; return; }
  updatePaintLab(); toast($("cm").textContent);
}

/* =========================================================
   9. MATERIALS & FINISHES
   ========================================================= */
function renderMaterials() {
  const cats = ["All", ...new Set(MATERIALS.map(m => m.cat))];
  $("matFilter").innerHTML = cats.map(c => `<button class="chip${MAT_CAT === c ? " active" : ""}" onclick="MAT_CAT='${c}';renderMaterials()">${c}</button>`).join("");
  const list = MATERIALS.filter(m => MAT_CAT === "All" || m.cat === MAT_CAT);
  $("matGrid").innerHTML = list.map((m, idx) => `
    <article class="mat-card">
      <div class="mat-swatch" style="background:${m.css}"></div>
      <div class="mat-body">
        <div class="row-between">
          <span class="tag">${esc(m.cat)}</span>
          <span class="mono xs mut">${m.tier}</span>
        </div>
        <h3 style="font-size:17px;margin:2px 0 0">${esc(m.name)}</h3>
        <span class="xs mut">${esc(m.finish)} · ${esc(m.origin)}</span>
        <span class="xs mut">Durability: <strong style="color:var(--fg)">${esc(m.durability)}</strong></span>
        <p class="xs mut" style="margin:4px 0 8px">${esc(m.care)}</p>
        <button class="btn btn-sm btn-block" style="margin-top:auto" onclick="applyMaterial('${m.target}','${m.col}','${esc(m.name)}')">
          Apply to ${m.target === "floor" ? "room floor" : m.target === "wall" ? "room walls" : "selected piece"}
        </button>
      </div>
    </article>`).join("");
}
function applyMaterial(target, hex, name) {
  snapUndo();
  if (target === "floor") D.floor = hex;
  else if (target === "wall") { D.wall = hex; D.walls = [hex,hex,hex,hex]; D.wf = hex; }
  else if (sel >= 0 && D.items[sel]) D.items[sel].c = hex;
  else { toast("Select a furniture piece in the Planner first to apply this material."); return; }
  toast(`Applied ${name}`);
}

/* =========================================================
   10. BUDGET & QUOTE (CHECKOUT FLOW)
   ========================================================= */
function setBudgetSrc(src) {
  BUDGET_SRC = src;
  document.querySelectorAll("#budgetTabs .chip").forEach(b => b.classList.toggle("active", b.dataset.src === src));
  renderBudget();
}
function getBudgetItems() {
  let raw = [];
  if (BUDGET_SRC === "room") raw = D.items.map(it => ({ idx: it.f, note: D.name || "Active room" }));
  else if (BUDGET_SRC === "house") HS.rooms.forEach(r => r.items.forEach(it => raw.push({ idx: it.f, note: r.name })));
  else WISH.forEach(i => raw.push({ idx: i, note: "Wishlist" }));

  const map = new Map();
  raw.forEach(({ idx, note }) => {
    const f = F[idx]; if (!f) return;
    if (!map.has(idx)) map.set(idx, { f, idx, qty: 0, note });
    map.get(idx).qty++;
  });
  return [...map.values()];
}
function renderBudget() {
  const rows = getBudgetItems();
  const subtotal = rows.reduce((s, r) => s + r.f.p * r.qty, 0);
  const delivery = $("optDelivery").checked && rows.length ? 140 : 0;
  const tax = $("optTax").checked ? Math.round(subtotal * 0.08) : 0;
  const total = subtotal + delivery + tax;
  const cap = Math.max(200, +$("budgetCap").value || 2500);
  const pct = Math.min(100, Math.round(total / cap * 100));

  $("budgetTableWrap").innerHTML = rows.length
    ? `<table class="budget-table">
        <thead><tr><th>Piece</th><th>Category</th><th class="right">Qty</th><th class="right">Unit</th><th class="right">Total</th><th class="no-print"></th></tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td><a href="#product" onclick="event.preventDefault();openProduct(${r.idx})" style="font-weight:600;text-decoration:none">${esc(r.f.n)}</a><div class="xs mono mut">${esc(r.f.sku)}</div></td>
          <td><span class="tag">${esc(r.f.c)}</span></td>
          <td class="right num">${r.qty}</td>
          <td class="right num">${fmtMoney(r.f.p)}</td>
          <td class="right num"><strong>${fmtMoney(r.f.p * r.qty)}</strong></td>
          <td class="right no-print">${BUDGET_SRC === "wish" ? `<button class="btn btn-sm btn-ghost" onclick="toggleWish(${r.idx})">✕</button>` : ""}</td>
        </tr>`).join("")}</tbody>
      </table>`
    : `<div class="empty-state"><h3>No items in this view</h3><p>${BUDGET_SRC === "house" ? "Generate or load rooms inside My House to estimate the full home." : BUDGET_SRC === "wish" ? "Save items from the catalog using the heart icon." : "Place furniture in the Room Planner to build your estimate."}</p><button class="btn btn-primary btn-sm" onclick="nav('catalog')">Browse Catalog</button></div>`;

  const bar = $("budgetBar"), st = $("budgetStatus");
  bar.style.width = pct + "%";
  bar.className = total > cap ? "bad" : total > cap * 0.85 ? "warn" : "";
  st.textContent = total > cap ? "Over budget" : total > cap * 0.85 ? "Near limit" : "Within budget";
  st.className = "tag " + (total > cap ? "tag-bad" : total > cap * 0.85 ? "tag-warn" : "tag-ok");
  $("budgetCapNote").textContent = `${pct}% of ${fmtMoney(cap)} target · ${total <= cap ? fmtMoney(cap - total) + " remaining" : fmtMoney(total - cap) + " over limit"}`;

  $("budgetSummary").innerHTML = `
    <div class="summary-line"><span>Subtotal (${rows.reduce((s,r)=>s+r.qty,0)} pcs)</span><span class="num">${fmtMoney(subtotal)}</span></div>
    <div class="summary-line"><span>Delivery &amp; assembly</span><span class="num">${fmtMoney(delivery)}</span></div>
    <div class="summary-line"><span>Estimated tax (8%)</span><span class="num">${fmtMoney(tax)}</span></div>
    <div class="summary-line total"><span>Estimated total</span><span>${fmtMoney(total)}</span></div>`;

  renderSavedQuotes();
}
function exportBudgetCsv() {
  const rows = getBudgetItems(); if (!rows.length) { toast("Nothing to export"); return; }
  const lines = ["SKU,Item,Category,Qty,UnitPrice,LineTotal", ...rows.map(r => `${r.f.sku},"${r.f.n}",${r.f.c},${r.qty},${r.f.p},${r.f.p * r.qty}`)];
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const a = document.createElement("a"); a.download = "roomify-budget.csv"; a.href = URL.createObjectURL(blob); a.click();
  toast("Budget CSV exported");
}
function openQuoteModal() {
  const rows = getBudgetItems(); if (!rows.length) { toast("Add at least one item before saving a quote."); return; }
  const subtotal = rows.reduce((s, r) => s + r.f.p * r.qty, 0);
  const total = subtotal + ($("optDelivery").checked ? 140 : 0) + ($("optTax").checked ? Math.round(subtotal * 0.08) : 0);
  $("qmName").value = `${D.name || "Roomify"} Quote`;
  $("qmTotalBox").innerHTML = `<div class="row-between"><span class="small">${rows.reduce((s,r)=>s+r.qty,0)} items · Source: ${BUDGET_SRC}</span><strong class="num" style="font-size:18px">${fmtMoney(total)}</strong></div>`;
  $("quoteModal").hidden = false;
}
function closeQuoteModal() { $("quoteModal").hidden = true; }
function confirmQuote() {
  const rows = getBudgetItems();
  const subtotal = rows.reduce((s, r) => s + r.f.p * r.qty, 0);
  const total = subtotal + ($("optDelivery").checked ? 140 : 0) + ($("optTax").checked ? Math.round(subtotal * 0.08) : 0);
  const quotes = lsGet(ACC.id ? uk("quotes") : "rm:quotes", []);
  quotes.unshift({
    id: "Q-" + Date.now().toString().slice(-6),
    name: $("qmName").value.trim() || "Untitled Quote",
    note: $("qmNote").value.trim(),
    date: new Date().toLocaleDateString(),
    count: rows.reduce((s, r) => s + r.qty, 0),
    total
  });
  lsSet(ACC.id ? uk("quotes") : "rm:quotes", quotes.slice(0, 12));
  closeQuoteModal(); renderSavedQuotes(); toast("Quote saved to your history!");
}
function renderSavedQuotes() {
  const quotes = lsGet(ACC.id ? uk("quotes") : "rm:quotes", []);
  $("savedQuotesCard").hidden = !quotes.length;
  $("savedQuotesList").innerHTML = quotes.map(q => `<div class="card-flat row-between" style="padding:10px 12px"><div><strong class="small">${esc(q.name)}</strong><div class="xs mut">${q.id} · ${q.date} · ${q.count} pcs</div></div><strong class="num small">${fmtMoney(q.total)}</strong></div>`).join("");
}

/* =========================================================
   11. MY DESIGNS
   ========================================================= */
const uk = k => `rm:u:${ACC.id}:${k}`;
const gd = () => ACC.id ? lsGet(uk("designs"), []) : lsGet("rm:guest:designs", []);
const AL = () => gd().concat(SM);

function sv() {
  const name = $("dn").value.trim() || D.name || "Untitled room";
  const key = ACC.id ? uk("designs") : "rm:guest:designs";
  const list = lsGet(key, []);
  list.unshift({ id: "d_" + Date.now(), n: name, t: new Date().toLocaleDateString(), D: JSON.parse(JSON.stringify(D)) });
  lsSet(key, list.slice(0, 40));
  $("msg").textContent = `Saved "${name}" to My Designs.`;
  toast(`Saved "${name}"`);
}
function rd() {
  const userList = gd();
  $("dbn").innerHTML = ACC.id
    ? `<span>Signed in as <strong>${esc(ACC.name)}</strong> — ${userList.length} saved design${userList.length === 1 ? "" : "s"} stored in this browser.</span>`
    : `<span>Viewing local &amp; sample designs. Sign in to keep your library under your profile.</span><button class="btn btn-primary btn-sm" onclick="needLogin('Sign in to manage your account library.')">Sign in</button>`;

  $("dl").innerHTML = AL().map((d, i) => `
    <article class="look-card">
      <div class="look-preview">${pv(d.D)}</div>
      <div class="look-body">
        <div class="row-between">
          <span class="tag${d.s ? "" : " tag-acc"}">${d.s ? "Template" : "Saved " + esc(d.t)}</span>
          <span class="mono xs mut">${d.D.room[0]}×${d.D.room[1]} ft</span>
        </div>
        <h3 style="margin:0;font-size:19px">${esc(d.n)}</h3>
        <span class="xs mut">${d.D.items.length} pieces · ${esc(nl(d.D))} · ${fmtMoney(itemCost(d.D))}</span>
        <div class="row" style="margin-top:auto;padding-top:6px;gap:6px">
          <button class="btn btn-primary btn-sm" onclick="ld(${i})">Open</button>
          <button class="btn btn-sm" onclick="dupDesign(${i})">Duplicate</button>
          ${i < userList.length ? `<button class="btn btn-ghost btn-sm" onclick="delDesign(${i})">Delete</button>` : ""}
        </div>
      </div>
    </article>`).join("");
}
function ld(i) { const d = AL()[i]; if (!d) return; D = JSON.parse(JSON.stringify(d.D)); D.name = d.n; ext = true; sel = -1; fsm = false; HIST = []; REDO = []; nav("planner"); }
function dupDesign(i) {
  const d = AL()[i]; if (!d) return;
  const key = ACC.id ? uk("designs") : "rm:guest:designs";
  const list = lsGet(key, []);
  list.unshift({ id: "d_" + Date.now(), n: d.n + " (Copy)", t: new Date().toLocaleDateString(), D: JSON.parse(JSON.stringify(d.D)) });
  lsSet(key, list); rd(); toast("Design duplicated");
}
function delDesign(i) {
  if (!sure("deld" + i, "Delete this saved design?")) return;
  const key = ACC.id ? uk("designs") : "rm:guest:designs";
  const list = lsGet(key, []); list.splice(i, 1); lsSet(key, list); rd();
}
function exportDesignsJson() {
  const blob = new Blob([JSON.stringify({ app: "Roomify", exported: new Date().toISOString(), designs: gd() }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.download = "roomify-designs-backup.json"; a.href = URL.createObjectURL(blob); a.click();
  toast("Designs JSON exported");
}
function importDesignsJson(e) {
  const f = e.target.files[0]; if (!f) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const parsed = JSON.parse(fr.result);
      const arr = Array.isArray(parsed) ? parsed : parsed.designs;
      if (!Array.isArray(arr)) throw new Error("Invalid format");
      const key = ACC.id ? uk("designs") : "rm:guest:designs";
      lsSet(key, [...arr, ...gd()].slice(0, 40));
      rd(); toast(`Imported ${arr.length} design(s)`);
    } catch (err) { toast("Could not read JSON backup file."); }
  };
  fr.readAsText(f); e.target.value = "";
}

/* =========================================================
   12. ACCOUNTS, COOKIES & RECOMMENDATIONS
   ========================================================= */
function ckGet(n) { try { const m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : null; } catch (e) { return null; } }
function ckSet(n, v, days) { try { document.cookie = `${n}=${encodeURIComponent(v)}; max-age=${Math.round(days*86400)}; path=/; SameSite=Lax`; } catch (e) {} }
function ckInit() { const v = lsGet("rm:consent", null); CK = v === "1"; $("ckb").hidden = v !== null; }
function ckConsent(y) { CK = y; lsSet("rm:consent", y ? "1" : "0"); ckSet("rm_consent", y ? "1" : "0", 365); $("ckb").hidden = true; accUi(); }

async function hashPw(pw, salt) {
  try {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + pw));
    return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, "0")).join("");
  } catch (e) {
    let h = 0; const s = salt + pw; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return "x" + h;
  }
}
function setAuthMode(mode) {
  AUTH_MODE = mode;
  $("tabSignIn").classList.toggle("active", mode === "login");
  $("tabSignUp").classList.toggle("active", mode === "signup");
  $("nameField").hidden = mode !== "signup";
  $("authSubmitBtn").textContent = mode === "signup" ? "Create account" : "Sign in";
  $("lmsg").textContent = "";
}
function submitAuth() { AUTH_MODE === "signup" ? doSignup() : doLogin(); }
async function doSignup() {
  const n = $("lname").value.trim(), e = $("lemail").value.trim().toLowerCase(), p = $("lpass").value;
  if (n.length < 2 || !/^\S+@\S+\.\S+$/.test(e) || p.length < 6) { $("lmsg").textContent = "Enter your full name, a valid email, and a password of 6+ characters."; return; }
  const us = lsGet("rm:users", []);
  if (us.some(u => u.email === e)) { $("lmsg").textContent = "An account with this email already exists on this device."; return; }
  const salt = Math.random().toString(36).slice(2);
  const u = { id: "u_" + Date.now().toString(36), name: n, email: e, salt, hash: await hashPw(p, salt) };
  us.push(u); lsSet("rm:users", us); startSession(u);
}
async function doLogin() {
  const e = $("lemail").value.trim().toLowerCase(), p = $("lpass").value;
  const u = lsGet("rm:users", []).find(x => x.email === e);
  if (!u || u.hash !== await hashPw(p, u.salt)) { $("lmsg").textContent = "Incorrect email or password."; return; }
  startSession(u);
}
function startSession(u) {
  ACC = { id: u.id, name: u.name, email: u.email };
  if ($("lrem").checked) { lsSet("rm:session", u.id); if (CK) ckSet("rm_session", u.id, 30); }
  else { try { sessionStorage.setItem("rm:session", u.id); } catch (e) {} }
  $("lpass").value = ""; accUi(); toast(`Welcome back, ${u.name.split(" ")[0]}`);
  const dst = NEXT && NEXT !== "login" ? NEXT : "home"; NEXT = ""; nav(dst);
}
function doLogout() {
  ACC = { id: null, name: "", email: "" };
  lsSet("rm:session", null); try { sessionStorage.removeItem("rm:session"); } catch (e) {}
  ckSet("rm_session", "", 0); accUi(); toast("Signed out");
}
function needLogin(msg) { NEXT = location.hash.slice(1) || "home"; $("lmsg").textContent = msg || ""; nav("login"); }
function accUi() {
  $("navacc").textContent = ACC.id ? ACC.name.split(" ")[0] : "Sign in";
  $("lforms").hidden = !!ACC.id;
  $("loginHeading").textContent = ACC.id ? `Account — ${ACC.name}` : "Sign in to Roomify";
  const dCnt = gd().length, qCnt = lsGet(ACC.id ? uk("quotes") : "rm:quotes", []).length;
  $("lacc").innerHTML = `
    <strong style="font-size:17px">${ACC.id ? esc(ACC.name) : "Guest session"}</strong>
    ${ACC.email ? `<span class="small mut">${esc(ACC.email)}</span>` : `<span class="small mut">Using local browser storage</span>`}
    <div class="grid-3" style="gap:10px;margin:10px 0">
      <div class="card-flat" style="padding:12px"><strong class="num" style="font-size:22px">${dCnt}</strong><div class="xs mut">Designs</div></div>
      <div class="card-flat" style="padding:12px"><strong class="num" style="font-size:22px">${WISH.size}</strong><div class="xs mut">Wishlist</div></div>
      <div class="card-flat" style="padding:12px"><strong class="num" style="font-size:22px">${qCnt}</strong><div class="xs mut">Quotes</div></div>
    </div>
    <strong class="small">Appearance</strong>
    <div class="row" style="gap:8px">
      <button class="btn btn-sm" onclick="applyTheme('light');lsSet('rm:theme','light')">Light</button>
      <button class="btn btn-sm" onclick="applyTheme('dark');lsSet('rm:theme','dark')">Dark</button>
    </div>
    <strong class="small" style="margin-top:8px">Privacy &amp; cookies</strong>
    <span class="xs mut">${CK ? "Preferences & cookies enabled." : "Essential browser storage only."} All data remains strictly on this device.</span>
    <div class="row" style="gap:8px">
      <button class="btn btn-sm" onclick="ckConsent(true)">Allow cookies</button>
      <button class="btn btn-sm" onclick="ckConsent(false)">Decline</button>
      ${ACC.id ? `<button class="btn btn-sm btn-danger" style="margin-left:auto" onclick="doLogout()">Sign out</button>` : ""}
    </div>`;
}

// Recommendations
function track(i) {
  const f = F[i]; if (!f) return;
  PF.cat[f.c] = (PF.cat[f.c] || 0) + 1;
  PF.it[f.n] = (PF.it[f.n] || 0) + 1;
  lsSet("rm:prefs", PF);
}
const REP = ["Dining Chair","Bar Stool","Garden Chair","Plant","Palm Plant","Bedside Table","Table Lamp","Floor Lamp"];
function recs(n) {
  const co = {}, pop = {};
  P.forEach(p => {
    const u = [...new Set(p[4].map(a => a[0]))];
    u.forEach(a => { pop[a] = (pop[a] || 0) + 1; u.forEach(b => { if (a !== b) { co[a] = co[a] || {}; co[a][b] = (co[a][b] || 0) + 1; } }); });
  });
  const have = new Set(D.items.map(it => F[it.f]?.n).filter(Boolean));
  return F.map(f => {
    let s = (pop[f.n] || 0) * 0.25 + (PF.cat[f.c] || 0) * 0.6 + (PF.it[f.n] || 0) * 0.4 + (f.rating - 4.2);
    have.forEach(h => { s += ((co[h] || {})[f.n] || 0) * 3; });
    if (have.has(f.n) && !REP.includes(f.n)) s = -1;
    return [f, s];
  }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
}
function rrec() {
  const e = $("rec"); if (!e) return;
  e.innerHTML = recs(5).map(f => {
    const i = F.indexOf(f);
    return `<button class="rail-item" onclick="add(${i});rp()"><span class="rail-thumb">${ic(f.s, f.col)}</span><span class="rail-name">${esc(f.n)}</span><span class="rail-price">${fmtMoney(f.p)}</span></button>`;
  }).join("");
}

/* =========================================================
   BOOT
   ========================================================= */
(function boot() {
  const savedTheme = lsGet("rm:theme", null);
  if (savedTheme) applyTheme(savedTheme);
  else if (matchMedia("(prefers-color-scheme: dark)").matches) applyTheme("dark");

  const sid = lsGet("rm:session", null) || (() => { try { return sessionStorage.getItem("rm:session"); } catch (e) { return null; } })();
  if (sid) {
    const u = lsGet("rm:users", []).find(x => x.id === sid);
    if (u) ACC = { id: u.id, name: u.name, email: u.email };
  }

  $("ths").innerHTML = Object.keys(T).map(k => `<button class="btn btn-sm" onclick="th('${k}')">${k}</button>`).join("");
  $("fam").innerHTML = FAM.map(([n, h]) => `<button class="dot" style="background:${h}" title="${n}" aria-label="${n}" onclick="$('cc').value='${h}';updatePaintLab()"></button>`).join("");
  $("hat").innerHTML = Object.keys(HR).map(t => `<option>${esc(t)}</option>`).join("");
  $("fcat").innerHTML = `<option value="">All furniture</option>` + [...new Set(F.map(f => f.c))].map(c => `<option>${esc(c)}</option>`).join("");
  $("fadd").innerHTML = FG.map((g, gi) => `<strong class="xs mut" style="text-transform:uppercase;letter-spacing:.08em">${esc(g)}</strong><div class="row" style="gap:5px">${FX.filter(a => a[4] === gi).map(a => `<button class="btn btn-sm" onclick="fadd('${a[0]}')">+ ${esc(a[1])}</button>`).join("")}</div>`).join("");

  initCatalogControls();
  renderPlannerRail();
  ckInit();
  accUi();
  addEventListener("hashchange", go);
  go();
})();
