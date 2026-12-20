// ==================== Supabase 全員リアルタイム自動同期 ====================
const SUPABASE_URL = "https://" + "cbmxjygsyrfboigzguxb" + ".supabase.co";
const SUPABASE_KEY = "sb_publishable_B5N9DYTloAP1U4-6nDJENg_kvklNrfc";

const SHARED_KEYS = [
  "realms_notices",
  "realms_rules",
  "realms_greetings",
  "realms_events",
  "realms_online_statuses",
  "realms_schedules",
  "realms_members",
  "realms_coords",
  "realms_wishes",
  "realms_questions",
  "realms_chats",
  "realms_consults",
  "realms_line_url"
  "realms_task_gacha"
];

let _isPushing = false;

// クラウドへ保存
async function pushKeyToCloud(key, rawValue) {
  if (!SHARED_KEYS.includes(key)) return;
  try {
    const parsed = JSON.parse(rawValue);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/portal_store`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates"
      },
      body: JSON.stringify({
        key: key,
        data: parsed,
        updated_at: new Date().toISOString()
      })
    });
    if (!res.ok) {
      const errTxt = await res.text();
      console.error("Supabase保存エラー:", res.status, errTxt);
    }
  } catch (e) {
    console.error("Cloud sync push error:", e);
  }
}

// localStorage.setItem をフックして保存と同時にクラウド送信
const _origSetItem = localStorage.setItem.bind(localStorage);
localStorage.setItem = function(key, value) {
  _origSetItem(key, value);
  if (!_isPushing && SHARED_KEYS.includes(key)) {
    pushKeyToCloud(key, value);
  }
};

// クラウドから最新データを取得して画面に反映
async function pullFromCloud(isInitial = false) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/portal_store?select=key,data`, {
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`
      }
    });
    if (!res.ok) {
      console.error("Supabase読込エラー:", res.status, await res.text());
      return;
    }
    const rows = await res.json();
    if (!Array.isArray(rows)) return;

    let changed = false;
    _isPushing = true;

    rows.forEach(row => {
      if (!SHARED_KEYS.includes(row.key)) return;
      const strVal = JSON.stringify(row.data);
      const currentLocal = localStorage.getItem(row.key);
      if (currentLocal !== strVal) {
        _origSetItem(row.key, strVal);
        changed = true;
      }
    });

    // 初回起動時：クラウドにまだ無いキーがあれば初期アップロード
    if (isInitial) {
      const cloudKeys = rows.map(r => r.key);
      for (const k of SHARED_KEYS) {
        const localVal = localStorage.getItem(k);
        if (localVal && !cloudKeys.includes(k)) {
          await pushKeyToCloud(k, localVal);
        }
      }
    }

    _isPushing = false;

    if (changed) {
      if (typeof notices !== "undefined") notices = JSON.parse(localStorage.getItem("realms_notices") || "[]");
      if (typeof rulesText !== "undefined") rulesText = localStorage.getItem("realms_rules") || rulesText;
      if (typeof greetings !== "undefined") greetings = JSON.parse(localStorage.getItem("realms_greetings") || "null") || greetings;
      if (typeof events !== "undefined") events = JSON.parse(localStorage.getItem("realms_events") || "[]");
      if (typeof onlineStatuses !== "undefined") onlineStatuses = JSON.parse(localStorage.getItem("realms_online_statuses") || "{}");
      if (typeof schedules !== "undefined") schedules = JSON.parse(localStorage.getItem("realms_schedules") || "[]");
      if (typeof members !== "undefined") members = JSON.parse(localStorage.getItem("realms_members") || "[]");
      if (typeof coords !== "undefined") coords = JSON.parse(localStorage.getItem("realms_coords") || "[]");
      if (typeof wishes !== "undefined") wishes = JSON.parse(localStorage.getItem("realms_wishes") || "[]");
      if (typeof questions !== "undefined") questions = JSON.parse(localStorage.getItem("realms_questions") || "[]");
      if (typeof chats !== "undefined") chats = JSON.parse(localStorage.getItem("realms_chats") || "[]");
      if (typeof consults !== "undefined") consults = JSON.parse(localStorage.getItem("realms_consults") || "[]");
      if (typeof lineUrl !== "undefined") lineUrl = localStorage.getItem("realms_line_url") || "";

      if (typeof updateWelcomeBanner === "function") updateWelcomeBanner();
      if (typeof renderNotices === "function") renderNotices();
      if (typeof renderSchedules === "function") renderSchedules();
      if (typeof renderMembers === "function") renderMembers();
      if (typeof renderHomePins === "function") renderHomePins();
      if (typeof renderOnlineStatus === "function") renderOnlineStatus();
      if (typeof renderCoords === "function") renderCoords();
      if (typeof renderEvents === "function") renderEvents();
      if (typeof renderWishes === "function") renderWishes();
      if (typeof renderQaList === "function") renderQaList();
      if (typeof renderChats === "function" && document.activeElement?.id !== "chatInput") renderChats();
    }
  } catch (e) {
    _isPushing = false;
    console.error("Cloud sync pull error:", e);
  }
}

pullFromCloud(true);
setInterval(() => pullFromCloud(false), 3000);
