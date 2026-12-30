// Pure Synthia Full Awake v4, first script from the owner's Drive copy.
import "./pure-v4.js";

const S = globalThis.SYNTHIA_SOVEREIGN;
const field = new S.merged.GateProcessField();
const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}.-]+/gu, " ").trim().replace(/\.+$/, "");
const byId = id => document.getElementById(id);
const panel = document.createElement("section");
panel.className = "card";
panel.id = "pureLearning";
panel.innerHTML = `
  <h2>Pure Synthia · Learning</h2>
  <small id="fieldState">64 gates · waiting for a word</small>
  <div class="row"><input id="cue" aria-label="Word or question" maxlength="300" placeholder="Try 1.2, 37-40 or a question"><button id="recall">Recall</button></div>
  <p id="answer" style="white-space:pre-line;overflow-wrap:anywhere;max-height:16rem;overflow:auto" aria-live="polite"></p>
  <small id="motion"></small>
  <details><summary style="cursor:pointer;padding:12px 0">Teach a response or movement</summary>
    <small>Enter a cue above. Select a movement she has already seen or write an answer. Say the cue again in chat to use it.</small>
    <div class="row"><input id="lesson" maxlength="2000" placeholder="Answer to remember" aria-label="Answer">
    <select id="action" aria-label="Movement"><option value="">No movement</option></select><button id="teach">Teach</button></div>
    <small id="learned"></small>
    <div class="row"><button id="forgetCue">Forget this cue</button><button id="saveLessons">Export lessons</button></div>
    <p>Import a local JSONL copy. Choose which two text fields make a pair. Existing lessons take priority.</p>
    <input type="file" id="history" accept=".jsonl,.ndjson,.txt" aria-label="Local history">
    <div id="mapping" hidden>
    <label><input id="restoreMoves" type="checkbox"> Restore movement links from a trusted lesson export</label>
    <div class="row"><select id="from" aria-label="Cue field"></select><select id="to" aria-label="Answer field"></select><button id="applyHistory">Import pairs</button></div></div>
    <small id="importStatus"></small>
  </details>
  <small id="libraryState">Loading Human Design words…</small>`;
byId("talkCard").after(panel);
const say = (id, text) => { byId(id).textContent = text; };
const key = "pure-synthia.local.lessons.v1";
const catalog = new Map();
let memory, lessons, staged = [], lastWord;
const moves = () => Array.from(byId("moves").querySelectorAll("button"));
const nameOf = button => button.firstChild?.textContent?.trim();
function refresh() {
  const list = byId("action"), old = list.value;
  list.replaceChildren(new Option("No movement", ""));
  for (const button of moves()) list.add(new Option(nameOf(button), nameOf(button)));
  list.value = old || "";
}
refresh();
new MutationObserver(refresh).observe(byId("moves"), {childList:true});

// A letter address is only an index. Keep exact cues distinct even when addresses coincide.
function address(cue) {
  for (const c of cue) {
    const a = S.letters.letterState(c)?.candidateAddress;
    if (a) return a;
  }
  return S.addressing.addressForArcSec(0);
}
function rebuild(next, persist = true) {
  const index = new S.merged.AnticipatoryMemory();
  for (const [cue, item] of next) {
    if (!cue || typeof item.answer !== "string" || typeof item.move !== "string") throw Error("Invalid lesson");
    index.observe(address(cue), {cue, ...item});
  }
  if (persist) localStorage.setItem(key, JSON.stringify([...next]));
  memory = index;
  lessons = next;
  say("learned", lessons.size + " cues on this device");
}
let writable = true;
try { rebuild(new Map(JSON.parse(localStorage.getItem(key) || "[]")), false); }
catch {
  rebuild(new Map(), false);
  writable = false;
  say("learned", "Local storage unavailable or unreadable. Saving disabled to protect prior lessons.");
}
function save(next) {
  if (!writable) return false;
  try { rebuild(next); return true; }
  catch { say("learned", "Could not save. The previous lessons are unchanged."); return false; }
}
function pulse(cue, gate, resonance = 0.65) {
  const state = field.tick({activeGate:gate, resonance, inputKey:cue, changed:true});
  say("fieldState", "Tick " + state.tick + " · gate " + gate + " · " + cue.slice(0,70));
  return state;
}
document.addEventListener("synthia-word", ({detail:w}) => {
  const id = [w.frame,w.atMs,w.title.spoken].join("/");
  if (lastWord === id) return;
  lastWord = id;
  for (const gate of new Set([...w.gates, ...(w.title.gates || [])])) pulse(w.title.spoken, gate, Math.max(0, Math.min(1,w.strength)));
});
function entry(keys, gate, text) {
  for (const k of keys) {
    const cue = normalize(String(k));
    if (!cue) continue;
    if (!catalog.has(cue)) catalog.set(cue, []);
    catalog.get(cue).push({gate,text});
  }
}
document.addEventListener("synthia-library", async ({detail:{words,lines,keys,codons}}) => {
  try {
    const hd = await (await fetch("/assets/hd_constants.json")).json();
    for (const c of codons) {
      const g = c.gate, meta = hd.gatesMeta[g], h = words.hexes[g], k = keys[g];
      const t = words.talents[g] || [];
      entry([g,"gate "+g,meta.name,meta.keyword,h.title,h.pinyin,k.shadow,k.gift,k.siddhi,...t.slice(0,1)],g,[
        "Gate "+g+" · "+meta.name+" · "+meta.keyword,
        h.pinyin+" · "+h.title+" · "+h.judgement,
        k.shadow+" → "+k.gift+" → "+k.siddhi,
        k.dilemma+" · "+k.repressiveShadow+" / "+k.reactiveShadow, k.contemplationPrompt,
        c.codon+" · "+c.aminoAcid+" · "+c.codonRingName+" · "+c.godheadName,...t
      ].join("\n"));
      for (const l of lines[g]) {
        const id = g+"."+l.line;
        entry([id,"gate "+id,"gate "+g+" line "+l.line,l.title],g,
          id+" · "+l.title+"\nExaltation · "+l.exaltedPlanet+" · "+l.exaltedNote+
          "\nDetriment · "+l.detrimentPlanet+" · "+l.detrimentNote);
      }
    }
    for (const c of hd.channels) {
      const notes = words.channels[c.paddedId];
      entry([c.id,c.paddedId,c.gates.join("-"),[...c.gates].reverse().join("-"),c.name,"channel "+c.id],
        c.gates[0],[c.id+" · "+c.name,c.userLine,notes.expressions,"Misuse · "+notes.misuses,notes.practices].filter(Boolean).join("\n"));
    }
    for (const tr of words.trigrams) entry([tr.pinyin,tr.name,"trigram "+tr.bits],null,Object.values(tr).join(" · "));
    for (const [name,note] of Object.entries(words.authority)) entry([name+" authority"],null,note);
    say("libraryState", codons.length+" gates · "+Object.values(lines).flat().length+" lines · "+hd.channels.length+" channels · "+Object.keys(keys).length+" Gene Keys");
  } catch { say("libraryState","Could not load the complete chart vocabulary. Reopen the agent to retry."); }
});
function recall(text, act = false) {
  const cue = normalize(text);
  if (!cue) return;
  const a = address(cue);
  const item = lessons.has(cue) && memory.recall(a).find(p => p.data.cue === cue)?.data;
  const hits = catalog.get(cue) || catalog.get(cue.replace(/^(what is|tell me about|explain) /,"")) || [];
  pulse(cue,hits[0]?.gate ?? a.gate,item?.confidence ?? 0.65);
  say("answer", [item?.answer && "Remembered · "+item.answer,...hits.map(h=>h.text)].filter(Boolean).join("\n\n") ||
    (item?.move ? "Movement · "+item.move : "No matching lesson or chart entry yet."));
  say("motion","");
  if (act && (item?.answer || hits.length)) {
    const turn = document.createElement("div");
    turn.className = "turn friend";
    turn.textContent = "Recall · " + byId("answer").textContent;
    const talk = byId("talk");
    talk.append(turn);
    talk.scrollTop = talk.scrollHeight;
  }
  if (!act || !item?.move) return;
  const available = moves().filter(b => nameOf(b) === item.move);
  if (available.length !== 1 || byId("live").textContent.includes("PAUSED")) {
    say("motion","Movement unavailable, ambiguous or paused · "+item.move); return;
  }
  available[0].click();
  say("motion","Requested · "+item.move);
  setTimeout(() => {
    const observed = byId("doing").textContent;
    const active = moves().some(b => nameOf(b) === item.move && b.classList.contains("on"));
    const confirmed = active || observed === "trying: "+item.move;
    pulse(observed,a.gate,confirmed ? 1 : 0.2);
    say("motion",(confirmed ? "Practicing" : "Start unconfirmed")+" · "+observed+" · "+byId("strain").textContent);
  },650);
}
const current = () => normalize(byId("cue").value);
byId("recall").onclick = () => recall(current());
byId("cue").onkeydown = e => { if (e.key === "Enter") recall(current()); };
byId("teach").onclick = () => {
  const cue = current(), answer = byId("lesson").value.trim(), move = byId("action").value;
  if (!cue || !(answer || move)) return say("learned","Enter a cue and an answer or movement.");
  const old = lessons.get(cue);
  const evidenceCount = old?.answer === answer && old.move === move ? old.evidenceCount+1 : 1;
  const record = {answer,move,evidenceCount,confidence:evidenceCount/(1+evidenceCount)};
  if (save(new Map(lessons).set(cue,record))) {
    byId("lesson").value = byId("action").value = "";
    recall(cue);
  }
};
byId("forgetCue").onclick = () => {
  const next = new Map(lessons);
  if (next.delete(current()) && save(next)) recall(current());
};
// Only new human turns trigger motion. Never run imported data, agent replies or chart words.
new MutationObserver(changes => {
  for (const change of changes) for (const n of change.addedNodes) {
    if (n.matches?.(".turn.you")) recall(n.textContent,true);
  }
}).observe(byId("talk"), {childList:true});
byId("history").onchange = async e => {
  const file = e.target.files[0];
  staged = [];
  byId("mapping").hidden = true;
  byId("restoreMoves").checked = false;
  if (!file) return;
  try {
    if (file.size > 8000000) throw Error("Choose a file under 8 MB.");
    const rows = (await file.text()).split(/\r?\n/).filter(s=>s.trim()).map(s=>JSON.parse(s));
    const fields = [...new Set(rows.flatMap(r=>Object.keys(r).filter(k=>typeof r[k] === "string")))];
    if (fields.length < 2) throw Error("Two text fields per pair are required. Nothing imported.");
    for (const id of ["from","to"]) byId(id).replaceChildren(...fields.map(k=>new Option(k,k)));
    byId("to").selectedIndex = 1;
    staged = rows;
    byId("mapping").hidden = false;
    say("importStatus",rows.length+" records. Check cue and answer fields before import.");
  } catch (err) { say("importStatus",err.message); }
};
byId("applyHistory").onclick = () => {
  const a = byId("from").value, b = byId("to").value;
  if (a === b || !staged.length) return say("importStatus","Select two different text fields.");
  const next = new Map(lessons);
  for (const r of staged) {
    if (typeof r[a] !== "string" || typeof r[b] !== "string") continue;
    const cue = normalize(r[a]), answer = r[b].trim();
    const move = byId("restoreMoves").checked && typeof r.move === "string" ? r.move.trim() : "";
    if (!cue || !(answer || move) || next.has(cue) || cue.length>300 || answer.length>2000) continue;
    const evidenceCount = Number.isSafeInteger(r.evidenceCount) && r.evidenceCount > 0 ? r.evidenceCount : 1;
    next.set(cue,{answer,move,confidence:evidenceCount/(1+evidenceCount),evidenceCount});
  }
  const n = next.size-lessons.size;
  if (save(next)) {
    say("importStatus",n+" added · "+(staged.length-n)+" skipped or duplicate");
    staged = []; byId("mapping").hidden = true; byId("history").value = "";
  }
};
byId("saveLessons").onclick = () => {
  const link = document.createElement("a");
  const rows = [...lessons].map(([cue,item])=>JSON.stringify({cue,...item}));
  link.href = URL.createObjectURL(new Blob([rows.join("\n")],{type:"application/x-ndjson"}));
  link.download = "cynthia-lessons.jsonl"; link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
