// Original miniature field portraits. Both games draw from the same palette,
// with a separate set of creatures for each habitat.
const oval = (x,y,rx,ry,fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const dot = (x,y,r,c) => oval(x,y,r,r,c);
const mirror = shape => shape + '<g transform="translate(100 0) scale(-1 1)">' + shape + '</g>';
const path = (d,c,stroke='none',w=2) => `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d,c,w) => path(d,'none',c,w);
const ink='#302135', cream='#fff3d6', coral='#ff928c';
const eye = (x,y,r=5) => oval(x,y,r,r*1.18,ink)+dot(x-1.2,y-2,r*.39,'white');
const eyes = (y=58,x=34,r=5) => mirror(eye(x,y,r));
const smile = (y=66) => line(`M45 ${y}q5 6 10 0`,ink,2.5);
const cheeks = (y=66) => mirror(oval(26,y,6,3,coral));
const nose = path('M44 63Q50 61 56 63Q50 73 44 63',ink)+line('M50 67q-4 7-9 2M50 67q4 7 9 2',ink);
const pair = (s,c) => mirror(path(s,c));
const glow = (x,y) => oval(x,y,6,2.6,'#ffffff80');

const portraits = {
  cat: c => pair('M14 47Q9 1 20 11L45 34Z',c)+pair('M18 40L19 20 34 31Z','#f39379')+
    oval(50,56,41,31,c)+oval(50,69,24,16,cream)+line('M41 29l3 9m6-10v12m9-11-3 9','#ce7027',4)+
    mirror(line('M23 66L4 63M23 70L7 76','#874728',2))+eyes(55)+nose,
  rabbit: c => mirror(path('M31 51C-7 -2 39 -20 42 43',c)+path('M31 38Q12 2 29 13Q35 20 36 36','#ff9faf'))+
    oval(50,63,38,28,c)+oval(50,62,35,26,'#fff8ed')+eyes(59)+cheeks(69)+'<rect x="46" y="71" width="8" height="7" fill="white" stroke="#e5b2ac"/>'+nose,
  bat: c => pair('M45 61Q12 15 2 45Q16 44 11 63Q24 53 24 74Q38 67 39 85Z','#493264')+
    mirror(path('M26 48Q5 -1 29 16L49 44',c)+path('M27 38L19 18 38 36',coral))+
    oval(50,56,30,27,c)+cheeks(63)+eyes(51,36)+path('M41 63H59Q50 78 41 63',ink)+pair('M42 63h5l-1 7Z','white')+oval(50,59,5,3,coral),
  penguin: c => pair('M20 54Q-7 77 18 76L32 64',c)+mirror(oval(34,88,14,6,'#ff9834'))+
    oval(50,51,35,42,c)+mirror(oval(38,51,17,23,'#f5fcff'))+oval(50,70,28,20,'#f5fcff')+
    eyes(47,37)+cheeks(55)+path('M39 54Q50 48 61 54L50 62Z','#ff9024')+glow(37,23),
  duck: c => path('M22 61Q28 94 81 77Q94 70 94 52Q78 61 61 55Z',c)+
    oval(43,42,33,31,c)+path('M37 17Q38 3 55 5L49 12 64 9 59 19',c)+
    eye(24,40)+eye(51,40)+oval(37,52,14,6,'#ff8627')+oval(61,49,6,3,coral)+
    path('M51 63Q58 80 80 66Q75 55 51 63','#ffe881')+glow(31,23),
  frog: c => mirror(dot(26,36,17,c))+oval(50,59,43,28,c)+oval(50,74,32,12,'#dfffab')+
    mirror(dot(26,36,12,'white')+eye(27,36,8))+cheeks(54)+line('M30 58Q50 74 70 58',ink,3)+mirror(dot(46,52,1.7,'#297850')),
  snake: c => path('M53 79Q94 87 91 55Q84 74 58 67','#479957')+
    oval(47,78,33,12,c)+oval(52,69,29,10,c)+line('M51 68C73 45 30 50 44 34','#449259',17)+
    oval(42,36,31,23,c)+oval(42,49,21,9,'#fff1b6')+eye(25,34)+eye(57,34)+
    line('M40 51L36 63M36 63l-5 3M36 63l4 5','#e85171',3)+glow(34,22),
  turtle: c => mirror(oval(24,76,9,12,'#40935b'))+path('M9 68Q9 16 53 19Q91 21 91 68Z','#155e50')+
    path('M30 46L40 26 60 26 70 46 59 63 40 63Z','#54ac52')+pair('M14 60Q17 34 30 32L35 40 24 61Z','#83bb45')+
    oval(50,67,45,7,'#eac473')+oval(50,60,23,20,c)+eyes(56,39,4)+smile(66),
  butterfly: c => pair('M49 56C-16 -49 -2 65 25 56C-11 80 38 111 49 64Z','#3d255c')+
    pair('M45 50C2 -10 -3 55 31 52L45 57Z',c)+pair('M46 62Q18 52 18 74Q35 99 46 62','#ff8f98')+
    mirror(dot(20,32,6,cream)+dot(29,73,5,cream)+line('M49 42Q41 22 34 22',ink,2)+dot(34,22,3,ink))+
    oval(50,64,7,21,ink)+dot(50,45,11,'#714992')+eyes(44,45,2.6),
  bug: c => mirror(line('M19 45l-8-7M17 60H6M20 72 9 81M38 22 29 11',ink,4)+dot(29,11,4,ink))+
    oval(50,57,37,34,c)+line('M50 45V90',ink,3)+mirror(dot(28,54,6,ink)+dot(36,75,7,ink))+
    oval(50,30,23,17,ink)+mirror(dot(40,29,6,'white')+eye(41,29,3))+glow(25,42),
  spider: c => mirror(line('M34 47 18 21 6 40M32 53 9 44 4 63M29 58 12 64 12 80M35 69 25 78 25 90','#553668',5))+
    dot(50,40,28,c)+oval(50,58,28,23,c)+mirror(dot(38,54,10,'white')+eye(39,54,6)+dot(42,37,3,ink))+smile(68),
  snail: c => dot(39,51,31,'#a04f36')+dot(39,51,28,c)+line('M42 50C53 27 12 39 29 59C47 81 74 41 47 29','#b45030',5)+
    path('M8 77Q50 77 68 56Q94 42 90 73Q89 90 42 86Q22 86 8 77','#a8cd61')+
    [70,88].map(x=>line('M'+x+' 61v-20','#81ab3a',5)+dot(x,39,8,'#ceec84')+eye(x,39,4)).join('')+line('M72 68q5 6 10 0',ink,2)
};

const repeat = (count, draw) => Array.from({length:count},(_,i)=>draw(i)).join('');
const ground = oval(50,85,42,9,'#365840') + oval(50,81,41,8,'#82be50');
const specimens = {
  cactus: c => ground+line('M50 82V48M50 58Q21 61 21 45V34M50 68Q81 70 81 52V42','#249348',16)+
    oval(50,50,16,38,c)+line('M50 21V78M21 39V47M81 44V52','#dafa81',3)+
    mirror(line('M31 30l7 4M30 68l8-4',cream,3))+dot(43,15,8,coral)+dot(55,14,9,'#ff5283')+dot(49,19,5,'gold'),
  lotus: c => oval(50,84,46,9,'#60caef')+oval(66,79,27,9,'#399e64')+line('M50 80V43','#287542',5)+
    repeat(5,i=>'<g transform="rotate('+(i-2)*34+' 50 69)">'+path('M50 69Q18 51 50 9Q82 51 50 69',c,'#d14784',2)+'</g>')+
    oval(50,57,14,8,'#ffd54b')+pair('M50 70Q28 77 14 51Q39 44 50 70','#ff98ba'),
  bamboo: c => ground+repeat(3,i=>'<g transform="translate('+(i-1)*21+' 0) rotate('+(i-1)*10+' 50 83)">'+
    repeat(3,j=>path('M43 '+(83-j*24)+'q3-11 0-22h14q-3 11 0 22Z',c,'#297248',1.8))+
    line('M48 16V80','#e5ff90',2)+'</g>')+pair('M47 45Q21 25 3 36Q20 52 47 45M42 51Q13 44 9 68Q28 64 42 51','#228553'),
  ginkgo: c => line('M38 93Q51 75 50 60','#a67327',5)+pair('M50 74Q33 47 5 40Q5 21 20 20Q25 5 44 10L50 29Z',c)+
    mirror(line('M50 72Q37 41 13 34M50 72Q39 32 26 21M50 72L40 17','#d29517',2)),
  cycad: c => ground+oval(50,63,14,26,'#a56231')+line('M40 60L59 76M41 74L61 58','#663b2c',4)+
    repeat(5,i=>'<g transform="rotate('+(i-2)*42+' 50 51) translate(22 3) scale(.56)">'+frond(c)+'</g>')+oval(50,43,7,17,'#eaa742'),
  trap: c => ground+line('M50 80Q64 58 42 32','#458842',7)+pair('M50 80Q18 85 12 62Q34 55 50 80',c)+
    mirror(path('M50 57Q11 71 9 29Q12 4 34 18Q47 26 50 57Z','#f64c66',c,6)+
    line('M15 18l-3-7M25 16V7M35 21l4-8M42 31l6-6M11 33l-8-2M15 46l-7 3',c,3)+dot(28,34,4,'#922c50')),
  morel: c => ground+oval(50,68,13,22,'#fff3d8')+path('M22 55Q25 7 49 5Q72 6 78 55Q52 76 22 55',c,'#713a24',3)+
    repeat(4,i=>repeat(i+1,j=>oval(50+(j-i/2)*12,15+i*13,5,6,'#693823'))),
  ear: c => ground+repeat(3,i=>'<g transform="rotate('+(i-1)*47+' 50 78)">'+
    path('M50 79C8 66 32 50 18 31C12 14 55 -4 67 24Q86 62 50 79Z',c,'#ffc498',3)+
    line('M47 64C56 35 24 33 39 20Q57 14 58 39','#672d31',5)+'</g>'),
  coralFungus: c => ground+repeat(5,i=>'<g transform="rotate('+(i-2)*22+' 50 82)">'+
    line('M50 82V39M50 54L40 41V29M50 46L60 37V24M50 40V19',c,8)+
    line('M40 29V24M60 24V20M50 19V15','#ffefa4',7)+'</g>'),
  flyAgaric: c => ground+oval(50,76,20,12,cream)+oval(50,59,11,27,cream)+oval(50,57,19,5,'white')+
    oval(50,44,43,9,cream)+path('M6 43Q51 -32 94 43Q50 52 6 43',c)+mirror(dot(29,34,5,'white')+dot(41,18,4,'white'))+dot(51,37,6,cream),
  mold: c => path('M11 87V68Q-1 47 24 49H75Q101 49 90 68V87Z',cream,'#c6813d',6)+oval(47,67,33,14,c)+
    repeat(5,i=>line('M48 68L'+(15+i*17)+' '+(16+i%2*14),'#466356',3)+dot(15+i*17,16+i%2*14,9,'#32364a')+dot(12+i*17,13+i%2*14,3,'#afb5e1')),
  nest: c => ground+path('M11 39Q20 97 66 81Q85 75 89 39Z',c)+oval(50,40,40,25,'#ffc678')+oval(50,40,34,20,'#754131')+
    [[32,36],[56,32],[68,44],[43,48]].map(([x,y])=>oval(x,y,10,7,cream)+oval(x,y-2,7,4,'#e5c9a8')).join(''),
  fern: c => ground + mirror('<g transform="rotate(-34 50 83) scale(.86) translate(8 13)">'+frond(c)+'</g>')+frond(c),
  moss: c => mirror(line('M38 77Q42 47 29 30','#be722b',4)+oval(28,27,7,11,'#ffb537'))+
    line('M50 80Q56 37 51 16','#b06a23',4)+oval(51,16,7,10,'#ffc143')+ground+
    repeat(8,i=>dot(16+i*9,74-10*Math.sin(i*.46),11,c))+repeat(6,i=>dot(24+i*10,78,9,'#78c441')),
  pine: c => ground+path('M43 84L48 30H53L57 84Z','#a65824')+
    repeat(3,i=>path('M50 '+(39-i*16)+' L'+(7+i*8)+' '+(73-i*17)+' Q50 '+(86-i*18)+' '+(93-i*8)+' '+(73-i*17)+'Z',c,'#196745',2)),
  flower: c => line('M50 40V89','#3b903a',7)+pair('M50 86Q20 89 14 63Q41 60 50 86','#7aca43')+
    repeat(13,i=>'<g transform="rotate('+i*360/13+' 50 42)">'+oval(50,19,9,17,c)+'</g>')+
    dot(50,42,21,'#b65b21')+dot(50,42,16,'#763c2d')+repeat(9,i=>dot(50+12*Math.sin(i*.7),42+12*Math.cos(i*.7),2,'#ffd561')),
  liver: c => ground+repeat(5,i=>'<g transform="rotate('+(i-2)*39+' 50 76)">'+
    path('M50 80Q14 30 26 20Q36 10 50 26Q67 6 76 23Q77 43 50 80Z',c,'#267247',2)+
    line('M50 73V32','#cfff7d',3)+oval(49,43,9,6,'#d9f972')+oval(49,43,6,4,'#267247')+'</g>'),
  tail: c => ground+repeat(3,i=>'<g transform="rotate('+(i-1)*26+' 50 86)">'+
    line('M50 81V23','#7dcc4c',8)+repeat(4,j=>line('M37 '+(30+j*14)+'l13 9 13-9M45 '+(39+j*14)+'h10','#226747',4))+
    oval(50,18,8,13,c)+line('M44 15H56M44 21H56','#9b542a',2)+'</g>'),
  cap: c => ground + oval(50,68,15,22,'#e2b27e')+oval(50,63,12,23,'#fff4cf')+
    path('M9 51C11 -6 88 -6 91 51Q50 77 9 51Z',c,'#a76949',2)+oval(50,51,40,9,'#845049')+
    repeat(11,i=>line('M50 52L'+(15+i*7)+' '+(51+7*Math.sin(i*.31)),'#d79080',2))+glow(33,28),
  shelf: c => ground+path('M20 83Q38 69 46 35L58 43Q59 83 20 83',c)+
    repeat(3,i=>'<g transform="translate('+(i%2?29:1)+' '+(53-i*23)+')">'+
      path('M6 17Q8 -4 40 1Q68 6 65 22Q60 33 23 31Q4 29 6 17',c,'#ffda86',4)+
      line('M15 13Q40 1 58 18','#f49b51',4)+glow(28,8)+'</g>'),
  cup: c => ground+path('M8 38Q12 84 50 84Q88 84 92 38',c)+oval(50,39,43,22,'#ffdf75')+
    oval(50,39,39,18,'#c63c1a')+oval(50,44,32,12,'#ff7626')+glow(25,34),
  yeast: c => dot(50,50,45,'#dbdcff99')+
    [[32,60,21],[75,49,15],[53,28,12],[60,78,10]].map(([x,y,r])=>
      oval(x,y,r*.84,r,c)+dot(x+r*.54,y-r*.8,r*.46,c)+dot(x,y,r*.38,'#9542a3')+dot(x-r*.33,y-r*.4,r*.15,'#fff')).join(''),
  puff: c => ground+mirror(dot(25,65,21,c)+oval(25,48,5,3,'#85653e'))+oval(49,55,29,31,c)+oval(49,28,8,4,'#845f34')+
    repeat(9,i=>dot(50+15*Math.cos(i*4),6+i*2,2,'#ffdb85'))+mirror(dot(35,52,2,'#c59e67')+dot(42,63,2,'#c59e67')),
  mane: c => oval(50,83,45,10,'#864535')+oval(50,44,39,34,c)+
    repeat(3,j=>repeat(11,i=>'<g transform="translate('+(14+i*7)+' '+(36-j*11+Math.abs(i-5)*2)+')">'+
      path('M-5 0Q0 -14 6 0L0 '+(39-j*8-Math.abs(i-5)*2)+'Z',c,'#d8c499',1)+'</g>')),
  drone: c => mirror(line('M28 51 16 32V21','#344667',6)+oval(16,21,16,4,'#affbff')+line('M35 67 25 78H15','#283655',5))+
    oval(50,50,39,25,c)+dot(50,51,21,'#233554')+dot(50,51,16,'#56ecff')+dot(50,51,11,'#29426f')+glow(46,46)
};
function frond(c){
  return line('M50 84Q56 45 50 14','#32692a',4)+
    repeat(5,i=>mirror(path('M51 '+(32+i*11)+'q-'+(14+i*3)+' -2 -'+(16+i*3)+' -17Q43 '+(13+i*11)+' 51 '+(32+i*11),c,'#237337',1)))+
    oval(50,14,6,11,c);
}

const seaLife = {
  horse: c => path('M34 38L15 44L12 33L27 27Q30 3 61 10L60 4L74 12L69 19L83 26L71 34L83 43L69 49Q89 70 56 91Q27 99 31 78Q38 64 52 79Q35 76 45 86Q67 78 50 64Q31 52 50 39Z',c)+
    eye(41,24)+line('M48 48l11 1M49 55l10 2M55 62l9 1',cream,3)+glow(57,15),
  ray: c => line('M50 49Q46 100 83 90','#243d69',5)+path('M3 34Q29 35 50 14Q73 34 97 34Q81 63 50 74Q19 61 3 34Z',c)+
    mirror(dot(23,42,4,cream)+dot(33,54,3,cream)+dot(44,27,3,cream))+eyes(40,39,4)+smile(49),
  shark: c => path('M8 55Q13 31 39 32Q39 19 56 9L60 32L77 46L95 26L91 53L97 70L77 60Q28 86 8 55Z',c)+
    path('M8 55Q33 62 77 60Q28 86 8 55Z',cream)+path('M43 58L61 84L64 59',c)+path('M42 22L56 9L58 25M54 74L61 84L63 74',ink)+
    eye(26,47)+line('M39 43l-2 9M45 43l-2 9M21 60q5 6 10 0',ink,2),
  sponge: c => repeat(3,i=>'<g transform="rotate('+(i-1)*27+' 50 80)">'+
    path('M35 81L31 32H69L65 81Q50 93 35 81',c)+oval(50,32,19,10,'#ffcf67')+oval(50,32,13,6,'#b25223')+
    dot(47,54,5,'#ca652a')+dot(57,65,3,'#ca652a')+'</g>'),
  clam: c => path('M27 86L34 62H66L73 86Z','#ffad85')+
    repeat(7,i=>'<g transform="rotate('+(i-3)*19+' 50 77)">'+path('M50 80L37 25C35 3 65 3 63 25Z',c,'#bb5377',1.5)+'</g>')+
    oval(50,76,12,6,cream),
  greenTurtle: c => pair('M35 36Q2 18 4 59Q15 58 35 47M32 67Q9 74 21 88L42 76','#7cdb77')+
    oval(50,23,17,18,'#96ec73')+eyes(20,41,3)+smile(26)+oval(50,58,29,33,'#bee761')+oval(50,58,25,29,c)+
    line('M38 48L50 42L62 48V65L50 73L38 65ZM38 48L28 44M62 48L72 44M50 73V86M38 65L29 72M62 65L71 72M50 42V30','#24634a',3),
  jelly: c => mirror(line('M41 43C19 59 54 67 24 83','#f493ff',6)+line('M45 45Q40 68 45 90','#ffb7fc',5))+
    path('M10 52C10 -1 90 -1 90 52Q80 65 70 53Q60 65 50 53Q40 65 30 53Q20 65 10 52',c,'#ffcaf8',3)+eyes(38,33)+smile(45)+glow(35,23),
  squid: c => mirror(line('M29 49Q17 70 8 63M37 61Q32 86 18 78M45 59Q45 95 35 89M48 59Q55 81 48 80','#ff7857',8))+
    oval(50,40,32,31,c)+eyes(40,36)+cheeks(49)+smile(49)+glow(36,22),
  star: c => path('M50 7Q54 6 64 34Q98 33 94 40L70 60Q83 94 74 90L50 74Q19 99 24 84L30 59Q-3 37 9 35L35 34Q46 5 50 7',c,'#fff0a5',3)+eyes(47,38)+smile(56)+mirror(dot(34,71,3,cream)+dot(18,41,2.4,cream))+dot(50,23,3,cream),
  clown: c => path('M66 50Q98 9 96 50Q98 91 66 50M25 30Q38 4 67 27L54 39M37 71Q50 91 65 69',c,ink,3)+
    oval(42,50,37,27,c)+path('M34 24Q42 50 34 76L45 77Q57 52 46 23ZM62 28Q71 50 62 72L71 66Q79 52 70 34Z','white',ink,2)+
    dot(22,45,9,'white')+eye(21,45,6)+path('M45 54q18-7 12 8Q40 66 45 54','#ff9b36',ink,2)+line('M11 57q6 6 11 0',ink,2),
  crab: c => mirror(line('M27 66 9 72 8 82M22 59 6 60M30 73 21 83M35 74 32 86M24 56 14 43','#ff8954',5)+
    path('M14 49Q-6 31 11 14L17 28 28 18Q37 40 14 49',c)+dot(35,39,10,'#ff8054')+dot(35,38,8,'white')+eye(36,38,4))+
    oval(50,61,33,19,c)+smile(58)+cheeks(57),
  whale: c => path('M30 49Q4 50 3 30Q17 26 25 37Q14 20 23 13Q42 24 30 49',c)+
    path('M10 56Q50 58 58 30C79 4 105 58 88 72Q62 99 10 56',c)+
    path('M21 63Q60 82 93 56Q89 100 21 63','#c8f6ff')+eye(75,48)+path('M56 55Q26 60 37 72Q57 74 56 55','#3a86dc')+glow(68,31),
  sub: c => path('M38 26V14H54V9H32V28ZM17 52H6V56H17','#f8aa19')+
    oval(7,54,5,21,'#7cfff7')+path('M20 47L10 28 28 31 39 50Z','#ff9145')+
    oval(51,51,40,27,c)+path('M23 67Q54 81 84 64L70 77H40Z','#e67329')+
    dot(65,48,24,'#087883')+dot(65,48,20,'#62e7ec')+dot(65,48,17,'#165372')+
    oval(65,49,13,15,ink)+mirrorPenguin()+dot(32,49,8,'#167b91')+dot(32,49,5,'#8bfeff')+
    path('M46 62L20 69 35 74 55 66Z','#ffb421','#da7a18',2)+dot(88,60,6,'#fff9c2')+glow(37,33)
};
function mirrorPenguin(){
  return oval(61,50,7,9,'white')+oval(69,50,7,9,'white')+eye(62,48,2)+eye(70,48,2)+oval(66,53,4,2,'orange')+glow(57,37);
}
const colors = {
  horse:'#ffad28',ray:'#54bafb',shark:'#61a6da',sponge:'#ff9a31',clam:'#ff7292',greenTurtle:'#58b963',
  cactus:'#55c958',lotus:'#f86da0',bamboo:'#80be39',ginkgo:'#ffd339',cycad:'#34ab64',trap:'#72be39',
  morel:'#d5944a',ear:'#b96743',coralFungus:'#ff7a44',flyAgaric:'#f63a40',mold:'#94b293',nest:'#b2784c',
  cat:'#ffae43',rabbit:'#eab5ae',bat:'#ab82ff',penguin:'#345885',duck:'#ffd642',frog:'#7de759',
  snake:'#98dd4a',turtle:'#98d851',butterfly:'#a074ec',bug:'#ff5441',spider:'#a17cec',snail:'#ffb042',
  fern:'#71d443',moss:'#a1df47',pine:'#2db27b',flower:'#ffbb1f',liver:'#52ba53',tail:'#eab657',
  cap:'#ffdfae',shelf:'#ae3921',cup:'#ff9b35',yeast:'#e89ffc',puff:'#ffecba',mane:'#fff4d7',drone:'#ffbf2a',
  jelly:'#f78bfa',squid:'#ff9373',star:'#ffb32b',clown:'#ff871f',crab:'#ff5a42',whale:'#4fa3ff',sub:'#ffce1d'
};
export function illustration(type){
  // Each species occurs once per scene. IDs are scoped by species.
  const id='paint-'+type;
  const color=colors[type];
  const shade="#"+color.slice(1).match(/../g).map(hex=>Math.round(parseInt(hex,16)*.72).toString(16).padStart(2,"0")).join("");
  const draw=portraits[type] || seaLife[type] || specimens[type];
  return `<svg aria-hidden="true" viewBox="0 0 100 100">
    <defs><radialGradient id="${id}" cx=".36" cy=".24" r=".8">
      <stop stop-color="white" stop-opacity=".94"/><stop offset=".38" stop-color="${color}"/>
      <stop offset=".8" stop-color="${color}"/><stop offset="1" stop-color="${shade}"/>
    </radialGradient></defs>
    ${draw('url(#'+id+')')}
  </svg>`;
}
