import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const skill = new URL('../skills/offer-compare/', import.meta.url);
const cli = fileURLToPath(new URL('scripts/compare.mjs', skill));
const sample = JSON.parse(readFileSync(new URL('examples/two-offers.json', skill), 'utf8'));

function run(input) {
  return spawnSync(process.execPath, [cli, '-'], { input: JSON.stringify(input), encoding: 'utf8' });
}

test('example keeps ordinary pay, annualized pay, hybrid hours, and break-even distinct', () => {
  const cmd = run(sample);
  assert.equal(cmd.status, 0, cmd.stderr);
  const result = JSON.parse(cmd.stdout);
  assert.equal(result.B.ordinaryMonthlyTakeHome, 16200);
  assert.equal(result.B.monthlyTakeHomeAverage, 17550);
  assert.equal(result.A.monthlyCommuteHours, 10);
  assert.equal(result.differenceBMinusA.monthlyAfterWorkCosts, 2050);
  assert.equal(result.differenceBMinusA.monthlyCommittedHours, 30);
  assert.equal(result.differenceBMinusA.effectiveHourlyPay, -1.67);
  assert.equal(result.minimumMonthlyTakeHomeForBToMatchAHourly, 16523.08);
  assert.equal(JSON.parse(run({ ...sample, currency: 'JPY' }).stdout).minimumMonthlyTakeHomeForBToMatchAHourly, 16524);
});

test('matching on-site and remote schedules agree with the standalone web app formula', () => {
  const app = readFileSync(new URL('../打工人小账本.html', import.meta.url), 'utf8');
  const match = app.match(/function hourlyOf\(s\)\{[\s\S]*?\n\}/);
  assert.ok(match, 'standalone hourlyOf fixture');
  const ledgerRate = runInNewContext('(' + match[0] + ')');
  for (const commuteDays of [0, 7.5, 20]) {
    const offer = { ...sample.A, commuteDaysPerMonth: commuteDays };
    const result = JSON.parse(run({ ...sample, A: offer }).stdout);
    const rate = ledgerRate({
      salary: offer.monthlyTakeHome, payMonths: offer.guaranteedPayMonths, workCost: offer.monthlyWorkCosts,
      workdays: offer.workdaysPerMonth, onSite: offer.regularHoursPerWorkday, overtime: offer.extraOvertimeHoursPerWorkday,
      commute: offer.roundTripCommuteMinutes * commuteDays / offer.workdaysPerMonth,
    });
    assert.equal(result.A.effectiveHourlyPay, Number(rate.toFixed(2)));
  }
});

test('invalid or missing assumptions produce errors instead of silent zeroes', () => {
  for (const delta of [
    { monthlyTakeHome: null }, { monthlyTakeHome: -100 }, { monthlyWorkCosts: '600' },
    { workdaysPerMonth: 0 }, { commuteDaysPerMonth: 31 }, { roundTripCommuteMinutes: undefined },
    { regularHoursPerWorkday: 24 }, { grossPay: 100 }, { currency: 'EUR' },
  ]) {
    const result = run({ ...sample, A: { ...sample.A, ...delta } });
    assert.notEqual(result.status, 0, JSON.stringify(delta));
    assert.equal(result.stdout, '');
  }
  const negative = run({ ...sample, A: { ...sample.A, monthlyTakeHome: 100, monthlyWorkCosts: 120 } });
  assert.equal(JSON.parse(negative.stdout).A.monthlyAfterWorkCosts, -20);
});

test('offline HTML embeds the skill engine and rejects incompatible saved offers', () => {
  const html = readFileSync(new URL('../打工人小账本.html', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  const cliText = readFileSync(cli, 'utf8').replaceAll('\r\n', '\n');
  const shared = /\/\/ BEGIN SHARED OFFER ENGINE[\s\S]*?\/\/ END SHARED OFFER ENGINE/;
  assert.equal(html.match(shared)?.[0], cliText.match(shared)[0]);
  const functions = html.slice(html.indexOf('// BEGIN SHARED OFFER ENGINE'), html.indexOf('function resetOfferView()'));
  function calculate(input) {
    return runInNewContext(functions + '\nJSON.stringify(calculateValidatedOffers(validateOfferComparison(input)))', { input });
  }
  assert.deepEqual(JSON.parse(calculate(sample)), JSON.parse(run(sample).stdout));
  assert.throws(() => calculate({ ...sample, A:{ ...sample.A, commuteDaysPerMonth:21 } }), /通勤天数/);
  assert.throws(() => calculate({ ...sample, currency:'USD' }), /人民币/);
  assert.throws(() => calculate({ ...sample, A:{ ...sample.A, monthlyTakeHome:1e308 } }), /数值过大/);
});
