import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../打工人小账本.html', import.meta.url), 'utf8');
const calendar = html.slice(html.indexOf("let selectedLedgerDay="), html.indexOf('function renderFixed()'));

test('filtering a month or single day keeps the list and monetary totals in sync', () => {
  const elements = new Map();
  const $ = id => {
    if (!elements.has(id)) elements.set(id, {
      value: '', innerHTML: '', classList: { toggle() {} }, addEventListener() {},
      querySelector() { return null; },
    });
    return elements.get(id);
  };
  $('filterMonth').value = '2024-02';
  $('filterType').value = 'all';
  $('filterCat').value = 'all';
  const records = [
    { date: '2024-02-29', type: 'income', cat: '工资', amount: 100.30 },
    { date: '2024-02-29', type: 'expense', cat: '交通', amount: 0.10 },
    { date: '2024-02-02', type: 'expense', cat: '餐饮', amount: 0.20 },
    { date: '2024-03-01', type: 'expense', cat: '餐饮', amount: 1 },
  ];
  const app = runInNewContext(calendar + '\n({ renderRecords, selectLedgerDay })', {
    $, S: { records }, recRow: r => '[' + r.date + ']', money: n => n.toFixed(2),
  });
  app.renderRecords();
  assert.match($('recordTotals').innerHTML, /3 笔流水/);
  assert.match($('recordTotals').innerHTML, /流水净额<b>100.00/);
  assert.match($('calendarDays').innerHTML, /2024-02-29 收入、支出/);
  app.selectLedgerDay('2024-02-29');
  assert.match($('recordTotals').innerHTML, /流水净额<b>100.20/);
  assert.equal($('recList').innerHTML, '[2024-02-29][2024-02-29]');
  $('filterCat').value = '餐饮';
  app.renderRecords();
  assert.equal($('recList').innerHTML, '[2024-02-02]');
  $('filterMonth').value = '';
  app.renderRecords();
  assert.equal($('recCalendar').hidden, true);
  assert.match($('recordTotals').innerHTML, /支出<b>1.20/);
});
