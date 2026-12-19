/* RuangRagam 2.727: Visual & Interactive Application Script
 * Mengelola 2.727 WBTbI resmi, sistem foto 3 lapis (foto asli budaya, live Wikipedia photo upgrade,
 * foto 34 provinsi), video latar sinematik, kartu visual 3D, Story Reader bertab + TTS, kuis & Paspor Budaya.
 */

(function () {
  "use strict";

  const PAGE_SIZE = 24;
  const STORAGE_FAV = "ruangragam_v3_favs";
  const STORAGE_READ = "ruangragam_v3_read";
  const STORAGE_STORIES = "ruangragam_v3_user_stories";
  const STORAGE_THEME = "ruangragam_v3_theme";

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

  const SHOWCASE_GROUPS = {
    unesco: ["angklung", "batik indonesia", "tari saman", "noken"],
    musik: ["sasando", "gamelan", "kolintang", "tari kecak"],
    kuliner: ["rendang", "pempek", "papeda", "sasirangan"],
    arsitektur: ["rumah gadang", "pinisi", "tongkonan", "reog ponorogo"]
  };

  const FONT_SCALES = [
    { label: "Normal", scale: 1 },
    { label: "Besar", scale: 1.15 },
    { label: "Ekstra", scale: 1.28 }
  ];

  const DEFAULT_PHOTO =
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Borobudur_2019.webm/1280px-Borobudur_2019.webm.jpg";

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
    photos: { provinces: {}, subcats: {}, cultures: {}, byName: {} },
    livePhotoCache: {},
    items: [],
    filtered: [],
    page: 1,
    domainFilter: "Semua",
    regionFilter: "Semua",
    provinceFilter: "Semua",
    yearFilter: "Semua",
    sortBy: "featured",
    query: "",
    showcaseKey: "unesco",
    flashItem: null,
    activeItem: null,
    activeStoryTab: "kisah",
    fontScaleIdx: 0,
    isSpeaking: false,
    wikiAbort: null,
    wikiCache: {},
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
      /* ignore */
    }
  }

  const getFavs = () => readJson(STORAGE_FAV, []).map(String);
  const getRead = () => readJson(STORAGE_READ, []).map(String);
  const getUserStories = () => readJson(STORAGE_STORIES, []);
  const isFav = (id) => getFavs().includes(String(id));
  const isRead = (id) => getRead().includes(String(id));

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window._rrToast);
    window._rrToast = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ===== 3-Tier Real Photo Resolver ===== */
  function resolvePhoto(item) {
    if (!item) return { url: DEFAULT_PHOTO, badge: "Foto Nusantara", specific: false };

    if (state.livePhotoCache[item.id]) {
      return { url: state.livePhotoCache[item.id], badge: "Foto Asli Budaya", specific: true };
    }
    if (state.photos.cultures && state.photos.cultures[item.id]) {
      return { url: state.photos.cultures[item.id], badge: "Foto Asli Budaya", specific: true };
    }
    const nm = item.name.toLowerCase();
    if (state.photos.byName) {
      if (state.photos.byName[nm]) {
        return { url: state.photos.byName[nm], badge: "Foto Asli Budaya", specific: true };
      }
      for (const key in state.photos.byName) {
        if (key.length >= 5 && nm.includes(key)) {
          return { url: state.photos.byName[key], badge: "Foto Budaya Serupa", specific: true };
        }
      }
    }
    if (state.photos.provinces && state.photos.provinces[item.province]) {
      return {
        url: state.photos.provinces[item.province],
        badge: "Foto Daerah " + item.province,
        specific: false
      };
    }
    if (state.photos.subcats && state.photos.subcats[item.subcat]) {
      return {
        url: state.photos.subcats[item.subcat],
        badge: "Ilustrasi " + item.subcat,
        specific: false
      };
    }
    return { url: DEFAULT_PHOTO, badge: "Foto Nusantara", specific: false };
  }

  async function upgradeVisiblePhotosFromWikipedia(itemsToCheck) {
    const candidates = itemsToCheck.filter(
      (it) =>
        !it.isCommunity &&
        it.wikiTitle &&
        !resolvePhoto(it).specific &&
        state.livePhotoCache[it.id] === undefined
    );
    if (!candidates.length) return;

    const batch = candidates.slice(0, 20);
    batch.forEach((it) => {
      state.livePhotoCache[it.id] = "";
    });

    try {
      const titles = batch.map((it) => it.wikiTitle).join("|");
      const url =
        "https://id.wikipedia.org/w/api.php?origin=*&action=query&prop=pageimages&pithumbsize=640&pilicense=any&redirects=1&format=json&titles=" +
        encodeURIComponent(titles);
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      const q = data.query || {};
      const norm = {};
      (q.normalized || []).forEach((n) => (norm[n.from] = n.to));
      const redir = {};
      (q.redirects || []).forEach((r) => (redir[r.from] = r.to));
      const thumbs = {};
      Object.values(q.pages || {}).forEach((p) => {
        const src = p.thumbnail && p.thumbnail.source;
        if (src && !/flag_of|coat_of_arms|lambang_|locator_map|\.svg\.png/i.test(src)) {
          thumbs[p.title] = src;
        }
      });

      batch.forEach((it) => {
        const t1 = norm[it.wikiTitle] || it.wikiTitle;
        const t2 = redir[t1] || t1;
        if (thumbs[t2]) {
          state.livePhotoCache[it.id] = thumbs[t2];
          const img = document.querySelector(`img[data-photo-id="${CSS.escape(it.id)}"]`);
          const badge = document.querySelector(`[data-badge-id="${CSS.escape(it.id)}"]`);
          if (img) img.src = thumbs[t2];
          if (badge) badge.textContent = "Foto Asli Budaya";
        }
      });
    } catch (e) {
      /* gracefully keep province fallback photo */
    }
  }

  /* ===== Theme Toggle (Dark Default per Reference, Full Light Mode Supported) ===== */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = $("#themeToggle");
    const isLight = theme === "light";
    btn.textContent = isLight ? "Mode Gelap" : "Mode Terang";
    btn.setAttribute("aria-pressed", String(isLight));
    writeJson(STORAGE_THEME, theme);
  }

  function initTheme() {
    const saved = readJson(STORAGE_THEME, "dark");
    applyTheme(saved === "light" ? "light" : "dark");
    $("#themeToggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "dark";
      applyTheme(cur === "light" ? "dark" : "light");
    });
  }

  /* ===== Navigation & Scroll Progress ===== */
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
    const mbnLinks = document.querySelectorAll("#mobileBottomNav .mbn-item");
    const sectionIds = ["beranda", "sorotan", "daerah", "katalog", "kuis"];

    window.addEventListener(
      "scroll",
      () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.width = max > 0 ? `${(window.scrollY / max) * 100}%` : "0%";
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window && mbnLinks.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              mbnLinks.forEach((l) => l.classList.toggle("active", l.dataset.mbn === entry.target.id));
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }
  }

  /* ===== Cinematic Background Video & Vertical Scene Rail (01-04) ===== */
  function initHeroVideo() {
    const video = $("#heroVideo");
    const pauseBtn = $("#videoPauseBtn");
    const caption = $("#sceneCaption");
    const railBtns = document.querySelectorAll(".scene-rail-btn");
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

    railBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.scene);
        const scene = VIDEO_SCENES[idx];
        if (!scene) return;
        railBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        caption.textContent = scene.label;
        const wasPaused = video.paused;
        video.poster = scene.poster;
        const source = video.querySelector("source");
        if (source) source.src = scene.src;
        else video.src = scene.src;
        video.load();
        if (!wasPaused && !prefersReduced) video.play().catch(() => {});
        showToast("Adegan video: " + scene.label);
      });
    });

    /* Hero inline quick search */
    $("#heroSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = $("#heroSearchInput").value.trim();
      state.query = val;
      $("#searchInput").value = val;
      applyFiltersAndRender(true);
      $("#katalog").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ===== Load 2,727 Dataset + Photos JSON ===== */
  async function loadAllData() {
    try {
      const [wbtbRes, photoRes] = await Promise.all([
        fetch("data/wbtb-2727.json"),
        fetch("data/photos.json").catch(() => null)
      ]);
      if (!wbtbRes.ok) throw new Error("HTTP " + wbtbRes.status);
      const data = await wbtbRes.json();
      if (photoRes && photoRes.ok) {
        state.photos = await photoRes.json();
      }

      state.meta = data.meta;
      const domains = data.meta.domains;
      const provinces = data.meta.provinces;
      const regions = data.meta.regions;
      const subcats = data.meta.subcats;

      state.items = data.items.map((row) => {
        const prov = provinces[row[2]];
        const name = row[1];
        const wikiRaw = row[7];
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
          wikiTitle: wikiRaw === "=" ? name : wikiRaw,
          isUnesco: row[8] === 1,
          isCommunity: false
        };
      });

      populateFilterSelects();
      renderPortraitShowcase();
      renderFeatureBanner();
      renderProvinceStripAndTimeline();
      applyFiltersAndRender(true);
      nextFlashcard();
      initQuiz();
      renderPaspor();
    } catch (err) {
      $("#cultureGrid").innerHTML = `
        <div class="state-box state-error">
          <h3>Gagal memuat arsip 2.727 budaya</h3>
          <p>Pastikan halaman dibuka melalui server web agar data/wbtb-2727.json dan data/photos.json dapat dibaca.</p>
          <button type="button" class="btn btn-primary btn-sm" id="retryLoadBtn">Coba muat ulang</button>
        </div>
      `;
      const retry = $("#retryLoadBtn");
      if (retry) retry.addEventListener("click", loadAllData);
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

  function findBestItemByKeyword(kw) {
    const low = kw.toLowerCase();
    return (
      state.items.find((i) => i.name.toLowerCase() === low) ||
      state.items.find((i) => i.name.toLowerCase().includes(low)) ||
      state.items[0]
    );
  }

  /* ===== 4-Column Tall Portrait Photo Showcase ===== */
  function renderPortraitShowcase() {
    const keys = SHOWCASE_GROUPS[state.showcaseKey] || SHOWCASE_GROUPS.unesco;
    const picks = keys.map((k) => findBestItemByKeyword(k)).filter(Boolean);
    const grid = $("#portraitGrid");

    grid.innerHTML = picks
      .map((item, idx) => {
        const photo = resolvePhoto(item);
        return `
          <button type="button" class="portrait-card" data-open-showcase="${esc(item.id)}">
            <img width="360" height="480" src="${esc(photo.url)}" alt="Foto ${esc(item.name)} dari ${esc(item.province)}" loading="lazy">
            <div class="portrait-overlay">
              <div class="portrait-rank">Sorotan 0${idx + 1} · ${esc(item.subcat)}</div>
              <h3>${esc(item.name)}</h3>
              <span>${esc(item.province)} · Penetapan ${esc(item.year)}</span>
            </div>
          </button>
        `;
      })
      .join("");
  }

  /* ===== Full-Bleed Feature Banner (Bottom Reference Signature) ===== */
  function renderFeatureBanner() {
    const bgPhoto = state.photos.provinces["Papua Barat"] || DEFAULT_PHOTO;
    $("#featureBgImg").src = bgPhoto;

    const noken = findBestItemByKeyword("noken");
    const pinisi = findBestItemByKeyword("pinisi");
    const thumbs = [noken, pinisi].filter(Boolean);

    $("#featureThumbs").innerHTML = thumbs
      .map((it) => {
        const ph = resolvePhoto(it);
        return `
          <button type="button" class="feature-thumb" data-open-thumb="${esc(it.id)}">
            <img width="320" height="200" src="${esc(ph.url)}" alt="Foto ${esc(it.name)}" loading="lazy">
            <span>${esc(it.name)} (${esc(it.province)})</span>
          </button>
        `;
      })
      .join("");

    $("#featurePlayBtn").onclick = () => {
      const angklung = findBestItemByKeyword("angklung");
      if (angklung) openStoryModal(angklung.id);
    };
  }

  /* ===== 34 Province Photo Strip & Collapsible Timeline ===== */
  function renderProvinceStripAndTimeline() {
    const provCounts = {};
    const yearCounts = {};
    state.items.forEach((it) => {
      provCounts[it.province] = (provCounts[it.province] || 0) + 1;
      yearCounts[it.year] = (yearCounts[it.year] || 0) + 1;
    });

    const provSorted = Object.entries(provCounts).sort((a, b) => b[1] - a[1]);
    $("#provinceStrip").innerHTML = provSorted
      .map(([prov, cnt]) => {
        const photoUrl = (state.photos.provinces && state.photos.provinces[prov]) || DEFAULT_PHOTO;
        return `
          <button type="button" class="prov-photo-card" data-jump-prov="${esc(prov)}">
            <img width="320" height="200" src="${esc(photoUrl)}" alt="Foto ikon daerah ${esc(prov)}" loading="lazy">
            <div class="prov-photo-info">
              <strong>${esc(prov)}</strong>
              <span>${cnt} Warisan Budaya</span>
            </div>
          </button>
        `;
      })
      .join("");

    const yearSorted = Object.entries(yearCounts).sort((a, b) => Number(b[0]) - Number(a[0]));
    const maxYear = Math.max(...yearSorted.map((x) => x[1]), 1);
    $("#yearBars").innerHTML = yearSorted
      .map(
        ([yr, cnt]) => `
        <button type="button" class="bar-row" data-jump-year="${esc(yr)}">
          <span>Tahun ${esc(yr)}</span>
          <span class="bar-track" aria-hidden="true"><span class="bar-fill" style="width:${Math.round((cnt / maxYear) * 100)}%"></span></span>
          <span class="bar-val">${cnt}</span>
        </button>
      `
      )
      .join("");
  }

  /* ===== Filter Selects ===== */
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
      const o1 = document.createElement("option");
      o1.value = p;
      o1.textContent = p;
      provSelect.appendChild(o1);

      const o2 = document.createElement("option");
      o2.value = p;
      o2.textContent = p;
      formProv.appendChild(o2);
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

  /* ===== Filter, Sort & Render Photo-First Catalog ===== */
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
      else if (state.domainFilter === "FotoAsli" && !resolvePhoto(item).specific) return false;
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
        const aScore =
          (a.isCommunity ? 10 : 0) +
          (a.isUnesco ? 4 : 0) +
          (resolvePhoto(a).specific ? 2 : 0) +
          (window.RUANGRAGAM_STORIES.getStory(a).isCurated ? 2 : 0);
        const bScore =
          (b.isCommunity ? 10 : 0) +
          (b.isUnesco ? 4 : 0) +
          (resolvePhoto(b).specific ? 2 : 0) +
          (window.RUANGRAGAM_STORIES.getStory(b).isCurated ? 2 : 0);
        if (bScore !== aScore) return bScore - aScore;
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
        : "Tidak ditemukan warisan budaya yang cocok dengan saringan saat ini.";

    if (!slice.length) {
      grid.innerHTML = `
        <div class="state-box">
          <h3>Belum ada data pada saringan ini</h3>
          <p>Ubah kata kunci pencarian atau atur ulang saringan untuk kembali melihat seluruh 2.727 warisan budaya Indonesia.</p>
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
        const photo = resolvePhoto(item);
        const excerpt = item.isCommunity
          ? item.customStory
          : window.RUANGRAGAM_STORIES.getExcerpt(item);
        const fav = isFav(item.id);
        const read = isRead(item.id);
        const regStr = item.reg ? ` · Reg ${item.reg}` : "";

        return `
          <article class="culture-card">
            <div class="card-photo-wrap">
              <img
                width="640"
                height="400"
                loading="lazy"
                data-photo-id="${esc(item.id)}"
                src="${esc(photo.url)}"
                alt="Foto ${esc(item.name)} dari ${esc(item.province)}"
              >
              ${item.isUnesco ? '<span class="photo-unesco">UNESCO</span>' : ""}
              <span class="photo-badge" data-badge-id="${esc(item.id)}">${esc(photo.badge)}</span>
              <button
                type="button"
                class="fav-float-btn ${fav ? "saved" : ""}"
                data-fav="${esc(item.id)}"
                aria-pressed="${fav}"
                aria-label="${fav ? "Hapus dari favorit" : "Simpan ke favorit"}: ${esc(item.name)}"
              >${fav ? "Tersimpan" : "Simpan"}</button>
            </div>
            <div class="card-body">
              <div class="card-meta">${esc(item.province)} · ${esc(item.year)}${esc(regStr)}</div>
              <h3>${esc(item.name)}</h3>
              ${read ? '<div><span class="tag-read">Sudah dibaca</span></div>' : ""}
              <p class="card-excerpt">${esc(excerpt)}</p>
              <div class="card-footer">
                <span class="card-domain">${esc(item.subcat)}</span>
                <button type="button" class="btn btn-outline btn-sm" data-open="${esc(item.id)}">Baca cerita</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    renderPagination(totalPages);
    upgradeVisiblePhotosFromWikipedia(slice);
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
    $("#heroSearchInput").value = "";
    $("#regionSelect").value = "Semua";
    $("#provinceSelect").value = "Semua";
    $("#yearSelect").value = "Semua";
    document.querySelectorAll("#domainChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.domain === "Semua");
    });
    applyFiltersAndRender(true);
  }

  /* ===== Interactive Visual Flashcard ("Tebak Wujud Budaya") ===== */
  function nextFlashcard() {
    const pool = state.items.filter((i) => resolvePhoto(i).specific);
    const list = pool.length ? pool : state.items;
    if (!list.length) return;
    const pick = list[Math.floor(Math.random() * list.length)];
    state.flashItem = pick;
    const ph = resolvePhoto(pick);
    const story = window.RUANGRAGAM_STORIES.getStory(pick);

    const btn = $("#flashcardBtn");
    btn.classList.remove("flipped");
    btn.setAttribute("aria-pressed", "false");
    $("#flashImg").src = ph.url;
    $("#flashImg").alt = `Foto warisan budaya ${pick.subcat} untuk ditebak`;
    $("#flashFrontHint").textContent = `Kategori: ${pick.subcat} · Penetapan ${pick.year}`;
    $("#flashBackMeta").textContent = `${pick.province} · ${pick.domain} · ${pick.year}`;
    $("#flashBackTitle").textContent = pick.name;
    $("#flashBackHook").textContent = story.hook;
  }

  function toggleFlashcardFlip() {
    const btn = $("#flashcardBtn");
    const flipped = btn.classList.toggle("flipped");
    btn.setAttribute("aria-pressed", String(flipped));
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

  /* ===== Visual Story Reader Modal with Interactive 4 Tabs ===== */
  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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
    state.activeStoryTab = "kisah";

    const photo = resolvePhoto(item);
    $("#modalPhotoImg").src = photo.url;
    $("#modalPhotoImg").alt = `Foto ${item.name} dari ${item.province}`;
    $("#modalPhotoBadge").textContent = photo.badge;

    const regStr = item.reg ? ` · Reg ${item.reg}` : "";
    const unescoStr = item.isUnesco ? " · UNESCO" : "";
    $("#modalMeta").textContent = `${item.province} · ${item.domain} · ${item.year}${regStr}${unescoStr}`;
    $("#modalTitle").textContent = item.name;

    setActiveStoryTab("kisah");
    updateModalButtons();

    const modal = $("#storyModal");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("#modalCloseBtn").focus();
  }

  function setActiveStoryTab(tabKey) {
    state.activeStoryTab = tabKey;
    document.querySelectorAll("#storyTabs [data-stab]").forEach((btn) => {
      const active = btn.dataset.stab === tabKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    renderStoryTabContent();
  }

  function renderStoryTabContent() {
    const item = state.activeItem;
    if (!item) return;
    const body = $("#modalBody");

    if (item.isCommunity) {
      body.innerHTML = `
        <h3>Cerita Komunitas dari ${esc(item.province)}</h3>
        <p>${esc(item.customStory)}</p>
        <p><strong>Sumber atau komunitas:</strong> ${esc(item.customSource || "Kiriman lokal di perangkat ini.")}</p>
      `;
      return;
    }

    const s = window.RUANGRAGAM_STORIES.getStory(item);
    if (state.activeStoryTab === "kisah") {
      body.innerHTML = `
        <h3>Pembuka Cerita (${esc(s.readTime)})</h3>
        <p style="color:var(--ink);font-weight:600;">${esc(s.hook)}</p>
        <h3>Kisah dan Asal-Usul</h3>
        <p>${esc(s.story)}</p>
        <h3>Konteks Daerah ${esc(item.province)}</h3>
        <p>${esc(s.provinceContext)}</p>
      `;
    } else if (state.activeStoryTab === "makna") {
      body.innerHTML = `
        <h3>Makna dan Nilai Budaya</h3>
        <p>${esc(s.meaning)}</p>
        <h3>Klasifikasi Resmi</h3>
        <p>${esc(item.name)} masuk dalam domain <strong>${esc(item.domain)}</strong> (${esc(item.subcat)}) dari Provinsi ${esc(item.province)}.</p>
      `;
    } else if (state.activeStoryTab === "fakta") {
      body.innerHTML = `
        <h3>Catatan Penetapan &amp; Fakta Menarik</h3>
        <p>${esc(s.fact)}</p>
        <h3>Cara Kamu Bisa Ikut Melestarikan</h3>
        <p>${esc(s.preserve)}</p>
      `;
    } else if (state.activeStoryTab === "wiki") {
      loadWikipediaIntoTab(item);
    }
  }

  async function loadWikipediaIntoTab(item) {
    const body = $("#modalBody");
    const title = item.wikiTitle || item.name;
    if (state.wikiCache[item.id]) {
      const c = state.wikiCache[item.id];
      body.innerHTML = `
        <h3>Ringkasan Wikipedia Indonesia</h3>
        <p>${esc(c.extract)}</p>
        <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Buka artikel penuh di Wikipedia</a>
      `;
      return;
    }

    body.innerHTML = `<h3>Memuat ringkasan Wikipedia Indonesia...</h3><p>Menghubungi ensiklopedia terbuka untuk "${esc(title)}".</p>`;
    if (state.wikiAbort) state.wikiAbort.abort();
    state.wikiAbort = new AbortController();

    try {
      const res = await fetch(
        `https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`,
        { signal: state.wikiAbort.signal }
      );
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      if (!data.extract) throw new Error("Empty");
      const pageUrl =
        (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) ||
        `https://id.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
      state.wikiCache[item.id] = { extract: data.extract, url: pageUrl };
      if (state.activeItem && state.activeItem.id === item.id && state.activeStoryTab === "wiki") {
        renderStoryTabContent();
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      const searchUrl = `https://id.wikipedia.org/w/index.php?search=${encodeURIComponent(title + " " + item.province)}`;
      body.innerHTML = `
        <h3>Ringkasan Wikipedia Belum Tersedia</h3>
        <p>Artikel khusus untuk "${esc(title)}" belum ditemukan di Wikipedia Indonesia atau koneksi sedang offline.</p>
        <a href="${esc(searchUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Cari di Wikipedia Indonesia</a>
      `;
    }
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
    openStoryModal(list[(idx + delta + list.length) % list.length].id);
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

  /* ===== Quiz (2 Modes) ===== */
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
        state.quiz.pool === "curated" ? "Tingkat: Populer & UNESCO" : "Tingkat: Semua 2.727 Budaya";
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

    const isProv = state.quiz.mode === "province";
    const correct = isProv ? target.province : target.domain;
    const source = isProv
      ? state.meta.provinces.filter((p) => p !== correct && p !== "Warisan Bersama")
      : state.meta.domains.filter((d) => d !== correct);
    const options = [correct].concat(source.sort(() => Math.random() - 0.5).slice(0, 3)).sort(() => Math.random() - 0.5);

    $("#quizHintMeta").textContent = isProv
      ? `Domain: ${target.domain} · Penetapan ${target.year}`
      : `Asal: ${target.province} · Penetapan ${target.year}`;
    $("#quizCultureName").textContent = target.name;
    $("#quizQuestionText").textContent = isProv
      ? "Dari provinsi manakah Warisan Budaya Takbenda ini berasal?"
      : "Masuk ke dalam domain resmi apakah Warisan Budaya Takbenda ini?";

    $("#quizOptions").innerHTML = options
      .map((opt) => `<button type="button" class="quiz-opt" data-ans="${esc(opt)}">${esc(opt)}</button>`)
      .join("");
    $("#quizFeedback").className = "quiz-feedback";
    $("#quizFeedback").textContent = "";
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
      ? `<strong>Tepat!</strong> ${esc(target.name)} berasal dari <strong>${esc(target.province)}</strong> (${esc(target.domain)}, ${esc(target.year)}).`
      : `<strong>Belum tepat.</strong> Jawaban yang benar adalah <strong>${esc(correct)}</strong>.`;

    $("#quizActions").innerHTML = `
      <button type="button" class="btn btn-primary btn-sm" data-next-q>Soal berikutnya</button>
      <button type="button" class="btn btn-outline btn-sm" data-read-q="${esc(target.id)}">Lihat foto &amp; cerita</button>
    `;
  }

  /* ===== Paspor Budaya & JSON Export ===== */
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
      { name: "Pembaca Pertama (1)", unlocked: reads.length >= 1 },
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

  /* ===== Community Story Form ===== */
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

  /* ===== Wire Events ===== */
  function bindEvents() {
    /* Showcase tabs & portrait clicks */
    $("#showcaseTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-showcase]");
      if (!btn) return;
      state.showcaseKey = btn.dataset.showcase;
      document.querySelectorAll("#showcaseTabs .chip").forEach((c) => c.classList.toggle("active", c === btn));
      renderPortraitShowcase();
    });

    $("#portraitGrid").addEventListener("click", (e) => {
      const card = e.target.closest("[data-open-showcase]");
      if (card) openStoryModal(card.dataset.openShowcase);
    });

    $("#featureThumbs").addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-open-thumb]");
      if (thumb) openStoryModal(thumb.dataset.openThumb);
    });

    /* Province strip & collapsible timeline */
    $("#provinceStrip").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-jump-prov]");
      if (!btn) return;
      resetFilters();
      state.provinceFilter = btn.dataset.jumpProv;
      $("#provinceSelect").value = state.provinceFilter;
      applyFiltersAndRender(true);
      $("#katalog").scrollIntoView({ behavior: "smooth" });
      showToast("Menampilkan budaya dari " + state.provinceFilter);
    });

    $("#toggleTimelineBtn").addEventListener("click", () => {
      const wrap = $("#timelineWrap");
      const open = wrap.style.display === "none";
      wrap.style.display = open ? "block" : "none";
      $("#toggleTimelineBtn").setAttribute("aria-expanded", String(open));
      $("#toggleTimelineBtn").textContent = open ? "Sembunyikan Lini Masa" : "Lihat Lini Masa 2013-2026";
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

    /* Catalog filters */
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
      openStoryModal(state.items[Math.floor(Math.random() * state.items.length)].id);
    });

    /* Flashcard controls */
    $("#flashcardBtn").addEventListener("click", toggleFlashcardFlip);
    $("#flipCardBtn").addEventListener("click", toggleFlashcardFlip);
    $("#nextFlashBtn").addEventListener("click", nextFlashcard);
    $("#openFlashStoryBtn").addEventListener("click", () => {
      if (state.flashItem) openStoryModal(state.flashItem.id);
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

    $("#storyTabs").addEventListener("click", (e) => {
      const tab = e.target.closest("[data-stab]");
      if (tab) setActiveStoryTab(tab.dataset.stab);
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
    $("#modalPrevBtn").addEventListener("click", () => stepModal(-1));
    $("#modalNextBtn").addEventListener("click", () => stepModal(1));
    $("#modalRandomBtn").addEventListener("click", () => {
      if (!state.items.length) return;
      openStoryModal(state.items[Math.floor(Math.random() * state.items.length)].id);
    });
    $("#modalCopyBtn").addEventListener("click", async () => {
      if (!state.activeItem) return;
      const s = state.activeItem.isCommunity
        ? state.activeItem.customStory
        : window.RUANGRAGAM_STORIES.getStory(state.activeItem).hook;
      const text = `${state.activeItem.name} (${state.activeItem.province}, ${state.activeItem.year}): ${s} - RuangRagam`;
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
  loadAllData();
})();
