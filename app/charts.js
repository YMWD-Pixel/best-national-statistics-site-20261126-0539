/* Meridian chart builders: small hand-rolled SVG line and bar charts.
   No library is used. Every chart is drawn from the series in data.js,
   with labelled axes, so the figure is readable without JavaScript hover. */

(function () {
  "use strict";

  var WIDTH = 640;
  var HEIGHT = 260;
  var PAD_LEFT = 52;
  var PAD_RIGHT = 14;
  var PAD_TOP = 12;
  var PAD_BOTTOM = 30;

  function escapeText(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function niceTicks(min, max, count) {
    var span = max - min || 1;
    var step = span / count;
    var magnitude = Math.pow(10, Math.floor(Math.log10(step)));
    var normalized = step / magnitude;
    var nice = normalized < 1.5 ? 1 : normalized < 3.5 ? 2 : normalized < 7.5 ? 5 : 10;
    var tickStep = nice * magnitude;
    var start = Math.ceil(min / tickStep) * tickStep;
    var ticks = [];
    var i = 0;
    while (i < 40) {
      var value = start + i * tickStep;
      if (value > max + tickStep * 0.001) break;
      ticks.push(value);
      i += 1;
    }
    return ticks;
  }

  function formatTick(value) {
    var rounded = Math.round(value * 100) / 100;
    return String(rounded);
  }

  /* Draw a line chart for one annual series. `years` and `values` are parallel arrays. */
  function lineChart(years, values, options) {
    var opt = options || {};
    var min = Math.min.apply(null, values);
    var max = Math.max.apply(null, values);
    if (min > 0 && opt.zeroBaseline !== false) min = 0;
    if (min === max) { min -= 1; max += 1; }
    var pad = (max - min) * 0.08;
    min -= pad;
    max += pad;

    var innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
    var innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;
    function xAt(i) { return PAD_LEFT + (i / (years.length - 1)) * innerW; }
    function yAt(v) { return PAD_TOP + (1 - (v - min) / (max - min)) * innerH; }

    var parts = [];
    parts.push('<svg viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '" role="img" aria-label="' +
      escapeText(opt.label || "Line chart") + '">');

    niceTicks(min, max, 4).forEach(function (tick) {
      var y = yAt(tick);
      parts.push('<line x1="' + PAD_LEFT + '" y1="' + y.toFixed(1) + '" x2="' + (WIDTH - PAD_RIGHT) +
        '" y2="' + y.toFixed(1) + '" stroke="#e6e2d8" stroke-width="1"/>');
      parts.push('<text x="' + (PAD_LEFT - 8) + '" y="' + (y + 4).toFixed(1) +
        '" text-anchor="end" font-size="11" fill="#3c5468">' + formatTick(tick) + '</text>');
    });

    var points = values.map(function (v, i) {
      return xAt(i).toFixed(1) + "," + yAt(v).toFixed(1);
    }).join(" ");
    parts.push('<polyline points="' + points + '" fill="none" stroke="#0e7c7b" stroke-width="2.5" stroke-linejoin="round"/>');
    if (opt.fill) {
      parts.push('<polygon points="' + PAD_LEFT + ',' + yAt(min).toFixed(1) + ' ' + points + ' ' +
        xAt(values.length - 1).toFixed(1) + ',' + yAt(min).toFixed(1) +
        '" fill="#0e7c7b" fill-opacity="0.08"/>');
    }
    values.forEach(function (v, i) {
      parts.push('<circle cx="' + xAt(i).toFixed(1) + '" cy="' + yAt(v).toFixed(1) +
        '" r="3.5" fill="#0e7c7b"><title>' + years[i] + ': ' + v + '</title></circle>');
    });

    years.forEach(function (year, i) {
      if (i % 2 === 0 || i === years.length - 1) {
        parts.push('<text x="' + xAt(i).toFixed(1) + '" y="' + (HEIGHT - 8) +
          '" text-anchor="middle" font-size="11" fill="#3c5468">' + year + '</text>');
      }
    });
    parts.push('</svg>');
    return parts.join("");
  }

  /* Draw a vertical bar chart for one annual series. */
  function barChart(years, values, options) {
    var opt = options || {};
    var min = Math.min(0, Math.min.apply(null, values));
    var max = Math.max.apply(null, values);
    if (min === max) { max = min + 1; }
    var pad = (max - min) * 0.08;
    max += pad;

    var innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
    var innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;
    var slot = innerW / years.length;
    var barW = Math.min(34, slot * 0.62);
    function yAt(v) { return PAD_TOP + (1 - (v - min) / (max - min)) * innerH; }
    var zeroY = yAt(0);

    var parts = [];
    parts.push('<svg viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '" role="img" aria-label="' +
      escapeText(opt.label || "Bar chart") + '">');

    niceTicks(min, max, 4).forEach(function (tick) {
      var y = yAt(tick);
      parts.push('<line x1="' + PAD_LEFT + '" y1="' + y.toFixed(1) + '" x2="' + (WIDTH - PAD_RIGHT) +
        '" y2="' + y.toFixed(1) + '" stroke="#e6e2d8" stroke-width="1"/>');
      parts.push('<text x="' + (PAD_LEFT - 8) + '" y="' + (y + 4).toFixed(1) +
        '" text-anchor="end" font-size="11" fill="#3c5468">' + formatTick(tick) + '</text>');
    });
    parts.push('<line x1="' + PAD_LEFT + '" y1="' + zeroY.toFixed(1) + '" x2="' + (WIDTH - PAD_RIGHT) +
      '" y2="' + zeroY.toFixed(1) + '" stroke="#b9b2a2" stroke-width="1"/>');

    values.forEach(function (v, i) {
      var cx = PAD_LEFT + slot * i + slot / 2;
      var top = yAt(Math.max(v, 0));
      var bottom = v >= 0 ? zeroY : yAt(v);
      var fill = v < 0 ? "#b3402e" : (opt.color || "#0e7c7b");
      parts.push('<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + top.toFixed(1) +
        '" width="' + barW.toFixed(1) + '" height="' + Math.max(1, bottom - top).toFixed(1) +
        '" rx="2" fill="' + fill + '"><title>' + years[i] + ': ' + v + '</title></rect>');
      parts.push('<text x="' + cx.toFixed(1) + '" y="' + (top - 5).toFixed(1) +
        '" text-anchor="middle" font-size="11" font-weight="600" fill="#12263a">' + v + '</text>');
    });

    years.forEach(function (year, i) {
      parts.push('<text x="' + (PAD_LEFT + slot * i + slot / 2).toFixed(1) + '" y="' + (HEIGHT - 8) +
        '" text-anchor="middle" font-size="11" fill="#3c5468">' + year + '</text>');
    });
    parts.push('</svg>');
    return parts.join("");
  }

  /* A compact horizontal share bar used for sector and age breakdowns. */
  function shareBars(rows, valueKey, labelKey) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[valueKey]; }));
    return rows.map(function (row) {
      var pct = Math.round((row[valueKey] / max) * 100);
      return '<div class="bar-row">' +
        '<span class="bar-label">' + escapeText(row[labelKey]) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + pct + '%"></span></span>' +
        '<span class="bar-value">' + row[valueKey] + '%</span></div>';
    }).join("");
  }

  /* A two-series line chart, for comparing exports with imports. */
  function dualLineChart(years, seriesA, seriesB, options) {
    var opt = options || {};
    var all = seriesA.values.concat(seriesB.values);
    var min = Math.min.apply(null, all);
    var max = Math.max.apply(null, all);
    if (min > 0) min = 0;
    var pad = (max - min) * 0.08;
    min -= pad;
    max += pad;

    var innerW = WIDTH - PAD_LEFT - PAD_RIGHT;
    var innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;
    function xAt(i) { return PAD_LEFT + (i / (years.length - 1)) * innerW; }
    function yAt(v) { return PAD_TOP + (1 - (v - min) / (max - min)) * innerH; }

    var parts = [];
    parts.push('<svg viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '" role="img" aria-label="' +
      escapeText(opt.label || "Two-series line chart") + '">');
    niceTicks(min, max, 4).forEach(function (tick) {
      var y = yAt(tick);
      parts.push('<line x1="' + PAD_LEFT + '" y1="' + y.toFixed(1) + '" x2="' + (WIDTH - PAD_RIGHT) +
        '" y2="' + y.toFixed(1) + '" stroke="#e6e2d8" stroke-width="1"/>');
      parts.push('<text x="' + (PAD_LEFT - 8) + '" y="' + (y + 4).toFixed(1) +
        '" text-anchor="end" font-size="11" fill="#3c5468">' + formatTick(tick) + '</text>');
    });
    [seriesA, seriesB].forEach(function (series) {
      var points = series.values.map(function (v, i) {
        return xAt(i).toFixed(1) + "," + yAt(v).toFixed(1);
      }).join(" ");
      parts.push('<polyline points="' + points + '" fill="none" stroke="' + series.color +
        '" stroke-width="2.5" stroke-linejoin="round"/>');
      series.values.forEach(function (v, i) {
        parts.push('<circle cx="' + xAt(i).toFixed(1) + '" cy="' + yAt(v).toFixed(1) +
          '" r="3" fill="' + series.color + '"><title>' + years[i] + ' ' + series.name + ': ' + v + '</title></circle>');
      });
    });
    years.forEach(function (year, i) {
      if (i % 2 === 0 || i === years.length - 1) {
        parts.push('<text x="' + xAt(i).toFixed(1) + '" y="' + (HEIGHT - 8) +
          '" text-anchor="middle" font-size="11" fill="#3c5468">' + year + '</text>');
      }
    });
    parts.push('</svg>');
    return parts.join("");
  }

  window.MeridianCharts = {
    lineChart: lineChart,
    barChart: barChart,
    dualLineChart: dualLineChart,
    shareBars: shareBars,
    escapeText: escapeText
  };
})();
