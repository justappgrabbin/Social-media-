// Run from the repository root with Node 24. The DOM and motor are simulated.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LINE_CATALOG as lines} from '../src/engine/lineCatalog.ts';
import {GENE_KEYS_CATALOG as keys} from '../src/engine/geneKeysCatalog.ts';
import {GeneticCodonCatalog} from '../src/engine/geneticCodonCatalog.ts';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const words = read('src/engine/words.json');
const hd = read('public/assets/hd_constants.json');
const codons = Array.from({length:64},(_,i)=>GeneticCodonCatalog.forGate(i+1));
const storage = new Map();
globalThis.localStorage = {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
globalThis.fetch = async url => {
  assert.equal(url,'/assets/hd_constants.json');
  return {json:async()=>hd};
};
let clicks=0;
const motor={firstChild:{textContent:'wave'},classList:{contains:()=>false},click(){
  clicks++; el('doing').textContent='trying: wave';
}};
const elements=new Map();
function el(id){
  if (!elements.has(id)) elements.set(id,{
    value:'',textContent:'',after(){},append(n){this.last=n.textContent},replaceChildren(){},add(){},querySelectorAll:()=>[motor]
  });
  return elements.get(id);
}
globalThis.MutationObserver=class {
  constructor(fn){this.fn=fn}
  observe(target){target.callback=this.fn}
};
globalThis.Option=class {};
const handlers={};
globalThis.document={createElement:()=>({}),getElementById:el,
  addEventListener:(name,fn)=>handlers[name]=fn};
async function open(id){
  await import('../public/agent/learning.mjs?test='+id);
  await handlers['synthia-library']({detail:{words,lines,keys,codons}});
  assert.match(el('libraryState').textContent,/64 gates · 384 lines · 36 channels · 64 Gene Keys/);
}
function recall(q){
  el('cue').value=q;
  el('recall').onclick();
  return el('answer').textContent;
}
await open(1);
for(let g=1;g<=64;g++){
  assert.ok(recall(String(g)).includes(words.hexes[g].judgement));
  assert.equal(lines[g].length,6);
  for(const l of lines[g]){
    const answer=recall(g+'.'+l.line);
    for(const text of [l.title,l.exaltedNote,l.detrimentNote]) assert.ok(answer.includes(text));
  }
}
for(const c of hd.channels) assert.ok(recall(c.id).includes(words.channels[c.paddedId].expressions));
assert.ok(recall('What is gate 1?').includes('Origination'));
assert.match(recall('1.2'),/Love is light/);
handlers['synthia-word']({detail:{frame:'body',atMs:5,gates:[17],title:{spoken:'test'},strength:0.5}});
assert.match(el('fieldState').textContent,/gate 17/);
el('cue').value='hello';
el('lesson').value='Hi';
el('action').value='wave';
el('teach').onclick();
assert.match(recall('Hello!'),/Hi/);
const turn=who=>el('talk').callback([{addedNodes:[{matches:s=>s==='.turn.'+who,textContent:'hello'}]}]);
turn('her');assert.equal(clicks,0);
turn('you');assert.equal(clicks,1);assert.match(el('talk').last,/Hi/);
await new Promise(resolve=>setTimeout(resolve,700));
assert.match(el('motion').textContent,/Practicing/);
el('lesson').value='Updated';
el('teach').onclick();
await el('history').onchange({target:{files:[{text:async()=>'{"q":"hello","a":"old"}\n{"q":"help","a":"received"}'}]}});
el('from').value='q'; el('to').value='a'; el('applyHistory').onclick();
assert.match(el('importStatus').textContent,/1 added · 1 skipped/);
await open(2);
assert.match(recall('hello'),/Updated/);
assert.match(recall('help'),/received/);
el('forgetCue').onclick();
assert.match(recall('help'),/No matching/);
console.log('PASS: 64 gates, 384 lines, 36 channels, field, recall, movement request, correction, import, reload and forget');
