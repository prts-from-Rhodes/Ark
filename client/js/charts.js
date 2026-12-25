/* 方舟风干员资料库 · ECharts 统计图表（阶段 5） */
(function () {
  "use strict";

  const CLASSES = ["先锋", "近卫", "重装", "狙击", "术师", "医疗", "辅助", "特种"];
  const RARITY_COLORS = { 6: "#f2a65a", 5: "#d8b26a", 4: "#9d7bd8", 3: "#6aa9e0", 2: "#8a97a8" };
  const C_CYAN = "#38b6d6";
  const C_ORANGE = "#f0a44b";

  const chartEls = {
    class: document.getElementById("chart-class"),
    rarity: document.getElementById("chart-rarity"),
    radar: document.getElementById("chart-radar")
  };
  let charts = {};
  let ready = false;

  function initCharts() {
    if (typeof echarts === "undefined") {
      Object.values(chartEls).forEach((el) => {
        if (el) el.innerHTML = '<div class="empty-state">ECharts 未加载（需联网或本地引入），图表暂不可用</div>';
      });
      return;
    }
    charts = {
      class: echarts.init(chartEls.class),
      rarity: echarts.init(chartEls.rarity),
      radar: echarts.init(chartEls.radar)
    };
    ready = true;
    window.addEventListener("resize", () => Object.values(charts).forEach((c) => c.resize()));
  }

  const baseText = { color: "#8e9bab", fontSize: 11 };

  // 职业分布柱状图
  function renderClassChart(list) {
    const counts = CLASSES.map((c) => list.filter((o) => o.class === c).length);
    charts.class.setOption({
      backgroundColor: "transparent",
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      grid: { left: 36, right: 12, top: 16, bottom: 28 },
      xAxis: {
        type: "category", data: CLASSES,
        axisLabel: { color: baseText.color, fontSize: 10, interval: 0, rotate: 30 },
        axisLine: { lineStyle: { color: "#2f3a4a" } }
      },
      yAxis: {
        type: "value", minInterval: 1,
        axisLabel: { color: baseText.color, fontSize: 10 },
        splitLine: { lineStyle: { color: "#242d3a" } }
      },
      series: [{
        type: "bar", data: counts, barWidth: "55%",
        itemStyle: { color: C_CYAN, borderRadius: [2, 2, 0, 0] },
        label: { show: true, position: "top", color: "#e8edf2", fontSize: 10 }
      }]
    }, true);
  }

  // 星级占比饼图
  function renderRarityChart(list) {
    const data = [6, 5, 4, 3, 2].map((r) => ({
      name: r + "★",
      value: list.filter((o) => o.rarity === r).length,
      itemStyle: { color: RARITY_COLORS[r] }
    })).filter((d) => d.value > 0);
    charts.rarity.setOption({
      backgroundColor: "transparent",
      tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
      legend: { bottom: 0, textStyle: baseText, itemWidth: 10, itemHeight: 10 },
      series: [{
        type: "pie", radius: ["40%", "68%"], center: ["50%", "44%"],
        data: data,
        label: { color: "#e8edf2", fontSize: 10, formatter: "{b} {c}" },
        itemStyle: { borderColor: "#1a202a", borderWidth: 2 }
      }]
    }, true);
  }

  // 六维属性雷达（当前选中干员，或筛选结果第一个）
  function renderRadarChart(list, selectedId) {
    let op = null;
    if (selectedId) op = (window.ArkState.all || []).find((o) => o.id === selectedId);
    if (!op) op = list[0];
    if (!op) {
      charts.radar.clear();
      return;
    }
    const s = op.stats;
    // 归一化到 0-100，避免量纲差异
    const norm = (v, max) => Math.round(Math.min(100, (v / max) * 100));
    const values = [
      norm(s.hp, 4200), norm(s.atk, 800), norm(s.def, 720),
      norm(s.res, 25), norm(s.dp, 25), norm(s.redeploy, 70)
    ];
    charts.radar.setOption({
      backgroundColor: "transparent",
      tooltip: { trigger: "item" },
      title: { text: op.name + " · 属性", left: "center", top: 0, textStyle: { color: "#e8edf2", fontSize: 12 } },
      radar: {
        center: ["50%", "56%"], radius: "62%",
        indicator: [
          { name: "生命", max: 100 }, { name: "攻击", max: 100 },
          { name: "防御", max: 100 }, { name: "法抗", max: 100 },
          { name: "费用", max: 100 }, { name: "再部署", max: 100 }
        ],
        axisName: { color: baseText.color, fontSize: 10 },
        splitLine: { lineStyle: { color: "#2f3a4a" } },
        splitArea: { areaStyle: { color: ["rgba(56,182,214,.03)", "rgba(56,182,214,.06)"] } },
        axisLine: { lineStyle: { color: "#2f3a4a" } }
      },
      series: [{
        type: "radar",
        data: [{ value: values, name: op.name,
          areaStyle: { color: "rgba(240,164,75,.22)" },
          lineStyle: { color: C_ORANGE, width: 2 },
          itemStyle: { color: C_ORANGE }
        }]
      }]
    }, true);
  }

  window.renderCharts = function (list, selectedId) {
    if (!ready) return;
    renderClassChart(list);
    renderRarityChart(list);
    renderRadarChart(list, selectedId);
  };

  document.addEventListener("DOMContentLoaded", initCharts);
})();
