/**
 * Complete Section-6 compliant MWE registry for all 97 public runtime symbols
 * of `faststats` (faststats-ver-2).
 */
export const FASTSTATS_ALL_MWES = {
  // =========================================================================
  // Root subpath: 'faststats' (64 runtime symbols not duplicated elsewhere)
  // =========================================================================
  DEFAULT_META: {
    symbol: 'DEFAULT_META',
    subpath: '.',
    kind: 'const',
    code: `import { DEFAULT_META, createRaw } from 'faststats';
const temps = createRaw('ambient_temps', [21.4, 22.1, 20.8, 23.0], {
  meta: { ...DEFAULT_META, title: 'Lab Temperatures', unit: 'C' },
});
return { precision: DEFAULT_META.precision, title: temps.meta.title };`,
  },

  EPSILON: {
    symbol: 'EPSILON',
    subpath: '.',
    kind: 'const',
    code: `import { EPSILON, createRaw, statMean } from 'faststats';
const readings = createRaw('scale_zero', [0.0000000000001, -0.0000000000001, 0]);
const mean = statMean(readings);
return { isZeroWithinEps: Math.abs(mean) < EPSILON, epsilon: EPSILON };`,
  },

  FastStatsContext: {
    symbol: 'FastStatsContext',
    subpath: '.',
    kind: 'class',
    code: `import { FastStatsContext, createRaw } from 'faststats';
const ctx = new FastStatsContext({ locale: 'en', theme: 'nordic-textbook' });
const ds = createRaw('soil_ph', [6.4, 6.8, 6.5, 7.1]);
ctx.register(ds);
return { hasDs: ctx.has('soil_ph'), ids: ctx.list() };`,
  },

  VERSION: {
    symbol: 'VERSION',
    subpath: '.',
    kind: 'const',
    code: `import { VERSION, requireVersion } from 'faststats';
const major = Number(VERSION.split('.')[0]);
requireVersion(VERSION);
return { version: VERSION, major };`,
  },

  VERSION_DATE: {
    symbol: 'VERSION_DATE',
    subpath: '.',
    kind: 'const',
    code: `import { VERSION_DATE } from 'faststats';
const [year, month, day] = VERSION_DATE.split('-').map(Number);
return { versionDate: VERSION_DATE, year, month, day };`,
  },

  configureGlobal: {
    symbol: 'configureGlobal',
    subpath: '.',
    kind: 'function',
    code: `import { configureGlobal, getGlobalSetup } from 'faststats';
const updated = configureGlobal({ locale: 'en', tolerance: 1e-9 });
const current = getGlobalSetup();
return { locale: updated.locale, tolerance: current.tolerance };`,
  },

  convolveRV: {
    symbol: 'convolveRV',
    subpath: '.',
    kind: 'function',
    code: `import { convolveRV, createRV, statExpected } from 'faststats';
const dieA = createRV('die_a', [
  { x: 1, p: 1 / 6 }, { x: 2, p: 1 / 6 }, { x: 3, p: 1 / 6 },
  { x: 4, p: 1 / 6 }, { x: 5, p: 1 / 6 }, { x: 6, p: 1 / 6 },
]);
const dieB = createRV('die_b', [
  { x: 1, p: 1 / 6 }, { x: 2, p: 1 / 6 }, { x: 3, p: 1 / 6 },
  { x: 4, p: 1 / 6 }, { x: 5, p: 1 / 6 }, { x: 6, p: 1 / 6 },
]);
const sumDice = convolveRV('two_dice_sum', dieA, dieB);
return { outcomes: sumDice.outcomes.length, expectedSum: statExpected(sumDice) };`,
  },

  createBivariate: {
    symbol: 'createBivariate',
    subpath: '.',
    kind: 'function',
    code: `import { createBivariate, statCorrelation } from 'faststats';
const studyHoursVsScore = createBivariate('study_scores', [
  { x: 2, y: 58 }, { x: 4, y: 69 }, { x: 6, y: 78 }, { x: 8, y: 91 },
]);
return { count: studyHoursVsScore.points.length, r: statCorrelation(studyHoursVsScore) };`,
  },

  createCategorical: {
    symbol: 'createCategorical',
    subpath: '.',
    kind: 'function',
    code: `import { createCategorical, statN } from 'faststats';
const transportMode = createCategorical('commute_modes', [
  { label: 'Bus', count: 42 },
  { label: 'Train', count: 65 },
  { label: 'Bike', count: 23 },
]);
return { total: statN(transportMode), categories: transportMode.categories.length };`,
  },

  createContext: {
    symbol: 'createContext',
    subpath: '.',
    kind: 'function',
    code: `import { createContext, createFreq } from 'faststats';
const labCtx = createContext({ theme: 'swiss-editorial', locale: 'en' });
const defects = createFreq('pcb_defects', [{ value: 0, freq: 85 }, { value: 1, freq: 12 }, { value: 2, freq: 3 }]);
labCtx.register(defects);
return { stored: labCtx.get('pcb_defects')?.id, theme: labCtx.getSettings().theme };`,
  },

  createContingency: {
    symbol: 'createContingency',
    subpath: '.',
    kind: 'function',
    code: `import { createContingency, statChiSquare } from 'faststats';
const survey = createContingency(
  'shift_quality',
  ['Day', 'Night'],
  ['Pass', 'Rework'],
  [[110, 10], [88, 22]],
);
const res = statChiSquare(survey);
return { n: res.n, chiSquare: res.chiSquare };`,
  },

  createDataset: {
    symbol: 'createDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createDataset, statMean } from 'faststats';
const latency = createDataset('raw', 'api_latency_ms', [18, 24, 19, 31, 22]);
return { kind: latency.kind, meanMs: statMean(latency) };`,
  },

  createDistribution: {
    symbol: 'createDistribution',
    subpath: '.',
    kind: 'function',
    code: `import { createDistribution, statExpected, statProb } from 'faststats';
const clicks = createDistribution('ad_clicks', 'binomial', { n: 8, p: 0.25 });
return { expected: statExpected(clicks), pAtLeast2: statProb(clicks, { gte: 2 }) };`,
  },

  createEmptyDataset: {
    symbol: 'createEmptyDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createEmptyDataset, isValidDataset } from 'faststats';
const emptySeries = createEmptyDataset('sensor_buffer', 'series');
return { kind: emptySeries.kind, valid: isValidDataset(emptySeries) };`,
  },

  createFreq: {
    symbol: 'createFreq',
    subpath: '.',
    kind: 'function',
    code: `import { createFreq, statMean, statN } from 'faststats';
const householdSize = createFreq('household_size', [
  { value: 1, freq: 18 },
  { value: 2, freq: 34 },
  { value: 3, freq: 27 },
  { value: 4, freq: 15 },
]);
return { n: statN(householdSize), mean: statMean(householdSize) };`,
  },

  createGrouped: {
    symbol: 'createGrouped',
    subpath: '.',
    kind: 'function',
    code: `import { createGrouped, statMean, statN } from 'faststats';
const commuteMins = createGrouped('commute_bins', [
  { min: 0, max: 15, freq: 14 },
  { min: 15, max: 30, freq: 38 },
  { min: 30, max: 45, freq: 22 },
  { min: 45, max: 60, freq: 6 },
]);
return { n: statN(commuteMins), approxMean: statMean(commuteMins) };`,
  },

  createMultiSeries: {
    symbol: 'createMultiSeries',
    subpath: '.',
    kind: 'function',
    code: `import { createMultiSeries, extractSlice, statMean } from 'faststats';
const temps = createMultiSeries('city_temps', [
  { name: 'Hanoi', points: [{ t: 1, y: 19 }, { t: 2, y: 21 }, { t: 3, y: 24 }] },
  { name: 'Saigon', points: [{ t: 1, y: 27 }, { t: 2, y: 28 }, { t: 3, y: 30 }] },
]);
const hanoi = extractSlice(temps, 'Hanoi');
return { seriesCount: temps.series.length, hanoiMean: statMean(hanoi) };`,
  },

  createRV: {
    symbol: 'createRV',
    subpath: '.',
    kind: 'function',
    code: `import { createRV, statExpected, statVariance } from 'faststats';
const payout = createRV('game_payout', [
  { x: 0, p: 0.5 },
  { x: 10, p: 0.35 },
  { x: 50, p: 0.15 },
]);
return { expected: statExpected(payout), variance: statVariance(payout) };`,
  },

  createRaw: {
    symbol: 'createRaw',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statSummary } from 'faststats';
const batteryHours = createRaw('battery_life', [11.2, 12.5, 10.8, 13.1, 11.9, 12.2]);
const summary = statSummary(batteryHours);
return { n: summary.n, mean: summary.mean, median: summary.median };`,
  },

  createSeries: {
    symbol: 'createSeries',
    subpath: '.',
    kind: 'function',
    code: `import { createSeries, statGrowth } from 'faststats';
const activeUsers = createSeries('dau_q1', [
  { t: 1, y: 1200 },
  { t: 2, y: 1380 },
  { t: 3, y: 1587 },
  { t: 4, y: 1825 },
]);
const growth = statGrowth(activeUsers);
return { points: activeUsers.points.length, cagr: growth.cagr };`,
  },

  defaultContext: {
    symbol: 'defaultContext',
    subpath: '.',
    kind: 'const',
    code: `import { defaultContext, createRaw } from 'faststats';
const weights = createRaw('package_weights_g', [498, 502, 500, 499, 501]);
defaultContext.set('package_weights_g', weights);
const exists = defaultContext.has('package_weights_g');
defaultContext.delete('package_weights_g');
return { registeredAndCleaned: exists && !defaultContext.has('package_weights_g') };`,
  },

  evalMathExpr: {
    symbol: 'evalMathExpr',
    subpath: '.',
    kind: 'function',
    code: `import { evalMathExpr } from 'faststats';
const zScore = evalMathExpr('(x - mu) / sigma', { x: 84, mu: 72, sigma: 6 });
return { zScore };`,
  },

  expandToRaw: {
    symbol: 'expandToRaw',
    subpath: '.',
    kind: 'function',
    code: `import { createFreq, expandToRaw, statMedian } from 'faststats';
const ratings = createFreq('app_stars', [
  { value: 3, freq: 2 },
  { value: 4, freq: 5 },
  { value: 5, freq: 8 },
]);
const expanded = expandToRaw(ratings);
return { rawLength: expanded.values.length, median: statMedian(expanded) };`,
  },

  extractSlice: {
    symbol: 'extractSlice',
    subpath: '.',
    kind: 'function',
    code: `import { createBivariate, extractSlice, statMean } from 'faststats';
const heightsWeights = createBivariate('athlete_hw', [
  { x: 170, y: 65 },
  { x: 176, y: 72 },
  { x: 182, y: 79 },
]);
const weightsOnly = extractSlice(heightsWeights, 'y');
return { count: weightsOnly.values.length, meanWeight: statMean(weightsOnly) };`,
  },

  filterDataset: {
    symbol: 'filterDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, filterDataset, statMean } from 'faststats';
const voltages = createRaw('sensor_mv', [3290, 3310, 120, 3305, 3295]);
const valid = filterDataset(voltages, (v) => v > 1000);
return { kept: valid.values.length, cleanMean: statMean(valid) };`,
  },

  formatNumber: {
    symbol: 'formatNumber',
    subpath: '.',
    kind: 'function',
    code: `import { formatNumber } from 'faststats';
const formatted = formatNumber(3.1415926, { precision: 3, locale: 'en', trimTrailingZeros: true });
return { formatted };`,
  },

  formatSymbolicSteps: {
    symbol: 'formatSymbolicSteps',
    subpath: '.',
    kind: 'function',
    code: `import { formatSymbolicSteps } from 'faststats';
const steps = formatSymbolicSteps('sample_mean', { sum: 245, n: 5 }, 49);
return { kind: steps.kind, stepCount: steps.steps.length, result: steps.result };`,
  },

  getGlobalSetup: {
    symbol: 'getGlobalSetup',
    subpath: '.',
    kind: 'function',
    code: `import { getGlobalSetup } from 'faststats';
const setup = getGlobalSetup();
return { locale: setup.locale, theme: setup.theme, tolerance: setup.tolerance };`,
  },

  getMeta: {
    symbol: 'getMeta',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, getMeta } from 'faststats';
const rainfall = createRaw('monsoon_mm', [12.4, 45.2, 31.0], {
  meta: { title: 'Monsoon Rainfall', unit: 'mm', source: 'Station A' },
});
return { title: getMeta(rainfall, 'title'), unit: getMeta(rainfall, 'unit') };`,
  },

  isCompatible: {
    symbol: 'isCompatible',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, createSeries, isCompatible } from 'faststats';
const batchA = createRaw('batch_a', [10.1, 10.3, 9.9]);
const batchB = createRaw('batch_b', [10.0, 10.2, 10.4]);
const trend = createSeries('batch_trend', [{ t: 1, y: 10.1 }, { t: 2, y: 10.3 }]);
return { sameKind: isCompatible(batchA, batchB), diffKind: isCompatible(batchA, trend) };`,
  },

  isDatasetType: {
    symbol: 'isDatasetType',
    subpath: '.',
    kind: 'function',
    code: `import { createGrouped, isDatasetType } from 'faststats';
const ageBins = createGrouped('age_brackets', [
  { min: 18, max: 30, freq: 25 },
  { min: 30, max: 45, freq: 40 },
]);
return { isGrouped: isDatasetType(ageBins, 'grouped'), isRaw: isDatasetType(ageBins, 'raw') };`,
  },

  isValidDataset: {
    symbol: 'isValidDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, isValidDataset } from 'faststats';
const heartRates = createRaw('resting_hr', [62, 68, 65, 71, 64]);
return { validDataset: isValidDataset(heartRates), invalidPlainObj: isValidDataset({ foo: 1 }) };`,
  },

  mergeDatasets: {
    symbol: 'mergeDatasets',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, mergeDatasets, statN } from 'faststats';
const morning = createRaw('morning_orders', [14, 18, 21]);
const afternoon = createRaw('afternoon_orders', [25, 19, 22]);
const fullDay = mergeDatasets('full_day_orders', morning, afternoon);
return { mergedId: fullDay.id, totalObs: statN(fullDay) };`,
  },

  rebinDataset: {
    symbol: 'rebinDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, rebinDataset } from 'faststats';
const examScores = createRaw('physics_midterm', [48, 55, 62, 67, 71, 74, 79, 83, 88, 94]);
const binned = rebinDataset(examScores, 5);
return { kind: binned.kind, binCount: binned.bins.length };`,
  },

  requireVersion: {
    symbol: 'requireVersion',
    subpath: '.',
    kind: 'function',
    code: `import { requireVersion, VERSION } from 'faststats';
requireVersion('2.0.0');
return { verifiedMin: '2.0.0', current: VERSION };`,
  },

  setMeta: {
    symbol: 'setMeta',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, setMeta, getMeta } from 'faststats';
const base = createRaw('wind_knots', [12, 15, 18, 14]);
const tagged = setMeta(base, { title: 'Coastal Wind Speed', unit: 'knots' });
return { title: getMeta(tagged, 'title'), unit: getMeta(tagged, 'unit') };`,
  },

  sliceDataset: {
    symbol: 'sliceDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, sliceDataset, statMean } from 'faststats';
const dailySteps = createRaw('weekly_steps', [6200, 7400, 8100, 5900, 9300, 10200, 8800]);
const midweek = sliceDataset(dailySteps, 1, 4);
return { slicedCount: midweek.values.length, midweekMean: statMean(midweek) };`,
  },

  sortDataset: {
    symbol: 'sortDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, sortDataset } from 'faststats';
const sprintTimes = createRaw('sprint_100m', [11.4, 10.9, 11.8, 10.7, 11.2]);
const fastestFirst = sortDataset(sprintTimes, 'asc');
return { fastest: fastestFirst.values[0], slowest: fastestFirst.values[4] };`,
  },

  statBinAt: {
    symbol: 'statBinAt',
    subpath: '.',
    kind: 'function',
    code: `import { createGrouped, statBinAt } from 'faststats';
const deliveryTimes = createGrouped('delivery_min', [
  { min: 10, max: 20, freq: 12 },
  { min: 20, max: 30, freq: 28 },
  { min: 30, max: 40, freq: 10 },
]);
const match = statBinAt(deliveryTimes, 24);
return { index: match?.index, relativeFreq: match?.relativeFreq };`,
  },

  statCV: {
    symbol: 'statCV',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statCV } from 'faststats';
const boltDiameters = createRaw('m6_bolts_mm', [5.98, 6.01, 6.00, 5.99, 6.02]);
return { cv: statCV(boltDiameters) };`,
  },

  statChiSquare: {
    symbol: 'statChiSquare',
    subpath: '.',
    kind: 'function',
    code: `import { createContingency, statChiSquare } from 'faststats';
const abTest = createContingency('checkout_ab', {
  rowLabels: ['Control', 'VariantB'],
  colLabels: ['Converted', 'Bounced'],
  matrix: [[120, 380], [165, 335]],
});
const test = statChiSquare(abTest);
return { chiSquare: test.chiSquare, pValue: test.pValue, cramersV: test.cramersV };`,
  },

  statCorrelation: {
    symbol: 'statCorrelation',
    subpath: '.',
    kind: 'function',
    code: `import { createBivariate, statCorrelation } from 'faststats';
const tempVsIceCream = createBivariate('ice_cream_sales', [
  { x: 22, y: 140 },
  { x: 26, y: 210 },
  { x: 30, y: 295 },
  { x: 34, y: 360 },
]);
return { pearsonR: statCorrelation(tempVsIceCream, { method: 'pearson' }) };`,
  },

  statCovariance: {
    symbol: 'statCovariance',
    subpath: '.',
    kind: 'function',
    code: `import { createBivariate, statCovariance } from 'faststats';
const portfolio = createBivariate('asset_ab_returns', [
  { x: 0.04, y: 0.03 },
  { x: -0.02, y: -0.01 },
  { x: 0.06, y: 0.05 },
  { x: 0.01, y: 0.02 },
]);
return { cov: statCovariance(portfolio) };`,
  },

  statExpected: {
    symbol: 'statExpected',
    subpath: '.',
    kind: 'function',
    code: `import { createRV, statExpected } from 'faststats';
const insuranceClaim = createRV('claim_severity', [
  { x: 0, p: 0.85 },
  { x: 500, p: 0.10 },
  { x: 2000, p: 0.05 },
]);
return { expectedClaim: statExpected(insuranceClaim) };`,
  },

  statGrowth: {
    symbol: 'statGrowth',
    subpath: '.',
    kind: 'function',
    code: `import { createSeries, statGrowth } from 'faststats';
const revenue = createSeries('annual_arr_k', [
  { t: 2022, y: 100 },
  { t: 2023, y: 125 },
  { t: 2024, y: 150 },
  { t: 2025, y: 195 },
]);
const g = statGrowth(revenue);
return { meanRate: g.meanRate, cagr: g.cagr };`,
  },

  statIQR: {
    symbol: 'statIQR',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statIQR } from 'faststats';
const housePricesK = createRaw('suburb_prices', [310, 345, 360, 380, 410, 425, 490, 520]);
return { iqr: statIQR(housePricesK) };`,
  },

  statKurtosis: {
    symbol: 'statKurtosis',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statKurtosis } from 'faststats';
const logReturns = createRaw('fx_returns_bps', [-18, -4, 1, 2, -1, 3, 21, 0, -2, 4]);
return { excessKurtosis: statKurtosis(logReturns) };`,
  },

  statMAD: {
    symbol: 'statMAD',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statMAD } from 'faststats';
const assay = createRaw('assay_ppm', [14.2, 14.5, 14.1, 14.4, 29.8, 14.3]);
return { mad: statMAD(assay) };`,
  },

  statMean: {
    symbol: 'statMean',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statMean } from 'faststats';
const quizScores = createRaw('calculus_quiz', [78, 84, 91, 67, 88, 76]);
return { meanScore: statMean(quizScores) };`,
  },

  statMedian: {
    symbol: 'statMedian',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statMedian } from 'faststats';
const responseTimes = createRaw('checkout_ms', [142, 158, 139, 890, 151, 147]);
return { medianMs: statMedian(responseTimes) };`,
  },

  statMode: {
    symbol: 'statMode',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statMode } from 'faststats';
const shoeSizes = createRaw('shoe_sizes_eu', [40, 41, 42, 42, 43, 42, 41, 44]);
return { modes: statMode(shoeSizes) };`,
  },

  statN: {
    symbol: 'statN',
    subpath: '.',
    kind: 'function',
    code: `import { createFreq, statN } from 'faststats';
const defectsPerShift = createFreq('shift_defects', [
  { value: 0, freq: 44 },
  { value: 1, freq: 11 },
  { value: 2, freq: 5 },
]);
return { totalShifts: statN(defectsPerShift) };`,
  },

  statOutliers: {
    symbol: 'statOutliers',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statOutliers } from 'faststats';
const powerDrawW = createRaw('rack_watts', [410, 418, 415, 422, 419, 980, 414]);
const res = statOutliers(powerDrawW, { method: 'iqr', k: 1.5 });
return { outliers: res.outliers, upperFence: res.upperFence };`,
  },

  statProb: {
    symbol: 'statProb',
    subpath: '.',
    kind: 'function',
    code: `import { createDistribution, statProb } from 'faststats';
const arrivals = createDistribution('hourly_calls', 'poisson', { lambda: 3 });
return { pBetween2And4: statProb(arrivals, { between: [2, 4] }) };`,
  },

  statQuantile: {
    symbol: 'statQuantile',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statQuantile } from 'faststats';
const cpuLoad = createRaw('cpu_pct', [18, 22, 29, 35, 44, 52, 61, 74, 83, 95]);
return { p90: statQuantile(cpuLoad, 0.9) };`,
  },

  statRange: {
    symbol: 'statRange',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statRange } from 'faststats';
const altitudesM = createRaw('trail_altitudes', [420, 680, 1150, 940, 1310]);
return { elevationSpan: statRange(altitudesM) };`,
  },

  statRegression: {
    symbol: 'statRegression',
    subpath: '.',
    kind: 'function',
    code: `import { createBivariate, statRegression } from 'faststats';
const calibration = createBivariate('thermistor_calib', [
  { x: 10, y: 20.5 },
  { x: 20, y: 40.2 },
  { x: 30, y: 60.8 },
  { x: 40, y: 80.1 },
]);
const fit = statRegression(calibration);
return { slope: fit.slope, rSquared: fit.rSquared, at25: fit.predict(25) };`,
  },

  statSEM: {
    symbol: 'statSEM',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statSEM } from 'faststats';
const sampleHeights = createRaw('seedling_cm', [14.1, 14.8, 13.9, 15.2, 14.5, 14.7]);
return { sem: statSEM(sampleHeights) };`,
  },

  statSkewness: {
    symbol: 'statSkewness',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statSkewness } from 'faststats';
const waitTimes = createRaw('clinic_wait_min', [4, 6, 7, 8, 9, 12, 18, 34]);
return { skewness: statSkewness(waitTimes) };`,
  },

  statStdDev: {
    symbol: 'statStdDev',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statStdDev } from 'faststats';
const fillWeights = createRaw('coffee_bag_g', [249, 251, 250, 248, 252, 250]);
return { sampleStdDev: statStdDev(fillWeights, { population: false }) };`,
  },

  statSummary: {
    symbol: 'statSummary',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statSummary } from 'faststats';
const examGrades = createRaw('chem_final', [61, 68, 72, 75, 79, 82, 86, 91]);
const summary = statSummary(examGrades);
return { q1: summary.q1, median: summary.median, q3: summary.q3, mean: summary.mean };`,
  },

  statVariance: {
    symbol: 'statVariance',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, statVariance } from 'faststats';
const machineNoiseDb = createRaw('fan_noise_db', [41.2, 42.0, 41.6, 42.4, 41.8]);
return { variance: statVariance(machineNoiseDb) };`,
  },

  transformDataset: {
    symbol: 'transformDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, transformDataset, statMean } from 'faststats';
const celsius = createRaw('oven_c', [180, 190, 200, 210]);
const fahrenheit = transformDataset(celsius, (c) => (c * 9) / 5 + 32, { id: 'oven_f' });
return { meanF: statMean(fahrenheit) };`,
  },

  trimDataset: {
    symbol: 'trimDataset',
    subpath: '.',
    kind: 'function',
    code: `import { createRaw, trimDataset, statMean } from 'faststats';
const lapTimes = createRaw('track_laps_s', [58.2, 59.1, 58.7, 58.9, 59.0, 74.5, 41.0, 58.8, 59.2, 58.6]);
const trimmed = trimDataset(lapTimes, 0.1);
return { trimmedCount: trimmed.values.length, trimmedMean: statMean(trimmed) };`,
  },

  // =========================================================================
  // IR subpath: 'faststats/ir' (10 runtime symbols)
  // =========================================================================
  axesLayer: {
    symbol: 'axesLayer',
    subpath: './ir',
    kind: 'function',
    code: `import { axesLayer, fitViewport } from 'faststats/ir';
const vp = fitViewport({ x: [0, 100], y: [0, 50] }, { width: 640, height: 360 });
const layer = axesLayer(vp, 'nordic-textbook');
return { layerId: layer.id, primitiveCount: layer.primitives.length };`,
  },

  buildScene: {
    symbol: 'buildScene',
    subpath: './ir',
    kind: 'function',
    code: `import { createRaw } from 'faststats';
import { buildScene } from 'faststats/ir';
const sales = createRaw('quarterly_units', [120, 145, 162, 138, 175, 190]);
const scene = buildScene(sales, { title: 'Quarterly Units', width: 600, height: 400 });
return { kind: scene.kind, layerCount: scene.layers.length };`,
  },

  chartLayer: {
    symbol: 'chartLayer',
    subpath: './ir',
    kind: 'function',
    code: `import { createCategorical } from 'faststats';
import { chartLayer, fitViewport } from 'faststats/ir';
const browserShare = createCategorical('browser_share', [
  { label: 'Chrome', count: 64 },
  { label: 'Safari', count: 19 },
  { label: 'Firefox', count: 11 },
]);
const vp = fitViewport({ x: [0, 3], y: [0, 70] }, { width: 520, height: 320 });
const layer = chartLayer(browserShare, 'bar', vp, 'swiss-editorial');
return { layerId: layer.id, primitives: layer.primitives.length };`,
  },

  createSceneBuilder: {
    symbol: 'createSceneBuilder',
    subpath: './ir',
    kind: 'function',
    code: `import { createSceneBuilder } from 'faststats/ir';
const scene = createSceneBuilder({ title: 'Regression Residual Plot', width: 560, height: 340 })
  .setViewport({ x: [0, 10], y: [-2, 2] })
  .addLine({ id: 'zero_line', from: [0, 0], to: [10, 0], stroke: '#64748b', dash: [4, 4] })
  .addCircle({ id: 'res_1', center: [3, 0.4], radiusPx: 5, fill: '#2563eb' })
  .build();
return { layers: scene.layers.length, width: scene.width };`,
  },

  fitViewport: {
    symbol: 'fitViewport',
    subpath: './ir',
    kind: 'function',
    code: `import { fitViewport } from 'faststats/ir';
const vp = fitViewport([[0, 12], [5, 28], [10, 44]], { width: 700, height: 420, padding: 48 });
return { xTicks: vp.xTicks.values.length, yTicks: vp.yTicks.values.length };`,
  },

  getSceneLatexLabels: {
    symbol: 'getSceneLatexLabels',
    subpath: './ir',
    kind: 'function',
    code: `import { createSceneBuilder, getSceneLatexLabels } from 'faststats/ir';
const scene = createSceneBuilder({ width: 500, height: 300 })
  .setViewport({ x: [0, 10], y: [0, 10] })
  .addText({ id: 'mu_lbl', at: [5, 8], text: 'mu = 5.0', latex: '\\\\mu = 5.0' })
  .build();
const labels = getSceneLatexLabels(scene);
return { labelCount: labels.length, latex: labels[0]?.latex };`,
  },

  hitTestScene: {
    symbol: 'hitTestScene',
    subpath: './ir',
    kind: 'function',
    code: `import { createSceneBuilder, hitTestScene, toViewportPoint } from 'faststats/ir';
const scene = createSceneBuilder({ width: 500, height: 300 })
  .setViewport({ x: [0, 10], y: [0, 10] })
  .addCircle({ id: 'target_pt', center: [5, 5], radiusPx: 6, fill: '#dc2626' })
  .build();
const px = toViewportPoint(scene.viewport, [5, 5]);
const hit = hitTestScene(scene, px, 10);
return { hit: hit.hit, targetId: hit.targetId };`,
  },

  legendLayer: {
    symbol: 'legendLayer',
    subpath: './ir',
    kind: 'function',
    code: `import { fitViewport, legendLayer } from 'faststats/ir';
const vp = fitViewport({ x: [0, 12], y: [0, 100] }, { width: 600, height: 360 });
const layer = legendLayer(
  [
    { label: 'Control Group', color: '#2563eb' },
    { label: 'Treatment Group', color: '#ea580c', dash: [5, 3] },
  ],
  vp,
  'ams-classic',
);
return { layerId: layer.id, primitives: layer.primitives.length };`,
  },

  niceTicks: {
    symbol: 'niceTicks',
    subpath: './ir',
    kind: 'function',
    code: `import { niceTicks } from 'faststats/ir';
const ticks = niceTicks([13, 87], 5);
return { step: ticks.step, values: ticks.values };`,
  },

  toViewportPoint: {
    symbol: 'toViewportPoint',
    subpath: './ir',
    kind: 'function',
    code: `import { fitViewport, toViewportPoint } from 'faststats/ir';
const vp = fitViewport({ x: [0, 10], y: [0, 100] }, { width: 600, height: 400, padding: 40 });
const [px, py] = toViewportPoint(vp, [5, 50]);
return { px, py };`,
  },

  // =========================================================================
  // SVG subpath: 'faststats/svg' (2 runtime symbols)
  // =========================================================================
  SvgDriver: {
    symbol: 'SvgDriver',
    subpath: './svg',
    kind: 'class',
    code: `import { createRaw } from 'faststats';
import { SvgDriver } from 'faststats/svg';
const driver = new SvgDriver({ theme: 'nordic-textbook', includeBackground: true });
const depths = createRaw('ocean_depths_m', [120, 145, 160, 138, 172, 155]);
const svg = driver.renderToString(depths, { ariaLabel: 'Ocean depth histogram' });
return { isSvg: svg.startsWith('<svg'), length: svg.length };`,
  },

  renderSvg: {
    symbol: 'renderSvg',
    subpath: './svg',
    kind: 'function',
    code: `import { createSeries } from 'faststats';
import { renderSvg } from 'faststats/svg';
const pressure = createSeries('barometer_hpa', [
  { t: 1, y: 1012 },
  { t: 2, y: 1015 },
  { t: 3, y: 1011 },
  { t: 4, y: 1009 },
]);
const svg = renderSvg(pressure, { theme: 'swiss-editorial', className: 'pressure-chart' });
return { hasSvgTag: svg.includes('<svg'), length: svg.length };`,
  },

  // =========================================================================
  // Canvas subpath: 'faststats/canvas' (2 runtime symbols)
  // =========================================================================
  CanvasDriver: {
    symbol: 'CanvasDriver',
    subpath: './canvas',
    kind: 'class',
    code: `import { createRaw } from 'faststats';
import { CanvasDriver } from 'faststats/canvas';
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '12px sans-serif',
  textAlign: 'left', textBaseline: 'alphabetic',
  save() {}, restore() {}, setTransform() {}, clearRect() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {},
  fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const scores = createRaw('bio_lab_scores', [74, 81, 79, 85, 90, 77]);
const driver = new CanvasDriver({ theme: 'ams-classic', dpr: 1 });
const summary = driver.render(scores, mockCtx);
return { width: summary.width, drawCalls: summary.drawCalls };`,
  },

  renderCanvas: {
    symbol: 'renderCanvas',
    subpath: './canvas',
    kind: 'function',
    code: `import { createBivariate } from 'faststats';
import { renderCanvas } from 'faststats/canvas';
const mockCtx = {
  fillStyle: '', strokeStyle: '', lineWidth: 1, font: '12px sans-serif',
  textAlign: 'left', textBaseline: 'alphabetic',
  save() {}, restore() {}, setTransform() {}, clearRect() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, clip() {},
  fill() {}, stroke() {}, fillRect() {}, strokeRect() {}, fillText() {}, setLineDash() {},
};
const scatter = createBivariate('dose_response', [
  { x: 1, y: 12 }, { x: 2, y: 24 }, { x: 3, y: 31 }, { x: 4, y: 45 },
]);
const summary = renderCanvas(scatter, mockCtx, { theme: 'cinema-dark', clear: true });
return { height: summary.height, drawCalls: summary.drawCalls };`,
  },

  // =========================================================================
  // Themes subpath: 'faststats/themes' (10 runtime symbols)
  // =========================================================================
  THEMES: {
    symbol: 'THEMES',
    subpath: './themes',
    kind: 'const',
    code: `import { THEMES } from 'faststats/themes';
const darkThemes = Object.values(THEMES).filter((t) => t.meta.mode === 'dark').map((t) => t.id);
return { totalThemes: Object.keys(THEMES).length, darkThemes };`,
  },

  THEME_IDS: {
    symbol: 'THEME_IDS',
    subpath: './themes',
    kind: 'const',
    code: `import { THEME_IDS } from 'faststats/themes';
return { count: THEME_IDS.length, firstThree: THEME_IDS.slice(0, 3) };`,
  },

  contrastRatio: {
    symbol: 'contrastRatio',
    subpath: './themes',
    kind: 'function',
    code: `import { contrastRatio } from 'faststats/themes';
const ratio = contrastRatio('#0f172a', '#ffffff');
return { ratio, meetsWCAG_AA: ratio >= 4.5 };`,
  },

  defineTheme: {
    symbol: 'defineTheme',
    subpath: './themes',
    kind: 'function',
    code: `import { defineTheme, getTheme } from 'faststats/themes';
const base = getTheme('nordic-textbook');
const custom = defineTheme('ocean-observatory', {
  ...base,
  id: 'ocean-observatory',
  meta: { ...base.meta, name: 'Ocean Observatory' },
});
return { id: custom.id, name: custom.meta.name };`,
  },

  getTheme: {
    symbol: 'getTheme',
    subpath: './themes',
    kind: 'function',
    code: `import { getTheme } from 'faststats/themes';
const theme = getTheme('blueprint-cad');
return { id: theme.id, mode: theme.meta.mode, primary: theme.slots.primary };`,
  },

  relativeLuminance: {
    symbol: 'relativeLuminance',
    subpath: './themes',
    kind: 'function',
    code: `import { relativeLuminance } from 'faststats/themes';
const lumWhite = relativeLuminance('#ffffff');
const lumNavy = relativeLuminance('#1e3a8a');
return { lumWhite, lumNavy };`,
  },

  resolveContrastSafeColor: {
    symbol: 'resolveContrastSafeColor',
    subpath: './themes',
    kind: 'function',
    code: `import { resolveContrastSafeColor } from 'faststats/themes';
const safeInk = resolveContrastSafeColor('#cbd5e1', '#0f172a', '#ffffff', 4.5);
return { safeInk };`,
  },

  resolveTheme: {
    symbol: 'resolveTheme',
    subpath: './themes',
    kind: 'function',
    code: `import { resolveTheme } from 'faststats/themes';
const customized = resolveTheme('swiss-editorial', {
  showBackground: false,
  slots: { primary: '#0369a1' },
});
return { id: customized.id, primary: customized.slots.primary, showBg: customized.showBackground };`,
  },

  toThemeCssVars: {
    symbol: 'toThemeCssVars',
    subpath: './themes',
    kind: 'function',
    code: `import { toThemeCssVars } from 'faststats/themes';
const vars = toThemeCssVars('exam-universal');
return { varCount: Object.keys(vars).length, inkVar: vars['--fs-ink'] ?? Object.values(vars)[0] };`,
  },

  withTheme: {
    symbol: 'withTheme',
    subpath: './themes',
    kind: 'function',
    code: `import { withTheme } from 'faststats/themes';
const paletteSize = withTheme('risograph-studio', (active) => active.slots.series.length);
return { paletteSize };`,
  },

  // =========================================================================
  // Errors subpath: 'faststats/errors' (4 runtime symbols)
  // =========================================================================
  FASTSTATS_ERROR_CODES: {
    symbol: 'FASTSTATS_ERROR_CODES',
    subpath: './errors',
    kind: 'const',
    code: `import { FASTSTATS_ERROR_CODES } from 'faststats/errors';
const codes = Object.keys(FASTSTATS_ERROR_CODES);
return { count: codes.length, sampleCode: FASTSTATS_ERROR_CODES.INVALID_INPUT };`,
  },

  FastStatsError: {
    symbol: 'FastStatsError',
    subpath: './errors',
    kind: 'class',
    code: `import { FastStatsError, FASTSTATS_ERROR_CODES } from 'faststats/errors';
const err = new FastStatsError(
  FASTSTATS_ERROR_CODES.INVALID_OPTION,
  'statQuantile',
  'Quantile probability p must be in [0, 1].',
  { received: 1.4 },
);
return { code: err.code, operation: err.operation };`,
  },

  isFastStatsError: {
    symbol: 'isFastStatsError',
    subpath: './errors',
    kind: 'function',
    code: `import { FastStatsError, FASTSTATS_ERROR_CODES, isFastStatsError } from 'faststats/errors';
const err = new FastStatsError(FASTSTATS_ERROR_CODES.NOT_FOUND, 'get', 'Dataset not found.');
return { isFsErr: isFastStatsError(err), isPlainErr: isFastStatsError(new Error('plain')) };`,
  },

  isFastStatsErrorCode: {
    symbol: 'isFastStatsErrorCode',
    subpath: './errors',
    kind: 'function',
    code: `import { isFastStatsErrorCode } from 'faststats/errors';
return { valid: isFastStatsErrorCode('WRONG_KIND'), invalid: isFastStatsErrorCode('UNKNOWN_99') };`,
  },

  // =========================================================================
  // Serialization subpath: 'faststats/serialization' (5 runtime symbols)
  // =========================================================================
  decodeJson: {
    symbol: 'decodeJson',
    subpath: './serialization',
    kind: 'function',
    code: `import { createRaw } from 'faststats';
import { encodeJson, decodeJson } from 'faststats/serialization';
const original = createRaw('wind_gusts', [24, 31, 28, 35]);
const decoded = decodeJson(encodeJson(original));
return { id: decoded.id, count: decoded.values.length };`,
  },

  encodeJson: {
    symbol: 'encodeJson',
    subpath: './serialization',
    kind: 'function',
    code: `import { createFreq } from 'faststats';
import { encodeJson } from 'faststats/serialization';
const freq = createFreq('dice_rolls', [{ value: 1, freq: 4 }, { value: 6, freq: 7 }]);
const json = encodeJson(freq);
return { length: json.length, hasId: json.includes('dice_rolls') };`,
  },

  exportDelimited: {
    symbol: 'exportDelimited',
    subpath: './serialization',
    kind: 'function',
    code: `import { exportDelimited } from 'faststats/serialization';
const csv = exportDelimited(
  [
    { city: 'Hanoi', meanTemp: 23.6, humidity: 78 },
    { city: 'Danang', meanTemp: 25.8, humidity: 81 },
  ],
  { delimiter: ',', includeHeader: true },
);
return { lines: csv.trim().split('\\n').length };`,
  },

  exportForPlotEngine: {
    symbol: 'exportForPlotEngine',
    subpath: './serialization',
    kind: 'function',
    code: `import { createRaw } from 'faststats';
import { exportForPlotEngine } from 'faststats/serialization';
const heights = createRaw('pine_heights_m', [12.1, 14.4, 15.8, 13.5, 16.2, 14.9]);
const payload = exportForPlotEngine(heights, 'histogram', { title: 'Pine Stand Heights' });
return { kind: payload.kind, chartKind: payload.chartKind, layers: payload.scene.layers.length };`,
  },

  exportTable: {
    symbol: 'exportTable',
    subpath: './serialization',
    kind: 'function',
    code: `import { exportTable } from 'faststats/serialization';
const table = exportTable(
  [
    { metric: 'Mean', value: 74.5 },
    { metric: 'Median', value: 76.0 },
  ],
  { columns: ['metric', 'value'], headers: ['Statistic', 'Score'] },
);
return { kind: table.kind, rows: table.rows.length, headers: table.headers };`,
  },
};
