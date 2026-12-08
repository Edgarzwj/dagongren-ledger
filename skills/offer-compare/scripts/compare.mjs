import { readFileSync } from 'node:fs';

const usage = 'Usage: node compare.mjs offers.json (use - to read JSON from stdin)';
const fields = [
  'monthlyTakeHome', 'guaranteedPayMonths', 'monthlyWorkCosts', 'workdaysPerMonth',
  'regularHoursPerWorkday', 'extraOvertimeHoursPerWorkday', 'roundTripCommuteMinutes',
  'commuteDaysPerMonth',
];

function checkKeys(value, keys, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(label + ' must be a JSON object.');
  }
  for (const key of Object.keys(value)) {
    if (!keys.includes(key)) throw new Error(label + ': unsupported field ' + key);
  }
}

function checkOffer(offer, label) {
  checkKeys(offer, fields, label);
  for (const field of fields) {
    if (!Number.isFinite(offer[field]) || offer[field] < 0) {
      throw new Error(label + '.' + field + ' must be an explicit nonnegative number.');
    }
  }
  const { guaranteedPayMonths, workdaysPerMonth,
    regularHoursPerWorkday, extraOvertimeHoursPerWorkday, roundTripCommuteMinutes,
    commuteDaysPerMonth } = offer;
  if (guaranteedPayMonths === 0) throw new Error(label + '.guaranteedPayMonths must be positive.');
  if (workdaysPerMonth === 0 || workdaysPerMonth > 31 || commuteDaysPerMonth > workdaysPerMonth) {
    throw new Error(label + ': check the workdays and commuting days per month.');
  }
  const workingDayHours = regularHoursPerWorkday + extraOvertimeHoursPerWorkday;
  const commuteHoursPerTripDay = commuteDaysPerMonth > 0 ? roundTripCommuteMinutes / 60 : 0;
  if (workingDayHours === 0 || workingDayHours + commuteHoursPerTripDay > 24) {
    throw new Error(label + ': check the working-day, extra overtime and round-trip commute hours.');
  }
}

// BEGIN SHARED OFFER ENGINE
function offerMetrics(offer) {
  const { monthlyTakeHome, guaranteedPayMonths, monthlyWorkCosts, workdaysPerMonth,
    regularHoursPerWorkday, extraOvertimeHoursPerWorkday, roundTripCommuteMinutes,
    commuteDaysPerMonth } = offer;
  // Dagongren Ledger annualizes additional salary payments over 12 calendar months.
  const annualTakeHome = monthlyTakeHome * guaranteedPayMonths;
  const monthlyTakeHomeAverage = annualTakeHome / 12;
  const monthlyAfterWorkCosts = monthlyTakeHomeAverage - monthlyWorkCosts;
  const monthlyRegularHours = regularHoursPerWorkday * workdaysPerMonth;
  const monthlyOvertimeHours = extraOvertimeHoursPerWorkday * workdaysPerMonth;
  const monthlyCommuteHours = roundTripCommuteMinutes / 60 * commuteDaysPerMonth;
  const monthlyCommittedHours = monthlyRegularHours + monthlyOvertimeHours + monthlyCommuteHours;
  return {
    ordinaryMonthlyTakeHome: monthlyTakeHome, annualTakeHome, monthlyTakeHomeAverage,
    monthlyWorkCosts, monthlyAfterWorkCosts, monthlyRegularHours, monthlyOvertimeHours,
    monthlyCommuteHours, monthlyCommittedHours,
    effectiveHourlyPay: monthlyAfterWorkCosts / monthlyCommittedHours,
  };
}

function calculateValidatedOffers(input) {
  const A = offerMetrics(input.A);
  const B = offerMetrics(input.B);
  const differenceBMinusA = {};
  for (const field of Object.keys(A)) differenceBMinusA[field] = B[field] - A[field];
  const targetPay = (A.effectiveHourlyPay * B.monthlyCommittedHours + B.monthlyWorkCosts)
    * 12 / input.B.guaranteedPayMonths;
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency: input.currency })
    .resolvedOptions().maximumFractionDigits;
  const scale = 10 ** digits;
  const minimum = Math.max(0, Math.ceil(Number((targetPay * scale).toPrecision(15))) / scale);
  for (const measures of [A, B, differenceBMinusA]) {
    for (const [key, value] of Object.entries(measures)) {
      if (!Number.isFinite(value)) throw new RangeError('The supplied values exceed the calculator range.');
      measures[key] = Number(value.toFixed(2));
    }
  }
  if (!Number.isFinite(minimum)) throw new RangeError('The supplied values exceed the calculator range.');
  return {
    currency: input.currency, A, B, differenceBMinusA,
    minimumMonthlyTakeHomeForBToMatchAHourly: minimum,
  };
}
// END SHARED OFFER ENGINE

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['-h', '--help'].includes(args[0])) {
    console.log(usage);
  } else {
    if (args.length !== 1 || (args[0] !== '-' && args[0].startsWith('-'))) throw new Error(usage);
    const raw = readFileSync(args[0] === '-' ? 0 : args[0], 'utf8').replace(/^\uFEFF/, '');
    const input = JSON.parse(raw);
    checkKeys(input, ['currency', 'A', 'B'], 'input');
    if (typeof input.currency !== 'string' || !Intl.supportedValuesOf('currency').includes(input.currency)) {
      throw new Error('Use one supported three-letter currency code for both offers, such as CNY or USD.');
    }
    checkOffer(input.A, 'A');
    checkOffer(input.B, 'B');
    console.log(JSON.stringify(calculateValidatedOffers(input), null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
