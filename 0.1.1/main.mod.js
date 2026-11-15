import { PolyMod, MixinType, SettingType } from "https://cdn.polymodloader.com/cb/PolyTrackMods/PolyModLoader/0.6.3/PolyTypes.js";
const TAS_BASE_DEFAULT = "https://taslb.jadestone.dev";
const TAS_EDITOR_DEFAULT = "https://harryli1371.github.io/tas-editor";
let CFG = null;
const INSTALL = () => {
  if (window.__tasInstalled) return;
  window.__tasInstalled = true;
  window.__tasMode = false;
  const ls = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const sameHost = (a, b) => { try { return new URL(a).host === new URL(b).host && new URL(a).protocol === "https:"; } catch (e) { return false; } };
  const base = ls("tasBase"), ebase = ls("tasEditorBase");
  CFG = Object.freeze({ base: base && sameHost(base, TAS_BASE_DEFAULT) ? base : TAS_BASE_DEFAULT, editorBase: ebase && sameHost(ebase, TAS_EDITOR_DEFAULT) ? ebase : TAS_EDITOR_DEFAULT });
  const redirect = (u) => {
    if (!window.__tasMode || typeof u !== "string") return u;
    const m = /^https:\/\/vps\.kodub\.com\/(v\d+)\/(leaderboard|recordings)\?(.*)$/.exec(u);
    return m ? CFG.base + "/" + m[1] + "/" + m[2] + "?" + m[3] : u;
  };
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) { return open.call(this, method, redirect(String(url)), ...rest); };
  const f = window.fetch;
  window.fetch = function (input, init) {
    if (typeof input === "string") input = redirect(input);
    else if (input && input.url && window.__tasMode) { const r = redirect(input.url); if (r !== input.url) input = new Request(r, input); }
    return f.call(this, input, init);
  };
  const addButton = () => {
    const ov = document.querySelector(".leaderboard-ui > .button-wrapper > .button.only-verified:not(.tas-toggle)");
    if (!ov || ov.parentNode.querySelector(".tas-toggle")) return;
    const b = document.createElement("button");
    b.className = "button only-verified tas-toggle" + (window.__tasMode ? "" : " disabled");
    b.textContent = "Show TAS";
    b.addEventListener("click", () => {
      window.__tasMode = !window.__tasMode;
      b.classList.toggle("disabled", !window.__tasMode);
      ov.click(); ov.click();
    });
    ov.parentNode.appendChild(b);
  };
  new MutationObserver(addButton).observe(document.documentElement, { childList: true, subtree: true });
};
const EDITOR = "(()=>{let ui=null,ready=!1,open=!1,waiting=!1,nt=null;const note=(t,bad)=>{let n=document.getElementById('tas-note');if(!n){n=document.createElement('div');n.id='tas-note';n.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:100000;padding:8px 14px;border-radius:6px;font:14px sans-serif;color:#fff;max-width:80vw;pointer-events:none';document.body.appendChild(n)}n.style.background=bad?'#8a2f2f':'#2a6a3c';n.textContent=t;n.style.display='block';clearTimeout(nt);nt=setTimeout(()=>{n.style.display='none'},9000)};const ed=()=>window.__tasEditorBase||window.__tasBase;const base=()=>{try{return new URL(ed()).origin}catch(_){return null}};const post=m=>{try{ui.f.contentWindow.postMessage(m,base())}catch(_){}};const mk=()=>{const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:99999;display:none;background:#14161a';const f=document.createElement('iframe');f.style.cssText='width:100%;height:100%;border:0';f.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');w.append(f);document.body.appendChild(w);return{w,f}};const sendTrack=async()=>{const p=window.__tasPage;let m;if(!p)m={error:'Open a track in the game first (the TAS editor works on the track you have open).'};else if(p.cat!=='custom')m={error:'The TAS editor only works on custom tracks (Custom tracks tab). This is not one.'};else try{const t=await p.getTrack();m={code:t.toExportString(p.meta),name:p.meta&&p.meta.name}}catch(e){m={error:'Could not read the track: '+e.message}}m.tasEditor='track';post(m)};const show=()=>{ui=ui||mk();open=!0;ui.w.style.display='block';if(!ui.f.src)ui.f.src=ed()+'/editor';else if(ready)sendTrack();setTimeout(()=>{try{ui.f.contentWindow.focus()}catch(_){}},50)};const hide=()=>{open=!1;if(ui)ui.w.style.display='none';try{document.activeElement&&document.activeElement.blur()}catch(_){}window.focus()};const tog=()=>{if(!open)return show();if(waiting){waiting=!1;hide();note('TAS: closed without running (editor did not answer).',1);return}if(ready){waiting=!0;note('TAS: asking the editor for your inputs \u2026 (press E again to cancel)');post({tasEditor:'requestClose'});setTimeout(()=>{if(open&&waiting){waiting=!1;hide();note('TAS: the editor did not answer in 90 s, nothing was started.',1)}},9e4)}else{hide();note('TAS: the editor panel was not ready, nothing was started.',1)}};window.__tasToggle=tog;addEventListener('keydown',e=>{if(window.__tasKeyOff||e.code!=='KeyE'||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target||{};if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)return;tog();e.preventDefault()},true);addEventListener('message',e=>{if(!ui||e.source!==ui.f.contentWindow||e.origin!==base()||!e.data)return;const d=e.data;if(d.tasEditor==='ready'){ready=!0;if(open)sendTrack()}else if(d.tasEditor==='close'){waiting=!1;hide();if(!d.ghost)note(d.error?'TAS: '+String(d.error).slice(0,140):'TAS: the editor had no inputs to send.',1);else if(!window.__tasPage||!window.__tasRec)note('TAS: open a track page in the game first, then press E.',1);if(d.ghost&&typeof d.ghost==='string'&&d.ghost.length<2e6&&window.__tasPage&&window.__tasRec){try{const r=window.__tasPage.start(d.ghost,Math.max(1,Math.floor(Number(d.frames)||0)));if(r==='ok'){window.__tasLast={ghost:d.ghost,frames:Math.max(1,Math.floor(Number(d.frames)||0)),finished:!!d.finished,track:window.__tasPage.id,cat:window.__tasPage.cat};dispatchEvent(new Event('tas-last'))}if(r==='ok')note('TAS ghost '+d.ghost.slice(0,6)+' started ('+Math.floor(Number(d.frames)||0)+' frames'+(d.finished?'':', does NOT finish in the simulator')+'). Press a key to start.',!d.finished);else note('TAS: '+r,1)}catch(x){console.error('[TAS]',x)}}}})})();";
const PAGE_SNIPPET = `window.__tasPage={cat:d,id:u,meta:l,getTrack:async()=>h instanceof Function?await h():h,profile:()=>{const p=i.getCurrentUserProfile();return{nickname:p.nickname,countryCode:p.countryCode,carStyle:p.carStyle.serialize()}},start:(gh,fr)=>{console.info("[TAS] starting a race with ghost",gh.slice(0,6),"bytes",gh.length,"frames",fr);const rec=window.__tasRec&&window.__tasRec.deserialize(gh);if(!rec)return"bad ghost string";const pr=i.getCurrentUserProfile();y([{recording:rec,carStyle:pr.carStyle,nickname:"TAS "+gh.slice(0,6),time:new window.__tasTime(fr),isSelf:!1}]);return"ok"}};`;
export let polyMod = new (class extends PolyMod {
  preInit = (pml) => {
    pml.registerGlobalMixin({ type: MixinType.INSERT, token: 'const U = document.createElement("button");', func: PAGE_SNIPPET });
    pml.registerGlobalMixin({ type: MixinType.INSERT, token: "getLeaderboard(e, t, n, i, r) {", func: "window.__tasRec=ie.A;window.__tasTime=xt.A;window.__tasTrackId=t;" });
    pml.registerGlobalMixin({ type: MixinType.INSERT, token: "getRecordings(e) {", func: "window.__tasMode&&(this.determinismState=Mo.Ok);" });
  };
  init = (pml) => {
    INSTALL();
    window.__tasKeyOff = true;
    (0, eval)(EDITOR.split("window.__tasEditorBase||window.__tasBase").join(JSON.stringify(CFG.editorBase)));
    pml.registerBindCategory("TAS");
    pml.registerKeybind("Open / close TAS editor", "tas_editor_toggle", "keydown", "KeyE", undefined, (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target || {};
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable) return;
      if (window.__tasToggle) { window.__tasToggle(); e.preventDefault(); }
    });
  };
})();