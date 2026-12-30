(async function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtBytes = (b) => b ? (b >= 1048576 ? (b / 1048576).toFixed(2) + " MB" : Math.round(b / 1024) + " KB") : "—";
  const fmtNum = (n) => Number(n || 0).toLocaleString("en-US");
  const outcomeCls = (o) => o === "G" ? "b-ok" : o === "B" ? "b-bad" : "b-mid";

  const resp = await fetch("demo/data.json");
  const data = await resp.json();
  document.getElementById("subtitle").textContent = data.subtitle;
  document.getElementById("meta-chips").innerHTML = [
    data.model, `${data.date}`, `${data.summary.showcase_cases} Complex Cases`
  ].map((t) => `<span class="chip">${esc(t)}</span>`).join("");

  const s = data.summary;
  const kpiDefs = [
    ["Tall / Corrupt Rows", `${s.dev50_corrupt_rows} / ${s.dev50_excess_rows}`, "Dev 50 (>720pt / 180–720pt)", true],
    ["Formal AI-Color Flags", s.dev50_formal_flags, "Pure B&W print-ready (vs 5/9 v0.4.2)", true],
    ["Non-Formal Leak", s.dev50_nonformal_leak, "Down from 19/37 in v0.5.0", true],
    ["Word Count Targets", s.dev50_wc_hit, "Incl. 约2k/约10k exact scoping", true],
    ["TOC & Glitches", s.dev50_toc_glitches, "Unupdated / mismatch / %% / floats", true],
    ["Layout Fit GSB", s.dev50_layout_fit_gsb, "vs v0.4.2-ds (n=49)", true],
    ["Blind OV22 Full Scores", s.ov22_full, "Up from 1/22 in v0.4.2-ds", false],
  ];
  document.getElementById("kpis").innerHTML = kpiDefs.map(([l, v, sub, good]) =>
    `<div class="kpi"><div class="lbl">${esc(l)}</div><div class="val ${good ? "good" : ""}">${esc(v)}</div><div class="sub">${esc(sub)}</div></div>`
  ).join("");

  let activeTab = "ALL";
  let query = "";
  let globalCmp = false;
  const cmpMode = {};
  let lbItems = [];
  let lbIdx = 0;

  const tabsDef = [
    ["ALL", `All (${s.showcase_cases})`],
    ["S1", `S1 Long-Form & Formal (${s.s1})`],
    ["S2", `S2 Multi-File Data (${s.s2})`],
    ["S3", `S3 OOXML Surgery & Multi-File (${s.s3})`],
    ["FORMAL", `Formal Print Fixes (${s.formal_fixes})`],
  ];
  const tabsEl = document.getElementById("tabs");
  tabsEl.innerHTML = tabsDef.map(([k, lbl]) => `<button type="button" class="tab ${k === activeTab ? "on" : ""}" data-tab="${k}">${esc(lbl)}</button>`).join("");
  tabsEl.onclick = (e) => {
    const b = e.target.closest("button[data-tab]");
    if (!b) return;
    activeTab = b.dataset.tab;
    tabsEl.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === b));
    render();
  };
  document.getElementById("search").oninput = (e) => { query = e.target.value.trim().toLowerCase(); render(); };
  document.getElementById("toggle-all-cmp").onclick = () => {
    globalCmp = !globalCmp;
    data.cases.forEach((c) => { cmpMode[c.id] = globalCmp; });
    render();
  };

  function rowAuditHtml(v) {
    if (!v || !v.exists) return "—";
    if (v.corrupt_gt720 > 0) return `<span class="m-bad">${v.corrupt_gt720} corrupt (max ${fmtNum(v.max_corrupt_pt)}pt!)</span>`;
    if (v.excess_180_720 > 0) return `<span class="m-warn">${v.excess_180_720} tall (max ${fmtNum(v.max_excess_pt)}pt)</span>`;
    return `<span class="m-good">0 (clean)</span>`;
  }
  function colorHtml(v, formal) {
    if (!formal) return `<span>Modern Navy</span>`;
    if (!v || !v.exists) return "—";
    if (v.formal_color_flag) {
      const d = v.formal_color_detail ? ` (${v.formal_color_detail.runs} runs / ${v.formal_color_detail.cells} cells)` : "";
      return `<span class="m-bad">Colored${esc(d)}</span>`;
    }
    return `<span class="m-good">Clean B&amp;W</span>`;
  }
  function tocHtml(v) {
    if (!v || !v.exists) return "—";
    const probs = [];
    if (v.unupdated_toc) probs.push("unupdated");
    if (v.toc_page_mismatch) probs.push(`${v.toc_page_mismatch} mismatch`);
    if (v.formatting_glitches) probs.push(`${v.formatting_glitches} glitch`);
    return probs.length ? `<span class="m-bad">${esc(probs.join(", "))}</span>` : `<span class="m-good">Clean</span>`;
  }
  function stripHtml(pages, label, cls, cid) {
    if (!pages || !pages.length) return `<div class="strip-lbl ${cls}">${esc(label)} — no rendered pages</div>`;
    return `<div class="strip-lbl ${cls}">${esc(label)} (${pages.length} representative pages)</div><div class="thumbs">` +
      pages.map((p) => `<div class="thumb"><img loading="lazy" src="${esc(p.src)}" alt="${esc(cid)} ${esc(label)} p.${p.page}" data-lb-src="${esc(p.src)}" data-lb-cap="${esc(`${cid} · ${label} · Page ${p.page}`)}"><span>p.${p.page}</span></div>`).join("") +
      `</div>`;
  }

  function render() {
    const list = data.cases.filter((c) => {
      if (activeTab === "FORMAL" && !c.formal_badge) return false;
      if (activeTab !== "ALL" && activeTab !== "FORMAL" && c.scenario !== activeTab) return false;
      if (query) {
        const hay = [c.id, c.title, c.tag, c.highlight, c.query, ...(c.input_files || [])].join(" ").toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
    const grid = document.getElementById("grid");
    if (!list.length) { grid.innerHTML = `<div class="card">No matching cases.</div>`; return; }
    grid.innerHTML = list.map((c) => {
      const isCmp = !!cmpMode[c.id];
      const v51 = c.v051, v42 = c.v042;
      const gsb = c.gsb;
      const dimLabels = { task_completion: "Task", content_quality: "Content", layout_fit: "Layout", appearance: "Appear" };
      const dimHtml = gsb ? `<span class="badge ${outcomeCls(gsb.outcome)}">GSB: ${esc(gsb.outcome)}</span>` +
        Object.entries(gsb.dimensions || {}).map(([k, v]) => `<span class="dim ${outcomeCls(v)}">${esc(dimLabels[k] || k)}:${esc(v)}</span>`).join("") : "";
      const scCls = c.scenario === "S1" ? "b-s1" : c.scenario === "S2" ? "b-s2" : "b-s3";
      const styleBadge = c.formal_badge ? `<span class="badge b-formal">Formal Print 黑白打印</span>` : `<span class="badge b-modern">Modern Navy</span>`;
      const wcNote = c.wc_target ? ` (target: ${esc(c.wc_target.raw)})` : "";
      const dl51 = v51 && v51.docx ? `<a class="btn btn-pri" href="${esc(v51.docx)}" download="${esc(c.id)}_v051.docx">&#8595; v0.5.1-ds .docx (${fmtBytes(v51.docx_bytes)})</a>` : (v51 && v51.docx_skipped_large ? `<span class="chip">v0.5.1 .docx &gt;8MB (${fmtBytes(v51.docx_bytes)})</span>` : "");
      const dl42 = v42 && v42.docx ? `<a class="btn btn-sec" href="${esc(v42.docx)}" download="${esc(c.id)}_v042.docx">&#8595; v0.4.2-ds .docx (${fmtBytes(v42.docx_bytes)})</a>` : (v42 && v42.docx_skipped_large ? `<span class="chip">v0.4.2 .docx &gt;8MB (${fmtBytes(v42.docx_bytes)})</span>` : "");
      const filesHtml = (c.input_files || []).length ? `<div class="files">${c.input_files.map((f) => `<span class="file-chip">${esc(f)}</span>`).join("")}</div>` : "";
      const pagesHtml = isCmp
        ? stripHtml(v51.rendered_pages, `v0.5.1-ds (${v51.pages}p)`, "v51", c.id) + stripHtml(v42.rendered_pages, `v0.4.2-ds (${v42.pages}p)`, "v42", c.id)
        : stripHtml(v51.rendered_pages, `v0.5.1-ds (${v51.pages}p total)`, "v51", c.id);
      const judgeHtml = gsb && gsb.evidence ? `<div class="judge"><strong>Judge summary:</strong> ${esc(gsb.evidence)}${gsb.evidence.length >= 258 ? "…" : ""}</div>` : "";
      return `<article class="card" data-cid="${esc(c.id)}">
        <div class="head">
          <div class="head-left">
            <span class="cid">${esc(c.id)}</span>
            <span class="badge ${scCls}">${esc(c.scenario)}</span>
            ${styleBadge}
            <span class="badge b-tag">${esc(c.tag)}</span>
            <span class="ctitle">${esc(c.title)}</span>
          </div>
          <div class="dims">${dimHtml}</div>
        </div>
        <div class="hl">${esc(c.highlight)}</div>
        <details class="prompt"><summary>Full user prompt${c.input_files.length ? ` &middot; ${c.input_files.length} input file(s)` : ""}</summary><div class="qtext">${esc(c.query)}</div>${filesHtml}</details>
        <table class="metrics">
          <thead><tr><th>Version</th><th>Pages</th><th>Words (body / total)${wcNote}</th><th>Tables / Media</th><th>Row Height Audit</th><th>Style / Color</th><th>TOC / Glitches</th></tr></thead>
          <tbody>
            <tr><td><strong>v0.5.1-ds</strong></td><td>${v51.pages}p</td><td>${fmtNum(v51.body_words)} / ${fmtNum(v51.total_words)}</td><td>${v51.tables} tbl / ${v51.images} img</td><td>${rowAuditHtml(v51)}</td><td>${colorHtml(v51, c.formal_badge)}</td><td>${tocHtml(v51)}</td></tr>
            <tr><td>v0.4.2-ds</td><td>${v42.pages}p</td><td>${fmtNum(v42.body_words)} / ${fmtNum(v42.total_words)}</td><td>${v42.tables} tbl / ${v42.images} img</td><td>${rowAuditHtml(v42)}</td><td>${colorHtml(v42, c.formal_badge)}</td><td>${tocHtml(v42)}</td></tr>
          </tbody>
        </table>
        <div class="toolbar">
          <div class="mode-grp">
            <button type="button" class="mbtn ${!isCmp ? "on" : ""}" data-mode="single" data-id="${esc(c.id)}">v0.5.1-ds Pages</button>
            <button type="button" class="mbtn ${isCmp ? "on" : ""}" data-mode="cmp" data-id="${esc(c.id)}">Compare vs v0.4.2-ds</button>
          </div>
          <div class="dl-grp">${dl51}${dl42}</div>
        </div>
        ${pagesHtml}
        ${judgeHtml}
      </article>`;
    }).join("");
  }

  document.getElementById("grid").onclick = (e) => {
    const mb = e.target.closest("button[data-mode]");
    if (mb) { cmpMode[mb.dataset.id] = mb.dataset.mode === "cmp"; render(); return; }
    const img = e.target.closest("img[data-lb-src]");
    if (img) {
      const card = img.closest("article.card");
      lbItems = Array.from(card.querySelectorAll("img[data-lb-src]")).map((el) => ({ src: el.dataset.lbSrc, cap: el.dataset.lbCap }));
      lbIdx = lbItems.findIndex((x) => x.src === img.dataset.lbSrc);
      showLb();
    }
  };

  const lb = document.getElementById("lb");
  const showLb = () => {
    if (!lbItems.length) return;
    const it = lbItems[(lbIdx + lbItems.length) % lbItems.length];
    document.getElementById("lb-img").src = it.src;
    document.getElementById("lb-cap").textContent = `${it.cap}  (${lbIdx + 1}/${lbItems.length})`;
    lb.classList.add("open"); lb.setAttribute("aria-hidden", "false");
  };
  const closeLb = () => { lb.classList.remove("open"); lb.setAttribute("aria-hidden", "true"); };
  document.getElementById("lb-prev").onclick = (e) => { e.stopPropagation(); lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; showLb(); };
  document.getElementById("lb-next").onclick = (e) => { e.stopPropagation(); lbIdx = (lbIdx + 1) % lbItems.length; showLb(); };
  document.getElementById("lb-close").onclick = closeLb;
  lb.onclick = (e) => { if (e.target === lb) closeLb(); };
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; showLb(); }
    if (e.key === "ArrowRight") { lbIdx = (lbIdx + 1) % lbItems.length; showLb(); }
  });
  render();
})();
