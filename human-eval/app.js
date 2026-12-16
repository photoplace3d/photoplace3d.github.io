// PhotoPlace Blind 2AFC Human Realism Study — Frontend Engine
// Supports: Cloudflare Worker D1 backend OR zero-setup Local Preview Mode (localStorage + JSON export),
// blind 50/50 A/B randomization, synchronized dual-video playback, keyboard shortcuts, and My Votes review.

const DEFAULT_API_BASE = ""; // Set to your deployed Cloudflare Worker URL once deployed!

const STORE = {
  apiBase: "pp_2afc_api_base",
  token: "pp_2afc_token",
  name: "pp_2afc_name",
  code: "pp_2afc_code",
  isAdmin: "pp_2afc_is_admin",
  localVotes: "pp_2afc_local_votes_v1",
};

const app = {
  manifest: null,
  queue: [],
  filter: "all",
  currentIdx: 0,
  currentPair: null,
  leftIsPhotoPlace: true,
  picks: { shadow: null, lighting: null, overall: null },
  trialStartMs: 0,
  votesByPair: new Map(),
  vidA: null,
  vidB: null,
  apiBase: "",
  token: "",
  displayName: "",
  isAdmin: false,
};

const $ = (id) => document.getElementById(id);

function showToast(msg, ms = 1800) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), ms);
}

function loadLocalVotes() {
  try {
    return JSON.parse(localStorage.getItem(STORE.localVotes) || "[]");
  } catch {
    return [];
  }
}

function saveLocalVotes(list) {
  localStorage.setItem(STORE.localVotes, JSON.stringify(list));
}

function deterministicSwap(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 2 === 0;
}

function shuffleWithSeed(arr, seedStr) {
  const out = arr.slice();
  let s = 0;
  for (let i = 0; i < seedStr.length; i++) s = (s * 31 + seedStr.charCodeAt(i)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ============================================================================
// Authentication (Worker API or Automatic Local Preview Mode)
// ============================================================================
async function handleLogin() {
  const name = ($("inp-name").value || "Reviewer").trim();
  const code = ($("inp-code").value || "").trim();
  const apiBase = ($("inp-api").value || DEFAULT_API_BASE).trim().replace(/\/+$/, "");
  $("auth-error").textContent = "";

  if (!code) {
    $("auth-error").textContent = "Please enter your invite code (e.g. photoplace2026).";
    return;
  }

  if (apiBase) {
    try {
      const resp = await fetch(`${apiBase}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: name,
          invite_code: code,
          participant_id: localStorage.getItem(STORE.token) || undefined,
        }),
      });
      const js = await resp.json();
      if (!resp.ok) throw new Error(js.error || "Login failed");
      app.apiBase = apiBase;
      app.token = js.token;
      app.displayName = js.display_name;
      app.isAdmin = !!js.is_admin;
    } catch (err) {
      $("auth-error").textContent = err.message;
      return;
    }
  } else {
    // Zero-setup Local Preview Mode!
    app.apiBase = "";
    app.token = localStorage.getItem(STORE.token) || `local-${Math.random().toString(36).slice(2, 10)}`;
    app.displayName = name;
    app.isAdmin = code === "photoplace-admin" || code === "demo" || code === "photoplace2026";
  }

  localStorage.setItem(STORE.apiBase, app.apiBase);
  localStorage.setItem(STORE.token, app.token);
  localStorage.setItem(STORE.name, app.displayName);
  localStorage.setItem(STORE.code, code);
  localStorage.setItem(STORE.isAdmin, app.isAdmin ? "1" : "0");

  await enterStudy();
}

async function fetchMyVotes() {
  app.votesByPair.clear();
  if (app.apiBase) {
    try {
      const resp = await fetch(`${app.apiBase}/api/my-votes`, {
        headers: { Authorization: `Bearer ${app.token}` },
      });
      if (resp.ok) {
        const js = await resp.json();
        for (const v of js.votes || []) app.votesByPair.set(v.pair_id, v);
        return;
      }
    } catch {}
  }
  for (const v of loadLocalVotes()) {
    if (v.participant_id === app.token) app.votesByPair.set(v.pair_id, v);
  }
}

async function enterStudy() {
  $("auth-view").style.display = "none";
  $("progress-pill").style.display = "flex";
  $("btn-my-votes").style.display = "inline-flex";
  $("btn-logout").style.display = "inline-flex";
  $("btn-admin-link").style.display = app.isAdmin ? "inline-flex" : "none";
  $("mode-pill").textContent = app.apiBase ? `Live · ${app.displayName}` : `Local Preview · ${app.displayName}`;

  if (!app.manifest) {
    const resp = await fetch("data/pairs_manifest.json");
    app.manifest = await resp.json();
  }
  await fetchMyVotes();
  rebuildQueue();
}

function rebuildQueue() {
  const allPairs = (app.manifest && app.manifest.pairs) || [];
  const filtered = app.filter === "all" ? allPairs : allPairs.filter((p) => p.media_type === app.filter);
  const shuffled = shuffleWithSeed(filtered, `${app.token}:${app.filter}`);
  const pending = shuffled.filter((p) => !app.votesByPair.has(p.pair_id));

  updateProgress(allPairs.length);
  if (pending.length === 0) {
    $("study-view").style.display = "none";
    $("done-view").style.display = "block";
    return;
  }
  $("done-view").style.display = "none";
  $("study-view").style.display = "block";
  app.queue = pending;
  app.currentIdx = 0;
  renderCurrentPair();
}

function updateProgress(totalCount) {
  const done = app.votesByPair.size;
  const pct = totalCount > 0 ? Math.round((100 * done) / totalCount) : 0;
  $("progress-text").textContent = `${done} / ${totalCount} voted`;
  $("progress-fill").style.width = `${pct}%`;
}

// ============================================================================
// Pair Rendering & Synchronized Dual Video Player
// ============================================================================
function renderCurrentPair() {
  const pair = app.queue[app.currentIdx];
  if (!pair) {
    rebuildQueue();
    return;
  }
  app.currentPair = pair;
  app.leftIsPhotoPlace = deterministicSwap(`${app.token}:${pair.pair_id}`);
  app.picks = { shadow: null, lighting: null, overall: null };
  app.trialStartMs = performance.now();
  app.vidA = null;
  app.vidB = null;

  const leftSrc = app.leftIsPhotoPlace ? pair.photoplace_src : pair.baseline_src;
  const rightSrc = app.leftIsPhotoPlace ? pair.baseline_src : pair.photoplace_src;

  $("pair-counter").textContent = `Remaining: ${app.queue.length - app.currentIdx} · Scene: ${pair.scene_label}`;

  // Optional Empty Room Reference
  if (pair.empty_ref_src) {
    $("ref-img").src = pair.empty_ref_src;
    $("btn-toggle-ref").style.display = "inline-flex";
  } else {
    $("ref-drawer").classList.remove("open");
    $("btn-toggle-ref").style.display = "none";
  }

  const vpA = $("viewport-a");
  const vpB = $("viewport-b");
  vpA.innerHTML = "";
  vpB.innerHTML = "";

  if (pair.media_type === "video") {
    $("video-sync-bar").style.display = "flex";
    $("meta-a").textContent = "Synchronized 3D orbit";
    $("meta-b").textContent = "Synchronized 3D orbit";

    const vA = document.createElement("video");
    const vB = document.createElement("video");
    for (const [v, src] of [[vA, leftSrc], [vB, rightSrc]]) {
      v.src = src;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
    }
    vpA.appendChild(vA);
    vpB.appendChild(vB);
    app.vidA = vA;
    app.vidB = vB;
    $("btn-sync-play").textContent = "▶ Sync Play Both (Space)";
  } else {
    $("video-sync-bar").style.display = "none";
    $("meta-a").textContent = "Click to zoom";
    $("meta-b").textContent = "Click to zoom";

    const iA = document.createElement("img");
    iA.src = leftSrc;
    iA.alt = "Option A";
    iA.onclick = () => openLightbox(leftSrc);
    const iB = document.createElement("img");
    iB.src = rightSrc;
    iB.alt = "Option B";
    iB.onclick = () => openLightbox(rightSrc);
    vpA.appendChild(iA);
    vpB.appendChild(iB);
  }

  refreshChoiceButtons();
}

function openLightbox(src) {
  $("lightbox-img").src = src;
  $("lightbox").classList.add("open");
}

function toggleSyncVideos() {
  if (!app.vidA || !app.vidB) return;
  if (app.vidA.paused) {
    const t = Math.min(app.vidA.currentTime || 0, app.vidB.currentTime || 0);
    app.vidA.currentTime = t;
    app.vidB.currentTime = t;
    Promise.all([app.vidA.play(), app.vidB.play()]).catch(() => {});
    $("btn-sync-play").textContent = "⏸ Pause Both (Space)";
  } else {
    app.vidA.pause();
    app.vidB.pause();
    $("btn-sync-play").textContent = "▶ Sync Play Both (Space)";
  }
}

function restartSyncVideos() {
  if (!app.vidA || !app.vidB) return;
  app.vidA.currentTime = 0;
  app.vidB.currentTime = 0;
  Promise.all([app.vidA.play(), app.vidB.play()]).catch(() => {});
  $("btn-sync-play").textContent = "⏸ Pause Both (Space)";
}

// ============================================================================
// Voting Logic & Persistence
// ============================================================================
function setPick(crit, val) {
  app.picks[crit] = val;
  refreshChoiceButtons();
}

function refreshChoiceButtons() {
  document.querySelectorAll(".choice-btn").forEach((btn) => {
    const c = btn.dataset.crit;
    const v = btn.dataset.val;
    btn.classList.toggle("selected-a", app.picks[c] === "A" && v === "A");
    btn.classList.toggle("selected-b", app.picks[c] === "B" && v === "B");
  });
  $("card-a").classList.toggle("picked-a", app.picks.overall === "A");
  $("card-b").classList.toggle("picked-b", app.picks.overall === "B");
  const allPicked = !!(app.picks.shadow && app.picks.lighting && app.picks.overall);
  $("btn-submit").disabled = !allPicked;
}

async function submitCurrentVote() {
  if (!app.picks.shadow || !app.picks.lighting || !app.picks.overall || !app.currentPair) return;
  const p = app.currentPair;
  const leftMethod = app.leftIsPhotoPlace ? "photoplace" : p.baseline_key;
  const rightMethod = app.leftIsPhotoPlace ? p.baseline_key : "photoplace";
  const pickWinner = (ch) => (ch === "A" ? leftMethod : rightMethod);

  const payload = {
    vote_id: `${app.token}:${p.pair_id}`,
    participant_id: app.token,
    display_name: app.displayName,
    pair_id: p.pair_id,
    scene_id: p.scene_id,
    media_type: p.media_type,
    baseline_name: p.baseline_key,
    left_method: leftMethod,
    right_method: rightMethod,
    shadow_choice: app.picks.shadow,
    lighting_choice: app.picks.lighting,
    overall_choice: app.picks.overall,
    shadow_winner: pickWinner(app.picks.shadow),
    lighting_winner: pickWinner(app.picks.lighting),
    overall_winner: pickWinner(app.picks.overall),
    is_attention_check: !!p.is_attention_check,
    // Y26 fix: neutral attention check — never require preferring PhotoPlace to pass!
    // Passes if rater selects the explicitly instructed neutral choice (or is internally consistent across sub-ratings).
    attention_passed: p.is_attention_check
      ? (p.expected_choice
          ? (app.picks.overall === p.expected_choice ? 1 : 0)
          : ((app.picks.overall === app.picks.shadow || app.picks.overall === app.picks.lighting) ? 1 : 0))
      : null,
    decision_ms: Math.round(performance.now() - app.trialStartMs),
    updated_at: new Date().toISOString(),
  };

  if (app.apiBase) {
    try {
      const resp = await fetch(`${app.apiBase}/api/votes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${app.token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) throw new Error("Failed saving vote to worker");
    } catch (err) {
      showToast(`Sync error (${err.message}) — cached locally`);
    }
  }

  // Always cache locally for instant UX + offline export!
  const allLocal = loadLocalVotes().filter((v) => v.vote_id !== payload.vote_id);
  allLocal.push(payload);
  saveLocalVotes(allLocal);
  app.votesByPair.set(p.pair_id, payload);

  showToast("✓ Saved! Next pair...");
  app.currentIdx += 1;
  updateProgress((app.manifest?.pairs || []).length);
  if (app.currentIdx >= app.queue.length) {
    rebuildQueue();
  } else {
    renderCurrentPair();
  }
}

function openMyVotesModal() {
  const rows = Array.from(app.votesByPair.values());
  const body = $("my-votes-body");
  if (!rows.length) {
    body.innerHTML = "<p>No votes submitted yet.</p>";
  } else {
    body.innerHTML = `
      <table>
        <thead><tr><th>Pair</th><th>Type</th><th>Shadow</th><th>Lighting</th><th>Overall</th><th>Time</th><th></th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr>
                <td><code>${r.pair_id}</code></td>
                <td>${r.media_type}</td>
                <td>${r.shadow_choice}</td>
                <td>${r.lighting_choice}</td>
                <td><strong>${r.overall_choice}</strong></td>
                <td>${(r.decision_ms / 1000).toFixed(1)}s</td>
                <td><button class="btn" data-del="${r.pair_id}" style="padding:3px 8px;font-size:11px;">Delete</button></td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
    body.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pid = btn.dataset.del;
        if (app.apiBase) {
          await fetch(`${app.apiBase}/api/votes/${encodeURIComponent(pid)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${app.token}` },
          }).catch(() => {});
        }
        const rem = loadLocalVotes().filter((v) => !(v.participant_id === app.token && v.pair_id === pid));
        saveLocalVotes(rem);
        app.votesByPair.delete(pid);
        openMyVotesModal();
        rebuildQueue();
      });
    });
  }
  $("votes-modal").classList.add("open");
}

function downloadVotesJson() {
  const rows = Array.from(app.votesByPair.values());
  const blob = new Blob([JSON.stringify({ participant: app.displayName, votes: rows }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `photoplace_2afc_${app.displayName.replace(/\W+/g, "_")}.json`;
  a.click();
}

// ============================================================================
// Event Wiring + Keyboard Shortcuts
// ============================================================================
$("btn-start").addEventListener("click", handleLogin);
$("btn-logout").addEventListener("click", () => {
  localStorage.removeItem(STORE.token);
  location.reload();
});
$("btn-my-votes").addEventListener("click", openMyVotesModal);
$("btn-review-done").addEventListener("click", openMyVotesModal);
$("btn-close-votes").addEventListener("click", () => $("votes-modal").classList.remove("open"));
$("btn-dl-json").addEventListener("click", downloadVotesJson);
$("btn-export-local").addEventListener("click", downloadVotesJson);

$("btn-toggle-ref").addEventListener("click", () => {
  $("ref-drawer").classList.toggle("open");
});
$("btn-sync-play").addEventListener("click", toggleSyncVideos);
$("btn-sync-restart").addEventListener("click", restartSyncVideos);
$("btn-submit").addEventListener("click", submitCurrentVote);
$("btn-skip").addEventListener("click", () => {
  if (app.queue.length > 1) {
    const skipped = app.queue.splice(app.currentIdx, 1)[0];
    app.queue.push(skipped);
    renderCurrentPair();
    showToast("Skipped to end of queue");
  }
});

document.querySelectorAll(".choice-btn").forEach((btn) => {
  btn.addEventListener("click", () => setPick(btn.dataset.crit, btn.dataset.val));
});

document.querySelectorAll(".filter-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".filter-tab").forEach((t) => t.classList.toggle("active", t === tab));
    app.filter = tab.dataset.filter;
    rebuildQueue();
  });
});

window.addEventListener("keydown", (e) => {
  if ($("study-view").style.display === "none") return;
  if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
  if (e.key === "1") {
    setPick("shadow", "A"); setPick("lighting", "A"); setPick("overall", "A");
  } else if (e.key === "2") {
    setPick("shadow", "B"); setPick("lighting", "B"); setPick("overall", "B");
  } else if (e.code === "Space" && app.vidA) {
    e.preventDefault();
    toggleSyncVideos();
  } else if (e.key === "Enter" && !$("btn-submit").disabled) {
    submitCurrentVote();
  } else if (e.key.toLowerCase() === "s") {
    $("btn-skip").click();
  }
});

// Auto-restore session if returning rater
(function bootstrap() {
  $("inp-name").value = localStorage.getItem(STORE.name) || "";
  $("inp-code").value = localStorage.getItem(STORE.code) || "photoplace2026";
  $("inp-api").value = localStorage.getItem(STORE.apiBase) || DEFAULT_API_BASE;
  const tok = localStorage.getItem(STORE.token);
  if (tok) {
    app.apiBase = localStorage.getItem(STORE.apiBase) || DEFAULT_API_BASE;
    app.token = tok;
    app.displayName = localStorage.getItem(STORE.name) || "Reviewer";
    app.isAdmin = localStorage.getItem(STORE.isAdmin) === "1";
    enterStudy();
  }
})();
