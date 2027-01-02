(function () {
  var USERNAME = 'imsuleman-10';
  var API_URL = 'https://github-contributions-api.jogruber.de/v4/' + USERNAME;
  var FALLBACK = {"total":{"2025":33,"2026":636,"2027":15},"active":[["2027-01-01",15,4],["2026-01-01",3,1],["2026-01-09",3,1],["2026-01-31",4,1],["2026-02-01",31,4],["2026-02-16",2,1],["2026-02-28",2,1],["2026-03-15",6,2],["2026-03-17",30,4],["2026-03-26",9,2],["2026-03-27",2,1],["2026-03-28",2,1],["2026-04-03",1,1],["2026-04-25",9,2],["2026-04-26",14,3],["2026-04-27",2,1],["2026-05-01",1,1],["2026-05-04",7,2],["2026-05-07",7,2],["2026-05-09",3,1],["2026-05-10",2,1],["2026-05-26",17,4],["2026-05-29",3,1],["2026-06-05",1,1],["2026-06-06",2,1],["2026-06-14",2,1],["2026-06-19",2,1],["2026-06-27",4,1],["2026-07-01",1,1],["2026-07-09",6,2],["2026-07-10",10,2],["2026-07-11",6,2],["2026-07-12",7,2],["2026-07-13",2,1],["2026-07-14",1,1],["2026-07-16",4,1],["2026-07-18",1,1],["2026-07-24",4,1],["2026-07-25",4,1],["2026-07-26",3,1],["2026-08-11",2,1],["2026-08-20",3,1],["2026-09-10",8,2],["2026-09-12",2,1],["2026-09-17",8,2],["2026-09-18",2,1],["2026-09-19",2,1],["2026-09-20",19,4],["2026-09-21",1,1],["2026-10-04",3,1],["2026-10-09",6,2],["2026-10-10",2,1],["2026-10-11",11,2],["2026-10-18",1,1],["2026-10-23",11,2],["2026-10-24",6,2],["2026-10-25",5,1],["2026-10-26",9,2],["2026-10-27",1,1],["2026-10-28",1,1],["2026-11-01",5,1],["2026-11-02",19,4],["2026-11-05",7,2],["2026-11-06",7,2],["2026-11-07",14,3],["2026-11-08",38,4],["2026-11-10",6,2],["2026-11-13",6,2],["2026-11-14",12,3],["2026-11-15",6,2],["2026-11-17",5,1],["2026-11-18",6,2],["2026-11-19",18,4],["2026-11-20",5,1],["2026-11-21",16,3],["2026-11-22",16,3],["2026-11-23",21,4],["2026-11-27",22,4],["2026-11-28",21,4],["2026-11-30",5,1],["2026-12-02",1,1],["2026-12-03",1,1],["2026-12-04",11,2],["2026-12-11",11,2],["2026-12-12",1,1],["2026-12-16",1,1],["2026-12-17",6,2],["2026-12-18",7,2],["2026-12-19",1,1],["2026-12-20",1,1],["2026-12-23",1,1],["2026-12-27",1,1],["2026-12-31",15,3],["2025-07-10",1,1],["2025-08-18",9,4],["2025-11-17",6,4],["2025-11-22",1,1],["2025-11-23",5,3],["2025-12-17",7,4],["2025-12-28",4,3]]};

  var MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function normalizeData(raw) {
    var byYear = {};
    var totals = raw.total || {};
    if (raw.contributions && Array.isArray(raw.contributions)) {
      raw.contributions.forEach(function (c) {
        var y = c.date.slice(0, 4);
        if (!byYear[y]) byYear[y] = {};
        byYear[y][c.date] = { count: c.count || 0, level: c.level || 0 };
      });
    } else if (raw.active && Array.isArray(raw.active)) {
      raw.active.forEach(function (item) {
        var d = item[0];
        var y = d.slice(0, 4);
        if (!byYear[y]) byYear[y] = {};
        byYear[y][d] = { count: item[1] || 0, level: item[2] || 0 };
      });
    }
    // Ensure every year key present in totals exists in byYear
    Object.keys(totals).forEach(function (y) {
      if (!byYear[y]) byYear[y] = {};
    });
    return { totals: totals, byYear: byYear };
  }

  function pickBestYear(totals) {
    var years = Object.keys(totals);
    if (!years.length) return String(new Date().getFullYear());
    years.sort(function (a, b) {
      var diff = (totals[b] || 0) - (totals[a] || 0);
      return diff !== 0 ? diff : Number(b) - Number(a);
    });
    return years[0];
  }

  function formatDate(iso) {
    var p = iso.split('-');
    var dt = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return MONTH_NAMES[dt.getMonth()] + ' ' + dt.getDate() + ', ' + dt.getFullYear();
  }

  function buildYearDays(yearStr, map) {
    var y = Number(yearStr);
    var start = new Date(y, 0, 1);
    var end = new Date(y, 11, 31);
    var padStart = start.getDay(); // 0 = Sun
    var cells = [];
    for (var i = 0; i < padStart; i++) {
      cells.push(null);
    }
    var cur = new Date(start.getTime());
    var maxCount = 0;
    var activeDays = 0;
    var longest = 0;
    var streak = 0;
    var sum = 0;
    while (cur <= end) {
      var mm = String(cur.getMonth() + 1).padStart(2, '0');
      var dd = String(cur.getDate()).padStart(2, '0');
      var iso = y + '-' + mm + '-' + dd;
      var rec = map[iso] || { count: 0, level: 0 };
      sum += rec.count;
      if (rec.count > 0) {
        activeDays++;
        streak++;
        if (streak > longest) longest = streak;
        if (rec.count > maxCount) maxCount = rec.count;
      } else {
        streak = 0;
      }
      cells.push({ date: iso, month: cur.getMonth(), day: cur.getDate(), dow: cur.getDay(), count: rec.count, level: rec.level });
      cur.setDate(cur.getDate() + 1);
    }
    var weeks = Math.ceil(cells.length / 7);
    return {
      cells: cells,
      weeks: weeks,
      sum: sum,
      activeDays: activeDays,
      longest: longest,
      maxCount: maxCount
    };
  }

  function init() {
    var root = document.getElementById('pjGhRoot');
    if (!root) return;

    var svgWrap = document.getElementById('pjGhSvgWrap');
    var yearsEl = document.getElementById('pjGhYears');
    var totalEl = document.getElementById('pjGhTotal');
    var yearLabelEl = document.getElementById('pjGhYearLabel');
    var statActiveEl = document.getElementById('pjGhActiveDays');
    var statStreakEl = document.getElementById('pjGhLongestStreak');
    var statPeakEl = document.getElementById('pjGhPeakDay');
    var tooltip = document.getElementById('pjGhTooltip');

    var state = normalizeData(FALLBACK);
    var selectedYear = pickBestYear(state.totals);
    var activeCells = [];
    var currentMeta = { total: 0, activeDays: 0, longest: 0, maxCount: 0, weeks: 53 };
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var rafPending = false;
    var lastProgress = -1;

    function clamp01(v) {
      return v < 0 ? 0 : (v > 1 ? 1 : v);
    }

    function applyScrollProgress(p) {
      p = clamp01(p);
      if (Math.abs(p - lastProgress) < 0.002) return;
      lastProgress = p;

      var total = activeCells.length;
      if (total > 0) {
        // Left-to-right sweep based on week column so Jan fills first and Dec fills last
        var cutoff = p * (currentMeta.weeks + 2);
        for (var i = 0; i < total; i++) {
          var item = activeCells[i];
          var show = item.col <= cutoff && p > 0.01;
          var targetClass = 'pj-gh-cell ' + (show ? ('pj-gh-lvl-' + item.lvl + ' is-revealed') : 'pj-gh-lvl-0 is-unrevealed');
          if (item.rect.getAttribute('class') !== targetClass) {
            item.rect.setAttribute('class', targetClass);
          }
        }
      }

      if (totalEl) {
        totalEl.textContent = Math.round(currentMeta.total * p).toLocaleString();
      }
      if (statActiveEl) {
        statActiveEl.textContent = Math.round(currentMeta.activeDays * p).toLocaleString();
      }
      if (statStreakEl) {
        var ls = Math.round(currentMeta.longest * p);
        statStreakEl.textContent = ls + (ls === 1 ? ' day' : ' days');
      }
      if (statPeakEl) {
        var pk = Math.round(currentMeta.maxCount * p);
        statPeakEl.textContent = pk + (pk === 1 ? ' commit' : ' commits');
      }
    }

    function updateScroll() {
      rafPending = false;
      if (prefersReduced) {
        applyScrollProgress(1);
        return;
      }
      var rect = root.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      // Start filling as chart enters bottom of screen, reach 100% by upper-middle viewport
      var start = vh * 0.92;
      var end = vh * 0.34;
      var progress = (start - rect.top) / Math.max(1, (start - end));
      applyScrollProgress(progress);
    }

    function scheduleScrollUpdate() {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(updateScroll);
    }

    function showTip(text, evt) {
      if (!tooltip || !svgWrap) return;
      tooltip.textContent = text;
      tooltip.classList.add('visible');
      var wrapRect = svgWrap.getBoundingClientRect();
      var x = (evt.clientX || (evt.touches && evt.touches[0] && evt.touches[0].clientX) || wrapRect.left + wrapRect.width / 2) - wrapRect.left;
      var y = (evt.clientY || (evt.touches && evt.touches[0] && evt.touches[0].clientY) || wrapRect.top) - wrapRect.top;
      var clampedX = Math.max(64, Math.min(wrapRect.width - 64, x));
      tooltip.style.left = clampedX + 'px';
      tooltip.style.top = Math.max(0, y - 34) + 'px';
    }

    function hideTip() {
      if (tooltip) tooltip.classList.remove('visible');
    }

    function renderYearButtons() {
      if (!yearsEl) return;
      yearsEl.innerHTML = '';
      var years = Object.keys(state.totals).sort(function (a, b) {
        return Number(b) - Number(a);
      });
      years.forEach(function (y) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pj-gh-year-btn' + (y === selectedYear ? ' active' : '');
        btn.setAttribute('aria-pressed', y === selectedYear ? 'true' : 'false');
        var cnt = state.totals[y] || 0;
        btn.innerHTML = '<span>' + y + '</span><small>' + cnt + '</small>';
        btn.addEventListener('click', function () {
          selectedYear = y;
          render();
        });
        yearsEl.appendChild(btn);
      });
    }

    function renderChart() {
      if (!svgWrap) return;
      var map = state.byYear[selectedYear] || {};
      var info = buildYearDays(selectedYear, map);
      var displayTotal = (typeof state.totals[selectedYear] === 'number' && state.totals[selectedYear] > 0)
        ? state.totals[selectedYear]
        : info.sum;

      currentMeta = {
        total: displayTotal,
        activeDays: info.activeDays,
        longest: info.longest,
        maxCount: info.maxCount,
        weeks: info.weeks
      };
      activeCells = [];
      lastProgress = -1;

      if (yearLabelEl) yearLabelEl.textContent = selectedYear;

      // Remove previous SVG only, preserve tooltip
      var oldSvg = svgWrap.querySelector('svg');
      if (oldSvg) oldSvg.remove();

      // Exact single-view responsive SVG dimensions (no split, no horizontal scroll!)
      var cell = 11;
      var gap = 2.5;
      var step = cell + gap;
      var leftPad = 24;
      var topPad = 18;
      var width = leftPad + info.weeks * step + 2;
      var height = topPad + 7 * step + 2;

      var svg = el('svg', {
        viewBox: '0 0 ' + width + ' ' + height,
        width: '100%',
        height: 'auto',
        preserveAspectRatio: 'xMidYMid meet',
        role: 'img',
        'aria-label': displayTotal + ' GitHub contributions in ' + selectedYear,
        class: 'pj-gh-svg'
      });

      // Weekday labels (Mon, Wed, Fri)
      [
        { row: 1, label: 'M' },
        { row: 3, label: 'W' },
        { row: 5, label: 'F' }
      ].forEach(function (d) {
        var t = el('text', {
          x: 2,
          y: topPad + d.row * step + cell - 1.5,
          class: 'pj-gh-axis-label'
        }, svg);
        t.textContent = d.label;
      });

      // Month labels positioned at first column of each month
      var lastMonth = -1;
      var lastLabelX = -100;
      info.cells.forEach(function (c, idx) {
        if (!c) return;
        if (c.month !== lastMonth) {
          var col = Math.floor(idx / 7);
          var x = leftPad + col * step;
          if (x - lastLabelX >= 28) {
            var mt = el('text', {
              x: x,
              y: 11,
              class: 'pj-gh-axis-label'
            }, svg);
            mt.textContent = MONTH_NAMES[c.month];
            lastLabelX = x;
          }
          lastMonth = c.month;
        }
      });

      // Day cells
      info.cells.forEach(function (c, idx) {
        if (!c) return;
        var col = Math.floor(idx / 7);
        var row = idx % 7;
        var x = leftPad + col * step;
        var y = topPad + row * step;
        var lvl = c.level;
        if (c.count > 0 && lvl === 0) lvl = 1;
        var rect = el('rect', {
          x: x,
          y: y,
          width: cell,
          height: cell,
          rx: 2.4,
          ry: 2.4,
          class: 'pj-gh-cell pj-gh-lvl-0 is-unrevealed',
          'data-date': c.date,
          'data-count': c.count,
          'data-level': lvl
        }, svg);
        if (c.count > 0) {
          activeCells.push({ rect: rect, col: col, lvl: lvl, count: c.count });
        }
        var label = c.count === 0
          ? 'No contributions on ' + formatDate(c.date)
          : c.count + (c.count === 1 ? ' contribution' : ' contributions') + ' on ' + formatDate(c.date);
        rect.addEventListener('mouseenter', function (e) { showTip(label, e); });
        rect.addEventListener('mousemove', function (e) { showTip(label, e); });
        rect.addEventListener('click', function (e) {
          e.stopPropagation();
          showTip(label, e);
        });
        rect.addEventListener('mouseleave', hideTip);
      });

      svgWrap.insertBefore(svg, svgWrap.firstChild);
      updateScroll();
    }

    function render() {
      renderYearButtons();
      renderChart();
    }

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUpdate, { passive: true });
    document.addEventListener('click', hideTip);
    render();

    // Silently refresh from live GitHub Contributions API
    if (window.fetch) {
      fetch(API_URL, { cache: 'no-store' })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
          if (!data || !data.total || !data.contributions) return;
          state = normalizeData(data);
          selectedYear = pickBestYear(state.totals);
          render();
        })
        .catch(function () { /* keep embedded verified snapshot */ });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
