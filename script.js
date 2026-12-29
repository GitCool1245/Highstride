const $=id=>document.getElementById(id),canvas=$("myCanvas"),ctx=canvas.getContext("2d");
const size=40,baseGrid=44,groundH=70,dockH=124;
let groundY=0,x=0,y=0,X_Vel=0,Y_Vel=4.5,accel=.8,friction=.88,maxSpeed=6,jumpPower=-6.8,isGrounded=false,isPointerDown=false,cubeAngle=0,lastTime=0;
let gameState="menu",activeMode="endless",activeCustomLevel=null,score=0,scoreTimer=0,spawnTimer=0,scrollSpeed=4,bgOffset=0,obstacles=[];
let edMode="build",edTool="block",edCamX=0,edCamY=0,edZoom=1,edObjs=[],selIdx=-1,clipObj=null,curLayer=0,swipeOn=false,freeOn=false,snapOn=true,rotOn=false,undoS=[],redoS=[],dragEd=false,retTo="menu";
const keys={};
const resize=()=>{canvas.width=innerWidth;canvas.height=innerHeight;groundY=canvas.height-groundH};resize();addEventListener("resize",resize);
const defScores=[{name:"NeonMaster",score:142},{name:"CubeGod",score:118},{name:"SpikeJumper",score:95},{name:"DashPro",score:74},{name:"PixelRunner",score:51}];
const defLevels=[{id:"l1",name:"First Steps",author:"Highstride",objects:[{type:"spike",col:10,row:0},{type:"block",col:15,row:0},{type:"block",col:16,row:0},{type:"spike",col:21,row:0},{type:"block",col:26,row:0},{type:"block",col:28,row:1},{type:"block",col:30,row:2}]},{id:"l2",name:"Neon Climb",author:"CubeGod",objects:[{type:"spike",col:9,row:0},{type:"spike",col:10,row:0},{type:"block",col:15,row:0},{type:"block",col:18,row:1},{type:"block",col:21,row:2},{type:"spikeBlock",col:26,row:3},{type:"spike",col:32,row:0}]}];
let selIcon=Number(localStorage.getItem("highstrideIcon")||0),pColor=localStorage.getItem("highstridePrimary")||"#8dff3b",sColor=localStorage.getItem("highstrideSecondary")||"#00e5ff";
const loadJ=(k,d)=>{const s=localStorage.getItem(k);if(!s){localStorage.setItem(k,JSON.stringify(d));return d}return JSON.parse(s)};
const pushUndo=()=>{undoS.push(JSON.stringify(edObjs));if(undoS.length>40)undoS.shift();redoS=[]};
const edGroundY=()=>canvas.height-dockH-36+edCamY;
const setStat=t=>$("editorStatus").textContent=t;
const hideAll=()=>["mainMenu","iconMenu","creatorHub","searchMenu","leaderboardMenu","gameOverMenu","editorTopBar","editorLeftBar","editorRightBar","editorBottomDock","editorStatus","hud","quitPlayBtn"].forEach(id=>$(id).classList.add("hidden"));
const showMenu=()=>{hideAll();$("mainMenu").classList.remove("hidden");gameState="menu"};

function drawIcon(tc,cx,cy,sz,ang,i,pc,sc){
  tc.save();tc.translate(cx,cy);tc.rotate(ang);const h=sz/2;
  tc.fillStyle=pc;tc.fillRect(-h,-h,sz,sz);tc.strokeStyle="#000";tc.lineWidth=Math.max(2,sz*.075);tc.strokeRect(-h,-h,sz,sz);tc.fillStyle=sc;
  if(i===0)tc.fillRect(-h+sz*.3,-h+sz*.3,sz*.4,sz*.4);
  else if(i===1){tc.fillRect(-h+sz*.2,-h+sz*.22,sz*.18,sz*.18);tc.fillRect(h-sz*.38,-h+sz*.22,sz*.18,sz*.18);tc.fillRect(-h+sz*.2,h-sz*.34,sz*.6,sz*.14)}
  else if(i===2){tc.fillRect(-h+sz*.18,-h+sz*.2,sz*.22,sz*.22);tc.fillRect(h-sz*.4,-h+sz*.2,sz*.22,sz*.22);tc.fillRect(-sz*.1,-sz*.04,sz*.2,sz*.22);tc.fillRect(-sz*.2,sz*.14,sz*.4,sz*.18)}
  else if(i===3){tc.beginPath();tc.arc(0,0,sz*.26,0,7);tc.fill();tc.fillStyle="#000";tc.beginPath();tc.arc(0,0,sz*.1,0,7);tc.fill()}
  else if(i===4){tc.fillRect(-sz*.08,-h+sz*.12,sz*.16,sz*.76);tc.fillRect(-h+sz*.12,-sz*.08,sz*.76,sz*.16)}
  else if(i===5){tc.beginPath();tc.moveTo(0,-h+sz*.14);tc.lineTo(h-sz*.14,0);tc.lineTo(0,h-sz*.14);tc.lineTo(-h+sz*.14,0);tc.closePath();tc.fill()}
  else if(i===6){tc.fillRect(-h+sz*.14,-h+sz*.14,sz*.16,sz*.72);tc.fillRect(-sz*.08,-h+sz*.14,sz*.16,sz*.72);tc.fillRect(h-sz*.3,-h+sz*.14,sz*.16,sz*.72)}
  else if(i===7){tc.fillRect(-h+sz*.16,-h+sz*.16,sz*.68,sz*.68);tc.fillStyle=pc;tc.fillRect(-h+sz*.32,-h+sz*.32,sz*.36,sz*.36)}
  else if(i===8){tc.strokeStyle=sc;tc.lineWidth=Math.max(3,sz*.12);tc.beginPath();tc.moveTo(-h+sz*.2,-h+sz*.2);tc.lineTo(h-sz*.2,h-sz*.2);tc.moveTo(h-sz*.2,-h+sz*.2);tc.lineTo(-h+sz*.2,h-sz*.2);tc.stroke()}
  else if(i===9){tc.fillRect(-h+sz*.14,-h+sz*.2,sz*.72,sz*.26);tc.fillStyle="#000";tc.fillRect(-h+sz*.24,-h+sz*.27,sz*.14,sz*.12);tc.fillRect(h-sz*.38,-h+sz*.27,sz*.14,sz*.12);tc.fillStyle=sc;tc.fillRect(-h+sz*.22,h-sz*.32,sz*.56,sz*.12)}
  else if(i===10){tc.fillRect(-h+sz*.22,-h+sz*.22,sz*.16,sz*.22);tc.fillRect(h-sz*.38,-h+sz*.22,sz*.16,sz*.22);tc.fillRect(-h+sz*.2,h-sz*.36,sz*.12,sz*.12);tc.fillRect(h-sz*.32,h-sz*.36,sz*.12,sz*.12);tc.fillRect(-h+sz*.28,h-sz*.24,sz*.44,sz*.1)}
  else{tc.fillRect(-h+sz*.12,-h+sz*.2,sz*.76,sz*.22);tc.fillStyle="#000";tc.fillRect(-h+sz*.18,-h+sz*.24,sz*.24,sz*.14);tc.fillRect(h-sz*.42,-h+sz*.24,sz*.24,sz*.14);tc.fillStyle=sc;tc.fillRect(-h+sz*.28,h-sz*.3,sz*.44,sz*.1)}
  tc.restore();
}

function renderIcons(){
  const p=$("iconPreview").getContext("2d");p.clearRect(0,0,96,96);drawIcon(p,48,48,60,0,selIcon,pColor,sColor);
  const g=$("iconGrid");g.innerHTML="";
  for(let i=0;i<12;i++){
    const s=document.createElement("div");s.className="icon-slot"+(i===selIcon?" selected":"");
    const c=document.createElement("canvas");c.width=c.height=60;drawIcon(c.getContext("2d"),30,30,40,0,i,pColor,sColor);
    s.appendChild(c);s.onclick=()=>{selIcon=i;localStorage.setItem("highstrideIcon",i);renderIcons()};g.appendChild(s);
  }
}

function renderLB(){
  $("leaderboardList").innerHTML=loadJ("highstrideLeaderboard",defScores).map((e,i)=>`<li><span>#${i+1} ${e.name}</span><span>${e.score}</span></li>`).join("");
}

function renderOnline(q){
  const t=(q||"").trim().toLowerCase(),list=$("onlineLevelList");list.innerHTML="";
  const lvls=loadJ("highstrideOnlineLevels",defLevels).filter(l=>!t||l.name.toLowerCase().includes(t)||l.author.toLowerCase().includes(t));
  if(!lvls.length){list.innerHTML='<div style="text-align:center;padding:24px;font-weight:700">No levels found.</div>';return}
  lvls.forEach(l=>{
    const r=document.createElement("div");r.className="level-row";
    r.innerHTML=`<div><div class="level-name">${l.name}</div><div class="level-meta">By ${l.author} • ${l.objects.length} objects</div></div>`;
    const b=document.createElement("button");b.className="mini-btn";b.textContent="Play";b.onclick=()=>{retTo="search";startCustom(l)};
    r.appendChild(b);list.appendChild(r);
  });
}

function startEndless(){
  hideAll();activeMode="endless";activeCustomLevel=null;retTo="menu";x=canvas.width*.25;y=groundY-size-120;X_Vel=0;Y_Vel=4.5;cubeAngle=0;isGrounded=isPointerDown=false;score=scoreTimer=0;spawnTimer=1400;obstacles=[];
  $("scoreVal").textContent="0";$("hud").classList.remove("hidden");$("quitPlayBtn").classList.remove("hidden");gameState="playing";
}

function startCustom(lvl){
  hideAll();activeMode="custom";activeCustomLevel=lvl;x=canvas.width*.2;y=groundY-size-120;X_Vel=0;Y_Vel=4.5;cubeAngle=0;isGrounded=isPointerDown=false;score=scoreTimer=0;
  obstacles=lvl.objects.map(o=>{
    const ox=canvas.width*.35+o.col*baseGrid,hB=o.type==="pillar"?2:1,oy=groundY-(o.row+hB)*baseGrid;
    if(o.type==="block")return{type:"customBlock",x:ox,y:oy,w:baseGrid,h:baseGrid};
    if(o.type==="pillar")return{type:"customBlock",x:ox,y:oy,w:baseGrid,h:baseGrid*2};
    if(o.type==="spike")return{type:"singleSpike",x:ox+3,y:oy+6,w:baseGrid-6,h:baseGrid-6};
    return{type:"spikeBlock",x:ox,y:oy,w:baseGrid,h:baseGrid,spikeLen:18};
  });
  $("scoreVal").textContent="0";$("hud").classList.remove("hidden");$("quitPlayBtn").classList.remove("hidden");gameState="playing";
}

function endGame(){
  gameState="gameover";isPointerDown=false;
  if(activeMode==="endless"&&score>0){const b=loadJ("highstrideLeaderboard",defScores);b.push({name:"You",score});b.sort((a,c)=>c.score-a.score);localStorage.setItem("highstrideLeaderboard",JSON.stringify(b.slice(0,8)))}
  $("finalScore").textContent=score;$("hud").classList.add("hidden");$("quitPlayBtn").classList.add("hidden");$("gameOverMenu").classList.remove("hidden");
}

function setEdMode(m){
  edMode=m;["Build","Edit","Delete"].forEach(n=>{const k=n.toLowerCase();$("tab"+n).classList.toggle("active",m===k);$("panel"+n).classList.toggle("hidden",m!==k)});
  setStat(m==="build"?"BUILD: click to place. WASD / Arrows to pan.":m==="edit"?"EDIT: click object to select.":"DELETE: click object to remove.");
}
const openEditor=()=>{hideAll();["editorTopBar","editorLeftBar","editorRightBar","editorBottomDock","editorStatus"].forEach(id=>$(id).classList.remove("hidden"));setEdMode(edMode);gameState="editor"};
const openSearch=()=>{hideAll();$("levelSearchInput").value="";renderOnline("");$("searchMenu").classList.remove("hidden");gameState="search"};
const mvSel=(dx,dy)=>{if(selIdx<0)return;pushUndo();const o=edObjs[selIdx];o.col=Math.max(0,+(o.col+dx).toFixed(2));o.row=Math.max(0,+(o.row+dy).toFixed(2))};
const rotSel=d=>{if(selIdx<0)return;pushUndo();edObjs[selIdx].rot=((edObjs[selIdx].rot||0)+d)%360};
const delSel=()=>{if(selIdx<0)return;pushUndo();edObjs.splice(selIdx,1);selIdx=-1};
const playTest=()=>{retTo="editor";startCustom({name:$("levelNameInput").value.trim()||"My Level",author:"You",objects:edObjs.slice()})};

addEventListener("DOMContentLoaded",()=>{
  $("primaryColorPicker").value=pColor;$("secondaryColorPicker").value=sColor;
  $("primaryColorPicker").oninput=e=>{pColor=e.target.value;localStorage.setItem("highstridePrimary",pColor);renderIcons()};
  $("secondaryColorPicker").oninput=e=>{sColor=e.target.value;localStorage.setItem("highstrideSecondary",sColor);renderIcons()};
  $("playBtn").onclick=startEndless;$("retryBtn").onclick=()=>activeMode==="custom"&&activeCustomLevel?startCustom(activeCustomLevel):startEndless();$("menuBtn").onclick=showMenu;
  $("quitPlayBtn").onclick=()=>retTo==="editor"?openEditor():retTo==="search"?openSearch():showMenu();
  const openIcons=()=>{hideAll();renderIcons();$("iconMenu").classList.remove("hidden");gameState="icons"};
  $("iconBtn").onclick=$("settingsBtn").onclick=openIcons;$("iconBackBtn").onclick=showMenu;
  const openLB=()=>{hideAll();renderLB();$("leaderboardMenu").classList.remove("hidden");gameState="leaderboard"};
  $("leaderboardBtn").onclick=$("statsBtn").onclick=openLB;$("backBtn").onclick=showMenu;
  $("creatorBtn").onclick=()=>{hideAll();$("creatorHub").classList.remove("hidden");gameState="creator"};$("creatorBackBtn").onclick=showMenu;
  $("openCreateBtn").onclick=openEditor;$("openSearchBtn").onclick=openSearch;$("searchBackBtn").onclick=()=>{hideAll();$("creatorHub").classList.remove("hidden");gameState="creator"};
  $("levelSearchInput").oninput=e=>renderOnline(e.target.value);$("levelSearchBtn").onclick=()=>renderOnline($("levelSearchInput").value);
  $("tabBuild").onclick=()=>setEdMode("build");$("tabEdit").onclick=()=>setEdMode("edit");$("tabDelete").onclick=()=>setEdMode("delete");
  [["toolBlock","block"],["toolPillar","pillar"],["toolSpike","spike"],["toolSpikeBlock","spikeBlock"]].forEach(([id,t])=>$(id).onclick=()=>{edTool=t;["toolBlock","toolPillar","toolSpike","toolSpikeBlock"].forEach(b=>$(b).classList.toggle("active",b===id))});
  $("mvUp").onclick=()=>mvSel(0,1);$("mvDown").onclick=()=>mvSel(0,-1);$("mvLeft").onclick=()=>mvSel(-1,0);$("mvRight").onclick=()=>mvSel(1,0);
  $("mvUpSmall").onclick=()=>mvSel(0,.25);$("mvDownSmall").onclick=()=>mvSel(0,-.25);$("mvLeftSmall").onclick=()=>mvSel(-.25,0);$("mvRightSmall").onclick=()=>mvSel(.25,0);
  $("rotLeft").onclick=()=>rotSel(-90);$("rotRight").onclick=()=>rotSel(90);$("flipH").onclick=$("flipV").onclick=()=>rotSel(180);
  $("edUndoBtn").onclick=()=>{if(!undoS.length)return;redoS.push(JSON.stringify(edObjs));edObjs=JSON.parse(undoS.pop());selIdx=-1};
  $("edRedoBtn").onclick=()=>{if(!redoS.length)return;undoS.push(JSON.stringify(edObjs));edObjs=JSON.parse(redoS.pop());selIdx=-1};
  $("edTrashSelBtn").onclick=$("delSelectedBtn").onclick=delSel;
  $("editorClearBtn").onclick=()=>{if(!edObjs.length)return;pushUndo();edObjs=[];selIdx=-1};
  $("delStartPosBtn").onclick=()=>setStat("No start positions placed.");
  $("edSlider").oninput=e=>edCamX=+e.target.value;
  $("edZoomInBtn").onclick=()=>edZoom=Math.min(1.6,edZoom+.15);$("edZoomOutBtn").onclick=()=>edZoom=Math.max(.6,edZoom-.15);
  $("edCopyBtn").onclick=()=>{if(selIdx>=0)clipObj={...edObjs[selIdx]}};
  $("edPasteBtn").onclick=()=>{if(!clipObj)return;pushUndo();edObjs.push({...clipObj,col:clipObj.col+1});selIdx=edObjs.length-1};
  $("edDupBtn").onclick=()=>{if(selIdx<0)return;pushUndo();edObjs.push({...edObjs[selIdx],col:edObjs[selIdx].col+1});selIdx=edObjs.length-1};
  $("edDeselectBtn").onclick=()=>selIdx=-1;$("edEditObjBtn").onclick=()=>setEdMode("edit");$("edEditGrpBtn").onclick=()=>setStat("Group 0 selected.");
  $("edLayerPrev").onclick=()=>{curLayer=Math.max(0,curLayer-1);$("edLayerLabel").textContent=curLayer};$("edLayerNext").onclick=()=>{curLayer++;$("edLayerLabel").textContent=curLayer};
  $("togSwipe").onclick=e=>{swipeOn=!swipeOn;e.currentTarget.classList.toggle("active",swipeOn)};
  $("togRotate").onclick=e=>{rotOn=!rotOn;e.currentTarget.classList.toggle("active",rotOn)};
  $("togFreeMove").onclick=e=>{freeOn=!freeOn;e.currentTarget.classList.toggle("active",freeOn)};
  $("togSnap").onclick=e=>{snapOn=!snapOn;e.currentTarget.classList.toggle("active",snapOn)};
  $("editorBackBtn").onclick=()=>{hideAll();$("creatorHub").classList.remove("hidden");gameState="creator"};
  $("editorTestTopBtn").onclick=$("edPlaytestLeftBtn").onclick=playTest;
  $("editorShareBtn").onclick=()=>{
    const n=$("levelNameInput").value.trim()||"Untitled";
    if(!edObjs.length){setStat("Place at least 1 object first!");return}
    const lvls=loadJ("highstrideOnlineLevels",defLevels);lvls.unshift({id:"lvl_"+Date.now(),name:n,author:"You",objects:edObjs.slice()});
    localStorage.setItem("highstrideOnlineLevels",JSON.stringify(lvls));setStat(`Shared "${n}"!`);
  };
});

addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

function edInteract(cx,cy){
  const r=canvas.getBoundingClientRect(),mx=cx-r.left,my=cy-r.top,gy=edGroundY(),cell=baseGrid*edZoom;
  if(my<56||my>canvas.height-dockH)return;
  const rc=(mx+edCamX)/cell,rr=(gy-my)/cell;
  const col=snapOn?Math.floor(rc):+(rc-.5).toFixed(2),row=snapOn?Math.floor(rr):+(rr-.5).toFixed(2);
  if(col<0||row<0)return;
  const hi=edObjs.findIndex(o=>rc>=o.col&&rc<=o.col+1&&rr>=o.row&&rr<=o.row+(o.type==="pillar"?2:1));
  if(edMode==="build"){if(hi!==-1){selIdx=hi;return}pushUndo();edObjs.push({type:edTool,col,row,rot:0,layer:curLayer});selIdx=edObjs.length-1}
  else if(edMode==="edit"){selIdx=hi;if(selIdx!==-1&&rotOn)rotSel(90)}
  else if(edMode==="delete"&&hi!==-1){pushUndo();edObjs.splice(hi,1);if(selIdx===hi)selIdx=-1}
}

canvas.addEventListener("pointerdown",e=>{
  if(gameState==="playing"){isPointerDown=true;if(isGrounded){Y_Vel=jumpPower;isGrounded=false}}
  else if(gameState==="editor"){dragEd=true;edInteract(e.clientX,e.clientY)}
});
canvas.addEventListener("pointermove",e=>{
  if(gameState!=="editor"||!dragEd)return;
  if(swipeOn&&(edMode==="build"||edMode==="delete"))edInteract(e.clientX,e.clientY);
  else if(freeOn&&edMode==="edit"&&selIdx>=0){
    const r=canvas.getBoundingClientRect(),cell=baseGrid*edZoom,c=Math.max(0,+((e.clientX-r.left+edCamX)/cell-.5).toFixed(2)),rw=Math.max(0,+((edGroundY()-(e.clientY-r.top))/cell-.5).toFixed(2));
    edObjs[selIdx].col=snapOn?Math.round(c):c;edObjs[selIdx].row=snapOn?Math.round(rw):rw;
  }
});
addEventListener("pointerup",()=>{isPointerDown=dragEd=false});

function spawnObs(){
  const sx=canvas.width+60,p=Math.floor(Math.random()*4);
  if(p===0)obstacles.push({type:"doubleSpike",x:sx,y:groundY-36,w:72,h:36});
  else if(p===1)obstacles.push({type:"staircase",x:sx,w:448,pillars:[{ox:0,w:48,h:68},{ox:200,w:48,h:136},{ox:400,w:48,h:204}]});
  else if(p===2)obstacles.push({type:"spikeBlock",x:sx,y:groundY-210,w:76,h:76,spikeLen:30});
  else obstacles.push({type:"singleSpike",x:sx,y:groundY-38,w:38,h:38});
}

function drawTri(x1,y1,x2,y2,x3,y3){
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x3,y3);ctx.closePath();
  const g=ctx.createLinearGradient(x1,y1,x3,y3);g.addColorStop(0,"#000");g.addColorStop(1,"#1e083b");
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle="#fff";ctx.stroke();
}

function drawPillar(px,py,pw,ph,orb){
  const g=ctx.createLinearGradient(px,py,px,py+ph);g.addColorStop(0,"#090414");g.addColorStop(1,"#321469");
  ctx.fillStyle=g;ctx.fillRect(px,py,pw,ph);ctx.strokeStyle="rgba(180,130,255,.5)";ctx.lineWidth=1.5;
  for(let gy=py+20;gy<py+ph;gy+=20){ctx.beginPath();ctx.moveTo(px,gy);ctx.lineTo(px+pw,gy);ctx.stroke()}
  ctx.beginPath();ctx.moveTo(px+pw/2,py);ctx.lineTo(px+pw/2,py+ph);ctx.stroke();
  ctx.strokeStyle="#fff";ctx.lineWidth=2.5;ctx.strokeRect(px,py,pw,ph);
  if(orb){ctx.strokeStyle="#111";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px+pw/2,py);ctx.lineTo(px+pw/2,py-38);ctx.stroke();ctx.beginPath();ctx.arc(px+pw/2,py-46,13,0,7);ctx.fillStyle="#b8ff9e";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle="#fff";ctx.stroke()}
}

function drawObs(o){
  if(o.type==="customBlock")drawPillar(o.x,o.y,o.w,o.h,false);
  else if(o.type==="singleSpike")drawTri(o.x,o.y+o.h,o.x+o.w/2,o.y,o.x+o.w,o.y+o.h);
  else if(o.type==="doubleSpike"){drawTri(o.x,o.y+o.h,o.x+o.w*.25,o.y,o.x+o.w*.5,o.y+o.h);drawTri(o.x+o.w*.5,o.y+o.h,o.x+o.w*.75,o.y,o.x+o.w,o.y+o.h)}
  else if(o.type==="staircase")o.pillars.forEach((p,i)=>drawPillar(o.x+p.ox,groundY-p.h,p.w,p.h,i===o.pillars.length-1));
  else if(o.type==="spikeBlock"){
    const s=o.spikeLen,h=o.w/2;
    drawTri(o.x,o.y,o.x+h/2,o.y-s,o.x+h,o.y);drawTri(o.x+h,o.y,o.x+h*1.5,o.y-s,o.x+o.w,o.y);
    drawTri(o.x,o.y+o.h,o.x+h/2,o.y+o.h+s,o.x+h,o.y+o.h);drawTri(o.x+h,o.y+o.h,o.x+h*1.5,o.y+o.h+s,o.x+o.w,o.y+o.h);
    drawTri(o.x,o.y,o.x-s,o.y+h/2,o.x,o.y+h);drawTri(o.x,o.y+h,o.x-s,o.y+h*1.5,o.x,o.y+o.h);
    drawTri(o.x+o.w,o.y,o.x+o.w+s,o.y+h/2,o.x+o.w,o.y+h);drawTri(o.x+o.w,o.y+h,o.x+o.w+s,o.y+h*1.5,o.x+o.w,o.y+o.h);
    ctx.fillStyle="#082917";ctx.fillRect(o.x,o.y,o.w,o.h);ctx.strokeStyle="#18c964";ctx.lineWidth=2;
    for(let i=1;i<4;i++){const d=i*o.w/4;ctx.beginPath();ctx.moveTo(o.x+d,o.y);ctx.lineTo(o.x+d,o.y+o.h);ctx.moveTo(o.x,o.y+d);ctx.lineTo(o.x+o.w,o.y+d);ctx.stroke()}
    ctx.strokeStyle="#fff";ctx.lineWidth=3;ctx.strokeRect(o.x,o.y,o.w,o.h);
  }
}

const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;

function animate(now){
  if(!lastTime)lastTime=now;const dt=Math.min(now-lastTime,50);lastTime=now;
  const g=ctx.createLinearGradient(0,0,0,canvas.height),blue=gameState==="menu"||gameState==="editor";
  g.addColorStop(0,blue?"#0082d6":"#240b63");g.addColorStop(1,blue?"#0069b8":"#4519a8");
  ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle=blue?"rgba(0,60,120,.35)":"rgba(180,120,255,.14)";ctx.fillStyle=blue?"rgba(0,75,145,.25)":"transparent";ctx.lineWidth=3;
  for(let gx=-(bgOffset%160)-160;gx<canvas.width+160;gx+=160){ctx.fillRect(gx+12,40,120,120);ctx.strokeRect(gx+12,40,120,120);ctx.fillRect(gx+24,190,96,96);ctx.strokeRect(gx+24,190,96,96);ctx.fillRect(gx+10,320,140,140);ctx.strokeRect(gx+10,320,140,140)}

  if(gameState==="menu")bgOffset+=scrollSpeed*.45;
  else if(gameState==="editor"){
    if(keys.d||keys.arrowright){edCamX=Math.min(2000,edCamX+8);$("edSlider").value=edCamX}
    if(keys.a||keys.arrowleft){edCamX=Math.max(0,edCamX-8);$("edSlider").value=edCamX}
    if(keys.w||keys.arrowup)edCamY=Math.min(900,edCamY+8);
    if(keys.s||keys.arrowdown)edCamY=Math.max(0,edCamY-8);
    const cell=baseGrid*edZoom,gy=edGroundY(),sc=Math.floor(edCamX/cell),vc=Math.ceil(canvas.width/cell)+2;
    ctx.strokeStyle="rgba(0,0,0,.28)";ctx.lineWidth=1;
    for(let c=sc;c<sc+vc;c++){const gx=c*cell-edCamX;ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,canvas.height-dockH);ctx.stroke()}
    for(let yp=gy;yp>0;yp-=cell){ctx.beginPath();ctx.moveTo(0,yp);ctx.lineTo(canvas.width,yp);ctx.stroke()}
    for(let yp=gy+cell;yp<canvas.height-dockH;yp+=cell){ctx.beginPath();ctx.moveTo(0,yp);ctx.lineTo(canvas.width,yp);ctx.stroke()}
    if(gy<canvas.height-dockH){ctx.fillStyle="#005a9e";ctx.fillRect(0,gy,canvas.width,canvas.height-gy);ctx.strokeStyle="#7ce0ff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(canvas.width,gy);ctx.stroke()}
    edObjs.forEach((o,i)=>{
      const hR=o.type==="pillar"?2:1,ox=o.col*cell-edCamX,oy=gy-(o.row+hR)*cell,ow=cell,oh=cell*hR;
      if(ox+ow<-40||ox>canvas.width+40||oy+oh<-40||oy>canvas.height-dockH+40)return;
      ctx.save();ctx.translate(ox+ow/2,oy+oh/2);ctx.rotate(((o.rot||0)*Math.PI)/180);
      if(o.type==="block"||o.type==="pillar")drawPillar(-ow/2,-oh/2,ow,oh,false);
      else if(o.type==="spike")drawTri(-ow/2+3,oh/2-2,0,-oh/2+6,ow/2-3,oh/2-2);
      else drawObs({type:"spikeBlock",x:-ow/2,y:-oh/2,w:ow,h:oh,spikeLen:Math.round(16*edZoom)});
      if(i===selIdx){ctx.strokeStyle="#8dff3b";ctx.lineWidth=4;ctx.strokeRect(-ow/2-2,-oh/2-2,ow+4,oh+4)}
      ctx.restore();
    });
  }

  if(gameState==="playing"){
    bgOffset+=scrollSpeed*.5;scoreTimer+=dt;
    if(scoreTimer>=1500){scoreTimer-=1500;score++;$("scoreVal").textContent=score}
    if(activeMode==="endless"){spawnTimer-=dt;if(spawnTimer<=0){spawnObs();spawnTimer=4200+Math.random()*1400}}
    if(keys.a||keys.arrowleft)X_Vel-=accel;if(keys.d||keys.arrowright)X_Vel+=accel;
    X_Vel=Math.max(-maxSpeed,Math.min(maxSpeed,X_Vel*friction));if(Math.abs(X_Vel)<.05)X_Vel=0;
    x=Math.max(0,Math.min(canvas.width-size,x+X_Vel));
    if((keys.w||keys.arrowup||keys[" "]||isPointerDown)&&isGrounded){Y_Vel=jumpPower;isGrounded=false}
    Y_Vel+=.01*dt;y+=Y_Vel;isGrounded=false;
    if(y+size>=groundY){y=groundY-size;Y_Vel=0;isGrounded=true}
    const bo=12,bs=size-24;
    for(let i=obstacles.length-1;i>=0;i--){
      const o=obstacles[i];o.x-=scrollSpeed;
      if(o.type==="staircase")o.pillars.forEach(p=>{const px=o.x+p.ox,py=groundY-p.h;if(hit(x,y,size,size,px,py,p.w,p.h)){if(y+size-Y_Vel<=py+18&&Y_Vel>=0){y=py-size;Y_Vel=0;isGrounded=true}else if(hit(x+bo,y+bo,bs,bs,px,py,p.w,p.h))endGame()}});
      else if(o.type==="customBlock"){if(hit(x,y,size,size,o.x,o.y,o.w,o.h)){if(y+size-Y_Vel<=o.y+18&&Y_Vel>=0){y=o.y-size;Y_Vel=0;isGrounded=true}else if(hit(x+bo,y+bo,bs,bs,o.x,o.y,o.w,o.h))endGame()}}
      else if(o.type==="singleSpike"||o.type==="doubleSpike"){if(hit(x,y,size,size,o.x,o.y,o.w,o.h))endGame()}
      else if(o.type==="spikeBlock"){const s=o.spikeLen;if(hit(x+bo,y+bo,bs,bs,o.x,o.y,o.w,o.h)||hit(x,y,size,size,o.x,o.y-s,o.w,s)||hit(x,y,size,size,o.x,o.y+o.h,o.w,s)||hit(x,y,size,size,o.x-s,o.y,s,o.h)||hit(x,y,size,size,o.x+o.w,o.y,s,o.h))endGame()}
      if(o.x+(o.w||40)+120<0)obstacles.splice(i,1);
    }
    cubeAngle=isGrounded?Math.round(cubeAngle/(Math.PI/2))*(Math.PI/2):cubeAngle+.008*dt;
  }

  if(gameState!=="editor"){ctx.fillStyle=gameState==="menu"?"#005a9e":"#160740";ctx.fillRect(0,groundY,canvas.width,groundH);ctx.strokeStyle=gameState==="menu"?"#7ce0ff":"#8a5cff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,groundY);ctx.lineTo(canvas.width,groundY);ctx.stroke()}
  if(gameState==="playing"||gameState==="gameover"){obstacles.forEach(drawObs);drawIcon(ctx,x+size/2,y+size/2,size,cubeAngle,selIcon,pColor,sColor)}
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
