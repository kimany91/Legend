// Un joueur qui suit les flèches doit toujours finir le donjon, même après sabotage (clés perdues, monstres hors de la salle).
// Usage : node tests/dungeon.test.js [dossier assets] [nb de graines] [première graine] (demande Playwright)
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(), p=await (await b.newContext({viewport:{width:412,height:915}})).newPage(); let ne=0; p.on('pageerror',e=>{ if(ne++<5)console.log(e.stack.split('\n').slice(0,4).join('|'))});
await p.goto('file://'+(process.argv[2]||require('path').join(__dirname,'../app/src/main/assets'))+'/index.html'); await p.waitForTimeout(300);
const r=await p.evaluate(([N,S0])=>{ window.requestAnimationFrame=()=>0; const out=[],st={donjons:0,finis:0,cadeaux:0,sab:0,salles:0}; let sd=1; const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
for(let s=S0;s<S0+N;s++)for(const sab of [0,1]){ G.newGame(s*7919); const w=G.world, L=[0,1,2,3]; for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)for(const q of w.region(x,y).pois)if(q.type==='dungeon'&&q.n>3&&L.length<6)L.push(q.n);
 for(const n of L){ st.donjons++; G.S.sword=3; G.p.hp=G.S.maxHp=32; const q=w.dungeonPoi(n); G.enterDungeon(n); G.iris=null; let ok=false,step=0,log='';
  while(step++<90){ st.salles++; const r=G.room,D=w.dun[n]; let t=0; G.p.hp=32;
   if(sab&&R()<.3){ const e=G.ents.find(e=>!e.d.invuln&&!e.dead); if(e&&!e.d.boss){ st.sab++; if(R()<.5){e.x=-30;e.y=-30;}else{e.x=8;e.y=8;} } }
   while((!G.clear||G.mode!=='play'||G.bdie)&&t<120){ t+=1/30; G.p.hp=32; G.p.inv=1; if(DP.Z&&!DP.Z.done&&t>3)DP.Z.t=Math.max(DP.Z.t,419.9); if(G.mode==='get')IN.tap=true; if(G.mode==='win')break; if(G.mode==='play'&&R()<.1){const e=G.ents.find(e=>e.hittable&&!e.d.invuln&&e.x>0&&e.x>14); if(e)hitEnemy(e,e.d.boss?20:3,R()*6.28,{heavy:true});} G.update(1/30); }
   if(t>=120){ log='salle jamais finie '+r.type+' '+G.mode+' '+G.ents.map(e=>e.d.spr+(e.x|0)+','+(e.y|0)+e.st+e.hp).join('/'); break; }
   if(r.type==='boss'){ ok=true; break; }
   for(let i=0;i<4;i++){ const o=G.props.find(o=>o.k==='chest'&&!o.open)||G.drops.find(d=>d.k==='key'&&!d.gone); if(!o)break; G.p.warp(o.x,o.y); for(let j=0;j<40;j++){ if(G.mode==='get')IN.tap=true; G.update(1/30);} for(let j=0;j<90&&G.mode!=='play';j++){IN.tap=true;G.update(1/30);} }
   if(sab&&R()<.25){ st.sab++; if(R()<.5)G.S.bk[n]=0; else G.S.keys[n]=0; if(R()<.4){ const b=[...D.rooms.values()].find(r=>r.type==='bkey'); G.S.f['tk:'+DUN.id(n,b)]=1; G.S.bk[n]=0; } }
   DUN.dir=null; for(let j=0;j<240&&!DUN.dir;j++){IN.tap=G.mode==="get";G.update(1/30);} if(G.props.some(o=>o.gift)){ st.cadeaux++; const o=G.props.find(o=>o.gift); if(!o.open){G.p.warp(o.x,o.y); for(let j=0;j<200;j++){IN.tap=G.mode==='get';G.update(1/30);} } }
   const d=DUN.dir; if(!d){ log='pas de flèche dans '+r.type+' '+JSON.stringify(G.S.keys)+JSON.stringify(G.S.bk)+G.mode+JSON.stringify([G.clear,G.room.lock,!!G.iris,G.props.map(o=>o.k+(o.open?'o':'')),G.drops.map(d=>d.k)]); break; } G.p.warp(DOORPOS[d][0]*16+8-DIRS[d][0]*14,DOORPOS[d][1]*16+8-DIRS[d][1]*14); G.tryDoor(d); if(r.doors[d]!=='open'){ log='porte refusée '+d+' '+r.doors[d]+' clés '+G.S.keys[n]+' gc '+G.S.bk[n]; if(sab){ G.setRoom(genDunRoom(w,n,r.x,r.y,G.S.f)); G.mode='play'; continue;} break; }
   IN.vx=IN.vy=0; G.slide(d,genDunRoom(w,n,r.x+DIRS[d][0],r.y+DIRS[d][1],G.S.f)); for(let j=0;j<30&&G.mode==='slide';j++)G.update(1/30); }
  if(ok)st.finis++; else out.push([s,n,'sabotage='+sab,'étape '+step,log].join(' ')); G.boss=null;G.bdie=null;G.mode='play'; } }
 return {st,out:out.slice(0,14)}; },[+process.argv[3]||3,+process.argv[4]||1]);
console.log(JSON.stringify(r.st)); console.log(r.out.join('\n')); await b.close(); if (r.st.finis!==r.st.donjons) process.exit(1); })();
