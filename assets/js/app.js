const $ = (id) => document.getElementById(id);
const state = { listening:false, waitingForCommand:false, recognition:null, voices:[], selectedVoice:null, rate:1, speechEnabled:true, wakeEnabled:true, restarting:false, speaking:false, remoteAudio:null, remoteAudioUrl:null, chatHistory:[] };

function addMessage(who, text, link=null) {
  const row=document.createElement("article"); row.className="message "+(who==="Vos"?"user":"assistant");
  const avatar=document.createElement("div"); avatar.className="avatar"; avatar.textContent=who==="Vos"?"E":"S";
  const body=document.createElement("div"); const name=document.createElement("span"); name.className="message-name"; name.textContent=who.toUpperCase()+" ";
  const stamp=document.createElement("small"); stamp.textContent=new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"}); name.append(stamp);
  const p=document.createElement("p"); p.textContent=text; body.append(name,p);
  if(link){const a=document.createElement("a");a.href=link;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Abrir enlace";p.append(document.createTextNode(" "),a);}
  row.append(avatar,body); $("messages").append(row); $("messages").scrollTop=$("messages").scrollHeight;
}
function normalize(s){return s.toLocaleLowerCase("es-AR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[¿?¡!.,;:]/g," ").replace(/\s+/g," ").trim();}
async function speak(text){
  if(!state.speechEnabled)return;
  if("speechSynthesis"in window)window.speechSynthesis.cancel();
  state.speaking=true;
  if(state.recognition&&state.listening){try{state.recognition.stop();}catch{}}
  const finish=()=>{
    state.speaking=false;
    if(state.listening&&state.recognition){
      setTimeout(()=>{if(state.listening&&!state.speaking&&state.recognition){try{state.recognition.start();}catch{}}},450);
    }
  };
  const cfg=getBackendConfig();
  if(cfg.url&&cfg.token){
    try{
      const response=await fetch(cfg.url+"/api/voice",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+cfg.token},body:JSON.stringify({text:String(text).slice(0,1200),speed:state.rate})});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const blob=await response.blob();
      if(!blob.type.includes("audio"))throw new Error("Respuesta de audio inválida");
      const audioUrl=URL.createObjectURL(blob);
      const audio=new Audio(audioUrl);state.remoteAudio=audio;state.remoteAudioUrl=audioUrl;
      const cleanup=()=>{URL.revokeObjectURL(audioUrl);state.remoteAudio=null;state.remoteAudioUrl=null;finish();};
      audio.onended=cleanup;audio.onerror=cleanup;
      await audio.play();
      return;
    }catch{
      if(state.remoteAudio){state.remoteAudio.pause();state.remoteAudio=null;}
      if(state.remoteAudioUrl){URL.revokeObjectURL(state.remoteAudioUrl);state.remoteAudioUrl=null;}
      addMessage("SHARBIS","No pude generar audio con ElevenLabs. Voy a intentar con la voz disponible en el navegador.");
    }
  }
  if(!("speechSynthesis"in window)){finish();return;}
  const utterance=new SpeechSynthesisUtterance(text);utterance.lang="es-AR";utterance.rate=state.rate;
  if(state.selectedVoice)utterance.voice=state.selectedVoice;
  utterance.onend=finish;utterance.onerror=finish;
  window.speechSynthesis.speak(utterance);
}
function reply(text,link=null){state.chatHistory.push({role:"assistant",content:text});state.chatHistory=state.chatHistory.slice(-12);addMessage("SHARBIS",text,link);speak(text);}
function openUrl(url){window.open(url,"_blank","noopener,noreferrer");}
async function wikipedia(query){
  const url="https://es.wikipedia.org/w/api.php?action=query&generator=search&gsrlimit=1&prop=extracts&exintro&explaintext&exsentences=3&format=json&origin=*&gsrsearch="+encodeURIComponent(query);
  const response=await fetch(url);if(!response.ok)throw new Error("Wikipedia no respondió");
  const data=await response.json();const page=Object.values(data.query?.pages||{})[0];
  return page?.extract?{text:page.extract,url:"https://es.wikipedia.org/?curid="+page.pageid}:null;
}
async function handleCommand(raw,fromVoice=false){
  if(!raw.trim())return;
  addMessage("Vos",raw);
  state.chatHistory.push({role:"user",content:raw});state.chatHistory=state.chatHistory.slice(-12);
  const q=normalize(raw).replace(/^sharbis\s*/,"").trim();
  if(!q){reply("Te escucho. ¿Qué necesitás?");return;}
  if(q==="fuentes"||q==="que fuentes usas"||q==="mostrame las fuentes"){reply("Tengo un registro inicial de fuentes oficiales, científicas, meteorológicas y de referencia. Te lo muestro en el panel de conocimiento.");$("sourceRegistry").scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(q==="permisos"||q==="que permisos tenes"||q==="privacidad"){reply("El micrófono requiere tu permiso. No tengo acceso a archivos ni comandos de tu PC desde esta página. La memoria está desactivada y ElevenLabs todavía espera una conexión segura.");$("settingsPanel").hidden=false;$("settingsPanel").scrollIntoView({behavior:"smooth",block:"center"});return;}
  if(/^(hola|buen dia|buenas tardes|buenas noches)$/.test(q)){reply("Hola. Estoy conectado y listo para ayudarte.");return;}
  if(q.includes("que hora")){reply("Son las "+new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"}));return;}
  if(q.includes("fecha")||q.includes("que dia")){reply("Hoy es "+new Date().toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));return;}
  if(/(abr[ií]|abre|abrime)\s+(youtube|you tube)/.test(q)){reply("Abriendo YouTube.");openUrl("https://www.youtube.com");return;}
  if(/(abr[ií]|abre|abrime)\s+google/.test(q)){reply("Abriendo Google.");openUrl("https://www.google.com");return;}
  if(/(abr[ií]|abre|abrime)\s+chatgpt/.test(q)){reply("Abriendo ChatGPT en una pestaña nueva. Esta página todavía no está conectada a una cuenta de inteligencia artificial.");openUrl("https://chatgpt.com");return;}
  const search=q.match(/(?:busca|buscame|buscar)\s+(?:en\s+)?(youtube|you tube|google)\s+(.+)/);
  if(search){const engine=search[1].startsWith("you")?"youtube":"google";const term=search[2];const url=engine==="youtube"?"https://www.youtube.com/results?search_query=":"https://www.google.com/search?q=";reply("Buscando "+term+" en "+engine+".");openUrl(url+encodeURIComponent(term));return;}
  if(q.startsWith("busca ")||q.startsWith("buscar ")){const term=q.replace(/^buscar?\s+/,"");reply("Voy a buscar "+term+" en Google.");openUrl("https://www.google.com/search?q="+encodeURIComponent(term));return;}
  const lookup=q.replace(/^(quien es|quien fue|que es|que significa|explicame|explica|investiga|informame sobre)\s+/,"").trim();
  if(lookup && (q.startsWith("quien es")||q.startsWith("quien fue")||q.startsWith("que es")||q.startsWith("que significa")||q.startsWith("explicame")||q.startsWith("explica"))){
    reply("Estoy consultando una fuente de conocimiento online...");
    try{const result=await wikipedia(lookup);if(result){reply("Según Wikipedia: "+result.text,result.url);}else{reply("No encontré una entrada clara. Puedo abrir una búsqueda web para ampliar.");openUrl("https://www.google.com/search?q="+encodeURIComponent(lookup));}}catch{reply("No pude consultar Wikipedia ahora. Te abro una búsqueda web.");openUrl("https://www.google.com/search?q="+encodeURIComponent(lookup));}return;
  }
  if(q.includes("clima")||q.includes("tiempo")){
    const match=q.match(/(?:en|de)\s+(.+)$/);
    const location=match?match[1].trim():"San Patricio del Chañar";
    const cfg=getBackendConfig();
    if(cfg.url&&cfg.token){
      try{
        const response=await fetch(cfg.url+"/api/weather",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+cfg.token},body:JSON.stringify({location})});
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(data.error||"Servicio no disponible");
        const summary=data.location+": "+data.conditions+", "+data.temperature+" °C; sensación "+data.feelsLike+" °C; humedad "+data.humidity+"%; viento "+data.wind+" km/h. Mínima "+data.min+" °C y máxima "+data.max+" °C; probabilidad de precipitación "+data.precipitationProbability+"%.";
        reply(summary,data.sourceUrl);return;
      }catch{addMessage("SHARBIS","No pude consultar el servicio meteorológico. Voy a abrir una búsqueda alternativa.");}
    }
    reply("Para el pronóstico actualizado de "+location+", abro una búsqueda web.");openUrl("https://www.google.com/search?q="+encodeURIComponent("clima "+location));return;
  }
  if(q.includes("noticias")){reply("Abro una búsqueda de noticias actualizadas.");openUrl("https://news.google.com/search?q="+encodeURIComponent(q));return;}
  const cfg=getBackendConfig();
  if(cfg.url&&cfg.token){
    try{
      const answer=await askBackendChat();
      reply(answer.text);
      if(answer.citations?.length){
        const sourceText="Fuentes consultadas: "+answer.citations.map(c=>c.title).join(" · ");
        addMessage("SHARBIS",sourceText,answer.citations[0].url);
      }
      return;
    }catch{
      addMessage("SHARBIS","No pude conectar con el cerebro online. Revisá la URL, el código de acceso y el estado del backend.");
    }
  }
  reply("Puedo ejecutar órdenes web y consultar Wikipedia, pero todavía no tengo conectado un motor de inteligencia artificial conversacional. Para responder con razonamiento abierto necesitamos integrar un proveedor de IA con una conexión segura. Por ahora puedo buscar tu consulta en Google.", "https://www.google.com/search?q="+encodeURIComponent(raw));
  openUrl("https://www.google.com/search?q="+encodeURIComponent(raw));
}
function getBackendConfig(){
  try{return {url:(localStorage.getItem("sharbis_backend_url")||"").replace(/\/$/,""),token:sessionStorage.getItem("sharbis_access_token")||""};}
  catch{return {url:"",token:""};}
}
async function askBackendChat(){
  const cfg=getBackendConfig();
  const response=await fetch(cfg.url+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+cfg.token},body:JSON.stringify({messages:state.chatHistory.slice(-12)})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Backend no disponible");
  return data;
}
async function loadElevenVoices(){
  const cfg=getBackendConfig(),status=$("elevenVoiceStatus"),select=$("elevenVoiceSelect");
  if(!cfg.url||!cfg.token){status.textContent="Primero conectá el backend privado.";return;}
  status.textContent="Consultando voces de tu cuenta...";
  try{
    const response=await fetch(cfg.url+"/api/voices",{headers:{"Authorization":"Bearer "+cfg.token}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"No se pudo consultar");
    select.replaceChildren();
    if(!data.voices?.length){select.add(new Option("No hay voces en español no predeterminadas",""));status.textContent="Agregá o guardá una voz en español en tu cuenta de ElevenLabs y volvé a consultar.";return;}
    data.voices.forEach(voice=>{
      const detail=[voice.accent,voice.gender,voice.category].filter(Boolean).join(" · ");
      select.add(new Option(voice.name+" · "+detail,voice.voice_id));
    });
    status.textContent=data.count+" voces encontradas. Elegí una y copiá su ID para configurarlo en el backend.";
  }catch(error){status.textContent="No pude listar las voces: "+String(error.message||"error").slice(0,120);}
}
async function copyElevenVoice(){
  const id=$("elevenVoiceSelect").value;
  if(!id){$("elevenVoiceStatus").textContent="Primero seleccioná una voz.";return;}
  try{await navigator.clipboard.writeText(id);$("elevenVoiceStatus").textContent="Voice ID copiado. Pegalo como ELEVENLABS_VOICE_ID en los secretos del backend y redeployá.";}
  catch{$("elevenVoiceStatus").textContent="El navegador no permitió copiar. Voice ID: "+id;}
}
async function connectBackend(){
  const url=$("backendUrl").value.trim().replace(/\/$/,"");
  const token=$("backendToken").value.trim();
  const status=$("backendStatus");
  if(!/^https:\/\//i.test(url)||!token){status.textContent="Ingresá una URL HTTPS y el código privado.";return;}
  try{localStorage.setItem("sharbis_backend_url",url);sessionStorage.setItem("sharbis_access_token",token);}
  catch{status.textContent="El navegador bloqueó el almacenamiento de sesión.";return;}
  status.textContent="Verificando servicios...";
  try{
    const response=await fetch(url+"/api/health",{headers:{"Authorization":"Bearer "+token}});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"No se pudo autenticar");
    status.textContent="Conectado · "+(data.voice?"ElevenLabs listo":data.voiceLibrary?"Biblioteca de voces disponible":"ElevenLabs pendiente")+" · "+(data.conversation?"IA lista":"IA pendiente");
    $("speechService").textContent=data.voice?"ElevenLabs conectado · navegador alternativo":"Voz del navegador · ElevenLabs sin configurar";
  }catch(error){status.textContent="No conectado: "+String(error.message||"revisá la URL y el código").slice(0,120);}
}
function populateVoices(){
  if(!("speechSynthesis" in window))return;
  state.voices=window.speechSynthesis.getVoices();
  const select=$("voiceSelect");select.innerHTML="";
  const spanish=state.voices.filter(v=>v.lang.toLowerCase().startsWith("es"));
  const list=spanish.length?spanish:state.voices;
  if(!list.length){select.add(new Option("Voces del navegador no disponibles",""));$("speechService").textContent="No se detectaron voces";return;}
  list.forEach((v)=>select.add(new Option(v.name+" · "+v.lang,v.voiceURI)));
  const preferred=list.find(v=>v.lang.toLowerCase()==="es-ar")||list.find(v=>v.lang.toLowerCase().startsWith("es"))||list[0];
  select.value=preferred.voiceURI;state.selectedVoice=preferred;
  $("speechService").textContent=spanish.length+" voz/ voces en español disponibles";
}
function setListening(on){
  state.listening=on;$("startButton").disabled=on;$("stopButton").disabled=!on;
  $("listenState").textContent=on?"ESCUCHA ACTIVA":"MICRÓFONO EN ESPERA";
  $("listenHint").textContent=on?"Decí “Sharbis” y luego tu orden.":"Activá el micrófono para iniciar la escucha por nombre.";
  document.querySelector(".console").classList.toggle("listening",on);
  $("voiceIndicator").classList.toggle("good",on);
  $("systemStatus").textContent=on?"ESCUCHA ACTIVA":"SISTEMA DISPONIBLE";
}
function startListening(){
  const API=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!API){reply("Este navegador no ofrece reconocimiento de voz compatible. Probá con Chrome o Edge actualizado.");return;}
  if(state.listening)return;
  const rec=new API();state.recognition=rec;rec.lang="es-AR";rec.continuous=true;rec.interimResults=false;rec.maxAlternatives=1;
  rec.onstart=()=>setListening(true);
  rec.onresult=(event)=>{for(let i=event.resultIndex;i<event.results.length;i++){if(!event.results[i].isFinal)continue;const said=event.results[i][0].transcript.trim();const clean=normalize(said);if(!clean)continue;
    if(!state.wakeEnabled){handleCommand(said,true);continue;}
    const wake=clean.match(/\b(sharbis|sharvis|charbis|charvis|jarvis)\b/);
    if(wake){const rest=clean.slice(wake.index+wake[0].length).trim();state.waitingForCommand=true;if(rest){state.waitingForCommand=false;handleCommand(rest,true);}else{reply("Te escucho.");}}
    else if(state.waitingForCommand){state.waitingForCommand=false;handleCommand(said,true);}
  }};
  rec.onerror=(event)=>{if(event.error==="not-allowed"||event.error==="service-not-allowed"){setListening(false);reply("El navegador no permitió usar el micrófono. Revisá los permisos del sitio.");}else if(event.error!=="no-speech"&&event.error!=="aborted"){addMessage("SHARBIS","Aviso del reconocimiento de voz: "+event.error);}};
  rec.onend=()=>{if(state.listening&&!state.speaking){state.restarting=true;setTimeout(()=>{if(state.listening&&!state.speaking){try{rec.start();}catch{setListening(false);}}},500);}else if(!state.listening){setListening(false);}};
  try{rec.start();}catch(e){reply("No pude iniciar el micrófono. Revisá los permisos y volvé a intentar.");}
}
function stopListening(){setListening(false);state.speaking=false;state.waitingForCommand=false;if(state.recognition){state.recognition.onend=null;state.recognition.stop();state.recognition=null;}if(state.remoteAudio){state.remoteAudio.pause();state.remoteAudio=null;}if(state.remoteAudioUrl){URL.revokeObjectURL(state.remoteAudioUrl);state.remoteAudioUrl=null;}if("speechSynthesis"in window)window.speechSynthesis.cancel();}
$("startButton").addEventListener("click",startListening);$("listenButton").addEventListener("click",()=>state.listening?stopListening():startListening());$("stopButton").addEventListener("click",stopListening);
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const v=$("chatInput").value.trim();if(v){handleCommand(v);$("chatInput").value="";}});
$("clearChat").addEventListener("click",()=>{state.chatHistory=[];$("messages").innerHTML="";addMessage("SHARBIS","Conversación limpiada. Estoy listo.");});
document.querySelectorAll("[data-command]").forEach(b=>b.addEventListener("click",()=>handleCommand(b.dataset.command)));
$("settingsToggle").addEventListener("click",()=>$("settingsPanel").hidden=!$("settingsPanel").hidden);$("closeSettings").addEventListener("click",()=>$("settingsPanel").hidden=true);
$("connectBackend").addEventListener("click",connectBackend);
$("loadElevenVoices").addEventListener("click",loadElevenVoices);
$("copyElevenVoice").addEventListener("click",copyElevenVoice);
$("disconnectBackend").addEventListener("click",()=>{sessionStorage.removeItem("sharbis_access_token");$("backendToken").value="";$("backendStatus").textContent="Código privado eliminado de esta sesión.";});
const savedBackendUrl=localStorage.getItem("sharbis_backend_url");if(savedBackendUrl)$("backendUrl").value=savedBackendUrl;
if(sessionStorage.getItem("sharbis_access_token")){$("backendToken").value=sessionStorage.getItem("sharbis_access_token");$("backendStatus").textContent="Código privado disponible en esta sesión.";}
$("voiceSelect").addEventListener("change",()=>{state.selectedVoice=state.voices.find(v=>v.voiceURI===$("voiceSelect").value)||null;});
$("rateRange").addEventListener("input",e=>{state.rate=Number(e.target.value);$("rateValue").value=state.rate.toFixed(2)+"×";});
$("speechEnabled").addEventListener("change",e=>state.speechEnabled=e.target.checked);
$("wakeEnabled").addEventListener("change",e=>{state.wakeEnabled=e.target.checked;state.waitingForCommand=false;});
if("speechSynthesis"in window){populateVoices();window.speechSynthesis.onvoiceschanged=populateVoices;}
const recognitionSupported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
$("voiceService").textContent=recognitionSupported?"Reconocimiento disponible en este navegador":"No compatible: usá Chrome o Edge";
if(!recognitionSupported)$("voiceIndicator").classList.remove("good");


async function loadRegistries(){
  const [modulesResult,sourcesResult,integrationResult]=await Promise.allSettled([
    fetch("config/modules.json").then(r=>{if(!r.ok)throw new Error("modules");return r.json();}),
    fetch("config/sources.json").then(r=>{if(!r.ok)throw new Error("sources");return r.json();}),
    fetch("config/integrations.json").then(r=>{if(!r.ok)throw new Error("integrations");return r.json();})
  ]);
  const moduleBox=$("moduleRegistry"),sourceBox=$("sourceRegistry");
  if(modulesResult.status==="fulfilled"){
    moduleBox.replaceChildren();
    modulesResult.value.modules.forEach(item=>{
      const row=document.createElement("div");row.className="registry-row";
      const title=document.createElement("b");title.textContent=item.name;
      const status=document.createElement("span");status.className="registry-status";status.textContent=({active:"ACTIVO","active-with-browser-limitations":"ACTIVO · LIMITADO", "browser-dependent":"DEPENDE DEL NAVEGADOR","browser-fallback":"ALTERNATIVA DEL NAVEGADOR",basic:"BÁSICO",configured:"CONFIGURADO",disabled:"DESACTIVADO",planned:"PLANIFICADO","serverless-backend-ready":"BACKEND PREPARADO · PENDIENTE DE DESPLIEGUE",partial:"PARCIAL"}[item.status]||item.status.toUpperCase());
      const desc=document.createElement("p");desc.textContent=item.description;
      row.append(title,status,desc);moduleBox.append(row);
    });
  }else{moduleBox.textContent="No se pudo cargar el registro de módulos.";}
  if(sourcesResult.status==="fulfilled"){
    sourceBox.replaceChildren();
    sourcesResult.value.categories.forEach(category=>{
      const group=document.createElement("div");group.className="source-group";
      const heading=document.createElement("b");heading.textContent=category.label;group.append(heading);
      category.sources.forEach(source=>{
        const a=document.createElement("a");a.href=source.url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=source.name;group.append(a);
        const note=document.createElement("small");note.textContent=source.trust+" · "+source.use;group.append(note);
      });sourceBox.append(group);
    });
  }else{sourceBox.textContent="No se pudo cargar el registro de fuentes.";}
  if(integrationResult.status==="fulfilled"){
    const box=$("integrationRegistry");box.replaceChildren();
    const labels={"backend-ready-pending-deploy":"BACKEND PREPARADO · PENDIENTE DE DESPLIEGUE","active":"ACTIVO","active-basic":"ACTIVO · BÁSICO","catalog-only":"CATÁLOGO","requires-oauth-design":"REQUIERE OAUTH","blocked-until-local-agent":"BLOQUEADO · AGENTE LOCAL","disabled":"DESACTIVADO"};
    integrationResult.value.integrations.forEach(item=>{
      const row=document.createElement("div");row.className="integration-item";
      const title=document.createElement("strong");title.textContent=item.name;
      const status=document.createElement("span");status.className="registry-status";status.textContent=labels[item.status]||item.status.toUpperCase();
      const desc=document.createElement("small");desc.textContent=item.purpose+" · "+item.cost;
      row.append(title,status,desc);box.append(row);
    });
  }else{$("integrationRegistry").textContent="No se pudo cargar el catálogo de complementos.";}

}
async function checkMicrophonePermission(){
  const target=$("microphonePermission");
  if(!navigator.permissions||!navigator.permissions.query){target.textContent="Micrófono: el navegador informará el permiso al iniciar la escucha.";return;}
  try{
    const permission=await navigator.permissions.query({name:"microphone"});
    const labels={granted:"Micrófono: permiso concedido por el navegador.",denied:"Micrófono: permiso denegado; habilitalo en la configuración del sitio.",prompt:"Micrófono: todavía no se concedió permiso."};
    target.textContent=labels[permission.state]||"Micrófono: estado no disponible.";
    permission.onchange=()=>{target.textContent=labels[permission.state]||"Micrófono: estado no disponible.";};
  }catch{target.textContent="Micrófono: el permiso se consultará al iniciar la escucha.";}
}
loadRegistries();
checkMicrophonePermission();
