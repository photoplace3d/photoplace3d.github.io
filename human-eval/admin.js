// PhotoPlace 2AFC Human Study — Admin Analytics & Paper-Ready CSV Export

const STORE = {
  apiBase: "pp_2afc_api_base",
  token: "pp_2afc_token",
  localVotes: "pp_2afc_local_votes_v1",
};

let allVotes = [];
let mediaFilter = "all";

function wilsonCI(wins, n) {
  if (n <= 0) return [0, 0];
  const z = 1.96;
  const p = wins / n;
  const denom = 1 + (z * z) / n;
  const center = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
  return [Math.max(0, (center - half) * 100), Math.min(100, (center + half) * 100)];
}

async function loadData() {
  const apiBase = (localStorage.getItem(STORE.apiBase) || "").trim();
  const token = (localStorage.getItem(STORE.token) || "").trim();

  if (apiBase && token) {
    try {
      const resp = await fetch(`${apiBase}/api/admin/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resp.ok) {
        const js = await resp.json();
        allVotes = js.votes || [];
        document.getElementById("admin-source-pill").textContent = "Live Worker D1";
        render();
        return;
      }
    } catch {}
  }

  // Fallback to Local Preview browser storage
  try {
    allVotes = JSON.parse(localStorage.getItem(STORE.localVotes) || "[]");
  } catch {
    allVotes = [];
  }
  document.getElementById("admin-source-pill").textContent = "Local Preview Storage";
  render();
}

function render() {
  const votes = mediaFilter === "all" ? allVotes : allVotes.filter((v) => v.media_type === mediaFilter);
  const nonAttn = votes.filter((v) => !v.is_attention_check);
  const attn = votes.filter((v) => !!v.is_attention_check);

  const raters = new Set(votes.map((v) => v.participant_id));
  const ovWins = nonAttn.filter((v) => v.overall_winner === "photoplace").length;
  const attnPass = attn.filter((v) => Number(v.attention_passed) === 1).length;

  document.getElementById("kpi-raters").textContent = String(raters.size);
  document.getElementById("kpi-votes").textContent = String(votes.length);
  document.getElementById("kpi-overall").textContent = nonAttn.length ? `${((100 * ovWins) / nonAttn.length).toFixed(1)}%` : "--%";
  document.getElementById("kpi-attn").textContent = attn.length ? `${((100 * attnPass) / attn.length).toFixed(0)}%` : "N/A";

  // Group by baseline
  const byBase = new Map();
  for (const v of nonAttn) {
    if (!byBase.has(v.baseline_name)) byBase.set(v.baseline_name, []);
    byBase.get(v.baseline_name).push(v);
  }

  const fmtCell = (rows, field) => {
    const n = rows.length;
    if (!n) return "--";
    const w = rows.filter((r) => r[field] === "photoplace").length;
    const [lo, hi] = wilsonCI(w, n);
    return `<strong>${((100 * w) / n).toFixed(1)}%</strong> <span style="color:#94a3b8;font-size:11px;">[${lo.toFixed(0)}–${hi.toFixed(0)}%]</span>`;
  };

  if (byBase.size === 0) {
    document.getElementById("baseline-table-wrap").innerHTML = "<p style='color:#94a3b8;font-size:13px;'>No votes recorded yet for this filter — submit a few votes in the study view to preview live stats!</p>";
  } else {
    let rowsHtml = "";
    for (const [bname, rows] of byBase.entries()) {
      rowsHtml += `<tr>
        <td><code>PhotoPlace vs. ${bname}</code></td>
        <td>${rows.length}</td>
        <td>${fmtCell(rows, "shadow_winner")}</td>
        <td>${fmtCell(rows, "lighting_winner")}</td>
        <td>${fmtCell(rows, "overall_winner")}</td>
      </tr>`;
    }
    document.getElementById("baseline-table-wrap").innerHTML = `
      <table>
        <thead><tr><th>Comparison</th><th>N Votes</th><th>Shadow Grounding ↑</th><th>Lighting Harmony ↑</th><th>Overall Realism ↑</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>`;
  }

  // Per-participant summary
  const byRater = new Map();
  for (const v of votes) {
    const key = v.participant_id;
    if (!byRater.has(key)) byRater.set(key, { name: v.display_name || key.slice(0, 8), rows: [] });
    byRater.get(key).rows.push(v);
  }
  let rHtml = "";
  for (const [pid, info] of byRater.entries()) {
    const rAttn = info.rows.filter((r) => !!r.is_attention_check);
    const rPass = rAttn.filter((r) => Number(r.attention_passed) === 1).length;
    const medMs = info.rows.reduce((a, b) => a + Number(b.decision_ms || 0), 0) / Math.max(1, info.rows.length);
    rHtml += `<tr>
      <td><strong>${info.name}</strong> <span style="color:#64748b;font-size:11px;">(${pid.slice(0, 8)})</span></td>
      <td>${info.rows.length}</td>
      <td>${(medMs / 1000).toFixed(1)} s/pair</td>
      <td>${rAttn.length ? `${rPass}/${rAttn.length}` : "—"}</td>
    </tr>`;
  }
  document.getElementById("rater-table-wrap").innerHTML = byRater.size
    ? `<table><thead><tr><th>Participant</th><th>Votes</th><th>Avg Decision Time</th><th>Attention Checks</th></tr></thead><tbody>${rHtml}</tbody></table>`
    : "<p style='color:#94a3b8;font-size:13px;'>No participants yet.</p>";
}

document.getElementById("btn-refresh").addEventListener("click", loadData);
document.getElementById("btn-export-csv").addEventListener("click", () => {
  const cols = [
    "vote_id","participant_id","display_name","pair_id","scene_id","media_type",
    "baseline_name","left_method","right_method","shadow_choice","lighting_choice",
    "overall_choice","shadow_winner","lighting_winner","overall_winner",
    "is_attention_check","attention_passed","decision_ms","updated_at"
  ];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...allVotes.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "photoplace_2afc_votes.csv";
  a.click();
});

document.querySelectorAll("[data-mt]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-mt]").forEach((b) => b.classList.toggle("active", b === btn));
    mediaFilter = btn.dataset.mt;
    render();
  });
});

loadData();
