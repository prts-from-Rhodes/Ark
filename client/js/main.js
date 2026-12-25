/* 方舟风干员资料库 · 主脚本（阶段 3：数据加载 / 渲染 / 搜索 / 筛选 / 排序） */
(function () {
  "use strict";

  const state = {
    all: [],            // 全部干员数据
    filtered: [],       // 当前筛选结果
    search: "",
    classFilter: "all",
    rarityFilter: "all",
    sort: "rarity-desc",
    favorites: new Set(),
    favOnly: false
  };

  // DOM 引用
  const el = {
    grid: document.getElementById("operator-grid"),
    search: document.getElementById("search-input"),
    sort: document.getElementById("sort-select"),
    classFilters: document.getElementById("class-filters"),
    rarityFilters: document.getElementById("rarity-filters"),
    favOnly: document.getElementById("fav-only"),
    resultCount: document.getElementById("result-count"),
    sidebarCount: document.getElementById("sidebar-count")
  };

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const stars = (n) => "★".repeat(n);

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
  }

  // 初始化
  async function init() {
    bindEvents();
    try {
      const resp = await fetch("data/operators.json");
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      state.all = data.operators || [];
    } catch (err) {
      el.grid.innerHTML = '<div class="empty-state">数据加载失败，请通过本地静态服务器打开页面</div>';
      console.error("加载干员数据失败：", err);
      return;
    }
    render();
  }

  // 暴露给其他模块
  window.ArkState = state;
  window.ArkRender = render;

  document.addEventListener("DOMContentLoaded", init);
})();
