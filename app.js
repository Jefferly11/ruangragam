/* RuangRagam 2.727: Main Application Script
 * Mengelola katalog 2.727 WBTbI resmi, video latar sinematik, pembaca cerita + audio TTS,
 * ringkasan Wikipedia langsung, peta statistik interaktif, kuis 2 mode, dan Paspor Budaya.
 */

(function () {
  "use strict";

  const PAGE_SIZE = 24;
  const STORAGE_FAV = "ruangragam_v2_favs";
  const STORAGE_READ = "ruangragam_v2_read";
  const STORAGE_STORIES = "ruangragam_v2_user_stories";
  const STORAGE_THEME = "ruangragam_v2_theme";

  const VIDEO_SCENES = [
    {
      label: "Candi Borobudur, Jawa Tengah",
      src: "https://upload.wikimedia.org/wikipedia/commons/1/1f/Borobudur_2019.webm",
      poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Borobudur_2019.webm/1280px-Borobudur_2019.webm.jpg"
    },
    {
      label: "Senja di Yogyakarta",
      src: "https://upload.wikimedia.org/wikipedia/commons/b/b6/Sunset_in_Yogyakarta.webm",
      poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Sunset_in_Yogyakarta.webm/1280px-Sunset_in_Yogyakarta.webm.jpg"
    },
    {
      label: "Tari Api Bali",
      src: "https://upload.wikimedia.org/wikipedia/commons/7/7d/Fire_Dance_Bali.webm",
      poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Fire_Dance_Bali.webm/500px-Fire_Dance_Bali.webm.jpg"
    },
    {
      label: "Baleganjur Bali",
      src: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Baleganjur_Bali.webm",
      poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Baleganjur_Bali.webm/500px-Baleganjur_Bali.webm.jpg"
    }
  ];

  const FONT_SCALES = [
    { label: "Normal", scale: 1 },
    { label: "Besar", scale: 1.15 },
    { label: "Ekstra", scale: 1.28 }
  ];

  const $ = (sel) => document.querySelector(sel);
  const esc = (str) =>
    String(str == null ? "" : str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[ch]));

  const state = {
    meta: null,
    items: [],
    filtered: [],
    page: 1,
    domainFilter: "Semua",
    regionFilter: "Semua",
    provinceFilter: "Semua",
    yearFilter: "Semua",
    sortBy: "featured",
    query: "",
    activeItem: null,
    fontScaleIdx: 0,
    isSpeaking: false,
    wikiAbort: null,
    lastFocused: null,
    quiz: {
      mode: "province",
      pool: "curated",
      score: 0,
      total: 0,
      streak: 0,
      current: null,
      locked: false
    }
  };

  /* ===== Storage Helpers ===== */
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* ignore storage quota errors */
    }
  }

  function getFavs() {
    return readJson(STORAGE_FAV, []).map(String);
  }

  function getRead() {
    return readJson(STORAGE_READ, []).map(String);
  }

  function getUserStories() {
    return readJson(STORAGE_STORIES, []);
  }

  function isFav(id) {
    return getFavs().includes(String(id));
  }

  function isRead(id) {
    return getRead().includes(String(id));
  }

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window._rrToast);
    window._rrToast = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ===== Theme Toggle (Light / Dark) ===== */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#themeToggle");
    const isDark = theme === "dark";
    btn.textContent = isDark ? "Mode Terang" : "Mode Gelap";
    btn.setAttribute("aria-pressed", String(isDark));
    writeJson(STORAGE_THEME, theme);
  }

  function initTheme() {
    const saved = readJson(STORAGE_THEME, null);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else {
      applyTheme("light");
    }
    $("#themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  /* ===== Mobile Navigation ===== */
  function initNav() {
    const btn = $("#menuToggle");
    const nav = $("#navLinks");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Tutup" : "Menu";
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "Menu";
      });
    });

    const prog = $("#scrollProgress");
    window.addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      prog.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0%";
    }, { passive: true });
  }

  /* ===== Cinematic Background Video ===== */
  function initHeroVideo() {
    const video = $("#heroVideo");
    const pauseBtn = $("#videoPauseBtn");
    const caption = $("#sceneCaption");
    const sceneButtons = document.querySelectorAll(".scene-btn");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function updatePauseLabel(paused) {
      pauseBtn.textContent = paused ? "Putar video" : "Jeda video";
      pauseBtn.setAttribute("aria-pressed", String(paused));
    }

    if (prefersReduced) {
      video.removeAttribute("autoplay");
      video.pause();
      updatePauseLabel(true);
    }

    pauseBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(() => {});
        updatePauseLabel(false);
      } else {
        video.pause();
        updatePauseLabel(true);
      }
    });

    sceneButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.scene);
        const scene = VIDEO_SCENES[idx];
        if (!scene) return;
        sceneButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        caption.textContent = scene.label;
        const wasPaused = video.paused;
        video.poster = scene.poster;
        const source = video.querySelector("source");
        if (source) {
          source.src = scene.src;
        } else {
          video.src = scene.src;
        }
        video.load();
        if (!wasPaused && !prefersReduced) {
          video.play().catch(() => {});
        }
        showToast("Latar video diganti: " + scene.label);
      });
    });
  }

  /* ===== Load 2,727 WBTbI Dataset ===== */
  async function loadDataset() {
    try {
      const res = await fetch("data/wbtb-2727.json");
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      state.meta = data.meta;

      const domains = data.meta.domains;
      const provinces = data.meta.provinces;
      const regions = data.meta.regions;
      const subcats = data.meta.subcats;

      const officialItems = data.items.map((row) => {
        const prov = provinces[row[2]];
        const name = row[1];
        const wikiRaw = row[7];
        const wikiTitle = wikiRaw === "=" ? name : wikiRaw;
        return {
          id: String(row[0]),
          name: name,
          province: prov,
          region: regions[prov] || "Nusantara",
          domainIdx: row[3],
          domain: domains[row[3]],
          year: row[4],
          reg: row[5],
          subcat: subcats[row[6]],
          wikiTitle: wikiTitle,
          isUnesco: row[8] === 1,
          isCommunity: false
        };
      });

      state.items = officialItems;
      populateFilterSelects();
      renderSpotlight();
      renderDistributionBars();
      applyFiltersAndRender();
      initQuiz();
      renderPaspor();
    } catch (err) {
      $("#cultureGrid").innerHTML = `
        <div class="state-box state-error">
          <h3>Gagal memuat arsip 2.727 budaya</h3>
          <p>Pastikan halaman dibuka melalui server web (bukan langsung file://) agar file data/wbtb-2727.json dapat dibaca oleh browser.</p>
          <button type="button" class="btn btn-primary btn-sm" id="retryLoadBtn">Coba muat ulang</button>
        </div>
      `;
      const retry = $("#retryLoadBtn");
      if (retry) retry.addEventListener("click", loadDataset);
    }
  }

  function getAllItems() {
    const userStories = getUserStories().map((u) => ({
      id: u.id,
      name: u.name,
      province: u.province,
      region: (state.meta && state.meta.regions[u.province]) || "Nusantara",
      domainIdx: Number(u.domainIdx),
      domain: (state.meta && state.meta.domains[Number(u.domainIdx)]) || "Tradisi Komunitas",
      year: new Date().getFullYear(),
      reg: "",
      subcat: "Cerita Komunitas",
      wikiTitle: "",
      isUnesco: false,
      isCommunity: true,
      customStory: u.text,
      customSource: u.source
    }));
    return userStories.concat(state.items);
  }

  function populateFilterSelects() {
    const regions = [...new Set(Object.values(state.meta.regions))].sort();
    const regionSelect = $("#regionSelect");
    regions.forEach((r) => {
      const opt = document.createElement("option");
      opt.value = r;
      opt.textContent = r;
      regionSelect.appendChild(opt);
    });

    const provSelect = $("#provinceSelect");
    const formProv = $("#storyProvince");
    state.meta.provinces.forEach((p) => {
      const opt1 = document.createElement("option");
      opt1.value = p;
      opt1.textContent = p;
      provSelect.appendChild(opt1);

      const opt2 = document.createElement("option");
      opt2.value = p;
      opt2.textContent = p;
      formProv.appendChild(opt2);
    });

    const years = [...new Set(state.items.map((x) => x.year))].sort((a, b) => b - a);
    const yearSelect = $("#yearSelect");
    years.forEach((y) => {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      yearSelect.appendChild(opt);
    });
  }

  /* ===== Hero Spotlight ===== */
  function renderSpotlight() {
    const featured = state.items.filter(
      (i) => i.isUnesco || window.RUANGRAGAM_STORIES.getStory(i).isCurated
    );
    const pick = featured[Math.floor(Math.random() * featured.length)] || state.items[0];
    if (!pick) return;
    const story = window.RUANGRAGAM_STORIES.getStory(pick);
    $("#spotlightMeta").textContent = `${pick.province} · Penetapan ${pick.year}`;
    $("#spotlightTitle").textContent = pick.name;
    $("#spotlightHook").textContent = story.hook;
    $("#spotlightOpenBtn").onclick = () => openStoryModal(pick.id);
  }

  /* ===== Filter, Sort & Render Catalog ===== */
  function applyFiltersAndRender(resetPage = true) {
    if (resetPage) state.page = 1;
    const all = getAllItems();
    const favs = getFavs();
    const reads = getRead();
    const q = state.query.trim().toLowerCase();

    let list = all.filter((item) => {
      if (state.regionFilter !== "Semua" && item.region !== state.regionFilter) return false;
      if (state.provinceFilter !== "Semua" && item.province !== state.provinceFilter) return false;
      if (state.yearFilter !== "Semua" && String(item.year) !== state.yearFilter) return false;

      if (state.domainFilter === "UNESCO" && !item.isUnesco) return false;
      else if (state.domainFilter === "Favorit" && !favs.includes(item.id)) return false;
      else if (state.domainFilter === "Dibaca" && !reads.includes(item.id)) return false;
      else if (/^[0-4]$/.test(state.domainFilter) && String(item.domainIdx) !== state.domainFilter) return false;

      if (q) {
        const hay = `${item.name} ${item.province} ${item.region} ${item.domain} ${item.subcat} ${item.reg} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sortBy === "featured") {
      list.sort((a, b) => {
        const aCur = a.isCommunity ? 3 : (a.isUnesco ? 2 : (window.RUANGRAGAM_STORIES.getStory(a).isCurated ? 1 : 0));
        const bCur = b.isCommunity ? 3 : (b.isUnesco ? 2 : (window.RUANGRAGAM_STORIES.getStory(b).isCurated ? 1 : 0));
        if (bCur !== aCur) return bCur - aCur;
        return b.year - a.year || a.name.localeCompare(b.name, "id");
      });
    } else if (state.sortBy === "newest") {
      list.sort((a, b) => b.year - a.year || a.name.localeCompare(b.name, "id"));
    } else if (state.sortBy === "oldest") {
      list.sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, "id"));
    } else if (state.sortBy === "az") {
      list.sort((a, b) => a.name.localeCompare(b.name, "id"));
    } else if (state.sortBy === "za") {
      list.sort((a, b) => b.name.localeCompare(a.name, "id"));
    }

    state.filtered = list;
    renderCatalogPage();
  }

  function renderCatalogPage() {
    const grid = $("#cultureGrid");
    const total = state.filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * PAGE_SIZE;
    const slice = state.filtered.slice(startIdx, startIdx + PAGE_SIZE);

    $("#resultSummary").textContent =
      total > 0
        ? `Menampilkan ${startIdx + 1}-${startIdx + slice.length} dari ${total.toLocaleString("id-ID")} warisan budaya · ${getFavs().length} favorit · ${getRead().length} selesai dibaca`
        : `Tidak ditemukan warisan budaya yang cocok dengan saringan saat ini.`;

    if (!slice.length) {
      const emptyReason =
        state.domainFilter === "Favorit"
          ? "Kamu belum menyimpan budaya favorit. Klik tombol Simpan pada kartu budaya mana saja untuk menambahkannya ke sini."
          : state.domainFilter === "Dibaca"
            ? "Belum ada cerita yang ditandai selesai dibaca. Buka salah satu cerita budaya lalu tekan Tandai selesai dibaca."
            : "Tidak ada entri yang cocok dengan kombinasi kata kunci dan saringan saat ini. Coba ubah kata kunci atau atur ulang saringan.";

      grid.innerHTML = `
        <div class="state-box">
          <h3>Belum ada data pada saringan ini</h3>
          <p>${esc(emptyReason)}</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Tampilkan semua 2.727 budaya</button>
        </div>
      `;
      const btn = $("#emptyResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      $("#pagination").innerHTML = "";
      return;
    }

    grid.innerHTML = slice
      .map((item) => {
        const excerpt = item.isCommunity
          ? item.customStory
          : window.RUANGRAGAM_STORIES.getExcerpt(item);
        const fav = isFav(item.id);
        const read = isRead(item.id);
        const regStr = item.reg ? ` · Reg ${item.reg}` : "";

        return `
          <article class="culture-card ${item.isUnesco ? "is-featured" : ""}">
            <div class="card-top">
              <div class="card-meta">${esc(item.province)} · ${esc(item.year)}${esc(regStr)}</div>
              <button
                type="button"
                class="icon-btn ${fav ? "saved" : ""}"
                data-fav="${esc(item.id)}"
                aria-pressed="${fav}"
                aria-label="${fav ? "Hapus dari favorit" : "Simpan ke favorit"}: ${esc(item.name)}"
              >${fav ? "Tersimpan" : "Simpan"}</button>
            </div>
            <h3>${esc(item.name)}</h3>
            <div class="card-tags">
              <span class="tag">${esc(item.subcat)}</span>
              ${item.isUnesco ? '<span class="tag tag-unesco">UNESCO</span>' : ""}
              ${item.isCommunity ? '<span class="tag tag-unesco">Komunitas</span>' : ""}
              ${read ? '<span class="tag tag-read">Sudah dibaca</span>' : ""}
            </div>
            <p class="card-excerpt">${esc(excerpt)}</p>
            <div class="card-footer">
              <span class="card-domain">${esc(item.domain)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-open="${esc(item.id)}">Baca cerita</button>
            </div>
          </article>
        `;
      })
      .join("");

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    const nav = $("#pagination");
    if (totalPages <= 1) {
      nav.innerHTML = "";
      return;
    }
    nav.innerHTML = `
      <button type="button" class="btn btn-outline btn-sm" data-page="1" ${state.page === 1 ? "disabled" : ""}>Awal</button>
      <button type="button" class="btn btn-outline btn-sm" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""}>Sebelumnya</button>
      <span class="page-info">Halaman ${state.page} dari ${totalPages}</span>
      <button type="button" class="btn btn-outline btn-sm" data-page="${state.page + 1}" ${state.page === totalPages ? "disabled" : ""}>Berikutnya</button>
      <button type="button" class="btn btn-outline btn-sm" data-page="${totalPages}" ${state.page === totalPages ? "disabled" : ""}>Akhir</button>
    `;
  }

  function resetFilters() {
    state.query = "";
    state.regionFilter = "Semua";
    state.provinceFilter = "Semua";
    state.yearFilter = "Semua";
    state.domainFilter = "Semua";
    $("#searchInput").value = "";
    $("#regionSelect").value = "Semua";
    $("#provinceSelect").value = "Semua";
    $("#yearSelect").value = "Semua";
    document.querySelectorAll("#domainChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.domain === "Semua");
    });
    applyFiltersAndRender(true);
  }

  /* ===== Interactive Province & Year Bars ===== */
  function renderDistributionBars() {
    const provCounts = {};
    const yearCounts = {};
    state.items.forEach((it) => {
      provCounts[it.province] = (provCounts[it.province] || 0) + 1;
      yearCounts[it.year] = (yearCounts[it.year] || 0) + 1;
    });

    const provSorted = Object.entries(provCounts).sort((a, b) => b[1] - a[1]);
    const maxProv = provSorted[0] ? provSorted[0][1] : 1;
    $("#provinceBars").innerHTML = provSorted
      .map(([prov, cnt]) => `
        <button type="button" class="bar-row" data-jump-prov="${esc(prov)}">
          <span class="bar-label" title="${esc(prov)}">${esc(prov)}</span>
          <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${Math.round((cnt / maxProv) * 100)}%"></span></span>
          <span class="bar-val">${cnt}</span>
        </button>
      `)
      .join("");

    const yearSorted = Object.entries(yearCounts).sort((a, b) => Number(b[0]) - Number(a[0]));
    const maxYear = Math.max(...yearSorted.map((x) => x[1]), 1);
    $("#yearBars").innerHTML = yearSorted
      .map(([yr, cnt]) => `
        <button type="button" class="bar-row" data-jump-year="${esc(yr)}">
          <span class="bar-label">Tahun ${esc(yr)}</span>
          <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${Math.round((cnt / maxYear) * 100)}%"></span></span>
          <span class="bar-val">${cnt}</span>
        </button>
      `)
      .join("");

    $("#provinceBars").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-prov]");
      if (!btn) return;
      resetFilters();
      state.provinceFilter = btn.dataset.jumpProv;
      $("#provinceSelect").value = state.provinceFilter;
      applyFiltersAndRender(true);
      $("#katalog").scrollIntoView({ behavior: "smooth" });
      showToast("Menampilkan budaya dari " + state.provinceFilter);
    });

    $("#yearBars").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-year]");
      if (!btn) return;
      resetFilters();
      state.yearFilter = btn.dataset.jumpYear;
      $("#yearSelect").value = state.yearFilter;
      applyFiltersAndRender(true);
      $("#katalog").scrollIntoView({ behavior: "smooth" });
      showToast("Menampilkan penetapan tahun " + state.yearFilter);
    });
  }

  /* ===== Favorites & Read Tracking ===== */
  function toggleFav(id) {
    let favs = getFavs();
    const sid = String(id);
    if (favs.includes(sid)) {
      favs = favs.filter((x) => x !== sid);
      showToast("Dihapus dari favorit.");
    } else {
      favs.push(sid);
      showToast("Disimpan ke favorit.");
    }
    writeJson(STORAGE_FAV, favs);
    renderCatalogPage();
    renderPaspor();
    if (state.activeItem && state.activeItem.id === sid) updateModalButtons();
  }

  function toggleRead(id) {
    let reads = getRead();
    const sid = String(id);
    if (reads.includes(sid)) {
      reads = reads.filter((x) => x !== sid);
      showToast("Tanda selesai dibaca dibatalkan.");
    } else {
      reads.push(sid);
      showToast("Tercatat di Paspor Budaya.");
    }
    writeJson(STORAGE_READ, reads);
    renderCatalogPage();
    renderPaspor();
    if (state.activeItem && state.activeItem.id === sid) updateModalButtons();
  }

  /* ===== Story Reader Modal + TTS + Live Wikipedia ===== */
  function stopSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeaking = false;
    const btn = $("#ttsBtn");
    if (btn) btn.textContent = "Dengarkan narasi (ID)";
  }

  function openStoryModal(id) {
    const item = getAllItems().find((x) => x.id === String(id));
    if (!item) return;

    stopSpeech();
    if (state.wikiAbort) state.wikiAbort.abort();
    state.lastFocused = document.activeElement;
    state.activeItem = item;

    const regStr = item.reg ? ` · Reg ${item.reg}` : "";
    const unescoStr = item.isUnesco ? " · UNESCO" : "";
    $("#modalMeta").textContent = `${item.province} · ${item.domain} · ${item.year}${regStr}${unescoStr}`;
    $("#modalTitle").textContent = item.name;

    if (item.isCommunity) {
      $("#modalBody").innerHTML = `
        <p class="story-hook">Cerita kiriman komunitas lokal dari ${esc(item.province)}.</p>
        <div class="story-block">
          <h3>Kisah yang dibagikan</h3>
          <p>${esc(item.customStory)}</p>
        </div>
        <div class="story-block">
          <h3>Sumber atau komunitas</h3>
          <p>${esc(item.customSource || "Kiriman lokal di perangkat ini.")}</p>
        </div>
      `;
    } else {
      const s = window.RUANGRAGAM_STORIES.getStory(item);
      $("#modalBody").innerHTML = `
        <p class="story-hook">${esc(s.hook)}</p>
        <div class="story-block">
          <h3>Kisah dan Asal-Usul (${esc(s.readTime)})</h3>
          <p>${esc(s.story)}</p>
        </div>
        <div class="story-block">
          <h3>Konteks Wilayah ${esc(item.province)}</h3>
          <p>${esc(s.provinceContext)}</p>
        </div>
        <div class="story-block">
          <h3>Makna dan Nilai yang Dijaga</h3>
          <p>${esc(s.meaning)}</p>
        </div>
        <div class="story-block">
          <h3>Catatan Penetapan &amp; Fakta Menarik</h3>
          <p>${esc(s.fact)}</p>
        </div>
        <div class="story-block">
          <h3>Cara Ikut Melestarikan</h3>
          <p>${esc(s.preserve)}</p>
        </div>
      `;
    }

    /* Reset Wikipedia box */
    const wikiText = $("#wikiText");
    const wikiBtn = $("#loadWikiBtn");
    const wikiLink = $("#wikiExtLink");
    if (item.isCommunity) {
      $("#wikiBox").style.display = "none";
    } else {
      $("#wikiBox").style.display = "block";
      const targetTitle = item.wikiTitle || item.name;
      wikiText.textContent = `Klik tombol di bawah untuk mengambil ringkasan tambahan "${targetTitle}" dari Wikipedia Indonesia.`;
      wikiBtn.style.display = "inline-flex";
      wikiBtn.disabled = false;
      wikiBtn.textContent = "Muat ringkasan Wikipedia";
      wikiLink.style.display = "none";
    }

    updateModalButtons();
    const modal = $("#storyModal");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("#modalCloseBtn").focus();
  }

  function updateModalButtons() {
    if (!state.activeItem) return;
    const fav = isFav(state.activeItem.id);
    const read = isRead(state.activeItem.id);
    $("#modalFavBtn").textContent = fav ? "Hapus dari favorit" : "Simpan favorit";
    $("#markReadBtn").textContent = read ? "Sudah selesai dibaca" : "Tandai selesai dibaca";
  }

  function closeStoryModal() {
    stopSpeech();
    if (state.wikiAbort) state.wikiAbort.abort();
    const modal = $("#storyModal");
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (state.lastFocused && typeof state.lastFocused.focus === "function") {
      state.lastFocused.focus();
    }
  }

  function stepModal(delta) {
    const list = state.filtered.length ? state.filtered : getAllItems();
    if (!list.length || !state.activeItem) return;
    let idx = list.findIndex((x) => x.id === state.activeItem.id);
    if (idx === -1) idx = 0;
    const nextIdx = (idx + delta + list.length) % list.length;
    openStoryModal(list[nextIdx].id);
  }

  async function loadWikipediaSummary() {
    if (!state.activeItem) return;
    const title = state.activeItem.wikiTitle || state.activeItem.name;
    const wikiText = $("#wikiText");
    const wikiBtn = $("#loadWikiBtn");
    const wikiLink = $("#wikiExtLink");

    wikiBtn.disabled = true;
    wikiBtn.textContent = "Memuat dari Wikipedia...";
    wikiText.textContent = "Sedang menghubungi Wikipedia Indonesia...";

    if (state.wikiAbort) state.wikiAbort.abort();
    state.wikiAbort = new AbortController();

    try {
      const res = await fetch(
        `https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        { signal: state.wikiAbort.signal }
      );
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      if (data.extract) {
        wikiText.textContent = data.extract;
        if (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) {
          wikiLink.href = data.content_urls.desktop.page;
          wikiLink.style.display = "inline";
        }
        wikiBtn.style.display = "none";
      } else {
        throw new Error("Empty extract");
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      wikiText.textContent = `Belum ada artikel ringkasan khusus untuk "${title}" di Wikipedia Indonesia, atau koneksi sedang offline. Kamu tetap bisa mencari rujukan resminya di situs pencarian Wikipedia.`;
      wikiLink.href = `https://id.wikipedia.org/w/index.php?search=${encodeURIComponent(title + " " + state.activeItem.province)}`;
      wikiLink.textContent = "Cari di Wikipedia Indonesia";
      wikiLink.style.display = "inline";
      wikiBtn.disabled = false;
      wikiBtn.textContent = "Coba muat ulang";
    }
  }

  function toggleAudioNarration() {
    if (!("speechSynthesis" in window)) {
      showToast("Browser ini belum mendukung audio narasi otomatis.");
      return;
    }
    if (state.isSpeaking) {
      stopSpeech();
      return;
    }
    const text = $("#modalTitle").textContent + ". " + $("#modalBody").innerText;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = 0.98;
    utter.onend = () => stopSpeech();
    utter.onerror = () => stopSpeech();
    state.isSpeaking = true;
    $("#ttsBtn").textContent = "Hentikan narasi";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  /* ===== Quiz (2 Modes: Province & Domain) ===== */
  function initQuiz() {
    document.querySelectorAll("[data-qmode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.quiz.mode = btn.dataset.qmode;
        document.querySelectorAll("[data-qmode]").forEach((b) => b.classList.toggle("active", b === btn));
        nextQuizQuestion();
      });
    });

    $("#quizPoolBtn").addEventListener("click", () => {
      state.quiz.pool = state.quiz.pool === "curated" ? "all" : "curated";
      $("#quizPoolBtn").textContent =
        state.quiz.pool === "curated"
          ? "Tingkat: Populer & UNESCO"
          : "Tingkat: Semua 2.727 Budaya";
      nextQuizQuestion();
    });

    $("#quizOptions").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ans]");
      if (!btn || state.quiz.locked) return;
      handleQuizAnswer(btn.dataset.ans, btn);
    });

    $("#quizActions").addEventListener("click", (e) => {
      if (e.target.closest("[data-next-q]")) nextQuizQuestion();
      const openBtn = e.target.closest("[data-read-q]");
      if (openBtn) openStoryModal(openBtn.dataset.readQ);
    });

    nextQuizQuestion();
  }

  function nextQuizQuestion() {
    if (!state.items.length) return;
    const pool =
      state.quiz.pool === "curated"
        ? state.items.filter((i) => i.isUnesco || window.RUANGRAGAM_STORIES.getStory(i).isCurated)
        : state.items;
    const target = pool[Math.floor(Math.random() * pool.length)] || state.items[0];
    state.quiz.current = target;
    state.quiz.locked = false;

    const isProvMode = state.quiz.mode === "province";
    const correct = isProvMode ? target.province : target.domain;
    const choicesSource = isProvMode
      ? state.meta.provinces.filter((p) => p !== correct && p !== "Warisan Bersama")
      : state.meta.domains.filter((d) => d !== correct);

    const wrong = choicesSource.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [correct].concat(wrong).sort(() => Math.random() - 0.5);

    $("#quizHintMeta").textContent = isProvMode
      ? `Domain: ${target.domain} · Penetapan ${target.year}`
      : `Asal: ${target.province} · Penetapan ${target.year}`;
    $("#quizCultureName").textContent = target.name;
    $("#quizQuestionText").textContent = isProvMode
      ? "Dari provinsi manakah Warisan Budaya Takbenda ini berasal?"
      : "Masuk ke dalam domain resmi apakah Warisan Budaya Takbenda ini?";

    $("#quizOptions").innerHTML = options
      .map((opt) => `<button type="button" class="quiz-opt" data-ans="${esc(opt)}">${esc(opt)}</button>`)
      .join("");

    const fb = $("#quizFeedback");
    fb.className = "quiz-feedback";
    fb.textContent = "";
    $("#quizActions").innerHTML = "";
  }

  function handleQuizAnswer(answer, clickedBtn) {
    state.quiz.locked = true;
    state.quiz.total += 1;
    const target = state.quiz.current;
    const correct = state.quiz.mode === "province" ? target.province : target.domain;
    const ok = answer === correct;

    if (ok) {
      state.quiz.score += 1;
      state.quiz.streak += 1;
    } else {
      state.quiz.streak = 0;
    }

    document.querySelectorAll("#quizOptions .quiz-opt").forEach((b) => {
      b.disabled = true;
      if (b.dataset.ans === correct) b.classList.add("correct");
      else if (b === clickedBtn) b.classList.add("wrong");
    });

    $("#quizScoreText").textContent = `Skor: ${state.quiz.score}/${state.quiz.total}`;
    $("#quizStreakText").textContent = `Beruntun: ${state.quiz.streak}`;

    const fb = $("#quizFeedback");
    fb.className = "quiz-feedback show";
    fb.innerHTML = ok
      ? `<strong>Tepat!</strong> ${esc(target.name)} berasal dari <strong>${esc(target.province)}</strong> (${esc(target.domain)}, penetapan ${esc(target.year)}).`
      : `<strong>Belum tepat.</strong> Jawaban yang benar adalah <strong>${esc(correct)}</strong>. ${esc(target.name)} ditetapkan pada ${esc(target.year)}.`;

    $("#quizActions").innerHTML = `
      <button type="button" class="btn btn-primary btn-sm" data-next-q>Soal berikutnya</button>
      <button type="button" class="btn btn-outline btn-sm" data-read-q="${esc(target.id)}">Baca cerita ${esc(target.name)}</button>
    `;
  }

  /* ===== Paspor Budaya & Real JSON Export ===== */
  function renderPaspor() {
    const reads = getRead();
    const favs = getFavs();
    const all = getAllItems();
    const readItems = all.filter((i) => reads.includes(i.id));
    const uniqueProvs = new Set(readItems.map((i) => i.province));

    $("#pasporReadCount").textContent = String(reads.length);
    $("#pasporProvCount").textContent = `${uniqueProvs.size} / ${state.meta ? state.meta.provinces.length : 35}`;
    $("#pasporFavCount").textContent = String(favs.length);

    const badges = [
      { name: "Pembaca Pertama (1 cerita)", unlocked: reads.length >= 1 },
      { name: "Penjelajah 5 Cerita", unlocked: reads.length >= 5 },
      { name: "Lintas 3 Provinsi", unlocked: uniqueProvs.size >= 3 },
      { name: "Kolektor Favorit (3+)", unlocked: favs.length >= 3 },
      { name: "Penjaga 10 Provinsi", unlocked: uniqueProvs.size >= 10 }
    ];

    $("#pasporBadges").innerHTML = badges
      .map((b) => `<span class="paspor-badge ${b.unlocked ? "unlocked" : ""}">${esc(b.name)}</span>`)
      .join("");
  }

  function exportPasporJson() {
    const all = getAllItems();
    const favIds = getFavs();
    const readIds = getRead();
    const payload = {
      exportedAt: new Date().toISOString(),
      source: "RuangRagam 2.727",
      favorites: all
        .filter((i) => favIds.includes(i.id))
        .map((i) => ({ id: i.id, name: i.name, province: i.province, year: i.year, domain: i.domain })),
      completedReading: all
        .filter((i) => readIds.includes(i.id))
        .map((i) => ({ id: i.id, name: i.name, province: i.province, year: i.year })),
      communityStories: getUserStories()
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "paspor-budaya-ruangragam.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Catatan Paspor Budaya diunduh (JSON).");
  }

  /* ===== Community Story Submission Form ===== */
  function initCommunityForm() {
    const textarea = $("#storyText");
    const charCount = $("#charCount");
    textarea.addEventListener("input", () => {
      charCount.textContent = `${textarea.value.length} / 700 karakter`;
    });

    $("#storyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const status = $("#formStatus");
      const name = $("#storyName").value.trim();
      const province = $("#storyProvince").value;
      const domainIdx = $("#storyDomain").value;
      const source = $("#storySource").value.trim();
      const text = $("#storyText").value.trim();
      const consent = $("#storyConsent").checked;

      if (!name || !province || domainIdx === "" || !text) {
        status.textContent = "Mohon lengkapi semua kolom bertanda bintang (*).";
        status.className = "form-status err";
        return;
      }
      if (text.length < 25) {
        status.textContent = "Tuliskan cerita minimal 25 karakter agar pembaca memahami konteks budayanya.";
        status.className = "form-status err";
        return;
      }
      if (!consent) {
        status.textContent = "Centang persetujuan terlebih dahulu sebelum menyimpan cerita.";
        status.className = "form-status err";
        return;
      }

      const list = getUserStories();
      list.unshift({
        id: "komunitas-" + Date.now(),
        name: name.slice(0, 80),
        province,
        domainIdx,
        source: source.slice(0, 120),
        text: text.slice(0, 700)
      });
      writeJson(STORAGE_STORIES, list);

      status.textContent = `Cerita "${name}" tersimpan di katalog lokal perangkat ini.`;
      status.className = "form-status ok";
      e.target.reset();
      charCount.textContent = "0 / 700 karakter";

      resetFilters();
      $("#katalog").scrollIntoView({ behavior: "smooth" });
      showToast("Cerita baru ditambahkan ke katalog.");
    });
  }

  /* ===== Wire All Events ===== */
  function bindEvents() {
    let searchTimer = null;
    $("#searchInput").addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.query = e.target.value;
        applyFiltersAndRender(true);
      }, 140);
    });

    $("#regionSelect").addEventListener("change", (e) => {
      state.regionFilter = e.target.value;
      applyFiltersAndRender(true);
    });

    $("#provinceSelect").addEventListener("change", (e) => {
      state.provinceFilter = e.target.value;
      applyFiltersAndRender(true);
    });

    $("#yearSelect").addEventListener("change", (e) => {
      state.yearFilter = e.target.value;
      applyFiltersAndRender(true);
    });

    $("#sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      applyFiltersAndRender(true);
    });

    $("#domainChips").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-domain]");
      if (!chip) return;
      state.domainFilter = chip.dataset.domain;
      document.querySelectorAll("#domainChips .chip").forEach((c) => c.classList.toggle("active", c === chip));
      applyFiltersAndRender(true);
    });

    $("#resetFilterBtn").addEventListener("click", resetFilters);

    $("#cultureGrid").addEventListener("click", (e) => {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        toggleFav(favBtn.dataset.fav);
        return;
      }
      const openBtn = e.target.closest("[data-open]");
      if (openBtn) openStoryModal(openBtn.dataset.open);
    });

    $("#pagination").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.page);
      renderCatalogPage();
      $("#katalog").scrollIntoView({ behavior: "smooth" });
    });

    $("#randomStoryBtn").addEventListener("click", () => {
      if (!state.items.length) return;
      const pick = state.items[Math.floor(Math.random() * state.items.length)];
      openStoryModal(pick.id);
    });

    /* Modal Events */
    $("#modalCloseBtn").addEventListener("click", closeStoryModal);
    $("#storyModal").addEventListener("click", (e) => {
      if (e.target.id === "storyModal") closeStoryModal();
    });
    document.addEventListener("keydown", (e) => {
      const isOpen = $("#storyModal").classList.contains("open");
      if (!isOpen) return;
      if (e.key === "Escape") closeStoryModal();
      if (e.key === "ArrowRight") stepModal(1);
      if (e.key === "ArrowLeft") stepModal(-1);
    });

    $("#ttsBtn").addEventListener("click", toggleAudioNarration);
    $("#markReadBtn").addEventListener("click", () => {
      if (state.activeItem) toggleRead(state.activeItem.id);
    });
    $("#modalFavBtn").addEventListener("click", () => {
      if (state.activeItem) toggleFav(state.activeItem.id);
    });
    $("#fontSizeBtn").addEventListener("click", () => {
      state.fontScaleIdx = (state.fontScaleIdx + 1) % FONT_SCALES.length;
      const cfg = FONT_SCALES[state.fontScaleIdx];
      document.documentElement.style.setProperty("--story-scale", String(cfg.scale));
      $("#fontSizeBtn").textContent = `Ukuran teks: ${cfg.label}`;
    });
    $("#loadWikiBtn").addEventListener("click", loadWikipediaSummary);
    $("#modalPrevBtn").addEventListener("click", () => stepModal(-1));
    $("#modalNextBtn").addEventListener("click", () => stepModal(1));
    $("#modalRandomBtn").addEventListener("click", () => {
      const pick = state.items[Math.floor(Math.random() * state.items.length)];
      if (pick) openStoryModal(pick.id);
    });
    $("#modalCopyBtn").addEventListener("click", async () => {
      if (!state.activeItem) return;
      const s = state.activeItem.isCommunity
        ? state.activeItem.customStory
        : window.RUANGRAGAM_STORIES.getStory(state.activeItem).hook;
      const text = `${state.activeItem.name} (${state.activeItem.province}, penetapan ${state.activeItem.year}): ${s} - RuangRagam`;
      try {
        await navigator.clipboard.writeText(text);
        showToast("Ringkasan cerita disalin.");
      } catch (e) {
        showToast("Browser memblokir salin otomatis.");
      }
    });

    /* Paspor Actions */
    $("#exportPasporBtn").addEventListener("click", exportPasporJson);
    $("#viewReadBtn").addEventListener("click", () => {
      resetFilters();
      state.domainFilter = "Dibaca";
      document.querySelectorAll("#domainChips .chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.domain === "Dibaca");
      });
      applyFiltersAndRender(true);
      $("#katalog").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ===== Boot ===== */
  initTheme();
  initNav();
  initHeroVideo();
  initCommunityForm();
  bindEvents();
  loadDataset();
})();
