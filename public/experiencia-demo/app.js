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
  {id:'sala',name:'Sala',icon:'sofa',floor:0}, {id:'cozinha',name:'Cozinha',icon:'cozinha',floor:0},
  {id:'escritorio',name:'Escritório',icon:'computador',floor:0}, {id:'entrada',name:'Entrada',icon:'porta',floor:0},
  {id:'garagem',name:'Garagem',icon:'carro',floor:0}, {id:'tecnica',name:'Lavandaria e técnica',icon:'ferramenta',floor:0},
  {id:'suite',name:'Suite',icon:'cama',floor:1}, {id:'quarto',name:'Quarto',icon:'noite',floor:1},
  {id:'banho',name:'Casa de banho',icon:'banho',floor:1},
  {id:'exterior',name:'Jardim',icon:'flor',floor:'ext'}, {id:'piscina',name:'Piscina',icon:'piscina',floor:'ext'},
];
const floors = [[0,'Rés-do-chão'],[1,'1.º andar'],['ext','Exterior']];
// g indica o género e número da palavra, para escrever "Ligada", "Abertos", etc.
const devices = [
  {id:'sala-luz',name:'Luz da sala',room:'sala',type:'light',icon:'luz',g:'f',initial:true},
  {id:'rgb',name:'Fita LED ambiente',room:'sala',type:'light',icon:'luz',g:'f',initial:false,colors:'color'},
  {id:'sala-estore',name:'Estores da sala',room:'sala',type:'cover',icon:'estore',g:'mp',initial:true},
  {id:'tv',name:'Televisão',room:'sala',type:'switch',icon:'tv',g:'f',initial:false},
  {id:'audio-sala',name:'Colunas da sala',room:'sala',type:'media',icon:'musica',g:'fp',initial:false},
  {id:'clima',name:'Ar condicionado',room:'sala',type:'climate',icon:'temperatura',g:'m',initial:false,min:16,max:28,target:22,now:'24,1 °C na sala'},
  {id:'cozinha-luz',name:'Luz da cozinha',room:'cozinha',type:'light',icon:'luz',g:'f',initial:true},
  {id:'bancada',name:'Luz da bancada',room:'cozinha',type:'light',icon:'luz',g:'f',initial:false},
  {id:'exaustor',name:'Exaustor',room:'cozinha',type:'switch',icon:'atividade',g:'m',initial:false},
  {id:'office-luz',name:'Luz do escritório',room:'escritorio',type:'light',icon:'luz',g:'f',initial:false},
  {id:'secretaria',name:'Candeeiro de secretária',room:'escritorio',type:'light',icon:'luz',g:'m',initial:false},
  {id:'office-estore',name:'Estore do escritório',room:'escritorio',type:'cover',icon:'estore',g:'m',initial:true},
  {id:'tomada',name:'Tomada da secretária',room:'escritorio',type:'switch',icon:'energia',g:'f',initial:false},
  {id:'entrada-luz',name:'Luz da entrada',room:'entrada',type:'light',icon:'luz',g:'f',initial:false},
  {id:'fechadura',name:'Fechadura da porta',room:'entrada',type:'lock',icon:'cadeado',g:'f',initial:true},
  {id:'presenca',name:'Luz ao abrir a porta',room:'entrada',type:'switch',icon:'seguranca',g:'f',initial:true,auto:true,detail:'Acende a entrada quando a porta abre'},
  {id:'garagem-luz',name:'Luz da garagem',room:'garagem',type:'light',icon:'luz',g:'f',initial:false},
  {id:'portao',name:'Portão da garagem',room:'garagem',type:'cover',icon:'carro',g:'m',initial:false},
  {id:'carregador',name:'Carregador elétrico',room:'garagem',type:'switch',icon:'energia',g:'m',initial:true},
  {id:'portao-auto',name:'Fecho automático dos portões',room:'garagem',type:'switch',icon:'portao',g:'m',initial:true,auto:true,detail:'Fecha os portões alguns segundos depois de abrir'},
  {id:'tecnica-luz',name:'Luz da lavandaria',room:'tecnica',type:'light',icon:'luz',g:'f',initial:false},
  {id:'solar',name:'Produção fotovoltaica',room:'tecnica',type:'info',icon:'sol'},
  {id:'bateria',name:'Bateria doméstica',room:'tecnica',type:'info',icon:'bateria'},
  {id:'agua-quente',name:'Termoacumulador',room:'tecnica',type:'climate',icon:'agua',g:'m',initial:false,min:40,max:65,target:55,now:'49 °C no depósito'},
  {id:'valvula',name:'Válvula de água',room:'tecnica',type:'valve',icon:'valvula',g:'f',initial:true},
  {id:'solar-prioridade',name:'Carregar com excedente solar',room:'tecnica',type:'switch',icon:'sol',g:'m',initial:true,auto:true,detail:'O carro carrega primeiro com energia dos painéis'},
  {id:'suite-luz',name:'Luz da suite',room:'suite',type:'light',icon:'luz',g:'f',initial:false},
  {id:'leitura',name:'Candeeiros de cabeceira',room:'suite',type:'light',icon:'luz',g:'mp',initial:false},
  {id:'suite-cortinas',name:'Cortinas da suite',room:'suite',type:'cover',icon:'cortina',g:'fp',initial:true},
  {id:'suite-estore',name:'Estore da suite',room:'suite',type:'cover',icon:'estore',g:'m',initial:true},
  {id:'clima-suite',name:'Ar condicionado da suite',room:'suite',type:'climate',icon:'temperatura',g:'m',initial:false,min:16,max:28,target:21,now:'23,2 °C na suite'},
  {id:'quarto-luz',name:'Luz do quarto',room:'quarto',type:'light',icon:'luz',g:'f',initial:false},
  {id:'presenca-noite',name:'Luz de presença',room:'quarto',type:'light',icon:'luz',g:'f',initial:false},
  {id:'quarto-estore',name:'Estore do quarto',room:'quarto',type:'cover',icon:'estore',g:'m',initial:true},
  {id:'clima-quarto',name:'Ar condicionado do quarto',room:'quarto',type:'climate',icon:'temperatura',g:'m',initial:false,min:16,max:28,target:21,now:'23,5 °C no quarto'},
  {id:'banho-luz',name:'Luz da casa de banho',room:'banho',type:'light',icon:'luz',g:'f',initial:false},
  {id:'piso-radiante',name:'Piso radiante',room:'banho',type:'climate',icon:'onda',g:'m',initial:false,min:18,max:30,target:24,now:'21 °C no chão'},
  {id:'toalheiro',name:'Toalheiro elétrico',room:'banho',type:'switch',icon:'onda',g:'m',initial:false},
  {id:'exterior-luz',name:'Iluminação do jardim',room:'exterior',type:'light',icon:'luz',g:'f',initial:false},
  {id:'pergola',name:'Luzes da pérgula',room:'exterior',type:'light',icon:'luz',g:'fp',initial:false},
  {id:'pergola-lamelas',name:'Lamelas da pérgula',room:'exterior',type:'cover',icon:'pergola',g:'fp',initial:true},
  {id:'portao-entrada',name:'Portão de entrada',room:'exterior',type:'cover',icon:'portao',g:'m',initial:false},
  {id:'rega',name:'Rega do relvado',room:'exterior',type:'switch',icon:'agua',g:'f',initial:false},
  {id:'rega-canteiros',name:'Rega gota a gota dos canteiros',room:'exterior',type:'switch',icon:'flor',g:'f',initial:false},
  {id:'rega-auto',name:'Rega inteligente',room:'exterior',type:'switch',icon:'agua',g:'f',initial:true,auto:true,detail:'Adia a rega quando a previsão indica chuva'},
  {id:'piscina-luz',name:'Luz da piscina',room:'piscina',type:'light',icon:'luz',g:'f',initial:false,colors:'poolColor'},
  {id:'cobertura',name:'Cobertura da piscina',room:'piscina',type:'cover',icon:'piscina',g:'f',initial:true},
  {id:'bomba',name:'Filtração',room:'piscina',type:'switch',icon:'piscina',g:'f',initial:true},
  {id:'piscina-calor',name:'Aquecimento da piscina',room:'piscina',type:'climate',icon:'temperatura',g:'m',initial:false,min:24,max:32,target:28,now:'Água a 26 °C'},
  {id:'audio-piscina',name:'Coluna exterior',room:'piscina',type:'media',icon:'musica',g:'f',initial:false},
  {id:'auto-anoitecer',name:'Ao anoitecer',room:null,type:'switch',icon:'noite',g:'m',initial:true,auto:true,detail:'Fecha os estores e acende o jardim'},
  {id:'auto-agua',name:'Fuga de água',room:null,type:'switch',icon:'valvula',g:'f',initial:true,auto:true,detail:'Fecha a válvula de água automaticamente'},
  {id:'auto-fumo',name:'Deteção de fumo',room:null,type:'switch',icon:'fumo',g:'f',initial:true,auto:true,detail:'Abre os estores, acende as luzes e desliga o ar condicionado'},
];
const byId = Object.fromEntries(devices.map(device => [device.id, device]));
const controllable = devices.filter(device => device.type !== 'info');
const pages=[['casa','Casa','casa'],['divisoes','Divisões','divisoes'],['seguranca','Segurança','seguranca'],['energia','Energia','energia'],['mais','Mais','mais']];
const shutters=['sala-estore','office-estore','suite-estore','quarto-estore'];
const setAll=(s,ids,value)=>{for(const id of ids)s.values[id]=value;};
const lightsOff=(s,keep=[])=>{for(const device of devices)if(device.type==='light'&&!keep.includes(device.id))s.values[device.id]=false;};
const scenes=[
  {id:'morning',name:'Bom dia',icon:'sol',apply(s){
    setAll(s,[...shutters,'suite-cortinas','cozinha-luz','audio-sala','toalheiro','piso-radiante'],true);
    setAll(s,['leitura','presenca-noite','exterior-luz','pergola','piscina-luz'],false);s.alarm='off';
  }},
  {id:'arrival',name:'Cheguei',icon:'casa',apply(s){s.alarm='off';s.values.fechadura=false;setAll(s,['entrada-luz','sala-luz','sala-estore','clima'],true);}},
  {id:'leave',name:'Saí de casa',icon:'cadeado',apply(s){
    lightsOff(s);setAll(s,['tv','audio-sala','audio-piscina','clima','clima-suite','clima-quarto','exaustor','portao','portao-entrada','toalheiro'],false);
    s.values.fechadura=true;s.door=false;s.alarm='away';
  }},
  {id:'cinema',name:'Cinema',icon:'tv',apply(s){setAll(s,['sala-estore','sala-luz'],false);setAll(s,['rgb','tv','audio-sala'],true);s.color='#9875ff';}},
  {id:'pool',name:'Festa na piscina',icon:'piscina',apply(s){setAll(s,['piscina-luz','cobertura','bomba','audio-piscina','pergola','pergola-lamelas','exterior-luz'],true);}},
  {id:'night',name:'Boa noite',icon:'noite',apply(s){
    lightsOff(s);s.values['presenca-noite']=true;
    setAll(s,[...shutters,'suite-cortinas','tv','audio-sala','audio-piscina','portao','portao-entrada'],false);
    s.values.fechadura=true;s.door=false;s.alarm='night';
  }},
];
const quickIds=['sala-luz','sala-estore','portao-entrada','portao','piscina-luz','clima'];
const ambientColors=[['#ffc179','Âmbar'],['#9875ff','Lilás'],['#60caff','Azul'],['#ff739e','Rosa']];
const poolColors=[['#3fd0ff','Azul'],['#36e2b4','Turquesa'],['#a77bff','Violeta'],['#fff4dc','Branco quente']];
const alarmModes=[['off','Em casa','Alarme desarmado'],['night','Noite','Perímetro armado'],['away','Ausente','Alarme total armado']];
const cameraNames={jardim:'Jardim',entrada:'Entrada',garagem:'Garagem'};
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
  if(device.auto)return active?'Ativa':'Desativada';
  return word(device,active?'on':'off');
}

const baseline=()=>({
  alarm:'off',night:false,scene:null,color:'#9875ff',poolColor:'#3fd0ff',chargeStart:'22:00',chargeEnd:'08:00',chargeLimit:80,
  door:false,events:[],cameraEvent:null,camera:'jardim',alarmAt:0,smokeAt:0,smoke:false,flood:false,visitor:null,batteryLevel:68,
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
  return {page:[...pages.map(([id])=>id),'atividade'].includes(page)?page:'casa',room:rooms.find(item=>item.id===roomId)};
};

// ---------- Energia simulada ----------
function inSchedule(){
  const {chargeStart:start,chargeEnd:end}=state,time=demoTime();
  return start===end||(start<end?time>=start&&time<end:time>=start||time<end);
}
function computeEnergy(){
  const v=state.values,t=state.targets;
  const parts={'Climatização':0,'Água quente':0,'Piscina':0,'Carregador':0,'Iluminação':0,'Outros':240};
  parts['Iluminação']=devices.filter(device=>device.type==='light'&&v[device.id]).length*14;
  if(v.clima)parts['Climatização']+=520+Math.max(0,24-t.clima)*55;
  for(const id of ['clima-suite','clima-quarto'])if(v[id])parts['Climatização']+=360+Math.max(0,24-t[id])*40;
  if(v['piso-radiante'])parts['Climatização']+=650;
  if(v.toalheiro)parts['Climatização']+=300;
  if(v['agua-quente'])parts['Água quente']+=1250;
  if(v.bomba)parts['Piscina']+=750;
  if(v['piscina-calor'])parts['Piscina']+=1900;
  for(const [id,watts] of [['tv',110],['audio-sala',35],['audio-piscina',30],['exaustor',120],['tomada',90],['rega',60],['rega-canteiros',25]])if(v[id])parts['Outros']+=watts;
  const solar=state.night?0:solarPeak;
  const baseLoad=Object.values(parts).reduce((a,b)=>a+b,0);
  let charger={status:'Em pausa',power:0};
  if(v.carregador){
    const surplus=solar-baseLoad;
    if(carLevel>=state.chargeLimit)charger={status:'Limite atingido',power:0};
    else if(v['solar-prioridade']&&surplus>=1400)charger={status:'A carregar com energia solar',power:Math.min(Math.round(surplus/100)*100,7400)};
    else if(inSchedule())charger={status:'A carregar · tarifa de vazio',power:3700};
    else charger={status:v['solar-prioridade']?'À espera de excedente solar':'A aguardar o horário',power:0};
  }
  parts['Carregador']=charger.power;
  const load=baseLoad+charger.power;
  const surplus=solar-load;
  let battery=0;
  if(surplus>0&&state.batteryLevel<100)battery=Math.min(surplus,3300);
  if(surplus<0&&state.batteryLevel>10)battery=-Math.min(-surplus,3300);
  return {solar,load,battery,grid:load+battery-solar,parts,charger};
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
  const tone=type==='light'&&active?'warm':(visual==='agua'||visual==='piscina'||type==='media')&&active?'green':'';
  const energy=state.energy;
  if(id==='solar')return row(bubble('sol',energy.solar?'green':''),name,energy.solar?`${kw(energy.solar)} agora · 14 painéis`:'Sem produção durante a noite');
  if(id==='bateria'){
    const flow=energy.battery>50?`a carregar ${kw(energy.battery)}`:energy.battery<-50?`a alimentar a casa · ${kw(energy.battery)}`:'em espera';
    return row(bubble('bateria','green'),name,`${state.batteryLevel}% · ${flow}`);
  }
  if(device.auto)return row(bubble(visual),name,device.detail,toggle(id,name,active));
  if(device.colors)return `<div class="equipment">${row(bubble(visual,tone),name,statusText(device,active),toggle(id,name,active))}${swatches(device.colors,device.colors==='color'?ambientColors:poolColors,'Cor da '+name.toLowerCase())}</div>`;
  if(id==='carregador'){
    const {status}=energy.charger;
    if(compact)return row(bubble(visual,energy.charger.power?'green':''),name,`${status} · bateria ${carLevel}%`,toggle(id,name,active));
    return `<div class="equipment">${row(bubble(visual,energy.charger.power?'green':''),name,`${status}${energy.charger.power?' · '+kw(energy.charger.power):''} · carro a ${carLevel}%`,toggle(id,name,active))}
      <div class="charge-options"><label>Início<input type="time" data-setting="chargeStart" value="${state.chargeStart}"></label><label>Fim<input type="time" data-setting="chargeEnd" value="${state.chargeEnd}"></label><label>Limite<select data-setting="chargeLimit">${[60,70,80,90,100].map(value=>`<option value="${value}" ${value===state.chargeLimit?'selected':''}>${value}%</option>`).join('')}</select></label></div>
      <p class="charge-clock">Tarifa bi-horária · hora da simulação ${demoTime()}</p></div>`;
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
  if(type==='media')return row(bubble(visual,tone),name,active?'A tocar · Lista Verão IntegroLink':'Em pausa',toggle(id,name,active));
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
  const [,modeLabel,modeDetail]=alarmMode();
  return `${heading(state.night?'Boa noite':'Boa tarde','A tua casa, em tempo real.')}
    <div class="summary">
      ${stat('temperatura','Interior · '+(state.night?'17':'26')+' °C lá fora','22,5 °C')}
      ${stat('luz','Luzes acesas',String(lights),lights?'warm':'')}
      ${stat('sol',state.night?'Produção solar':'A produzir',kw(energy.solar),'green')}
      ${stat('energia','Consumo agora',kw(energy.load))}
    </div>
    <div class="group mode-control">${row(bubble('seguranca',state.alarm==='off'?'green':'warm'),'Modo da casa',modeDetail)}${segmented('Modo da casa','alarm',alarmModes,state.alarm)}</div>
    ${section('Cenários',`<div class="tiles scenes">${scenes.map(scene=>`<button class="tile scene" data-scene="${scene.id}" aria-pressed="${state.scene===scene.id}">${bubble(scene.icon,'lilac')}<strong>${scene.name}</strong></button>`).join('')}</div>`)}
    ${section('Favoritos',group(quickIds.map(id=>byId[id]),true),'<a class="text-link" href="#divisoes">Ver divisões</a>')}
    ${section('Agora',`<div class="group">${deviceRow(byId.carregador,true)}${row(bubble('piscina',isOn('cobertura')?'green':''),'Piscina',`${isOn('cobertura')?'Descoberta':'Coberta'} · água a 26 °C · filtração ${isOn('bomba')?'ligada':'desligada'}`,'<a class="action" href="#divisoes/piscina">Abrir</a>')}${deviceRow(byId.bateria)}</div>`)}`;
}
function roomView(room){
  if(room){
    const list=devices.filter(device=>device.room===room.id);
    return `<a class="text-link back" href="#divisoes">${icon('back',16)} Divisões</a>${heading(room.name,floors.find(([id])=>id===room.floor)[1])}
      ${group(list)}
      ${['exterior','entrada','garagem','piscina'].includes(room.id)?section('Vigilância','<a class="action" href="#seguranca">Ver câmaras e sensores</a>'):''}`;
  }
  return `${heading('Divisões','Escolhe uma divisão. A casa mostra o piso e aproxima-se automaticamente.')}
    ${floors.map(([floor,label])=>section(label,`<div class="tiles">${rooms.filter(item=>item.floor===floor).map(item=>{
      const list=devices.filter(device=>device.room===item.id&&device.type!=='info'&&!device.auto);
      const active=list.filter(device=>isOn(device.id)&&!['cover','lock','valve'].includes(device.type)).length;
      return `<a class="tile room" href="#divisoes/${item.id}">${bubble(item.icon,active?'warm':'')}<strong>${item.name}</strong><span>${active?`${active} ${active===1?'ligado':'ligados'} · `:''}${list.length} controlos</span></a>`;
    }).join('')}</div>`)).join('')}`;
}
function security(){
  const [,modeLabel,modeDetail]=alarmMode();
  const visitor=state.visitor&&!state.visitor.admitted;
  const intercom=visitor?section('Videoporteiro',`<div class="group intercom">
      <div class="camera-preview"><img id="bell-frame" alt="Imagem simulada do videoporteiro"><span>Ao vivo · portão</span></div>
      ${row(bubble('sino','warm'),'Está alguém ao portão','Estafeta com uma encomenda')}
      <div class="intercom-actions"><button class="action primary" data-visitor="admit">Abrir portão</button><button class="action" data-visitor="dismiss">Dispensar</button></div>
    </div>`):'';
  return `${heading('Segurança','Alarme, câmaras e sensores da casa.')}
    <div class="group alarm-card ${state.alarm}">${row(bubble('seguranca',state.alarm==='off'?'green':'warm'),modeDetail,state.alarm==='off'?'Os sensores registam atividade sem disparar o alarme.':'Movimento, aberturas e luzes ligadas na casa geram avisos.')}${segmented('Modo do alarme','alarm',alarmModes,state.alarm)}</div>
    ${intercom}
    ${section('Câmaras',`<div class="group">
      ${segmented('Escolher câmara','cam',Object.entries(cameraNames),state.camera)}
      <div class="camera-preview"><img id="camera-frame" alt="Vista simulada da câmara ${cameraNames[state.camera].toLowerCase()}"><span>Ao vivo · ${cameraNames[state.camera]}</span>${state.cameraEvent&&Date.now()-state.cameraEvent<5000&&state.camera==='jardim'?'<b class="detected">Movimento</b>':''}</div>
    </div>`)}
    ${section('Experimentar',`<div class="tiles sim">
      <button class="tile scene" data-event="motion">${bubble('pessoa','warm')}<strong>Movimento no jardim</strong></button>
      <button class="tile scene" data-event="bell">${bubble('sino','lilac')}<strong>Tocar à campainha</strong></button>
      <button class="tile scene" data-event="smoke">${bubble('fumo','warm')}<strong>Fumo na cozinha</strong></button>
      <button class="tile scene" data-event="flood">${bubble('agua')}<strong>Fuga de água</strong></button>
    </div>`)}
    ${section('Sensores e acessos',`<div class="group">
      ${row(bubble('fumo',state.smoke?'warm':'green'),'Detetor de fumo · cozinha',state.smoke?'Fumo detetado':'Sem deteção',state.smoke?'<button class="action" data-resolve="smoke">Repor</button>':'')}
      ${row(bubble('agua',state.flood?'warm':'green'),'Sensor de inundação · lavandaria',state.flood?'Água detetada':'Seco',state.flood?'<button class="action" data-resolve="flood">Resolver</button>':'')}
      ${row(bubble('porta'),'Porta da entrada',state.door?'Aberta':'Fechada',`<button class="action" data-event="door">${state.door?'Fechar':'Abrir'}</button>`)}
      ${deviceRow(byId.fechadura)}${deviceRow(byId['portao-entrada'])}${deviceRow(byId.portao)}
    </div>`)}
    ${section('Avisos',eventList(state.events.filter(event=>event.alert),'Os avisos aparecem aqui. Arma o alarme e experimenta um sensor.'),'<a class="text-link" href="#atividade">Atividade</a>')}`;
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
  const max=Math.max(...Object.values(e.parts),1);
  return `${heading('Energia','Produção, bateria e consumo mudam com cada comando.')}
    <div class="group chart-panel">${flowDiagram(e)}</div>
    ${section('Consumo por área',`<div class="group breakdown">${Object.entries(e.parts).map(([label,watts])=>`<div class="bar-row"><span>${label}</span><div class="track"><i style="--width:${watts/max*100}%"></i></div><strong>${watts?kw(watts):'—'}</strong></div>`).join('')}</div>`)}
    ${section('Últimos 7 dias',`<div class="group chart-panel"><p>Produção solar simulada · kWh</p><div class="chart">
      ${samples.map((value,i)=>`<div class="bar-col" aria-label="${number(value)} kWh"><span class="bar ${i===6?'today':''}" style="--height:${value/26*100}%" title="${number(value)} kWh"></span><span>${['Seg','Ter','Qua','Qui','Sex','Sáb','Hoje'][i]}</span></div>`).join('')}
    </div></div>`)}
    ${section('Equipamentos',group(['solar','bateria','carregador','agua-quente','clima','piscina-calor','bomba'].map(id=>byId[id])))}`;
}
function more(){
  return `${heading('Mais')}
    ${section('Automatizações',group(devices.filter(device=>device.auto)))}
    ${section('Demonstração',`<div class="group">
      <a class="row menu-row" href="#atividade">${bubble('atividade')}<div class="row-text"><strong>Atividade</strong><span>Comandos, cenários e avisos</span></div>${icon('next',16)}</a>
      ${row(bubble('reset'),'Repor demonstração','Voltar ao estado inicial','<button class="action" data-reset>Repor</button>')}
    </div>`)}
    ${section('Sobre esta demonstração','<div class="group info"><p>A casa, os consumos e as imagens das câmaras são simulados. Numa instalação real, a IntegroLink integra os equipamentos de cada marca num único sistema e numa só app.</p><p>As funções disponíveis dependem do modelo de cada equipamento instalado.</p><a class="text-link" href="https://integrolink.pt" target="_blank" rel="noopener">Visitar IntegroLink ↗</a></div>')}`;
}

// ---------- Estado e eventos ----------
function render(){
  const {page,room}=route();
  const active=page==='atividade'?'mais':page;
  for(const link of nav.querySelectorAll('a')){
    if(link.dataset.page===active)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  state.energy=computeEnergy();
  state.charging=state.energy.charger.power>0;
  const screens={casa:home,divisoes:()=>roomView(room),seguranca:security,energia:energy,mais:more,
    atividade:()=>`<a class="text-link back" href="#mais">${icon('back',16)} Mais</a>`+heading('Atividade')+eventList(state.events,'Experimenta um comando para ver aqui a atividade desta sessão.')};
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
  if(frame){const url=house?.capture(state.camera);if(url)frame.src=url;}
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
    if(state.values[id]&&state.values['portao-auto'])gateTimers[id]=setTimeout(()=>{
      if(!state.values[id]||!state.values['portao-auto'])return;
      toggleDevice(id,'auto');render();
    },delay);
  }
}
function toggleDevice(id,source){
  const device=byId[id];
  if(!device||device.type==='info')return;
  const active=state.values[id]=!state.values[id];
  state.scene=null;
  if(['portao','portao-entrada','portao-auto'].includes(id))scheduleGateClose();
  if(id==='presenca'&&active&&state.door)state.values['entrada-luz']=true;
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
  if(night&&state.values['auto-anoitecer']){
    setAll(state,shutters,false);
    state.values['exterior-luz']=true;
    log('Ao anoitecer · estores fechados e jardim iluminado','Automatização');
  }
}
function simulate(event){
  if(event==='door'){
    if(!state.door&&state.values.fechadura){state.values.fechadura=false;log('Fechadura destrancada','Fechadura');}
    state.door=!state.door;
    if(state.door&&state.values.presenca)state.values['entrada-luz']=true;
    if(state.door&&state.alarm!=='off')raise('Porta da entrada aberta com o alarme ligado','Sensor de abertura');
    else log('Porta da entrada '+(state.door?'aberta':'fechada'),'Sensor de abertura');
  }else if(event==='motion'){
    state.cameraEvent=Date.now();state.camera='jardim';
    if(state.alarm!=='off')raise('Movimento detetado no jardim','Câmara do jardim');
    else log('Movimento no jardim','Câmara do jardim');
  }else if(event==='bell'){
    clearTimeout(visitorTimer);
    state.visitor={at:Date.now(),admitted:0};state.camera='entrada';
    log('Tocaram à campainha','Videoporteiro');
    notify('Está alguém ao portão. Toca aqui para ver.','seguranca',5200);
  }else if(event==='smoke'){
    state.smoke=true;state.smokeAt=Date.now();
    log('Fumo detetado na cozinha','Detetor de fumo',true);
    if(state.values['auto-fumo']){
      setAll(state,[...shutters,'suite-cortinas'],true);
      for(const device of devices)if(device.type==='light'&&device.room&&!['exterior','piscina'].includes(device.room))state.values[device.id]=true;
      setAll(state,['clima','clima-suite','clima-quarto','exaustor'],false);
      log('Estores abertos, luzes acesas e ar condicionado desligado','Automatização');
    }
  }else if(event==='flood'){
    state.flood=true;
    log('Água detetada na lavandaria','Sensor de inundação',true);
    if(state.values['auto-agua']&&state.values.valvula){state.values.valvula=false;log('Válvula de água fechada','Automatização');}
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
  onCamera:id=>{showModel(false);state.camera=id;if(location.hash!=='#seguranca')location.hash='seguranca';else render();},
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
  const {toggle:deviceId,scene,step,event:eventId,color,poolColor,alarm,cam,visitor,resolve}=button.dataset;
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
  else if(cam)state.camera=cam;
  else if(visitor==='admit'&&state.visitor){
    state.visitor.admitted=Date.now();
    log('Portão pedonal aberto pelo videoporteiro','App');
    showModel(true);
    clearTimeout(visitorTimer);
    visitorTimer=setTimeout(()=>{state.visitor=null;log('Encomenda entregue à porta','Videoporteiro');render();},7800);
  }else if(visitor==='dismiss'){state.visitor=null;log('Visita dispensada','Videoporteiro');}
  else if(resolve==='smoke'){state.smoke=false;state.smokeAt=0;log('Detetor de fumo reposto','Segurança');}
  else if(resolve==='flood'){state.flood=false;log('Sensor de inundação reposto','Segurança');}
  else if(button.hasAttribute('data-reset'))reset();
  else return;
  const attr=Object.keys(button.dataset)[0];
  const value=button.dataset[attr];
  render();
  const key=attr.replace(/[A-Z]/g,letter=>'-'+letter.toLowerCase());
  view.querySelector(`[data-${key}="${value}"]`)?.focus({preventScroll:true});
});
view.addEventListener('change',event=>{
  const field=event.target;
  const key=field.dataset.setting;
  if(!key||!field.value)return;
  state[key]=key==='chargeLimit'?Number(field.value):field.value;
  log('Horário ou limite do carregador atualizado','App');
  render();
  view.querySelector(`[data-setting="${key}"]`)?.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>{scroll.scrollTop=0;render();});
document.addEventListener('fullscreenchange',()=>fullscreen.setAttribute('aria-label',document.fullscreenElement?'Sair do ecrã inteiro':'Ecrã inteiro'));
// Atualiza o ecrã quando um efeito temporário termina (movimento detetado, portões automáticos).
setInterval(()=>{if(state.cameraEvent&&Date.now()-state.cameraEvent<6500&&route().page==='seguranca')render();},2500);
render();
welcome.showModal();
