import { createHouse } from './house.js';

const paths = {
  casa:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7', divisoes:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  seguranca:'M12 22s7-4 7-10V5l-7-3-7 3v7c0 6 7 10 7 10z M9 12l2 2 4-4', energia:'m13 2-9 12h7l-1 8 10-12h-7z',
  atividade:'M4 5h16M4 12h16M4 19h16', luz:'M9 18h6m-5 3h4 M8 15c0-2-3-2-3-6a7 7 0 0 1 14 0c0 4-3 4-3 6z',
  temperatura:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z M12 10v6', porta:'M3 21h18M6 21V4h12v17M14 12h.01',
  estore:'M4 4h16v16H4zM4 8h16M4 12h16M4 16h16', noite:'M20 15a8 8 0 0 1-11-11 9 9 0 1 0 11 11z',
  camera:'M3 6h13v12H3zM16 10l5-3v10l-5-3', back:'m15 18-6-6 6-6', next:'m9 18 6-6-6-6',
  tv:'M3 5h18v12H3zM8 21h8m-4-4v4', agua:'M12 2c-2 5-7 8-7 13a7 7 0 1 0 14 0c0-5-5-8-7-13z',
  sol:'M12 4V2m0 20v-2M4 12H2m20 0h-2M6 6 4 4m16 16-2-2M6 18l-2 2M20 4l-2 2M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
  carro:'m3 13 2-6h14l2 6v5H3zM3 13h18M6 16h2m8 0h2M5 18v2m14-2v2',
  mais:'M5 12h.01M12 12h.01M19 12h.01', fullscreen:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',
  reset:'M4 12a8 8 0 1 1 2 5M4 12V5m0 7h7', focus:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4M9 9h6v6H9z',
  musica:'M9 18V5l12-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  cadeado:'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
  sino:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10 21h4',
  piscina:'M2 18c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5 M2 13c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5 M8 11V5a2 2 0 0 1 4 0 M14 11V5a2 2 0 0 1 4 0',
  portao:'M3 21V7 M21 21V7 M3 10h18 M7 10v11 M11 10v11 M15 10v11 M19 10v11 M3 7h18',
  fumo:'M4 20h16 M7 16c0-2 2-2 2-4s-2-2-2-4 M12 16c0-2 2-2 2-4s-2-2-2-4 M17 16c0-2 2-2 2-4s-2-2-2-4',
  bateria:'M3 7h15v10H3z M21 10v4 M6 10v4 M10 10v4 M14 10v4',
  cortina:'M3 3h18 M5 3v18c2.5-4 2.5-12 0-18 M19 3v18c-2.5-4-2.5-12 0-18 M12 3v4',
  pergola:'M3 7h18 M3 11h18 M5 7v14 M19 7v14 M7 3l2 4 M11 3l2 4 M15 3l2 4',
  onda:'M3 7c3-2 3 2 6 0s3 2 6 0 3 2 6 0 M3 12c3-2 3 2 6 0s3 2 6 0 3 2 6 0 M3 17c3-2 3 2 6 0s3 2 6 0 3 2 6 0',
  valvula:'M2 13h5 M17 13h5 M7 9l10 8V9L7 17z M12 13V6 M9 6h6',
  pessoa:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  flor:'M12 22v-8 M12 14a4 4 0 0 1-4-4c0-3 4-7 4-7s4 4 4 7a4 4 0 0 1-4 4z M12 18c-3 0-5-2-6-4 M12 18c3 0 5-2 6-4',
  cozinha:'M4 3v8a3 3 0 0 0 6 0V3 M7 3v18 M17 21V3c-3 1-4 4-4 8h4',
  banho:'M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M6 12V5a2 2 0 0 1 4 0 M7 20l-1 2 M17 20l1 2',
  cama:'M3 18V6 M3 14h18v4 M21 14v-3a3 3 0 0 0-3-3h-7v6 M7 11.5a1.5 1.5 0 1 0 0-.01',
  ferramenta:'M14 7a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 0-2-2z',
  sofa:'M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3 M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z M5 18v2 M19 18v2',
  computador:'M3 4h18v12H3z M8 20h8 M12 16v4',
};
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.mais}"/></svg>`;
const bubble = (name, tone = '') => `<span class="icon-bubble ${tone}">${icon(name)}</span>`;

const rooms = [
  {id:'sala',name:'Sala',icon:'sofa',floor:0}, {id:'entrada',name:'Entrada',icon:'porta',floor:0},
  {id:'garagem',name:'Garagem',icon:'carro',floor:0},
  {id:'suite',name:'Suite',icon:'cama',floor:1}, {id:'quarto',name:'Quarto',icon:'noite',floor:1},
  {id:'exterior',name:'Jardim',icon:'flor',floor:'ext'}, {id:'piscina',name:'Piscina',icon:'piscina',floor:'ext'},
];
const floors = [[0,'Rés-do-chão'],[1,'1.º andar'],['ext','Exterior']];
// g indica o género e número da palavra, para escrever "Ligada", "Abertos", etc.
// room:null = equipamento que existe na casa mas não aparece na app (usado por cenários e automatizações).
const devices = [
  {id:'sala-luz',name:'Luz da sala',room:'sala',type:'light',icon:'luz',g:'f',initial:true},
  {id:'rgb',name:'Fita LED ambiente',room:'sala',type:'light',icon:'luz',g:'f',initial:false,colors:'color'},
  {id:'sala-estore',name:'Estores da sala',short:'Estores',room:'sala',type:'cover',icon:'estore',g:'mp',initial:true},
  {id:'tv',name:'Televisão',room:'sala',type:'switch',icon:'tv',g:'f',initial:false},
  {id:'cozinha-luz',name:'Luz da cozinha',room:null,type:'light',icon:'luz',g:'f',initial:true},
  {id:'entrada-luz',name:'Luz da entrada',room:'entrada',type:'light',icon:'luz',g:'f',initial:false},
  {id:'fechadura',name:'Fechadura da porta',room:null,type:'lock',icon:'cadeado',g:'f',initial:true},
  {id:'garagem-luz',name:'Luz da garagem',room:'garagem',type:'light',icon:'luz',g:'f',initial:false},
  {id:'portao',name:'Portão da garagem',room:'garagem',type:'cover',icon:'carro',g:'m',initial:false},
  {id:'carregador',name:'Carregador do carro',room:'garagem',type:'switch',icon:'energia',g:'m',initial:true},
  {id:'valvula',name:'Válvula de água',room:null,type:'valve',icon:'valvula',g:'f',initial:true},
  {id:'suite-luz',name:'Luz da suite',room:'suite',type:'light',icon:'luz',g:'f',initial:false},
  {id:'suite-estore',name:'Estore da suite',room:'suite',type:'cover',icon:'estore',g:'m',initial:true},
  {id:'quarto-luz',name:'Luz do quarto',room:'quarto',type:'light',icon:'luz',g:'f',initial:false},
  {id:'quarto-estore',name:'Estore do quarto',room:'quarto',type:'cover',icon:'estore',g:'m',initial:true},
  {id:'exterior-luz',name:'Luzes do jardim',room:'exterior',type:'light',icon:'luz',g:'fp',initial:false},
  {id:'pergola',name:'Luzes da pérgula',room:'exterior',type:'light',icon:'luz',g:'fp',initial:false},
  {id:'portao-entrada',name:'Portão de entrada',short:'Portão',room:'exterior',type:'cover',icon:'portao',g:'m',initial:false},
  {id:'rega',name:'Rega',room:'exterior',type:'switch',icon:'agua',g:'f',initial:false},
  {id:'piscina-luz',name:'Luz da piscina',short:'Piscina',room:'piscina',type:'light',icon:'luz',g:'f',initial:false,colors:'poolColor'},
  {id:'cobertura',name:'Cobertura da piscina',room:'piscina',type:'cover',icon:'piscina',g:'f',initial:true},
];
const byId = Object.fromEntries(devices.map(device => [device.id, device]));
const controllable = devices.filter(device => device.type !== 'info');
const pages=[['casa','Casa','casa'],['divisoes','Divisões','divisoes'],['seguranca','Segurança','seguranca'],['energia','Energia','energia']];
const shutters=['sala-estore','suite-estore','quarto-estore'];
const setAll=(s,ids,value)=>{for(const id of ids)s.values[id]=value;};
const lightsOff=(s,keep=[])=>{for(const device of devices)if(device.type==='light'&&!keep.includes(device.id))s.values[device.id]=false;};
const scenes=[
  {id:'arrival',name:'Cheguei',icon:'casa',detail:'Desarma o alarme e acende a casa',apply(s){
    s.alarm='off';s.values.fechadura=false;setAll(s,['entrada-luz','sala-luz','cozinha-luz','sala-estore','portao'],true);
  }},
  {id:'cinema',name:'Cinema',icon:'tv',detail:'Estores em baixo, LED e TV',apply(s){
    setAll(s,['sala-estore','sala-luz','cozinha-luz'],false);setAll(s,['rgb','tv'],true);s.color='#9875ff';
  }},
  {id:'pool',name:'Festa na piscina',icon:'piscina',detail:'Anoitece e o jardim ganha vida',apply(s){
    s.night=true;setAll(s,shutters,false);setAll(s,['piscina-luz','cobertura','pergola','exterior-luz','sala-luz','rgb'],true);s.poolColor='#a77bff';s.color='#ff739e';
  }},
  {id:'night',name:'Boa noite',icon:'noite',detail:'Tudo fechado e alarme de noite',apply(s){
    s.night=true;lightsOff(s);setAll(s,[...shutters,'tv','portao','portao-entrada','cobertura','rega'],false);
    s.values.fechadura=true;s.door=false;s.alarm='night';
  }},
];
const quickIds=['portao-entrada','piscina-luz','sala-estore'];
const ambientColors=[['#ffc179','Âmbar'],['#9875ff','Lilás'],['#60caff','Azul'],['#ff739e','Rosa']];
const poolColors=[['#3fd0ff','Azul'],['#36e2b4','Turquesa'],['#a77bff','Violeta'],['#fff4dc','Branco quente']];
const alarmModes=[['off','Em casa','Alarme desarmado'],['night','Noite','Perímetro armado'],['away','Ausente','Alarme total armado']];
const solarPeak=4600;
const carLevel=62;
const words={on:{m:'Ligado',f:'Ligada',mp:'Ligados',fp:'Ligadas'},off:{m:'Desligado',f:'Desligada',mp:'Desligados',fp:'Desligadas'},
  open:{m:'Aberto',f:'Aberta',mp:'Abertos',fp:'Abertas'},closed:{m:'Fechado',f:'Fechada',mp:'Fechados',fp:'Fechadas'}};
const word=(device,key)=>words[key][device.g||'m'];
function statusText(device,active){
  if(device.type==='cover')return word(device,active?'open':'closed');
  if(device.type==='lock')return active?'Trancada':'Destrancada';
  if(device.type==='valve')return active?'Aberta':'Fechada';
  if(device.type==='media')return active?'A tocar':'Em pausa';
  return word(device,active?'on':'off');
}

const baseline=()=>({
  alarm:'off',night:false,scene:null,color:'#9875ff',poolColor:'#3fd0ff',
  door:false,events:[],cameraEvent:null,alarmAt:0,flood:false,visitor:null,batteryLevel:68,
  values:Object.fromEntries(controllable.map(device=>[device.id,device.initial])),
  targets:Object.fromEntries(devices.filter(device=>device.target).map(device=>[device.id,device.target])),
});
let state=baseline();
let house;
let noticeTimer,visitorTimer,cameraTimer;
const gateTimers={};
const mobileView=document.querySelector('#mobile-view');
const shell=document.querySelector('.shell');
function showModel(show){
  shell.classList.toggle('show-model',show);
  mobileView.textContent=show?'Voltar à app':'Ver casa 3D';
  mobileView.setAttribute('aria-pressed',String(show));
}
mobileView.addEventListener('click',()=>showModel(!shell.classList.contains('show-model')));
const view=document.querySelector('#view');
const scroll=document.querySelector('#app-scroll');
const nav=document.querySelector('.app-nav');
const notice=document.querySelector('#security-notification');
const welcome=document.querySelector('#welcome');
const dayNight=document.querySelector('#day-night');
const number=value=>new Intl.NumberFormat('pt-PT',{maximumFractionDigits:1}).format(value);
const kw=w=>number(Math.round(Math.abs(w)/100)/10)+' kW';
const demoTime=()=>state.night?'23:30':'13:30';
const alarmMode=()=>alarmModes.find(([id])=>id===state.alarm);
const isOn=id=>!!state.values[id];
const route=()=>{
  const [page,roomId]=location.hash.slice(1).split('/');
  return {page:pages.some(([id])=>id===page)?page:'casa',room:rooms.find(item=>item.id===roomId)};
};

// ---------- Energia simulada ----------
function computeEnergy(){
  const v=state.values;
  let base=260+devices.filter(device=>device.type==='light'&&v[device.id]).length*14;
  if(v.tv)base+=110;
  if(v.rega)base+=60;
  if(v.cobertura)base+=750;
  const solar=state.night?0:solarPeak;
  let charger={status:'Em pausa',power:0};
  if(v.carregador){
    const surplus=solar-base;
    if(surplus>=1400)charger={status:'A carregar com o sol',power:Math.min(Math.round(surplus/100)*100,7400)};
    else if(state.night)charger={status:'A carregar · tarifa de vazio',power:3700};
    else charger={status:'À espera de sol',power:0};
  }
  const load=base+charger.power;
  const surplus=solar-load;
  let battery=0;
  if(surplus>0&&state.batteryLevel<100)battery=Math.min(surplus,3300);
  if(surplus<0&&state.batteryLevel>10)battery=-Math.min(-surplus,3300);
  return {solar,load,battery,grid:load+battery-solar,charger};
}

// ---------- Componentes ----------
const heading=(title,copy='')=>`<header class="app-heading"><h1>${title}</h1>${copy?`<p>${copy}</p>`:''}</header>`;
const toggle=(id,name,active)=>`<button type="button" class="switch" role="switch" aria-label="${name}" aria-checked="${active}" data-toggle="${id}"><span aria-hidden="true"></span></button>`;
const stat=(image,label,value,tone='')=>`<div class="stat">${bubble(image,tone)}<div><strong>${value}</strong><small>${label}</small></div></div>`;
const row=(visual,title,detail,control='')=>`<div class="row">${visual}<div class="row-text"><strong>${title}</strong><span>${detail}</span></div>${control}</div>`;
const section=(title,body,action='')=>`<section class="app-section"><div class="section-title"><h2>${title}</h2>${action}</div>${body}</section>`;
const segmented=(label,attr,options,current)=>`<div class="segmented" role="group" aria-label="${label}">${options.map(([id,name])=>`<button type="button" data-${attr}="${id}" aria-pressed="${id===current}">${name}</button>`).join('')}</div>`;
const swatches=(key,options,label)=>`<div class="color-options" role="group" aria-label="${label}">${options.map(([color,name])=>`<button type="button" aria-label="${name}" aria-pressed="${state[key]===color}" data-${key==='color'?'color':'pool-color'}="${color}" style="--swatch:${color}"></button>`).join('')}</div>`;
function deviceRow(device,compact=false){
  const {id,name,type,icon:visual,min,max}=device;
  const active=isOn(id);
  const tone=type==='light'&&active?'warm':(visual==='agua'||visual==='piscina')&&active?'green':'';
  const energy=state.energy;
  if(id==='solar')return row(bubble('sol',energy.solar?'green':''),name,energy.solar?`${kw(energy.solar)} agora · 14 painéis`:'Sem produção durante a noite');
  if(id==='bateria'){
    const flow=energy.battery>50?`a carregar ${kw(energy.battery)}`:energy.battery<-50?`a alimentar a casa · ${kw(energy.battery)}`:'em espera';
    return row(bubble('bateria','green'),name,`${state.batteryLevel}% · ${flow}`);
  }
  if(device.colors&&!compact)return `<div class="equipment">${row(bubble(visual,tone),name,statusText(device,active),toggle(id,name,active))}${swatches(device.colors,device.colors==='color'?ambientColors:poolColors,'Cor da '+name.toLowerCase())}</div>`;
  if(id==='carregador'){
    const {status,power}=energy.charger;
    return row(bubble(visual,power?'green':''),name,`${status}${power?' · '+kw(power):''} · carro a ${carLevel}%`,toggle(id,name,active));
  }
  if(type==='cover'){
    const verb=active?'Fechar':'Abrir';
    return row(bubble(visual),name,statusText(device,active),`<button class="action cover-action" aria-label="${verb} ${name.toLowerCase()}" data-toggle="${id}">${verb}</button>`);
  }
  if(type==='lock'){
    const verb=active?'Destrancar':'Trancar';
    return row(bubble(visual,active?'':'warm'),name,statusText(device,active)+(state.door?' · porta aberta':''),`<button class="action" aria-label="${verb} a porta" data-toggle="${id}">${verb}</button>`);
  }
  if(type==='valve'){
    const verb=active?'Fechar':'Abrir';
    return row(bubble(visual,active?'green':'warm'),name,active?'Aberta · água disponível':'Fechada',`<button class="action" aria-label="${verb} a válvula de água" data-toggle="${id}">${verb}</button>`);
  }
  if(type==='climate'){
    const target=state.targets[id];
    const info=`${device.now} · alvo ${target} °C`;
    if(compact)return row(bubble(visual,active?'warm':''),name,statusText(device,active)+' · alvo '+target+' °C',toggle(id,name,active));
    return `<div class="equipment">${row(bubble(visual,active?'warm':''),name,statusText(device,active)+' · '+info,toggle(id,name,active))}
      <div class="stepper"><span>Temperatura alvo</span><button class="action" aria-label="Diminuir ${name.toLowerCase()}" data-step="${id}:-1" ${target<=min?'disabled':''}>−</button><output>${target} °C</output><button class="action" aria-label="Aumentar ${name.toLowerCase()}" data-step="${id}:1" ${target>=max?'disabled':''}>+</button></div></div>`;
  }
  return row(bubble(visual,tone),name,statusText(device,active),toggle(id,name,active));
}
const group=(list,compact=false)=>`<div class="group">${list.map(device=>deviceRow(device,compact)).join('')}</div>`;
const eventList=(events,empty)=>events.length?`<ul class="group events">${events.map(event=>`<li class="row">${bubble(event.alert?'seguranca':'atividade',event.alert?'warm':'')}<div class="row-text"><strong>${event.text}</strong><span>${event.alert?'Aviso simulado · '+event.kind:event.kind}</span></div><time>${event.time}</time></li>`).join('')}</ul>`:`<p class="empty group">${empty}</p>`;

// ---------- Ecrãs ----------
function home(){
  const energy=state.energy;
  const lights=devices.filter(device=>device.type==='light'&&isOn(device.id)).length;
  const [,modeLabel]=alarmMode();
  const status=`${lights} ${lights===1?'luz acesa':'luzes acesas'} · alarme ${modeLabel.toLowerCase()} · ${energy.solar?kw(energy.solar)+' de sol':'bateria a '+state.batteryLevel+'%'}`;
  const shortcut=id=>{
    const device=byId[id],active=isOn(id);
    return `<button class="tile shortcut" data-toggle="${id}" aria-pressed="${active}">${bubble(device.icon,active?(device.type==='light'?'warm':'green'):'')}<strong>${device.short}</strong><span>${statusText(device,active)}</span></button>`;
  };
  return `${heading(state.night?'Boa noite':'Boa tarde',status)}
    ${section('Cenários',`<div class="tiles scenes big">${scenes.map(scene=>`<button class="tile scene" data-scene="${scene.id}" aria-pressed="${state.scene===scene.id}">${bubble(scene.icon,'lilac')}<strong>${scene.name}</strong><span>${scene.detail}</span></button>`).join('')}</div>`)}
    ${section('Atalhos',`<div class="tiles shortcuts">${quickIds.map(shortcut).join('')}</div>`)}`;
}
function roomView(room){
  if(room){
    const list=devices.filter(device=>device.room===room.id);
    return `<a class="text-link back" href="#divisoes">${icon('back',16)} Divisões</a>${heading(room.name,floors.find(([id])=>id===room.floor)[1])}
      ${group(list)}${room.id==='entrada'?`<div class="group">${row(bubble('porta',state.door?'warm':''),'Porta da entrada',state.door?'Aberta':'Fechada',`<button class="action" data-event="door">${state.door?'Fechar':'Abrir'}</button>`)}</div>`:''}`;
  }
  return `${heading('Divisões','Escolhe uma divisão e a casa aproxima-se.')}
    ${floors.map(([floor,label])=>section(label,`<div class="tiles">${rooms.filter(item=>item.floor===floor).map(item=>{
      const list=devices.filter(device=>device.room===item.id);
      const active=list.filter(device=>isOn(device.id)&&!['cover','lock','valve'].includes(device.type)).length;
      return `<a class="tile room" href="#divisoes/${item.id}">${bubble(item.icon,active?'warm':'')}<strong>${item.name}</strong><span>${active?`${active} ${active===1?'ligado':'ligados'}`:`${list.length} ${list.length===1?'controlo':'controlos'}`}</span></a>`;
    }).join('')}</div>`)).join('')}`;
}
function security(){
  const [,,modeDetail]=alarmMode();
  const visitor=state.visitor&&!state.visitor.admitted;
  const intercom=visitor?section('Videoporteiro',`<div class="group intercom">
      <div class="camera-preview"><img id="bell-frame" alt="Imagem simulada do videoporteiro"><span>Ao vivo · portão</span></div>
      ${row(bubble('sino','warm'),'Está alguém ao portão','Estafeta com uma encomenda')}
      <div class="intercom-actions"><button class="action primary" data-visitor="admit">Abrir portão</button><button class="action" data-visitor="dismiss">Dispensar</button></div>
    </div>`):'';
  const camera=visitor?'':section('Câmara do jardim',`<div class="group"><div class="camera-preview"><img id="camera-frame" alt="Vista simulada da câmara do jardim"><span>Ao vivo · Jardim</span>${state.cameraEvent&&Date.now()-state.cameraEvent<5000?'<b class="detected">Movimento</b>':''}</div></div>`);
  return `${heading('Segurança','Alarme, câmara e sensores.')}
    <div class="group alarm-card ${state.alarm}">${row(bubble('seguranca',state.alarm==='off'?'green':'warm'),modeDetail,state.alarm==='off'?'A casa regista movimento sem disparar.':'Movimento e aberturas geram avisos.')}${segmented('Modo do alarme','alarm',alarmModes,state.alarm)}</div>
    ${intercom}
    ${section('Experimenta',`<div class="tiles sim">
      <button class="tile scene" data-event="bell">${bubble('sino','lilac')}<strong>Tocar à campainha</strong></button>
      <button class="tile scene" data-event="motion">${bubble('pessoa','warm')}<strong>Movimento no jardim</strong></button>
      <button class="tile scene" data-event="flood">${bubble('agua')}<strong>Fuga de água</strong></button>
    </div>`)}
    ${camera}
    ${state.flood?section('Sensor de inundação',`<div class="group">${row(bubble('agua','warm'),'Água na lavandaria','A válvula fechou sozinha','<button class="action" data-resolve="flood">Resolver</button>')}</div>`):''}
    ${state.events.some(event=>event.alert)?section('Avisos',eventList(state.events.filter(event=>event.alert).slice(0,3),'')):''}`;
}
function flowDiagram(e){
  const tone={solar:'#e0a32b',grid:'#6c7f99',battery:'#2f9e6e'};
  const lines=[
    ['M160 64 V106',e.solar>0,tone.solar],
    ['M74 132 H134',e.grid>40,tone.grid],
    ['M246 132 H186',e.battery<-40,tone.battery],
    ['M180 52 Q236 66 254 108',e.battery>40,tone.solar],
    ['M140 52 Q84 66 66 108',e.grid<-40,tone.solar],
  ];
  const node=(x,y,image,color,label,value)=>`<circle cx="${x}" cy="${y}" r="24" fill="#f7faff" stroke="${color}" stroke-width="2"/><svg x="${x-11}" y="${y-11}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[image]}"/></svg><text x="${x}" y="${y+40}" class="flow-label">${label}</text><text x="${x}" y="${y+54}" class="flow-value">${value}</text>`;
  const gridLabel=e.grid>40?'A importar':e.grid<-40?'A exportar':'Rede';
  const batteryLabel=e.battery>40?'A carregar':e.battery<-40?'A descarregar':'Bateria';
  return `<svg class="flow" viewBox="0 0 320 200" role="img" aria-label="Fluxo de energia: solar ${kw(e.solar)}, consumo ${kw(e.load)}, rede ${kw(e.grid)}, bateria ${kw(e.battery)}">
    ${lines.map(([d,active,color])=>`<path d="${d}" class="line ${active?'active':''}" style="--tone:${color}"/>`).join('')}
    <circle cx="160" cy="38" r="24" fill="#f7faff" stroke="${tone.solar}" stroke-width="2"/><svg x="149" y="27" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${tone.solar}" stroke-width="1.8" stroke-linecap="round"><path d="${paths.sol}"/></svg>
    <text x="194" y="34" class="flow-label" text-anchor="start">Solar</text><text x="194" y="48" class="flow-value" text-anchor="start">${kw(e.solar)}</text>
    ${node(48,132,'energia',tone.grid,gridLabel,kw(e.grid))}
    ${node(160,132,'casa','#1d58a5','Casa',kw(e.load))}
    ${node(272,132,'bateria',tone.battery,`${batteryLabel} · ${state.batteryLevel}%`,kw(e.battery))}
  </svg>`;
}
function energy(){
  const e=state.energy;
  const samples=[18.4,21.6,15.2,22.8,24.1,19.7,state.night?23.4:14.2];
  return `${heading('Energia','A casa usa primeiro o sol, depois a bateria.')}
    <div class="group chart-panel">${flowDiagram(e)}</div>
    ${group([byId.carregador],true)}
    ${section('Últimos 7 dias',`<div class="group chart-panel"><p>Produção solar · kWh</p><div class="chart">
      ${samples.map((value,i)=>`<div class="bar-col" aria-label="${number(value)} kWh"><span class="bar ${i===6?'today':''}" style="--height:${value/26*100}%" title="${number(value)} kWh"></span><span>${['Seg','Ter','Qua','Qui','Sex','Sáb','Hoje'][i]}</span></div>`).join('')}
    </div></div>`)}`;
}

// ---------- Estado e eventos ----------
function render(){
  const {page,room}=route();
  for(const link of nav.querySelectorAll('a')){
    if(link.dataset.page===page)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  state.energy=computeEnergy();
  state.charging=state.energy.charger.power>0;
  const screens={casa:home,divisoes:()=>roomView(room),seguranca:security,energia:energy};
  const scrollTop=scroll.scrollTop;
  view.innerHTML=screens[page]();
  scroll.scrollTop=scrollTop;
  house?.update(state,page==='divisoes'?room?.id||null:null);
  const [,modeLabel]=alarmMode();
  document.querySelector('#house-mode').textContent=modeLabel+' · '+(state.night?'noite':'dia');
  document.querySelector('.house-mode').classList.toggle('armed',state.alarm!=='off');
  document.querySelector('.house-panel').classList.toggle('night',state.night);
  dayNight.setAttribute('aria-pressed',String(state.night));
  dayNight.setAttribute('aria-label',state.night?'Mudar para dia':'Mudar para noite');
  dayNight.innerHTML=icon(state.night?'noite':'sol',16)+`<span>${demoTime()}</span>`;
  clearInterval(cameraTimer);
  if(page==='seguranca'){
    refreshCameras();
    cameraTimer=setInterval(refreshCameras,1400);
  }
}
function refreshCameras(){
  const frame=view.querySelector('#camera-frame');
  const bell=view.querySelector('#bell-frame');
  if(!frame&&!bell)return clearInterval(cameraTimer);
  if(frame){const url=house?.capture('jardim');if(url)frame.src=url;}
  if(bell){const url=house?.capture('entrada');if(url)bell.src=url;}
}
function log(text,kind,alert=false){
  const time=new Intl.DateTimeFormat('pt-PT',{hour:'2-digit',minute:'2-digit'}).format(new Date());
  state.events=[{text,kind,alert,time},...state.events].slice(0,50);
  if(alert)notify(text);
}
function notify(text,go='',duration=2600){
  const label=document.createElement('strong');
  const content=document.createElement('p');
  label.textContent=go?'IntegroLink · Videoporteiro':'IntegroLink · Aviso simulado';
  content.textContent=text;
  notice.replaceChildren(label,content);
  notice.dataset.go=go;
  notice.classList.toggle('clickable',!!go);
  notice.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>notice.classList.remove('visible'),duration);
}
notice.addEventListener('click',()=>{
  if(!notice.dataset.go)return;
  showModel(false);
  location.hash=notice.dataset.go;
  notice.classList.remove('visible');
});
function raise(text,kind){
  log(text,kind,true);
  state.alarmAt=Date.now();
}
function scheduleGateClose(){
  for(const [id,delay] of [['portao',9000],['portao-entrada',11000]]){
    clearTimeout(gateTimers[id]);
    if(state.values[id])gateTimers[id]=setTimeout(()=>{
      if(!state.values[id])return;
      toggleDevice(id,'auto');render();
    },delay);
  }
}
function toggleDevice(id,source){
  const device=byId[id];
  if(!device||device.type==='info')return;
  const active=state.values[id]=!state.values[id];
  state.scene=null;
  if(['portao','portao-entrada'].includes(id))scheduleGateClose();
  const intrusion=source==='house'&&device.type==='light'&&active&&state.alarm==='away';
  const origin=source==='house'?'Casa 3D':source==='auto'?'Automatização':'App';
  if(intrusion)raise(device.name+' ligada durante a ausência',origin);
  else log(device.name+' · '+statusText(device,active).toLowerCase(),origin);
}
function setAlarm(mode){
  if(state.alarm===mode)return;
  state.alarm=mode;state.scene=null;
  log(alarmMode()[2],'Segurança');
}
function setNight(night){
  state.night=night;
  log(night?'Anoiteceu · hora simulada 23:30':'Amanheceu · hora simulada 13:30','Hora do dia');
  if(night){
    setAll(state,shutters,false);
    state.values['exterior-luz']=true;
    log('Ao anoitecer · estores fechados e jardim iluminado','Automatização');
  }
}
function simulate(event){
  if(event==='door'){
    if(!state.door&&state.values.fechadura){state.values.fechadura=false;log('Fechadura destrancada','Fechadura');}
    state.door=!state.door;
    if(state.door)state.values['entrada-luz']=true;
    if(state.door&&state.alarm!=='off')raise('Porta da entrada aberta com o alarme ligado','Sensor de abertura');
    else log('Porta da entrada '+(state.door?'aberta':'fechada'),'Sensor de abertura');
  }else if(event==='motion'){
    state.cameraEvent=Date.now();
    if(state.alarm!=='off')raise('Movimento detetado no jardim','Câmara do jardim');
    else log('Movimento no jardim','Câmara do jardim');
  }else if(event==='bell'){
    clearTimeout(visitorTimer);
    state.visitor={at:Date.now(),admitted:0};
    log('Tocaram à campainha','Videoporteiro');
    notify('Está alguém ao portão. Toca aqui para ver.','seguranca',5200);
  }else if(event==='flood'){
    state.flood=true;
    log('Água detetada na lavandaria','Sensor de inundação',true);
    if(state.values.valvula){state.values.valvula=false;log('Válvula de água fechada','Automatização');}
  }
}
function reset(){
  for(const timer of Object.values(gateTimers))clearTimeout(timer);
  clearTimeout(visitorTimer);clearInterval(cameraTimer);
  state=baseline();showModel(false);
  clearTimeout(noticeTimer);notice.classList.remove('visible');
  house?.resetView();
  if(location.hash!=='#casa')location.hash='casa';
  scroll.scrollTop=0;
}

nav.innerHTML=pages.map(([id,label,visual])=>`<a href="#${id}" data-page="${id}">${icon(visual,20)}<span>${label}</span></a>`).join('');
const demoReset=document.querySelector('#demo-reset');
demoReset.innerHTML=icon('reset',18);
demoReset.addEventListener('click',()=>{reset();render();if(!welcome.open)welcome.showModal();});
const fullscreen=document.querySelector('#fullscreen');
fullscreen.innerHTML=icon('fullscreen');
fullscreen.hidden=!document.fullscreenEnabled;
fullscreen.addEventListener('click',async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{fullscreen.hidden=true;}
});
document.querySelector('#house-overview').innerHTML=icon('focus',18);
dayNight.addEventListener('click',()=>{setNight(!state.night);render();});
house=createHouse({
  host:document.querySelector('#house-viewport'),labels:document.querySelector('#house-labels'),rooms,devices,icon,
  onRoom:id=>{location.hash='divisoes/'+id;},
  onDevice:id=>{toggleDevice(id,'house');render();},
  onDoor:()=>{simulate('door');render();},
  onLevel:()=>{if(route().room)location.hash='divisoes';},
});
document.querySelector('#house-overview').addEventListener('click',()=>{
  if(route().room)location.hash='divisoes';
  house?.resetView();
});
document.querySelector('#house-zoom-in').addEventListener('click',()=>house?.zoom(1.22));
document.querySelector('#house-zoom-out').addEventListener('click',()=>house?.zoom(1/1.22));
view.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {toggle:deviceId,scene,step,event:eventId,color,poolColor,alarm,visitor,resolve}=button.dataset;
  if(deviceId)toggleDevice(deviceId,'app');
  else if(alarm)setAlarm(alarm);
  else if(color){state.color=color;state.values.rgb=true;state.scene=null;}
  else if(poolColor){state.poolColor=poolColor;state.values['piscina-luz']=true;state.scene=null;}
  else if(scene){
    const selected=scenes.find(item=>item.id===scene);
    if(state.scene===scene){state.scene=null;log(selected.name+' · desselecionado','Cenário');}
    else{selected.apply(state);state.scene=scene;scheduleGateClose();log(selected.name,'Cenário');}
  }else if(step){
    const [id,delta]=step.split(':');
    const device=byId[id];
    state.targets[id]=Math.max(device.min,Math.min(device.max,state.targets[id]+Number(delta)));
    log(device.name+' · alvo '+state.targets[id]+' °C','App');
  }else if(eventId)simulate(eventId);
  else if(visitor==='admit'&&state.visitor){
    state.visitor.admitted=Date.now();
    log('Portão pedonal aberto pelo videoporteiro','App');
    showModel(true);
    clearTimeout(visitorTimer);
    visitorTimer=setTimeout(()=>{state.visitor=null;log('Encomenda entregue à porta','Videoporteiro');render();},7800);
  }else if(visitor==='dismiss'){state.visitor=null;log('Visita dispensada','Videoporteiro');}
  else if(resolve==='flood'){state.flood=false;state.values.valvula=true;log('Sensor de inundação reposto','Segurança');}
  else if(button.hasAttribute('data-reset'))reset();
  else return;
  const attr=Object.keys(button.dataset)[0];
  const value=button.dataset[attr];
  render();
  const key=attr.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
  view.querySelector(`[data-${key}="${value}"]`)?.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>{scroll.scrollTop=0;render();});
document.addEventListener('fullscreenchange',()=>fullscreen.setAttribute('aria-label',document.fullscreenElement?'Sair do ecrã inteiro':'Ecrã inteiro'));
// Atualiza o ecrã quando um efeito temporário termina (movimento detetado, portões automáticos).
setInterval(()=>{if(state.cameraEvent&&Date.now()-state.cameraEvent<6500&&route().page==='seguranca')render();},2500);
render();
welcome.showModal();
