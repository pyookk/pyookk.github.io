/* Pyookk: game masak bareng. Tanpa build step: edit file ini langsung. */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ================= data ================= */
const RECIPES={
  dp:{code:'od--',name:'Donat Polos'},
  dc:{code:'odc-',name:'Donat Cokelat'},
  ds:{code:'ods-',name:'Donat Stroberi'},
  dcm:{code:'odcm',name:'Donat Cokelat Meses'},
  dsm:{code:'odsm',name:'Donat Stroberi Meses'},
  cs:{code:'ocs-',name:'Cupcake Stroberi'},
  ccg:{code:'occg',name:'Cupcake Cokelat Gula'},
  csm:{code:'ocsm',name:'Cupcake Stroberi Meses'},
  dck:{code:'odck',name:'Donat Cokelat Keju'},
  mc:{code:'omc-',name:'Martabak Cokelat'},
  mck:{code:'omck',name:'Martabak Cokelat Keju'},
  mcn:{code:'omcn',name:'Martabak Cokelat Kacang'},
  msk:{code:'omsk',name:'Martabak Stroberi Keju'},
  ccn:{code:'occn',name:'Cupcake Cokelat Kacang'},
};
const LEVELS=[
  {name:'Dapur Pagi',sub:'Donat santai',map:[
    '#AA#TT#O#',
    '#.......O',
    'C.......#',
    '#..##X..#',
    'S..##...L',
    '#.......#',
    'M.......#',
    '#.......#',
    '#########'],spawn:[[2,5],[6,5]],recipes:['dc','dp','ds','dcm'],life:80,stars:[60,160,300]},
  {name:'Dapur Terbelah',sub:'Oper lewat meja',map:[
    '#AT##O#O#',
    '#...#...#',
    'A...#...C',
    '#...#...#',
    'T...#...L',
    '#...#...#',
    'M...#...S',
    '#...#...#',
    '##X###X##'],spawn:[[2,3],[6,3]],recipes:['dp','dc','ds','dcm','dsm'],life:90,stars:[50,130,250]},
  {name:'Pesta Cupcake',sub:'Donat + cupcake',map:[
    '#A#T#U#O#',
    '#.......#',
    'C..#.#..O',
    '#..#.#..#',
    'S..#.#..L',
    '#..#.#..#',
    'M..#.#..G',
    '#.......#',
    '###X#X###'],spawn:[[1,7],[7,7]],recipes:['dcm','cs','ccg','ds','csm'],life:80,stars:[60,160,300]},
  {name:'Warung Martabak',sub:'Wajan panas',map:[
    '#A#WW#TO#',
    '#.......O',
    'C.......K',
    '#..#X#..#',
    'S..###..L',
    '#.......#',
    'M.......N',
    '#.......#',
    '#########'],spawn:[[2,5],[6,5]],recipes:['mc','mck','mcn','dc','dck','msk'],life:85,stars:[60,160,300]},
  {name:'Pesta Besar',sub:'Semua menu!',map:[
    '#AWW#TUO#',
    '#.......O',
    'C..#.#..K',
    '#..#.#..#',
    'S..#.#..L',
    '#..#.#..#',
    'M..#.#..N',
    '#.......G',
    '###X#X###'],spawn:[[1,7],[7,7]],recipes:['dcm','csm','mck','mcn','ccg','dck','msk','ccn'],life:80,stars:[80,200,360]},
];
const ROUND=180, COOK=7, BURN=10, W=9, H=9, SPEED=4.1;
const LABEL={A:'Adonan',T:'Talenan',U:'Loyang',O:'Oven',W:'Wajan',C:'Cokelat',S:'Stroberi',M:'Meses',G:'Gula',K:'Keju',N:'Kacang',X:'Buang',L:'Loket'};
const HEAT=ch=>ch==='O'||ch==='W';
const CHEF=[{body:'#F0507A',name:'Koki Pink',short:'Pink'},{body:'#4FA3F0',name:'Koki Biru',short:'Biru'},{body:'#3CC48A',name:'Koki Hijau',short:'Hijau'},{body:'#FF9A3C',name:'Koki Oranye',short:'Oranye'}];

/* ================= save ================= */
const KEY='dapur-panik-v1';
let SAVE={stars:[0,0,0],sound:true,music:true,av:0,name:'',best:[],tut:0};
const cleanName=v=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f-\u009f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,12);
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&Array.isArray(o.stars))SAVE=Object.assign(SAVE,o);}catch(e){}
while(SAVE.stars.length<LEVELS.length)SAVE.stars.push(0);
if(!Array.isArray(SAVE.best))SAVE.best=[];if(SAVE.tut===undefined||SAVE.stars[0]>0)SAVE.tut=Math.max(SAVE.tut|0,SAVE.stars[0]>0?4:0);
function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE));}catch(e){}}

/* ================= sound ================= */
let ac=null,master=null,musBus=null,noiseBuf=null;
function audio(){
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination);
    master=ac.createGain();master.gain.value=SAVE.sound?.9:0;master.connect(comp);
    musBus=ac.createGain();musBus.gain.value=SAVE.music?.3:0;musBus.connect(master);
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch(e){ac=null;}}
  if(ac&&ac.state==='suspended')ac.resume();
  if(ac&&!sndLoading&&typeof loadSamples==='function')setTimeout(loadSamples,0);
  return ac;
}
function tone(f,d,o){o=o||{};const a=audio();if(!a||!SAVE.sound)return;const t=a.currentTime+Math.max(0,o.delay||0);
  const osc=a.createOscillator(),g=a.createGain();osc.type=o.type||'sine';osc.frequency.setValueAtTime(f,t);if(o.detune)osc.detune.value=o.detune;
  if(o.slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,f*o.slide),t+(o.slideT||d));
  const v=o.vol||.15,at=o.attack||.005;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  let node=osc;if(o.lp){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;osc.connect(fl);node=fl;}
  node.connect(g);g.connect(o.bus||master);osc.start(t);osc.stop(t+d+.05);}
function noise(d,o){o=o||{};const a=audio();if(!a||!SAVE.sound)return;const t=a.currentTime+Math.max(0,o.delay||0);
  const src=a.createBufferSource();src.buffer=noiseBuf;src.loop=true;const fl=a.createBiquadFilter();fl.type=o.ft||'bandpass';fl.frequency.setValueAtTime(o.f||1000,t);if(o.f2)fl.frequency.exponentialRampToValueAtTime(o.f2,t+d);fl.Q.value=o.q||1;
  const g=a.createGain(),v=o.vol||.15;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(o.attack||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  src.connect(fl);fl.connect(g);g.connect(o.bus||master);src.start(t,Math.random()*.5);src.stop(t+d+.05);}
function bell(f,d,vol,delay){tone(f,d,{vol,delay});tone(f*2.76,d*.5,{vol:vol*.35,delay});tone(f*5.4,d*.25,{vol:vol*.15,delay});}
/* metal: inharmonic partials, like a pan lid, bell or register */
function metal(f,d,vol,delay){[1,2.32,3.86,5.4,7.1].forEach((m,i)=>tone(f*m*(1+rand(-.004,.004)),d/(1+i*.6),{vol:vol/(1+i*.8),delay}));}
/* vibrato whistle */
function whistleTone(f,d,vol,delay){const a=audio();if(!a||!SAVE.sound)return;const t=a.currentTime+(delay||0);
  const o=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='sine';o.frequency.value=f;lfo.frequency.value=28;lg.gain.value=f*.035;
  lfo.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+d-.06);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(master);o.start(t);lfo.start(t);o.stop(t+d+.05);lfo.stop(t+d+.05);noise(d,{f:f*1.1,q:2,vol:vol*.5,delay});}
const synth={
  /* grab: cloth swish + soft tap */
  pick:()=>{noise(.07,{f:1400,f2:2600,q:.9,vol:.13});tone(210,.05,{vol:.12,delay:.01});},
  /* set down on wood: thunk + small clink */
  put:()=>{tone(170,.1,{slide:.7,vol:.24});noise(.05,{f:700,q:2.5,vol:.2});tone(2900,.05,{vol:.025,delay:.005});},
  /* knife on board: sharp click + wood body */
  chop:()=>{const p=rand(.88,1.15);noise(.012,{ft:'highpass',f:3500,vol:.35});noise(.09,{f:850*p,q:7,vol:.35});tone(150*p,.06,{slide:.7,vol:.16});},
  done:()=>{[1047,1319,1568,2093].forEach((f,i)=>tone(f,.2,{type:'triangle',vol:.08,delay:i*.06}));noise(.15,{ft:'highpass',f:6000,vol:.04,delay:.15});},
  /* oven door: metal clunk + hinge */
  oven:()=>{noise(.12,{f:380,q:5,vol:.35});tone(85,.16,{type:'square',lp:260,slide:.8,vol:.16});metal(640,.25,.04,.02);noise(.5,{ft:'highpass',f:3800,vol:.05,attack:.08,delay:.08});},
  /* pan: batter hits hot oil */
  pan:()=>{noise(.9,{ft:'highpass',f:2800,vol:.16,attack:.01});noise(.2,{f:500,q:2,vol:.12});},
  /* kitchen timer bell */
  ding:()=>{metal(1760,1.3,.12);metal(1760,1.0,.07,.16);},
  /* piping bag squeeze */
  cream:()=>{noise(.28,{f:280,f2:950,q:4,vol:.32});noise(.12,{f:1200,q:3,vol:.08,delay:.18});},
  /* sprinkles rattling out of a jar */
  sprinkle:()=>{for(let i=0;i<14;i++)noise(.012,{ft:'highpass',f:rand(5000,8000),vol:rand(.05,.12),delay:rand(0,.3)});},
  /* cash register: key clack, drawer slide, bell, coins */
  serve:()=>{noise(.03,{f:1600,q:3,vol:.3});noise(.03,{f:1500,q:3,vol:.25,delay:.06});noise(.25,{ft:'lowpass',f:900,f2:300,vol:.15,delay:.1});metal(2093,.9,.1,.12);
    for(let i=0;i<6;i++)metal(rand(3000,4200),.15,.025,.25+i*.05+rand(0,.03));[784,988,1175,1568].forEach((f,i)=>tone(f,.2,{type:'triangle',vol:.06,delay:.3+i*.07}));},
  bad:()=>{tone(196,.18,{type:'square',lp:900,vol:.1});tone(185,.3,{type:'square',lp:900,vol:.1,delay:.17});},
  /* bin lid clang + rustle */
  trash:()=>{noise(.2,{f:1800,q:.6,vol:.15});metal(420,.35,.08,.08);tone(120,.1,{slide:.6,vol:.15,delay:.08});},
  burnt:()=>{noise(1.1,{ft:'highpass',f:2200,vol:.12});noise(.4,{ft:'lowpass',f:500,vol:.1});[392,370,349,330].forEach((f,i)=>tone(f,.22,{type:'sawtooth',lp:1000,vol:.05,delay:.2+i*.18,slide:.97}));},
  tick:()=>{noise(.02,{f:2500,q:6,vol:.25});tone(1600,.03,{vol:.05});},
  /* shop door bells */
  newOrder:()=>{metal(1568,.6,.07);metal(1976,.5,.06,.07);metal(1760,.4,.05,.15);},
  /* footsteps on tile */
  step:()=>{noise(.05,{ft:'lowpass',f:rand(350,500),vol:.12});noise(.015,{f:rand(1800,2400),q:3,vol:.04});},
  count:n=>{noise(.02,{f:2400,q:5,vol:.2});tone(n>0?660:1320,n>0?.15:.5,{type:'triangle',vol:.1});},
  whistle:()=>whistleTone(2600,.5,.09),
  fanfare:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i===5?.6:.16,{type:'square',lp:2600,vol:.07,delay:i*.12}));},
  tap:()=>tone(800,.04,{type:'triangle',vol:.06}),
};
/* ---- recorded sounds (CC0: Kenney, Bret Bernhoft, rubberduck via OpenGameArt) ---- */
const SND=window.PYOOKK_SND||{};
const BUF={};let sndLoading=false;
function b64buf(u){const b=atob(u.split(',')[1]);const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;}
function loadSamples(){const a=audio();if(!a||sndLoading)return;sndLoading=true;
  Object.keys(SND).forEach(k=>{try{const pr=a.decodeAudioData(b64buf(SND[k]),b=>{BUF[k]=b;},()=>{});if(pr&&pr.catch)pr.catch(()=>{});}catch(e){}});}
function play(k,o){o=o||{};const a=audio();if(!a||!SAVE.sound||!BUF[k])return false;
  const src=a.createBufferSource();src.buffer=BUF[k];src.playbackRate.value=o.rate||1;const g=a.createGain();g.gain.value=o.vol==null?.8:o.vol;
  src.connect(g);g.connect(master);src.start(a.currentTime+(o.delay||0));return true;}
const pick2=a=>a[Math.floor(Math.random()*a.length)];
const sfx={
  pick:()=>play(pick2(['pick1','pick2']),{vol:.75,rate:rand(.95,1.1)})||synth.pick(),
  put:()=>play(pick2(['put1','put2']),{vol:.8,rate:rand(.92,1.08)})||synth.put(),
  chop:()=>play(pick2(['chop2','chopk']),{vol:.95,rate:rand(.9,1.12)})||synth.chop(),
  done:()=>{play('plop2',{vol:.7})||0;synth.done();},
  oven:()=>play('ovenClose',{vol:.85})||synth.oven(),
  ovenOpen:()=>play('ovenOpen',{vol:.8})||synth.oven(),
  pan:()=>play('pour',{vol:.9})||synth.pan(),
  ding:()=>play('ding',{vol:.9})||synth.ding(),
  cream:()=>play('plop',{vol:.85,rate:rand(.75,.9)})||synth.cream(),
  sprinkle:()=>play('shake',{vol:.9})||synth.sprinkle(),
  serve:()=>{if(play('coins',{vol:.9})){play('plate',{vol:.6});play('ding',{vol:.35,rate:1.25,delay:.12});[784,988,1175,1568].forEach((f,i)=>tone(f,.18,{type:'triangle',vol:.05,delay:.35+i*.07}));}else synth.serve();},
  bad:()=>synth.bad(),
  trash:()=>{if(play('paper',{vol:.8}))play('lid',{vol:.6,delay:.14});else synth.trash();},
  burnt:()=>{play('sizzle',{vol:.7,rate:.85});synth.burnt();},
  tick:()=>synth.tick(),
  newOrder:()=>play('order',{vol:.85})||synth.newOrder(),
  step:()=>play('step'+Math.floor(Math.random()*4),{vol:.3,rate:rand(.9,1.1)})||synth.step(),
  count:n=>synth.count(n),
  whistle:()=>synth.whistle(),
  fanfare:()=>synth.fanfare(),
  tap:()=>synth.tap(),
};
/* looping sizzle while pans/ovens are busy */
let sizzleSrc=null,sizzleGain=null;
function sizzleLevel(v){const a=audio();if(!a||!BUF.sizzle)return;
  if(!sizzleSrc){sizzleSrc=a.createBufferSource();sizzleSrc.buffer=BUF.sizzle;sizzleSrc.loop=true;sizzleGain=a.createGain();sizzleGain.gain.value=0;sizzleSrc.connect(sizzleGain);sizzleGain.connect(master);sizzleSrc.start();}
  sizzleGain.gain.setTargetAtTime(SAVE.sound?v:0,a.currentTime,.25);}
/* ambient: oven hum + crackling pan while something cooks */
let crackT=0;
function ambient(st,dt){
  if(!st||st.ph!=='play'||!SAVE.sound){if(sizzleGain)sizzleLevel(0);return;}
  let oven=0,pan=0;const map=mapOf(st.lv);
  for(const k in st.tiles){const T=st.tiles[k],ch=map[Math.floor(k/W)][k%W];if(!HEAT(ch)||T.it[0]==='b')continue;if(ch==='W')pan++;else oven++;}
  if(BUF.sizzle){sizzleLevel(Math.min(.9,pan*.45+oven*.12));return;}
  crackT-=dt;
  if(crackT<=0&&(pan||oven)){crackT=rand(.03,.12)/(pan*1.5+oven*.6);
    if(pan&&Math.random()<.8)noise(rand(.006,.02),{ft:'highpass',f:rand(3000,7000),vol:rand(.03,.09)});
    else noise(.05,{ft:'highpass',f:4500,vol:.025});}
}
/* background music: tiny sequencer */
const MEL=[72,0,76,79,77,0,76,74,72,0,74,76,74,0,0,0,69,0,72,76,74,0,72,71,72,0,67,0,72,0,0,0,76,0,79,81,79,0,77,76,74,0,76,77,79,0,0,0,81,0,79,77,76,0,74,72,74,0,71,0,72,0,0,0];
const BAS=[48,0,55,0,53,0,55,0,48,0,55,0,50,0,55,0,45,0,52,0,50,0,55,0,48,0,55,0,48,0,43,0];
const midi=n=>440*Math.pow(2,(n-69)/12);
/* each kitchen plays the tune in its own key, speed and voice */
const KEYS=[{tr:0,bpm:132,lead:'triangle'},{tr:-3,bpm:122,lead:'triangle'},{tr:4,bpm:140,lead:'square'},{tr:-5,bpm:126,lead:'sawtooth'},{tr:2,bpm:148,lead:'square'}];
const MUS={on:false,next:0,step:0,timer:null,fast:false,lv:0};
function musicStart(){const a=audio();if(!a||MUS.on)return;MUS.on=true;MUS.step=0;MUS.next=a.currentTime+.1;MUS.timer=setInterval(musicTick,40);}
function musicStop(){MUS.on=false;clearInterval(MUS.timer);MUS.timer=null;}
function musicTick(){
  if(!ac)return;
  const spb=60/((KEYS[MUS.lv]||KEYS[0]).bpm*(MUS.fast?1.22:1))/2;
  if(MUS.next<ac.currentTime-.5)MUS.next=ac.currentTime+.05;
  while(MUS.next<ac.currentTime+.15){
    const i=MUS.step%MEL.length,t=MUS.next-ac.currentTime;
    if(SAVE.sound&&SAVE.music&&!document.hidden){
      const k=KEYS[MUS.lv]||KEYS[0],tr=k.tr;const m=MEL[i]&&MEL[i]+tr;if(m)tone(midi(m),spb*1.6,{type:k.lead,lp:k.lead==='triangle'?0:1700,vol:k.lead==='triangle'?.16:.07,bus:musBus,delay:t});
      if(m&&i%4===0)tone(midi(m+12),spb*.8,{vol:.04,bus:musBus,delay:t});
      const b=BAS[i%BAS.length];if(b)tone(midi(b+tr),spb*1.8,{vol:.26,bus:musBus,delay:t});
      if(i%2===1)noise(.04,{ft:'highpass',f:7000,vol:.05,bus:musBus,delay:t});
      if(i%8===4)noise(.09,{f:1800,q:.7,vol:.08,bus:musBus,delay:t});
      if(i%8===0)tone(90,.18,{slide:.5,vol:.3,bus:musBus,delay:t});
    }
    MUS.next+=spb;MUS.step++;
  }
}
const ICON_SND_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_SND_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const ICON_MUS='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17V5l11-2v12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="15" r="3"/></svg>';
function renderSoundBtns(){
  $('#sndBtn').innerHTML=SAVE.sound?ICON_SND_ON:ICON_SND_OFF;$('#sndBtn').setAttribute('aria-label',SAVE.sound?'Matikan suara':'Nyalakan suara');
  $('#togSnd').innerHTML=(SAVE.sound?ICON_SND_ON:ICON_SND_OFF)+('<span>Suara</span>');$('#togSnd').classList.toggle('off',!SAVE.sound);
  $('#togMus').innerHTML=ICON_MUS+('<span>Musik</span>');$('#togMus').classList.toggle('off',!SAVE.music);$('#togSnd').setAttribute('aria-pressed',SAVE.sound);$('#togMus').setAttribute('aria-pressed',SAVE.music);
}
function setSound(on){SAVE.sound=on;save();audio();if(master)master.gain.value=on?.9:0;renderSoundBtns();if(on)sfx.pick();}
function setMusic(on){SAVE.music=on;save();audio();if(musBus)musBus.gain.value=on?.3:0;renderSoundBtns();}
addEventListener('pointerdown',()=>audio(),{once:true});

/* ================= art ================= */
const INK='#4A2438';
const LIFT=.3; // how far a counter top rises above the floor, in tiles
function rr(c,x,y,w,h,r){rrc(c,x,y,w,h,r,r,r,r);}
function rrc(c,x,y,w,h,a,b,d,e){c.beginPath();c.moveTo(x+a,y);c.lineTo(x+w-b,y);c.arcTo(x+w,y,x+w,y+b,b);c.lineTo(x+w,y+h-d);c.arcTo(x+w,y+h,x+w-d,y+h,d);c.lineTo(x+e,y+h);c.arcTo(x,y+h,x,y+h-e,e);c.lineTo(x,y+a);c.arcTo(x,y,x+a,y,a);c.closePath();}
function el(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot||0,0,Math.PI*2);}
function ink(c,w){c.strokeStyle=INK;c.lineWidth=w;c.lineJoin='round';c.stroke();}
const RATIO=()=>Math.min(2.5,window.devicePixelRatio||1);
const sprites=new Map();
/* draw once, then reuse as an image: keeps the frame rate high on older phones */
function sprite(key,w,h,draw){
  const d=RATIO();key+='|'+d;let cv=sprites.get(key);
  if(!cv){if(sprites.size>500)sprites.clear();cv=document.createElement('canvas');cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);const c=cv.getContext('2d');c.scale(d,d);draw(c);sprites.set(key,cv);}
  return cv;
}

/* ---------- food ---------- */
const CREAM={c:'#6E3B26',s:'#FF8FB8'};
const CREAM_HI={c:'#96593C',s:'#FFC1D8'};
const SPR=['#FF4F81','#FFD23F','#2FC7A0','#5588FF','#FF9F1C','#ffffff'];
function spots(n,r,mode,seed){const out=[];for(let i=0;i<n;i++){const a=i*2.39996+seed;
  if(mode===true){const d=r*(.74+.2*((i*7)%5)/4);out.push([Math.cos(a)*d,Math.sin(a)*d*.72]);}
  else{const d=r*Math.sqrt((i+.5)/n)*.92;out.push([Math.cos(a)*d,Math.sin(a)*d*.62]);}}return out;}
function drawTop(c,g,cx,cy,r,mode){
  if(!g||g==='-')return;
  const each=(n,seed,f)=>spots(n,r,mode,seed).forEach((p,i)=>{c.save();c.translate(cx+p[0],cy+p[1]);f(i);c.restore();});
  if(g==='m')each(16,0,i=>{c.rotate(i*2.1);c.fillStyle=SPR[i%6];rr(c,-r*.15,-r*.055,r*.3,r*.11,r*.05);c.fill();});
  else if(g==='g')each(26,1,()=>{c.fillStyle='#fff';el(c,0,0,r*.065,r*.065);c.fill();});
  else if(g==='k')each(14,2,i=>{c.rotate(i*1.3);c.fillStyle=i%3?'#FFD64D':'#FFE68A';rr(c,-r*.2,-r*.055,r*.4,r*.11,r*.03);c.fill();c.strokeStyle='#C98F12';c.lineWidth=r*.03;c.stroke();});
  else if(g==='n')each(11,3,i=>{c.rotate(i*.9);c.fillStyle='#EBC084';c.beginPath();c.moveTo(-r*.11,-r*.06);c.lineTo(r*.04,-r*.11);c.lineTo(r*.12,0);c.lineTo(r*.05,r*.1);c.lineTo(-r*.1,r*.07);c.closePath();c.fill();c.strokeStyle='#9A6426';c.lineWidth=r*.035;c.stroke();});
}
function paintItem(c,code,cx,cy,s){
  const r=s/2,k=code[0],t=code[1],burnt=k==='b',raw=k==='r',o=k==='o',lw=Math.max(1,r*.09);
  c.save();c.lineJoin='round';
  if(k==='a'){
    c.fillStyle='#F9E7C2';el(c,cx,cy+r*.12,r*.76,r*.6);c.fill();
    c.save();el(c,cx,cy+r*.12,r*.76,r*.6);c.clip();c.fillStyle='#EACB93';el(c,cx+r*.1,cy+r*.62,r*.9,r*.42);c.fill();c.restore();
    el(c,cx,cy+r*.12,r*.76,r*.6);ink(c,lw);
    c.fillStyle='#fff';el(c,cx-r*.28,cy-r*.14,r*.2,r*.1,-.4);c.fill();
  }else if(t==='d'){
    const side=burnt?'#241613':raw?'#E3C48C':'#B86F2E',top=burnt?'#43302A':raw?'#FAE8C4':'#EBA857';
    c.fillStyle=side;el(c,cx,cy+r*.2,r*.92,r*.66);c.fill();ink(c,lw);
    c.fillStyle=top;el(c,cx,cy,r*.92,r*.66);c.fill();
    if(o&&code[2]!=='-'){
      const blob=(k1,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,w=k1*(1+.055*Math.sin(a*8+1));const x=cx+Math.cos(a)*r*w,y=cy+Math.sin(a)*r*.72*w+(Math.sin(a)>0?r*.05*(1+Math.sin(a*8+1)):0);i?c.lineTo(x,y):c.moveTo(x,y);}c.closePath();c.fill();};
      blob(.84,CREAM[code[2]]);
      c.strokeStyle=CREAM_HI[code[2]];c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.ellipse(cx,cy-r*.02,r*.62,r*.42,0,Math.PI*1.08,Math.PI*1.55);c.stroke();
    }else if(!burnt){c.strokeStyle=raw?'#fff':'#FFD49A';c.lineWidth=r*.1;c.lineCap='round';c.beginPath();c.ellipse(cx,cy,r*.7,r*.48,0,Math.PI*1.08,Math.PI*1.5);c.stroke();}
    if(o)drawTop(c,code[3],cx,cy,r*.72,true);
    c.fillStyle=side;el(c,cx,cy+r*.03,r*.27,r*.17);c.fill();c.fillStyle='rgba(40,15,20,.45)';el(c,cx,cy+r*.07,r*.22,r*.12);c.fill();
    el(c,cx,cy+r*.03,r*.27,r*.17);ink(c,lw*.8);
    c.beginPath();c.ellipse(cx,cy,r*.92,r*.66,0,Math.PI,0);ink(c,lw);
  }else if(t==='c'){
    const cup=burnt?'#33231F':'#FF7FA6',cup2=burnt?'#241613':'#E85B86',top=burnt?'#43302A':raw?'#FAE8C4':'#EBA857';
    c.beginPath();c.moveTo(cx-r*.68,cy);c.lineTo(cx+r*.68,cy);c.lineTo(cx+r*.48,cy+r*.86);c.quadraticCurveTo(cx,cy+r*.98,cx-r*.48,cy+r*.86);c.closePath();c.fillStyle=cup;c.fill();
    c.save();c.clip();c.strokeStyle=cup2;c.lineWidth=r*.13;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx+i*r*.24,cy-r*.1);c.lineTo(cx+i*r*.17,cy+r);c.stroke();}c.restore();
    c.beginPath();c.moveTo(cx-r*.68,cy);c.lineTo(cx-r*.48,cy+r*.86);c.quadraticCurveTo(cx,cy+r*.98,cx+r*.48,cy+r*.86);c.lineTo(cx+r*.68,cy);ink(c,lw);
    c.fillStyle=top;c.beginPath();c.ellipse(cx,cy+r*.04,r*.76,r*.52,0,Math.PI,0);c.quadraticCurveTo(cx,cy+r*.24,cx-r*.76,cy+r*.04);c.closePath();c.fill();ink(c,lw);
    if(o&&code[2]!=='-'){const f=CREAM[code[2]],h=CREAM_HI[code[2]];
      [[.72,.0,.26],[.52,-.3,.24],[.3,-.58,.22]].forEach(l=>{c.fillStyle=f;el(c,cx,cy+r*(l[1]-.02),r*l[0],r*l[2]);c.fill();ink(c,lw*.8);c.fillStyle=f;el(c,cx,cy+r*(l[1]-.05),r*(l[0]-.06),r*(l[2]-.05));c.fill();
        c.strokeStyle=h;c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.ellipse(cx,cy+r*(l[1]-.02),r*(l[0]-.16),r*(l[2]-.08),0,Math.PI*1.1,Math.PI*1.45);c.stroke();});
      c.fillStyle=f;c.beginPath();c.moveTo(cx-r*.16,cy-r*.68);c.quadraticCurveTo(cx-r*.04,cy-r*.8,cx+r*.06,cy-r*1.0);c.quadraticCurveTo(cx+r*.2,cy-r*.78,cx+r*.16,cy-r*.66);c.fill();
    }
    if(o)drawTop(c,code[3],cx,cy-r*.28,r*.56,false);
  }else if(t==='m'){
    /* martabak manis: folded slab cut in three, with the filling showing on the cut side */
    const crust=burnt?'#3A2721':'#D98A3D',crumb=burnt?'#2A1A16':'#FFE1A0',x0=cx-r*.94,w=r*1.88,yt=cy-r*.42,yf=cy-r*.02,hf=r*.8;
    c.fillStyle=crust;c.beginPath();c.moveTo(x0+r*.2,yt);c.lineTo(x0+w-r*.2,yt);c.quadraticCurveTo(x0+w,yt,x0+w,yf);c.lineTo(x0,yf);c.quadraticCurveTo(x0,yt,x0+r*.2,yt);c.closePath();c.fill();
    if(!burnt){c.fillStyle='#A85F22';for(let i=0;i<11;i++){el(c,x0+w*(.1+((i*37)%80)/100),yt+r*(.08+((i*23)%25)/100),r*.05,r*.03);c.fill();}}
    ink(c,lw);
    c.fillStyle=crumb;rrc(c,x0,yf,w,hf,r*.04,r*.04,r*.16,r*.16);c.fill();
    if(!burnt){c.fillStyle='#EDB95E';for(let i=0;i<16;i++){el(c,x0+w*(.05+((i*41)%92)/100),yf+hf*(i%2?.17:.83),r*.035,r*.075);c.fill();}}
    c.fillStyle=burnt?'#1D110E':(o&&code[2]!=='-')?CREAM[code[2]]:'#E9B35C';
    c.beginPath();c.moveTo(x0,yf+hf*.36);for(let i=0;i<=12;i++)c.lineTo(x0+w*i/12,yf+hf*(.36+(i%2?.04:0)));for(let i=12;i>=0;i--)c.lineTo(x0+w*i/12,yf+hf*(.62+(i%2?.08:0)));c.closePath();c.fill();
    if(o&&code[3]!=='-'){for(let i=0;i<3;i++)drawTop(c,code[3],x0+w*(i*2+1)/6,yf+hf*.5,r*.24,false);drawTop(c,code[3],cx,yt+r*.2,r*.62,false);}
    rrc(c,x0,yf,w,hf,r*.04,r*.04,r*.16,r*.16);ink(c,lw);
    c.beginPath();[1,2].forEach(i=>{const x=x0+w*i/3;c.moveTo(x+(i===1?r*.06:-r*.06),yt);c.lineTo(x,yf);c.lineTo(x,yf+hf);});ink(c,lw*.8);
  }
  c.restore();
}
function drawItem(c,code,cx,cy,s,noShadow){
  if(!code)return;
  if(!noShadow){c.fillStyle='rgba(50,15,35,.22)';el(c,cx,cy+s*.38,s*.42,s*.12);c.fill();}
  const S=Math.round(s*2)/2,b=S*1.3;
  c.drawImage(sprite('i'+code+S,b,b,q=>paintItem(q,code,b/2,b/2,S)),cx-b/2,cy-b/2,b,b);
}
function newCanvas(w,h,draw){const cv=document.createElement('canvas'),d=Math.min(3,window.devicePixelRatio||1);cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.scale(d,d);draw(c);return cv;}
function itemCanvas(code,px){return newCanvas(px,px,c=>paintItem(c,code,px/2,px*.5,px*.78));}
/* small ingredient badge used on the order tickets */
function chipCanvas(g,px){return newCanvas(px,px,c=>{const r=px/2;c.fillStyle='#fff';el(c,r,r,r-1,r-1);c.fill();
  if(CREAM[g]){c.fillStyle=CREAM[g];c.beginPath();c.moveTo(r,px*.16);c.quadraticCurveTo(px*.86,px*.56,r+px*.2,px*.76);c.quadraticCurveTo(r,px*.9,r-px*.2,px*.76);c.quadraticCurveTo(px*.14,px*.56,r,px*.16);c.fill();c.fillStyle=CREAM_HI[g];el(c,r-px*.1,px*.6,px*.05,px*.09,.4);c.fill();}
  else if(g==='g'){c.fillStyle='#B9A8C4';el(c,r,r,r*.72,r*.72);c.fill();drawTop(c,g,r,r,r*.7,false);}else drawTop(c,g,r,r,r*.78,false);});}

/* ---------- kitchen themes, one per level ---------- */
const THEMES=[
  {floor:['#FFF3DC','#F6E1BF'],line:'#EBCF9F',wall:'#FFCF6B',wall2:'#FFE7B0',trim:'#E08E2B',top:'#F0B273',hi:'#FFD3A0',front:'#C27640',dk:'#97552B',sky:['#8FDBFF','#FFF4CF'],orb:'#FFE066',hill:'#8FD08A'},
  {floor:['#E9F6F8','#CFE7EE'],line:'#B4D5DF',wall:'#5FB3C9',wall2:'#A5DCE8',trim:'#2F7F98',top:'#FFF7E8',hi:'#FFFFFF',front:'#3E8CA5',dk:'#2B6A80',sky:['#5E8FC9','#CBE6F5'],orb:'#FFFFFF',hill:'#5C8FA0',rain:true},
  {floor:['#FFF4F6','#FFDDE7'],line:'#F9C3D3',wall:'#FF8FB1',wall2:'#FFC6D6',trim:'#D6426F',top:'#FFF8EE',hi:'#FFFFFF',front:'#EE6F96',dk:'#BF4570',sky:['#FFB8D2','#FFF0D9'],orb:'#FF8A5C',hill:'#C98BD6',balloons:true},
  {floor:['#6B5684','#5E4A77'],line:'#4E3B66',wall:'#33244F',wall2:'#4B376D',trim:'#FFB53E',top:'#DB8A4B',hi:'#F6AE72',front:'#8E4A30',dk:'#66301F',sky:['#1B1640','#5A3A7E'],orb:'#FFF3B8',hill:'#251A45',night:true},
  {floor:['#FFEBCB','#FBD3A1'],line:'#EDB679',wall:'#C43450',wall2:'#E2586C',trim:'#FFD257',top:'#A6603A',hi:'#CB8455',front:'#6E3524',dk:'#4F2317',sky:['#3B2A78','#FF8E72'],orb:'#FFE27A',hill:'#5B2C63',night:false,bunting:true},
];

/* ---------- counters and stations ---------- */
/* local space: the tile is [0..s]x[0..s]; its top face is lifted by LIFT*s; art may rise to -1.1*s */
function paintCounter(c,th,s,m,steel){
  const L=LIFT*s,r=s*.16,R=(a,b)=>a&&b?r:0;
  const top=steel?'#8C95A8':th.top,hi=steel?'#B7BECC':th.hi,fr=steel?'#5C6476':th.front,dk=steel?'#444B5B':th.dk;
  c.fillStyle=fr;rrc(c,0,s-L-r,s,L+r,0,0,R(m.s,m.e),R(m.s,m.w));c.fill();
  if(m.s){c.fillStyle=dk;rr(c,s*.12,s-L*.74,s*.76,L*.52,s*.04);c.fill();c.fillStyle=hi;rr(c,s*.42,s-L*.55,s*.16,L*.13,s*.02);c.fill();c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,s-L,s,L*.14);}
  c.fillStyle=top;rrc(c,0,-L,s,s,R(m.n,m.w),R(m.n,m.e),R(m.s,m.e),R(m.s,m.w));c.fill();
  c.strokeStyle=hi;c.lineWidth=s*.05;const i=s*.045;c.lineCap='round';
  c.beginPath();if(m.n){c.moveTo(m.w?r:0,-L+i);c.lineTo(m.e?s-r:s,-L+i);}if(m.w){c.moveTo(i,-L+(m.n?r:0));c.lineTo(i,s-L-(m.s?r:0));}c.stroke();
  c.strokeStyle='rgba(60,20,30,.16)';c.lineWidth=s*.035;c.beginPath();if(m.s){c.moveTo(m.w?r:0,s-L-i*.5);c.lineTo(m.e?s-r:s,s-L-i*.5);}if(m.e){c.moveTo(s-i*.5,-L+(m.n?r:0));c.lineTo(s-i*.5,s-L-(m.s?r:0));}c.stroke();
}
function bowl(c,s,cx,cy,fill,rim){
  c.beginPath();c.moveTo(cx-s*.36,cy);c.quadraticCurveTo(cx-s*.32,cy+s*.34,cx-s*.12,cy+s*.36);c.lineTo(cx+s*.12,cy+s*.36);c.quadraticCurveTo(cx+s*.32,cy+s*.34,cx+s*.36,cy);c.closePath();
  c.fillStyle=rim;c.fill();ink(c,s*.035);c.fillStyle='rgba(255,255,255,.45)';rr(c,cx-s*.27,cy+s*.1,s*.06,s*.14,s*.03);c.fill();
  c.fillStyle=fill;el(c,cx,cy,s*.36,s*.15);c.fill();ink(c,s*.035);
}
function paintStation(c,ch,th,s,m){
  const L=LIFT*s,lw=s*.035;
  if(ch==='O'){
    /* tall oven with a glass door */
    c.fillStyle='#4C5468';rrc(c,s*.02,-s*.08,s*.96,s*1.08,0,0,s*.08,s*.08);c.fill();ink(c,lw);
    c.fillStyle='#8791A6';rrc(c,s*.02,-s*.44,s*.96,s*.4,s*.12,s*.12,0,0);c.fill();ink(c,lw);
    c.fillStyle='#B4BCCB';rr(c,s*.1,-s*.38,s*.8,s*.08,s*.04);c.fill();
    c.fillStyle='#646D83';rr(c,s*.02,-s*.1,s*.96,s*.17,s*.03);c.fill();
    [.2,.38].forEach(x=>{c.fillStyle='#FFD25E';el(c,s*x,-s*.015,s*.05,s*.05);c.fill();ink(c,lw*.7);});
    c.fillStyle='#2A2F3D';rr(c,s*.54,-s*.065,s*.34,s*.1,s*.03);c.fill();
    c.fillStyle='#262A36';rr(c,s*.12,s*.14,s*.76,s*.5,s*.08);c.fill();ink(c,lw);
    c.fillStyle='#D5DBE6';rr(c,s*.18,s*.085,s*.64,s*.055,s*.03);c.fill();
    return;
  }
  if(ch==='X'){
    paintCounter(c,th,s,m);
    c.fillStyle='#5D6B7E';rr(c,s*.2,-L-s*.02,s*.6,s*.74,s*.1);c.fill();ink(c,lw);
    c.strokeStyle='#46525F';c.lineWidth=s*.05;[.35,.5,.65].forEach(x=>{c.beginPath();c.moveTo(s*x,-L+s*.22);c.lineTo(s*x,-L+s*.6);c.stroke();});
    c.fillStyle='#2A323D';el(c,s*.5,-L+s*.04,s*.31,s*.11);c.fill();ink(c,lw);
    c.save();c.translate(s*.74,-L-s*.1);c.rotate(.5);c.fillStyle='#8C9AAD';el(c,0,0,s*.27,s*.09);c.fill();ink(c,lw);c.fillStyle='#C9D2DE';rr(c,-s*.07,-s*.13,s*.14,s*.07,s*.03);c.fill();ink(c,lw*.8);c.restore();
    return;
  }
  paintCounter(c,th,s,m,ch==='W');
  const cx=s*.5,cy=-L+s*.46;
  switch(ch){
    case 'A':
      c.fillStyle='#8A5227';rr(c,s*.1,cy-s*.16,s*.8,s*.46,s*.05);c.fill();
      [[.28,-.14],[.5,-.2],[.72,-.14],[.39,-.02],[.61,-.02]].forEach(p=>{c.fillStyle='#FBEACB';el(c,s*p[0],cy+s*p[1],s*.14,s*.115);c.fill();ink(c,lw*.8);c.fillStyle='#fff';el(c,s*p[0]-s*.04,cy+s*p[1]-s*.045,s*.04,s*.02);c.fill();});
      [0,.17].forEach(y=>{c.fillStyle='#D9964F';rr(c,s*.07,cy+s*(.06+y),s*.86,s*.15,s*.04);c.fill();ink(c,lw);});break;
    case 'T':
      c.fillStyle='#B9803F';rr(c,s*.09,cy-s*.27,s*.82,s*.6,s*.1);c.fill();ink(c,lw);
      c.fillStyle='#F6D39B';rr(c,s*.09,cy-s*.31,s*.82,s*.58,s*.1);c.fill();ink(c,lw);
      c.strokeStyle='#E3B673';c.lineWidth=s*.025;[-.18,-.03,.12].forEach(y=>{c.beginPath();c.moveTo(s*.18,cy+s*y);c.lineTo(s*.82,cy+s*(y+.02));c.stroke();});
      c.strokeStyle='rgba(168,110,50,.6)';c.lineWidth=s*.035;c.setLineDash([s*.06,s*.05]);el(c,cx,cy-s*.02,s*.24,s*.17);c.stroke();el(c,cx,cy-s*.02,s*.07,s*.05);c.stroke();c.setLineDash([]);break;
    case 'U':
      c.fillStyle='#6E7C92';rr(c,s*.08,cy-s*.26,s*.84,s*.6,s*.09);c.fill();ink(c,lw);
      c.fillStyle='#B4C0D0';rr(c,s*.08,cy-s*.31,s*.84,s*.58,s*.09);c.fill();ink(c,lw);
      [[.28,-.16],[.5,-.16],[.72,-.16],[.28,.1],[.5,.1],[.72,.1]].forEach(p=>{c.fillStyle='#6E7C92';el(c,s*p[0],cy+s*p[1],s*.095,s*.08);c.fill();c.fillStyle='#FF9DBC';el(c,s*p[0],cy+s*p[1]+s*.015,s*.075,s*.055);c.fill();});break;
    case 'C': case 'S':
      bowl(c,s,cx,cy-s*.08,CREAM[ch==='C'?'c':'s'],ch==='C'?'#FFE3B8':'#E8F4FF');
      c.strokeStyle=CREAM_HI[ch==='C'?'c':'s'];c.lineWidth=s*.045;c.lineCap='round';c.beginPath();c.ellipse(cx-s*.03,cy-s*.08,s*.2,s*.075,0,.4,Math.PI*1.6);c.stroke();c.beginPath();c.ellipse(cx-s*.03,cy-s*.08,s*.08,s*.03,0,0,Math.PI*1.3);c.stroke();
      c.strokeStyle=INK;c.lineWidth=s*.115;c.beginPath();c.moveTo(cx+s*.12,cy-s*.1);c.lineTo(cx+s*.33,cy-s*.42);c.stroke();c.strokeStyle='#E7A355';c.lineWidth=s*.06;c.stroke();break;
    case 'M': case 'G':
      c.fillStyle='#F2FBFF';rr(c,cx-s*.25,cy-s*.3,s*.5,s*.6,s*.12);c.fill();
      c.save();rr(c,cx-s*.25,cy-s*.3,s*.5,s*.6,s*.12);c.clip();
      if(ch==='M'){c.fillStyle='#FFD9E5';c.fillRect(0,cy-s*.1,s,s);for(let i=0;i<34;i++){c.save();c.translate(cx-s*.22+((i*37)%46)/100*s,cy-s*.08+((i*29)%37)/100*s);c.rotate(i*1.7);c.fillStyle=SPR[i%6];rr(c,-s*.045,-s*.017,s*.09,s*.034,s*.015);c.fill();c.restore();}}
      else{c.fillStyle='#DDE6F2';c.fillRect(0,cy-s*.12,s,s);c.fillStyle='#fff';for(let i=0;i<22;i++){el(c,cx-s*.22+((i*37)%46)/100*s,cy-s*.09+((i*29)%37)/100*s,s*.03,s*.03);c.fill();}}
      c.restore();rr(c,cx-s*.25,cy-s*.3,s*.5,s*.6,s*.12);ink(c,lw);
      c.fillStyle='rgba(255,255,255,.8)';rr(c,cx-s*.19,cy-s*.2,s*.06,s*.34,s*.03);c.fill();
      c.fillStyle=ch==='M'?'#FF4F81':'#7FA8E8';rr(c,cx-s*.28,cy-s*.44,s*.56,s*.19,s*.06);c.fill();ink(c,lw);
      if(ch==='G'){c.fillStyle='#fff';[-.12,0,.12].forEach(x=>{el(c,cx+s*x,cy-s*.36,s*.028,s*.028);c.fill();});}break;
    case 'K':
      c.fillStyle='#F2B829';c.beginPath();c.moveTo(s*.1,cy+s*.02);c.lineTo(s*.8,cy+s*.02);c.lineTo(s*.8,cy+s*.3);c.lineTo(s*.1,cy+s*.3);c.closePath();c.fill();ink(c,lw);
      c.fillStyle='#FFE07A';c.beginPath();c.moveTo(s*.1,cy+s*.02);c.lineTo(s*.62,cy-s*.3);c.quadraticCurveTo(s*.84,cy-s*.2,s*.8,cy+s*.02);c.closePath();c.fill();ink(c,lw);
      c.fillStyle='#D9980F';[[.26,.17,.055],[.5,.13,.045],[.66,.22,.06]].forEach(h=>{el(c,s*h[0],cy+s*h[1],s*h[2],s*h[2]);c.fill();});c.fillStyle='#EDBE3B';el(c,s*.55,cy-s*.12,s*.06,s*.035);c.fill();
      c.save();c.translate(s*.84,cy+s*.02);c.rotate(.12);c.fillStyle='#DCE3EC';rr(c,-s*.11,-s*.34,s*.22,s*.56,s*.05);c.fill();ink(c,lw);c.fillStyle='#8593A8';for(let i=0;i<8;i++){el(c,-s*.045+(i%2)*s*.09,-s*.2+Math.floor(i/2)*s*.1,s*.022,s*.03);c.fill();}c.restore();break;
    case 'N':
      bowl(c,s,cx,cy-s*.06,'#B97A35','#FF9F5A');
      for(let i=0;i<13;i++){const a=i*2.4,d=Math.sqrt(i/13);c.save();c.translate(cx+Math.cos(a)*d*s*.27,cy-s*.09+Math.sin(a)*d*s*.09);c.rotate(a);c.fillStyle=i%2?'#F2CD93':'#E3B36C';el(c,0,0,s*.075,s*.05);c.fill();c.strokeStyle='#8F5B22';c.lineWidth=s*.018;c.stroke();c.restore();}break;
    case 'W':
      [[.5,.0,.38,.3]].forEach(b=>{c.fillStyle='#31353F';el(c,s*b[0],cy+s*b[1],s*b[2],s*b[3]);c.fill();ink(c,lw);});
      break;
    case 'L':
      c.fillStyle='#FFF7E8';rr(c,s*.08,cy-s*.16,s*.84,s*.46,s*.08);c.fill();ink(c,lw);
      c.fillStyle='#FFE3A3';el(c,s*.42,cy+s*.08,s*.27,s*.15);c.fill();c.strokeStyle='#E2A93A';c.lineWidth=s*.03;c.stroke();
      c.strokeStyle=INK;c.lineWidth=s*.09;c.beginPath();c.moveTo(s*.12,cy);c.lineTo(s*.12,-s*.86);c.moveTo(s*.88,cy);c.lineTo(s*.88,-s*.86);c.stroke();c.strokeStyle='#FFF7E8';c.lineWidth=s*.045;c.stroke();
      c.save();rrc(c,-s*.02,-s*1.0,s*1.04,s*.3,s*.08,s*.08,0,0);c.clip();for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff':'#F0507A';c.fillRect(-s*.02+i*s*.208,-s*1.0,s*.21,s*.32);}c.restore();
      for(let i=0;i<5;i++){c.fillStyle=i%2?'#fff':'#F0507A';c.beginPath();c.arc(-s*.02+(i+.5)*s*.208,-s*.7,s*.104,0,Math.PI);c.fill();ink(c,lw*.7);}
      rrc(c,-s*.02,-s*1.0,s*1.04,s*.3,s*.08,s*.08,0,0);ink(c,lw);
      c.fillStyle='#FFC933';c.beginPath();c.arc(s*.77,cy+s*.02,s*.11,Math.PI,0);c.closePath();c.fill();ink(c,lw);c.fillStyle='#8A5A00';rr(c,s*.64,cy+s*.01,s*.26,s*.05,s*.02);c.fill();c.fillStyle='#FFC933';el(c,s*.77,cy-s*.11,s*.03,s*.03);c.fill();ink(c,lw*.7);break;
  }
}
function drawPan(c,x,y,s,T,now){ // live: flames + pan + batter
  const cx=x+s*.5,cy=y-LIFT*s+s*.46,hot=T&&T.it[0]!=='b';
  if(hot)for(let i=0;i<10;i++){const a=i/10*Math.PI*2,f=.7+.3*Math.sin(now/55+i*2.3);c.fillStyle=i%2?'#FFB13C':'#58B4FF';el(c,cx+Math.cos(a)*s*.35,cy+s*.02+Math.sin(a)*s*.28,s*.05*f,s*.1*f);c.fill();}
  c.strokeStyle=INK;c.lineWidth=s*.15;c.lineCap='round';c.beginPath();c.moveTo(cx+s*.26,cy-s*.12);c.lineTo(cx+s*.5,cy-s*.32);c.stroke();c.strokeStyle='#C2543D';c.lineWidth=s*.085;c.stroke();
  c.fillStyle='#23262E';el(c,cx,cy+s*.03,s*.35,s*.27);c.fill();ink(c,s*.03);c.fillStyle='#474D5C';el(c,cx,cy-s*.02,s*.35,s*.26);c.fill();c.fillStyle='#343945';el(c,cx,cy,s*.28,s*.2);c.fill();
  if(T&&T.it==='a'){const p=clamp(T.p,0,1);c.fillStyle='#F9DC9B';el(c,cx,cy,s*.27,s*.19);c.fill();c.strokeStyle='#D9933F';c.lineWidth=s*(.02+.04*p);c.stroke();
    c.fillStyle='#D9A04C';for(let i=0;i<Math.round(3+p*12);i++){const a=i*2.4+Math.floor(now/260)*.7,d=Math.sqrt((i+.5)/15);el(c,cx+Math.cos(a)*d*s*.22,cy+Math.sin(a)*d*s*.14,s*.02,s*.015);c.fill();}}
}
function maskOf(map,x,y){const f=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&map[b][a]==='.';return {n:y===0||f(x,y-1),e:x===W-1||f(x+1,y),s:y===H-1||f(x,y+1),w:x===0||f(x-1,y)};}
function drawTile(c,ch,x,y,s,lv,map){
  const m=maskOf(map,x,y),pad=s*.16,up=s*1.12;
  const im=sprite('t'+ch+lv+s+(m.n|0)+(m.e|0)+(m.s|0)+(m.w|0),s+pad*2,s+up,q=>{q.translate(pad,up);ch==='#'?paintCounter(q,THEMES[lv],s,m):paintStation(q,ch,THEMES[lv],s,m);});
  c.drawImage(im,x*s-pad,y*s-up,s+pad*2,s+up);
}
/* floor, wall and window: one cached picture behind everything */
function paintBack(c,s,lv,wall){
  const th=THEMES[lv],map=LEVELS[lv].map,w=W*s;
  c.save();c.translate(0,wall*s);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){c.fillStyle=th.floor[(x+y)%2];c.fillRect(x*s,y*s,s+.5,s+.5);}
  c.strokeStyle=th.line;c.lineWidth=Math.max(1,s*.03);c.beginPath();for(let i=0;i<=W;i++){c.moveTo(i*s,0);c.lineTo(i*s,H*s);c.moveTo(0,i*s);c.lineTo(w,i*s);}c.stroke();
  c.fillStyle='rgba(60,20,50,.16)';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(map[y][x]!=='.'){if(y+1<H&&map[y+1][x]==='.'){c.fillRect(x*s,(y+1)*s,s*(x+1<W&&map[y+1][x+1]==='.'&&map[y][x+1]==='.'?1.14:1),s*.24);}if(x+1<W&&map[y][x+1]==='.')c.fillRect((x+1)*s,(y+.05)*s,s*.14,s*.95);}
  c.restore();
  const h=wall*s;if(h<2)return;
  c.fillStyle=th.wall;c.fillRect(0,0,w,h);
  /* wainscot tiles */
  const tb=Math.min(h,s*.62);c.fillStyle=th.wall2;c.fillRect(0,h-tb,w,tb);c.strokeStyle=th.wall;c.lineWidth=s*.04;c.beginPath();for(let i=0;i<=W*2;i++){c.moveTo(i*s*.5,h-tb);c.lineTo(i*s*.5,h);}c.moveTo(0,h-tb*.5);c.lineTo(w,h-tb*.5);c.stroke();
  c.fillStyle=th.trim;c.fillRect(0,h-tb-s*.08,w,s*.1);
  if(wall>1.15){
    const wh=Math.min(h-s*.95,s*1.35),wy=(h-tb-s*.1-wh)/2+s*.02;
    [[.7,2.6],[5.7,2.6]].forEach((q,qi)=>{const x=q[0]*s,ww=q[1]*s;
      c.save();rr(c,x,wy,ww,wh,s*.12);c.clip();const g=c.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);c.fillStyle=g;c.fillRect(x,wy,ww,wh);
      if(th.night||th.bunting){c.fillStyle='#fff';for(let i=0;i<14;i++){el(c,x+((i*53)%97)/97*ww,wy+((i*31)%61)/97*wh,s*.018,s*.018);c.fill();}}
      if(qi===(th.night?1:0)){c.fillStyle=th.orb;el(c,x+ww*.7,wy+wh*.36,s*.24,s*.24);c.fill();if(th.night){c.fillStyle=th.sky[0];el(c,x+ww*.7+s*.1,wy+wh*.3,s*.2,s*.2);c.fill();}}
      else if(!th.night&&!th.bunting){c.fillStyle='rgba(255,255,255,.85)';[[.3,.3],[.42,.24],[.54,.32]].forEach(p=>{el(c,x+ww*p[0],wy+wh*p[1],s*.22,s*.13);c.fill();});}
      if(th.balloons)[[.2,.4,'#FF6F91'],[.42,.3,'#FFC145'],[.85,.5,'#5CC7B2']].forEach(b=>{c.fillStyle=b[2];el(c,x+ww*b[0],wy+wh*b[1],s*.13,s*.17);c.fill();c.strokeStyle='rgba(90,40,70,.5)';c.lineWidth=s*.02;c.beginPath();c.moveTo(x+ww*b[0],wy+wh*b[1]+s*.17);c.lineTo(x+ww*b[0]-s*.04,wy+wh*b[1]+s*.45);c.stroke();});
      c.fillStyle=th.hill;el(c,x+ww*.25,wy+wh*1.08,ww*.5,wh*.36);c.fill();c.globalAlpha=.7;el(c,x+ww*.85,wy+wh*1.1,ww*.45,wh*.46);c.fill();c.globalAlpha=1;
      if(th.night||th.bunting){c.fillStyle='#FFD978';for(let i=0;i<6;i++)c.fillRect(x+ww*(.1+i*.14),wy+wh*(.86+(i%2)*.05),s*.05,s*.06);}
      if(th.rain){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=s*.025;c.beginPath();for(let i=0;i<18;i++){const rx=x+((i*47)%100)/100*ww,ry=wy+((i*29)%100)/100*wh;c.moveTo(rx,ry);c.lineTo(rx-s*.05,ry+s*.16);}c.stroke();}
      c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(x+ww*.12,wy);c.lineTo(x+ww*.3,wy);c.lineTo(x+ww*.12,wy+wh);c.lineTo(x-ww*.06,wy+wh);c.fill();
      c.restore();
      c.strokeStyle='#FFF7E8';c.lineWidth=s*.11;rr(c,x,wy,ww,wh,s*.12);c.stroke();c.lineWidth=s*.07;c.beginPath();c.moveTo(x+ww/2,wy);c.lineTo(x+ww/2,wy+wh);c.stroke();
      c.fillStyle='#FFF7E8';rr(c,x-s*.12,wy+wh-s*.02,ww+s*.24,s*.13,s*.05);c.fill();});
    /* clock between the windows */
    const kx=w/2,ky=wy+wh*.45,kr=s*.42;c.fillStyle=th.trim;el(c,kx,ky,kr,kr);c.fill();c.fillStyle='#FFFBF2';el(c,kx,ky,kr*.8,kr*.8);c.fill();c.fillStyle=INK;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;el(c,kx+Math.cos(a)*kr*.66,ky+Math.sin(a)*kr*.66,s*.02,s*.02);c.fill();}
  }
  if(th.night||th.bunting){ // string of bulbs / flags
    const y0=s*.04,n=14;c.strokeStyle='rgba(30,10,30,.6)';c.lineWidth=s*.03;c.beginPath();for(let i=0;i<=n;i++){const x=w*i/n,y=y0+Math.sin(i/n*Math.PI*4+Math.PI/2)*-s*.06+s*.12;i?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
    for(let i=0;i<n;i++){const x=w*(i+.5)/n,y=y0+Math.sin((i+.5)/n*Math.PI*4+Math.PI/2)*-s*.06+s*.14,col=['#FFD257','#FF7F9F','#6FE0C0','#7FB2FF'][i%4];
      if(th.bunting){c.fillStyle=col;c.beginPath();c.moveTo(x-s*.13,y);c.lineTo(x+s*.13,y);c.lineTo(x,y+s*.26);c.fill();}
      else{const g=c.createRadialGradient(x,y+s*.08,0,x,y+s*.08,s*.38);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=g;c.fillRect(x-s*.4,y-s*.3,s*.8,s*.8);c.fillStyle='#FFE9A8';el(c,x,y+s*.08,s*.07,s*.09);c.fill();}}
  }
  c.fillStyle='rgba(60,20,50,.14)';c.fillRect(0,h-s*.05,w,s*.1);
}

/* ---------- characters ---------- */
const AVS=[
  {name:'Kucing',fur:'#FFA94F',fur2:'#FFEBD2',dark:'#D9792B',inner:'#FF9DB5',ear:'cat'},
  {name:'Beruang',fur:'#B57A50',fur2:'#F0D2B0',dark:'#8A5836',inner:'#EDB992',ear:'bear'},
  {name:'Kelinci',fur:'#FFFFFF',fur2:'#FFE6EE',dark:'#F2C3D2',inner:'#FFB3C8',ear:'bunny'},
  {name:'Panda',fur:'#FFFFFF',fur2:'#FFFFFF',dark:'#38323F',inner:'#38323F',ear:'panda'},
  {name:'Katak',fur:'#7CCB5E',fur2:'#D9F4B8',dark:'#4E9A3B',inner:'#D9F4B8',ear:'frog'},
  {name:'Ayam',fur:'#FFDD55',fur2:'#FFF1B0',dark:'#FF9A2E',inner:'#FF9A2E',ear:'chick'},
];
function drawHead(c,A,hx,hy,u,o){ // o: fx, back, mood, blink
  const lw=u*.075;
  if(A.ear==='cat')[-1,1].forEach(d=>{c.beginPath();c.moveTo(hx+d*u*.84,hy-u*.1);c.quadraticCurveTo(hx+d*u*.86,hy-u*.8,hx+d*u*.7,hy-u*1.06);c.quadraticCurveTo(hx+d*u*.4,hy-u*.92,hx+d*u*.18,hy-u*.66);c.closePath();c.fillStyle=A.fur;c.fill();ink(c,lw);if(!o.back){c.fillStyle=A.inner;c.beginPath();c.moveTo(hx+d*u*.68,hy-u*.42);c.lineTo(hx+d*u*.65,hy-u*.84);c.lineTo(hx+d*u*.38,hy-u*.68);c.closePath();c.fill();}});
  else if(A.ear==='bunny')[-1,1].forEach(d=>{c.save();c.translate(hx+d*u*.42,hy-u*1.08);c.rotate(d*(.2+(o.ear||0)));c.fillStyle=A.fur;el(c,0,0,u*.23,u*.64);c.fill();ink(c,lw);if(!o.back){c.fillStyle=A.inner;el(c,0,u*.05,u*.11,u*.45);c.fill();}c.restore();});
  else if(A.ear==='bear'||A.ear==='panda')[-1,1].forEach(d=>{c.fillStyle=A.ear==='panda'?A.dark:A.fur;el(c,hx+d*u*.68,hy-u*.58,u*.3,u*.3);c.fill();ink(c,lw);if(A.ear==='bear'&&!o.back){c.fillStyle=A.inner;el(c,hx+d*u*.68,hy-u*.56,u*.15,u*.15);c.fill();}});
  c.fillStyle=A.fur;el(c,hx,hy,u*.94,u*.84);c.fill();
  c.save();el(c,hx,hy,u*.94,u*.84);c.clip();c.fillStyle='rgba(90,30,60,.1)';el(c,hx,hy+u*1.02,u*1.1,u*.5);c.fill();
  if(A.ear==='cat'){c.fillStyle=A.dark;[-1,0,1].forEach(i=>{rr(c,hx+i*u*.17-u*.045,hy-u*.9,u*.09,u*(i?.3:.4),u*.04);c.fill();});}
  c.restore();el(c,hx,hy,u*.94,u*.84);ink(c,lw);
  if(A.ear==='frog')[-1,1].forEach(d=>{c.fillStyle=A.fur;el(c,hx+d*u*.46,hy-u*.68,u*.32,u*.32);c.fill();ink(c,lw);c.fillStyle=A.fur;el(c,hx+d*u*.42,hy-u*.48,u*.3,u*.2);c.fill();});
  if(A.ear==='chick'&&o.noHat){c.fillStyle='#FF6B4A';[-.16,0,.16].forEach((x,i)=>{el(c,hx+u*x,hy-u*(.86+(i===1?.1:0)),u*.13,u*.17);c.fill();ink(c,lw*.8);});}
  if(o.back)return;
  const x=hx+(o.fx||0)*u*.24,y=hy+u*.1,frog=A.ear==='frog',eyY=frog?hy-u*.66:y-u*.04,eyX=frog?.44:.36,ex0=frog?hx+(o.fx||0)*u*.06:x;
  if(A.ear==='panda'){c.fillStyle=A.dark;[-1,1].forEach(d=>{el(c,x+d*u*.36,y-u*.02,u*.23,u*.29,d*.5);c.fill();});}
  else if(A.ear!=='chick'&&!frog){c.fillStyle=A.fur2;el(c,x,y+u*.28,u*.42,u*.3);c.fill();}
  c.fillStyle='rgba(255,95,135,.42)';[-1,1].forEach(d=>{el(c,x+d*u*.6,y+u*.24,u*.15,u*.1);c.fill();});
  const mood=o.mood||'';
  [-1,1].forEach(d=>{const ex=ex0+d*u*eyX;
    if(mood==='happy'||o.blink){c.strokeStyle=A.ear==='panda'?'#fff':INK;c.lineWidth=u*.1;c.lineCap='round';c.beginPath();if(mood==='happy')c.arc(ex,eyY+u*.06,u*.12,Math.PI*1.1,Math.PI*1.9);else{c.moveTo(ex-u*.1,eyY);c.lineTo(ex+u*.1,eyY);}c.stroke();return;}
    if(A.ear==='panda'||frog){c.fillStyle='#fff';el(c,ex,eyY,u*.17,u*.18);c.fill();c.fillStyle=INK;el(c,ex+(o.fx||0)*u*.05,eyY+u*.01,u*.11,u*.13);c.fill();}
    else{c.fillStyle=INK;el(c,ex,eyY,u*.13,u*.17);c.fill();}
    c.fillStyle='#fff';el(c,ex-u*.04,eyY-u*.07,u*.055,u*.055);c.fill();el(c,ex+u*.05,eyY+u*.06,u*.028,u*.028);c.fill();
    if(mood==='angry'){c.strokeStyle=INK;c.lineWidth=u*.1;c.lineCap='round';c.beginPath();c.moveTo(ex+d*u*.18,eyY-u*.34);c.lineTo(ex-d*u*.12,eyY-u*.2);c.stroke();}});
  c.lineCap='round';
  if(A.ear==='chick'){c.fillStyle='#FF9A2E';c.beginPath();c.moveTo(x-u*.17,y+u*.14);c.quadraticCurveTo(x,y-u*.02,x+u*.17,y+u*.14);c.quadraticCurveTo(x,y+u*(mood==='happy'?.5:.36),x-u*.17,y+u*.14);c.fill();ink(c,lw*.7);return;}
  if(!frog){c.fillStyle=A.ear==='cat'||A.ear==='bunny'?'#FF6F95':INK;el(c,x,y+u*.16,u*.085,u*.06);c.fill();}
  const my=y+u*.25;c.strokeStyle=INK;c.lineWidth=u*.06;
  if(mood==='happy'){c.fillStyle='#7A2440';c.beginPath();c.moveTo(x-u*.18,my);c.lineTo(x+u*.18,my);c.quadraticCurveTo(x+u*.14,my+u*.3,x,my+u*.3);c.quadraticCurveTo(x-u*.14,my+u*.3,x-u*.18,my);c.fill();c.stroke();c.fillStyle='#FF8FA8';el(c,x,my+u*.21,u*.08,u*.06);c.fill();}
  else if(mood==='angry'){c.beginPath();c.arc(x,my+u*.16,u*.13,Math.PI*1.15,Math.PI*1.85);c.stroke();}
  else if(frog){c.beginPath();c.moveTo(x-u*.34,y+u*.16);c.quadraticCurveTo(x,y+u*.44,x+u*.34,y+u*.16);c.stroke();}
  else{c.beginPath();c.arc(x-u*.08,my,u*.08,0,Math.PI);c.moveTo(x+u*.16,my);c.arc(x+u*.08,my,u*.08,0,Math.PI);c.stroke();}
  if(A.ear==='cat'){c.strokeStyle='rgba(74,36,56,.5)';c.lineWidth=u*.035;c.beginPath();[-1,1].forEach(d=>{c.moveTo(x+d*u*.42,y+u*.22);c.lineTo(x+d*u*.76,y+u*.15);c.moveTo(x+d*u*.42,y+u*.31);c.lineTo(x+d*u*.76,y+u*.34);});c.stroke();}
}
function drawHat(c,hx,hy,u,band,tilt){
  c.save();c.translate(hx,hy-u*.66);c.rotate(tilt||0);const lw=u*.07;
  c.beginPath();c.moveTo(-u*.46,u*.02);c.lineTo(-u*.5,-u*.3);c.arc(-u*.42,-u*.5,u*.29,Math.PI*.7,Math.PI*1.6);c.arc(0,-u*.72,u*.36,Math.PI*1.1,Math.PI*1.9);c.arc(u*.42,-u*.5,u*.29,Math.PI*1.4,Math.PI*.3);c.lineTo(u*.46,u*.02);c.quadraticCurveTo(0,u*.16,-u*.46,u*.02);c.closePath();
  c.fillStyle='#fff';c.fill();ink(c,lw);
  c.strokeStyle='rgba(74,36,56,.16)';c.lineWidth=u*.05;c.beginPath();c.moveTo(-u*.2,-u*.26);c.lineTo(-u*.22,-u*.48);c.moveTo(u*.2,-u*.26);c.lineTo(u*.22,-u*.48);c.stroke();
  c.beginPath();c.moveTo(-u*.48,-u*.16);c.quadraticCurveTo(0,-u*.02,u*.48,-u*.16);c.lineTo(u*.46,u*.03);c.quadraticCurveTo(0,u*.17,-u*.46,u*.03);c.closePath();c.fillStyle=band;c.fill();ink(c,lw);
  c.restore();
}
function drawAvatar(c,avi,cx,cy,u,o){
  const A=AVS[avi]||AVS[0];o=o||{};const now=o.now||0,seed=o.seed||0,fx=o.fx||0,back=(o.fy===undefined?1:o.fy)<-.5,lw=u*.075;
  const ph=now/88+seed,walk=o.moving?Math.sin(ph):0,hop=o.moving?Math.abs(Math.sin(ph))*u*.2:0;
  const ct=o.cheer?(now-o.cheer)/900:1,ch=ct>=0&&ct<1,jump=ch?Math.abs(Math.sin(ct*Math.PI*2))*u*.75:0;
  const sq=o.moving?1+Math.sin(ph*2)*.05:1+Math.sin(now/460+seed)*.022,limb=A.ear==='panda'?A.dark:A.fur;
  c.save();
  c.fillStyle='rgba(50,15,45,.26)';el(c,cx,cy+u*1.16,u*.84*(1-jump/(u*3)),u*.25);c.fill();
  c.translate(cx,cy-hop-jump);c.scale(1/sq,sq);if(o.moving)c.rotate(walk*.05);
  [-1,1].forEach(d=>{c.fillStyle=A.dark;el(c,d*u*.34,u*1.03+d*walk*u*.13,u*.27,u*.17);c.fill();ink(c,lw);});
  c.fillStyle=A.fur;el(c,0,u*.62,u*.68,u*.52);c.fill();ink(c,lw);
  if(back){c.fillStyle=A.ear==='bunny'?'#fff':A.dark;el(c,0,u*.92,u*.2,u*.18);c.fill();ink(c,lw);c.strokeStyle=o.band;c.lineWidth=u*.12;c.beginPath();c.moveTo(-u*.56,u*.52);c.quadraticCurveTo(0,u*.66,u*.56,u*.52);c.stroke();}
  else{c.save();el(c,0,u*.62,u*.68,u*.52);c.clip();c.fillStyle=o.band;rr(c,-u*.46+fx*u*.12,u*.34,u*.92,u*.9,u*.16);c.fill();c.fillStyle='rgba(255,255,255,.9)';rr(c,-u*.24+fx*u*.12,u*.7,u*.48,u*.24,u*.06);c.fill();c.restore();el(c,0,u*.62,u*.68,u*.52);ink(c,lw);}
  const up=ch?-u*.55:0,chop=o.chop?Math.sin(now/38)*u*.16:0,rc=o.hold?u*.14:0;
  [-1,1].forEach(d=>{c.fillStyle=limb;el(c,d*u*(.68-(o.hold?.16:0))+fx*rc,u*.5+rc+up+(d>0?chop:-chop)+d*walk*u*.1,u*.2,u*.25,d*(ch?-.9:.35));c.fill();ink(c,lw);});
  const hx=fx*u*.08,hy=-u*.36;
  drawHead(c,A,hx,hy,u,{fx,back,mood:ch?'happy':'',blink:((now+seed*997)%3600)<120,ear:walk*.08});
  drawHat(c,hx,hy,u,o.band||'#F0507A',-walk*.06+fx*-.04);
  c.restore();
}
function avatarCanvas(avi,px,band){return newCanvas(px,px,c=>drawAvatar(c,avi,px/2,px*.62,px*.27,{fy:1,band:band||'#F0507A',now:500}));}
function faceCanvas(k,px,mood){return newCanvas(px,px,c=>drawHead(c,AVS[k%AVS.length],px/2,px*.6,px*.36,{mood,noHat:true}));}

/* ================= game ================= */
function spawnsFor(lv,n){
  const L=LEVELS[lv],map=L.map,out=L.spawn.slice(0,n);
  const free=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(map[y][x]==='.')free.push([x,y]);
  free.sort((a,b)=>Math.hypot(a[0]-4,a[1]-5.5)-Math.hypot(b[0]-4,b[1]-5.5));
  for(const f of free){if(out.length>=n)break;if(out.every(o=>Math.abs(o[0]-f[0])+Math.abs(o[1]-f[1])>=2))out.push(f);}
  return out;
}
/* star goals: more chefs, higher bar */
function goals(lv,n){const k=n>3?1.6:n>2?1.3:1;return LEVELS[lv].stars.map(v=>Math.round(v*k/10)*10);}
function starsFor(st){const g=goals(st.lv,st.players.length);return st.score>=g[2]?3:st.score>=g[1]?2:st.score>=g[0]?1:0;}
function newGame(lv,n){
  n=clamp(n||2,2,4);
  return {lv,n,t:ROUND,score:0,combo:0,best:0,ph:'count',cd:3.4,tiles:{},orders:[],oid:0,nextOrder:.6,served:0,expired:0,burnt:0,ep:1+Math.floor(Math.random()*1e6),lastR:[],
    players:spawnsFor(lv,n).map((s,i)=>({x:s[0]+.5,y:s[1]+.5,fx:0,fy:1,it:null,moving:false,cheer:0,av:((SAVE.av|0)+i)%AVS.length,nm:i===0?cleanName(SAVE.name):''})),
    hint:Array.from({length:n},()=>['',0]),fxp:Array.from({length:n},()=>[0,''])};
}
let mode='menu', G=null, me=0, selLv=0, paused=false;
let V=null;            // guest view
let localP=null;       // guest's own chef
const mapOf=lv=>LEVELS[lv].map;
const solid=(map,tx,ty)=>tx<0||ty<0||tx>=W||ty>=H||map[ty][tx]!=='.';

const PR=.3; // chef radius
function moveChef(p,ix,iy,dt,map){
  const len=Math.min(1,Math.hypot(ix,iy)),on=len>.15;
  /* quick but smooth acceleration */
  const k=1-Math.exp(-dt*(on?16:22)),sp=on?SPEED*(.55+.45*len):0,ux=on?ix/Math.hypot(ix,iy):0,uy=on?iy/Math.hypot(ix,iy):0;
  p.vx=(p.vx||0)+(ux*sp-(p.vx||0))*k;p.vy=(p.vy||0)+(uy*sp-(p.vy||0))*k;
  p.moving=on;
  if(on){const h=.12;if(Math.abs(ix)>Math.abs(iy)+(p.fx?-h:h)){p.fx=Math.sign(ix);p.fy=0;}else{p.fx=0;p.fy=Math.sign(iy)||1;}}
  else if(Math.hypot(p.vx,p.vy)<.05){p.vx=p.vy=0;return;}
  const r=PR,e=.001;
  const ox=p.x;let nx=p.x+p.vx*dt,hitX=false;
  for(const yy of [p.y-r*.8,p.y+r*.8]){const ty=Math.floor(yy);
    if(p.vx>0&&solid(map,Math.floor(nx+r),ty)){nx=Math.min(nx,Math.floor(nx+r)-r-e);hitX=true;}
    else if(p.vx<0&&solid(map,Math.floor(nx-r),ty)){nx=Math.max(nx,Math.floor(nx-r)+1+r+e);hitX=true;}}
  p.x=nx;
  let ny=p.y+p.vy*dt,hitY=false;
  for(const xx of [p.x-r*.8,p.x+r*.8]){const tx=Math.floor(xx);
    if(p.vy>0&&solid(map,tx,Math.floor(ny+r))){ny=Math.min(ny,Math.floor(ny+r)-r-e);hitY=true;}
    else if(p.vy<0&&solid(map,tx,Math.floor(ny-r))){ny=Math.max(ny,Math.floor(ny-r)+1+r+e);hitY=true;}}
  p.y=ny;
  /* corner help: slide around an edge into a narrow aisle instead of getting stuck on it */
  if(on){const st=SPEED*.8*dt;
    if(hitY&&Math.abs(uy)>.6){const ty=Math.floor(p.y)+Math.sign(uy),tx=Math.floor(p.x);if(!solid(map,tx,ty)){const d=tx+.5-p.x;p.x+=clamp(d,-st,st);}}
    if(hitX&&Math.abs(ux)>.6){const tx=Math.floor(ox)+Math.sign(ux),ty=Math.floor(p.y);if(!solid(map,tx,ty)){const d=ty+.5-p.y;p.y+=clamp(d,-st,st);}}}
}
/* the station a chef is reaching for: straight ahead first, then the nearest one slightly to the side */
function target(p,map){
  const px=p.x+p.fx*.62,py=p.y+p.fy*.62,cx=Math.floor(p.x),cy=Math.floor(p.y);let best=null,bd=.42;
  for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
    if(x<0||y<0||x>=W||y>=H||map[y][x]==='.')continue;
    if((x-cx)*p.fx+(y-cy)*p.fy<=0)continue;
    const dx=Math.max(x-px,0,px-x-1),dy=Math.max(y-py,0,py-y-1),d=Math.hypot(dx,dy)+(x===cx+p.fx&&y===cy+p.fy?-.2:0)+(map[y][x]==='#'?.05:0);
    if(d<bd){bd=d;best=[x,y];}}
  return best;
}
/* what the main button would do right now (for the button label) */
function describe(st,P){
  const map=mapOf(st.lv),tg=target(P,map);if(!tg)return {txt:P.it?'Taruh':'Ambil',on:false};
  const ch=map[tg[1]][tg[0]],T=st.tiles[tg[1]*W+tg[0]],h=P.it,r=(txt,on=true)=>({txt,on,tg,ch,chop:(ch==='T'||ch==='U')&&!!T&&T.it==='a'});
  const cooked=h&&h[0]==='o';
  switch(ch){
    case 'A':return !h?r('Ambil'):r('Simpan',h==='a');
    case '#':return h&&!T?r('Taruh'):!h&&T?r('Ambil'):r(h?'Penuh':'Kosong',false);
    case 'T':case 'U':return h==='a'&&!T?r('Taruh'):!h&&T?r('Ambil',T.it!=='a'):r(h?'Taruh':'Kosong',false);
    case 'O':return h&&h[0]==='r'&&!T?r('Panggang'):!h&&T?r('Ambil',T.it[0]!=='r'):r(h?'Panggang':'Kosong',false);
    case 'W':return h==='a'&&!T?r('Tuang'):!h&&T?r('Ambil',T.it!=='a'):r(h?'Tuang':'Kosong',false);
    case 'C':case 'S':return r('Oles',!!cooked&&h[2]==='-');
    case 'M':case 'G':case 'K':case 'N':return r('Tabur',!!cooked&&h[3]==='-');
    case 'X':return r('Buang',!!h);
    case 'L':return r('Antar',!!h&&st.orders.some(o=>RECIPES[o.r].code===h));
  }
  return r('Ambil',false);
}

/* events (host/solo) */
function hint(pi,txt){G.hint[pi]=[txt,G.hint[pi][1]+1];if(pi===me)showHint(txt);}
function fx(pi,name){if(mode==='solo'||(mode==='host'&&pi===0)){sfx[name]&&sfx[name]();}else if(G.fxp[pi])G.fxp[pi]=[G.fxp[pi][0]+1,name];}
function act(pi){
  if(!G||G.ph!=='play'||paused)return;
  const map=mapOf(G.lv),P=G.players[pi],tg=target(P,map);if(!tg)return;
  const ch=map[tg[1]][tg[0]],idx=tg[1]*W+tg[0],T=G.tiles[idx],Hd=P.it;
  const take=s=>{P.it=T.it;delete G.tiles[idx];fx(pi,s||'pick');},put=s=>{G.tiles[idx]={it:Hd,p:0};P.it=null;fx(pi,s||'put');};
  switch(ch){
    case 'A': if(!Hd){P.it='a';fx(pi,'pick');}else if(Hd==='a'){P.it=null;fx(pi,'put');}else hint(pi,'Tanganmu masih penuh');break;
    case '#': if(Hd&&!T)put();else if(!Hd&&T)take();else if(Hd&&T)hint(pi,'Mejanya sudah terisi');break;
    case 'T': case 'U':
      if(Hd==='a'&&!T)put();
      else if(!Hd&&T)take();
      else if(Hd)hint(pi,Hd==='a'?'Talenannya masih terisi':'Talenan khusus untuk adonan');break;
    case 'O':
      if(Hd&&Hd[0]==='r'&&!T)put('oven');
      else if(!Hd&&T)take('ovenOpen');
      else if(Hd&&T)hint(pi,'Ovennya masih terisi');
      else if(Hd)hint(pi,Hd==='a'?'Cetak adonannya dulu':'Hanya kue mentah yang dipanggang');break;
    case 'W':
      if(Hd==='a'&&!T)put('pan');
      else if(!Hd&&T)take();
      else if(Hd&&T)hint(pi,'Wajannya masih terisi');
      else if(Hd)hint(pi,'Wajan khusus untuk adonan martabak');break;
    case 'C': case 'S':
      if(Hd&&Hd[0]==='o'&&Hd[2]==='-'){P.it=Hd[0]+Hd[1]+(ch==='C'?'c':'s')+Hd[3];fx(pi,'cream');}
      else hint(pi,!Hd?'Bawa kue matang ke sini':Hd[0]!=='o'?'Masak kuenya dulu':'Sudah ada krimnya');break;
    case 'M': case 'G': case 'K': case 'N':
      if(Hd&&Hd[0]==='o'&&Hd[3]==='-'){P.it=Hd.slice(0,3)+({M:'m',G:'g',K:'k',N:'n'})[ch];fx(pi,'sprinkle');}
      else hint(pi,!Hd?'Bawa kue matang ke sini':Hd[0]!=='o'?'Masak kuenya dulu':'Sudah ada taburannya');break;
    case 'X': if(Hd){P.it=null;fx(pi,'trash');}break;
    case 'L':
      if(!Hd){hint(pi,'Antar kue yang dipesan ke sini');break;}
      {/* serve the order that is closest to running out */
        let i=-1;G.orders.forEach((o,k)=>{if(RECIPES[o.r].code===Hd&&(i<0||o.left<G.orders[i].left))i=k;});
        if(i>=0){const o=G.orders[i];G.combo++;G.best=Math.max(G.best,G.combo);const pts=20+Math.round(10*o.left/o.tot)+Math.min(G.combo-1,5)*3;
          G.score+=pts;G.served++;G.orders.splice(i,1);P.it=null;G.lastServe=[pts,G.served,G.combo];P.cheer=(P.cheer|0)+1;fx(pi,'serve');if(!G.orders.length)G.nextOrder=Math.min(G.nextOrder,1.5);}
        else{hint(pi,Hd[0]==='b'?'Gosong! Buang ke tempat sampah':'Tidak ada yang pesan itu');fx(pi,'bad');}}
      break;
  }
}
function chop(pi,quiet){
  if(!G||G.ph!=='play'||paused)return;
  const map=mapOf(G.lv),P=G.players[pi],tg=target(P,map),ch=tg&&map[tg[1]][tg[0]];
  if(ch!=='T'&&ch!=='U'){if(!quiet)hint(pi,'Cetak dipakai di talenan');return;}
  const T=G.tiles[tg[1]*W+tg[0]];
  if(!T||T.it!=='a'){if(!quiet)hint(pi,T?'Sudah tercetak, ambil!':'Taruh adonan dulu');return;}
  T.p+=.16;fx(pi,'chop');
  if(T.p>=1){T.it=ch==='T'?'rd':'rc';T.p=0;fx(pi,'done');}
}
function sim(dt){
  const L=LEVELS[G.lv],map=mapOf(G.lv);
  G.t-=dt;
  for(const k in G.tiles){const T=G.tiles[k],ch=map[Math.floor(k/W)][k%W];
    if(!HEAT(ch))continue;
    if(T.it[0]==='r'||(ch==='W'&&T.it==='a')){T.p+=dt/COOK;if(T.p>=1){T.it=ch==='W'?'om--':'o'+T.it[1]+'--';T.p=1;G.dings=(G.dings||0)+1;sfx.ding();}}
    else if(T.it[0]==='o'){T.p+=dt/BURN;if(T.p>=2){T.it='b'+T.it[1];T.p=2;G.burnt++;sfx.burnt();showHint(ch==='W'?'Martabaknya gosong!':'Ada kue gosong di oven!');}}
  }
  for(let i=G.orders.length-1;i>=0;i--){const o=G.orders[i];o.left-=dt;if(o.left<=0){G.orders.splice(i,1);G.expired++;G.combo=0;G.score=Math.max(0,G.score-8);sfx.bad();floater('\u22128',LX(G.lv),'#FF6B4A');showHint('Satu pembeli pergi karena kelamaan');}}
  G.nextOrder-=dt;
  const crowd=G.n>3?.55:G.n>2?.72:1,maxO=G.n>2?5:4;
  if(G.nextOrder<=0&&G.orders.length<maxO&&G.t>12){
    let r=pick(L.recipes);for(let i=0;i<4&&G.lastR.includes(r);i++)r=pick(L.recipes);if(G.oid===0)r=L.recipes[0];
    G.lastR=[r].concat(G.lastR).slice(0,2);G.orders.push({id:++G.oid,r,left:L.life,tot:L.life});G.nextOrder=(G.orders.length<2?rand(6,9):rand(13,19))*crowd;sfx.newOrder();}
  if(G.t<=0){G.t=0;G.ph='end';}
}

/* ---------- coach: points at the next sensible station ---------- */
function nearest(st,P,test){const map=mapOf(st.lv);let b=null,bd=1e9;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ch=map[y][x];if(ch==='.'||!test(ch,st.tiles[y*W+x])||(solid(map,x-1,y)&&solid(map,x+1,y)&&solid(map,x,y-1)&&solid(map,x,y+1)))continue;const d=Math.abs(x+.5-P.x)+Math.abs(y+.5-P.y);if(d<bd){bd=d;b=[x,y];}}return b;}
const FITS=(have,want)=>have[1]===want[1]&&(have[2]==='-'||have[2]===want[2])&&(have[3]==='-'||have[3]===want[3]);
function coach(st,P){
  const wants=st.orders.map(o=>RECIPES[o.r].code),h=P.it,to=(test,txt,wait)=>{const at=nearest(st,P,test);return at?{at,txt,wait}:null;};
  if(!wants.length)return null;
  if(h){
    if(h[0]==='b')return to(c=>c==='X','Gosong! Buang ke tempat sampah');
    if(h==='a'){const t=wants[0][1];
      return (t==='m'?to((c,T)=>c==='W'&&!T,'Tuang adonan ke wajan'):to((c,T)=>c===(t==='d'?'T':'U')&&!T,'Taruh adonan di talenan'))||to((c,T)=>c==='#'&&!T,'Taruh dulu di meja');}
    if(h[0]==='r')return to((c,T)=>c==='O'&&!T,'Masukkan ke oven')||to((c,T)=>c==='#'&&!T,'Oven penuh, taruh dulu di meja');
    const w=wants.find(x=>FITS(h,x));if(!w)return to((c,T)=>c==='#'&&!T,'Belum ada yang pesan, simpan di meja')||to(c=>c==='X','Tidak dipesan, buang saja');
    if(h[2]!==w[2])return to(c=>c===(w[2]==='c'?'C':'S'),w[2]==='c'?'Oles krim cokelat':'Oles krim stroberi');
    if(h[3]!==w[3])return to(c=>c===({m:'M',g:'G',k:'K',n:'N'})[w[3]],({m:'Tabur meses',g:'Tabur gula',k:'Tabur keju',n:'Tabur kacang'})[w[3]]);
    return to(c=>c==='L','Antar ke loket!');
  }
  return to((c,T)=>HEAT(c)&&T&&T.it[0]!=='r'&&T.it!=='a','Sudah matang, ambil!')
    ||to((c,T)=>c==='#'&&T&&T.it[0]==='o'&&wants.some(x=>FITS(T.it,x)),'Ambil kue di meja')
    ||to((c,T)=>c==='#'&&T&&T.it[0]==='r','Ambil kue mentah')
    ||to((c,T)=>(c==='T'||c==='U')&&T&&T.it[0]==='r','Sudah jadi, ambil!')
    ||to((c,T)=>(c==='T'||c==='U')&&T&&T.it==='a','Tahan tombol Cetak')
    ||(Object.keys(st.tiles).length<Math.min(3,wants.length+1)?to(c=>c==='A','Ambil adonan'):null)
    ||to((c,T)=>HEAT(c)&&T,'Tunggu sampai matang',true)||to(c=>c==='A','Ambil adonan');
}

/* ================= input ================= */
const input={x:0,y:0};
const keys={};
const playing=()=>mode==='solo'||mode==='host'||mode==='guest';
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||!playing())return;
  const k=e.key.toLowerCase(),fresh=!keys[k];keys[k]=true;
  if(!$('#sheet').hidden||!$('#result').hidden)return;
  if(k.startsWith('arrow')||k===' '||k==='tab')e.preventDefault();
  if(!fresh)return;
  if(k===' '||k==='e'||k==='enter'){e.preventDefault();doAct();}
  if(k==='f'||k==='j')chopStart();
  if(k==='q'||k==='tab')doSwap();
  if(k==='escape')openPause();
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k==='f'||k==='j')chopHeld=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;chopHeld=false;});
function keyVec(){let x=0,y=0;if(keys['arrowleft']||keys['a'])x--;if(keys['arrowright']||keys['d'])x++;if(keys['arrowup']||keys['w'])y--;if(keys['arrowdown']||keys['s'])y++;return[x,y];}
/* the stick re-centres where the thumb lands, so there is no need to look for it */
const joy=$('#joy'),knob=$('#knob'),joyZone=$('#joyZone');let joyId=null,jx=0,jy=0;
function joyMove(e){const R=joy.offsetWidth*.36;let dx=e.clientX-jx,dy=e.clientY-jy;const d=Math.hypot(dx,dy);
  if(d>R){jx+=dx/d*(d-R)*.35;jy+=dy/d*(d-R)*.35;dx=dx/d*R;dy=dy/d*R;}
  knob.style.transform=`translate(${dx}px,${dy}px)`;input.x=dx/R;input.y=dy/R;}
joyZone.addEventListener('pointerdown',e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;try{joyZone.setPointerCapture(e.pointerId);}catch(_){}
  const r=joy.getBoundingClientRect();jx=r.left+r.width/2;jy=r.top+r.height/2;if(Math.hypot(e.clientX-jx,e.clientY-jy)>r.width*.5){jx=e.clientX;jy=e.clientY;}joy.classList.add('on');joyMove(e);});
joyZone.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e);});
const joyEnd=e=>{if(e&&e.pointerId!==joyId)return;joyId=null;input.x=input.y=0;knob.style.transform='';joy.classList.remove('on');};
joyZone.addEventListener('pointerup',joyEnd);joyZone.addEventListener('pointercancel',joyEnd);
function press(b,fn,up){b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');fn();});const off=()=>{b.classList.remove('on');if(up)up();};b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);}
function buzz(p){try{if(navigator.vibrate&&SAVE.sound)navigator.vibrate(p);}catch(e){}}
let gAct=0,gChop=0,chopHeld=false,chopT=0;
function doAct(){buzz(8);if(mode==='solo'||mode==='host')act(me);else if(mode==='guest'&&V&&V.ph==='play'){gAct++;sendGuest(true);}}
function doChop(quiet){
  if(mode==='solo'||mode==='host')return chop(me,quiet);
  if(mode!=='guest'||!V||V.ph!=='play')return;
  const tg=target(localP,mapOf(V.lv)),T=tg&&V.tiles[tg[1]*W+tg[0]],ch=tg&&mapOf(V.lv)[tg[1]][tg[0]],ok=(ch==='T'||ch==='U')&&T&&T.it==='a';
  if(quiet&&!ok)return;
  gChop++;if(ok){sfx.chop();T.p=Math.min(.98,T.p+.16);}sendGuest(true);
}
function chopStart(){buzz(8);chopHeld=true;chopT=.2;doChop(false);}
function stepChop(dt){if(!chopHeld)return;chopT-=dt;if(chopT<=0){chopT=.17;doChop(true);}} // hold to keep shaping
function doSwap(){if(mode!=='solo'||!G||paused)return;const p=G.players[me];p.moving=false;p.vx=p.vy=0;me=1-me;updateSwap();sfx.pick();puff('star',G.players[me].x,G.players[me].y-.5,7);}
press($('#actBtn'),doAct);press($('#chopBtn'),chopStart,()=>{chopHeld=false;});press($('#swapBtn'),doSwap);
function updateSwap(){$('#swapBtn').hidden=mode!=='solo';if(mode==='solo'){const b=$('#swapFace'),i=1-me;b.innerHTML='';b.appendChild(avatarCanvas(G?G.players[i].av:0,38,CHEF[i].body));$('#swapBtn').style.setProperty('--c',CHEF[i].body);}}

/* ================= hud ================= */
let toastT;
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;t.style.animation='none';void t.offsetWidth;t.style.animation='';clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2000);}
let lastHint=0;
function showHint(txt){const n=performance.now();if(n-lastHint<700&&$('#toast').textContent===txt)return;lastHint=n;toast(txt);}
const coaching=st=>st.lv===0&&(SAVE.tut|0)<4&&st.ph==='play';
let coachTxt='';
function setCoach(g){const t=g?g.txt:'';if(t===coachTxt)return;coachTxt=t;$('#coach').hidden=!t;$('#coach').textContent=t;}
/* order tickets: customer mood, cake, ingredients and time left */
const ticketEls=new Map();
function renderOrders(orders){
  const box=$('#orders'),ids=new Set(orders.map(o=>o.id));
  for(const [id,t] of ticketEls)if(!ids.has(id)){ticketEls.delete(id);t.el.classList.add(t.f<.03?'gone':'done');setTimeout(()=>t.el.remove(),450);}
  orders.forEach(o=>{
    let t=ticketEls.get(o.id);
    if(!t){const el=document.createElement('div'),code=RECIPES[o.r].code;el.className='ticket';el.setAttribute('aria-label',RECIPES[o.r].name);
      const face=document.createElement('div');face.className='face';el.appendChild(face);el.appendChild(itemCanvas(code,50));
      const ch=document.createElement('div');ch.className='chipsrow';[code[2],code[3]].forEach(g=>{if(g!=='-')ch.appendChild(chipCanvas(g,20));});if(code[2]==='-'&&code[3]==='-')ch.textContent='polos';el.appendChild(ch);
      const i=document.createElement('i'),b=document.createElement('b');i.appendChild(b);el.appendChild(i);box.appendChild(el);t={el,face,b,f:1,mood:''};ticketEls.set(o.id,t);}
    t.f=clamp(o.left/o.tot,0,1);const q=t.f.toFixed(2);if(q!==t.q){t.q=q;t.b.style.transform=`scaleX(${q})`;}
    const m=t.f>.6?'happy':t.f>.27?'calm':'angry';if(m!==t.mood){t.mood=m;t.el.dataset.mood=m;t.face.innerHTML='';t.face.appendChild(faceCanvas(o.id,34,m));}
  });
  $('#noOrders').hidden=orders.length>0;
}
let shownScore=-1,shownTime='',shownCombo=0,actTxt='';
function renderHud(st,P){
  const s=Math.ceil(st.t),txt=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  if(txt!==shownTime){shownTime=txt;$('#timeVal').textContent=txt;$('#timer').classList.toggle('hurry',s<=20&&st.ph==='play');if(s<=10&&s>0&&st.ph==='play')sfx.tick();}
  if(st.score!==shownScore){const g=goals(st.lv,st.players.length);if(st.score>shownScore&&shownScore>=0){const e=$('#score');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');}
    [0,1,2].forEach(i=>{const e=$('#g'+i);e.style.left=g[i]/g[2]*100+'%';const on=st.score>=g[i];if(on&&!e.classList.contains('on')&&shownScore>=0&&st.ph==='play'){sfx.done();toast(['Bintang pertama!','Bintang kedua!','Bintang tiga! Sempurna!'][i]);}e.classList.toggle('on',on);});
    $('#goalFill').style.width=Math.min(100,st.score/g[2]*100)+'%';shownScore=st.score;$('#scoreVal').textContent=st.score;}
  if(st.combo!==shownCombo){shownCombo=st.combo;const e=$('#combo');e.hidden=!(st.combo>1);e.textContent='\u00d7'+st.combo;e.style.animation='none';void e.offsetWidth;e.style.animation='';}
  if(P){const d=describe(st,P),k=d.txt+d.on+!!d.chop;if(k!==actTxt){actTxt=k;$('#actTxt').textContent=d.txt;$('#actBtn').classList.toggle('dim',!d.on);$('#chopBtn').classList.toggle('ready',!!d.chop);}}
}

/* ================= view ================= */
const cv=$('#cv'),ctx=cv.getContext('2d',{alpha:false});let TS=40,DPR=1,WALL=1;
const CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
  const st=$('#stage').getBoundingClientRect();if(!st.width||!st.height)return;
  TS=Math.max(22,Math.floor(Math.min(st.width/W,st.height/(H+.62))));
  WALL=clamp(st.height/TS-H,.62,2.35);DPR=RATIO();
  cv.style.width=TS*W+'px';cv.style.height=Math.floor(TS*(H+WALL))+'px';cv.width=Math.round(TS*W*DPR);cv.height=Math.round(Math.floor(TS*(H+WALL))*DPR);
}
addEventListener('resize',resize);
if(window.ResizeObserver){const ro=new ResizeObserver(()=>resize());ro.observe($('#stage'));}

/* ---------- particles and floating text (positions in tiles) ---------- */
let parts=[],floats=[],shakeT=0;
function puff(kind,x,y,n,col){
  if(CALM)n=Math.ceil(n/3);
  for(let i=0;i<n&&parts.length<170;i++){const a=rand(0,6.28),p={kind,x,y,vx:0,vy:0,g:0,max:1,size:.1,col,rot:a,vr:rand(-6,6),t:0};
    if(kind==='steam'){p.x+=rand(-.2,.2);p.vy=-rand(.5,.9);p.vx=rand(-.12,.12);p.max=rand(.8,1.4);p.size=rand(.1,.17);p.col='255,255,255';}
    if(kind==='smoke'){p.x+=rand(-.2,.2);p.vy=-rand(.5,1);p.vx=rand(-.2,.2);p.max=rand(.9,1.6);p.size=rand(.13,.24);p.col='70,58,78';}
    if(kind==='dust'){p.vx=rand(-.4,.4);p.vy=-rand(.05,.35);p.max=rand(.25,.45);p.size=rand(.06,.11);p.col='255,250,240';}
    if(kind==='bit'){const v=rand(.8,2.2);p.vx=Math.cos(a)*v;p.vy=-Math.abs(Math.sin(a))*v-.6;p.g=6;p.max=rand(.35,.6);p.size=rand(.03,.06);}
    if(kind==='star'){const v=rand(1.2,3);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-.8;p.g=3;p.max=rand(.6,1.1);p.size=rand(.09,.17);p.col=pick(['#FFD23F','#FF7FA6','#7BE0BE','#FFFFFF']);}
    parts.push(p);}
}
function floater(txt,at,col,big){floats.push({txt,x:at[0],y:at[1],t:0,col:col||'#FFD23F',big});}
const LX=lv=>{const m=mapOf(lv);for(let y=0;y<H;y++){const x=m[y].indexOf('L');if(x>=0)return[clamp(x+.5,.9,W-.9),y-.9];}return[4.5,4];};
function stepParts(dt){
  parts=parts.filter(p=>(p.t+=dt)<p.max);parts.forEach(p=>{p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;});
  floats=floats.filter(f=>(f.t+=dt)<1.5);shakeT=Math.max(0,shakeT-dt);
}
function drawParts(c,s){
  parts.forEach(p=>{const k=p.t/p.max;
    if(p.kind==='steam'||p.kind==='smoke'||p.kind==='dust'){c.fillStyle=`rgba(${p.col},${(1-k)*(p.kind==='steam'?.55:.6)})`;el(c,p.x*s,p.y*s,p.size*s*(1+k*1.6),p.size*s*(1+k*1.6));c.fill();}
    else if(p.kind==='bit'){c.globalAlpha=1-k*k;c.fillStyle=p.col;c.fillRect((p.x-p.size)*s,(p.y-p.size)*s,p.size*2*s,p.size*2*s);c.globalAlpha=1;}
    else{c.save();c.translate(p.x*s,p.y*s);c.rotate(p.rot);c.globalAlpha=1-k*k;c.fillStyle=p.col;starPath(c,p.size*s);c.fill();c.restore();}});
}
function starPath(c,r){c.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,q=i%2?r*.45:r;i?c.lineTo(Math.cos(a)*q,Math.sin(a)*q):c.moveTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();}

/* ---------- turn state changes into effects; works the same for host, guest and solo ---------- */
let seen=null;const anim=[0,1,2,3].map(()=>({fx:0,cheer:0,at:0,chop:0,dust:0}));
function watch(st,players,now,dt){
  const map=mapOf(st.lv);
  if(!seen||seen.ep!==st.ep){seen={ep:st.ep,tiles:{},served:st.served,holds:[]};parts=[];floats=[];anim.forEach((a,i)=>{a.cheer=players[i]?players[i].cheer|0:0;a.at=0;a.chop=0;});}
  const now2={};
  for(const k in st.tiles){const T=st.tiles[k],o=seen.tiles[k],x=k%W+.5,y=Math.floor(k/W)-LIFT+.4,ch=map[Math.floor(k/W)][k%W];now2[k]=[T.it,T.p];
    if(o&&o[0]!==T.it&&HEAT(ch)){if(T.it[0]==='o'){puff('steam',x,y-.3,9);puff('star',x,y-.4,5);}if(T.it[0]==='b'){puff('smoke',x,y-.3,16);shakeT=.35;}}
    if(!HEAT(ch)&&o&&((T.it==='a'&&T.p>o[1]+.05)||(o[0]==='a'&&T.it[0]==='r'))){puff('bit',x,y,T.it[0]==='r'?10:5,'#FBE8C4');if(T.it[0]==='r')puff('star',x,y-.1,5);
      players.forEach((p,i)=>{const t=target(p,map);if(t&&t[1]*W+t[0]===+k)anim[i].chop=now;});}
    if(HEAT(ch)&&T.it[0]!=='b'&&Math.random()<dt*(ch==='W'?3.2:T.it[0]==='o'?3:1.3))puff('steam',x,y-(ch==='W'?.1:.55),1);
    if(T.it[0]==='b'&&Math.random()<dt*5)puff('smoke',x,y-.3,1);
  }
  seen.tiles=now2;
  if(st.served>seen.served){const L=st.ls||st.lastServe||[0,0,0],at=LX(st.lv);puff('star',at[0],at[1]+.4,18);floater('+'+(L[0]|0),at,'#FFD23F',true);if((L[2]|0)>1)floater('Combo \u00d7'+(L[2]|0),[at[0],at[1]-.6],'#FF8FB8');buzz([12,40,18]);}
  seen.served=st.served;
  players.forEach((p,i)=>{const a=anim[i],h=seen.holds[i];
    a.fx+=(p.fx-a.fx)*Math.min(1,dt*18);
    if((p.cheer|0)>a.cheer)a.at=now;a.cheer=p.cheer|0;
    if(h&&p.it&&h!==p.it&&h[0]==='o'&&p.it[0]==='o'){if(h[2]!==p.it[2])puff('bit',p.x+p.fx*.3,p.y,9,CREAM[p.it[2]]);else SPR.slice(0,5).forEach(q=>puff('bit',p.x+p.fx*.3,p.y,2,q));}
    seen.holds[i]=p.it;
    if(p.moving&&(a.dust-=dt)<=0){a.dust=.2;puff('dust',p.x-p.fx*.2,p.y+.3,2);}});
}

/* ---------- scene ---------- */
function ring(c,x,y,r,p,col,glyph){
  c.fillStyle='rgba(43,20,45,.85)';el(c,x,y,r,r);c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=r*.34;c.beginPath();c.arc(x,y,r*.68,0,7);c.stroke();
  c.strokeStyle=col;c.lineCap='round';c.beginPath();c.arc(x,y,r*.68,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(p,.001,1));c.stroke();
  if(glyph){c.strokeStyle='#fff';c.lineWidth=r*.26;c.beginPath();if(glyph==='ok'){c.moveTo(x-r*.28,y);c.lineTo(x-r*.05,y+r*.24);c.lineTo(x+r*.32,y-r*.22);}else{c.moveTo(x,y-r*.34);c.lineTo(x,y+r*.05);c.moveTo(x,y+r*.36);c.lineTo(x,y+r*.361);}c.stroke();}
}
function pill(c,txt,x,y,px,bg,fg,maxW){
  c.font=`800 ${px}px Nunito, sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(txt).width+px*1.1,h=px*1.55;
  if(maxW)x=clamp(x,w/2+3,maxW-w/2-3);c.fillStyle=bg;rr(c,x-w/2,y-h/2,w,h,h/2);c.fill();c.fillStyle=fg;c.fillText(txt,x,y+px*.06);
}
/* The counters are already in the background picture. Only the ones standing in front of a chef are drawn again. */
function paintRows(c,s,lv,st,players,now){
  const map=mapOf(lv),redo={};
  players.forEach(p=>{const cx=Math.floor(p.x),cy=Math.floor(p.y);for(let x=cx-1;x<=cx+1;x++)for(let y=cy+1;y<H&&x>=0&&x<W;y++){if(map[y][x]==='.')break;redo[y*W+x]=1;}});
  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){const ch=map[y][x];if(ch==='.')continue;if(redo[y*W+x])drawTile(c,ch,x,y,s,lv,map);
      const T=st&&st.tiles[y*W+x],px=x*s,py=y*s,cx=px+s/2,cy=py-LIFT*s+s*.46;
      if(ch==='W'){drawPan(c,px,py,s,T,now);if(T&&T.it!=='a')drawItem(c,T.it,cx,cy-s*.04,s*.56,true);continue;}
      if(ch==='O'){
        if(T){const hot=T.it[0]!=='b',warn=T.it[0]==='o'&&T.p>1.55,f=.82+.18*Math.sin(now/90+x);
          c.fillStyle=hot?(warn&&Math.floor(now/160)%2?'#FF4B2B':'#FF9A2E'):'#3A2A2C';rr(c,px+s*.16,py+s*.18,s*.68,s*.42,s*.06);c.fill();
          if(hot){const g=c.createRadialGradient(cx,py+s*.5,0,cx,py+s*.5,s*.42);g.addColorStop(0,`rgba(255,240,170,${.85*f})`);g.addColorStop(1,'rgba(255,240,170,0)');c.fillStyle=g;c.fillRect(px+s*.16,py+s*.18,s*.68,s*.42);}
          drawItem(c,T.it,cx,py+s*.4,s*.4,true);c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(px+s*.22,py+s*.18);c.lineTo(px+s*.36,py+s*.18);c.lineTo(px+s*.24,py+s*.6);c.lineTo(px+s*.16,py+s*.6);c.lineTo(px+s*.16,py+s*.4);c.fill();
        }continue;}
      if(T)drawItem(c,T.it,cx,cy-s*.04,s*.62);
    }
    if(players)players.map((p,i)=>i).filter(i=>Math.floor(players[i].y)===y).sort((a,b)=>players[a].y-players[b].y).forEach(i=>drawChef(c,players[i],i,s,now));
  }
}
function drawChef(c,p,i,s,now){
  const a=anim[i],cx=p.x*s,cy=(p.y-.17)*s,u=s*.405,col=CHEF[i].body;
  if(i===me&&mode!=='menu'){c.strokeStyle=col;c.lineWidth=s*.075;el(c,cx,cy+u*1.16,u*(1.02+.05*Math.sin(now/220)),u*.36);c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=s*.025;c.stroke();}
  drawAvatar(c,p.av|0,cx,cy,u,{fx:a.fx,fy:p.fy,moving:p.moving,now,seed:i*3.7,band:col,cheer:a.at,hold:!!p.it,chop:now-a.chop<230});
  if(p.it)drawItem(c,p.it,cx+a.fx*s*.3,cy+s*(p.fy<0?.12:.26)-(p.moving?Math.abs(Math.sin(now/88+i*3.7))*s*.07:0),s*.56,true);
}
let guideCache={t:0,g:null};
function render(st,players,now,dt){
  const c=ctx,s=TS,w=W*s;
  watch(st,players,now,dt);stepParts(dt);
  c.setTransform(DPR,0,0,DPR,0,0);
  const bh=(H+WALL)*s;
  c.drawImage(sprite('bg'+st.lv+'|'+s+'|'+WALL.toFixed(3),w,bh,q=>{paintBack(q,s,st.lv,WALL);q.translate(0,WALL*s);const m=mapOf(st.lv);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y][x]!=='.')drawTile(q,m[y][x],x,y,s,st.lv,m);}),0,0,w,bh);
  c.save();c.translate(shakeT&&!CALM?Math.sin(now/18)*shakeT*s*.25:0,WALL*s);
  paintRows(c,s,st.lv,st,players,now);
  /* warm glow around hot stations in the night kitchen */
  if(THEMES[st.lv].night){c.save();c.globalCompositeOperation='lighter';for(const k in st.tiles){const ch=mapOf(st.lv)[Math.floor(k/W)][k%W];if(HEAT(ch)&&st.tiles[k].it[0]!=='b'){const x=(k%W+.5)*s,y=(Math.floor(k/W)+.6)*s,g=c.createRadialGradient(x,y,0,x,y,s*1.7);g.addColorStop(0,'rgba(255,140,50,.32)');g.addColorStop(1,'rgba(255,140,50,0)');c.fillStyle=g;c.fillRect(x-s*1.7,y-s*1.7,s*3.4,s*3.4);}}c.restore();}
  const map=mapOf(st.lv),mine=players[me];
  /* cooking and shaping progress */
  for(const k in st.tiles){const T=st.tiles[k],x=(k%W+.5)*s,gy=Math.floor(k/W),y=gy*s,ch=map[gy][k%W],r=s*.23;
    if(HEAT(ch)){const ty=Math.max((.27-WALL)*s,y-s*(ch==='O'?.55:.42));
      if(T.it[0]==='r'||T.it==='a')ring(c,x,ty,r,T.p,'#6FE3B5');
      else if(T.it[0]==='o'){const wn=T.p>1.55,b=wn&&!CALM?1+.18*Math.abs(Math.sin(now/110)):1;ring(c,x,ty,r*b,2-T.p,wn?'#FF5A3C':'#FFD23F',wn?'!':'ok');}}
    else if((ch==='T'||ch==='U')&&T.it==='a'&&T.p>0)ring(c,x,y-s*.45,r,T.p,'#6FE3B5');}
  /* what my chef is reaching for */
  if(mine&&st.ph==='play'){const tg=target(mine,map);if(tg){const x=tg[0]*s,y=(tg[1]-LIFT)*s,o=s*.03,k=s*.26;c.lineCap='round';c.lineJoin='round';
      const br=()=>{c.beginPath();[[0,0,1,1],[1,0,-1,1],[1,1,-1,-1],[0,1,1,-1]].forEach(q=>{const X=x+q[0]*s+q[2]*o,Y=y+q[1]*s+q[3]*o;c.moveTo(X+q[2]*k,Y);c.lineTo(X,Y);c.lineTo(X,Y+q[3]*k);});};
      br();c.strokeStyle='rgba(60,20,50,.75)';c.lineWidth=s*.13;c.stroke();br();c.strokeStyle='#fff';c.lineWidth=s*.07;c.stroke();
      const ch=map[tg[1]][tg[0]];if(LABEL[ch])pill(c,LABEL[ch],x+s/2,mine.fy<0?Math.max((.25-WALL)*s,y+s*(ch==='O'?-.62:ch==='L'?-.95:-.5)-(st.tiles[tg[1]*W+tg[0]]&&ch!=='#'?s*.3:0)):y+s*1.13,Math.max(11,s*.27),'rgba(43,20,45,.88)','#fff',w);}
    /* coach arrow */
    if(coaching(st)){if(now-guideCache.t>120)guideCache={t:now,g:coach(st,mine)};const g=guideCache.g;setCoach(g);
      if(g&&!g.wait&&g.at[1]===0&&WALL<1.6){const x=(g.at[0]+.5)*s,y=(1.02+Math.abs(Math.sin(now/230))*.2)*s;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-s*.34,y+s*.36);c.lineTo(x-s*.14,y+s*.36);c.lineTo(x-s*.14,y+s*.72);c.lineTo(x+s*.14,y+s*.72);c.lineTo(x+s*.14,y+s*.36);c.lineTo(x+s*.34,y+s*.36);c.closePath();c.fillStyle='#FFD23F';c.fill();ink(c,s*.07);}
      else if(g&&!g.wait){const tall=map[g.at[1]][g.at[0]],x=(g.at[0]+.5)*s,y=(g.at[1]-(tall==='O'?.75:tall==='L'?1.15:.5))*s-Math.abs(Math.sin(now/230))*s*.22;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-s*.34,y-s*.36);c.lineTo(x-s*.14,y-s*.36);c.lineTo(x-s*.14,y-s*.72);c.lineTo(x+s*.14,y-s*.72);c.lineTo(x+s*.14,y-s*.36);c.lineTo(x+s*.34,y-s*.36);c.closePath();c.fillStyle='#FFD23F';c.fill();ink(c,s*.07);}}
    else setCoach(null);}
  drawParts(c,s);
  /* names */
  const nf=Math.max(10,s*.25);
  const reachUp=mine&&mine.fy<0&&st.ph==='play'&&target(mine,map);
  players.forEach((p,i)=>{if(i===me&&reachUp)return;const nm=mode==='solo'&&i?(i===me?'':CHEF[i].short):p.nm||(i===me?'Kamu':CHEF[i].short);if(!nm)return;const tall=AVS[p.av|0]&&AVS[p.av|0].ear==='bunny'?.12:0;pill(c,nm,p.x*s,(p.y-1.22-tall)*s,nf,i===me?CHEF[i].body:'rgba(43,20,45,.72)','#fff',w);});
  if(st.ph==='count'){ // name every station while the countdown runs
    const done={};for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ch=map[y][x];if(!LABEL[ch]||done[ch])continue;done[ch]=1;pill(c,LABEL[ch],(x+.5)*s,(y+.62)*s,Math.max(11,s*.27),'#FFF7E8',INK,w);}}
  floats.forEach(f=>{const k=f.t/1.5,z=s*(f.big?.62:.4)*(k<.12?.5+k*4.2:1);c.globalAlpha=k>.7?(1-k)/.3:1;c.font=`800 ${z}px 'Baloo 2', sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=z*.24;c.strokeStyle=INK;const x=clamp(f.x*s,z*1.3,w-z*1.3),y=(f.y-k*.9)*s;c.strokeText(f.txt,x,y);c.fillStyle=f.col;c.fillText(f.txt,x,y);c.globalAlpha=1;});
  c.restore();
  if(st.ph==='count'){const n=Math.ceil(st.cd||0),f=(st.cd||0)%1,txt=n>3?'Siap?':n>0?String(n):'Mulai!';c.save();c.translate(w/2,(WALL+4.6)*s);const z=1+(CALM?0:f*.35);c.scale(z,z);c.font=`800 ${s*(n>3?1.7:2.6)}px 'Baloo 2', sans-serif`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=s*.34;c.lineJoin='round';c.strokeStyle=INK;c.strokeText(txt,0,0);c.fillStyle='#FFD23F';c.fillText(txt,0,0);c.restore();}
}

/* ================= multiplayer ================= */
let room=null,R=null,roomCode='',hostSeen={},lastSnap=0,hostAt=0,maxGuests=1,slotOf={},present={};
const myGid=Math.random().toString(36).slice(2,10);
const IN_CLAUDE=typeof window.claude==='object'&&window.claude&&typeof window.claude.use==='function';
async function getRoom(){
  if(room)return room;
  try{if(IN_CLAUDE)room=await window.claude.use('room');}catch(e){room=null;}
  if(!room&&!IN_CLAUDE){for(let i=0;i<40&&typeof window.Peer!=='function';i++)await new Promise(r=>setTimeout(r,200));if(typeof window.Peer==='function')room=peerRoomFactory();}
  return room;
}
/* Same shape as the room capability (join/presence/peers/onPeers/leave), carried over WebRTC with PeerJS. */
function peerRoomFactory(){
  const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:global.stun.twilio.com:3478']},
    {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
  return {join(name){return new Promise((resolve,reject)=>{
    const asHost=mode!=='guest',hostId='pyookk-v2-'+name;
    let peer;try{peer=asHost?new Peer(hostId,{config:ICE}):new Peer({config:ICE});}catch(e){reject({code:'network'});return;}
    const conns=new Map(),subs=new Set();let mine={},pending=false,leftQ=[],opened=false;
    const snapshot=()=>[{peer:'me',sameTab:true,isMe:true,kind:'viewer',presence:mine},...[...conns.values()].filter(c=>c.pr).map(c=>({peer:c.id,sameTab:false,isMe:false,kind:'viewer',presence:c.pr}))];
    const notify=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;const ps=snapshot(),l=leftQ;leftQ=[];subs.forEach(f=>{try{f({peers:ps,joined:[],left:l,updated:ps});}catch(e){console.error(e);}});});};
    function wire(conn){
      conn.on('open',()=>{conns.set(conn.peer,{id:conn.peer,conn,pr:null,at:Date.now()});try{conn.send({t:'p',pr:mine});}catch(e){}});
      conn.on('data',d=>{const c=conns.get(conn.peer);if(c&&d&&d.t==='p'&&d.pr&&typeof d.pr==='object'){c.pr=d.pr;c.at=Date.now();notify();}});
      const gone=()=>{if(conns.delete(conn.peer)){leftQ.push({peer:conn.peer});notify();}};
      conn.on('close',gone);conn.on('error',gone);
    }
    /* heartbeat: a phone that went dark is dropped after 8 s, so its slot frees up */
    const beat=setInterval(()=>{const n=Date.now();conns.forEach(c=>{if(n-c.at>8000){try{c.conn.close();}catch(e){}conns.delete(c.id);leftQ.push({peer:c.id});notify();}else if(c.conn.open){try{c.conn.send({t:'p',pr:mine});}catch(e){}}});},1500);
    const api={name,
      presence(patch){mine=Object.assign({},mine,patch);conns.forEach(c=>{if(c.conn.open){try{c.conn.send({t:'p',pr:mine});}catch(e){}}});return Promise.resolve();},
      peers:snapshot,
      onPeers(f){subs.add(f);setTimeout(notify,0);return()=>subs.delete(f);},
      connected:()=>!peer.disconnected,
      leave(){clearInterval(beat);try{peer.destroy();}catch(e){}return Promise.resolve();}};
    peer.on('open',()=>{opened=true;
      if(asHost)peer.on('connection',wire);
      else wire(peer.connect(hostId,{reliable:true,serialization:'json'}));
      resolve(api);});
    peer.on('disconnected',()=>{try{if(!peer.destroyed)peer.reconnect();}catch(e){}});
    peer.on('error',e=>{const t=e&&e.type;
      if(!opened){reject({code:t==='unavailable-id'?'id_taken':(t==='network'||t==='server-error'||t==='socket-error'||t==='browser-incompatible')?'network':'upstream_error'});return;}
      if(t==='peer-unavailable'&&mode==='guest')setJoinStatus('bad','Room '+roomCode+' tidak ditemukan. Cek lagi kodenya ya.');
    });
    setTimeout(()=>{if(!opened){try{peer.destroy();}catch(e){}clearInterval(beat);reject({code:'network'});}},12000);
  });}};
}
function snap(){
  const ti=[];for(const k in G.tiles){const T=G.tiles[k];ti.push([+k,T.it,Math.round(T.p*100)/100]);}
  return {ph:G.ph,cd:Math.round((G.cd||0)*10)/10,lv:G.lv,ep:G.ep,cb:G.combo,bc:G.best,t:Math.round(G.t*10)/10,sc:G.score,sv:G.served,ex:G.expired,bu:G.burnt,dg:G.dings||0,
    p:G.players.map(p=>[Math.round(p.x*100)/100,Math.round(p.y*100)/100,p.fx,p.fy,p.it||'',p.moving?1:0,p.av|0,p.cheer|0,p.nm||'']),
    ti,or:G.orders.map(o=>[o.id,o.r,Math.round(o.left*10)/10,o.tot]),h:G.hint,fq:G.fxp,ls:G.lastServe||[0,0,0],sl:slotOf,mx:maxGuests};
}
function lobbyRoster(){
  const ro=[[0,cleanName(SAVE.name)||CHEF[0].short,SAVE.av|0]];
  readGuests().forEach(g=>{const sl=slotOf[g.presence.gid];if(sl)ro.push([sl,cleanName(g.presence.nm)||CHEF[sl].short,clamp(g.presence.av|0,0,AVS.length-1)]);});
  return ro.sort((a,b)=>a[0]-b[0]);
}
function hostLobbySnap(){return {ph:'lobby',lv:selLv,ep:0,sl:slotOf,mx:maxGuests,ro:lobbyRoster()};}
function renderCards(box,ro,max,mySlot){
  const key=JSON.stringify([ro,max,mySlot]);if(box._key===key)return;box._key=key;
  box.innerHTML='';
  for(let i=0;i<=max;i++){const r=ro.find(x=>x[0]===i);const el=document.createElement('div');
    if(!r){el.className='pc empty';el.textContent='Menunggu…';box.appendChild(el);continue;}
    el.className='pc';
    el.style.setProperty('--c',CHEF[i].body);el.appendChild(avatarCanvas(clamp(r[2]|0,0,AVS.length-1),64,CHEF[i].body));
    const d=document.createElement('div');const b=document.createElement('b');b.textContent=cleanName(r[1])||CHEF[i].short;const sp=document.createElement('span');
    sp.textContent=(i===0?'Tuan rumah':CHEF[i].name)+(i===mySlot?' · kamu':'');d.appendChild(b);d.appendChild(sp);el.appendChild(d);box.appendChild(el);}
}
function sendHost(now){
  if(!R||now-lastSnap<50)return;lastSnap=now;
  R.presence({role:'host',w:G?snap():hostLobbySnap()}).catch(()=>{});
}
function readGuests(){
  if(!R)return [];
  return R.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.role==='guest'&&typeof p.presence.gid==='string'&&p.presence.gid.length<=16);
}
/* give each guest a chef slot (1..maxGuests); in the lobby, free the slots of guests who left */
function assignSlots(gs,inLobby){
  const ids=new Set(gs.map(g=>g.presence.gid));
  if(inLobby)for(const k in slotOf)if(!ids.has(k))delete slotOf[k];
  const limit=inLobby?maxGuests:Math.min(maxGuests,(G?G.players.length:2)-1);
  gs.forEach(g=>{const id=g.presence.gid;if(slotOf[id])return;
    for(let s=1;s<=limit;s++){if(!Object.values(slotOf).includes(s)){slotOf[id]=s;break;}}});
}
function compactSlots(){const ids=Object.keys(slotOf).sort((a,b)=>slotOf[a]-slotOf[b]);const n={};ids.forEach((id,i)=>n[id]=i+1);slotOf=n;}
function applyGuest(){
  const gs=readGuests();assignSlots(gs,false);
  const now={};
  gs.forEach(g=>{const s=slotOf[g.presence.gid];if(!s||!G||s>=G.players.length)return;now[s]=1;
    const pr=g.presence,P=G.players[s];
    if(Number.isInteger(pr.av)&&pr.av>=0&&pr.av<AVS.length)P.av=pr.av;
    P.nm=cleanName(pr.nm);
    if(pr.ep!==G.ep)return;
    if(typeof pr.x==='number'&&typeof pr.y==='number'){P.x=clamp(pr.x,0,W);P.y=clamp(pr.y,0,H);}
    if([-1,0,1].includes(pr.fx)&&[-1,0,1].includes(pr.fy)&&(pr.fx||pr.fy)){P.fx=pr.fx;P.fy=pr.fy;}
    P.moving=!!pr.mv;
    const a=pr.a|0,cc=pr.c|0,hs=hostSeen[s];
    if(!hs||hs.gid!==pr.gid||hs.ep!==G.ep){hostSeen[s]={gid:pr.gid,ep:G.ep,a,c:cc};return;}
    const na=Math.min(5,Math.max(0,a-hs.a)),nc=Math.min(8,Math.max(0,cc-hs.c));
    hs.a=Math.max(hs.a,a);hs.c=Math.max(hs.c,cc);
    if(na||nc)lastSnap=0; // answer a friend's action right away
    for(let i=0;i<na;i++)act(s);
    for(let i=0;i<nc;i++)chop(s,i>0);
  });
  if(G&&G.ph==='play')for(let s=1;s<G.players.length;s++){
    if(present[s]&&!now[s]){toast((G.players[s].nm||CHEF[s].name)+' terputus…');G.players[s].moving=false;}
    if(!present[s]&&now[s]&&G.t<ROUND-1)toast((G.players[s].nm||CHEF[s].name)+' masuk lagi');
  }
  present=now;
}
let lastGuestSend=0;
function sendGuest(force){
  if(!R||!localP||!V)return;const n=performance.now();if(!force&&n-lastGuestSend<45)return;lastGuestSend=n;
  R.presence({role:'guest',gid:myGid,ep:V.ep,x:Math.round(localP.x*100)/100,y:Math.round(localP.y*100)/100,fx:localP.fx,fy:localP.fy,mv:localP.moving?1:0,a:gAct,c:gChop,av:SAVE.av|0,nm:cleanName(SAVE.name)}).catch(()=>{});
}
let prevV=null;
function applySnap(w){
  if(!w||typeof w!=='object')return;
  hostAt=performance.now();
  const lv=clamp(w.lv|0,0,LEVELS.length-1);
  const sl=(w.sl&&typeof w.sl==='object')?w.sl:{};const mySlot=sl[myGid]|0;
  if(w.ph==='lobby'){V=null;
    const ro=Array.isArray(w.ro)?w.ro.slice(0,4).filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]>=0&&r[0]<4):[];
    if(mySlot>0){$('#joinForm').hidden=true;$('#guestRoster').hidden=false;renderCards($('#guestRoster'),ro,clamp(w.mx|0,1,3),mySlot);$('#guestLv').hidden=false;if($('#guestLv').textContent!==LEVELS[lv].name)$('#guestLv').textContent=LEVELS[lv].name;}
    if(mySlot>0)setJoinStatus('ok','Kamu sudah masuk! Menunggu tuan rumah mulai…');
    else if(Object.keys(sl).length>=(w.mx|0||1))setJoinStatus('bad','Room ini sudah penuh.');
    else setJoinStatus('','Menunggu tempat di room…');if($('#lobby').hidden){$('#result').hidden=true;$('#menu').hidden=true;$('#lobby').hidden=false;setTab(false);musicStop();awake(false);closeSheet();}return;}
  const tiles={};(w.ti||[]).forEach(t=>{if(Array.isArray(t)&&typeof t[1]==='string')tiles[t[0]|0]={it:t[1].slice(0,4),p:+t[2]||0};});
  const players=(w.p||[]).slice(0,4).map(a=>({x:+a[0]||1,y:+a[1]||1,fx:a[2]|0,fy:a[3]|0,it:typeof a[4]==='string'&&a[4]?a[4].slice(0,4):null,moving:!!a[5],av:clamp(a[6]|0,0,AVS.length-1),cheer:a[7]|0,nm:cleanName(a[8])}));
  if(players.length<2)return;
  if(mySlot<1||mySlot>=players.length){if(!V){setJoinStatus('bad','Permainan sudah dimulai dan room penuh. Tunggu ronde berikutnya.');}return;}
  me=mySlot;
  const orders=(w.or||[]).slice(0,6).filter(o=>RECIPES[o[1]]).map(o=>({id:o[0]|0,r:o[1],left:+o[2]||0,tot:+o[3]||1}));
  const nv={ph:w.ph==='end'?'end':w.ph==='count'?'count':'play',cd:+w.cd||0,lv,ep:w.ep,t:+w.t||0,score:w.sc|0,combo:w.cb|0,best:w.bc|0,tiles,players,orders,served:w.sv|0,expired:w.ex|0,burnt:w.bu|0,dg:w.dg|0,h:w.h,fq:w.fq,ls:w.ls};
  if(!V||V.ep!==nv.ep){ // new round
    localP=Object.assign({},players[me]);gAct=0;gChop=0;prevV=null;smooth=[];startPlayView();
  }
  if(prevV){
    if(nv.served>prevV.served)sfx.serve();
    if(nv.expired>prevV.expired){sfx.bad();floater('−8',LX(lv),'#FF6B4A');}
    if(nv.burnt>prevV.burnt){sfx.burnt();showHint('Ada kue yang gosong!');}
    if(nv.dg>prevV.dg)sfx.ding();
    if(nv.orders.length>prevV.orders.length&&nv.orders.some(o=>!prevV.orders.find(p=>p.id===o.id)))sfx.newOrder();
    const h=Array.isArray(nv.h)?nv.h[me]:null,ph=Array.isArray(prevV.h)?prevV.h[me]:null;
    if(Array.isArray(h)&&Array.isArray(ph)&&h[1]!==ph[1]&&typeof h[0]==='string')showHint(h[0].slice(0,60));
    const q=Array.isArray(nv.fq)?nv.fq[me]:null,pq=Array.isArray(prevV.fq)?prevV.fq[me]:null;const fired=Array.isArray(q)&&Array.isArray(pq)&&q[0]!==pq[0];
    if(fired&&sfx[q[1]]&&q[1]!=='chop')sfx[q[1]]();
    if(prevV.players[me]&&prevV.players[me].it!==nv.players[me].it&&!fired)sfx.pick();
  }
  if(nv.ph==='count'){const n=Math.ceil(nv.cd);if(!V||V._n!==n){nv._n=n;if(n>0)sfx.count(n);}else nv._n=n;}
  if(nv.ph==='play'&&V&&V.ph==='count'){sfx.count(0);sfx.whistle();musicStart();}
  if(nv.ph==='play'&&!MUS.on)musicStart();
  if(nv.ph==='end'&&(!V||V.ph!=='end'))showResult(nv);
  prevV=nv;V=nv;
}
function watchHost(){
  if(!R)return;
  R.onPeers(ch=>{
    if(mode==='guest'){
      const h=ch.peers.find(p=>!p.sameTab&&p.presence&&p.presence.role==='host');
      if(h)applySnap(h.presence.w);
      else if(hostAt&&ch.left.length)hostLeft();
    }else if(mode==='hostlobby'){assignSlots(readGuests(),true);updateHostLobby();}
  },e=>{const m=whyCode(e,'Koneksi room terputus.');toast(m);if(mode==='guest')setJoinStatus('bad',m);else setHostStatus('bad',m);showHelp(true);});
}
/* the host is gone: go back to the join screen with a way to retry, instead of a frozen kitchen */
function hostLeft(){const code=roomCode;showLobby(false);$('#codeIn').value=code;setJoinStatus('bad','Tuan rumah keluar atau sinyalnya putus. Tekan Gabung untuk coba masuk lagi.');}

/* ================= screens ================= */
const STAR='0,-11 3.2,-3.6 11,-3.4 4.8,1.6 7,9.4 0,4.8 -7,9.4 -4.8,1.6 -11,-3.4 -3.2,-3.6';
function starSVG(on){return `<svg viewBox="-13 -13 26 26" class="${on?'on':''}" aria-hidden="true"><polygon points="${STAR}" fill="${on?'#FFD23F':'rgba(255,255,255,.14)'}" stroke="${on?'#4A2438':'rgba(255,255,255,.2)'}" stroke-width="2" stroke-linejoin="round"/></svg>`;}
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFD23F" stroke="#4A2438" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#D99A00" stroke-width="2"/></svg>';
function levelThumb(lv,px){return newCanvas(px,px*.72,c=>{const s=px/W;c.translate(0,-s*.35);paintBack(c,s,lv,1.2);c.translate(0,1.2*s);const map=LEVELS[lv].map;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(map[y][x]!=='.'){c.save();c.translate(x*s,y*s);map[y][x]==='#'?paintCounter(c,THEMES[lv],s,maskOf(map,x,y)):paintStation(c,map[y][x],THEMES[lv],s,maskOf(map,x,y));c.restore();if(map[y][x]==='W')drawPan(c,x*s,y*s,s,null,0);}});}
function unlocked(lv){return lv===0||SAVE.stars[lv-1]>0||SAVE.stars[lv]>0;}
function mk(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
const thumbs={};
function levelCards(box,after){
  box.innerHTML='';
  LEVELS.forEach((L,i)=>{
    const ok=unlocked(i),b=mk('button','lv'+(i===selLv?' sel':'')+(ok?'':' locked'));b.setAttribute('aria-pressed',i===selLv);
    if(!thumbs[i])thumbs[i]=levelThumb(i,150).toDataURL();const im=mk('img');im.src=thumbs[i];im.alt='';b.appendChild(im);
    const t=mk('div');t.appendChild(mk('b','',L.name));const st=mk('span','st');st.innerHTML=[0,1,2].map(k=>starSVG(k<SAVE.stars[i])).join('');t.appendChild(ok?st:mk('small','','Butuh 1 bintang di '+LEVELS[i-1].name));if(ok&&SAVE.best[i])t.appendChild(mk('small','','Rekor '+SAVE.best[i]));b.appendChild(t);
    b.onclick=()=>{if(!ok){toast('Dapatkan 1 bintang di '+LEVELS[i-1].name+' dulu');return;}selLv=i;sfx.pick();lastSnap=0;levelCards(box,after);if(after)after();};
    box.appendChild(b);
  });
  const sel=box.children[selLv];if(sel&&box.scrollWidth>box.clientWidth)box.scrollLeft=sel.offsetLeft-(box.clientWidth-sel.offsetWidth)/2;
}
function renderBook(){
  const box=$('#book');box.innerHTML='';
  Object.keys(RECIPES).forEach(k=>{const lv=LEVELS.findIndex(L=>L.recipes.includes(k)),e=mk('div','rc'+(lv>=0&&!unlocked(lv)?' locked':''));e.appendChild(itemCanvas(RECIPES[k].code,56));e.appendChild(mk('span','',RECIPES[k].name));box.appendChild(e);});
}
/* ---------- shop-front picture on the menu ---------- */
let heroW=0;
function drawHero(now){
  const cvh=$('#heroCv'),w=cvh.clientWidth,h=cvh.clientHeight,d=RATIO();if(!w)return;
  if(cvh.width!==Math.round(w*d)||cvh.height!==Math.round(h*d)){cvh.width=Math.round(w*d);cvh.height=Math.round(h*d);}
  const c=cvh.getContext('2d');c.setTransform(d,0,0,d,0,0);
  c.drawImage(sprite('hero'+w+'x'+h,w,h,q=>{
    q.fillStyle='#FFCF6B';q.fillRect(0,0,w,h);q.fillStyle='#FFDE92';const st=w/Math.round(w/44);for(let x=0;x<w;x+=st*2)q.fillRect(x,0,st,h);
    [w*.2,w*.5,w*.8].forEach(x=>{const g=q.createRadialGradient(x,h*.42,0,x,h*.42,h*.42);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,w,h);});
    q.fillStyle='#C27640';q.fillRect(0,h-34,w,34);q.fillStyle='#97552B';for(let x=10;x<w;x+=70){rr(q,x,h-26,56,40,6);q.fill();}
    q.fillStyle='#F0B273';q.fillRect(0,h-52,w,20);q.fillStyle='#FFD3A0';q.fillRect(0,h-52,w,5);q.fillStyle='rgba(60,20,30,.2)';q.fillRect(0,h-33,w,4);
  }),0,0,w,h);
  const u=Math.min(h*(h<265?.112:.145),w*.075),n=Math.min(AVS.length,w>520?6:5),order=[SAVE.av|0].concat(AVS.map((_,i)=>i).filter(i=>i!==(SAVE.av|0))),spots2=[2,1,3,0,4,5].filter(i=>i<n);
  spots2.forEach((slot,k)=>{const av=order[k],x=w*(slot+.5)/n,hop=CALM?0:Math.abs(Math.sin(now/420+slot*1.3))*u*.18,mine=k===0;c.save();
    drawAvatar(c,av,x,h-52-u*(mine?.55:.32)-hop,u*(mine?1.22:1),{fy:1,fx:CALM?0:Math.sin(now/900+slot)*.6,now:CALM?0:now,seed:slot*2,band:CHEF[slot%4].body});c.restore();});
  c.drawImage(sprite('heroFront'+w+'x'+h,w,h,q=>{
    q.fillStyle='#C27640';q.fillRect(0,h-34,w,34);q.fillStyle='#97552B';for(let x=10;x<w;x+=70){rr(q,x,h-26,56,40,6);q.fill();}
    q.fillStyle='#F0B273';q.fillRect(0,h-50,w,18);q.fillStyle='#FFD3A0';q.fillRect(0,h-50,w,5);q.fillStyle='rgba(60,20,30,.2)';q.fillRect(0,h-33,w,4);
    const it=['odcm','ocsm','omck','ods-','occg','odck','omcn'],m=Math.max(5,Math.round(w/80));for(let i=0;i<m;i++){const x=w*(i+.5)/m;q.fillStyle='#fff';el(q,x,h-38,25,7);q.fill();q.strokeStyle='rgba(74,36,56,.25)';q.lineWidth=1.5;q.stroke();paintItem(q,it[i%it.length],x,h-54,38);}
  }),0,0,w,h);
}
function showNameScreen(){$('#menu').hidden=true;$('#nameScreen').hidden=false;$('#nameIn').value=cleanName(SAVE.name);renderAvs();}
let pendingRoom='';
function saveName(){const v=cleanName($('#nameIn').value);if(!v){toast('Isi namamu dulu ya');$('#nameIn').focus();return;}
  SAVE.name=v;save();sfx.pick();showMenu();if(pendingRoom)joinFromLink();}
$('#nameOk').onclick=saveName;
$('#nameIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#nameIn').blur();saveName();}});
$('#helloBtn').onclick=()=>{sfx.pick();showNameScreen();};
function renderAvs(){const box=$('#avs2');box.innerHTML='';
  AVS.forEach((A,i)=>{const on=i===(SAVE.av|0),b=mk('button','av'+(on?' sel':''));b.setAttribute('aria-pressed',on);b.appendChild(avatarCanvas(i,84,on?'#F0507A':'#4FA3F0'));b.appendChild(mk('span','',A.name));b.onclick=()=>{SAVE.av=i;save();sfx.pick();renderAvs();};box.appendChild(b);});}
function showMenu(){
  closeSheet();$('#nameScreen').hidden=true;$('#lobby').hidden=true;$('#result').hidden=true;$('#menu').hidden=false;
  musicStop();if(sizzleGain)sizzleLevel(0);leaveRoom();mode='menu';G=null;V=null;$('#stall').hidden=true;setCoach(null);awake(false);
  levelCards($('#levels'));renderSoundBtns();renderBook();$('#helloName').textContent=SAVE.name?cleanName(SAVE.name):'Isi namamu';
}
function startPlayView(){
  $('#menu').hidden=true;$('#lobby').hidden=true;$('#result').hidden=true;closeSheet();
  ticketEls.forEach(t=>t.el.remove());ticketEls.clear();shownScore=-1;shownTime='';shownCombo=-1;actTxt='';chopHeld=false;joyEnd();setCoach(null);
  updateSwap();resize();awake(true);
}
function startSolo(lv){mode='solo';me=0;selLv=lv;G=newGame(lv,2);startPlayView();}
function startHostGame(){
  assignSlots(readGuests(),true);
  if(!Object.keys(slotOf).length){toast('Semua temanmu sudah keluar');backToLobby();return;}
  compactSlots();mode='host';me=0;G=newGame(selLv,1+Object.keys(slotOf).length);hostSeen={};present={};startPlayView();
}
function backToLobby(){G=null;mode='hostlobby';musicStop();awake(false);$('#result').hidden=true;$('#menu').hidden=true;$('#lobby').hidden=false;setTab(true);closeSheet();updateHostLobby();}

/* keep the phone screen on during a round */
let lock=null,wantLock=false;
async function awake(on){wantLock=on;try{if(on&&!lock&&navigator.wakeLock&&!document.hidden){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;});if(!wantLock&&lock)lock.release();}else if(!on&&lock){lock.release();lock=null;}}catch(e){lock=null;}}

$('#sndBtn').onclick=()=>setSound(!SAVE.sound);
$('#togSnd').onclick=()=>setSound(!SAVE.sound);
$('#togMus').onclick=()=>setMusic(!SAVE.music);
$('#soloBtn').onclick=()=>{sfx.pick();startSolo(selLv);};
$('#duoBtn').onclick=()=>{sfx.pick();maxGuests=1;showLobby(true);};
$('#rameBtn').onclick=()=>{sfx.pick();maxGuests=3;showLobby(true);};
$('#joinMenuBtn').onclick=()=>{sfx.pick();showLobby(false);$('#codeIn').focus();};
$('#quitBtn').onclick=openPause;

/* ---------- pause ---------- */
function openPause(){
  if(!playing()||!$('#result').hidden)return;
  if(!$('#sheet').hidden){closeSheet();return;}
  paused=mode==='solo';joyEnd();chopHeld=false;if(paused){musicStop();if(sizzleGain)sizzleLevel(0);}
  $('#sheetTitle').textContent=paused?'Istirahat dulu':'Yakin mau keluar?';
  $('#sheetText').textContent=paused?'Waktunya berhenti sampai kamu lanjut lagi.':mode==='host'?'Kamu tuan rumahnya. Kalau kamu keluar, permainan semua orang ikut selesai.':'Permainan tetap jalan untuk teman-temanmu.';
  $('#sheetAgain').hidden=!paused;$('#sheet').hidden=false;
}
function closeSheet(){$('#sheet').hidden=true;if(paused){paused=false;if(G&&G.ph==='play')musicStart();}}
$('#sheetGo').onclick=()=>{sfx.pick();closeSheet();};
$('#sheetAgain').onclick=()=>{sfx.pick();startSolo(G.lv);};
$('#sheetQuit').onclick=()=>{sfx.put();paused=false;showMenu();};

/* ---------- lobby ---------- */
function setTab(host){$('#tabHost').setAttribute('aria-selected',host);$('#tabJoin').setAttribute('aria-selected',!host);$('#hostPanel').hidden=!host;$('#joinPanel').hidden=host;}
function setHostStatus(cls,txt){const s=$('#hostStatus');s.className='status '+cls;s.querySelector('span').textContent=txt;}
function setJoinStatus(cls,txt){const s=$('#joinStatus');s.hidden=false;s.className='status '+cls;s.querySelector('span').textContent=txt;}
const WHY={noroom:IN_CLAUDE?'Di versi ini, main bareng butuh akun Claude. Pakai versi website di bawah, bisa tanpa akun.':'Gagal memuat koneksi main bareng. Cek internet lalu muat ulang halaman.'};
function whyCode(e,fallback){const c=e&&e.code;
  if(c==='not_permitted'||c==='not_granted'||c==='revoked')return 'Akun ini belum diizinkan masuk room. Pastikan game diundang langsung ke akun Claude ini.';
  if(c==='limit_reached')return 'Room sedang penuh. Coba lagi sebentar.';
  if(c==='network')return 'Tidak bisa tersambung. Cek internet HP-mu lalu coba lagi.';
  if(c==='id_taken')return 'Kode itu sedang dipakai. Buat room lagi.';
  if(c==='upstream_error')return 'Sinyal sedang lemah. Coba lagi.';
  return fallback+' Coba lagi.';}
function showHelp(on){$('#help').classList.toggle('alert',!!on);}
$('#help').hidden=!IN_CLAUDE;
const SITE=IN_CLAUDE?'https://pyookk.github.io/':location.origin+location.pathname;
const inviteUrl=()=>IN_CLAUDE?SITE:SITE+'?room='+roomCode;
function drawQR(){
  const box=$('#qr');box.innerHTML='';box.hidden=true;if(IN_CLAUDE||typeof window.qrcode!=='function')return;
  try{const q=window.qrcode(0,'M');q.addData(inviteUrl());q.make();const n=q.getModuleCount(),m=2,z=n+m*2;
    box.appendChild(newCanvas(132,132,c=>{const k=132/z;c.fillStyle='#fff';c.fillRect(0,0,132,132);c.fillStyle='#2B1A33';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))c.fillRect((x+m)*k,(y+m)*k,k+.3,k+.3);}));box.hidden=false;}catch(e){}
}
async function showLobby(host){
  $('#menu').hidden=true;$('#lobby').hidden=false;$('#result').hidden=true;$('#lobby').scrollTop=0;leaveRoom();G=null;V=null;musicStop();if(sizzleGain)sizzleLevel(0);awake(false);setCoach(null);closeSheet();$('#stall').hidden=true;
  $('#joinStatus').hidden=true;$('#guestRoster').hidden=true;$('#guestLv').hidden=true;$('#joinForm').hidden=false;setTab(host);
  if(host)await openHostRoom();else mode='joinlobby';
}
const newCode=()=>String(Math.floor(1000+Math.random()*9000));
let joinSeq=0;
async function openHostRoom(){
  const seq=++joinSeq;mode='hostlobby';G=null;slotOf={};present={};
  roomCode=newCode();$('#codeVal').textContent='\u00b7\u00b7\u00b7\u00b7';$('#qr').hidden=true;$('#shareBtn').disabled=true;
  setHostStatus('','Menyiapkan room\u2026');$('#startBtn').disabled=true;levelCards($('#lvChips'));renderCards($('#roster'),lobbyRoster(),maxGuests,0);
  const rm=await getRoom();if(seq!==joinSeq)return;
  if(!rm){setHostStatus('bad',WHY.noroom);showHelp(true);return;}
  for(let tries=0;tries<4;tries++){
    try{const r=await rm.join('dapur-'+roomCode);if(seq!==joinSeq){try{r.leave();}catch(e){}return;}R=r;break;}
    catch(e){if(seq!==joinSeq)return;R=null;if(e&&e.code==='id_taken'&&tries<3){roomCode=newCode();continue;}setHostStatus('bad',whyCode(e,'Gagal membuat room.'));$('#hostRetry').hidden=false;showHelp(true);return;}}
  $('#hostRetry').hidden=true;$('#codeVal').textContent=roomCode;$('#shareBtn').disabled=false;drawQR();showHelp(false);watchHost();updateHostLobby();
}
$('#hostRetry').onclick=()=>{$('#hostRetry').hidden=true;openHostRoom();};
function updateHostLobby(){
  if(mode!=='hostlobby')return;
  const cnt=Object.keys(slotOf).length;
  setHostStatus(cnt?'ok':'',cnt?(cnt+1)+' koki siap masak!':maxGuests>1?'Menunggu teman masuk\u2026':'Menunggu pasanganmu masuk\u2026');
  $('#startBtn').disabled=!cnt;renderCards($('#roster'),lobbyRoster(),maxGuests,0);
}
$('#tabHost').onclick=()=>{if(mode!=='hostlobby')showLobby(true);};
$('#tabJoin').onclick=()=>{if(mode==='hostlobby'||mode==='host')showLobby(false);};
$('#lobbyBack').onclick=()=>showMenu();
$('#codeIn').addEventListener('input',e=>{const v=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=v;if(v.length===4){e.target.blur();doJoin();}});
$('#codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')doJoin();});
$('#joinBtn').onclick=doJoin;
async function doJoin(){
  const code=$('#codeIn').value;if(code.length!==4){setJoinStatus('bad','Kodenya 4 angka');return;}
  if(mode==='guest'&&roomCode===code&&R)return;
  leaveRoom();const seq=++joinSeq;mode='guest';me=1;V=null;slotOf={};roomCode=code;$('#guestRoster').hidden=true;$('#guestLv').hidden=true;
  setJoinStatus('','Menyambungkan\u2026');
  const rm=await getRoom();if(seq!==joinSeq)return;
  if(!rm){setJoinStatus('bad',WHY.noroom);showHelp(true);mode='joinlobby';return;}
  try{const r=await rm.join('dapur-'+code);if(seq!==joinSeq){try{r.leave();}catch(e){}return;}R=r;}catch(e){if(seq!==joinSeq)return;R=null;setJoinStatus('bad',whyCode(e,'Gagal masuk room.'));showHelp(true);mode='joinlobby';return;}
  R.presence({role:'guest',gid:myGid,ep:0,av:SAVE.av|0,nm:cleanName(SAVE.name)}).catch(()=>{});
  setJoinStatus('','Mencari room '+code+'\u2026');watchHost();
  setTimeout(()=>{if(seq===joinSeq&&mode==='guest'&&!V&&!hostAt)setJoinStatus('bad','Room '+code+' belum ketemu. Cek kodenya. Kalau sudah benar, coba sambungkan kedua HP ke WiFi yang sama.');},9000);
}
function joinFromLink(){const c=pendingRoom;pendingRoom='';if(!c)return;showLobby(false);$('#codeIn').value=c;doJoin();}
$('#startBtn').onclick=()=>{sfx.done();startHostGame();};
$('#shareBtn').onclick=async()=>{
  const url=inviteUrl(),txt=IN_CLAUDE?'Ayo main Pyookk bareng! Buka '+url:'Ayo masak bareng di Pyookk! Klik link ini, langsung masuk ke room-ku ('+roomCode+'): '+url;
  try{if(!IN_CLAUDE&&navigator.share){await navigator.share({title:'Pyookk',text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(txt);toast('Undangan disalin, tinggal tempel di WA');}catch(e){toast('Kode room: '+roomCode);}
};
function leaveRoom(){joinSeq++;hostAt=0;if(R){try{R.leave();}catch(e){}}R=null;}

/* ---------- result ---------- */
function showResult(st){
  const stars=starsFor(st),old=SAVE.best[st.lv]|0,rec=st.score>old&&st.score>0;
  if(stars>SAVE.stars[st.lv])SAVE.stars[st.lv]=stars;if(rec)SAVE.best[st.lv]=st.score;if(st.served)SAVE.tut=(SAVE.tut|0)+Math.min(4,st.served);save();
  const next=st.lv+1<LEVELS.length&&stars>0,g=goals(st.lv,st.players.length),box=$('#resultCard');box.innerHTML='';closeSheet();setCoach(null);
  const starsEl=mk('div','stars');starsEl.innerHTML=[0,1,2].map(i=>starSVG(i<stars)).join('');box.appendChild(starsEl);
  box.appendChild(mk('h2','',['Belum berhasil','Lumayan!','Mantap!','Juara dapur!'][stars]));
  const big=mk('div','big');big.innerHTML=COIN;const val=mk('span','','0');big.appendChild(val);box.appendChild(big);
  if(rec&&old)box.appendChild(mk('div','rec','Rekor baru!'));
  const sum=mk('div','stats');[[st.served,'diantar'],[st.expired,'hangus'],['\u00d7'+(st.best||0),'combo terbaik']].forEach(r=>{const d=mk('div');d.appendChild(mk('b','',r[0]));d.appendChild(mk('span','',r[1]));sum.appendChild(d);});box.appendChild(sum);
  if(mode!=='solo'){const top=Math.max(...st.players.map(p=>p.cheer|0)),row=mk('div','team');
    st.players.forEach((p,i)=>{const d=mk('div',top>0&&(p.cheer|0)===top?'top':'');d.appendChild(avatarCanvas(p.av|0,54,CHEF[i].body));d.appendChild(mk('b','',(i===me?cleanName(SAVE.name):cleanName(p.nm))||CHEF[i].short));d.appendChild(mk('span','',(p.cheer|0)+' antar'));row.appendChild(d);});box.appendChild(row);}
  if(stars<3)box.appendChild(mk('p','','Butuh '+(g[stars]-st.score)+' koin lagi untuk bintang '+(stars+1)));
  const acts=mk('div','acts'),btn=(t,c,f)=>{const b=mk('button',c,t);b.onclick=()=>{sfx.pick();f();};acts.appendChild(b);};
  if(mode==='guest')box.appendChild(mk('p','','Menunggu tuan rumah memilih\u2026'));
  else{const go=lv=>{selLv=lv;mode==='solo'?startSolo(lv):startHostGame();};
    if(next)btn('Dapur berikutnya','cta',()=>go(st.lv+1));btn('Main lagi',next?'ghost':'cta',()=>go(st.lv));if(mode==='host')btn('Ke lobby','ghost',backToLobby);}
  btn(mode==='solo'?'Menu':'Keluar','ghost',showMenu);box.appendChild(acts);
  $('#result').hidden=false;$('#result').scrollTop=0;awake(false);
  const t0=performance.now();(function count(){const k=Math.min(1,(performance.now()-t0)/900);val.textContent=Math.round(st.score*(1-Math.pow(1-k,3)));if(k<1&&!$('#result').hidden)requestAnimationFrame(count);})();
  musicStop();if(sizzleGain)sizzleLevel(0);sfx.whistle();setTimeout(()=>stars>0?sfx.fanfare():sfx.bad(),500);
  if(stars>0&&!CALM)confetti(stars*26);
}
function confetti(n){for(let i=0;i<n;i++){const e=mk('i','conf');e.style.cssText=`left:${rand(0,100)}%;background:${SPR[i%5]};animation-delay:${rand(0,.9)}s;animation-duration:${rand(1.8,3.2)}s;--r:${rand(-600,600)}deg;--x:${rand(-60,60)}px`;$('#result').appendChild(e);setTimeout(()=>e.remove(),4400);}}

/* ================= main loop ================= */
let stepT=0;
function stepSound(p,dt){if(!p.moving){stepT=0;return;}stepT-=dt;if(stepT<=0){stepT=.26;sfx.step();}}
let last=performance.now(),smooth=[];
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(mode==='menu'){if(!$('#menu').hidden&&$('#menu').scrollTop<280)drawHero(now);return;}
  const [kx,ky]=keyVec(),open=!$('#sheet').hidden,ix=open?0:clamp(input.x+kx,-1,1),iy=open?0:clamp(input.y+ky,-1,1);
  if((mode==='solo'||mode==='host')&&G){
    if(!paused){
      if(G.ph==='count'){
        G.cd-=dt;const n=Math.ceil(G.cd);if(n!==G._n){G._n=n;if(n>0&&n<=3)sfx.count(n);}
        if(mode==='host')applyGuest();
        if(G.cd<=0){G.ph='play';G.cd=0;sfx.count(0);sfx.whistle();musicStart();}
      }else if(G.ph==='play'){
        const P=G.players[me];moveChef(P,ix,iy,dt,mapOf(G.lv));stepSound(P,dt);stepChop(dt);MUS.fast=G.t<30;MUS.lv=G.lv;ambient(G,dt);
        if(mode==='host')applyGuest();
        sim(dt);
        if(G.ph==='end')showResult(G);
      }
    }
    if(G){renderOrders(G.orders);renderHud(G,G.players[me]);render(G,G.players,now,paused?0:dt);}
    if(mode==='host')sendHost(now);
  }else if(mode==='hostlobby')sendHost(now);
  else if(mode==='guest'&&V){
    const stall=now-hostAt>2600&&V.ph!=='end';$('#stall').hidden=!stall;
    if(V.ph==='count')V.cd=Math.max(0,V.cd-dt);
    if(V.ph==='play'&&!stall){
      moveChef(localP,ix,iy,dt,mapOf(V.lv));stepSound(localP,dt);stepChop(dt);MUS.fast=V.t<30;MUS.lv=V.lv;
      V.t=Math.max(0,V.t-dt);V.orders.forEach(o=>o.left=Math.max(0,o.left-dt));
      for(const k in V.tiles){const T=V.tiles[k];if(HEAT(mapOf(V.lv)[Math.floor(k/W)][k%W])&&T.it[0]!=='b'){const raw=T.it[0]==='r'||T.it==='a';T.p=Math.min(raw?1:2,T.p+dt/(raw?COOK:BURN));}}
      ambient(V,dt);
    }
    sendGuest(false);
    const k=1-Math.pow(.0004,dt),pl=V.players.map((hp,i)=>{
      if(i===me)return Object.assign({},localP,{it:hp.it,av:SAVE.av|0,cheer:hp.cheer,nm:cleanName(SAVE.name)});
      let sm=smooth[i];if(!sm||Math.hypot(sm.x-hp.x,sm.y-hp.y)>2)sm=smooth[i]={x:hp.x,y:hp.y};
      sm.x+=(hp.x-sm.x)*k;sm.y+=(hp.y-sm.y)*k;return Object.assign({},hp,{x:sm.x,y:sm.y});});
    renderOrders(V.orders);renderHud(V,pl[me]);render(V,pl,now,dt);
  }
}

/* ================= boot ================= */
{const q=new URLSearchParams(location.search).get('room');if(!IN_CLAUDE&&q&&/^\d{4}$/.test(q)){pendingRoom=q;try{history.replaceState(null,'',location.pathname);}catch(e){}}}
showMenu();requestAnimationFrame(frame);
if(!cleanName(SAVE.name))showNameScreen();else if(pendingRoom)joinFromLink();
/* the canvas letters need the web fonts: redraw cached art once they arrive */
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{sprites.clear();resize();});
/* iPhone: no pinch, no double-tap zoom while a round is running (menus keep normal taps) */
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
let lastTouchEnd=0;
document.addEventListener('touchend',e=>{const n=Date.now(),t=e.target;if(n-lastTouchEnd<350&&!(t&&t.closest&&t.closest('.screen,#result,#sheet,.hud')))e.preventDefault();lastTouchEnd=n;},{passive:false});
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){if(mode==='solo'&&G&&G.ph!=='end'&&$('#sheet').hidden)openPause();musicStop();}else{if(wantLock)awake(true);if(playing()&&!paused&&((G&&G.ph==='play')||(V&&V.ph==='play')))musicStart();}});
})();
