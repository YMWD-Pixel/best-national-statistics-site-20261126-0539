/* Meridian page views: one render function per section of the site.
   Every control on a page works: year-range buttons, chart-type toggles,
   tabs, sortable table headers and the regions filter all re-render the
   page from the same data, so what the visitor sees is always computed. */

(function () {
  "use strict";

  var DATA = MERIDIAN_DATA;
  var YEARS = MERIDIAN_YEARS;
  var Charts = MeridianCharts;
  var esc = Charts.escapeText;

  /* Control state, kept here so a re-render remembers the visitor's choices. */
  var state = {
    range: "all",          /* "all" = 2015–2024, "recent" = 2020–2024 */
    chartType: "line",     /* "line" or "bar" for the growth chart */
    economyTab: "growth",  /* "growth" | "sectors" | "finance" */
    statesSortKey: "population",
    statesSortDir: -1,     /* -1 = largest first */
    statesQuery: ""
  };

  function sliceSeries(series, range) {
    if (range === "recent") {
      return { years: YEARS.slice(5), values: series.values.slice(5) };
    }
    return { years: YEARS.slice(), values: series.values.slice() };
  }

  function rangeButtons() {
    return '<div class="controls" role="group" aria-label="Year range">' +
      '<span class="controls-label">Years:</span>' +
      '<button class="btn' + (state.range === "all" ? " active" : "") +
      '" data-action="range" data-value="all" aria-pressed="' + (state.range === "all") + '">2015–2024</button>' +
      '<button class="btn' + (state.range === "recent" ? " active" : "") +
      '" data-action="range" data-value="recent" aria-pressed="' + (state.range === "recent") + '">2020–2024</button>' +
      '</div>';
  }

  function chartTypeButtons() {
    return '<div class="controls" role="group" aria-label="Chart type">' +
      '<span class="controls-label">Chart:</span>' +
      '<button class="btn' + (state.chartType === "line" ? " active" : "") +
      '" data-action="chart-type" data-value="line" aria-pressed="' + (state.chartType === "line") + '">Line</button>' +
      '<button class="btn' + (state.chartType === "bar" ? " active" : "") +
      '" data-action="chart-type" data-value="bar" aria-pressed="' + (state.chartType === "bar") + '">Bars</button>' +
      '</div>';
  }

  function kpiCard(kpi) {
    return '<article class="card kpi">' +
      '<div class="kpi-label">' + esc(kpi.label) + '</div>' +
      '<div class="kpi-value">' + esc(kpi.value) + '</div>' +
      '<div class="kpi-change ' + kpi.tone + '">' + esc(kpi.change) + '</div>' +
      '<p>' + esc(kpi.note) + ' <span class="source-note">Source: ' + esc(kpi.source) + '.</span></p>' +
      '</article>';
  }

  function chartCard(title, sub, svg, source) {
    return '<section class="card"><h2>' + esc(title) + '</h2>' +
      '<p class="lede">' + esc(sub) + '</p>' +
      '<div class="chart-wrap">' + svg + '</div>' +
      '<p class="source-note">Source: ' + esc(source) + '.</p></section>';
  }

  function growthChartHtml() {
    var sliced = sliceSeries(DATA.series.gdpGrowth, state.range);
    var svg = state.chartType === "bar"
      ? Charts.barChart(sliced.years, sliced.values, { label: "Real GDP growth, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1] })
      : Charts.lineChart(sliced.years, sliced.values, { label: "Real GDP growth, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1] });
    return chartCard("Real GDP growth, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1],
      "Annual change in real gross domestic product. The 2020 dip is the pandemic recession; 2021 is the rebound.",
      svg, DATA.series.gdpGrowth.source);
  }

  /* ---------------- Overview ---------------- */

  function renderOverview() {
    var growth = sliceSeries(DATA.series.gdpGrowth, state.range);
    var pop = sliceSeries(DATA.series.population, state.range);
    var kpis = DATA.kpis.map(kpiCard).join("");
    var releases = DATA.releases.map(function (r) {
      return '<li><span class="release-date">' + esc(r.date) + '</span><br>' +
        '<strong>' + esc(r.title) + '</strong><p>' + esc(r.detail) + '</p></li>';
    }).join("");

    return '<div class="page-head">' +
      '<p class="eyebrow">United States · National statistics portal</p>' +
      '<h1>The country in numbers</h1>' +
      '<p>Population, economy, jobs, prices, trade and regions — the headline figures for the United States, ' +
      'each with its source and year, updated as the statistical agencies release them.</p></div>' +
      '<div class="callout"><p><strong>Start here:</strong> GDP grew 2.8% in real terms in 2024, unemployment averaged 4.0%, ' +
      'and consumer prices rose 2.9%. Use the sections above to explore each topic in depth.</p></div>' +
      '<div class="grid grid-kpis">' + kpis + '</div>' +
      '<div class="grid grid-two" style="margin-top:16px">' +
      '<section class="card"><h2>Real GDP growth</h2>' +
      rangeButtons() + chartTypeButtons() +
      '<div class="chart-wrap">' +
      (state.chartType === "bar"
        ? Charts.barChart(growth.years, growth.values, { label: "Real GDP growth" })
        : Charts.lineChart(growth.years, growth.values, { label: "Real GDP growth" })) +
      '</div><p class="source-note">Source: ' + esc(DATA.series.gdpGrowth.source) + '.</p></section>' +
      '<section class="card"><h2>Population</h2>' +
      '<p class="lede">Resident population, millions, ' + pop.years[0] + '–' + pop.years[pop.years.length - 1] + '.</p>' +
      '<div class="chart-wrap">' + Charts.barChart(pop.years, pop.values, { label: "Population" }) + '</div>' +
      '<p class="source-note">Source: ' + esc(DATA.series.population.source) + '. The 2024 jump reflects the Census Bureau’s revised estimates.</p></section>' +
      '</div>' +
      '<div class="grid grid-wide" style="margin-top:16px">' +
      '<section class="card"><h2>Latest releases</h2><ul class="release-list">' + releases + '</ul></section>' +
      '<section class="card"><h2>Explore by topic</h2><ul class="link-list">' +
      '<li><a href="#/economy">Economy</a><p>GDP, growth, sectors and public finance.</p></li>' +
      '<li><a href="#/population">Population</a><p>How many people, how old, and where they live.</p></li>' +
      '<li><a href="#/labour">Labour</a><p>Jobs, unemployment, pay and participation.</p></li>' +
      '<li><a href="#/prices">Prices</a><p>Inflation and what is driving it.</p></li>' +
      '<li><a href="#/trade">Trade</a><p>Exports, imports and trading partners.</p></li>' +
      '<li><a href="#/regions">Regions</a><p>The ten largest states, compared.</p></li>' +
      '</ul></section></div>';
  }

  /* ---------------- Economy ---------------- */

  function renderEconomy() {
    var tabs = '<div class="tabs" role="tablist">' +
      '<button role="tab" data-action="tab" data-value="growth" aria-selected="' + (state.economyTab === "growth") + '">Growth</button>' +
      '<button role="tab" data-action="tab" data-value="sectors" aria-selected="' + (state.economyTab === "sectors") + '">Sectors</button>' +
      '<button role="tab" data-action="tab" data-value="finance" aria-selected="' + (state.economyTab === "finance") + '">Public finance</button>' +
      '</div>';

    var body = "";
    if (state.economyTab === "growth") {
      body = '<div class="grid grid-two">' + growthChartHtml() +
        '<section class="card"><h2>GDP at a glance</h2>' +
        '<p class="lede">Gross domestic product, 2024.</p>' +
        '<div class="bar-row"><span class="bar-label">GDP</span><span class="bar-track"><span class="bar-fill" style="display:block;width:100%"></span></span><span class="bar-value">$29.72tn</span></div>' +
        '<div class="bar-row"><span class="bar-label">Per capita</span><span class="bar-track"><span class="bar-fill gold" style="display:block;width:62%"></span></span><span class="bar-value">$87,380</span></div>' +
        '<p>Real GDP grew 2.8% in 2024, after 2.9% in 2023. Growth was led by consumer spending and investment; ' +
        'government spending added to growth while net exports were a drag.</p>' +
        '<p class="source-note">Source: World Bank WDI and BEA, 2024.</p></section></div>';
    } else if (state.economyTab === "sectors") {
      body = '<div class="grid grid-two">' +
        '<section class="card"><h2>GDP by broad sector</h2>' +
        '<p class="lede">Share of gross value added, 2024.</p>' +
        Charts.shareBars(DATA.gdpBySector, "share", "name") +
        '<p class="source-note">Source: BEA, 2024. Shares sum to 100%.</p></section>' +
        '<section class="card"><h2>Jobs by sector</h2>' +
        '<p class="lede">Share of nonfarm payroll employment, 2024.</p>' +
        Charts.shareBars(DATA.jobsBySector, "share", "name") +
        '<p class="source-note">Source: BLS, 2024. “Other services &amp; industries” covers the remaining sectors.</p></section></div>';
    } else {
      var f = DATA.publicFinance;
      body = '<div class="grid grid-kpis">' +
        '<article class="card kpi"><div class="kpi-label">Federal debt</div><div class="kpi-value">$' + f.federalDebt + 'tn</div>' +
        '<div class="kpi-change flat">Gross federal debt</div><p>Source: ' + esc(f.debtSource) + '.</p></article>' +
        '<article class="card kpi"><div class="kpi-label">Federal deficit</div><div class="kpi-value">$' + f.deficit + 'tn</div>' +
        '<div class="kpi-change flat">Fiscal year 2024</div><p>Source: ' + esc(f.deficitSource) + '.</p></article>' +
        '<article class="card kpi"><div class="kpi-label">Debt per person</div><div class="kpi-value">$' + f.debtPerCapita.toLocaleString("en-US") + '</div>' +
        '<div class="kpi-change flat">Federal debt ÷ population</div><p>Source: ' + esc(f.debtPerCapitaSource) + '.</p></article></div>' +
        '<section class="card" style="margin-top:16px"><h2>What this means</h2>' +
        '<p>Federal debt stood at $36.2tn at the end of 2024 — about 122% of GDP. The fiscal-year 2024 deficit was $1.83tn, ' +
        'or about 6.2% of GDP, driven by higher interest costs and spending on Social Security and health programmes.</p>' +
        '<p class="source-note">Sources: U.S. Treasury, fiscal year 2024; BEA and World Bank, 2024.</p></section>';
    }

    return '<div class="page-head"><p class="eyebrow">Economy</p><h1>The economy</h1>' +
      '<p>How big the economy is, how fast it is growing, what it is made of, and what the government owes.</p></div>' +
      tabs + body;
  }

  /* ---------------- Population ---------------- */

  function renderPopulation() {
    var sliced = sliceSeries(DATA.series.population, state.range);
    var ageBars = Charts.shareBars(DATA.ageStructure, "share", "group");
    var topStates = DATA.states.slice(0, 5).map(function (s) {
      return '<li><strong>' + esc(s.name) + '</strong> — ' + s.population.toFixed(2) + 'm people, ' +
        (s.change >= 0 ? "+" : "") + s.change.toFixed(1) + '% on 2023</li>';
    }).join("");

    return '<div class="page-head"><p class="eyebrow">Population</p><h1>People</h1>' +
      '<p>340.1 million people lived in the United States in 2024. The population is ageing: 17.6% are 65 or older, ' +
      'and growth is fastest in the South and West.</p></div>' +
      '<div class="grid grid-two">' +
      chartCard("Population, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1],
        "Resident population in millions. Use the range buttons to zoom into recent years.",
        Charts.barChart(sliced.years, sliced.values, { label: "Population" }),
        DATA.series.population.source) +
      '<section class="card"><h2>Age structure, 2024</h2>' +
      '<p class="lede">Share of the population in each age group.</p>' + ageBars +
      '<p>The median age is 39.1 years. The 65-and-over group has grown from 13.1% in 2010 to 17.6% in 2024.</p>' +
      '<p class="source-note">Source: U.S. Census Bureau, 2024 estimates.</p></section></div>' +
      '<section class="card" style="margin-top:16px"><h2>Largest states</h2>' +
      '<p class="lede">Five largest states by population, 2024. Compare all ten on the <a href="#/regions">Regions</a> page.</p>' +
      '<ul class="link-list">' + topStates + '</ul>' +
      '<p class="source-note">Source: U.S. Census Bureau, July 1, 2024 estimates.</p></section>';
  }

  /* ---------------- Labour ---------------- */

  function renderLabour() {
    var sliced = sliceSeries(DATA.series.unemployment, state.range);
    var l = DATA.labour;
    return '<div class="page-head"><p class="eyebrow">Labour</p><h1>Jobs and pay</h1>' +
      '<p>Unemployment averaged 4.0% in 2024 — low by historical standards — with 62.5% of adults in the labour force.</p></div>' +
      '<div class="grid grid-two">' +
      chartCard("Unemployment rate, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1],
        "Annual average unemployment as a share of the civilian labour force. The 2020 spike is the pandemic.",
        Charts.lineChart(sliced.years, sliced.values, { label: "Unemployment rate" }),
        DATA.series.unemployment.source) +
      '<section class="card"><h2>Pay and living standards</h2>' +
      '<p class="lede">What workers earn and what households live on.</p>' +
      '<div class="bar-row"><span class="bar-label">Median weekly pay</span><span class="bar-track"><span class="bar-fill" style="display:block;width:82%"></span></span><span class="bar-value">$1,165</span></div>' +
      '<div class="bar-row"><span class="bar-label">Median household income</span><span class="bar-track"><span class="bar-fill gold" style="display:block;width:100%"></span></span><span class="bar-value">$80,610</span></div>' +
      '<p>Median usual weekly earnings for full-time workers were $' + l.medianWeeklyEarnings.toLocaleString("en-US") +
      ' in 2024 (' + esc(l.earningsSource) + '). Median household income was $' + l.medianHouseholdIncome.toLocaleString("en-US") +
      ' in 2023 (' + esc(l.incomeSource) + '), and ' + l.povertyRate + '% of people lived below the poverty line (' + esc(l.povertySource) + ').</p>' +
      '<p class="source-note">Sources: BLS, 2024; Census Bureau, 2023.</p></section></div>' +
      '<section class="card" style="margin-top:16px"><h2>Labour force participation</h2>' +
      '<p>' + l.participation + '% of the civilian noninstitutional population aged 16 and over was in the labour force in 2024 ' +
      '(' + esc(l.participationSource) + '). Participation has recovered most of its pandemic fall but remains below the 2000 peak of 67.3%.</p>' +
      '<p class="source-note">Source: ' + esc(l.participationSource) + '.</p></section>';
  }

  /* ---------------- Prices ---------------- */

  function renderPrices() {
    var sliced = sliceSeries(DATA.series.inflation, state.range);
    var cats = DATA.cpiCategories.map(function (c) {
      var width = Math.round((Math.abs(c.change) / 6) * 100);
      var fill = c.change < 0 ? "#b3402e" : "#0e7c7b";
      return '<div class="bar-row"><span class="bar-label">' + esc(c.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + Math.max(4, width) + '%;background:' + fill + '"></span></span>' +
        '<span class="bar-value">' + (c.change >= 0 ? "+" : "") + c.change.toFixed(1) + '%</span></div>';
    }).join("");
    return '<div class="page-head"><p class="eyebrow">Prices</p><h1>Inflation</h1>' +
      '<p>Consumer prices rose 2.9% in 2024 — down from 8.0% in 2022, but still above the Federal Reserve’s 2% target. ' +
      'Shelter costs are now the main driver.</p></div>' +
      '<div class="grid grid-two">' +
      chartCard("Consumer price inflation, " + sliced.years[0] + "–" + sliced.years[sliced.years.length - 1],
        "CPI, all items, annual average change. The 2021–22 surge was the fastest in four decades.",
        Charts.barChart(sliced.years, sliced.values, { label: "Consumer price inflation", color: "#c98a1b" }),
        DATA.series.inflation.source) +
      '<section class="card"><h2>What rose most in 2024</h2>' +
      '<p class="lede">Annual average change by category, 2024.</p>' + cats +
      '<p>Shelter — rents and owners’ equivalent rent — rose 5.0% and accounts for about a third of the CPI basket. ' +
      'Energy prices fell 0.9% as petrol prices eased.</p>' +
      '<p class="source-note">Source: U.S. Bureau of Labor Statistics, 2024.</p></section></div>';
  }

  /* ---------------- Trade ---------------- */

  function renderTrade() {
    var slicedExports = sliceSeries(DATA.series.exports, state.range);
    var slicedImports = sliceSeries(DATA.series.imports, state.range);
    var dual = Charts.dualLineChart(slicedExports.years,
      { name: "Exports", values: slicedExports.values, color: "#0e7c7b" },
      { name: "Imports", values: slicedImports.values, color: "#c98a1b" },
      { label: "Exports and imports of goods and services" });
    var partners = DATA.tradePartners.slice().sort(function (a, b) { return b.total - a.total; }).map(function (p) {
      return '<tr><td>' + esc(p.name) + '</td><td class="num">$' + p.exports.toFixed(1) + 'bn</td>' +
        '<td class="num">$' + p.imports.toFixed(1) + 'bn</td><td class="num">$' + p.total.toFixed(1) + 'bn</td></tr>';
    }).join("");
    return '<div class="page-head"><p class="eyebrow">Trade</p><h1>Trade with the world</h1>' +
      '<p>The United States exported $3.19tn of goods and services in 2024 and imported $4.11tn — a deficit of $918bn. ' +
      'Mexico, Canada and China are its three largest goods-trading partners.</p></div>' +
      '<div class="grid grid-two">' +
      chartCard("Exports and imports, " + slicedExports.years[0] + "–" + slicedExports.years[slicedExports.years.length - 1],
        "Goods and services, $ trillion. Teal is exports; gold is imports.",
        dual, "U.S. Bureau of Economic Analysis, 2024") +
      '<section class="card"><h2>The 2024 deficit</h2>' +
      '<p class="lede">Goods and services balance, 2024.</p>' +
      '<div class="bar-row"><span class="bar-label">Exports</span><span class="bar-track"><span class="bar-fill" style="display:block;width:78%"></span></span><span class="bar-value">$3.19tn</span></div>' +
      '<div class="bar-row"><span class="bar-label">Imports</span><span class="bar-track"><span class="bar-fill gold" style="display:block;width:100%"></span></span><span class="bar-value">$4.11tn</span></div>' +
      '<p>The goods deficit was $1.21tn, partly offset by a $295bn surplus in services — finance, travel, intellectual property and business services.</p>' +
      '<p class="source-note">Source: U.S. Bureau of Economic Analysis, 2024.</p></section></div>' +
      '<section class="card" style="margin-top:16px"><h2>Largest goods-trading partners, 2024</h2>' +
      '<div class="table-scroll"><table class="data-table"><thead><tr>' +
      '<th>Partner</th><th>U.S. exports</th><th>U.S. imports</th><th>Two-way trade</th></tr></thead>' +
      '<tbody>' + partners + '</tbody></table></div>' +
      '<p class="source-note">Source: U.S. Census Bureau, goods trade, 2024. Figures in $ billion.</p></section>';
  }

  /* ---------------- Regions ---------------- */

  function statesTableHtml() {
    var query = state.statesQuery.trim().toLowerCase();
    var rows = DATA.states.filter(function (s) {
      return !query || s.name.toLowerCase().indexOf(query) !== -1;
    });
    rows.sort(function (a, b) {
      var key = state.statesSortKey;
      var diff = (key === "name") ? a.name.localeCompare(b.name) : (a[key] - b[key]);
      return diff * state.statesSortDir;
    });
    function sortButton(label, key) {
      var arrow = state.statesSortKey === key ? (state.statesSortDir === 1 ? " ▲" : " ▼") : "";
      return '<button data-action="sort" data-value="' + key + '">' + label + arrow + '</button>';
    }
    var body = rows.map(function (s) {
      return '<tr><td>' + esc(s.name) + '</td><td class="num">' + s.population.toFixed(2) + 'm</td>' +
        '<td class="num">' + (s.change >= 0 ? "+" : "") + s.change.toFixed(1) + '%</td>' +
        '<td class="num">' + s.density + ' /km²</td></tr>';
    }).join("");
    if (!rows.length) {
      body = '<tr><td colspan="4">No state matches “' + esc(state.statesQuery) + '”. Clear the filter to see all ten states.</td></tr>';
    }
    return '<div class="controls"><label class="controls-label" for="state-filter">Filter states:</label>' +
      '<input id="state-filter" type="search" placeholder="Type a state name…" value="' + esc(state.statesQuery) + '" ' +
      'style="padding:7px 10px;border:1px solid var(--line);border-radius:6px;font-size:14px;width:220px"></div>' +
      '<div class="table-scroll"><table class="data-table"><thead><tr>' +
      '<th>' + sortButton("State", "name") + '</th>' +
      '<th>' + sortButton("Population", "population") + '</th>' +
      '<th>' + sortButton("Change on 2023", "change") + '</th>' +
      '<th>' + sortButton("Density", "density") + '</th></tr></thead>' +
      '<tbody>' + body + '</tbody></table></div>' +
      '<p class="source-note">Source: U.S. Census Bureau, July 1, 2024 estimates. Density is people per square kilometre of land area. ' +
      'Click a column heading to sort; type in the filter to narrow the list.</p>';
  }

  function renderRegions() {
    var top = DATA.states.slice(0, 5);
    var max = top[0].population;
    var bars = top.map(function (s) {
      var pct = Math.round((s.population / max) * 100);
      return '<div class="bar-row"><span class="bar-label">' + esc(s.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" style="display:block;width:' + pct + '%"></span></span>' +
        '<span class="bar-value">' + s.population.toFixed(1) + 'm</span></div>';
    }).join("");
    return '<div class="page-head"><p class="eyebrow">Regions</p><h1>States compared</h1>' +
      '<p>California is the largest state with 39.43 million people; Texas and Florida are growing fastest. ' +
      'Sort the table or filter it to find a state.</p></div>' +
      '<div class="grid grid-two">' +
      '<section class="card"><h2>Five largest states</h2><p class="lede">Population, millions, 2024.</p>' + bars +
      '<p class="source-note">Source: U.S. Census Bureau, 2024.</p></section>' +
      '<section class="card"><h2>Where growth is</h2>' +
      '<p>Texas added about 490,000 people in the year to July 2024 and Florida about 370,000 — the two largest gains in the country. ' +
      'New York was the only large state to lose population over the year. The South now holds 39% of the national population, ' +
      'the West 24%, the Midwest 20% and the Northeast 17%.</p>' +
      '<p class="source-note">Source: U.S. Census Bureau, 2024 estimates.</p></section></div>' +
      '<section class="card" style="margin-top:16px"><h2>All ten largest states</h2>' + statesTableHtml() + '</section>';
  }

  /* ---------------- Sources ---------------- */

  function renderSources() {
    return '<div class="page-head"><p class="eyebrow">Sources &amp; methods</p><h1>Where the numbers come from</h1>' +
      '<p>Every figure on this site names its source and year where it appears. This page lists the sources, ' +
      'how the figures are defined, and how to get the data.</p></div>' +
      '<section class="card"><h2>Sources</h2><ul class="link-list">' +
      '<li><strong>World Bank, World Development Indicators</strong> — population, GDP and GDP per capita, 2024.</li>' +
      '<li><strong>U.S. Bureau of Economic Analysis (BEA)</strong> — real GDP growth, exports and imports, sector shares, 2024.</li>' +
      '<li><strong>U.S. Bureau of Labor Statistics (BLS)</strong> — unemployment, CPI inflation, earnings and participation, 2024.</li>' +
      '<li><strong>U.S. Census Bureau</strong> — state populations, household income and poverty, trade by partner, 2023–2024.</li>' +
      '<li><strong>National Center for Health Statistics (NCHS)</strong> — life expectancy, 2023.</li>' +
      '<li><strong>U.S. Department of the Treasury</strong> — federal debt and deficit, fiscal year 2024.</li>' +
      '</ul></section>' +
      '<section class="card" style="margin-top:16px"><h2>Methods and notes</h2>' +
      '<ul class="link-list">' +
      '<li><strong>Rounding.</strong> Figures are rounded for display (population to 0.1m, money to two decimals). Underlying values are as published.</li>' +
      '<li><strong>Real GDP growth</strong> is the annual change in GDP measured in chained 2017 dollars, as published by the BEA.</li>' +
      '<li><strong>Unemployment</strong> is the annual average of the monthly rate for the civilian labour force, BLS.</li>' +
      '<li><strong>CPI inflation</strong> is the annual average change in the Consumer Price Index for All Urban Consumers, BLS.</li>' +
      '<li><strong>State populations</strong> are the Census Bureau’s Vintage 2024 estimates for July 1, 2024.</li>' +
      '<li><strong>Trade</strong> figures are goods and services on a balance-of-payments basis (BEA); partner figures are goods only (Census).</li>' +
      '</ul></section>' +
      '<section class="card" style="margin-top:16px"><h2>Get the data</h2>' +
      '<p>Every series behind the charts is in one file: <a href="data.csv" download>data.csv</a> — annual series 2015–2024, ' +
      'state populations, CPI categories and trading partners, with sources. The file ships with the site and needs no network.</p>' +
      '<p class="source-note">Meridian is an independent statistics portal and is not affiliated with any of the agencies above.</p></section>';
  }

  /* ---------------- Search ---------------- */

  var SEARCH_INDEX = [
    { title: "Population — 340.1m (2024)", route: "#/population", text: "population people residents census growth states" },
    { title: "GDP — $29.72tn (2024)", route: "#/economy", text: "gdp economy growth output" },
    { title: "GDP per capita — $87,380 (2024)", route: "#/economy", text: "gdp per capita income" },
    { title: "Unemployment — 4.0% (2024)", route: "#/labour", text: "unemployment jobs labour labor employment" },
    { title: "Consumer inflation — 2.9% (2024)", route: "#/prices", text: "inflation cpi prices cost living shelter" },
    { title: "Life expectancy — 78.4 years (2023)", route: "#/population", text: "life expectancy health age mortality" },
    { title: "Exports — $3.19tn (2024)", route: "#/trade", text: "exports trade partners mexico canada china" },
    { title: "Imports — $4.11tn (2024)", route: "#/trade", text: "imports trade deficit partners" },
    { title: "Federal debt — $36.2tn (2024)", route: "#/economy", text: "debt deficit federal treasury government" },
    { title: "Median household income — $80,610 (2023)", route: "#/labour", text: "income household earnings pay wages poverty" },
    { title: "Labour force participation — 62.5% (2024)", route: "#/labour", text: "participation labour labor workforce" },
    { title: "Largest states — California, Texas, Florida", route: "#/regions", text: "states regions california texas florida density" }
  ];

  function renderSearch(query) {
    var q = query.trim().toLowerCase();
    var hits = SEARCH_INDEX.filter(function (item) {
      return item.title.toLowerCase().indexOf(q) !== -1 || item.text.indexOf(q) !== -1;
    });
    var list = hits.map(function (item) {
      return '<li><a href="' + item.route + '">' + esc(item.title) + '</a></li>';
    }).join("");
    return '<div class="page-head"><p class="eyebrow">Search</p><h1>Results for “' + esc(query) + '”</h1>' +
      '<p>' + hits.length + ' indicator' + (hits.length === 1 ? "" : "s") + ' found. Select one to open its section.</p></div>' +
      '<section class="card search-results">' +
      (hits.length ? '<ul class="link-list">' + list + '</ul>'
        : '<p>No indicator matches that search. Try “inflation”, “jobs”, “trade” or “population”.</p>') +
      '</section>';
  }

  var RENDERERS = {
    overview: renderOverview,
    economy: renderEconomy,
    population: renderPopulation,
    labour: renderLabour,
    prices: renderPrices,
    trade: renderTrade,
    regions: renderRegions,
    sources: renderSources
  };

  window.MeridianViews = {
    render: function (route, searchQuery) {
      if (searchQuery) return renderSearch(searchQuery);
      var fn = RENDERERS[route] || renderOverview;
      return fn();
    },
    state: state,
    searchIndex: SEARCH_INDEX
  };
})();
