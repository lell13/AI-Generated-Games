/* Simulation has no DOM dependencies. Seeded randomness and save validation support reproducible campaigns. */
const Campaign = (()=>{
 const A=typeof module!=='undefined'?require('./data.js'):ATLAS;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const yr=s=>1444+Math.floor((s.month+10)/12), mo=s=>(s.month+10)%12;
 const date=s=>`${months[mo(s)]} ${yr(s)}`;
 function rand(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;}
 const owned=(s,id)=>s.p.filter(p=>p.owner===id);
 const troops=(s,id)=>s.armies.filter(a=>a.owner===id).reduce((n,a)=>n+a.men,0);
 const war=(s,a,b)=>s.wars.find(w=>(w.a===a&&w.b===b)||(w.a===b&&w.b===a));
 const enemies=(s,id)=>s.wars.filter(w=>w.a===id||w.b===id).map(w=>w.a===id?w.b:w.a);
 const log=(s,t)=>{s.log.unshift({date:date(s),text:t});s.log=s.log.slice(0,100);};
 const name=(s,id)=>s.n[id]?.name||id;
 function make(player='FRA',seed=1444){
  const s={version:2,player,seed,month:0,n:{},p:[],armies:[],wars:[],nextArmy:1,nextWar:1,log:[],events:[],seen:[],completed:[],finished:false};
  A.nations.forEach(([id,n,color,religion,dynasty])=>s.n[id]={id,name:n,color,religion,dynasty,gold:120,manpower:15,stability:1,prestige:10,infamy:0,inflation:0,exhaustion:0,legitimacy:80,tech:{land:3,trade:3,government:3},rp:0,focus:'land',mint:.30,maintenance:1,central:0,policyAt:-120,idea:'',relations:{},allies:[],truce:{},loans:[],merchants:[],capital:-1});
  s.p=A.provinces.map(p=>({...p,controller:p.owner,fort:p.name==='Constantinople'?3:1,core:p.owner,claims:[],nationalism:0,buildings:[],queue:null,siege:0,sieger:null}));
  const caps={FRA:'Paris',ENG:'London',CAS:'Toledo',ARA:'Zaragoza',POR:'Lisbon',AUS:'Vienna',BYZ:'Constantinople',OTT:'Edirne',POL:'Kraków',LIT:'Vilnius',MAM:'Cairo',VEN:'Venice',DEN:'Copenhagen',SWE:'Stockholm',MOS:'Moscow',BUR:'Dijon',NOV:'Novgorod',PAL:'Heidelberg',TEU:'Königsberg'};
  Object.values(s.n).forEach(c=>{const pp=owned(s,c.id);c.capital=pp.find(p=>p.name===caps[c.id])?.id??pp[0]?.id??-1; c.gold=100+pp.length*12;c.manpower=10+pp.length*3;if(pp.length)s.armies.push({id:s.nextArmy++,owner:c.id,province:c.capital,men:Math.min(22,4+pp.length*1.7),morale:1,path:[],eta:0});});
  for(const p of s.p)if(['Bordeaux','Normandy'].includes(p.name)){p.core='FRA';p.nationalism=600;}
  if(!s.n[player]||!owned(s,player).length)throw Error('Invalid starting country');
  if(player==='FRA'){s.n.FRA.relations.ENG=-80;} if(player==='BYZ'){s.n.OTT.relations.BYZ=-80;}
  log(s,`The crown of ${name(s,player)} begins its campaign. Select an army to issue orders.`);return s;
 }
 function budget(s,id){const c=s.n[id],pp=owned(s,id),held=pp.filter(p=>p.controller===id);
  const tax=held.reduce((n,p)=>n+p.tax*(p.core===id?1:.55)*(p.buildings.includes('workshop')?1.3:1),0)*(1+c.stability*.06+c.central*.025);
  const production=held.reduce((n,p)=>n+p.tax*(p.good==='gold'?1.1:.45),0)*(1+c.tech.trade*.025);
  const trade=c.merchants.length*(2+c.tech.trade*.2)*(c.idea==='trade'?1.3:1);
  const fatigue=Math.max(.5,1-c.exhaustion*.025),gross=(tax+production)/12*fatigue+trade, upkeep=troops(s,id)*.055*(.35+c.maintenance*.65)*(c.idea==='drill'?.9:1)+c.loans.length*.42;
  return {tax,production,trade,gross,upkeep,net:gross*c.mint-upkeep,research:gross*(1-c.mint),annual:tax*.9*fatigue};
 }
 function objectives(s){const c=s.n[s.player],hold=names=>names.every(n=>s.p.some(p=>p.name===n&&p.owner===s.player&&p.controller===s.player));
  const national={FRA:['End the continental dispute','Own and control Normandy, Bordeaux and Calais.',hold(['Normandy','Bordeaux','Calais'])],OTT:['Master of the straits','Own and control Constantinople, Athens and Morea.',hold(['Constantinople','Athens','Morea'])],BYZ:['A Roman restoration','Own and control Constantinople, Edirne, Athens and Morea.',hold(['Constantinople','Edirne','Athens','Morea'])],POR:['A merchant crown','Establish merchants in all five centres of trade.',c.merchants.length===5],CAS:['Unite the Iberian crowns','Own and control Toledo, Granada, Zaragoza and Barcelona.',hold(['Toledo','Granada','Zaragoza','Barcelona'])],ENG:['A united island','Own and control London, York and Edinburgh.',hold(['London','York','Edinburgh'])],MOS:['Unite the Russian lands','Own and control Moscow, Novgorod, Tver and Ryazan.',hold(['Moscow','Novgorod','Tver','Ryazan'])],MAM:['Protect the Levant','Control Cairo, Alexandria, Damascus and Aleppo; reach land technology 10.',hold(['Cairo','Alexandria','Damascus','Aleppo'])&&c.tech.land>=10]};
  const start=A.provinces.filter(p=>p.owner===s.player).length,n=national[s.player]||['A rising regional power','Own at least two more provinces than at the start.',owned(s,s.player).length>=start+2];
  return [{id:'national',title:n[0],text:n[1],ready:n[2],reward:100},{id:'treasury',title:'A solvent crown',text:'Hold 500 ducats, no loans and at least +1 stability.',ready:c.gold>=500&&!c.loans.length&&c.stability>=1,reward:60},{id:'institutions',title:'An enduring state',text:'Reach government technology 10 and centralisation 3.',ready:c.tech.government>=10&&c.central>=3,reward:80},{id:'diplomacy',title:'A web of influence',text:'Maintain three alliances and keep infamy below 5.',ready:c.allies.length>=3&&c.infamy<5,reward:60}].map(o=>({...o,claimed:(s.completed||[]).includes(o.id)}));
 }
 function alive(s,id){return owned(s,id).length>0;}
 function pass(s,id,p){return p.owner===id||!!war(s,id,p.owner)||s.n[id].allies.includes(p.owner);}
 function route(s,id,from,to){const queue=[[from]],seen=new Set([from]);while(queue.length){const path=queue.shift(),last=path.at(-1);if(last===to)return path.slice(1);for(const next of (s.p[last].adj||[])){if(!seen.has(next)&&pass(s,id,s.p[next])){seen.add(next);queue.push([...path,next]);}}}return null;}
 function pay(s,id,cost){const c=s.n[id];const actual=cost*(1+c.inflation/100);if(c.gold<actual)throw Error(`Requires ${actual.toFixed(0)} ducats. Adjust minting or wait for annual taxes.`);c.gold-=actual;}
 function declare(s,a,b){if(a===b||!alive(s,a)||!alive(s,b))throw Error('Select another living country.');if(war(s,a,b))throw Error('Already at war.');if(s.n[a].allies.includes(b))throw Error('Break the alliance before declaring war.');if((s.n[a].truce[b]||0)>s.month)throw Error('The five-year truce is still in force.');
  const cb=s.p.some(p=>p.owner===b&&(p.core===a||p.claims.includes(a)));s.n[a].stability=clamp(s.n[a].stability-(cb?0:2),-3,3);s.n[a].infamy+=cb?1:4;
  s.n[a].relations[b]=-100;s.n[b].relations[a]=-100;
  const w={id:s.nextWar++,a,b,start:s.month,battles:0};s.wars.push(w);log(s,`${name(s,a)} declares war on ${name(s,b)}${cb?' with a territorial claim':' without a casus belli'}.`);return w;
 }
 function score(s,w,id){const pa=owned(s,w.a),pb=owned(s,w.b);const av=pa.reduce((n,p)=>n+p.tax,0)||1,bv=pb.reduce((n,p)=>n+p.tax,0)||1;
  let v=pb.filter(p=>p.controller===w.a).reduce((n,p)=>n+p.tax,0)/bv*80-pa.filter(p=>p.controller===w.b).reduce((n,p)=>n+p.tax,0)/av*80+w.battles;
  if(pb.length&&pb.every(p=>p.controller===w.a))v=100;if(pa.length&&pa.every(p=>p.controller===w.b))v=-100;return clamp(Math.round(id===w.a?v:-v),-100,100);
 }
 function peace(s,w,id,mode='white',province=null){const foe=w.a===id?w.b:w.a,ws=score(s,w,id),duration=s.month-w.start;
  if(mode==='cede'){const p=s.p[province];if(!p||p.owner!==foe||p.controller!==id)throw Error('Select an occupied enemy province.');if(ws<25)throw Error('Need at least 25 war score to demand territory.');p.owner=id;p.controller=id;p.nationalism=180;p.siege=0;p.sieger=null;s.n[id].infamy+=p.core===id?0:4;s.n[id].prestige+=8;log(s,`${name(s,foe)} cedes ${p.name} to ${name(s,id)} in the peace treaty.`);}
  else if(mode==='tribute'){if(ws<15)throw Error('Need 15 war score for tribute.');const cash=Math.min(75,s.n[foe].gold);s.n[foe].gold-=cash;s.n[id].gold+=cash;log(s,`${name(s,foe)} pays ${cash.toFixed(0)} ducats for peace.`);}
  else if(mode==='concede'){const loss=s.p.find(p=>p.owner===id&&p.controller===foe);if(loss){loss.owner=foe;loss.nationalism=180;}else{const cash=Math.min(50,s.n[id].gold);s.n[id].gold-=cash;s.n[foe].gold+=cash;}log(s,`${name(s,id)} concedes defeat to ${name(s,foe)}.`);}
  else if(Math.abs(ws)>15&&duration<36)throw Error('White peace rejected. The war must be balanced or last three years.');
  s.wars=s.wars.filter(x=>x.id!==w.id&&alive(s,x.a)&&alive(s,x.b));s.n[id].truce[foe]=s.month+60;s.n[foe].truce[id]=s.month+60;
  for(const p of s.p){if(!alive(s,p.controller)){p.controller=p.owner;p.siege=0;p.sieger=null;}}
  s.p.forEach(p=>{if([id,foe].includes(p.owner)&&[id,foe].includes(p.controller)){p.controller=p.owner;p.siege=0;p.sieger=null;}});
  for(const c of [id,foe]){if(!alive(s,c)){s.armies=s.armies.filter(a=>a.owner!==c);log(s,`${name(s,c)} ceases to exist as an independent state.`);}else{if(s.p[s.n[c].capital]?.owner!==c)s.n[c].capital=owned(s,c)[0].id;s.armies.filter(a=>a.owner===c).forEach(a=>{a.path=[];if(!pass(s,c,s.p[a.province]))a.province=s.n[c].capital;});}}
  log(s,'Peace signed. A five-year truce begins.');
 }
 function command(s,type,arg={}){if(s.finished)throw Error('Campaign ended. Start a new campaign.');const id=s.player,c=s.n[id],p=s.p[arg.province];
  if(type==='objective'){const o=objectives(s).find(o=>o.id===arg.id);if(!o||!o.ready||o.claimed)throw Error('Complete the objective conditions first.');s.completed.push(o.id);c.gold+=o.reward;c.prestige+=15;log(s,`Objective fulfilled: ${o.title}. +${o.reward} ducats and +15 prestige.`);return;}
  if(type==='move'){const a=s.armies.find(a=>a.id===arg.army&&a.owner===id);if(!a)throw Error('Select one of your armies first.');if(!p)throw Error('Select a destination.');const path=route(s,id,a.province,p.id);if(!path)throw Error('No legal route. Declare war or obtain an alliance for access.');a.path=path;a.eta=path.length?1:0;return;}
  if(type==='declare'){declare(s,id,arg.target);return;}
  if(type==='peace'){const w=war(s,id,arg.target);if(!w)throw Error('No war with that country.');peace(s,w,id,arg.mode,arg.province);return;}
  if(type==='budget'){if(!Number.isFinite(+arg.mint)||!Number.isFinite(+arg.maintenance))throw Error('Budget values must be numbers.');c.mint=clamp(+arg.mint,0,1);c.maintenance=clamp(+arg.maintenance,.25,1);c.focus=['land','trade','government'].includes(arg.focus)?arg.focus:'land';return;}
  if(type==='merge'){const a=s.armies.find(a=>a.id===arg.army&&a.owner===id);if(!a)throw Error('Select your army.');const group=s.armies.filter(b=>b.owner===id&&b.province===a.province);if(group.length<2)throw Error('Move another army into the same province first.');if(group.reduce((v,b)=>v+b.men,0)>30)throw Error('Merged armies cannot exceed 30,000 men.');a.morale=group.reduce((v,b)=>v+b.morale*b.men,0)/group.reduce((v,b)=>v+b.men,0);a.men=group.reduce((v,b)=>v+b.men,0);a.path=[];s.armies=s.armies.filter(b=>!group.includes(b)||b===a);return;}
  if(type==='loan'){if(c.loans.length>=3)throw Error('Three loans already outstanding.');c.gold+=100;c.loans.push(s.month+60);log(s,'Borrowed 100 ducats at 5% annual interest, due in five years.');return;}
  if(type==='stability'){if(c.stability>=3)throw Error('Stability is already at its maximum.');pay(s,id,35+owned(s,id).length*2);c.stability++;return;}
  if(type==='centralise'){if(s.month-c.policyAt<120)throw Error('Domestic policy can change once every ten years.');if(c.central>=5)throw Error('Centralisation is at its maximum.');c.central++;c.policyAt=s.month;c.stability=clamp(c.stability-1,-3,3);log(s,'Centralisation increases tax efficiency at the cost of stability.');return;}
  if(type==='idea'){if(c.idea)throw Error('A national idea has already been adopted.');if(!['drill','trade','bank'].includes(arg.idea))throw Error('Unknown idea.');pay(s,id,50);c.idea=arg.idea;return;}
  if(type==='merchant'){if(!p||!['Venice','Flanders','Lisbon','Constantinople','Novgorod'].includes(p.name))throw Error('Select a centre of trade.');if(c.merchants.includes(p.id))throw Error('A merchant is already established there.');if(war(s,id,p.owner))throw Error('Enemy trade centre is closed to your merchants.');pay(s,id,25);c.merchants.push(p.id);return;}
  if(type==='gift'){if(war(s,id,arg.target))throw Error('Diplomacy is restricted during war.');pay(s,id,20);c.relations[arg.target]=clamp((c.relations[arg.target]||0)+25,-100,100);return;}
  if(type==='alliance'){const t=arg.target;if(t===id||!alive(s,t))throw Error('Choose another living country.');if(c.allies.includes(t)){c.allies=c.allies.filter(x=>x!==t);s.n[t].allies=s.n[t].allies.filter(x=>x!==id);return;}if(war(s,id,t)||(c.relations[t]||0)<50)throw Error('Requires peace and +50 relations.');c.allies.push(t);s.n[t].allies.push(id);return;}
  if(!p)throw Error('Select a province.');
  if(type==='claim'){if(p.owner===id||p.claims.includes(id))throw Error('Province already belongs to you or is claimed.');if(!(p.adj||[]).some(j=>s.p[j].owner===id))throw Error('Claims require an adjacent province.');pay(s,id,25);p.claims.push(id);log(s,`A claim on ${p.name} provides a casus belli.`);return;}
  if(p.owner!==id||p.controller!==id)throw Error('You must own and control this province.');if(p.queue)throw Error('A project is already underway here.');
  if(type==='recruit'){if(c.manpower<3)throw Error('Requires 3,000 manpower.');pay(s,id,18);c.manpower-=3;p.queue={type,months:3};}
  else if(type==='workshop'||type==='fort'){if(type==='workshop'&&p.buildings.includes('workshop'))throw Error('Workshop already built.');if(type==='fort'&&p.fort>=3)throw Error('Fort already at level 3.');pay(s,id,type==='workshop'?50:65);p.queue={type,months:12};}
  else throw Error('Unknown command');
 }
 function battle(s,a,b){const p=s.p[a.province],ca=s.n[a.owner],cb=s.n[b.owner],w=war(s,a.owner,b.owner);if(!w)return;
  const terrain=['mountains','hills'].includes(p.terrain)?1.25:1;
  const power=(x,c,def)=>x.men*(.4+x.morale)*(1+c.tech.land*.045)*(c.idea==='drill'?1.18:1)*(def?terrain:1);
  const pa=power(a,ca,p.controller===a.owner)*(.85+rand(s)*.3),pb=power(b,cb,p.controller===b.owner)*(.85+rand(s)*.3);
  const la=Math.min(a.men,pb*.08),lb=Math.min(b.men,pa*.08);a.men-=la;b.men-=lb;a.morale-=.15+la/Math.max(1,a.men)*.4;b.morale-=.15+lb/Math.max(1,b.men)*.4;
  ca.exhaustion+=.1;cb.exhaustion+=.1;
  if(a.morale<.15||b.morale<.15||a.men<.5||b.men<.5){const lose=pa<pb?a:b,win=lose===a?b:a;const retreats=(p.adj||[]).filter(i=>s.p[i].controller===lose.owner&&!s.armies.some(x=>x.owner===win.owner&&x.province===i));
   if(retreats.length){lose.province=retreats[0];lose.path=[];lose.morale=.25;}else lose.men=0;
   w.battles=clamp(w.battles+(win.owner===w.a?4:-4),-20,20);s.n[win.owner].prestige+=2;
   if([a.owner,b.owner].includes(s.player))log(s,`${name(s,win.owner)} wins the battle of ${p.name}. The defeated force ${retreats.length?'retreats':'is destroyed'}.`);
  }
 }
 function tick(s){if(s.finished||s.events.length)return; s.month++;const year=yr(s);
  for(const c of Object.values(s.n)){if(!alive(s,c.id))continue;const b=budget(s,c.id);c.gold+=b.net;if(mo(s)===0)c.gold+=b.annual;
   c.inflation=clamp(c.inflation+c.mint*.012-(c.idea==='bank'?.01:0),0,100);c.rp+=b.research*(1+c.central*.04);
   const cost=(70+c.tech[c.focus]*14)*(1+owned(s,c.id).length*.08)*(1+c.inflation/100)*Math.max(1,1+(c.tech[c.focus]-(3+Math.floor((year-1444)/30)))*1.3);
   if(c.rp>=cost){c.rp-=cost;c.tech[c.focus]++;if(c.id===s.player)log(s,`${c.focus} technology advances to level ${c.tech[c.focus]}.`);}
   c.manpower=Math.min(10+owned(s,c.id).length*5,c.manpower+.12*owned(s,c.id).length*Math.max(.3,1-c.exhaustion*.035));c.infamy=Math.max(0,c.infamy-.025);c.exhaustion=clamp(c.exhaustion+(enemies(s,c.id).length?.012:-.06),0,20);
   c.loans=c.loans.filter(due=>{if(due>s.month)return true;if(c.gold>=100){c.gold-=100;return false;}c.inflation+=1;return true;}).map(d=>d<=s.month?s.month+60:d);
   if(c.gold<0){if(c.loans.length<3){c.gold+=100;c.loans.push(s.month+60);if(c.id===s.player)log(s,'The treasury borrows 100 ducats to cover its deficit.');}else{c.gold=10;c.loans=[];c.stability=-3;c.prestige=0;c.inflation+=5;s.armies.filter(a=>a.owner===c.id).forEach(a=>{a.men*=.5;a.morale=.15;});if(c.id===s.player)log(s,'Bankruptcy: armies lose half their strength and stability collapses.');}}
  }
  for(const p of s.p){p.nationalism=Math.max(0,p.nationalism-1);if(p.nationalism===0&&p.owner===p.controller)p.core=p.owner;
   if(p.queue&&p.controller===p.owner){p.queue.months--;if(p.queue.months<=0){const type=p.queue.type;if(type==='recruit')s.armies.push({id:s.nextArmy++,owner:p.owner,province:p.id,men:3,morale:.55,path:[],eta:0});if(type==='fort')p.fort++;if(type==='workshop')p.buildings.push('workshop');p.queue=null;}}
  }
  for(const a of s.armies){const c=s.n[a.owner];if(!c||!alive(s,a.owner)){a.men=0;continue;}
   const engaged=s.armies.some(b=>b.men>.1&&b.province===a.province&&war(s,a.owner,b.owner));
   if(a.path.length&&!engaged){const next=a.path[0];if(!s.p[a.province].adj.includes(next)||!pass(s,a.owner,s.p[next]))a.path=[];else if(--a.eta<=0){a.province=a.path.shift();a.eta=2;}}
   const p=s.p[a.province];const hostile=s.armies.some(b=>b.province===a.province&&war(s,a.owner,b.owner));
   if(!hostile){a.morale=clamp(a.morale+.07,.05,c.maintenance*(c.idea==='drill'?1.1:1));if(p.controller===a.owner){const recruit=Math.min(.15,c.manpower);a.men=Math.min(30,a.men+recruit);c.manpower-=recruit;}}
   const supply=5+p.tax*.9+(p.controller===a.owner?6:0),stack=s.armies.filter(b=>b.owner===a.owner&&b.province===a.province).reduce((v,b)=>v+b.men,0);if(stack>supply)a.men-=a.men*.025;
  }
  for(let i=0;i<s.armies.length;i++)for(let j=i+1;j<s.armies.length;j++){const a=s.armies[i],b=s.armies[j];if(a.men>.1&&b.men>.1&&a.province===b.province&&war(s,a.owner,b.owner))battle(s,a,b);}
  s.armies=s.armies.filter(a=>a.men>.1);
  for(const p of s.p){const besieger=s.armies.find(a=>a.province===p.id&&a.men>=p.fort&&war(s,a.owner,p.owner)&&!s.armies.some(b=>b.province===p.id&&war(s,a.owner,b.owner)));
   if(besieger&&p.controller!==besieger.owner){if(p.sieger!==besieger.owner){p.siege=0;p.sieger=besieger.owner;}p.siege+=5+besieger.men*.5+s.n[besieger.owner].tech.land*1.5-p.fort*2;
    if(p.siege>=100){p.controller=besieger.owner;p.siege=0;p.sieger=null;if([p.owner,p.controller].includes(s.player))log(s,`${p.name} is occupied by ${name(s,p.controller)}. Ownership awaits a peace treaty.`);}}
   else if(!besieger){p.siege=0;p.sieger=null;const relief=s.armies.find(a=>a.province===p.id&&a.owner===p.owner);if(relief)p.controller=p.owner;}
  }
  ai(s);historical(s);
  if(!alive(s,s.player)){s.finished=true;log(s,'Your realm has lost its final province. The campaign is over.');}
  if(s.month>=2400){s.finished=true;log(s,'November 1644. Two centuries have passed; inspect the ledger for the balance of power.');}
 }
 function ai(s){
  for(const c of Object.values(s.n)){if(c.id===s.player||!alive(s,c.id))continue;
   if(s.month%12===0){c.focus=['land','trade','government'][Math.floor(rand(s)*3)];c.maintenance=1;const p=s.p[c.capital];if(p&&p.owner===c.id&&!p.queue&&c.gold>80&&c.manpower>=3&&s.armies.filter(a=>a.owner===c.id).length<2){c.gold-=18;c.manpower-=3;p.queue={type:'recruit',months:3};}}
   if(s.month%6===0&&enemies(s,c.id).length===0&&c.gold>50&&s.wars.length<10){const targets=[...new Set(owned(s,c.id).flatMap(p=>(p.adj||[]).map(i=>s.p[i].owner)))].filter(t=>t!==c.id&&!c.allies.includes(t)&&(c.truce[t]||0)<=s.month);
   const target=targets.find(t=>troops(s,c.id)>troops(s,t)*1.35&&(c.relations[t]||0)<50&&rand(s)<Math.min(.3,.12+s.n[t].infamy*.005));
    if(target){declare(s,c.id,target);if(target===s.player)s.events.push({id:'invasion'+s.month,title:`${c.name} declares war`,text:'Mobilise your troops, raise maintenance and protect your forts.',choices:[{label:'To arms',effect:'none'}]});}}
   for(const a of s.armies.filter(a=>a.owner===c.id&&!a.path.length)){const ep=enemies(s,c.id);if(!ep.length)continue;
    if(ep.includes(s.p[a.province].owner)&&s.p[a.province].controller!==c.id)continue;
    const targets=s.p.filter(p=>ep.includes(p.owner)&&p.controller!==c.id);let best=null;for(const p of targets){const path=route(s,c.id,a.province,p.id);if(path&&path.length&&(!best||path.length<best.length))best=path;}if(best){a.path=best;a.eta=1;}}
  }
  for(const w of [...s.wars]){if(!s.wars.some(x=>x.id===w.id))continue;if([w.a,w.b].includes(s.player)){if(score(s,w,s.player)<=-25&&s.month-w.start>=12&&s.month-(w.offeredAt||-24)>=24){const foe=w.a===s.player?w.b:w.a;w.offeredAt=s.month;s.events.push({id:'peace'+w.id+'-'+s.month,foe,title:`A peace demand from ${name(s,foe)}`,text:'The enemy holds the advantage. Conceding transfers one occupied province, or pays 50 ducats if none is occupied. Continuing prolongs the war and its economic burden.',choices:[{label:'Continue the war','effect':'none'},{label:'Concede defeat and sign a truce','effect':'surrender'}]});}continue;}const ws=score(s,w,w.a);if(Math.abs(ws)>=40){const win=ws>0?w.a:w.b,lose=win===w.a?w.b:w.a,p=s.p.find(p=>p.owner===lose&&p.controller===win);if(p)peace(s,w,win,'cede',p.id);}else if(s.month-w.start>72)peace(s,w,w.a);}
 }
 const EVENT_DEFS=[
  [1450,'renaissance','The Renaissance','Artists, scholars and printers compete for patrons. Will the crown sponsor their work?',[['Patronise scholarship · 40 ducats','scholar'],['Keep the treasury intact','none']]],
  [1453,'straits','The walls of Constantinople','Cannon and diplomacy converge on the Bosporus. The city changes hands only through an actual siege and peace.',[['Fund new artillery · 35 ducats','artillery'],['Fortify the imperial city · 35 ducats','walls'],['Preserve the treasury','none']]],
  [1492,'atlantic','An Atlantic horizon','Oceanic expeditions bring new commercial opportunities. This regional campaign abstracts overseas trade as national revenue.',[['Charter an Atlantic company · 60 ducats','atlantic'],['Invest in domestic stability','stability']]],
  [1517,'reformation','The Reformation','The printing press carries religious dissent across borders. Confessional allegiance is now a political choice.',[['Embrace Protestant reform · −1 stability','reform'],['Remain with the established church','stability']]],
  [1618,'confessional','A continent divided','Rival confessions and dynasties seek allies. Use diplomacy and claims to choose your intervention.',[['Finance the army · 35 ducats','artillery'],['Pursue reconciliation','stability']]],
  [1648,'sovereignty','A new language of sovereignty','Diplomats argue for sovereign states and an enduring balance of power.',[['Respect the settlement · −5 infamy','settlement'],['Uphold imperial ambition · +10 prestige','prestige']]],
  [1701,'succession','The succession question','An uncertain succession opens the old argument between dynastic expansion and the balance of power.',[['Seek diplomatic legitimacy','legitimacy'],['Press territorial claims · +3 infamy','claims']]],
  [1756,'global','An age of coalitions','Commercial wealth and military power have become inseparable.',[['Fund commercial reform · 50 ducats','trade'],['Refine army doctrine · 50 ducats','land']]],
  [1789,'revolution','The revolutionary challenge','Fiscal crisis and demands for representation put inherited authority under pressure.',[['Adopt constitutional government','constitution'],['Defend the monarchy · −1 stability','monarchy']]],
  [1804,'empire','Empire and coalition','Mass mobilisation changes the scale of war. The old courts must adapt.',[['Adopt military reforms · 60 ducats','land'],['Rebuild diplomatic legitimacy','legitimacy']]]
 ];
 function historical(s){for(const [y,id,title,text,choices] of EVENT_DEFS){if(yr(s)<y||s.seen.includes(id))continue;s.seen.push(id);if(id==='straits'&&!['OTT','BYZ'].includes(s.player))continue;if(id==='reformation'&&s.n[s.player].religion!=='Catholic')continue;s.events.push({id,title,text,choices:choices.map(([label,effect])=>({label,effect}))});}}
 function choose(s,index){const e=s.events[0];if(!e||!e.choices[index])throw Error('Choose an event option.');const effect=e.choices[index].effect,c=s.n[s.player];
  if(effect==='surrender'){const w=war(s,s.player,e.foe);if(w)peace(s,w,s.player,'concede');}
  const costs={scholar:40,artillery:35,walls:35,atlantic:60,trade:50,land:e.id==='empire'?60:50};if(costs[effect])pay(s,s.player,costs[effect]);
  if(effect==='scholar')c.rp+=100;if(effect==='artillery'||effect==='land')c.tech.land++;
  if(effect==='walls'){const p=s.p.find(p=>p.name==='Constantinople'&&p.owner===s.player)||s.p[c.capital];p.fort=Math.min(3,p.fort+1);}
  if(effect==='atlantic'){c.tech.trade++;c.prestige+=10;}
  if(effect==='trade')c.tech.trade++;
  if(effect==='stability')c.stability=clamp(c.stability+1,-3,3);
  if(effect==='reform'){c.religion='Protestant';c.stability=clamp(c.stability-1,-3,3);c.rp+=120;}
  if(effect==='settlement')c.infamy=Math.max(0,c.infamy-5);
  if(effect==='prestige')c.prestige+=10;
  if(effect==='legitimacy')c.legitimacy=Math.min(100,c.legitimacy+15);
  if(effect==='claims'){owned(s,s.player).flatMap(p=>p.adj||[]).filter(i=>s.p[i].owner!==s.player).slice(0,2).forEach(i=>s.p[i].claims.push(s.player));c.infamy+=3;}
  if(effect==='constitution'){c.dynasty='Constitutional state';c.tech.government+=2;c.legitimacy=60;}
  if(effect==='monarchy'){c.stability=clamp(c.stability-1,-3,3);c.legitimacy=100;}
  log(s,`${e.title}: ${e.choices[index].label}.`);s.events.shift();
 }
 function restore(text){const s=JSON.parse(text);if(s.version!==2||!s.n?.[s.player]||s.p?.length!==A.provinces.length||!Array.isArray(s.armies)||!Array.isArray(s.wars)||!Number.isInteger(s.month)||s.month<0||s.month>2400||!Array.isArray(s.events)||!Array.isArray(s.seen)||!Array.isArray(s.log))throw Error('This is not a compatible v0.2 campaign.');
  for(const [id] of A.nations)if(!s.n[id])throw Error('Scenario data changed. Start a new campaign.');
  for(const [i,p] of s.p.entries()){if(p.id!==i||!s.n[p.owner]||!s.n[p.controller]||!s.n[p.core]||!Number.isFinite(p.tax)||!Array.isArray(p.claims)||!Array.isArray(p.buildings))throw Error('Invalid province data.');}
  for(const c of Object.values(s.n)){if(!['gold','manpower','stability','inflation','mint','maintenance','rp'].every(k=>Number.isFinite(c[k]))||!c.tech||!Number.isFinite(c.tech[c.focus])||!Array.isArray(c.allies)||!Array.isArray(c.loans))throw Error('Invalid country data.');}
  for(const a of s.armies)if(!s.n[a.owner]||!s.p[a.province]||!Number.isFinite(a.men)||a.men<=0||!Number.isFinite(a.morale)||!Array.isArray(a.path)||a.path.some(i=>!s.p[i]))throw Error('Invalid army data.');
  for(const w of s.wars)if(!s.n[w.a]||!s.n[w.b]||w.a===w.b||!Number.isFinite(w.battles))throw Error('Invalid war data.');
  if(!Array.isArray(s.completed))s.completed=[];return s;}
 return {make,tick,command,choose,restore,budget,owned,troops,war,score,date,yr,mo,route,log,objectives};
})();
if(typeof module!=='undefined')module.exports=Campaign;
