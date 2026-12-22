const $ = id => document.getElementById(id);
const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch { return fallback; } };
const state = { laps:safeRead('me_laps',[]), profile:safeRead('me_profile',{}), live:null, ws:null, lastSpeak:0, stint:[] };
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function selectTab(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.tab').forEach(v=>v.classList.toggle('active',v.dataset.tab===id));window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>selectTab(b.dataset.tab)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>selectTab(b.dataset.go)));
function speak(message,force=false){if((!$('voiceEnabled')?.checked&&!force)||!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='pt-BR';u.rate=.98;u.pitch=.86;const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang.toLowerCase()==='pt-br')||vs.find(x=>x.lang.toLowerCase().startsWith('pt'));if(v)u.voice=v;speechSynthesis.speak(u);}
function engineerMessage(t){$('engineerMessage').textContent=t;}
function saveProfile(){state.profile={team:$('team').value,track:$('track').value,ai:$('ai').value,laps:$('laps').value,weather:$('weather').value,priority:$('priority').value,traction:$('traction').value};localStorage.setItem('me_profile',JSON.stringify(state.profile));$('carMetric').textContent=state.profile.team;engineerMessage(`Perfil salvo. ${state.profile.team} em ${state.profile.track||'pista não informada'}, IA ${state.profile.ai}, corrida de ${state.profile.laps} voltas, ${state.profile.weather.toLowerCase()}. Vamos priorizar ${state.profile.priority.toLowerCase()} com controle de tração ${state.profile.traction.toLowerCase()}.`);}
$('saveProfile').addEventListener('click',saveProfile);$('speakBtn').addEventListener('click',()=>speak($('engineerMessage').textContent,true));
function setupAdvice(){const issue=$('handling').value,goal=$('setupGoal').value,team=$('team').value,track=$('track').value||'pista atual';let title='Equilíbrio geral',items=[],risk='Baixo';
if(issue==='Perde velocidade nas retas'||goal==='Mais velocidade de reta'){title='Eficiência em reta';items=['Faça uma comparação de velocidade no fim da reta antes de mexer no acerto.','Teste reduzir a carga aerodinâmica em um pequeno passo, mantendo o equilíbrio entre dianteira e traseira.','Confira se a perda começa na saída da curva: patinagem, marcha e traçado podem custar mais velocidade que a asa.','Compare velocidade máxima e tempo de setor; não escolha o acerto só pelo número de km/h.'];risk='Médio';}
if(issue==='Saída de curva instável'||goal==='Melhor tração na saída'){title='Tração na saída';items=['Revise diferencial em aceleração em pequenos passos, se a opção estiver disponível.','Priorize uma entrega progressiva do acelerador e evite correções bruscas.','Confira temperatura e desgaste traseiro após várias voltas.'];risk='Médio';}
if(issue==='Frente não aponta (subesterço)'||goal==='Mais rotação em curva'){title='Resposta da dianteira';items=['Avalie um pequeno ajuste de asa dianteira ou equilíbrio aerodinâmico.','Observe se o problema ocorre em curvas lentas ou rápidas: a causa pode ser diferente.','Confira pressão, temperatura e desgaste dos pneus dianteiros.'];risk='Médio';}
if(issue==='Traseira escapa (sobresterço)'){title='Estabilidade traseira';items=['Revise equilíbrio aerodinâmico e diferencial em aceleração.','Faça uma alteração por vez na suspensão ou barras, se disponíveis.','Evite atacar zebras agressivas até confirmar a estabilidade.'];risk='Médio';}
if(issue==='Pneus aquecem demais'){title='Controle térmico';items=['Compare temperaturas dos quatro pneus, não apenas a média.','Reduza derrapagens e correções longas de volante.','Teste pressão em pequenos incrementos dentro das opções do jogo.'];risk='Baixo';}
if(!items.length)items=['Mantenha o acerto atual como referência.','Compare duas ou três voltas limpas em condições semelhantes.','Registre velocidade máxima, tempo e desgaste antes de alterar o carro.'];
$('setupOutput').innerHTML=`<span class="result-kicker">DIAGNÓSTICO · ${escapeHTML(title.toUpperCase())}</span><p><b>Equipe/pista:</b> ${escapeHTML(team)} · ${escapeHTML(track)}.</p><p><b>Sintoma:</b> ${escapeHTML(issue)}. <b>Risco de compromisso:</b> ${risk}.</p><ul>${items.map(x=>`<li>${escapeHTML(x)}</li>`).join('')}</ul><p><b>Plano de validação:</b> faça uma mudança por vez, rode voltas consistentes e compare setores, velocidade e pneus. Sem telemetria medida, esta é uma recomendação técnica inicial, não um setup oficial.</p>`;
drawRadar(goal);engineerMessage(`Análise de acerto pronta para ${team} em ${track}. Foco: ${title}. Aplique uma alteração por vez e valide na pista.`);}
$('generateSetup').addEventListener('click',setupAdvice);
function canvasSetup(id){const c=$(id);if(!c)return null;const dpr=window.devicePixelRatio||1,w=c.clientWidth||600,h=Number(c.getAttribute('height'))||200;c.width=w*dpr;c.height=h*dpr;const ctx=c.getContext('2d');ctx.scale(dpr,dpr);return {ctx,w,h};}
function drawRadar(goal='Equilíbrio geral'){const o=canvasSetup('setupRadar');if(!o)return;const {ctx,w,h}=o,cx=w/2,cy=h/2,r=Math.min(w*.31,h*.38),labels=['Reta','Curva','Tração','Pneus','Estabilidade'];let vals=goal==='Mais velocidade de reta'?[5,3,3,3,3]:goal==='Mais estabilidade'?[3,4,3,4,5]:goal==='Melhor tração na saída'?[3,3,5,3,4]:[4,4,4,4,4];ctx.strokeStyle='#29445b';ctx.fillStyle='#9bb0c5';ctx.font='10px system-ui';for(let ring=1;ring<=4;ring++){ctx.beginPath();for(let i=0;i<5;i++){let a=-Math.PI/2+i*2*Math.PI/5,x=cx+Math.cos(a)*r*ring/4,y=cy+Math.sin(a)*r*ring/4;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.stroke();}for(let i=0;i<5;i++){let a=-Math.PI/2+i*2*Math.PI/5;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);ctx.stroke();ctx.fillText(labels[i],cx+Math.cos(a)*(r+18)-15,cy+Math.sin(a)*(r+18)+4);}ctx.beginPath();vals.forEach((v,i)=>{let a=-Math.PI/2+i*2*Math.PI/5,x=cx+Math.cos(a)*r*v/5,y=cy+Math.sin(a)*r*v/5;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle='rgba(69,214,232,.20)';ctx.strokeStyle='#45d6e8';ctx.lineWidth=2;ctx.fill();ctx.stroke();}
function parseTime(s){const m=String(s||'').trim().match(/^(\d+):(\d{2})(?:\.(\d{1,3}))?$/);return m?Number(m[1])*60+Number(m[2])+Number((m[3]||'0').padEnd(3,'0'))/1000:NaN;}
function formatTime(n){if(!Number.isFinite(n))return'—';let mm=Math.floor(n/60),ss=(n-mm*60).toFixed(3).padStart(6,'0');return`${mm}:${ss}`;}
function renderLaps(){const box=$('lapList');if(!state.laps.length){box.className='empty-state';box.textContent='Nenhuma volta registrada nesta sessão.';}else{box.className='';box.innerHTML=state.laps.slice().reverse().map(l=>`<div class="lap-row"><b>Volta ${escapeHTML(l.n)}</b><span>${escapeHTML(l.time||'—')}</span><span>${l.speed?escapeHTML(l.speed)+' km/h':'—'}</span><span>${l.fuel?escapeHTML(l.fuel)+' voltas':'—'}</span></div>${l.notes?`<div class="empty-state">${escapeHTML(l.notes)}</div>`:''}`).join('');}drawPace();}
function drawPace(){const o=canvasSetup('paceChart');if(!o)return;const {ctx,w,h}=o,vals=state.laps.map(l=>parseTime(l.time)).filter(Number.isFinite);ctx.strokeStyle='#29445b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(35,12);ctx.lineTo(35,h-28);ctx.lineTo(w-12,h-28);ctx.stroke();if(vals.length<1){ctx.fillStyle='#8fa2b8';ctx.font='12px system-ui';ctx.fillText('Registre voltas para visualizar o ritmo.',45,h/2);$('paceSummary').textContent='Aguardando voltas';return;}let min=Math.min(...vals),max=Math.max(...vals);if(max===min)max=min+1;const pts=vals.map((v,i)=>({x:45+(w-65)*(vals.length===1?.5:i/(vals.length-1)),y:15+(h-55)*(1-(v-min)/(max-min)),v}));ctx.strokeStyle='#45d6e8';ctx.lineWidth=2.5;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();pts.forEach((p,i)=>{ctx.fillStyle='#c6f36a';ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#a9bbce';ctx.font='9px system-ui';ctx.fillText(String(i+1),p.x-3,h-10);});$('paceSummary').textContent=`Melhor ${formatTime(min)} · Diferença ${formatTime(max-min)}`;}
$('addLap').addEventListener('click',()=>{const n=Number($('lapNumber').value),time=$('lapTime').value.trim();if(!n||!Number.isFinite(parseTime(time))){alert('Informe uma volta e um tempo válido, como 1:28.450.');return;}state.laps.push({n,time,speed:$('topSpeed').value,front:$('frontWear').value,rear:$('rearWear').value,fuel:$('fuel').value,notes:$('lapNotes').value,stamp:Date.now()});localStorage.setItem('me_laps',JSON.stringify(state.laps));renderLaps();engineerMessage(`Volta ${n} registrada em ${time}. ${$('topSpeed').value?`Velocidade máxima ${$('topSpeed').value} km/h.`:''} Compare com a próxima volta limpa.`);$('lapNumber').value=n+1;$('lapTime').value='';$('lapNotes').value='';});
$('clearLaps').addEventListener('click',()=>{if(confirm('Apagar o histórico desta sessão?')){state.laps=[];localStorage.removeItem('me_laps');renderLaps();}});
$('exportLaps').addEventListener('click',()=>{if(!state.laps.length){alert('Ainda não há voltas para exportar.');return;}const rows=[['Volta','Tempo','Velocidade km/h','Desgaste dianteiro %','Desgaste traseiro %','Combustível em voltas','Observações'],...state.laps.map(l=>[l.n,l.time,l.speed,l.front,l.rear,l.fuel,l.notes])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='monteiro-eng-voltas.csv';a.click();URL.revokeObjectURL(a.href);});
function strategy(){const laps=clamp(Number($('strategyLaps').value)||20,1,100),compound=$('compound').value,rate=$('wearRate').value,weather=$('strategyWeather').value;let stops=0;if(weather==='Chuva')stops=laps>=15?1:0;else if(rate==='high')stops=laps>=18?2:1;else if(rate==='low')stops=laps>=32?1:0;else stops=laps>=27?1:0;const parts=Array(stops+1).fill(Math.floor(laps/(stops+1)));for(let i=0;i<laps%(stops+1);i++)parts[i]++;state.stint=parts;$('strategyOutput').innerHTML=`<span class="result-kicker">PLANO-BASE · ${laps} VOLTAS</span><p><b>Composto inicial:</b> ${escapeHTML(compound)}</p><p><b>Paradas estimadas:</b> ${stops} · <b>Stints:</b> ${parts.join(' + ')} voltas.</p><p>${weather==='Chuva'?'Condição molhada: escolha entre intermediários e chuva forte conforme a água na pista.':weather==='Variável'?'Clima variável: reavalie o composto conforme a pista evoluir.':'Plano seco de referência; confirme desgaste e ritmo real.'}</p><p>Estimativa simplificada. Safety car, tráfego, temperatura e regras do modo de jogo podem mudar o plano.</p>`;drawStints();engineerMessage(`Plano-base calculado: ${stops} paradas estimadas para ${laps} voltas. Confirme com o desgaste real dos pneus.`);}
$('generateStrategy').addEventListener('click',strategy);
function drawStints(){const o=canvasSetup('stintChart');if(!o)return;const {ctx,w,h}=o,parts=state.stint;if(!parts.length){ctx.fillStyle='#8fa2b8';ctx.font='12px system-ui';ctx.fillText('Calcule um plano para visualizar os stints.',12,h/2);return;}const gap=8,total=w-32,bw=(total-gap*(parts.length-1))/parts.length;let x=16;parts.forEach((v,i)=>{ctx.fillStyle=i%2?'#8ddbd5':'#45d6e8';ctx.fillRect(x,35,bw,45);ctx.fillStyle='#06131d';ctx.font='bold 12px system-ui';ctx.fillText(`${v} voltas`,x+8,62);ctx.fillStyle='#a9bbce';ctx.font='10px system-ui';ctx.fillText(i===parts.length-1?'Stint final':`Stint ${i+1}`,x,100);x+=bw+gap;});}
function setLive(d){state.live=d;const speed=Number(d.speed)||0,th=clamp(Number(d.throttle)||0,0,1),br=clamp(Number(d.brake)||0,0,1),rpm=Number(d.rpm)||0;$('liveSpeed').innerHTML=`${Math.round(speed)} <small>km/h</small>`;$('liveThrottle').innerHTML=`${Math.round(th*100)}<small>%</small>`;$('liveBrake').innerHTML=`${Math.round(br*100)}<small>%</small>`;$('liveGear').innerHTML=`${escapeHTML(d.gear??'—')} <small>/ ${Math.round(rpm)} rpm</small>`;$('speedMeter').style.width=clamp(speed/360*100,0,100)+'%';$('throttleMeter').style.width=th*100+'%';$('brakeMeter').style.width=br*100+'%';$('rpmMeter').style.width=clamp(rpm/15000*100,0,100)+'%';$('connectionMetric').textContent='Conectado';$('connectionDetail').textContent='Recebendo pacotes UDP';if(d.position)$('engineerMessage').textContent=`Telemetria recebida: ${Math.round(speed)} km/h, marcha ${d.gear}, ${Math.round(th*100)}% de acelerador e ${Math.round(br*100)}% de freio.`;const now=Date.now();if($('voiceEnabled').checked&&now-state.lastSpeak>45000&&speed>0){state.lastSpeak=now;speak(`Telemetria ativa. ${Math.round(speed)} quilômetros por hora. Marcha ${d.gear}.`);}}
function connectBridge(){const host=$('bridgeAddress').value.trim()||'127.0.0.1',port=clamp(Number($('bridgePort').value)||8765,1,65535);try{if(state.ws)state.ws.close();const ws=new WebSocket(`ws://${host}:${port}`);state.ws=ws;$('bridgeStatus').textContent='Tentando conectar à ponte Android…';ws.onopen=()=>{$('bridgeStatus').textContent='Conectado. Aguardando pacotes de telemetria do jogo.';$('connectionMetric').textContent='Ponte ativa';};ws.onmessage=e=>{try{const d=JSON.parse(e.data)if (d.type === 'telemetry' || d.type === 'race') {
  function renderRaceData(d) {
  const position = d.position;
  const ahead = d.gapAhead;
  const behind = d.gapBehind;

  $('racePosition').textContent =
    Number.isFinite(Number(position)) ? `${position}º` : '—';

  $('gapAhead').textContent =
    ahead != null ? `${ahead} s` : '—';

  $('gapBehind').textContent =
    behind != null ? `${behind} s` : '—';

  $('ersValue').textContent =
    d.ers != null ? `${Math.round(Number(d.ers))}%` : '—';

  $('fuelValue').textContent =
    d.fuel != null ? `${Number(d.fuel).toFixed(1)} kg` : '—';

  $('tyreValue').textContent =
    d.tyreWear != null ? `${Math.round(Number(d.tyreWear))}%` : '—';

  const drivers = Array.isArray(d.drivers) ? d.drivers : [];

  $('driverStandings').innerHTML = drivers.length
    ? drivers
        .slice()
        .sort((a, b) => Number(a.position) - Number(b.position))
        .map(p => `
          <div class="driver-row">
            <b>${escapeHTML(p.position ?? '—')}</b>
            <span>${escapeHTML(p.name ?? 'Piloto')}</span>
            <span>${escapeHTML(p.team ?? '—')}</span>
            <strong>${p.gap != null ? escapeHTML(p.gap) + ' s' : '—'}</strong>
          </div>
        `).join('')
    : '<p class="empty-state">Aguardando dados dos participantes.</p>';

  $('raceDataStatus').textContent =
    drivers.length ? 'CLASSIFICAÇÃO RECEBIDA' : 'DADOS PARCIAIS';
}

function setLive(d) {
  state.live = d;

  const speed = Number(d.speed) || 0;
  const th = clamp(Number(d.throttle) || 0, 0, 1);
  const br = clamp(Number(d.brake) || 0, 0, 1);
  const rpm = Number(d.rpm) || 0;

  $('liveSpeed').innerHTML =
    `${Math.round(speed)} <small>km/h</small>`;

  $('liveThrottle').innerHTML =
    `${Math.round(th * 100)}<small>%</small>`;

  $('liveBrake').innerHTML =
    `${Math.round(br * 100)}<small>%</small>`;

  $('liveGear').innerHTML =
    `${escapeHTML(d.gear ?? '—')} <small>/ ${Math.round(rpm)} rpm</small>`;

  $('speedMeter').style.width = clamp(speed / 360 * 100, 0, 100) + '%';
  $('throttleMeter').style.width = th * 100 + '%';
  $('brakeMeter').style.width = br * 100 + '%';
  $('rpmMeter').style.width = clamp(rpm / 15000 * 100, 0, 100) + '%';

  $('connectionMetric').textContent = 'Conectado';
  $('connectionDetail').textContent = 'Recebendo telemetria';

  renderRaceData(d);

  if (speed > 0 && $('voiceEnabled').checked) {
    const now = Date.now();

    if (now - state.lastSpeak > 45000) {
      state.lastSpeak = now;
      speak(`Telemetria ativa. ${Math.round(speed)} quilômetros por hora. Marcha ${d.gear ?? 'não informada'}.`);
    }
  }
}
function loadProfile(){if(state.profile.team){for(const[k,v]of Object.entries(state.profile)){if($(k))$(k).value=v;}$('carMetric').textContent=state.profile.team;engineerMessage(`Perfil restaurado: ${state.profile.team} · ${state.profile.track}. Engenheiro pronto.`);}}
loadProfile();renderLaps();drawRadar();drawStints();
let deferredPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false;});$('installBtn').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true;});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
window.addEventListener('resize',()=>{drawPace();drawRadar($('setupGoal').value);drawStints();});
