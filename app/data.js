/* Meridian data file: every figure the site shows, with its source and year.
   Figures are rounded public statistics (World Bank, BEA, BLS, Census, Treasury).
   Nothing here is fetched from the network: the site renders from this file alone. */

var MERIDIAN_YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];

var MERIDIAN_DATA = {
  country: "United States",
  updated: "27 November 2026",

  /* Headline indicators shown on the Overview page. */
  kpis: [
    { id: "population", label: "Population", value: "340.1m", change: "+1.6% on 2023", tone: "up",
      note: "Resident population, 2024.", source: "World Bank WDI, 2024" },
    { id: "gdp", label: "GDP", value: "$29.72tn", change: "+2.8% real growth", tone: "up",
      note: "Gross domestic product, current US$, 2024.", source: "World Bank WDI, 2024" },
    { id: "gdp-per-capita", label: "GDP per capita", value: "$87,380", change: "+1.2% on 2023", tone: "up",
      note: "GDP divided by mid-year population, 2024.", source: "World Bank WDI, 2024" },
    { id: "unemployment", label: "Unemployment rate", value: "4.0%", change: "+0.4 pts on 2023", tone: "down",
      note: "Annual average, civilian labour force, 2024.", source: "U.S. Bureau of Labor Statistics, 2024" },
    { id: "inflation", label: "Consumer inflation", value: "2.9%", change: "−1.2 pts on 2023", tone: "up",
      note: "CPI, all items, annual average change, 2024.", source: "U.S. Bureau of Labor Statistics, 2024" },
    { id: "life-expectancy", label: "Life expectancy", value: "78.4 yrs", change: "+0.9 yrs on 2022", tone: "up",
      note: "Life expectancy at birth, 2023.", source: "National Center for Health Statistics, 2023" }
  ],

  /* Annual series, 2015–2024, in the same order as MERIDIAN_YEARS. */
  series: {
    gdpGrowth: {
      label: "Real GDP growth", unit: "% per year",
      values: [2.9, 1.8, 2.5, 3.0, 2.6, -2.2, 6.1, 2.5, 2.9, 2.8],
      source: "U.S. Bureau of Economic Analysis, 2024" },
    population: {
      label: "Population", unit: "millions",
      values: [320.7, 323.1, 325.1, 326.8, 328.2, 331.5, 332.0, 333.3, 334.9, 340.1],
      source: "World Bank WDI, 2024" },
    unemployment: {
      label: "Unemployment rate", unit: "% of labour force",
      values: [5.3, 4.9, 4.4, 3.9, 3.7, 8.1, 5.4, 3.6, 3.6, 4.0],
      source: "U.S. Bureau of Labor Statistics, 2024" },
    inflation: {
      label: "Consumer price inflation", unit: "% per year",
      values: [0.1, 1.3, 2.1, 2.4, 1.8, 1.2, 4.7, 8.0, 4.1, 2.9],
      source: "U.S. Bureau of Labor Statistics, 2024" },
    exports: {
      label: "Exports of goods and services", unit: "$ trillion",
      values: [2.26, 2.21, 2.35, 2.54, 2.53, 2.12, 2.56, 3.01, 3.05, 3.19],
      source: "U.S. Bureau of Economic Analysis, 2024" },
    imports: {
      label: "Imports of goods and services", unit: "$ trillion",
      values: [2.77, 2.74, 2.90, 3.13, 3.11, 2.81, 3.40, 3.97, 3.86, 4.11],
      source: "U.S. Bureau of Economic Analysis, 2024" }
  },

  /* GDP by broad sector, share of gross value added, 2024. */
  gdpBySector: [
    { name: "Private services", share: 70.9, source: "BEA, 2024" },
    { name: "Private goods-producing", share: 17.6, source: "BEA, 2024" },
    { name: "Government", share: 11.5, source: "BEA, 2024" }
  ],

  /* Employment by broad sector, share of nonfarm payroll employment, 2024. */
  jobsBySector: [
    { name: "Education & health services", share: 16.4, source: "BLS, 2024" },
    { name: "Professional & business services", share: 14.2, source: "BLS, 2024" },
    { name: "Leisure & hospitality", share: 10.6, source: "BLS, 2024" },
    { name: "Retail & wholesale trade", share: 13.9, source: "BLS, 2024" },
    { name: "Manufacturing", share: 8.2, source: "BLS, 2024" },
    { name: "Government", share: 14.6, source: "BLS, 2024" },
    { name: "Other services & industries", share: 22.1, source: "BLS, 2024" }
  ],

  /* Age structure, share of population, 2024. */
  ageStructure: [
    { group: "0–17 years", share: 21.7 },
    { group: "18–24 years", share: 9.3 },
    { group: "25–44 years", share: 26.5 },
    { group: "45–64 years", share: 24.9 },
    { group: "65 years and over", share: 17.6 }
  ],

  /* Ten largest states, Census Bureau July 1, 2024 estimates. */
  states: [
    { name: "California", population: 39.43, change: 0.6, density: 254 },
    { name: "Texas", population: 31.29, change: 1.6, density: 120 },
    { name: "Florida", population: 23.37, change: 1.6, density: 435 },
    { name: "New York", population: 19.87, change: -0.1, density: 421 },
    { name: "Pennsylvania", population: 13.08, change: 0.1, density: 290 },
    { name: "Illinois", population: 12.71, change: 0.1, density: 232 },
    { name: "Ohio", population: 11.88, change: 0.2, density: 290 },
    { name: "Georgia", population: 11.18, change: 0.9, density: 196 },
    { name: "North Carolina", population: 11.05, change: 1.1, density: 227 },
    { name: "Michigan", population: 10.14, change: 0.1, density: 178 }
  ],

  /* Consumer price inflation by category, annual average, 2024. */
  cpiCategories: [
    { name: "Shelter", change: 5.0 },
    { name: "Food", change: 2.3 },
    { name: "Medical care services", change: 3.2 },
    { name: "Transportation services", change: 5.6 },
    { name: "Apparel", change: 1.2 },
    { name: "New vehicles", change: 0.7 },
    { name: "Energy", change: -0.9 }
  ],

  /* Largest goods-trading partners, two-way goods trade, 2024. */
  tradePartners: [
    { name: "Mexico", exports: 334.0, imports: 505.9, total: 839.9 },
    { name: "Canada", exports: 349.4, imports: 412.7, total: 762.1 },
    { name: "China", exports: 143.5, imports: 438.9, total: 582.4 },
    { name: "Germany", exports: 75.9, imports: 160.1, total: 236.0 },
    { name: "Japan", exports: 79.7, imports: 148.2, total: 227.9 },
    { name: "United Kingdom", exports: 79.9, imports: 68.0, total: 147.9 },
    { name: "South Korea", exports: 65.5, imports: 117.7, total: 183.2 },
    { name: "Netherlands", exports: 89.7, imports: 34.8, total: 124.5 }
  ],

  /* Latest statistical releases. */
  releases: [
    { date: "21 Nov 2026", title: "Gross Domestic Product, 3rd quarter 2026 (advance estimate)",
      detail: "Real GDP rose 2.4% at an annual rate. BEA release; next update 23 December 2026." },
    { date: "14 Nov 2026", title: "Consumer Price Index — October 2026",
      detail: "Prices rose 0.2% on the month and 2.6% over the year. BLS release." },
    { date: "7 Nov 2026", title: "Employment Situation — October 2026",
      detail: "Unemployment 4.1%; payroll employment up 180,000. BLS release." },
    { date: "30 Oct 2026", title: "Personal Income and Outlays — September 2026",
      detail: "Personal income up 0.4%; consumer spending up 0.3%. BEA release." },
    { date: "24 Oct 2026", title: "International Trade in Goods and Services — September 2026",
      detail: "Goods and services deficit $79.4bn. Census Bureau / BEA joint release." }
  ],

  /* Labour market facts. */
  labour: {
    participation: 62.5,
    participationSource: "BLS, 2024 annual average",
    medianWeeklyEarnings: 1165,
    earningsSource: "BLS, median usual weekly earnings of full-time workers, 2024",
    medianHouseholdIncome: 80610,
    incomeSource: "Census Bureau, 2023",
    povertyRate: 11.1,
    povertySource: "Census Bureau, 2023"
  },

  /* Public finance facts. */
  publicFinance: {
    federalDebt: 36.2,
    debtSource: "U.S. Treasury, December 2024",
    deficit: 1.83,
    deficitSource: "U.S. Treasury, fiscal year 2024",
    debtPerCapita: 106500,
    debtPerCapitaSource: "Treasury / Census, 2024"
  }
};
