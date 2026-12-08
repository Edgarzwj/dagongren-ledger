import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';

const page = fs.readFileSync(new URL('../打工人小账本.html', import.meta.url), 'utf8');
const script = [...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
  .map(match => match[1]).find(source => source.includes('function loadAll()'));
const definitions = script.split('/* ===================== 启动')[0];

function app(storage = new Map()) {
  const elements = new Map();
  const el = id => {
    if (!elements.has(id)) elements.set(id, {
      value: '', textContent: '', innerHTML: '', style: {}, addEventListener(){},
      classList: {add(){}, remove(){}, toggle(){}}
    });
    return elements.get(id);
  };
  const alerts = [];
  const context = vm.createContext({
    document:{getElementById:el, querySelectorAll:()=>[]},
    localStorage:{getItem:k=>storage.get(k)??null, setItem:(k,v)=>storage.set(k,v), removeItem:k=>storage.delete(k)},
    crypto:webcrypto, confirm:()=>true, alert:message=>alerts.push(message),
    FileReader:class {readAsText(file){ this.result=file; this.onload(); }}
  });
  const run = code => vm.runInContext(code, context);
  run(definitions);
  // Exercise ledger actions independently of the separate Offer and calendar views.
  run('resetOfferView=()=>{}; renderHome=()=>{}; renderRecords=()=>{}; switchTab=()=>{};');
  const restore = data => {
    context.input = JSON.stringify(data);
    run('importJSON({target:{files:[input]}})');
  };
  return {run,el,restore,alerts,storage};
}

test('demo cleanup preserves personal records and clears sample goals; clear stays empty after restart',()=>{
  const a=app();
  a.run('loadAll()');
  assert.ok(a.run('S.records.length')>0);
  a.el('amt').value='12.34'; a.el('cat').value='餐饮'; a.el('note').value='汤 & 面';
  a.run('saveRecord(); clearDemo();');
  assert.equal(a.run('S.records.length'),1);
  assert.equal(a.run('S.settings.salary + S.freedom.current + Object.keys(S.budgets).length'),0);
  a.run('clearAll()');
  const b=app(a.storage);
  b.run('loadAll()');
  assert.equal(b.run('S.records.length+S.fixed.length'),0);
  assert.equal(b.run('S.offerComparison'),null);
});

test('restores a genuine v1 backup, rejects invalid data before replacing anything, exports a restorable v2',()=>{
  const a=app();
  a.run('loadAll()');
  const original={_type:'打工人小账本备份',_v:1,records:[{
    id:"id'one",date:'2024-02-29',type:'expense',cat:'餐饮',amount:10,note:'茶 & 咖啡 <冷>',work:null
  }],fixed:[],budgets:{餐饮:100}};
  a.restore(original);
  assert.equal(a.run('S.records[0].id'),"id'one");
  assert.match(a.run('recRow(S.records[0])'),/茶 &amp; 咖啡 &lt;冷&gt;/);
  const snapshot=a.storage.get('wb_ledger_state');
  for (const change of [{records:{}},{records:[{...original.records[0],date:'2023-02-29'}]},
      {records:[original.records[0],original.records[0]]},{budgets:{餐饮:'100'}}]) {
    a.restore({...original,...change});
    assert.equal(a.storage.get('wb_ledger_state'),snapshot);
    assert.match(a.alerts.at(-1),/导入失败/);
  }
  a.run('download=(content)=>globalThis.captured=content;exportJSON()');
  const exported=JSON.parse(a.run('captured'));
  assert.equal(exported._v,2);
  a.restore(exported);
  assert.equal(a.run('S.records[0].note'),'茶 & 咖啡 <冷>');
});

test('missing hourly rate still saves money, invalid edit preserves existing record and date',()=>{
  const a=app();
  a.el('amt').value='17.50'; a.el('cat').value='交通';
  a.run('saveRecord()');
  assert.equal(a.run('S.records[0].amount'),17.5);
  assert.equal(a.run('S.records[0].work'),null);
  assert.doesNotMatch(a.el('workConv').textContent,/Infinity|NaN/);
  a.el('eId').value=a.run('S.records[0].id'); a.el('eAmt').value='99';
  a.el('eDate').value='';
  a.run('saveEdit()');
  assert.equal(a.run('S.records[0].amount'),17.5);
});

test('recurring bill is absent before start and after end, paid month retained',()=>{
  const a=app();
  a.el('fxName').value='宽带'; a.el('fxAmt').value='88'; a.el('fxDay').value='31';
  a.run('addFixed()');
  assert.equal(a.run('S.fixed.length'),0);
  a.el('fxDay').value='12'; a.run('addFixed()');
  assert.equal(a.run('monthlyFixed("2000-01")'),0);
  a.run('markPaid(S.fixed[0].id);delFixed(S.fixed[0].id)');
  assert.equal(a.run('monthlyFixed(fmtYM(new Date()))'),88);
  assert.equal(a.run('monthlyFixed(S.fixed[0].endMonth)'),0);
});

test('legacy storage migrates once; stale tab cannot replace a newer balance',()=>{
  const storage = new Map([['wb_ledger_records','[]'],['wb_ledger_fixed','[]'],['wb_ledger_seeded','true']]);
  const a=app(storage), b=app(storage);
  a.run('loadAll()'); b.run('loadAll()');
  assert.equal(storage.has('wb_ledger_records'),false);
  a.run('S.freedom.current=123;persist()');
  assert.throws(()=>b.run('S.freedom.current=456;persist()'),/另一个标签页/);
  assert.equal(JSON.parse(storage.get('wb_ledger_state')).freedom.current,123);
});

test('budget alerts are distinct from bill payments and CSV neutralizes formula-like notes',()=>{
  const a=app();
  a.run("S.budgets={'餐饮':50};S.records=[{id:'r',date:fmtDate(new Date()),type:'expense',cat:'餐饮',amount:60,note:'=估算,含税'}];renderToday()");
  assert.match(a.el('todayList').innerHTML,/超预算/);
  assert.doesNotMatch(a.el('todayList').innerHTML,/markPaid/);
  a.run('download=(content)=>globalThis.captured=content;exportCSV()');
  assert.match(a.run('captured'),/"'=估算,含税"/);
});
