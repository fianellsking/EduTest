import { illustration } from './wildlife.js';
import { diveCoins, shuffle } from './games_logic.js';

// Label, classification, then diagnostic clues.
export const species = {
  jelly: ['แมงกะพรุน','Cnidaria','มีเซลล์ไนโดไซต์ (cnidocyte) ที่บรรจุเนมาโทซิสต์สำหรับจับเหยื่อ','ระยะเมดูซาว่ายน้ำได้ มีหนวดที่มีเซลล์เข็มพิษ'],
  squid: ['หมึกสาย','Mollusca','มีหัวใจ 3 ดวง สองดวงสูบเลือดผ่านเหงือก อีกดวงส่งเลือดไปเลี้ยงร่างกาย','พ่นน้ำผ่านไซฟอนเพื่อเคลื่อนที่ และใช้ฮีโมไซยานินขนส่งออกซิเจน'],
  star: ['ดาวทะเล','Echinodermata','มีท่อวงแหวน (ring canal) ส่งน้ำไปยังท่อรัศมีตามแขน เพื่อควบคุมเท้าท่อ','มีเท้าท่อเรียงในร่องใต้แขนที่แผ่ออกจากจานกลาง'],
  clown: ['ปลาการ์ตูน','Chordata','เมื่อตัวเมียเด่นหายไป ตัวผู้ที่สืบพันธุ์ในกลุ่มเปลี่ยนเพศเป็นตัวเมียได้','เป็นปลากระดูกแข็งที่อาศัยอยู่ท่ามกลางหนวดของดอกไม้ทะเล'],
  crab: ['ปู','Arthropoda','มีขาอก 5 คู่ คู่แรกเป็นก้าม ต้องลอกโครงแข็งภายนอกจึงโตได้','มีหนวด 2 คู่และขาเป็นข้อปล้อง มีไคตินในโครงแข็งภายนอก'],
  whale: ['วาฬสีน้ำเงิน','Chordata','ใช้แผ่นบาลีนที่สร้างจากเคราตินกรองคริลล์ออกจากน้ำ','มีช่องหายใจบนหัว 2 ช่อง ใช้ปอดและเลี้ยงลูกด้วยนม'],
  horse: ['ม้าน้ำ','Chordata','ตัวผู้มีถุงหน้าท้องสำหรับฟักไข่ที่ได้รับจากตัวเมีย','ว่ายน้ำในแนวตั้ง ใช้หางม้วนเกี่ยวกิ่งปะการัง'],
  ray: ['ปลากระเบน','Chordata','ครีบอกแผ่กว้างติดกับหัว มีช่องเหงือกที่ด้านท้อง','โครงกระดูกอ่อน ลำตัวแบนคล้ายจาน ตาอยู่ด้านบน ปากอยู่ด้านล่าง'],
  shark: ['ฉลามครีบดำ','Chordata','ช่องเหงือก 5 คู่อยู่ด้านข้างลำตัว ครีบหลังมีปลายดำ','มีฟันเรียงหลายแถวขึ้นทดแทนกันได้ ผิวมีเกล็ดคล้ายฟันและปลายครีบสีดำ'],
  sponge: ['ฟองน้ำ','Porifera','ไม่มีเนื้อเยื่อแท้จริง น้ำไหลเข้ารูเล็กทั่วตัวและออกทางช่องใหญ่','เซลล์ปลอกคอใช้แฟลเจลลัมโบกน้ำผ่านลำตัวเพื่อกรองอาหาร'],
  clam: ['หอยเชลล์','Mollusca','ว่ายน้ำโดยหุบเปลือกสองฝาอย่างรวดเร็วเพื่อพ่นน้ำออก','มีตาเล็ก ๆ เรียงตามขอบแมนเทิล เปลือกสองฝามีสันแผ่เหมือนพัด'],
  greenTurtle: ['เต่าตนุ','Chordata','สัตว์เลื้อยคลานมีกระดอง ขาหน้าแบนเป็นพาย ขึ้นบกเพื่อวางไข่','ใช้ปอดหายใจ มีจะงอยปากไม่มีฟัน ตัวเต็มวัยกินหญ้าทะเลเป็นหลัก'],
  fern: ['เฟิร์น','พืชมีท่อลำเลียงไร้เมล็ด','ใต้ใบมีกลุ่มอับสปอร์เรียกว่า ซอรัส (sorus)','ใบอ่อนม้วนงอและค่อย ๆ คลี่ออก ใบแก่มีอับสปอร์รวมเป็นกลุ่มใต้ใบ'],
  moss: ['มอส','ไบรโอไฟต์','สปอร์งอกเป็นเส้นโพรโทนีมา ก่อนเกิดต้นเล็กที่มีส่วนคล้ายใบ','ต้นสีเขียวมีส่วนคล้ายใบ ไม่มีท่อลำเลียงแท้จริง มีก้านชูอับสปอร์รูปแคปซูล'],
  pine: ['สนสองใบ','พืชเมล็ดเปลือย','ออวุลอยู่บนเกล็ดของโคนเพศเมีย ไม่มีรังไข่ห่อหุ้ม','ใบรูปเข็มออกเป็นคู่ สร้างละอองเรณูในโคนเพศผู้'],
  flower: ['ทานตะวัน','พืชดอก','ช่อดอกแบบกระจุกแน่น มีดอกย่อยวงนอกและดอกย่อยกลางช่อ','ดอกย่อยสีเหลืองล้อมจานกลางขนาดใหญ่ ผลแห้งแต่ละผลมีเมล็ดเดียว'],
  liver: ['มาร์แชนเทีย','ลิเวอร์เวิร์ต','บนทัลลัสแบนมีถ้วยเจมมา (gemma cup) สำหรับสืบพันธุ์แบบไม่อาศัยเพศ','ทัลลัสแตกแขนงเป็นสองแฉก มีโครงสร้างชูอวัยวะสืบพันธุ์เพศเมียคล้ายร่ม'],
  tail: ['หญ้าถอดปล้อง','พืชมีท่อลำเลียงไร้เมล็ด','ลำต้นเป็นข้อปล้อง มีสโตรบิลัสสร้างสปอร์ที่ปลายยอด ไม่สร้างเมล็ด','มีซิลิกาสะสมที่ผิวลำต้น ใบเล็กเรียงเป็นวงรอบข้อ'],
  cactus: ['กระบองเพชร','พืชดอก','ใบลดรูปเป็นหนาม ลำต้นสีเขียวอวบน้ำทำหน้าที่สังเคราะห์ด้วยแสง','มีตุ่มหนามบนลำต้นอวบน้ำ เปิดปากใบรับคาร์บอนไดออกไซด์ตอนกลางคืน'],
  lotus: ['บัวหลวง','พืชดอก','ใบกลมชูพ้นน้ำ ผิวใบทำให้หยดน้ำกลิ้งพาฝุ่นออกไป','ฐานรองดอกขยายเป็นฝัก มีผลเล็ก ๆ ฝังในแต่ละหลุมเหนือผิวน้ำ'],
  bamboo: ['ไผ่','พืชดอก','อยู่ในวงศ์หญ้า ลำต้นแข็งเป็นข้อ ปล้องส่วนใหญ่มักกลวง','หน่ออ่อนแทงจากเหง้าใต้ดิน มีกาบหุ้มลำที่กำลังยืดเป็นปล้องสูง'],
  ginkgo: ['แปะก๊วย','พืชเมล็ดเปลือย','ใบรูปพัด เส้นใบแตกแขนงเป็นคู่ ไม่มีผลหุ้มเมล็ด','ใบแผ่คล้ายพัดเปลี่ยนเป็นสีเหลืองก่อนร่วง เมล็ดมีชั้นนอกอวบน้ำ'],
  cycad: ['ปรง','พืชเมล็ดเปลือย','ใบประกอบแบบขนนกกระจุกที่ยอด ต้นเพศผู้สร้างโคนขนาดใหญ่','มีรากคล้ายปะการังที่มีไซยาโนแบคทีเรียอาศัยอยู่ ใบคล้ายทางปาล์ม'],
  trap: ['กาบหอยแครง','พืชดอก','ใบแยกเป็นสองซีก ขอบมีซี่คล้ายฟัน หุบเข้าหากันเมื่อจับแมลง','เมื่อขนรับสัมผัสด้านในใบถูกกระตุ้นซ้ำอย่างรวดเร็ว ใบจะงับเหยื่อ'],
  cap: ['แชมปิญอง','Basidiomycota','หมวกสีขาว มีวงแหวนที่ก้านและครีบใต้หมวกสีน้ำตาลเมื่อแก่','ครีบใต้หมวกเปลี่ยนจากสีชมพูเป็นน้ำตาลเข้มเมื่อสปอร์แก่'],
  shelf: ['เห็ดหลินจือ','Basidiomycota','ใต้ดอกแข็งคล้ายชั้นไม้มีรูเล็ก ๆ ปลายท่อที่สร้างสปอร์','ผิวหมวกมันวาวคล้ายเคลือบเงา ด้านล่างมีรูพรุนแทนครีบ'],
  cup: ['เห็ดถ้วย','Ascomycota','ผิวด้านในของดอกรูปถ้วยมีถุงแอสคัส (ascus) ที่บรรจุแอสโคสปอร์','สร้างดอกแบบอะโพทีเซียม (apothecium) เปิดให้เห็นชั้นถุงสร้างสปอร์'],
  yeast: ['ยีสต์ขนมปัง','Ascomycota','เป็นราเซลล์เดียวที่เซลล์ลูกงอกออกจากเซลล์แม่แบบแตกหน่อ','เป็นราเซลล์เดียวที่หมักน้ำตาลแล้วปล่อย CO₂ ทำให้แป้งขนมปังฟู'],
  puff: ['เห็ดลูกฝุ่น','Basidiomycota','สร้างสปอร์อยู่ภายในดอกกลม เมื่อแก่สปอร์ฟุ้งออกเป็นผง','เนื้อในดอกอ่อนแน่น เมื่อแก่จะเปลี่ยนเป็นมวลผงสปอร์อยู่ในเปลือก'],
  mane: ['เห็ดหัวลิง','Basidiomycota','สร้างสปอร์บนผิวซี่หนามสีขาวที่ห้อยลงมาเป็นกระจุก','ดอกเห็ดบนไม้มีซี่เรียวยาวห้อยลงแทนครีบหรือรูสร้างสปอร์'],
  morel: ['เห็ดมอเรล','Ascomycota','หมวกทรงกรวยมีสันและแอ่งคล้ายรังผึ้ง สร้างสปอร์ในถุงแอสคัส','ก้านและหมวกกลวงต่อกัน ผิวหมวกเป็นหลุมลึกคล้ายรังผึ้ง'],
  ear: ['เห็ดหูหนู','Basidiomycota','ดอกสีน้ำตาลบางโค้งคล้ายใบหู เนื้อยืดหยุ่นเหมือนวุ้น','ขึ้นบนไม้ผุเป็นแผ่นหยัก เนื้อคล้ายวุ้นเมื่อได้รับน้ำ'],
  coralFungus: ['เห็ดปะการัง','Basidiomycota','ดอกแตกแขนงเป็นกิ่งเล็ก ๆ คล้ายปะการัง ไม่มีหมวก','สร้างสปอร์บนผิวกิ่งตั้งตรงที่แตกแขนงซ้ำ ๆ คล้ายเขากวาง'],
  flyAgaric: ['เห็ดแมลงวัน','Basidiomycota','หมวกแดงมีแต้มขาวจากเยื่อหุ้มดอกอ่อน ครีบสีขาว','ก้านมีวงแหวน โคนโป่ง หมวกสีแดงประด้วยเกล็ดสีขาว'],
  mold: ['ราขนมปัง','Mucoromycota','เส้นใยทอดบนขนมปัง มีอับสปอร์กลมดำที่ปลายก้านชู','มีไรซอยด์ยึดอาหาร เส้นใยส่วนใหญ่ไม่มีผนังกั้น มีอับสปอร์สีดำ'],
  nest: ['เห็ดรังนก','Basidiomycota','ดอกคล้ายรังใบจิ๋ว ข้างในมีห่อสปอร์ดูคล้ายไข่หลายฟอง','หยดฝนกระเด็นพาห่อสปอร์รูปไข่ออกจากดอกคล้ายรังเล็ก ๆ']
};
export const zones = [
  {name:'แนวปะการัง', ids:['star','squid','jelly','whale','clown','crab','horse','ray','shark','sponge','clam','greenTurtle'], seconds:27},
  {name:'สวนพฤกษศาสตร์', ids:['fern','moss','pine','flower','liver','tail','cactus','lotus','bamboo','ginkgo','cycad','trap'], seconds:25},
  {name:'โลกของเห็ดรา', ids:['cap','shelf','cup','yeast','puff','mane','morel','ear','coralFungus','flyAgaric','mold','nest'], seconds:23}
];

export const wrongCost = 8;
export const missLimit = 2;

// Deal only on entering a zone. Quitting early shouldn't advance later zones.
const rotation = new Map();
const lastClue = new Map();
export function dealZone(zone){
  const {ids}=zones[zone];
  const {deals=[],previous=[]}=rotation.get(zone) || {};
  if(!deals.length){
    const pool=shuffle(ids);
    // Each species is a target once and a distractor once in four visits.
    const first=pool.filter(id=>!previous.includes(id)).slice(0,3);
    const rest=pool.filter(id=>!first.includes(id));
    const groups=[first,rest.slice(0,3),rest.slice(3,6),rest.slice(6)];
    const decoys=groups.map(group=>shuffle(group));
    for(const targets of groups){
      const extras=[];
      for(const [i,group] of groups.entries()){
        if(group!==targets)extras.push(decoys[i].pop());
      }
      deals.push({targets,field:shuffle([...targets,...extras])});
    }
  }
  const {targets,field}=deals.shift();
  rotation.set(zone,{deals,previous:field});
  const tasks=targets.map(id=>{
    const clue=shuffle(species[id].slice(2)).find(text=>text!==lastClue.get(id));
    lastClue.set(id,clue);
    return {id,clue};
  });
  return {field,tasks};
}

const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
const get = id=>document.getElementById(id);
const position = obj => {
  obj.node.style.left = obj.x*100+'%';
  obj.node.style.top = obj.y*100+'%';
};
const arrows = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
  KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};

export function reef({round,layout,feedback,finish,dialog,chime}){
  const {signal} = round.controls;
  let tasks;
  const keys = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let zone = 0, score = 0, photos = 0, streak = 0, time, elapsed, flash = 0;
  let subjects, air, target, clue, focus, hold, destination, usedHint, playing = false;
  let wakeUntil = 0, misses = 0, scanAvailable = true, reason = '';
  const album = [];
  round.result = () => ['เก็บภาพได้ '+photos+'/9 ภาพ · ผ่าน '+Math.floor(photos/3)+'/3 เขต'+reason+
    (album.length ? '\n\nสมุดภาพของฉัน\n'+album.join('\n') : ''), diveCoins(photos),score];
  layout(`<div class="mission"><div aria-live="polite" aria-atomic="true"><small id="zone"></small><h3 id="clue"></h3></div>
      <button id="sonar">สแกน<small>1 ครั้ง/เขต</small></button></div>
    <div id="ocean" tabindex="0" role="group" aria-label="ขยับยานด้วยลูกศร หรือแตะจุดหมายเพื่อถ่ายภาพ">
      <div class="ocean-light"></div>
      <div class="plankton"></div>
      <div id="eddy" hidden><b>−2</b></div>
      <div id="fauna"></div>
      <div id="oxygen">O₂</div>
      <span id="waypoint" hidden></span>
      <div id="vehicle" aria-hidden="true"></div>
      <div id="toast" aria-live="polite" hidden></div>
    </div>
    <div class="dive-panel">
      <div class="air-meter"><label for="air"><span id="resource"></span> <span id="seconds"></span></label><progress id="air"></progress></div>
      <span id="misses" role="status"></span><div id="film"></div>
    </div>
    <div id="logbook" hidden></div>`);

  const sea=get('ocean'), ship={node:get('vehicle')}, marker=get('waypoint');
  const eddy={node:get('eddy')};
  const sonar=get('sonar'), logbook=get('logbook');
  let width, height;
  const distance=(a,b)=>Math.hypot((b.x-a.x)*width,(b.y-a.y)*height);
  function stats(){
    get('stageStats').textContent='ภาพ '+photos+'/9  ·  ★ '+score+' แต้ม';
    get('bar').style.width=photos*100/9+'%';
    get('misses').textContent='ผิด '+misses+'/'+missLimit;
    get('misses').classList.toggle('danger',misses>0);
    get('film').innerHTML=[0,1,2].map(i=>'<span class="'+(i<photos-zone*3?'shot':'')+'">'+(i<photos-zone*3?'✓':i+1)+'</span>').join('');
  }
  function oxygen(reset=false){
    const bar=get('air');
    const seconds=Math.ceil(time);
    // Lowering progress.max can clamp its value before the label is refreshed.
    if(reset || bar.value!==seconds){
      bar.value=seconds;
      get('seconds').textContent=seconds+' วินาที';
      bar.classList.toggle('low',seconds<=8);
    }
  }
  function toast(text,ok=true){
    const label=get('toast');
    label.textContent=text;
    label.classList.toggle('penalty',!ok);
    label.hidden=false;
    flash=1100;
  }
  function mission(){
    ({id:target,clue}=tasks[photos%3]);
    usedHint=false;
    sonar.disabled=!scanAvailable;
    get('zone').textContent='เขต '+(zone+1)+' · '+zones[zone].name+'   /   ภาพที่ '+(photos%3+1);
    get('clue').textContent=clue;
    for(const s of subjects){
      s.node.classList.remove('ping','avoid');
      s.blocked=distance(s,ship)<ship.node.clientWidth*.63 ? {x:ship.x,y:ship.y} : null;
    }
    feedback('ถ่ายผิด −8 วินาที · ผิด 2 ครั้งในเขตเดียวกันจบเกม');
    stats();
  }
  sonar.onclick=()=>{
    if(!playing || !scanAvailable)return;
    scanAvailable=false;
    usedHint=sonar.disabled=true;
    sonar.querySelector('small').textContent='ใช้แล้ว';
    const other=shuffle(subjects.filter(s=>s.id!==target && !s.taken && !s.node.classList.contains('avoid')))[0];
    for(const s of subjects){
      if(s.id===target || s===other)s.node.classList.add('ping');
    }
    sea.focus({preventScroll:true});
    feedback('เป้าหมายอยู่ใน 2 วงสีเหลือง · ภาพนี้ลด 50 แต้ม');
  };

  function launch(){
    logbook.hidden=true;
    sea.hidden=false;
    width=sea.clientWidth;
    height=sea.clientHeight;
    get('fauna').replaceChildren();
    sea.dataset.zone=zone;
    ship.x=.5; ship.y=.5; position(ship);
    const slots=shuffle([[.16,.22],[.5,.17],[.84,.22],[.16,.74],[.5,.78],[.84,.74]]);
    const deal=dealZone(zone);
    tasks=deal.tasks;
    subjects=deal.field.map((id,i)=>{
      const node=document.createElement('div');
      node.className='marine';
      node.dataset.species=id;
      node.innerHTML=illustration(id)+'<span>'+species[id][0]+'</span>';
      get('fauna').append(node);
      const [x,y]=slots[i];
      const obj={node,id,x,y,ox:x,oy:y,phase:i*1.7};
      position(obj);
      return obj;
    });
    air={x:Math.random() < .5 ? .13 : .87,y:.5,node:get('oxygen')};
    air.node.hidden=false;
    ship.node.innerHTML=illustration(zone?'drone':'sub');
    air.node.textContent=zone?'+4':'O₂';
    get('resource').textContent=zone?'พลังงาน':'O₂';
    eddy.node.hidden=!zone;
    wakeUntil=0;
    misses=0;
    scanAvailable=true;
    sonar.querySelector('small').textContent='1 ครั้ง/เขต';
    position(air);
    time=zones[zone].seconds;elapsed=0;
    get('air').max=time;
    playing=true;
    oxygen(true);mission();
    sea.focus({preventScroll:true});
  }
  function steer(e){
    const box=sea.getBoundingClientRect();
    width=box.width;
    height=box.height;
    destination={x:clamp((e.clientX-box.left)/box.width,.05,.95),y:clamp((e.clientY-box.top)/box.height,.07,.93)};
    const selected=subjects.find(s=>{
      if(s.taken)return false;
      const label=s.node.lastElementChild.getBoundingClientRect();
      return distance(s,destination)<s.node.clientWidth*.75 ||
        (e.clientX>=label.left && e.clientX<=label.right && e.clientY>=label.top && e.clientY<=label.bottom);
    });
    if(selected)destination=selected;
    marker.hidden=false;
  }
  sea.onpointerdown=e=>{
    if (!playing || !e.isPrimary || e.button!==0 || dialog.open) return;
    sea.setPointerCapture(e.pointerId);
    steer(e);
  };
  sea.onpointermove=e=>{if(playing && sea.hasPointerCapture(e.pointerId))steer(e)};
  document.addEventListener('keydown',e=>{
    if(!playing || dialog.open || !arrows[e.code])return;
    e.preventDefault();
    destination=null;
    marker.hidden=true;
    keys.add(e.code);
  },{signal});
  document.addEventListener('keyup',e=>keys.delete(e.code),{signal});
  window.addEventListener('blur',()=>keys.clear(),{signal});
  dialog.addEventListener('close',()=>keys.clear(),{signal});

  function resetLens(){
    if(focus)focus.node.classList.remove('scanning');
    focus=null;hold=0;
  }
  function settle(){
    playing=false;
    resetLens(); keys.clear();
    destination=null;
    marker.hidden=true;
    get('toast').hidden=true;
    sonar.disabled=true;
  }

  function checkpoint(){
    settle();
    sea.hidden=true;
    logbook.hidden=false;
    get('clue').textContent='เก็บภาพครบแล้ว! เหลือเวลา '+Math.ceil(time)+' วินาที';
    get('zone').textContent='สำรวจ'+zones[zone].name+'สำเร็จ';
    get('fauna').replaceChildren();
    logbook.innerHTML='<h3>สมุดภาพ · '+zones[zone].name+'</h3><div class="prints">'+tasks.map(({id,clue})=>{
      const [name,group]=species[id];
      return '<figure>'+illustration(id)+'<figcaption>'+name+'<small>'+group+'</small><span>'+clue+'</span></figcaption></figure>';
    }).join('')+'</div><button class="eb-btn eb-btn-primary">'+(zone===2?'ดูคะแนนรวม':'ไปต่อ · '+zones[zone+1].name+' →')+'</button>';
    const next=logbook.querySelector('button');
    next.onclick=()=>{
      if(zone===2){finish();return}
      logbook.replaceChildren();
      zone++; launch();
    };
    next.focus({preventScroll:true});
    feedback('ทบทวนลักษณะสำคัญของสิ่งมีชีวิตที่ถ่ายไว้');
  }

  function capture(subject){
    resetLens();
    const [name,group]=species[subject.id];
    const correct=subject.id===target;
    chime(correct);
    if(!correct){
      // A drifting animal must not charge a second miss while the player is still.
      destination=null;
      marker.hidden=true;
      subject.blocked={x:ship.x,y:ship.y};
      subject.node.classList.add('avoid');
      streak=0;
      time=Math.max(0,time-wrongCost);
      misses++;
      stats();
      toast(name+' · −'+wrongCost+' วินาที',false);
      feedback(name+' · '+group+' · ผิดอีกครั้งจบเกม',true);
      return;
    }
    const points=150+Math.min(streak,4)*25+Math.ceil(time)-(usedHint?50:0);
    score+=points;
    streak++;photos++;
    subject.taken=true;
    subject.node.classList.add('taken');
    if(!reduced.matches)sea.animate([{boxShadow:'inset 0 0 70px #a6ffff'}, {boxShadow:'inset 0 0 0 transparent'}],350);
    album.push(name+' · '+group+' — '+clue);
    if(photos%3===0){
      settle();
      stats();
      round.wait={ms:800,action:checkpoint};
    } else {
      mission();
      feedback(name+' · '+group+(misses?' · ผิดอีกครั้งจบเกม':streak>1?'  /  ต่อเนื่อง ×'+streak:''),!!misses);
    }
    toast(name+'  +'+points+' ★');
  }
  function drive(dt){
    const w=width,h=height;
    let dx=0,dy=0;
    for(const code of keys){dx+=arrows[code][0];dy+=arrows[code][1]}
    const speed=Math.max(180,Math.max(w,h)*.56)*dt;
    let step=speed;
    if(destination){
      dx=(destination.x-ship.x)*w;dy=(destination.y-ship.y)*h;
      step=Math.min(speed,Math.hypot(dx,dy));
      position({node:marker,x:destination.x,y:destination.y});
      if(step<speed){
        marker.hidden=true;
        if(!destination.id || destination.taken || destination.blocked)destination=null;
      }
    }
    const length=Math.hypot(dx,dy);
    if(length){
      ship.x=clamp(ship.x+dx/length*step/w,.055,.945);
      ship.y=clamp(ship.y+dy/length*step/h,.075,.925);
      if(dx!==0)ship.node.classList.toggle('west',dx<0);
      position(ship);
    }
  }

  round.update=ms=>{
    if(!playing)return;
    // Read arena dimensions together before moving any sprites.
    width=sea.clientWidth;
    height=sea.clientHeight;
    if(!width || !height)return;
    const radius=Math.min(ship.node.clientWidth*.62,height*.115);
    const size=subjects[0].node.clientWidth;
    const edge=Math.max(size*.5+9,39)/width;
    const bottom=1-(size*.5+23)/height;
    const drift=Math.min(.052,Math.max(.018,.17-40/width));
    const vortexSize=eddy.node.offsetWidth;
    const reach=Math.min(.29,.37-(vortexSize+air.node.offsetWidth)/2/width);
    const dt=ms/1000;
    elapsed+=dt;
    if(flash>0 && (flash-=ms)<=0)get('toast').hidden=true;
    drive(dt);
    if(zone){
      eddy.x=reduced.matches ? .32 : .5+reach*Math.cos(elapsed*(.65+zone*.35));
      eddy.y=reduced.matches ? .48 : .5+.095*Math.sin(elapsed*1.8);
      position(eddy);
      eddy.node.hidden=elapsed<wakeUntil;
      if(!eddy.node.hidden && distance(ship,eddy)<radius*.55+vortexSize*.36){
        wakeUntil=elapsed+3;
        eddy.node.hidden=true;
        time=Math.max(0,time-2);
        streak=0;
        chime(false);
        toast('โดนลมหมุน · −2 วินาที',false);
      }
    }
    if(time>0 && !air.node.hidden && distance(ship,air)<radius+5){
      air.node.hidden=true;
      time=Math.min(zones[zone].seconds,time+4);
      toast(zone?'เติมพลังงานสูงสุด 4 วิ':'เติมออกซิเจนสูงสุด 4 วิ');
      chime(true);
    }
    let nearby=null;
    for(const s of subjects){
      if(s.taken)continue;
      if(!zone && !reduced.matches){
        const t=elapsed*.72+s.phase;
        s.x=s.ox+drift*Math.sin(t);
        s.y=s.oy+.048*Math.cos(t*1.23);
        s.x=clamp(s.x,edge,1-edge);
        s.y=clamp(s.y,.14,bottom);
        position(s);
      }
      const gap=distance(ship,s);
      if(s.blocked && gap>radius*1.22 && distance(ship,s.blocked)>radius*.5)s.blocked=null;
      if(gap<radius && !s.blocked && (!destination?.id || destination===s))nearby=s;
    }
    if(nearby!==focus)resetLens();
    if(nearby && time>0){
      focus=nearby;
      focus.node.classList.add('scanning');
      hold+=ms;
      focus.node.style.setProperty('--scan',Math.min(1,hold/480)+'turn');
      if(hold>=480)capture(focus);
    }
    if(playing)time=Math.max(0,time-dt);
    oxygen();
    if(playing && (time<=0 || misses>=missLimit)){
      settle();
      reason=misses>=missLimit?' · ถ่ายผิด 2 ครั้งในเขตนี้':' · หมดเวลา';
      album.push('เป้าหมายคือ'+species[target][0]+' — '+clue);
      finish();
    }
  };
  launch();
}
