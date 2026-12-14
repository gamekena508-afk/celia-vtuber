/* Inspector CLI V03: read-only observability, no capture or model calls. */
(function(root){
"use strict";
const KEY="celia-inspector-v03", LIMIT=3000, AUTO_COUNT=6, AUTO_MS=15000;
function autoOpen(e,latest,now){return e._origin!=="history"&&latest.includes(e._id)&&now-e._receivedAt<AUTO_MS}
function read(k,f){try{return JSON.parse(root.localStorage.getItem(KEY+":"+k))??f}catch(_){return f}}
function write(k,v){try{root.localStorage.setItem(KEY+":"+k,JSON.stringify(v))}catch(_){}}
function safe(value,depth=0){
 if(depth>16)return "[limite de profundidade]";
 if(Array.isArray(value))return value.map(x=>safe(x,depth+1));
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,(/^(prompt_tokens|completion_tokens|cached_tokens|estimated_prompt_tokens|estimated_completion_tokens)$/.test(k)&&Number.isSafeInteger(v)&&v>=0)?v:/password|secret|token|api.?key|authorization|cookie|credential/i.test(k)?"[oculto]":safe(v,depth+1)]));
 if(typeof value==="string")return value.replace(/Bearer\s+[^\s]+|sk-[A-Za-z0-9_-]{12,}/gi,"[oculto]");
 return value;
}
function group(e){return String(e.node_id||e.kind||"system").split(".")[0].toUpperCase()}
function level(e){return /error|fail|exception|timeout/i.test(String(e.status)+" "+String(e.kind))?"error":/discard|stale|reject|unavailable|warn|cancel/i.test(String(e.status)+" "+String(e.kind))?"warn":/ok|success|completed/i.test(String(e.status))?"ok":"info"}
function time(e){let t=e.timestamp; if(typeof t==="number"&&t<1e12)t*=1000;const d=new Date(t??Date.now());return Number.isNaN(d.getTime())?String(t):d.toLocaleTimeString("pt-BR",{hour12:false})+"."+String(d.getMilliseconds()).padStart(3,"0")}
if(typeof module!=="undefined"&&module.exports)module.exports={safe,group,level,time,autoOpen,AUTO_COUNT,AUTO_MS};
if(!root.document)return;
const doc=root.document;
let records=[],seq=0,discarded=0,stream=null,host=null,panel=null,list=null,status=null,count=null,filter=null,search=null,follow=true,connected=false,started=false,renderPending=false,manualState=new Map(), serial=0, expiryTimer=null;
const rows=new Map(), modules=new Set(), byId=new Map();let streamId="";let renderedSerial=0,lastQuery=null,lastFilter=null,lastView=null,autoIds=new Set();let view=null,lost=0,duplicates=0;
let closed=read("closed",root.innerWidth<1000),width=read("width",340);
function el(tag,cls,txt){const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(text,title,fn){const b=el("button","ci-button",text);b.type="button";b.title=title;b.setAttribute("aria-label",title);b.addEventListener("click",fn);return b}
function setLayout(){const w=closed?24:Math.max(240,Math.min(620,width,Math.floor(root.innerWidth*.42)));doc.documentElement.style.setProperty("--celia-inspector-width",w+"px");if(host){host.classList.toggle("ci-closed",closed);host.style.width=w+"px";host.style.flexBasis=w+"px"}if(panel){panel.hidden=closed;const b=host.querySelector(".ci-toggle");b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="'+(closed?'15 18 9 12 15 6':'9 18 15 12 9 6')+'"></polyline></svg>';b.setAttribute("aria-expanded",String(!closed));b.title=closed?"Abrir Inspector CLI":"Recolher Inspector CLI"}root.dispatchEvent(new Event("celia-layout-change"))}
function add(e,backend=false,origin="live"){if(!e||typeof e!=="object")return;if(backend){if(typeof e.sequence!=="number")return;if(e.sequence<=seq){duplicates++;schedule();return}if(origin!=="history"&&e.sequence>seq+1){const missing=e.sequence-seq-1;lost+=missing;add({node_id:"inspector.connection",kind:"TRACE_EVENT_LOST",status:"warn",timestamp:Date.now(),metadata:{expected_sequence:seq+1,received_sequence:e.sequence,missing_count:missing}})}seq=e.sequence}const rec=safe(e);rec._origin=origin;rec._id=++serial;rec._receivedAt=Date.now();records.push(rec);byId.set(rec._id,rec);modules.add(group(rec));if(records.length>LIMIT){const old=records.shift();manualState.delete(old._id);byId.delete(old._id);rows.get(old._id)?.remove();rows.delete(old._id);discarded++}schedule();armExpiry()}
function armExpiry(){clearTimeout(expiryTimer);const now=Date.now();const next=records.slice(-AUTO_COUNT).filter(e=>!manualState.has(e._id)&&e._receivedAt+AUTO_MS>now).map(e=>e._receivedAt+AUTO_MS-now);if(next.length)expiryTimer=setTimeout(()=>{schedule();armExpiry()},Math.min(...next)+10)}
function schedule(){if(renderPending)return;renderPending=true;root.setTimeout(()=>{renderPending=false;render()},0)}
function setFollow(value){follow=value;const b=host?.querySelector('.ci-pause');if(b){b.textContent=follow?'Ⅱ':'▶';b.title=follow?'Pausar rolagem':'Retomar rolagem';b.setAttribute('aria-label',b.title)}}
function makeRow(e){
 const d=el("details","ci-event ci-"+level(e));d.dataset.eventId=String(e._id);
 const dur=typeof e.duration_ms==="number"?" · "+Math.round(e.duration_ms)+"ms":"";
 const kind=e.kind&&e.kind!==e.node_id?" · "+e.kind:"";
 const s=el("summary","",time(e)+" ["+(e._origin==="history"?"HIST":"LIVE")+"] ["+group(e)+"] "+(e.node_id||"evento")+kind+" "+(e.status||"")+dur);
 d.append(s);s.title="Clique para expandir ou recolher este evento";
 s.addEventListener("click",ev=>{ev.preventDefault();const next=!d.open;manualState.set(e._id,next);d.open=next;if(next)detail(d,e);setFollow(false);armExpiry()});
 return d;
}
function render(){
 if(!list||!host?.isConnected)return;
 count.textContent=(follow?"AO VIVO":"ROLAGEM PAUSADA")+" · "+records.length+" eventos"+(discarded?" · "+discarded+" antigos fora do buffer":"")+(lost?" · "+lost+" perdidos":"")+(duplicates?" · "+duplicates+" duplicados":"");if(closed)return;
 const query=search.value.toLowerCase(), current=filter.value, groups=[...modules].sort();
 if(groups.join("|")!==Array.from(filter.options).slice(1).map(x=>x.value).join("|")){filter.replaceChildren(new Option("Todos",""),...groups.map(g=>new Option(g,g)));filter.value=groups.includes(current)?current:""}
 const selected=filter.value, selectedView=view?.value||"", changed=lastQuery!==query||lastFilter!==selected||lastView!==selectedView;
 const recent=records.slice(-AUTO_COUNT), latest=recent.map(e=>e._id), now=Date.now();
 const currentAuto=new Set(recent.filter(e=>autoOpen(e,latest,now)).map(e=>e._id));
 const update=new Set([...autoIds,...currentAuto]);
 const anchor=follow?null:doc.elementFromPoint(list.getBoundingClientRect().left+8,list.getBoundingClientRect().top+4)?.closest(".ci-event");
 const anchorOffset=anchor?anchor.offsetTop-list.scrollTop:0;
 const fragment=doc.createDocumentFragment();
 const freshCount=Math.min(records.length,Math.max(0,serial-renderedSerial));
 const candidates=changed?records:[...new Map([...records.slice(records.length-freshCount),...Array.from(update,id=>byId.get(id)).filter(Boolean)].map(e=>[e._id,e])).values()].sort((a,b)=>a._id-b._id);
 for(const e of candidates){
   let d=rows.get(e._id);
   const visible=(!selectedView||e._origin===selectedView)&&(!selected||group(e)===selected)&&(!query||JSON.stringify(e).toLowerCase().includes(query));
   if(!d&&visible){d=makeRow(e);rows.set(e._id,d);fragment.append(d)}
   if(!d)continue;
   d.hidden=!visible;
   const open=manualState.has(e._id)?manualState.get(e._id):currentAuto.has(e._id);
   if(d.open!==open)d.open=open;
   if(open&&visible)detail(d,e);
 }
 if(changed){ // preserve DOM instances; restore chronological order on filter change
   for(const e of records){const d=rows.get(e._id);if(d)fragment.append(d)}
 }
 list.append(fragment);renderedSerial=serial;lastQuery=query;lastFilter=selected;lastView=selectedView;autoIds=currentAuto;
 if(follow)list.scrollTop=list.scrollHeight;
 else if(anchor?.isConnected&&!anchor.hidden)list.scrollTop=anchor.offsetTop-anchorOffset;
}
function detail(d,e){if(d.querySelector("pre"))return;const copy={...e,metadata:{...e.metadata}};delete copy._id;delete copy._receivedAt;const image=e.metadata?.image_data_url;if(typeof image==="string")copy.metadata.image_data_url="[imagem exibida acima, quando disponível]";if(typeof image==="string"&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)){const img=el("img","ci-frame");img.src=image;img.alt="Frame fornecido pelo evento";d.append(img)}else if(group(e)==="VISION")d.append(el("small","","Frame não disponibilizado por este evento."));const pre=el("pre","",JSON.stringify(copy,null,2));d.append(pre)}
function setStatus(s){connected=s==="LIVE";if(status){status.textContent=s;status.dataset.live=String(connected)}}
let retryTimer=null, retries=0;
function ingestSnapshot(d){if(d.available===false)throw Error("Observabilidade indisponível");streamId=d.stream_id||"";const events=(d.events||[]).sort((a,b)=>a.sequence-b.sequence);for(const e of events)add(e,true,"history")}
async function connect(){if(started)return;started=true;setStatus("Conectando");try{const r=await fetch("/debug/observability/snapshot",{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);ingestSnapshot(await r.json())}catch(e){add({kind:"client_error",node_id:"inspector.connection",status:"error",metadata:{message:String(e)}})}openStream()}
function openStream(){
 clearTimeout(retryTimer);stream?.close();const conn=new EventSource("/debug/observability/events?after="+seq+"&stream_id="+encodeURIComponent(streamId));stream=conn;
 conn.onopen=()=>{if(stream!==conn)return;retries=0;setStatus("LIVE")};
 conn.addEventListener("stream-ready",e=>{if(stream!==conn)return;try{const info=JSON.parse(e.data);if(streamId&&info.stream_id!==streamId){seq=0;add({node_id:"inspector.connection",kind:"stream_reset",status:"warn",metadata:{reason:"backend reiniciado; nova sequência"}})}else if(Number.isFinite(info.after)&&info.after<seq){seq=info.after}streamId=info.stream_id||""}catch(_){} });
 conn.addEventListener("trace",e=>{if(stream!==conn)return;try{add(JSON.parse(e.data),true)}catch(err){add({kind:"client_error",node_id:"inspector.decode",status:"error",metadata:{message:String(err)}})}});
 conn.onerror=()=>{if(stream!==conn)return;conn.close();setStatus("Reconectando");retryTimer=setTimeout(openStream,Math.min(5000,500*2**Math.min(retries++,4)))};
}
function exportRecords(){const blob=new Blob([JSON.stringify(records.map(({_id,_receivedAt,...e})=>e),null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=el("a");a.href=url;a.download="celia-inspector.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function mount(node){if(!node)return;host=node;host.className="celia-inspector-host";const toggle=button("›","Recolher Inspector CLI",()=>{closed=!closed;write("closed",closed);setLayout();schedule()});toggle.classList.add("ci-toggle");panel=el("section","ci-panel");const header=el("header","ci-header");header.append(el("strong","","›_ Inspector CLI"));status=el("span","ci-status",connected?"LIVE":"Conectando");header.append(status);const tools=el("div","ci-tools");search=el("input","");search.type="search";search.placeholder="Buscar eventos";search.setAttribute("aria-label","Buscar eventos");search.addEventListener("input",schedule);filter=el("select","");filter.setAttribute("aria-label","Filtrar módulo");filter.append(new Option("Todos",""));filter.addEventListener("change",schedule);const pause=button("Ⅱ","Pausar rolagem",()=>{setFollow(!follow);schedule()});const copy=button("⧉","Copiar logs",async()=>{try{await navigator.clipboard.writeText(JSON.stringify(records,null,2));copy.textContent="✓"}catch(_){copy.textContent="!"}});pause.classList.add('ci-pause');view=el("select","");view.setAttribute("aria-label","Histórico ou ao vivo");view.append(new Option("Todos os eventos",""),new Option("Ao vivo","live"),new Option("Histórico","history"));view.addEventListener("change",schedule);tools.append(search,filter,view,pause,copy,button("↓","Exportar buffer JSON",exportRecords),button("⇩","Exportar sessão do servidor JSON",()=>{const a=el("a");a.href="/debug/observability/export";a.download="celia-inspector-session.json";a.click()}));list=el("div","ci-list");rows.clear();renderedSerial=0;lastQuery=null;lastFilter=null;list.addEventListener("wheel",e=>{if(e.deltaY<0)setFollow(false)},{passive:true});list.setAttribute("aria-label","Eventos de observabilidade");count=el("footer","ci-count");panel.append(header,tools,el('div','ci-auto-hint','Auto: 6 recentes · 15s · clique na linha para manter aberto/fechar'),list,count);const resize=el("div","ci-resize");resize.addEventListener("pointerdown",e=>{e.preventDefault();resize.setPointerCapture(e.pointerId);const x=e.clientX,start=width;const move=ev=>{width=Math.max(240,Math.min(620,start+x-ev.clientX));setLayout()};const end=()=>{write("width",width);resize.removeEventListener("pointermove",move);resize.removeEventListener("pointerup",end);resize.removeEventListener("pointercancel",end)};resize.addEventListener("pointermove",move);resize.addEventListener("pointerup",end);resize.addEventListener("pointercancel",end)});host.replaceChildren(toggle,resize,panel);setLayout();schedule();connect()}
root.celiaInspector={mount,read,write,add,estado:()=>({events:records.length,sequence:seq,connected,closed,discarded,lost,duplicates})};
root.addEventListener("resize",setLayout);
root.addEventListener("celia-audio-lifecycle",e=>{if(started&&e.detail?.event)add({node_id:"audio.browser",kind:e.detail.event,status:/DROPPED|CANCELLED/.test(e.detail.event)?"error":/DEFERRED|OBSERVER|HOLD_EXCESSIVE/.test(e.detail.event)||e.detail.wave?.state==="zero_sampled"||e.detail.reason==="player_muted_or_zero_volume"?"warn":"ok",timestamp:e.detail.timestamp,metadata:{speech_id:e.detail.speech_id,turn_id:e.detail.turn_id,phrase_index:e.detail.phrase_index,reason:e.detail.reason,hold_ms:e.detail.hold_ms,media:e.detail.media,wave:e.detail.wave}})});
root.addEventListener("celia-emotion",e=>{if(started&&typeof e.detail?.emotion==="string")add({node_id:"emotion.state",kind:"client_event",status:"ok",timestamp:Date.now(),metadata:{emotion:e.detail.emotion}})});
root.addEventListener("error",e=>{if(started&&e.message)add({node_id:"frontend.error",kind:"error",status:"error",timestamp:Date.now(),metadata:{message:e.message,stack:e.error?.stack}})});
root.addEventListener("unhandledrejection",e=>{if(started)add({node_id:"frontend.promise",kind:"error",status:"error",timestamp:Date.now(),metadata:{message:String(e.reason),stack:e.reason?.stack}})});
})(typeof window!=="undefined"?window:globalThis);
