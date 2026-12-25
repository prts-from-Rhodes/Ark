/* 方舟风干员资料库 · 主脚本（阶段 4：详情弹窗 + localStorage 收藏） */
(function () {
  "use strict";

  const STORAGE_KEY = "ark_favorites_v1";

  const state = {
    all: [],            // 全部干员数据
    filtered: [],       // 当前筛选结果
    search: "",
    classFilter: "all",
    rarityFilter: "all",
    sort: "rarity-desc",
    favorites: new Set(),
    favOnly: false,
    selectedId: null    // 当前详情弹窗 / 雷达图选中的干员
  };

  const el = {
    grid: document.getElementById("operator-grid"),
    search: document.getElementById("search-input"),
    sort: document.getElementById("sort-select"),
    classFilters: document.getElementById("class-filters"),
    rarityFilters: document.getElementById("rarity-filters"),
    favOnly: document.getElementById("fav-only"),
    resultCount: document.getElementById("result-count"),
    sidebarCount: document.getElementById("sidebar-count"),
    modal: document.getElementById("detail-modal"),
    modalBody: document.getElementById("modal-body"),
    modalClose: document.getElementById("modal-close")
  };

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const stars = (n) => "★".repeat(n);

  // 收藏持久化
  function loadFavorites() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      state.favorites = new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      state.favorites = new Set();
    }
  }
  function saveFavorites() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.favorites])); } catch (_) {}
  }
  function toggleFavorite(id) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavorites();
  }

  // 卡片 HTML
  function cardHtml(op) {
    const tags = op.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    const fav = state.favorites.has(op.id);
    return `
      <article class="op-card rarity-${op.rarity}" data-id="${escapeHtml(op.id)}">
        <span class="fav-star ${fav ? "" : "off"}" data-action="fav" title="收藏">${fav ? "★" : "☆"}</span>
        <div class="op-card-top"><span class="op-stars">${stars(op.rarity)}</span><span class="op-class">${escapeHtml(op.class)}</span></div>
        <div class="op-avatar">${escapeHtml(op.name.slice(0, 1))}</div>
        <div class="op-name">${escapeHtml(op.name)}</div>
        <div class="op-name-en">${escapeHtml(op.nameEn)}</div>
        <div class="op-tags">${tags}</div>
      </article>`;
  }

  // 计算筛选 + 排序结果
  function computeFiltered() {
    const q = state.search.trim().toLowerCase();
    let list = state.all.filter((op) => {
      if (state.classFilter !== "all" && op.class !== state.classFilter) return false;
      if (state.rarityFilter !== "all" && String(op.rarity) !== state.rarityFilter) return false;
      if (state.favOnly && !state.favorites.has(op.id)) return false;
      if (q && !(op.name.toLowerCase().includes(q) || op.nameEn.toLowerCase().includes(q))) return false;
      return true;
    });

    const sorters = {
      "rarity-desc": (a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name, "zh"),
      "rarity-asc": (a, b) => a.rarity - b.rarity || a.name.localeCompare(b.name, "zh"),
      "name-asc": (a, b) => a.name.localeCompare(b.name, "zh"),
      "atk-desc": (a, b) => b.stats.atk - a.stats.atk,
      "hp-desc": (a, b) => b.stats.hp - a.stats.hp
    };
    list = list.slice().sort(sorters[state.sort] || sorters["rarity-desc"]);
    state.filtered = list;
    return list;
  }

  // 渲染卡片网格
  function render() {
    const list = computeFiltered();
    if (list.length === 0) {
      el.grid.innerHTML = '<div class="empty-state">没有符合条件的干员，试试调整筛选条件</div>';
    } else {
      el.grid.innerHTML = list.map(cardHtml).join("");
    }
    el.resultCount.textContent = `共 ${list.length} 名干员`;
    el.sidebarCount.textContent = state.all.length;
    if (typeof window.renderCharts === "function") {
      window.renderCharts(state.filtered, state.selectedId);
    }
  }

  // 详情弹窗
  function openModal(id) {
    const op = state.all.find((x) => x.id === id);
    if (!op) return;
    state.selectedId = id;
    const s = op.stats;
    const tags = op.tags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    const fav = state.favorites.has(op.id);
    el.modalBody.innerHTML = `
      <div class="modal-head">
        <div class="modal-avatar">${escapeHtml(op.name.slice(0, 1))}</div>
        <div>
          <div class="modal-name">${escapeHtml(op.name)}</div>
          <div class="modal-en">${escapeHtml(op.nameEn)} · ${escapeHtml(op.class)}</div>
          <div class="modal-stars">${stars(op.rarity)}</div>
        </div>
      </div>
      <div class="modal-tags">${tags}</div>
      <div class="stat-grid">
        <div class="stat-item"><div class="k">生命值 HP</div><div class="v">${s.hp}</div></div>
        <div class="stat-item"><div class="k">攻击力 ATK</div><div class="v">${s.atk}</div></div>
        <div class="stat-item"><div class="k">防御力 DEF</div><div class="v">${s.def}</div></div>
        <div class="stat-item"><div class="k">法术抗性 RES</div><div class="v">${s.res}</div></div>
        <div class="stat-item"><div class="k">部署费用 DP</div><div class="v">${s.dp}</div></div>
        <div class="stat-item"><div class="k">阻挡数 BLOCK</div><div class="v">${s.block}</div></div>
        <div class="stat-item"><div class="k">再部署时间</div><div class="v">${s.redeploy}s</div></div>
        <div class="stat-item"><div class="k">星级</div><div class="v">${op.rarity}★</div></div>
      </div>
      <button class="modal-fav ${fav ? "on" : ""}" id="modal-fav-btn" type="button">${fav ? "★ 已收藏" : "☆ 加入收藏"}</button>`;
    el.modal.hidden = false;
    if (typeof window.renderCharts === "function") {
      window.renderCharts(state.filtered, state.selectedId);
    }
  }
  function closeModal() {
    el.modal.hidden = true;
    state.selectedId = null;
    if (typeof window.renderCharts === "function") {
      window.renderCharts(state.filtered, state.selectedId);
    }
  }

  // 事件绑定
  function bindEvents() {
    // 搜索（防抖）
    let timer = null;
    el.search.addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.search = e.target.value; render(); }, 150);
    });

    el.sort.addEventListener("change", (e) => { state.sort = e.target.value; render(); });

    // 职业 / 星级筛选（事件委托）
    el.classFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      el.classFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      state.classFilter = btn.dataset.class;
      render();
    });
    el.rarityFilters.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      el.rarityFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      state.rarityFilter = btn.dataset.rarity;
      render();
    });

    el.favOnly.addEventListener("click", () => {
      state.favOnly = !state.favOnly;
      el.favOnly.classList.toggle("on", state.favOnly);
      render();
    });

    // 卡片点击（事件委托）：收藏星 / 打开详情
    el.grid.addEventListener("click", (e) => {
      const card = e.target.closest(".op-card");
      if (!card) return;
      const id = card.dataset.id;
      if (e.target.closest('[data-action="fav"]')) {
        toggleFavorite(id);
        if (state.favOnly) render();
        else {
          const star = card.querySelector(".fav-star");
          const fav = state.favorites.has(id);
          star.textContent = fav ? "★" : "☆";
          star.classList.toggle("off", !fav);
        }
      } else {
        openModal(id);
      }
    });

    // 弹窗关闭与收藏
    el.modalClose.addEventListener("click", closeModal);
    el.modal.addEventListener("click", (e) => {
      if (e.target === el.modal) closeModal();
      if (e.target.closest("#modal-fav-btn") && state.selectedId) {
        toggleFavorite(state.selectedId);
        const btn = e.target.closest("#modal-fav-btn");
        const fav = state.favorites.has(state.selectedId);
        btn.textContent = fav ? "★ 已收藏" : "☆ 加入收藏";
        btn.classList.toggle("on", fav);
        render();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.modal.hidden) closeModal();
    });
  }

  // 初始化：优先 fetch JSON（服务器打开时改 json 即生效），失败则回退内嵌数据（兼容 file:// 双击）
  async function init() {
    loadFavorites();
    bindEvents();
    try {
      const resp = await fetch("data/operators.json");
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      state.all = data.operators || [];
    } catch (err) {
      if (window.ARK_DATA && Array.isArray(window.ARK_DATA.operators)) {
        state.all = window.ARK_DATA.operators;
      } else {
        el.grid.innerHTML = '<div class="empty-state">数据加载失败，请确认 data/operators.js 或 data/operators.json 存在</div>';
        console.error("加载干员数据失败：", err);
        return;
      }
    }
    render();
  }

  // 暴露给其他模块
  window.ArkState = state;
  window.ArkRender = render;

  document.addEventListener("DOMContentLoaded", init);
})();
