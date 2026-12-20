// ==================== 基本設定 ====================
const ADMIN_PASS = "dive";
const REACTION_STAMPS = ["👍", "😂", "🎉", "🙏", "😭", "😅", "😱", "😇", "🔥", "🧡", "🤔", "💤"];

function toggleTheme() {
  document.body.classList.toggle("light");
  localStorage.setItem("realms_theme", document.body.classList.contains("light") ? "light" : "dark");
}
if (localStorage.getItem("realms_theme") === "light") {
  document.body.classList.add("light");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.innerText = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

function copyText(text) {
  if (!text || text.includes("-")) return;
  navigator.clipboard.writeText(text);
  showToast("コピーしました: " + text);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==================== リアルタイム時計 ====================
function updateClock() {
  const now = new Date();
  const cEl = document.getElementById("liveClock");
  const dEl = document.getElementById("liveDate");
  if (cEl) {
    cEl.innerText = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  }
  if (dEl) {
    const w = ["日", "月", "火", "水", "木", "金", "土"][now.getDay()];
    dEl.innerText = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} (${w})`;
  }
}
setInterval(updateClock, 1000);

// ==================== サイドバー制御 ====================
function toggleSidebar() {
  document.getElementById("sidebar")?.classList.toggle("open");
  document.getElementById("sidebarOverlay")?.classList.toggle("open");
}

function closeSidebar() {
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebarOverlay")?.classList.remove("open");
}

// ==================== 時間帯別ウェルカムセリフ ====================
const defaultGreetings = {
  morning: "おはようございます、{name}さん！今日も良いマイクラ日和を。",
  afternoon: "こんにちは、{name}さん！建築や探索の進捗はどうですか？",
  evening: "こんばんは、{name}さん！今夜は誰かと合流できそうですか？",
  night: "お疲れさまです、{name}さん！深夜のマイクラは寝落ち注意です。"
};
let greetings = JSON.parse(localStorage.getItem("realms_greetings") || "null") || defaultGreetings;

function updateWelcomeBanner() {
  const hour = new Date().getHours();
  let template = greetings.afternoon;
  if (hour >= 5 && hour < 11) template = greetings.morning;
  else if (hour >= 11 && hour < 17) template = greetings.afternoon;
  else if (hour >= 17 && hour < 23) template = greetings.evening;
  else template = greetings.night;

  const dispName = playerName || "ゲスト";
  const wEl = document.getElementById("welcomeGreeting");
  const sEl = document.getElementById("sidebarPlayerInfo");
  if (wEl) wEl.innerText = template.replace(/\{name\}/g, dispName);
  if (sEl) sEl.innerText = `ログイン中: ${dispName}`;
}

// ==================== プレイヤー名記憶 ＆ メンバー自動登録 ====================
let playerName = localStorage.getItem("realms_player_name") || "";
let members = JSON.parse(localStorage.getItem("realms_members") || "[]");

function ensureMemberExists(name) {
  if (!name) return;
  if (!members.find(m => m.name === name)) {
    members.push({ id: String(Date.now()), name: name, mcId: "-", specialty: "未設定", bio: "" });
    localStorage.setItem("realms_members", JSON.stringify(members));
  }
}

function saveInitialPlayerName() {
  const input = document.getElementById("modalNameInput");
  const val = input ? input.value.trim() : "";
  if (!val) { alert("名前を入力してください(変更可)"); return; }
  playerName = val;
  localStorage.setItem("realms_player_name", playerName);
  ensureMemberExists(playerName);
  document.getElementById("nameModal")?.classList.remove("open");
  refreshAllUI();
  showToast("プレイヤー名を登録しました");
}

function loadSettingsForm() {
  const nEl = document.getElementById("setPlayerName");
  if (!nEl) return;
  nEl.value = playerName;
  const me = members.find(m => m.name === playerName);
  document.getElementById("setMcId").value = me && me.mcId !== "-" ? me.mcId : "";
  document.getElementById("setSpecialty").value = me && me.specialty !== "未設定" ? me.specialty : "";
  document.getElementById("setBio").value = me ? me.bio : "";
}

function updatePlayerNameFromSettings() {
  const newName = document.getElementById("setPlayerName").value.trim();
  if (!newName) { alert("プレイヤー名を入力してください"); return; }
  const oldName = playerName;
  const me = members.find(m => m.name === oldName);
  if (me) {
    me.name = newName;
    localStorage.setItem("realms_members", JSON.stringify(members));
  } else {
    ensureMemberExists(newName);
  }
  playerName = newName;
  localStorage.setItem("realms_player_name", playerName);
  refreshAllUI();
  showToast("プレイヤー名を変更しました");
}

function saveMyProfile() {
  if (!playerName) return;
  ensureMemberExists(playerName);
  const me = members.find(m => m.name === playerName);
  if (me) {
    me.mcId = document.getElementById("setMcId").value.trim() || "-";
    me.specialty = document.getElementById("setSpecialty").value.trim() || "未設定";
    me.bio = document.getElementById("setBio").value.trim();
    localStorage.setItem("realms_members", JSON.stringify(members));
    renderMembers();
    showToast("プロフィールを保存しました");
  }
}

if (!playerName) {
  window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("nameModal")?.classList.add("open");
  });
} else {
  ensureMemberExists(playerName);
}

// ==================== ページ切り替え ＆ 未読バッジ ====================
let currentPage = "home";

function goPage(page) {
  closeSidebar();
  currentPage = page;
  document.querySelectorAll(".page").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".sidebar-nav button").forEach(btn => btn.classList.remove("active"));

  document.getElementById("page-" + page)?.classList.add("active");
  document.getElementById("side-" + page)?.classList.add("active");

  if (page === "news") localStorage.setItem("realms_seen_news", String(notices.length));
  else if (page === "chat") {
    localStorage.setItem("realms_seen_chat", String(chats.length));
    setupChatUI();
    renderChats();
  } else if (page === "settings") loadSettingsForm();
  else if (page === "consult") renderConsultPage();

  updateUnreadBadges();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateUnreadBadges() {
  const seenNews = parseInt(localStorage.getItem("realms_seen_news") || "0", 10);
  const seenChat = parseInt(localStorage.getItem("realms_seen_chat") || "0", 10);
  const hasUnreadNews = notices.length > seenNews && currentPage !== "news";
  const hasUnreadChat = chats.length > seenChat && currentPage !== "chat";

  document.getElementById("badgeNews")?.classList.toggle("show", hasUnreadNews);
  document.getElementById("homeBadgeNews")?.classList.toggle("show", hasUnreadNews);
  document.getElementById("badgeChat")?.classList.toggle("show", hasUnreadChat);
  document.getElementById("homeBadgeChat")?.classList.toggle("show", hasUnreadChat);
  document.getElementById("hamburgerDot")?.classList.toggle("show", hasUnreadNews || hasUnreadChat);
}

// ==================== 運営管理ページ ====================
let isAdminDevice = localStorage.getItem("realms_is_admin") === "true";

function openAdminPage() {
  const pass = prompt("運営管理ページのパスワードを入力してください");
  if (pass === null) return;
  if (pass !== ADMIN_PASS) { alert("パスワードが違います"); return; }
  isAdminDevice = true;
  localStorage.setItem("realms_is_admin", "true");

  document.getElementById("adminRuleInput").value = rulesText;
  document.getElementById("adminLineUrl").value = lineUrl;
  document.getElementById("greetMorning").value = greetings.morning;
  document.getElementById("greetAfternoon").value = greetings.afternoon;
  document.getElementById("greetEvening").value = greetings.evening;
  document.getElementById("greetNight").value = greetings.night;
  renderAdminNotices();
  renderAdminEvents();
  renderAdminConsults();
  renderAdminMembers();
  goPage("admin");
}

// ==================== LINE通話URL ====================
let lineUrl = localStorage.getItem("realms_line_url") || "";

function openLineCall(e) {
  e.preventDefault();
  if (!lineUrl) {
    alert("LINE通話のURLがまだ設定されていません。画面一番下の「運営管理」から登録してください。");
    return;
  }
  window.open(lineUrl, "_blank");
}

function adminSaveLineUrl() {
  lineUrl = document.getElementById("adminLineUrl").value.trim();
  localStorage.setItem("realms_line_url", lineUrl);
  showToast("LINE通話URLを保存しました");
}

// ==================== お知らせ・ルール ====================
let notices = JSON.parse(localStorage.getItem("realms_notices") || "null") || [
  { date: "2026/12/19", text: "Realms専用ポータルを公開しました。予定の登録や座標共有に使ってください。" }
];
let rulesText = localStorage.getItem("realms_rules") ||
  "・他の人のチェストや建築物は許可なく触らない・壊さない\n・クリーパー等の爆破跡は気づいた人が修復する\n・夜はできるだけベッドで寝る";

function renderNotices() {
  const wrap = document.getElementById("noticeList");
  if (wrap) {
    wrap.innerHTML = notices.map(n => `
      <div class="notice-item"><div><div class="notice-meta">${escapeHtml(n.date)}</div><div class="notice-body">${escapeHtml(n.text)}</div></div></div>
    `).join("");
  }
  const homeWrap = document.getElementById("homeNoticePreview");
  if (homeWrap) {
    homeWrap.innerHTML = notices.slice(0, 2).map(n => `
      <div class="notice-item"><div><div class="notice-meta">${escapeHtml(n.date)}</div><div class="notice-body">${escapeHtml(n.text)}</div></div></div>
    `).join("");
  }
  const rEl = document.getElementById("ruleDisplay");
  if (rEl) rEl.innerText = rulesText;
  updateUnreadBadges();
}

function renderAdminNotices() {
  const wrap = document.getElementById("adminNoticeList");
  if (!wrap) return;
  wrap.innerHTML = notices.map((n, idx) => `
    <div class="notice-item">
      <div><div class="notice-meta">${escapeHtml(n.date)}</div><div class="notice-body">${escapeHtml(n.text)}</div></div>
      <button class="btn-del" onclick="adminDeleteNotice(${idx})">削除</button>
    </div>
  `).join("");
}

function adminAddNotice() {
  const text = document.getElementById("adminNoticeInput").value.trim();
  if (!text) return;
  const now = new Date();
  notices.unshift({ date: `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()}`, text });
  localStorage.setItem("realms_notices", JSON.stringify(notices));
  document.getElementById("adminNoticeInput").value = "";
  renderNotices();
  renderAdminNotices();
  showToast("お知らせを投稿しました");
}

function adminDeleteNotice(idx) {
  if (!confirm("削除しますか？")) return;
  notices.splice(idx, 1);
  localStorage.setItem("realms_notices", JSON.stringify(notices));
  renderNotices();
  renderAdminNotices();
}

function adminSaveRules() {
  rulesText = document.getElementById("adminRuleInput").value.trim();
  localStorage.setItem("realms_rules", rulesText);
  renderNotices();
  showToast("ルールを保存しました");
}

function adminSaveGreetings() {
  greetings = {
    morning: document.getElementById("greetMorning").value.trim() || defaultGreetings.morning,
    afternoon: document.getElementById("greetAfternoon").value.trim() || defaultGreetings.afternoon,
    evening: document.getElementById("greetEvening").value.trim() || defaultGreetings.evening,
    night: document.getElementById("greetNight").value.trim() || defaultGreetings.night
  };
  localStorage.setItem("realms_greetings", JSON.stringify(greetings));
  updateWelcomeBanner();
  showToast("ウェルカムセリフを保存しました");
}

// ==================== イベント一覧 ====================
let events = JSON.parse(localStorage.getItem("realms_events") || "[]");

function renderEvents() {
  const wrap = document.getElementById("homeEventList");
  if (!wrap) return;
  wrap.innerHTML = events.length === 0
    ? `<p class="note-small">現在予定されているイベントはありません。</p>`
    : events.map(ev => `<div class="event-item"><div><span class="tag">${escapeHtml(ev.date)}</span><strong style="margin-left:8px;">${escapeHtml(ev.title)}</strong>${ev.desc ? `<div class="note-small">${escapeHtml(ev.desc)}</div>` : ""}</div></div>`).join("");
}

function renderAdminEvents() {
  const wrap = document.getElementById("adminEventList");
  if (!wrap) return;
  wrap.innerHTML = events.map((ev, idx) => `
    <div class="event-item">
      <div><span class="tag">${escapeHtml(ev.date)}</span><strong style="margin-left:8px;">${escapeHtml(ev.title)}</strong></div>
      <button class="btn-del" onclick="adminDeleteEvent(${idx})">削除</button>
    </div>
  `).join("");
}

function adminAddEvent() {
  const date = document.getElementById("adminEventDate").value.trim();
  const title = document.getElementById("adminEventTitle").value.trim();
  const desc = document.getElementById("adminEventDesc").value.trim();
  if (!date || !title) { alert("日時とイベント名を入力してください"); return; }
  events.push({ date, title, desc });
  localStorage.setItem("realms_events", JSON.stringify(events));
  document.getElementById("adminEventDate").value = "";
  document.getElementById("adminEventTitle").value = "";
  document.getElementById("adminEventDesc").value = "";
  renderEvents();
  renderAdminEvents();
  showToast("イベントを追加しました");
}

function adminDeleteEvent(idx) {
  events.splice(idx, 1);
  localStorage.setItem("realms_events", JSON.stringify(events));
  renderEvents();
  renderAdminEvents();
}

// ==================== オンライン状況 ====================
let onlineStatuses = JSON.parse(localStorage.getItem("realms_online_statuses") || "{}");

function setMyOnlineStatus(status) {
  const user = playerName || "ゲスト";
  if (status === "offline") {
    delete onlineStatuses[user];
    showToast("オフラインにしました");
  } else {
    const now = new Date();
    const t = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    onlineStatuses[user] = { status, time: t };
    showToast("オンライン状況を更新しました");
  }
  localStorage.setItem("realms_online_statuses", JSON.stringify(onlineStatuses));
  renderOnlineStatus();
}

function renderOnlineStatus() {
  const wrap = document.getElementById("onlineMemberList");
  if (!wrap) return;
  const entries = Object.entries(onlineStatuses);
  if (entries.length === 0) {
    wrap.innerHTML = `<p class="note-small" style="margin-bottom:6px;">現在オンライン表示中のメンバーはいません。</p>`;
    return;
  }
  const labels = {
    online: { text: "Realmsイン中", cls: "st-online" },
    recruit: { text: "通話・遊び募集中", cls: "st-recruit" },
    soon: { text: "これから入る", cls: "st-soon" }
  };
  wrap.innerHTML = entries.map(([name, info]) => {
    const meta = labels[info.status] || labels.online;
    return `<div class="online-pill"><span class="status-dot ${meta.cls}"></span><strong>${escapeHtml(name)}</strong><span class="note-small" style="margin:0;">${meta.text} (${escapeHtml(info.time)})</span></div>`;
  }).join("");
}

// ==================== みんなの予定・ログイン表 ====================
let schedules = JSON.parse(localStorage.getItem("realms_schedules") || "[]");
let selectedDateKey = "";

function getNext7Days() {
  const days = [];
  const weekNames = ["日", "月", "火", "水", "木", "金", "土"];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const label = i === 0 ? `今日(${d.getMonth() + 1}/${d.getDate()})` :
                  i === 1 ? `明日(${d.getMonth() + 1}/${d.getDate()})` :
                  `${d.getMonth() + 1}/${d.getDate()}(${weekNames[d.getDay()]})`;
    days.push({ key, label });
  }
  return days;
}

function initScheduleTabs() {
  const days = getNext7Days();
  if (!selectedDateKey) selectedDateKey = days[0].key;
  const wrap = document.getElementById("schedDateTabs");
  if (!wrap) return;
  wrap.innerHTML = "";
  days.forEach(d => {
    const div = document.createElement("div");
    div.className = "chip" + (d.key === selectedDateKey ? " selected" : "");
    div.innerText = d.label;
    div.onclick = () => { selectedDateKey = d.key; initScheduleTabs(); renderSchedules(); };
    wrap.appendChild(div);
  });
}

function toggleChip(el) { el.classList.toggle("selected"); }

function renderSchedules() {
  const wrap = document.getElementById("schedList");
  if (!wrap) return;
  const list = schedules.filter(s => s.dateKey === selectedDateKey);
  if (list.length === 0) {
    wrap.innerHTML = `<p class="note-small" style="margin-bottom:8px;">この日の予定はまだ登録されていません。</p>`;
    return;
  }
  wrap.innerHTML = list.map(s => `
    <div class="sched-item">
      <div>
        <strong>${escapeHtml(s.user)}</strong>
        ${s.memo ? `<span class="note-small" style="margin-left:8px;">${escapeHtml(s.memo)}</span>` : ""}
        <div class="sched-tags">${(s.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}</div>
      </div>
      ${s.user === playerName ? `<button class="btn-del" onclick="deleteSchedule('${s.id}')">削除</button>` : ""}
    </div>
  `).join("");
}

function addSchedule() {
  const user = playerName || "ゲスト";
  const times = Array.from(document.querySelectorAll("#timeChips .chip.selected")).map(el => el.innerText);
  const modes = Array.from(document.querySelectorAll("#modeChips .chip.selected")).map(el => el.innerText);
  const memo = document.getElementById("schedMemo").value.trim();
  const tags = [...times, ...modes];
  if (tags.length === 0 && !memo) { alert("時間帯か遊び方を1つ以上タップしてください"); return; }
  schedules.push({ id: String(Date.now()), dateKey: selectedDateKey, user, tags, memo });
  localStorage.setItem("realms_schedules", JSON.stringify(schedules));
  document.querySelectorAll("#timeChips .chip, #modeChips .chip").forEach(el => el.classList.remove("selected"));
  document.getElementById("schedMemo").value = "";
  renderSchedules();
  showToast("予定を登録しました");
}

function deleteSchedule(id) {
  schedules = schedules.filter(s => s.id !== id);
  localStorage.setItem("realms_schedules", JSON.stringify(schedules));
  renderSchedules();
}

// ==================== メンバー一覧 ====================
function renderMembers() {
  const grid = document.getElementById("memberGrid");
  if (!grid) return;
  grid.innerHTML = members.length === 0
    ? `<p class="note-small">登録メンバーはまだいません。</p>`
    : members.map(m => `
      <div class="member-card">
        <div><strong>${escapeHtml(m.name)}</strong> <span class="tag">${escapeHtml(m.specialty || "未設定")}</span></div>
        <div class="note-small">ID: ${escapeHtml(m.mcId || "-")}</div>
        ${m.bio ? `<div class="note-small">${escapeHtml(m.bio)}</div>` : ""}
      </div>
    `).join("");
}

function renderAdminMembers() {
  const wrap = document.getElementById("adminMemberList");
  if (!wrap) return;
  wrap.innerHTML = members.map((m, idx) => `
    <div class="sched-item">
      <div style="flex:1;"><strong>${escapeHtml(m.name)}</strong>（ID: ${escapeHtml(m.mcId)} / 得意: ${escapeHtml(m.specialty)}）</div>
      <button class="btn-del" onclick="adminDeleteMember(${idx})">削除</button>
    </div>
  `).join("");
}

function adminDeleteMember(idx) {
  if (!confirm("削除しますか？")) return;
  members.splice(idx, 1);
  localStorage.setItem("realms_members", JSON.stringify(members));
  renderMembers();
  renderAdminMembers();
}

// ==================== 座標共有 ＆ 自己ピン留め ====================
let coords = JSON.parse(localStorage.getItem("realms_coords") || "null") || [
  { id: "c1", world: "現世", name: "初期スポーン拠点", pos: "X: 0, Y: 64, Z: 0" }
];
let pinnedIds = JSON.parse(localStorage.getItem("realms_pinned_coords") || '["c1"]');

function renderHomePins() {
  const wrap = document.getElementById("homePinSlots");
  if (!wrap) return;
  wrap.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const item = coords.find(c => c.id === pinnedIds[i]);
    const div = document.createElement("div");
    div.className = "pin-slot";
    div.innerHTML = item
      ? `<div><div style="font-weight:bold;font-size:0.86rem;">[${escapeHtml(item.world)}] ${escapeHtml(item.name)}</div><div class="note-small">${escapeHtml(item.pos)}</div></div><div style="display:flex;gap:4px;"><button class="btn-sub" onclick="copyText('${escapeHtml(item.pos)}')">コピー</button><button class="btn-del" onclick="togglePin('${item.id}')">解除</button></div>`
      : `<span class="note-small">空き枠（座標共有からピン留め可能）</span>`;
    wrap.appendChild(div);
  }
}

function togglePin(id) {
  const idx = pinnedIds.indexOf(id);
  if (idx >= 0) pinnedIds.splice(idx, 1);
  else {
    if (pinnedIds.length >= 3) { alert("最大3枠までです"); return; }
    pinnedIds.push(id);
  }
  localStorage.setItem("realms_pinned_coords", JSON.stringify(pinnedIds));
  renderHomePins();
  renderCoords();
}

function renderCoords() {
  const tbody = document.getElementById("coordBody");
  if (!tbody) return;
  const q = (document.getElementById("searchCoord")?.value || "").toLowerCase();
  const sort = document.getElementById("sortCoord")?.value || "newest";
  let list = coords.filter(c => !q || c.name.toLowerCase().includes(q) || c.world.toLowerCase().includes(q) || c.pos.toLowerCase().includes(q));
  if (sort === "oldest") list = [...list].reverse();
  else if (sort === "world") list = [...list].sort((a, b) => a.world.localeCompare(b.world, "ja"));
  else if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "ja"));

  tbody.innerHTML = list.map(c => `
    <tr>
      <td>${escapeHtml(c.world)}</td>
      <td>${escapeHtml(c.name)}</td>
      <td>${escapeHtml(c.pos)}</td>
      <td>
        <button class="btn-sub" onclick="copyText('${escapeHtml(c.pos)}')">コピー</button>
        <button class="btn-sub" onclick="togglePin('${c.id}')">${pinnedIds.includes(c.id) ? "ピン解除" : "ホーム固定"}</button>
        <button class="btn-del" onclick="deleteCoord('${c.id}')">削除</button>
      </td>
    </tr>
  `).join("");
}

function addCoord() {
  const world = document.getElementById("coordWorld").value;
  const name = document.getElementById("coordName").value.trim();
  const pos = document.getElementById("coordPos").value.trim();
  if (!name || !pos) return;
  coords.unshift({ id: String(Date.now()), world, name, pos });
  localStorage.setItem("realms_coords", JSON.stringify(coords));
  document.getElementById("coordName").value = "";
  document.getElementById("coordPos").value = "";
  renderCoords();
  showToast("座標を追加しました");
}

function deleteCoord(id) {
  if (!confirm("削除しますか？")) return;
  coords = coords.filter(c => c.id !== id);
  pinnedIds = pinnedIds.filter(pid => pid !== id);
  localStorage.setItem("realms_coords", JSON.stringify(coords));
  localStorage.setItem("realms_pinned_coords", JSON.stringify(pinnedIds));
  renderCoords();
  renderHomePins();
}

// ==================== やりたいことリスト ====================
let wishes = JSON.parse(localStorage.getItem("realms_wishes") || "[]");

function renderWishes() {
  const wrap = document.getElementById("wishList");
  if (!wrap) return;
  const q = (document.getElementById("searchWish")?.value || "").toLowerCase();
  const sort = document.getElementById("sortWish")?.value || "newest";
  const me = playerName || "ゲスト";
  let list = wishes.filter(w => !q || w.title.toLowerCase().includes(q));
  if (sort === "yes") list = [...list].sort((a, b) => (b.yes?.length || 0) - (a.yes?.length || 0));
  else if (sort === "help") list = [...list].sort((a, b) => (b.help?.length || 0) - (a.help?.length || 0));

  wrap.innerHTML = list.length === 0 ? `<p class="note-small">提案はありません。</p>` : list.map(w => {
    const yesList = w.yes || [], helpList = w.help || [], noList = w.no || [];
    return `
      <div class="wish-item">
        <div style="display:flex;justify-content:space-between;">
          <div><strong>${escapeHtml(w.title)}</strong> <span class="note-small">提案: ${escapeHtml(w.author)}</span></div>
          <button class="btn-del" onclick="deleteWish('${w.id}')">削除</button>
        </div>
        <div class="vote-bar">
          <button class="vote-btn ${yesList.includes(me) ? "voted-yes" : ""}" onclick="voteWish('${w.id}', 'yes')">賛成 (${yesList.length})</button>
          <button class="vote-btn ${helpList.includes(me) ? "voted-help" : ""}" onclick="voteWish('${w.id}', 'help')">手伝える！ (${helpList.length})</button>
          <button class="vote-btn ${noList.includes(me) ? "voted-no" : ""}" onclick="voteWish('${w.id}', 'no')">反対 (${noList.length})</button>
        </div>
      </div>
    `;
  }).join("");
}

function addWish() {
  const title = document.getElementById("wishTitle").value.trim();
  if (!title) return;
  wishes.unshift({ id: String(Date.now()), title, author: playerName || "ゲスト", yes: [], help: [], no: [] });
  localStorage.setItem("realms_wishes", JSON.stringify(wishes));
  document.getElementById("wishTitle").value = "";
  renderWishes();
  showToast("提案を追加しました");
}

function voteWish(id, type) {
  const me = playerName || "ゲスト";
  const w = wishes.find(item => item.id === id);
  if (!w) return;
  w.yes = w.yes || []; w.help = w.help || []; w.no = w.no || [];
  const already = w[type].includes(me);
  w.yes = w.yes.filter(u => u !== me);
  w.help = w.help.filter(u => u !== me);
  w.no = w.no.filter(u => u !== me);
  if (!already) w[type].push(me);
  localStorage.setItem("realms_wishes", JSON.stringify(wishes));
  renderWishes();
}

function deleteWish(id) {
  if (!confirm("削除しますか？")) return;
  wishes = wishes.filter(w => w.id !== id);
  localStorage.setItem("realms_wishes", JSON.stringify(wishes));
  renderWishes();
}

// ==================== 質問掲示板（Q&A） ====================
let questions = JSON.parse(localStorage.getItem("realms_questions") || "[]");

function addQuestion() {
  const body = document.getElementById("qaQuestionInput").value.trim();
  if (!body) return;
  const now = new Date();
  const time = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  questions.unshift({ id: String(Date.now()), author: playerName || "ゲスト", body, time, solved: false, answers: [] });
  localStorage.setItem("realms_questions", JSON.stringify(questions));
  document.getElementById("qaQuestionInput").value = "";
  renderQaList();
  showToast("質問を投稿しました");
}

function addAnswer(qid) {
  const input = document.getElementById("qaAns-" + qid);
  const body = input ? input.value.trim() : "";
  if (!body) return;
  const q = questions.find(item => item.id === qid);
  if (!q) return;
  q.answers = q.answers || [];
  q.answers.push({ author: playerName || "ゲスト", body });
  localStorage.setItem("realms_questions", JSON.stringify(questions));
  renderQaList();
}

function toggleSolved(qid) {
  const q = questions.find(item => item.id === qid);
  if (!q) return;
  q.solved = !q.solved;
  localStorage.setItem("realms_questions", JSON.stringify(questions));
  renderQaList();
}

function renderQaList() {
  const wrap = document.getElementById("qaList");
  if (!wrap) return;
  const qText = (document.getElementById("searchQa")?.value || "").toLowerCase();
  const status = document.getElementById("filterQaStatus")?.value || "all";
  const list = questions.filter(q => {
    if (status === "open" && q.solved) return false;
    if (status === "solved" && !q.solved) return false;
    return !qText || q.body.toLowerCase().includes(qText);
  });
  wrap.innerHTML = list.length === 0 ? `<p class="note-small">質問はありません。</p>` : list.map(q => `
    <div class="qa-item">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div><span class="tag">${q.solved ? "解決済み" : "回答募集中"}</span> <strong>${escapeHtml(q.author)}</strong> <span class="note-small">${escapeHtml(q.time)}</span></div>
        <button class="btn-sub" onclick="toggleSolved('${q.id}')">${q.solved ? "未解決に戻す" : "解決済みにする"}</button>
      </div>
      <div class="notice-body" style="margin-top:6px;">${escapeHtml(q.body)}</div>
      ${(q.answers || []).map(a => `<div class="qa-answer"><strong>${escapeHtml(a.author)}</strong>: ${escapeHtml(a.body)}</div>`).join("")}
      <div class="form-row" style="margin-top:8px;margin-bottom:0;">
        <input type="text" id="qaAns-${q.id}" placeholder="回答を書く..." />
        <button class="btn-sub" onclick="addAnswer('${q.id}')">回答</button>
      </div>
    </div>
  `).join("");
}

// ==================== チャット（全体・個人DM切替＋リプライ＋スタンプ） ====================
let chats = JSON.parse(localStorage.getItem("realms_chats") || "null") || [
  { id: "m1", to: "ALL", user: "システム", time: "初期", text: "文章の削除には多少のラグが生じます", replyTo: null, reactions: {} }
];
let chatMode = "ALL";
let dmTargetUser = "";
let replyingTo = null;
let openPickerMsgId = null;

function setupChatUI() {
  const head = document.querySelector("#page-chat .card-head");
  if (!head) return;
  head.innerHTML = `
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
      <button class="${chatMode === "ALL" ? "btn-primary" : "btn-sub"}" onclick="setChatMode('ALL')">全体チャット</button>
      <button class="${chatMode === "DM" ? "btn-primary" : "btn-sub"}" onclick="setChatMode('DM')">個人チャット</button>
    </div>
    <div style="display:${chatMode === "DM" ? "flex" : "none"};align-items:center;gap:6px;flex-wrap:wrap;">
      <span class="note-small" style="margin:0;">送信先:</span>
      <select id="dmMemberSelect" onchange="dmTargetUser=this.value;renderChats();" style="min-width:120px;padding:5px 8px;"></select>
      <input type="text" id="dmCustomInput" placeholder="または相手名入力" value="${escapeHtml(dmTargetUser)}" oninput="dmTargetUser=this.value.trim();renderChats();" style="min-width:120px;padding:5px 8px;" />
    </div>
  `;
  const sel = document.getElementById("dmMemberSelect");
  if (sel) {
    sel.innerHTML = `<option value="">-- 相手を選択 --</option>` + members.filter(m => m.name !== playerName).map(m => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)}</option>`).join("");
    if (dmTargetUser) sel.value = dmTargetUser;
  }
}

function setChatMode(mode) { chatMode = mode; cancelReply(); openPickerMsgId = null; setupChatUI(); renderChats(); }
function startReply(id) {
  const t = chats.find(c => c.id === id);
  if (!t) return;
  replyingTo = { user: t.user, text: t.text };
  document.getElementById("replyPreviewText").innerText = `返信 (${t.user}): ${t.text.slice(0, 28)}`;
  document.getElementById("replyBanner").classList.add("open");
  document.getElementById("chatInput").focus();
}
function cancelReply() { replyingTo = null; document.getElementById("replyBanner")?.classList.remove("open"); }
function toggleStampPicker(id) { openPickerMsgId = openPickerMsgId === id ? null : id; renderChats(); }
function toggleReaction(id, st) {
  const me = playerName || "ゲスト";
  const m = chats.find(c => c.id === id);
  if (!m) return;
  m.reactions = m.reactions || {};
  m.reactions[st] = m.reactions[st] || [];
  const idx = m.reactions[st].indexOf(me);
  if (idx >= 0) m.reactions[st].splice(idx, 1); else m.reactions[st].push(me);
  if (m.reactions[st].length === 0) delete m.reactions[st];
  openPickerMsgId = null;
  localStorage.setItem("realms_chats", JSON.stringify(chats));
  renderChats();
}

function renderChats() {
  const box = document.getElementById("chatBox");
  if (!box) return;
  const q = (document.getElementById("searchChat")?.value || "").toLowerCase();
  const me = playerName || "ゲスト";
  if (chatMode === "DM" && !dmTargetUser) {
    box.innerHTML = `<p class="note-small">上の「送信先」から相手を選択（または名前入力）してください。</p>`;
    return;
  }
  const visible = chats.filter(c => {
    const match = chatMode === "ALL" ? (!c.to || c.to === "ALL") : ((c.user === me && c.to === dmTargetUser) || (c.user === dmTargetUser && c.to === me));
    return match && (!q || c.text.toLowerCase().includes(q) || c.user.toLowerCase().includes(q));
  });
  box.innerHTML = visible.map(c => {
    const reacts = c.reactions || {};
    const reactHtml = Object.keys(reacts).map(st => `<button type="button" class="react-pill${reacts[st].includes(me) ? " mine" : ""}" onclick="toggleReaction('${c.id}','${st}')">${st}${reacts[st].length}</button>`).join("");
    return `
      <div class="chat-msg${c.user === me ? " me" : ""}">
        <div style="display:flex;justify-content:space-between;gap:8px;font-size:0.72rem;color:var(--muted);">
          <span><strong>${escapeHtml(c.user)}</strong> ${c.time}</span>
          <span>
            <button type="button" class="mini-btn" onclick="toggleStampPicker('${c.id}')">☺</button>
            <button type="button" class="mini-btn" onclick="startReply('${c.id}')">↩</button>
          </span>
        </div>
        ${c.replyTo ? `<div class="reply-quote">↩ ${escapeHtml(c.replyTo.user)}: ${escapeHtml(c.replyTo.text)}</div>` : ""}
        <div class="chat-text">${escapeHtml(c.text)}</div>
        ${reactHtml ? `<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:3px;">${reactHtml}</div>` : ""}
        <div class="stamp-picker${openPickerMsgId === c.id ? " open" : ""}">
          ${REACTION_STAMPS.map(st => `<button type="button" onclick="toggleReaction('${c.id}','${st}')">${st}</button>`).join("")}
        </div>
      </div>
    `;
  }).join("");
  box.scrollTop = box.scrollHeight;
}

function sendChat() {
  const user = playerName || "ゲスト";
  const text = document.getElementById("chatInput").value.trim();
  if (!text) return;
  if (chatMode === "DM" && !dmTargetUser) { alert("送信先を選択してください"); return; }
  const now = new Date();
  const time = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  chats.push({ id: String(Date.now()), to: chatMode === "ALL" ? "ALL" : dmTargetUser, user, time, text, replyTo: replyingTo, reactions: {} });
  localStorage.setItem("realms_chats", JSON.stringify(chats));
  localStorage.setItem("realms_seen_chat", String(chats.length));
  document.getElementById("chatInput").value = "";
  cancelReply();
  renderChats();
}

// ==================== 鯖主に相談 ====================
let consults = JSON.parse(localStorage.getItem("realms_consults") || "[]");

function renderConsultPage() {
  const page = document.getElementById("page-consult");
  if (!page) return;
  if (isAdminDevice) {
    page.innerHTML = `<button class="back-btn" onclick="goPage('home')">← ホームに戻る</button><div class="card"><h2>鯖主に相談（受信ボックス）</h2><div id="consultAdminThreadList"></div></div>`;
    renderConsultThreadsTo("consultAdminThreadList");
    return;
  }
  const me = playerName || "ゲスト";
  const mine = consults.filter(c => c.threadUser === me);
  page.innerHTML = `
    <button class="back-btn" onclick="goPage('home')">← ホームに戻る</button>
    <div class="card">
      <h2>鯖主に相談</h2>
      <div class="chat-box" style="height:260px;">${mine.map(c => `<div class="chat-msg${c.sender === me ? " me" : ""}"><div class="notice-meta">${escapeHtml(c.sender)} ${c.time}</div><div class="chat-text">${escapeHtml(c.text)}</div></div>`).join("")}</div>
      <div class="form-row"><input type="text" id="consultInput" placeholder="相談内容を入力..." /><button class="btn-primary" onclick="sendConsult()">送信</button></div>
    </div>
  `;
}

function sendConsult() {
  const me = playerName || "ゲスト";
  const text = document.getElementById("consultInput").value.trim();
  if (!text) return;
  const now = new Date();
  consults.push({ id: String(Date.now()), threadUser: me, sender: me, time: `${now.getMonth() + 1}/${now.getDate()} ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`, text });
  localStorage.setItem("realms_consults", JSON.stringify(consults));
  renderConsultPage();
}

function renderConsultThreadsTo(cid) {
  const wrap = document.getElementById(cid);
  if (!wrap) return;
  const users = [...new Set(consults.map(c => c.threadUser))];
  wrap.innerHTML = users.length === 0 ? `<p class="note-small">相談はありません。</p>` : users.map(u => {
    const thread = consults.filter(c => c.threadUser === u);
    return `<div class="wish-item"><strong>相談者: ${escapeHtml(u)}</strong><div>${thread.map(m => `<div class="note-small">${escapeHtml(m.sender)}: ${escapeHtml(m.text)}</div>`).join("")}</div><div class="form-row" style="margin-top:6px;"><input type="text" id="rep-${cid}-${escapeHtml(u)}" placeholder="返信..." /><button class="btn-primary" onclick="adminReplyConsult('${cid}','${escapeHtml(u)}')">返信</button></div></div>`;
  }).join("");
}

function renderAdminConsults() { renderConsultThreadsTo("adminConsultList"); }
function adminReplyConsult(cid, u) {
  const inp = document.getElementById(`rep-${cid}-${u}`);
  if (!inp || !inp.value.trim()) return;
  consults.push({ id: String(Date.now()), threadUser: u, sender: "鯖主", time: "返信", text: inp.value.trim() });
  localStorage.setItem("realms_consults", JSON.stringify(consults));
  renderAdminConsults();
  if (currentPage === "consult") renderConsultPage();
}

// ==================== 全体初期化 ====================
function refreshAllUI() {
  updateClock();
  updateWelcomeBanner();
  renderNotices();
  initScheduleTabs();
  renderSchedules();
  renderMembers();
  renderHomePins();
  renderOnlineStatus();
  renderCoords();
  renderEvents();
  renderWishes();
  renderQaList();
  setupChatUI();
  renderChats();
}

refreshAllUI();

// ==================== 時計ドロワー・タイマー・ストップウォッチ（統合版） ====================
let portalTmSec = 15 * 60;
let portalTmBase = 15 * 60;
let portalTmRun = false;
let portalTmLast = 0;

let portalSwMs = 0;
let portalSwRun = false;
let portalSwLast = 0;

function toggleClockDrawer() {
  document.getElementById("clockDrawer")?.classList.toggle("open");
}

function switchClockMode(mode) {
  const pTimer = document.getElementById("panelTimer");
  const pSw = document.getElementById("panelSw");
  const bTimer = document.getElementById("tabBtnTimer");
  const bSw = document.getElementById("tabBtnSw");
  if (!pTimer || !pSw) return;
  if (mode === "timer") {
    pTimer.style.display = "block";
    pSw.style.display = "none";
    bTimer?.classList.add("active");
    bSw?.classList.remove("active");
  } else {
    pTimer.style.display = "none";
    pSw.style.display = "block";
    bTimer?.classList.remove("active");
    bSw?.classList.add("active");
  }
}

function renderClockTimers() {
  const tmEl = document.getElementById("tmDisplay");
  if (tmEl) {
    const m = String(Math.floor(portalTmSec / 60)).padStart(2, "0");
    const s = String(portalTmSec % 60).padStart(2, "0");
    tmEl.innerText = `${m}:${s}`;
  }
  const swEl = document.getElementById("swDisplay");
  if (swEl) {
    const tot = Math.floor(portalSwMs / 1000);
    const m = String(Math.floor(tot / 60)).padStart(2, "0");
    const s = String(tot % 60).padStart(2, "0");
    const cs = String(Math.floor((portalSwMs % 1000) / 10)).padStart(2, "0");
    swEl.innerText = `${m}:${s}.${cs}`;
  }
}

function clockSetPreset(min) {
  portalTmRun = false;
  portalTmBase = min * 60;
  portalTmSec = portalTmBase;
  renderClockTimers();
}

function applyCustomTimer() {
  const minInput = document.getElementById("customMin");
  const secInput = document.getElementById("customSec");
  const m = parseInt(minInput ? minInput.value : "0", 10);
  const s = parseInt(secInput ? secInput.value : "0", 10);
  const validM = isNaN(m) || m < 0 ? 0 : m;
  const validS = isNaN(s) || s < 0 ? 0 : s;
  const total = validM * 60 + validS;
  if (total <= 0) {
    showToast("1秒以上を入力してください");
    return;
  }
  portalTmRun = false;
  portalTmBase = total;
  portalTmSec = total;
  renderClockTimers();
  showToast(`${validM}分${validS}秒にセットしました`);
}

function clockStartTimer() {
  if (portalTmSec > 0 && !portalTmRun) {
    portalTmRun = true;
    portalTmLast = Date.now();
  }
}
function clockPauseTimer() { portalTmRun = false; }
function clockResetTimer() {
  portalTmRun = false;
  portalTmSec = portalTmBase;
  renderClockTimers();
}

function clockStartSw() {
  if (!portalSwRun) {
    portalSwRun = true;
    portalSwLast = Date.now();
  }
}
function clockPauseSw() { portalSwRun = false; }
function clockResetSw() {
  portalSwRun = false;
  portalSwMs = 0;
  renderClockTimers();
}

setInterval(() => {
  const now = Date.now();
  let dirty = false;
  if (portalSwRun) {
    portalSwMs += now - portalSwLast;
    portalSwLast = now;
    dirty = true;
  }
  if (portalTmRun) {
    const diff = Math.floor((now - portalTmLast) / 1000);
    if (diff >= 1) {
      portalTmLast += diff * 1000;
      portalTmSec = Math.max(0, portalTmSec - diff);
      dirty = true;
      if (portalTmSec === 0) {
        portalTmRun = false;
        showToast("タイマーが終了しました！");
      }
    }
  }
  if (dirty) renderClockTimers();
}, 100);

renderClockTimers();

// ==================== サウンド機能（タイマー終了アラーム専用） ====================
let soundEnabled = localStorage.getItem("realms_sound") !== "off";

function playTone(freq, durationSec, delaySec = 0, vol = 0.14, type = "triangle") {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._portalAudioCtx) window._portalAudioCtx = new AudioCtx();
    const ctx = window._portalAudioCtx;
    if (ctx.state === "suspended") ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delaySec);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delaySec);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delaySec + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delaySec);
    osc.stop(ctx.currentTime + delaySec + durationSec);
  } catch (e) {}
}

// タイマー終了アラーム（ピピピッ・ピピピッ♪）
function playTimerAlarm() {
  [0, 0.14, 0.28, 0.55, 0.69, 0.83].forEach((delay, idx) => {
    const freq = idx % 3 === 2 ? 1046.5 : 880;
    playTone(freq, 0.11, delay, 0.15, "triangle");
  });
}

// スマホの音声ロック解除（スタート押下時に無音で準備だけ行う）
const _origClockStart = window.clockStartTimer;
if (typeof _origClockStart === "function") {
  window.clockStartTimer = function() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx && !window._portalAudioCtx) window._portalAudioCtx = new AudioCtx();
      if (window._portalAudioCtx?.state === "suspended") window._portalAudioCtx.resume();
    } catch (e) {}
    _origClockStart();
  };
}

// タイマー0秒到達時にアラームを鳴らす監視
setInterval(() => {
  if (typeof portalTmSec !== "undefined") {
    if (portalTmSec === 0 && !window._alarmFired) {
      window._alarmFired = true;
      playTimerAlarm();
    } else if (portalTmSec > 0) {
      window._alarmFired = false;
    }
  }
}, 200);

// 個人設定画面に「サウンド ON / OFF」ボタンを自動追加
function toggleSoundSetting() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("realms_sound", soundEnabled ? "on" : "off");
  updateSoundSettingBtn();
  showToast(soundEnabled ? "終了アラームをONにしました" : "終了アラームをOFFにしました");
}

function updateSoundSettingBtn() {
  const btn = document.getElementById("btnToggleSound");
  if (btn) btn.innerText = `終了アラーム設定：現在 ${soundEnabled ? "ON（音あり）" : "OFF（消音）"}`;
}

(function injectSoundSettingUI() {
  const settingsCard = document.querySelector("#page-settings .card");
  if (!settingsCard || document.getElementById("btnToggleSound")) return;
  const h3 = document.createElement("h3");
  h3.innerText = "タイマー通知音設定";
  const row = document.createElement("div");
  row.className = "form-row";
  row.innerHTML = `
    <button type="button" id="btnToggleSound" class="btn-sub" onclick="toggleSoundSetting()"></button>
    <button type="button" class="btn-sub" onclick="playTimerAlarm()">アラーム試し聴き</button>
  `;
  settingsCard.appendChild(h3);
  settingsCard.appendChild(row);
  updateSoundSettingBtn();
})();
// ==================== LINE通話URL 全員共有保証 ====================
function openLineCall(e) {
  if (e) e.preventDefault();
  const sharedUrl = localStorage.getItem("realms_line_url") || "";
  if (!sharedUrl) {
    alert("LINEミーティングURLがまだ設定されていません。運営管理から登録してください。");
    return;
  }
  window.open(sharedUrl, "_blank", "noopener");
}

function adminSaveLineUrl() {
  const inp = document.getElementById("adminLineUrl");
  const url = inp ? inp.value.trim() : "";
  localStorage.setItem("realms_line_url", url);
  if (typeof lineUrl !== "undefined") lineUrl = url;
  showToast("LINEミーティングURLを全員に共有保存しました");
}
// ==================== LINE通話URL Supabase直接同期（100%確実版） ====================
const _LINE_SB_URL = "https://" + "cbmxjygsyrfboigzguxb" + ".supabase.co/rest/v1/portal_store";
const _LINE_SB_KEY = "sb_publishable_B5N9DYTloAP1U4-6nDJENg_kvklNrfc";

// 運営管理で「保存」を押したとき：Supabaseに直接上書き保存
async function adminSaveLineUrl() {
  const inp = document.getElementById("adminLineUrl");
  const url = inp ? inp.value.trim() : "";
  localStorage.setItem("realms_line_url", url);

  try {
    // 既存レコードを一度消してから確実に新規登録する（UPSERT競合回避）
    await fetch(`${_LINE_SB_URL}?key=eq.realms_line_url`, {
      method: "DELETE",
      headers: {
        "apikey": _LINE_SB_KEY,
        "Authorization": `Bearer ${_LINE_SB_KEY}`
      }
    });
    const res = await fetch(_LINE_SB_URL, {
      method: "POST",
      headers: {
        "apikey": _LINE_SB_KEY,
        "Authorization": `Bearer ${_LINE_SB_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        key: "realms_line_url",
        data: { url: url },
        updated_at: new Date().toISOString()
      })
    });
    if (res.ok) {
      showToast("LINEミーティングURLを全員に共有保存しました！");
    } else {
      alert("保存エラー: " + res.status);
    }
  } catch (e) {
    alert("通信エラーが発生しました");
  }
}

// 電話アイコンを押したとき：Supabaseから直接最新URLを取得して開く
async function openLineCall(e) {
  if (e) e.preventDefault();
  try {
    const res = await fetch(`${_LINE_SB_URL}?key=eq.realms_line_url&select=data`, {
      headers: {
        "apikey": _LINE_SB_KEY,
        "Authorization": `Bearer ${_LINE_SB_KEY}`
      }
    });
    const rows = await res.json();
    const sharedUrl = rows?.[0]?.data?.url || localStorage.getItem("realms_line_url") || "";
    if (!sharedUrl) {
      alert("LINEミーティングURLがまだ設定されていません。運営管理から登録してください。");
      return;
    }
    window.open(sharedUrl, "_blank", "noopener");
  } catch (err) {
    const fallback = localStorage.getItem("realms_line_url") || "";
    if (fallback) window.open(fallback, "_blank", "noopener");
    else alert("通話URLの取得に失敗しました");
  }
}
// ==================== チャット自分の投稿削除機能 ====================
(function enableOwnChatDelete() {
  const _origRenderChats = window.renderChats;
  if (typeof _origRenderChats !== "function") return;

  function getCurrentMyName() {
    if (typeof currentUser !== "undefined" && currentUser) return String(currentUser);
    return localStorage.getItem("realms_my_name") || localStorage.getItem("realms_user_name") || "";
  }

  window.deleteOwnChat = function(msgId) {
    if (!confirm("このメッセージを削除しますか？")) return;
    const myName = getCurrentMyName();
    const raw = localStorage.getItem("realms_chats");
    let list = [];
    try {
      list = JSON.parse(raw || "[]");
    } catch (_) {
      list = [];
    }
    if (!Array.isArray(list)) return;

    const target = list.find(m => String(m?.id ?? m?.ts ?? "") === String(msgId));
    if (!target) {
      if (typeof showToast === "function") showToast("メッセージが見つかりませんでした");
      return;
    }
    if (myName && target.sender && target.sender !== myName && target.author !== myName && target.name !== myName) {
      alert("自分が投稿したメッセージのみ削除できます。");
      return;
    }

    const nextList = list.filter(m => String(m?.id ?? m?.ts ?? "") !== String(msgId));
    localStorage.setItem("realms_chats", JSON.stringify(nextList));
    if (typeof chats !== "undefined") chats = nextList;

    window.renderChats();
    if (typeof showToast === "function") showToast("メッセージを削除しました");
  };

  window.renderChats = function(...args) {
    _origRenderChats.apply(this, args);
    const myName = getCurrentMyName();
    const raw = localStorage.getItem("realms_chats");
    let list = [];
    try {
      list = JSON.parse(raw || "[]");
    } catch (_) {
      return;
    }
    if (!Array.isArray(list)) return;

    const container =
      document.getElementById("chatList") ||
      document.getElementById("chatMessages") ||
      document.querySelector("#page-chat .chat-list, #page-chat .messages, #page-chat");
    if (!container) return;

    // 既存の削除ボタンを重複追加しないようリセット
    container.querySelectorAll(".btn-del-own-chat").forEach(el => el.remove());

    const items = container.querySelectorAll("[data-chat-id], .chat-msg, .chat-item, .message");
    if (items.length > 0) {
      items.forEach((el, idx) => {
        const msg = list[idx] || list.find(m => String(m?.id) === el.getAttribute("data-chat-id"));
        const sender = msg?.sender || msg?.author || msg?.name || "";
        if (!msg || (myName && sender && sender !== myName)) return;
        const msgId = msg.id ?? msg.ts ?? idx;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-sub btn-del-own-chat";
        btn.style.cssText = "margin-left:6px;padding:2px 6px;font-size:11px;";
        btn.innerText = "削除";
        btn.onclick = () => window.deleteOwnChat(msgId);
        el.appendChild(btn);
      });
    }
  };
})();
// ==================== 管理者権限（鯖主判定）リセット機能 ====================
function resetAdminAuth() {
  if (!confirm("管理者権限（鯖主判定）を解除して一般画面に戻りますか？")) return;
  localStorage.removeItem("realms_is_admin");
  if (typeof isAdminDevice !== "undefined") isAdminDevice = false;
  if (typeof adminUnlocked !== "undefined") adminUnlocked = false;
  if (typeof showToast === "function") showToast("管理者権限をリセットしました");
  if (typeof goPage === "function") goPage("home");
}

(function injectAdminResetButtons() {
  // 1. 運営管理ページのカード内一番下に追加
  const adminCard = document.querySelector("#page-admin .card");
  if (adminCard && !document.getElementById("btnResetAdminInAdmin")) {
    const h3 = document.createElement("h3");
    h3.innerText = "管理者権限のリセット（ログアウト）";
    const row = document.createElement("div");
    row.className = "form-row";
    row.innerHTML = `<button type="button" id="btnResetAdminInAdmin" class="btn-sub" onclick="resetAdminAuth()">鯖主判定をリセットして一般画面に戻る</button>`;
    adminCard.appendChild(h3);
    adminCard.appendChild(row);
  }

  // 2. 個人設定ページの一番下にも追加
  const settingsCard = document.querySelector("#page-settings .card");
  if (settingsCard && !document.getElementById("btnResetAdminInSettings")) {
    const h3 = document.createElement("h3");
    h3.innerText = "管理者権限のリセット";
    const row = document.createElement("div");
    row.className = "form-row";
    row.innerHTML = `<button type="button" id="btnResetAdminInSettings" class="btn-sub" onclick="resetAdminAuth()">鯖主判定を解除する</button>`;
    settingsCard.appendChild(h3);
    settingsCard.appendChild(row);
  }
})();
// ==================== 作業用YouTube BGM機能（共通BGM＋個人BGM＋メニュー自動追加） ====================
const _BGM_SB_URL = "https://" + "cbmxjygsyrfboigzguxb" + ".supabase.co/rest/v1/portal_store";
const _BGM_SB_KEY = "sb_publishable_B5N9DYTloAP1U4-6nDJENg_kvklNrfc";

// YouTube URL を埋め込み用URLに変換（ミックスリスト回避・標準ドメイン版）
function parseYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl) return "";
  const urlStr = rawUrl.trim();
  try {
    const sl = String.fromCharCode(47);
    const listMatch = urlStr.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    const vidMatch = urlStr.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    const embedBase = "https:" + sl + sl + "youtube.com" + sl + "embed" + sl;
    // RDで始まるYouTube自動ミックスリストは埋め込みエラーになるため除外
    const validList = listMatch && !listMatch[1].startsWith("RD") ? listMatch[1] : "";
    if (vidMatch && vidMatch[1]) {
      const listParam = validList ? `?list=${validList}` : "";
      return embedBase + vidMatch[1] + listParam;
    }
    if (validList) {
      return embedBase + "videoseries?list=" + validList;
    }
  } catch (e) {}
  return "";
}

// 共通BGMをSupabaseへ保存（運営管理）
async function adminSaveSharedBgm() {
  const inp = document.getElementById("adminBgmUrl");
  const titleInp = document.getElementById("adminBgmTitle");
  const url = inp ? inp.value.trim() : "";
  const title = titleInp ? titleInp.value.trim() : "";

  if (url && !parseYouTubeEmbedUrl(url)) {
    alert("有効なYouTubeのURLを入力してください（例: https://youtu.be...）");
    return;
  }

  const payload = { url, title };
  localStorage.setItem("realms_shared_bgm", JSON.stringify(payload));

  try {
    await fetch(`${_BGM_SB_URL}?key=eq.realms_shared_bgm`, {
      method: "DELETE",
      headers: {
        "apikey": _BGM_SB_KEY,
        "Authorization": `Bearer ${_BGM_SB_KEY}`
      }
    });
    const res = await fetch(_BGM_SB_URL, {
      method: "POST",
      headers: {
        "apikey": _BGM_SB_KEY,
        "Authorization": `Bearer ${_BGM_SB_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        key: "realms_shared_bgm",
        data: payload,
        updated_at: new Date().toISOString()
      })
    });
    if (res.ok) {
      showToast("共通BGMを全員に共有保存しました！");
      renderBgmPlayers();
    } else {
      alert("保存エラー: " + res.status);
    }
  } catch (e) {
    alert("通信エラーが発生しました");
  }
}

// 共通BGMをSupabaseから読み込み
async function fetchSharedBgm() {
  try {
    const res = await fetch(`${_BGM_SB_URL}?key=eq.realms_shared_bgm&select=data`, {
      headers: {
        "apikey": _BGM_SB_KEY,
        "Authorization": `Bearer ${_BGM_SB_KEY}`
      }
    });
    const rows = await res.json();
    if (rows && rows[0] && rows[0].data) {
      localStorage.setItem("realms_shared_bgm", JSON.stringify(rows[0].data));
      const inp = document.getElementById("adminBgmUrl");
      const titleInp = document.getElementById("adminBgmTitle");
      if (inp && !inp.value) inp.value = rows[0].data.url || "";
      if (titleInp && !titleInp.value) titleInp.value = rows[0].data.title || "";
    }
  } catch (e) {}
  renderBgmPlayers();
}

// 個人BGMを自分の端末に保存
function savePersonalBgm() {
  const inp = document.getElementById("personalBgmUrl");
  const url = inp ? inp.value.trim() : "";
  if (url && !parseYouTubeEmbedUrl(url)) {
    alert("有効なYouTubeのURLを入力してください");
    return;
  }
  localStorage.setItem("realms_personal_bgm", url);
  renderBgmPlayers();
  showToast(url ? "個人BGMをセットしました！" : "個人BGMをクリアしました");
}

// BGMプレイヤー描画
function renderBgmPlayers() {
  // 1. 共通BGM
  const sharedWrap = document.getElementById("sharedBgmPlayerBox");
  if (sharedWrap) {
    let shared = { url: "", title: "" };
    try { shared = JSON.parse(localStorage.getItem("realms_shared_bgm") || "{}"); } catch (e) {}
    const embed = parseYouTubeEmbedUrl(shared.url);
    if (embed) {
      sharedWrap.innerHTML = `
        <div style="font-weight:bold;margin-bottom:6px;">${escapeHtml(shared.title || "運営おすすめ作業用BGM")}</div>
        <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:8px;background:#000;">
          <iframe src="${embed}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <div style="margin-top:8px;text-align:right;">
          <a href="${escapeHtml(shared.url)}" target="_blank" rel="noopener" class="btn-sub" style="text-decoration:none;display:inline-block;">YouTubeアプリで開く</a>
        </div>
      `;
    } else {
      sharedWrap.innerHTML = `<p class="note-small">現在、運営からの共通BGMは設定されていません（運営管理から登録できます）。</p>`;
    }
  }

  // 2. 個人BGM
  const personalWrap = document.getElementById("personalBgmPlayerBox");
  const personalInp = document.getElementById("personalBgmUrl");
  if (personalWrap) {
    const pUrl = localStorage.getItem("realms_personal_bgm") || "";
    if (personalInp && !personalInp.value && pUrl) personalInp.value = pUrl;
    const pEmbed = parseYouTubeEmbedUrl(pUrl);
    if (pEmbed) {
      personalWrap.innerHTML = `
        <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:8px;background:#000;margin-top:8px;">
          <iframe src="${pEmbed}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <div style="margin-top:8px;text-align:right;">
          <a href="${escapeHtml(pUrl)}" target="_blank" rel="noopener" class="btn-sub" style="text-decoration:none;display:inline-block;">YouTubeアプリで開く</a>
        </div>
      `;
    } else {
      personalWrap.innerHTML = `<p class="note-small">好きなYouTubeのURLを上の欄に貼って「セット」を押すと、自分専用のBGMプレイヤーが表示されます。</p>`;
    }
  }
}

// 画面・メニュー・運営管理欄の自動生成
(function initBgmFeature() {
  const container = document.querySelector(".container");
  if (container && !document.getElementById("page-bgm")) {
    const pageDiv = document.createElement("div");
    pageDiv.id = "page-bgm";
    pageDiv.className = "page";
    pageDiv.innerHTML = `
      <button class="back-btn" onclick="goPage('home')">← ホームに戻る</button>
      <div class="card">
        <div class="card-head">
          <h2>みんなの共通作業BGM</h2>
          <button type="button" class="btn-sub" onclick="fetchSharedBgm()">最新に更新</button>
        </div>
        <div id="sharedBgmPlayerBox"></div>
      </div>

      <div class="card">
        <h2>個人BGMプレイヤー（自分の端末専用）</h2>
        <p class="note-small" style="margin-bottom:8px;">他のメンバーには見えず、自分だけの作業用YouTubeを流せます。</p>
        <div class="form-row">
          <input type="text" id="personalBgmUrl" placeholder="YouTubeのURLを貼り付け（動画・ライブ・再生リスト対応）" />
          <button type="button" class="btn-primary" onclick="savePersonalBgm()">セット</button>
          <button type="button" class="btn-sub" onclick="document.getElementById('personalBgmUrl').value='';savePersonalBgm();">解除</button>
        </div>
        <div id="personalBgmPlayerBox"></div>
      </div>
    `;
    container.appendChild(pageDiv);
  }

  // サイドバーに「BGM」ボタン追加
  const sideNav = document.querySelector(".sidebar-nav");
  if (sideNav && !document.getElementById("side-bgm")) {
    const btn = document.createElement("button");
    btn.id = "side-bgm";
    btn.innerHTML = `<span>BGM</span>`;
    btn.onclick = () => {
      goPage("bgm");
      fetchSharedBgm();
    };
    const settingsBtn = document.getElementById("side-settings");
    if (settingsBtn) sideNav.insertBefore(btn, settingsBtn);
    else sideNav.appendChild(btn);
  }

  // ホームのコンパクトメニューにも「BGM」追加
  const homeGrid = document.querySelector("#page-home .home-grid");
  if (homeGrid && !document.getElementById("homeMenuBgm")) {
    const item = document.createElement("div");
    item.id = "homeMenuBgm";
    item.className = "home-item";
    item.innerHTML = `<span class="home-item-title">BGM</span>`;
    item.onclick = () => {
      goPage("bgm");
      fetchSharedBgm();
    };
    homeGrid.appendChild(item);
  }

  // 運営管理ページに「共通BGM設定」を追加
  const adminCard = document.querySelector("#page-admin .card");
  if (adminCard && !document.getElementById("adminBgmUrl")) {
    const h3 = document.createElement("h3");
    h3.innerText = "共通作業用BGM（YouTube URL設定・全員共有）";
    const row1 = document.createElement("div");
    row1.className = "form-row";
    row1.innerHTML = `<input type="text" id="adminBgmTitle" placeholder="タイトル・メモ（例：マイクラ作業用Lo-Fi BGM）" />`;
    const row2 = document.createElement("div");
    row2.className = "form-row";
    row2.innerHTML = `
      <input type="text" id="adminBgmUrl" placeholder="https://youtube.com... または https://youtu.be..." />
      <button type="button" class="btn-primary" onclick="adminSaveSharedBgm()">BGMを保存</button>
    `;
    adminCard.appendChild(h3);
    adminCard.appendChild(row1);
    adminCard.appendChild(row2);
  }

  fetchSharedBgm();
})();

// ==================== タスクガチャ ＆ 管理画面整理（コンパクト完全版） ====================
const DEFAULT_GACHA = [
  { tag: "採掘", text: "Y=-58で15分間ブランチマイニング！ダイヤ何個出るか勝負！" },
  { tag: "建築", text: "拠点の周りに街灯やベンチ、花壇を作って生活感をアップさせる" },
  { tag: "整地", text: "拠点近くの凸凹した地面を1チャンク分だけ綺麗に整地する" },
  { tag: "探索", text: "まだ地図が埋まっていない方角へ食料だけ持って冒険に出る" },
  { tag: "農業", text: "畑の作物を全部収穫して植え直し、余剰分を村人と交易する" },
  { tag: "整理", text: "拠点のチェストを1つ選んで中身を綺麗に整理整頓する" },
  { tag: "ネザー", text: "ネザーの通路を少し整備して安全に移動できるようにする" },
  { tag: "釣り", text: "のんびり10回だけ釣りをしてお宝を狙う" },
  { tag: "交流", text: "他のメンバーの建築を見に行ってチャットで感想を伝える！" },
  { tag: "レア", text: "【大吉】今日は好きなことだけやってOK！最高にマイクラを楽しもう！" }
];

function getGachaList() {
  try {
    const s = JSON.parse(localStorage.getItem("realms_task_gacha") || "null");
    if (Array.isArray(s)) return s;
  } catch (e) {}
  return [...DEFAULT_GACHA];
}

function spinTaskGacha() {
  const list = getGachaList();
  const res = document.getElementById("taskGachaResult");
  const btn = document.getElementById("btnSpinGacha");
  if (!res || !btn || btn.disabled) return;
  if (!list.length) { res.innerText = "お題がありません（運営管理から追加できます）"; return; }
  btn.disabled = true;
  let cnt = 0;
  const t = setInterval(() => {
    const tmp = list[Math.floor(Math.random() * list.length)];
    res.innerHTML = `<span class="tag">${escapeHtml(tmp.tag)}</span> ${escapeHtml(tmp.text)}`;
    if (++cnt >= 10) {
      clearInterval(t);
      const fin = list[Math.floor(Math.random() * list.length)];
      res.innerHTML = `<span class="tag">${escapeHtml(fin.tag)}</span> <strong>${escapeHtml(fin.text)}</strong>`;
      btn.disabled = false;
      showToast("今日のお題が決定！");
    }
  }, 60);
}

function renderAdminGacha() {
  const wrap = document.getElementById("adminGachaList");
  if (!wrap) return;
  const list = getGachaList();
  wrap.innerHTML = list.length ? list.map((x, i) => `
    <div class="form-row" style="margin-bottom:6px;">
      <input type="text" id="gTag-${i}" value="${escapeHtml(x.tag)}" style="max-width:100px;" />
      <input type="text" id="gTxt-${i}" value="${escapeHtml(x.text)}" />
      <button type="button" class="btn-primary" onclick="saveGachaItem(${i})">保存</button>
      <button type="button" class="btn-del" onclick="delGachaItem(${i})">削除</button>
    </div>`).join("") : `<p class="note-small">お題が0件です。</p>`;
}

function addGachaItem() {
  const tag = document.getElementById("newGachaTag")?.value.trim() || "お題";
  const text = document.getElementById("newGachaTxt")?.value.trim();
  if (!text) return;
  const list = getGachaList();
  list.unshift({ tag, text });
  localStorage.setItem("realms_task_gacha", JSON.stringify(list));
  document.getElementById("newGachaTag").value = "";
  document.getElementById("newGachaTxt").value = "";
  renderAdminGacha();
  showToast("お題を作成しました");
}

function saveGachaItem(i) {
  const list = getGachaList();
  const tag = document.getElementById(`gTag-${i}`)?.value.trim() || "お題";
  const text = document.getElementById(`gTxt-${i}`)?.value.trim();
  if (!text || !list[i]) return;
  list[i] = { tag, text };
  localStorage.setItem("realms_task_gacha", JSON.stringify(list));
  renderAdminGacha();
  showToast("更新しました");
}

function delGachaItem(i) {
  const list = getGachaList();
  if (!list[i] || !confirm("削除しますか？")) return;
  list.splice(i, 1);
  localStorage.setItem("realms_task_gacha", JSON.stringify(list));
  renderAdminGacha();
}

(function setupGachaAndAccordion() {
  const container = document.querySelector(".container");
  if (container && !document.getElementById("page-gacha")) {
    const div = document.createElement("div");
    div.id = "page-gacha";
    div.className = "page";
    div.innerHTML = `<button class="back-btn" onclick="goPage('home')">← ホームに戻る</button><div class="card"><div class="card-head"><h2>タスクガチャ</h2><button type="button" id="btnSpinGacha" class="btn-primary" onclick="spinTaskGacha()">ガチャを回す</button></div><div id="taskGachaResult" class="result-box"><span class="note-small" style="margin:0;">ボタンを押して今日のお題を決めよう！</span></div></div>`;
    container.appendChild(div);
  }
  const sideNav = document.querySelector(".sidebar-nav");
  if (sideNav && !document.getElementById("side-gacha")) {
    const b = document.createElement("button");
    b.id = "side-gacha";
    b.innerHTML = `<span>タスクガチャ</span>`;
    b.onclick = () => goPage("gacha");
    sideNav.insertBefore(b, document.getElementById("side-settings") || null);
  }
  const homeGrid = document.querySelector("#page-home .home-grid");
  if (homeGrid && !document.getElementById("homeMenuGacha")) {
    const d = document.createElement("div");
    d.id = "homeMenuGacha";
    d.className = "home-item";
    d.innerHTML = `<span class="home-item-title">タスクガチャ</span>`;
    d.onclick = () => goPage("gacha");
    homeGrid.appendChild(d);
  }
  const adminPage = document.getElementById("page-admin");
  const adminCard = document.querySelector("#page-admin .card");
  if (adminPage && adminCard) {
    if (!document.getElementById("adminGachaList")) {
      const h3 = document.createElement("h3");
      h3.innerText = "タスクガチャのお題作成・管理";
      const row = document.createElement("div");
      row.className = "form-row";
      row.innerHTML = `<input type="text" id="newGachaTag" placeholder="ジャンル" style="max-width:110px;" /><input type="text" id="newGachaTxt" placeholder="新しいお題を入力..." /><button type="button" class="btn-primary" onclick="addGachaItem()">作成</button>`;
      const box = document.createElement("div");
      box.id = "adminGachaList";
      adminCard.append(h3, row, box);
      renderAdminGacha();
    }
    adminCard.querySelectorAll("h3").forEach(h3 => {
      if (h3.dataset.acc) return;
      h3.dataset.acc = "1";
      if (h3.innerText.includes("管理者権限のリセット")) {
        const c = document.createElement("div");
        c.className = "card";
        c.style.marginTop = "12px";
        const r = h3.nextElementSibling;
        c.append(h3);
        if (r) c.append(r);
        adminPage.appendChild(c);
        return;
      }
      const wrap = document.createElement("div");
      wrap.style.cssText = "display:none;padding:10px 0 14px;border-bottom:1px solid rgba(128,128,128,0.25);";
      let nx = h3.nextElementSibling;
      while (nx && nx.tagName !== "H3") { const t = nx; nx = nx.nextElementSibling; wrap.appendChild(t); }
      h3.style.cssText = "cursor:pointer;padding:12px 10px;margin:6px 0 0;background:rgba(128,128,128,0.12);border-radius:8px;display:flex;justify-content:space-between;align-items:center;";
      const sp = document.createElement("span");
      sp.innerText = "▼";
      h3.appendChild(sp);
      h3.after(wrap);
      h3.onclick = () => { const o = wrap.style.display === "block"; wrap.style.display = o ? "none" : "block"; sp.innerText = o ? "▼" : "▲"; };
    });
  }
})();

// ==================== Discordボイスチャンネル一覧（Supabase中継・100%確定版） ====================
const DEFAULT_DISCORD_GID = "1584131937214136431";
let _discordLastFetch = 0;
let _discordHasRendered = false;

function getDiscordGuildId() {
  const v = (localStorage.getItem("realms_discord_gid") || "").trim();
  return /^\d{17,20}$/.test(v) ? v : DEFAULT_DISCORD_GID;
}

function adminSaveDiscordGid() {
  const gid = document.getElementById("adminDiscordGid")?.value.trim() || DEFAULT_DISCORD_GID;
  localStorage.setItem("realms_discord_gid", gid);
  showToast("DiscordサーバーIDを保存しました！");
  refreshDiscordRooms(true);
}

window.openLineCall = function(e) {
  if (e) e.preventDefault();
  goPage("voice");
  refreshDiscordRooms(false);
};

function getRoomMeta(name) {
  if (name.startsWith("雑談")) return { cat: "💬 雑談ルーム", limit: 0, note: "" };
  if (name.startsWith("ゲーム")) return { cat: "🎮 ゲームルーム", limit: 0, note: "" };
  if (name.startsWith("個人")) return { cat: "🔒 個人ルーム（2人まで）", limit: 2, note: "最大2人" };
  if (name.startsWith("配信")) return { cat: "📺 配信ルーム（基本1人）", limit: 1, note: "基本1人" };
  if (name.includes("作成")) return { cat: "➕ 部屋作成（Bot）", limit: 0, note: "入室すると専用部屋が自動作成されます" };
  return { cat: "✨ Bot作成・カスタム部屋", limit: 0, note: "" };
}

async function refreshDiscordRooms(force = false) {
  const gid = getDiscordGuildId();
  const pageBox = document.getElementById("discordVoicePageList");
  const topBar = document.getElementById("topVoiceSlimBar");
  const callDot = document.getElementById("voiceCallRedDot");
  if (!gid) return;

  const now = Date.now();
  if (!force && _discordHasRendered && now - _discordLastFetch < 5000) return;
  _discordLastFetch = now;

  try {
    const sbFunc = atob("aHR0cHM6Ly9jYm14anlnc3lyZmJvaWd6Z3V4Yi5zdXBhYmFzZS5jby9mdW5jdGlvbnMvdjEvZGlzY29yZC13aWRnZXQ=");
    const res = await fetch(`${sbFunc}?gid=${gid}`);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    const domain = atob("aHR0cHM6Ly9kaXNjb3JkLmNvbQ==");
    const channels = [...(data.channels || [])].sort((a, b) => (a.position || 0) - (b.position || 0));
    const members = data.members || [];
    const talking = members.filter(m => m.channel_id);

    if (callDot) callDot.style.display = talking.length > 0 ? "block" : "none";

    if (topBar) {
      if (talking.length === 0) {
        topBar.innerHTML = `<span style="opacity:0.6;">🔊 ボイス通話：現在空き（タップして部屋を見る）</span>`;
      } else {
        const chMap = {};
        channels.forEach(c => { chMap[c.id] = c.name; });
        const listTxt = talking.map(m => `${escapeHtml(m.username)}（${escapeHtml(chMap[m.channel_id] || "通話中")}）`).join(" / ");
        topBar.innerHTML = `<span style="color:#ff5252;font-weight:bold;">● 通話中:</span> <span>${listTxt}</span>`;
      }
    }

    if (pageBox) {
      if (channels.length === 0) {
        pageBox.innerHTML = `<p class="note-small">ボイスチャンネルが見つかりません。</p>`;
      } else {
        const groups = {};
        channels.forEach(ch => {
          const meta = getRoomMeta(ch.name);
          if (!groups[meta.cat]) groups[meta.cat] = [];
          groups[meta.cat].push({ ch, meta });
        });

        pageBox.innerHTML = Object.entries(groups).map(([catTitle, items]) => `
          <h3 style="margin:12px 0 6px; font-size:0.95rem;">${escapeHtml(catTitle)}</h3>
          ${items.map(({ ch, meta }) => {
            const inRoom = members.filter(m => m.channel_id === ch.id);
            const isFull = meta.limit > 0 && inRoom.length >= meta.limit;
            const joinUrl = `${domain}/channels/${gid}/${ch.id}`;
            const countTxt = meta.limit > 0 ? `${inRoom.length}/${meta.limit}人` : `${inRoom.length}人`;
            const userBadges = inRoom.length
              ? inRoom.map(m => `<span class="tag" style="margin-right:4px;">${escapeHtml(m.username)}</span>`).join("")
              : `<span class="note-small" style="margin:0;">${meta.note ? escapeHtml(meta.note) : "空き（通話なし）"}</span>`;
            return `
              <div class="wish-item" style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:6px;">
                <div>
                  <div style="font-weight:bold; margin-bottom:4px;">🔊 ${escapeHtml(ch.name)} <span class="note-small" style="margin-left:4px;">(${countTxt}${isFull ? "・満員" : ""})</span></div>
                  <div>${userBadges}</div>
                </div>
                <a href="${joinUrl}" target="_blank" rel="noopener" class="${isFull ? "btn-sub" : "btn-primary"}" style="text-decoration:none; white-space:nowrap;">${isFull ? "満員（覗く）" : "参加する"}</a>
              </div>
            `;
          }).join("")}
        `).join("");
      }
    }
    _discordHasRendered = true;
  } catch (e) {
    if (pageBox && !_discordHasRendered) {
      pageBox.innerHTML = `<p class="note-small" style="color:#e55;">取得エラー: ${escapeHtml(e.message)}</p>`;
    }
  }
}

(function initDiscordVoicePortal() {
  const callBtn = document.querySelector('[onclick*="openLineCall"]');
  if (callBtn && !document.getElementById("voiceCallRedDot")) {
    if (getComputedStyle(callBtn).position === "static") callBtn.style.position = "relative";
    const dot = document.createElement("span");
    dot.id = "voiceCallRedDot";
    dot.style.cssText = "display:none; position:absolute; top:2px; right:2px; width:9px; height:9px; background:#ff3b30; border-radius:50%; box-shadow:0 0 0 2px var(--card, #1e1e1e); pointer-events:none;";
    callBtn.appendChild(dot);
  }

  const container = document.querySelector(".container");
  if (container && !document.getElementById("topVoiceSlimBar")) {
    const bar = document.createElement("div");
    bar.id = "topVoiceSlimBar";
    bar.onclick = () => window.openLineCall();
    bar.style.cssText = "cursor:pointer; font-size:0.74rem; padding:4px 10px; margin:-4px 0 8px; border-radius:6px; background:rgba(128,128,128,0.08); border:1px solid rgba(128,128,128,0.15); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; display:flex; align-items:center; gap:6px;";
    bar.innerHTML = `<span style="opacity:0.6;">🔊 ボイス通話：現在空き（タップして部屋を見る）</span>`;
    container.insertBefore(bar, container.firstChild);
  }

  if (container && !document.getElementById("page-voice")) {
    const div = document.createElement("div");
    div.id = "page-voice";
    div.className = "page";
    div.innerHTML = `
      <button class="back-btn" onclick="goPage('home')">← ホームに戻る</button>
      <div class="card">
        <div class="card-head">
          <h2>ボイス通話ルーム一覧</h2>
          <button type="button" class="btn-sub" onclick="refreshDiscordRooms(true);showToast('更新しました');">最新に更新</button>
        </div>
        <p class="note-small" style="margin-bottom:6px;">入りたい部屋の「参加する」を押すと、Discordの該当チャンネルに直接つながります。</p>
        <div id="discordVoicePageList"><p class="note-small">読み込み中...</p></div>
      </div>
    `;
    container.appendChild(div);
  }

  const adminPage = document.getElementById("page-admin");
  const adminCard = document.querySelector("#page-admin .card");
  if (adminPage && adminCard && !document.getElementById("adminDiscordGid")) {
    const h3 = document.createElement("h3");
    h3.innerText = "ボイス通話連携（DiscordサーバーID設定）";
    h3.style.cssText = "cursor:pointer;padding:12px 10px;margin:6px 0 0;background:rgba(128,128,128,0.12);border-radius:8px;display:flex;justify-content:space-between;align-items:center;";
    const sp = document.createElement("span");
    sp.innerText = "▼";
    h3.appendChild(sp);

    const wrap = document.createElement("div");
    wrap.style.cssText = "display:none;padding:10px 0 14px;border-bottom:1px solid rgba(128,128,128,0.25);";
    wrap.innerHTML = `
      <p class="note-small" style="margin-bottom:6px;">Discordの「サーバー設定 → ウィジェット」を有効にして、サーバーIDを貼り付けてください。</p>
      <div class="form-row" style="margin-bottom:0;">
        <input type="text" id="adminDiscordGid" value="${escapeHtml(getDiscordGuildId())}" placeholder="18〜19桁のサーバーIDを入力" />
        <button type="button" class="btn-primary" onclick="adminSaveDiscordGid()">保存</button>
      </div>
    `;
    h3.onclick = () => { const o = wrap.style.display === "block"; wrap.style.display = o ? "none" : "block"; sp.innerText = o ? "▼" : "▲"; };
    adminCard.append(h3, wrap);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshDiscordRooms(false);
  });
  refreshDiscordRooms(true);
  setInterval(() => refreshDiscordRooms(false), 15000);
})();
