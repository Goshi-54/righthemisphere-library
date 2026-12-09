(async () => {
  const $ = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const FOLDER_ID = document.body.dataset.folder || "depure";
  const VER = "20261209g";
  const withVer = u => {
    if (!u) return "";
    const [basePart, hashPart] = u.split("#");
    const sep = basePart.includes("?") ? "&" : "?";
    return basePart + sep + "v=" + VER + (hashPart != null ? "#" + hashPart : "");
  };
  const resolveSrc = s => {
    if (!s) return "";
    if (/^(https?:|\/|data:)/i.test(s)) return s;
    return "../" + s;
  };
  const resolveShelf = s => {
    if (!s) return "";
    if (/^(https?:|\/)/i.test(s)) return withVer(s);
    return withVer("../" + s);
  };
  const isVid = s => /\.(mp4|mov|webm)(\?|$)/i.test(s || "");

  let HUB;
  try {
    const res = await fetch("../../data/hub.json?v=" + VER, { cache: "no-store" });
    HUB = await res.json();
  } catch (e) {
    document.getElementById("panel").textContent = "データを読み込めませんでした。";
    return;
  }

  const FMETA = (HUB.folders || []).find(f => f.id === FOLDER_ID) || { id: FOLDER_ID, title: FOLDER_ID };
  const driveBtn = document.getElementById("drive-root");
  if (driveBtn) {
    driveBtn.href = FMETA.drive_url || (HUB.links && HUB.links.drive_meta_root) || "#";
  }
  const edBtn = document.getElementById("editor-shelf");
  if (edBtn) {
    if (FMETA.editor_url) {
      edBtn.href = withVer(FMETA.editor_url);
      edBtn.textContent = (FMETA.editor_label || "編集者用棚を見る") + " →";
    } else {
      edBtn.remove();
    }
  }

  const players = new Set();
  function makeFramePlayer(img, rawFrames) {
    const frames = rawFrames.map(fr => ({ src: resolveSrc(fr.src), ms: fr.ms || 360 }));
    const p = { img, frames, i: 0, t: null, on: false };
    p.show = idx => { p.i = idx; img.src = frames[idx].src; };
    p.step = () => { p.show((p.i + 1) % frames.length); p.t = setTimeout(p.step, frames[p.i].ms); };
    p.play = () => { if (p.on || frames.length < 2) return; p.on = true; p.t = setTimeout(p.step, frames[p.i].ms); };
    p.stop = () => { p.on = false; clearTimeout(p.t); };
    p.show(0);
    players.add(p);
    return p;
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const p = e.target._fp;
    if (!p) return;
    e.isIntersecting ? p.play() : p.stop();
  }), { rootMargin: "80px" });
  function stopAllPlayers() {
    players.forEach(p => { p.stop(); if (p.img && p.img.parentElement) io.unobserve(p.img.parentElement); });
    players.clear();
  }

  function copyText(text, btn, origLabel) {
    const finish = ok => {
      btn.textContent = ok ? "写しました" : "選択しました";
      setTimeout(() => { btn.textContent = origLabel; }, 1500);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.focus(); ta.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); finish(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => finish(true), fallback);
    } else {
      fallback();
    }
  }
  function makeCopyBtn(text, label = "写す") {
    const b = $("button", "small-btn", label); b.type = "button";
    b.addEventListener("click", ev => { ev.stopPropagation(); copyText(text, b, label); });
    return b;
  }

  const ALL_CATS = HUB.categories || [];
  const CATS = ALL_CATS.filter(c => c.folder === FOLDER_ID);
  const TABS = [
    { id: "home", label: "TOP", render: renderHome },
    ...CATS.map(c => ({
      id: c.id,
      group: c.group,
      label: c.label,
      title: c.title || c.label,
      n: c.count || 0,
      cat: c,
      render: () => renderCategory(c)
    }))
  ];

  const side = document.getElementById("side"), root = document.documentElement, panel = document.getElementById("panel");
  const narrow = matchMedia("(max-width:820px)");
  const fromHash = () => {
    const qTab = new URLSearchParams(window.location.search).get("tab") || "";
    const raw = decodeURIComponent((window.location.hash || "").slice(1)) || qTab;
    const norm = raw === "minichara" ? "minichara_lip" : (raw === "vtuber" ? "vtuber_lip" : raw);
    if (TABS.some(t => t.id === norm)) return norm;
    const other = ALL_CATS.find(c => c.id === norm);
    if (other && other.folder && other.folder !== FOLDER_ID) {
      window.location.href = "../" + other.folder + "/?v=" + VER + "#" + norm;
    }
    return "home";
  };
  let current = fromHash();
  const state = { q: "", bg: "checker", docIdx: 0 };

  let curGroup = null;
  TABS.forEach(t => {
    if (t.group && t.group !== curGroup) { curGroup = t.group; side.append($("h2", "", curGroup)); }
    const b = $("button", "", t.label); b.type = "button";
    if (t.n != null && t.n > 0) b.append($("span", "", String(t.n)));
    b.addEventListener("click", () => go(t.id));
    t.btn = b; side.append(b);
  });

  function setBgMode(mode) {
    state.bg = mode;
    document.body.classList.toggle("bg-white", mode === "white");
    document.body.classList.toggle("bg-dark", mode === "dark");
  }

  function go(id) {
    if (narrow.matches) setMenu(false);
    state.q = ""; state.docIdx = 0;
    if (id === current) { window.scrollTo(0, 0); return; }
    if (id === "home") {
      const sp = new URLSearchParams(window.location.search); sp.delete("tab");
      const qs = sp.toString();
      window.history.pushState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
      current = "home"; draw();
    } else {
      window.location.hash = id;
    }
  }
  const onNav = () => { const h = fromHash(); if (h !== current) { state.q = ""; state.docIdx = 0; current = h; draw(); } };
  addEventListener("hashchange", onNav); addEventListener("popstate", onNav);

  let wideOpen = true;
  try { wideOpen = localStorage.getItem("meta-menu") !== "closed"; } catch (e) {}
  function setMenu(open) {
    if (narrow.matches) { root.classList.toggle("side-open", open); root.classList.remove("side-closed"); }
    else { wideOpen = open; root.classList.toggle("side-closed", !open); root.classList.remove("side-open"); try { localStorage.setItem("meta-menu", open ? "open" : "closed"); } catch (e) {} }
    document.getElementById("menu-btn").setAttribute("aria-expanded", String(open));
  }
  const menuOpen = () => narrow.matches ? root.classList.contains("side-open") : !root.classList.contains("side-closed");
  document.getElementById("menu-btn").addEventListener("click", () => setMenu(!menuOpen()));
  document.getElementById("scrim").addEventListener("click", () => setMenu(false));
  narrow.addEventListener("change", () => setMenu(narrow.matches ? false : wideOpen));
  setMenu(narrow.matches ? false : wideOpen);

  function firstItemOf(cat) {
    for (const g of (cat.groups || [])) {
      for (const it of (g.items || [])) {
        if (it.src && !isVid(it.src)) return it;
      }
      for (const it of (g.items || [])) {
        if (it.src) return it;
      }
    }
    return null;
  }

  function draw() {
    stopAllPlayers();
    TABS.forEach(t => t.id === current ? t.btn.setAttribute("aria-current", "page") : t.btn.removeAttribute("aria-current"));
    const t = TABS.find(x => x.id === current) || TABS[0];
    document.getElementById("page-title").textContent = t.id === "home" ? `${FMETA.title || ""}｜リファレンス・制作フロー一覧` : (t.title || t.label);
    const crumbCur = document.getElementById("crumb-current");
    if (crumbCur) crumbCur.textContent = t.id === "home" ? (FMETA.title || "") : `${FMETA.title || ""} / ${t.label}`;
    panel.replaceChildren();
    t.render();
    window.scrollTo(0, 0);
  }

  function renderHome() {
    let grp = null, tiles = null;
    TABS.filter(t => t.group).forEach(t => {
      if (t.group !== grp) { grp = t.group; panel.append($("h3", "home-group", grp)); tiles = $("div", "tiles"); panel.append(tiles); }
      const b = $("button", "tile"); b.type = "button";
      const th = $("div", "thumb");
      const firstIt = t.cat ? firstItemOf(t.cat) : null;
      if (firstIt) {
        const m = resolveSrc(firstIt.src);
        if (firstIt.frames && firstIt.frames.length > 1) {
          const im = $("img"); im.alt = ""; im.loading = "lazy"; th.append(im);
          th._fp = makeFramePlayer(im, firstIt.frames); io.observe(th);
        } else if (isVid(m)) {
          const v = $("video"); v.muted = true; v.playsInline = true; v.preload = "metadata"; v.src = m + "#t=0.3"; th.append(v);
        } else {
          const im = $("img", firstIt.pixel ? "pixel" : ""); im.alt = ""; im.loading = "lazy"; im.src = m; th.append(im);
        }
      } else {
        th.append($("div", "txt-mark", (t.cat && t.cat.summary) || "制作フロー・仕様記録"));
      }
      const cap = $("div", "cap", t.label);
      if (t.n > 0) cap.append($("span", "", String(t.n)));
      b.append(th, cap); b.addEventListener("click", () => go(t.id)); tiles.append(b);
    });
  }

  function renderCategory(c) {
    if (c.summary) panel.append($("p", "lead", c.summary));
    const bar = $("div", "bar");
    if (c.shelf_url) {
      const a = $("a", "ghost-btn", (c.shelf_label || "公開棚を見る") + " →"); a.href = resolveShelf(c.shelf_url); bar.append(a);
    }
    if (c.drive_meta) {
      const d = $("a", "ghost-btn", "2・AI ドライブフォルダを開く ↗"); d.href = c.drive_meta; d.target = "_blank"; d.rel = "noopener"; bar.append(d);
    }
    if (bar.childNodes.length) panel.append(bar);

    const spec = $("section", "spec-box");
    spec.append($("h3", "", "正式な制作フロー・遵守ルール"));
    const sg = $("div", "spec-grid");
    if ((c.steps || []).length) {
      const col1 = $("div", "spec-col"); col1.append($("h3", "", "制作フロー（AI共通手順）"));
      const ol = $("ol"); c.steps.forEach(s => ol.append($("li", "", s))); col1.append(ol); sg.append(col1);
    }
    if ((c.rules || []).length) {
      const col2 = $("div", "spec-col"); col2.append($("h3", "", "守るルール・境界"));
      const ul = $("ul"); c.rules.forEach(r => ul.append($("li", "", r))); col2.append(ul); sg.append(col2);
    }
    spec.append(sg);
    const kv = $("div", "meta-kv");
    if (c.ref_location) {
      const r = $("div"); r.append($("strong", "", "リファレンス格納先"), $("code", "", c.ref_location), makeCopyBtn(c.ref_location, "パスを写す")); kv.append(r);
    }
    if (c.script_location) {
      const r = $("div"); r.append($("strong", "", "稼働スクリプト・仕様"), $("code", "", c.script_location), makeCopyBtn(c.script_location, "パスを写す")); kv.append(r);
    }
    if (c.command) {
      const r = $("div"); r.append($("strong", "", "実行コマンド（AI再現）"), $("code", "", c.command), makeCopyBtn(c.command, "コマンドを写す")); kv.append(r);
    }
    if (c.worklog_file) {
      const r = $("div"); r.append($("strong", "", "カテゴリ作業ログ正本"), $("code", "", c.worklog_file), makeCopyBtn(c.worklog_file, "パスを写す")); kv.append(r);
    }
    if (c.chatwork) {
      const r = $("div"); r.append($("strong", "", "運用区分"), $("span", "", c.chatwork)); kv.append(r);
    }
    if (kv.childNodes.length) spec.append(kv);
    panel.append(spec);

    const groups = c.groups || [];
    if (groups.length) {
      const flt = $("div", "filters");
      const inp = $("input", "search-in"); inp.type = "search"; inp.placeholder = "名前・ファイル名で絞り込み…"; inp.value = state.q;
      const sgBg = $("div", "seg");
      [["checker", "透過チェック"], ["white", "白背景"], ["dark", "暗背景"]].forEach(([k, lbl]) => {
        const bb = $("button", "", lbl); bb.type = "button"; bb.setAttribute("aria-pressed", String(state.bg === k));
        bb.addEventListener("click", () => { setBgMode(k); sgBg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === bb))); });
        sgBg.append(bb);
      });
      flt.append(inp, sgBg); panel.append(flt);
      const mount = $("div"); panel.append(mount);
      const renderGallery = () => {
        stopAllPlayers();
        mount.replaceChildren();
        const q = state.q.trim().toLowerCase();
        let shown = 0;
        groups.forEach(g => {
          const items = (g.items || []).filter(it => !q || (it.label || "").toLowerCase().includes(q) || (it.file || "").toLowerCase().includes(q));
          if (!items.length) return;
          shown += items.length;
          mount.append($("h3", "group-title", `${g.name}（${items.length}）`));
          const grid = $("div", "icon-grid");
          items.forEach(it => {
            const card = $("button", "icon-card"); card.type = "button";
            const mb = $("div", "media-box"), url = resolveSrc(it.src);
            if (it.frames && it.frames.length > 1) {
              const im = $("img"); im.alt = it.label || it.file || ""; mb.append(im);
              mb._fp = makeFramePlayer(im, it.frames); io.observe(mb);
            } else if (isVid(url)) {
              const v = $("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata"; v.src = url + "#t=0.2";
              card.addEventListener("mouseenter", () => v.play().catch(() => {}));
              card.addEventListener("mouseleave", () => { v.pause(); });
              mb.append(v, $("span", "vtag", "動画"));
            } else {
              const im = $("img", it.pixel ? "pixel" : ""); im.loading = "lazy"; im.decoding = "async"; im.alt = it.label || it.file || ""; im.src = url;
              mb.append(im);
            }
            if (it.role) {
              const rb = $("span", it.role === "主基準" ? "role-pill primary" : "role-pill sub", it.role);
              card.append(mb, rb, $("strong", "", it.label || it.file || ""));
            } else {
              card.append(mb, $("strong", "", it.label || it.file || ""));
            }
            card.addEventListener("click", () => openDetail(it, g.name, c));
            grid.append(card);
          });
          mount.append(grid);
        });
        if (!shown) mount.append($("p", "lead", "該当するリファレンスが見つかりませんでした。"));
      };
      inp.addEventListener("input", () => { state.q = inp.value; renderGallery(); });
      renderGallery();
    }

    const catLogs = c.worklogs || [];
    if (catLogs.length) {
      const lsec = $("section", "log-sec");
      const lhead = $("div", "log-head");
      lhead.append($("h3", "", `このカテゴリの作業ログ（${catLogs.length}件）`));
      if (HUB.links && HUB.links.worklog_sheet) {
        const sa = $("a", "ghost-btn", "全体作業ログ台帳シート ↗");
        sa.href = HUB.links.worklog_sheet; sa.target = "_blank"; sa.rel = "noopener";
        lhead.append(sa);
      }
      lsec.append(lhead);
      const list = $("div", "log-list");
      catLogs.forEach(w => {
        const card = $("article", "log-card");
        const top = $("div", "log-top");
        top.append($("strong", "", w.action || ""), $("span", "", `${w.date || ""}｜${w.actor || ""}`));
        if (w.status) top.append($("span", "log-badge", w.status));
        card.append(top);
        if (w.detail) card.append($("div", "log-body", w.detail));
        if (w.used_refs) card.append($("div", "log-sub", "対象正本：" + w.used_refs));
        if (w.note) card.append($("div", "log-sub", "注意点・教訓：" + w.note));
        list.append(card);
      });
      lsec.append(list);
      panel.append(lsec);
    }

    const docs = c.docs || [];
    if (docs.length) {
      const det = $("details", "docs-drawer");
      det.append($("summary", "", `詳細仕様書・手順書メモを見る（${docs.length}件）`));
      const tabs = $("div", "doc-tabs"), topRow = $("div", "bar"), pre = $("pre", "doc-pre"), endBar = $("div", "path-row");
      endBar.style.marginTop = "8px"; endBar.style.justifyContent = "space-between";
      const showDoc = idx => {
        state.docIdx = idx;
        const d = docs[idx] || docs[0];
        tabs.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
        topRow.replaceChildren($("strong", "", d.file || d.title || ""), makeCopyBtn(d.content || "", "上：全文を写す"));
        pre.textContent = d.content || "";
        endBar.replaceChildren($("span", "", "ここまで全文（隠れ文字なし）"), makeCopyBtn(d.content || "", "下：全文を写す"));
      };
      docs.forEach((d, idx) => {
        const tb = $("button", "small-btn", d.title || d.file || `資料${idx + 1}`); tb.type = "button";
        tb.addEventListener("click", () => showDoc(idx));
        tabs.append(tb);
      });
      det.append(tabs, topRow, pre, endBar);
      showDoc(0);
      panel.append(det);
    }
  }

  const dlg = document.getElementById("dlg");
  dlg.addEventListener("close", () => { if (dlg._fp) { dlg._fp.stop(); players.delete(dlg._fp); dlg._fp = null; } dlg.replaceChildren(); });
  dlg.addEventListener("click", ev => { if (ev.target === dlg) dlg.close(); });
  function openDetail(it, groupName, cat) {
    const head = $("div", "dlg-head"), h2 = $("h2", "", it.label || it.file || ""); h2.id = "dlg-title";
    const closeB = $("button", "small-btn", "閉じる"); closeB.type = "button"; closeB.addEventListener("click", () => dlg.close());
    head.append(h2, closeB);
    const body = $("div", "dlg-body");
    const st = $("div", "dlg-stage" + (state.bg === "white" ? " white" : state.bg === "dark" ? " dark" : ""));
    const url = resolveSrc(it.src);
    if (it.frames && it.frames.length > 1) {
      const im = $("img"); im.alt = it.label || ""; st.append(im);
      const fp = makeFramePlayer(im, it.frames); fp.play(); dlg._fp = fp;
    } else if (isVid(url)) {
      const v = $("video"); v.controls = true; v.autoplay = true; v.loop = true; v.playsInline = true; v.src = url; st.append(v);
    } else {
      const im = $("img", it.pixel ? "pixel" : ""); im.alt = it.label || ""; im.src = url; st.append(im);
    }
    const ctrl = $("div", "bar"); ctrl.style.margin = "0";
    const sg = $("div", "seg");
    [["checker", "透過チェック"], ["white", "白背景"], ["dark", "暗背景"]].forEach(([k, lbl]) => {
      const bb = $("button", "", lbl); bb.type = "button"; bb.setAttribute("aria-pressed", String(state.bg === k));
      bb.addEventListener("click", () => {
        setBgMode(k);
        st.className = "dlg-stage" + (k === "white" ? " white" : k === "dark" ? " dark" : "");
        sg.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String(x === bb)));
      });
      sg.append(bb);
    });
    const openRaw = $("a", "ghost-btn", "単体ファイルを開く ↗"); openRaw.href = url; openRaw.target = "_blank"; openRaw.rel = "noopener";
    ctrl.append(sg, openRaw);
    body.append(st, ctrl);
    if (it.file) {
      const r1 = $("div", "path-row"); r1.append($("strong", "", "ファイル名"), $("code", "", it.file), makeCopyBtn(it.file, "ファイル名を写す")); body.append(r1);
    }
    if (cat && cat.ref_location) {
      const baseLoc = cat.ref_location.split("（")[0].replace(/\/+$/, "");
      const fullRel = baseLoc.endsWith(".md") ? baseLoc : (baseLoc + "/" + (it.file || ""));
      const r2 = $("div", "path-row"); r2.append($("strong", "", "格納先目安"), $("code", "", fullRel), makeCopyBtn(fullRel, "パスを写す")); body.append(r2);
    }
    dlg.replaceChildren(head, body);
    dlg.showModal();
  }

  setBgMode(state.bg);
  draw();
})();
