/* Career achievements — canon events only. */
(() => {
const games = window.MCCC_GAMES;
const defs = [];
const add = (id,name,description,category,target=1,icon='assets/stats/rank.webp') => defs.push({id,name,description,category,target,icon});
add('sky_battle_expert','Sky Battle Expert','Place top five individually in Sky Battle.','Games');
add('sky_battle','Sky Battle Champion','Place first individually in Sky Battle.','Games');
add('rocket_spleef_rush_expert','Rocket Spleef Rush Expert','Place top five individually in Rocket Spleef Rush.','Games');
add('rocket_spleef_rush','Rocket Spleef Rush Champion','Place first individually in Rocket Spleef Rush.','Games');
add('tgttos_expert','TGTTOS Expert','Place top five individually in TGTTOS.','Games');
add('tgttos','TGTTOS Champion','Place first individually in TGTTOS.','Games');
add('hole_in_the_wall_expert','Hole in the Wall Expert','Place top five individually in Hole in the Wall.','Games');
add('hole_in_the_wall','Hole in the Wall Champion','Place first individually in Hole in the Wall.','Games');
add('parkour_warrior_expert','Parkour Warrior Expert','Place top five individually in Parkour Warrior.','Games');
add('parkour_warrior','Parkour Warrior Champion','Place first individually in Parkour Warrior.','Games');
add('battle_box_expert','Battle Box Expert','Place top five individually in Battle Box.','Games');
add('battle_box','Battle Box Champion','Place first individually in Battle Box.','Games');
add('standard','All Trades','Place top 10 in every game across your career.','Games',6);
add('master','Game Master','Place top five in every game across your career.','Games',6);
add('grand','Grandmaster','Place first in every game across your career.','Games',6);
const group=(category,items)=>items.forEach(x=>add(x[0],x[1],x[2],category,x[3]||1,x[4]));
group('Individual', [['top10','First Steps','Finish top 10 individually.'],['top5','Elite','Finish top five individually.'],['top3','Podium','Finish top three individually.'],['mvp','MVP','Finish first individually.'],['consistent','Consistency King','Finish top 10 in five consecutive appearances.',5],['allround','All-Rounder','Place top 10 in all six games in one event.']]);
group('Team',[['win','Champion','Win an event.'],['hat','Hat Trick','Win three events.',3],['dynasty','Dynasty','Win five events.',5],['back','Back to Back','Win two consecutive appearances.',2],['three','Threepeat','Win three consecutive appearances.',3],['final','Event Finalist','Reach Dodgebolt.'],['close','So Close','Lose Dodgebolt three times.',3],['odds','Against All Odds','Win after being last after Game 3.'],['heart','Heartbreak','Finish third less than 100 coins behind second.'],['bottom','Ultimate Comeback','Finish last as a team then win your next appearance.']]);
group('Career',[
    ['rookie','Rookie','Play one event.'],
    ['regular','Regular','Play five events.',5],
    ['veteran','Veteran','Play ten events.',10],
    ['loyal','Loyalist','Play fifteen events.',15],
    ['legend','MCCC Legend','Play twenty events.',20],
    ['coins','Six Figures','Earn 100,000 raw individual coins in completed events.',100000,'assets/stats/coin.webp'],
    ['record','Record Breaker','Set or break an all-time individual event or game score record in a canon event for the same team count. Former record holders count.'],
    ['heights','New Heights','Set a raw event personal best after ten previous completed appearances.'],
    ['rainbow','Rainbow','Represent all ten team colours.',10],
    ['social','Social Butterfly','Team with 25 unique players.',25]
]);

group('Fun',[
    ['roller','Emotional Rollercoaster','Your team places first in one game and last in another in the same event.'],
    ['start','Early Worm','Achieve your best game placement in Game 1.'],
    ['clutch','Clutch Factor','Achieve your highest game score in Game 6.'],
    ['brides','Always the Bridesmaid','Reach three Dodgebolts before your first win.',3],
    ['middle','Perfectly Average','Finish in a middle position individually.'],
    ['seven','Jackpot!','Finish seventh individually three times.',3],
    ['one','One Coin Wonder','Beat another player by exactly one raw coin.'],
    ['redemption','Redemption','Finish last individually then top 10 in your next appearance.']
]);

add('loyal_red','Red Rabbits Loyalist','Play three events on the red team.','Factions',3);
add('loyal_orange','Orange Ocelots Loyalist','Play three events on the orange team.','Factions',3);
add('loyal_yellow','Yellow Yaks Loyalist','Play three events on the yellow team.','Factions',3);
add('loyal_lime','Lime Llamas Loyalist','Play three events on the lime team.','Factions',3);
add('loyal_green','Green Geckos Loyalist','Play three events on the green team.','Factions',3);
add('loyal_cyan','Cyan Coyotes Loyalist','Play three events on the cyan team.','Factions',3);
add('loyal_aqua','Aqua Axolotls Loyalist','Play three events on the aqua team.','Factions',3);
add('loyal_blue','Blue Bats Loyalist','Play three events on the blue team.','Factions',3);
add('loyal_purple','Purple Pandas Loyalist','Play three events on the purple team.','Factions',3);
add('loyal_pink','Pink Parrots Loyalist','Play three events on the pink team.','Factions',3);

// Local MCC Island badge artwork.
const badgeIcons = {
    "master": "assets/achievements/master.png",
    "grand": "assets/achievements/grand.png",
    "top10": "assets/achievements/top10.png",
    "top5": "assets/achievements/top5.png",
    "top3": "assets/achievements/top3.png",
    "mvp": "assets/achievements/mvp.png",
    "consistent": "assets/achievements/consistent.png",
    "allround": "assets/achievements/allround.png",
    "win": "assets/achievements/win.png",
    "hat": "assets/achievements/hat.png",
    "dynasty": "assets/achievements/dynasty.png",
    "back": "assets/achievements/back.png",
    "three": "assets/achievements/three.png",
    "final": "assets/achievements/final.png",
    "close": "assets/achievements/close.png",
    "odds": "assets/achievements/odds.png",
    "heart": "assets/achievements/heart.png",
    "bottom": "assets/achievements/bottom.png",
    "rookie": "assets/achievements/rookie.png",
    "regular": "assets/achievements/regular.png",
    "veteran": "assets/achievements/veteran.png",
    "loyal": "assets/achievements/loyal.png",
    "legend": "assets/achievements/legend.png",
    "coins": "assets/achievements/coins.png",
    "record": "assets/achievements/record.png",
    "heights": "assets/achievements/heights.png",
    "rainbow": "assets/achievements/rainbow.png",
    "social": "assets/achievements/social.png",
    "roller": "assets/achievements/roller.png",
    "start": "assets/achievements/start.png",
    "clutch": "assets/achievements/clutch.png",
    "brides": "assets/achievements/brides.png",
    "middle": "assets/achievements/middle.png",
    "seven": "assets/achievements/seven.png",
    "one": "assets/achievements/one.png",
    "redemption": "assets/achievements/redemption.png",
    "sky_battle_expert": "assets/achievements/sky_battle_expert.png",
    "sky_battle": "assets/achievements/sky_battle.png",
    "rocket_spleef_rush_expert": "assets/achievements/rocket_spleef_rush_expert.png",
    "rocket_spleef_rush": "assets/achievements/rocket_spleef_rush.png",
    "tgttos_expert": "assets/achievements/tgttos_expert.png",
    "tgttos": "assets/achievements/tgttos.png",
    "hole_in_the_wall_expert": "assets/achievements/hole_in_the_wall_expert.png",
    "hole_in_the_wall": "assets/achievements/hole_in_the_wall.png",
    "parkour_warrior_expert": "assets/achievements/parkour_warrior_expert.png",
    "parkour_warrior": "assets/achievements/parkour_warrior.png",
    "battle_box_expert": "assets/achievements/battle_box_expert.png",
    "battle_box": "assets/achievements/battle_box.png",
    "standard": "assets/achievements/standard.png",
    "loyal_red": "assets/achievements/loyal_red.png",
    "loyal_orange": "assets/achievements/loyal_orange.png",
    "loyal_yellow": "assets/achievements/loyal_yellow.png",
    "loyal_lime": "assets/achievements/loyal_lime.png",
    "loyal_green": "assets/achievements/loyal_green.png",
    "loyal_cyan": "assets/achievements/loyal_cyan.png",
    "loyal_aqua": "assets/achievements/loyal_aqua.png",
    "loyal_blue": "assets/achievements/loyal_blue.png",
    "loyal_purple": "assets/achievements/loyal_purple.png",
    "loyal_pink": "assets/achievements/loyal_pink.png"
};
defs.forEach(d => { if (badgeIcons[d.id]) d.icon = badgeIcons[d.id]; });
const players = new Map(), records = new Map();
const key=n=>n.toLowerCase(); const sum=a=>a.reduce((s,v)=>s+(Number(v)||0),0);
const events=window.MCCC_EVENTS.filter(e=>!e.noncanon&&e.canon!==false).sort((a,b)=>a.id-b.id);
for(const e of events){
 const names=e.teams.flatMap(t=>t.players), scores=n=>Object.entries(e.scores).find(([k])=>key(k)===key(n))?.[1]||[];
 const total=n=>sum(scores(n)); const rank=(v,arr)=>1+arr.filter(x=>x>v).length;
 const totals=names.map(total), teamTotals=e.teams.map(t=>window.MCCC_DATA.getTeamTotal(e,t,true));
 const half=e.teams.map(t=>t.players.reduce((s,n)=>s+sum(scores(n).slice(0,3).map((v,i)=>v*e.multipliers[i])),0)+sum((e.ghostScores?.[t.id]||[]).slice(0,3).map((v,i)=>v*e.multipliers[i])));
 const full=n=>window.MCCC_PLAYED_FULL_EVENT(e,n)&&e.games.every((g,i)=>Number.isFinite(scores(n)[i]));
 const played=(n,i)=>Number.isFinite(scores(n)[i])&&Object.entries(e.participation||{}).find(([k])=>key(k)===key(n))?.[1]?.[i]!==false;
 const gameValues=e.games.map((g,i)=>names.filter(n=>played(n,i)).map(n=>scores(n)[i]));
 const teamGameValues=e.games.map((g,i)=>e.teams.map(t=>(t.players.reduce((s,n)=>s+(Number(scores(n)[i])||0),0)+(Number(e.ghostScores?.[t.id]?.[i])||0))*(e.teamScoreMultipliers?.[t.id]||1)));
 const pending=new Map();
 for(const t of e.teams)for(const n of t.players){
  if(!players.has(key(n)))players.set(key(n),{name:n,badges:{},events:0,wins:0,losses:0,finals:0,streak:0,topstreak:0,coins:0,completed:0,best:-Infinity,seven:0,colors:new Set(),mates:new Set(),top:new Set(),topTen:new Set(),first:new Set(),colorCounts:{}});
  const p=players.get(key(n)); const mark=(id,v=1)=>{const d=defs.find(x=>x.id===id);const b=p.badges[id]||{progress:0};if(b.event)return;b.progress=['back','three','consistent','brides'].includes(id)?v:Math.max(b.progress,v);if(b.progress>=d.target&&!b.event)b.event=e;p.badges[id]=b;};
  const win=e.dodgebolt?.winner===t.id, final=e.dodgebolt?.finalists?.includes(t.id), ti=e.teams.indexOf(t), tr=rank(teamTotals[ti],teamTotals);
  p.events++;p.wins+=+win;p.finals+=+!!final;p.losses+=+(!!final&&!win);p.streak=win?p.streak+1:0;p.colors.add(t.id);p.colorCounts[t.id]=(p.colorCounts[t.id]||0)+1;if(defs.some(d=>d.id==='loyal_'+t.id))mark('loyal_'+t.id,p.colorCounts[t.id]);t.players.filter(x=>key(x)!==key(n)).forEach(x=>p.mates.add(key(x)));
  ['rookie','regular','veteran','loyal','legend'].forEach(id=>mark(id,p.events));['win','hat','dynasty'].forEach(id=>mark(id,p.wins));['back','three'].forEach(id=>mark(id,p.streak));mark('final',p.finals);mark('close',p.losses);mark('brides',p.wins?0:p.finals);mark('rainbow',p.colors.size);mark('social',p.mates.size);
  if(win&&half[ti]===Math.min(...half))mark('odds');const gap=[...teamTotals].sort((a,b)=>b-a)[1]-teamTotals[ti];if(tr===3&&gap>0&&gap<100)mark('heart');if(win&&p.lastTeam)mark('bottom');p.lastTeam=teamTotals[ti]===Math.min(...teamTotals);
  if(teamGameValues.some((v,i)=>v[ti]===Math.max(...v)&&teamGameValues.some((w,j)=>j!==i&&w[ti]===Math.min(...w))))mark('roller');
  if(!full(n)){p.topstreak=0;mark('consistent',0);p.lastIndividual=false;continue;}
  const r=rank(total(n),totals), ranks=e.games.map((g,i)=>rank(scores(n)[i],gameValues[i]));
  [['top10',10],['top5',5],['top3',3],['mvp',1]].forEach(([id,limit])=>{if(r<=limit)mark(id)});p.topstreak=r<=10?p.topstreak+1:0;mark('consistent',p.topstreak);
  e.games.forEach((g,i)=>{if(ranks[i]<=10)p.topTen.add(g);if(ranks[i]<=5){p.top.add(g);mark(g+'_expert');}if(ranks[i]===1){p.first.add(g);mark(g);} });mark('standard',p.topTen.size);mark('master',p.top.size);mark('grand',p.first.size);
  if(ranks.length===6&&ranks.every(x=>x<=10))mark('allround');if(ranks[0]===Math.min(...ranks))mark('start');if(scores(n)[5]===Math.max(...scores(n)))mark('clutch');if(r===Math.floor((names.length+1)/2)||r===Math.ceil((names.length+1)/2))mark('middle');if(r===7)p.seven++;mark('seven',p.seven);if(totals.some(v=>Math.abs(total(n)-v-1)<1e-8))mark('one');if(p.lastIndividual&&r<=10)mark('redemption');p.lastIndividual=total(n)===Math.min(...totals);
  p.coins+=total(n);mark('coins',p.coins);if(p.completed>=10&&total(n)>p.best)mark('heights');p.completed++;p.best=Math.max(p.best,total(n));
 }
 // Establish records using the best eligible score in each event, including the first event of each size.
 const recordEntries=n=>[...(full(n)?[['overall',total(n)]]:[]),...e.games.flatMap((g,i)=>played(n,i)?[[g,scores(n)[i]]]:[])];
 for(const n of names)for(const [g,v] of recordEntries(n)){
  const k=e.teams.length+':'+g;
  if(!records.has(k)||v>records.get(k))pending.set(k,Math.max(pending.get(k)??-Infinity,v));
 }
 for(const n of names)for(const [g,v] of recordEntries(n)){
  const k=e.teams.length+':'+g;
  if(pending.has(k)&&v===pending.get(k)){
   const p=players.get(key(n));
   if(!p.badges.record?.event)p.badges.record={progress:1,event:e};
  }
 }
 for(const [k,v] of pending)records.set(k,v);
}
const rarity=d=>{const count=[...players.values()].filter(p=>p.badges[d.id]?.event).length;const pct=100*count/(players.size||1);return {count,pct,label:pct>=50?'Common':pct>=25?'Uncommon':pct>=10?'Rare':pct>=3?'Epic':pct>=1?'Legendary':'Mythic'};};
window.MCCC_ACHIEVEMENTS={defs,players,rarity};
})();
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
 const {defs,players,rarity}=window.MCCC_ACHIEVEMENTS;
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x;};
 const count=p=>defs.filter(d=>p.badges[d.id]?.event).length;
 const card=(d,p)=>{const b=p?.badges[d.id],r=rarity(d),c=el('article','ach-card '+(p&&!b?.event?'ach-locked':''));c.dataset.rarity=r.label;const img=el('img');img.src=d.icon;img.alt='';const head=el('div','ach-card-head');head.append(img,el('strong','',d.name));c.append(head,el('small','ach-rarity',`${r.label} · ${r.pct.toFixed(1)}%`),el('p','',d.description));if(p){if(b?.event){const a=el('a','ach-unlock',b.event.name);a.href='event.html?id='+b.event.id;c.append(a);}else{c.append(el('small','','Locked'));if(d.target>1){const bar=el('progress');bar.max=d.target;bar.value=Math.min(b?.progress||0,d.target);c.append(bar,el('small','',`${Math.min(b?.progress||0,d.target).toLocaleString()} / ${d.target.toLocaleString()}`));}}}else{const details=el('details');details.append(el('summary','',`${r.count} ${r.count===1?'player':'players'} unlocked`));for(const q of players.values())if(q.badges[d.id]?.event){const a=el('a','ach-holder');a.href='player.html?name='+encodeURIComponent(q.name);const face=el('img');face.src='https://whiscey.net/render/skin/'+encodeURIComponent(q.name)+'/face?size=128';face.alt='';face.loading='lazy';a.append(face,el('span','',q.name));details.append(a);}c.append(details);}return c;};
 const collection=(root,p)=>{root.replaceChildren();for(const category of [...new Set(defs.map(d=>d.category))]){root.append(el('h3','ach-category',category));const grid=el('div','ach-grid');defs.filter(d=>d.category===category).forEach(d=>grid.append(card(d,p)));root.append(grid);}};
 const profile=document.getElementById('achievement-profile');if(profile){const p=players.get((new URLSearchParams(location.search).get('name')||'').toLowerCase());if(!p){profile.hidden=true;return;}profile.append(el('h2','','Achievements'),el('p','ach-sub',`${count(p)} / ${defs.length} unlocked · All-time canon events`));const bar=el('progress');bar.max=defs.length;bar.value=count(p);profile.append(bar);const controls=el('div','ach-filters');const root=el('div');const buttons=[];
 const renderProfile=mode=>{root.replaceChildren();buttons.forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});const visible=defs.filter(d=>mode==='all'||(mode==='unlocked'?!!p.badges[d.id]?.event:!p.badges[d.id]?.event));if(!visible.length)root.append(el('p','ach-sub','No achievements in this category yet.'));for(const category of [...new Set(visible.map(d=>d.category))]){root.append(el('h3','ach-category',category));const grid=el('div','ach-grid');visible.filter(d=>d.category===category).forEach(d=>grid.append(card(d,p)));root.append(grid);}};
 for(const [mode,label] of [['unlocked',`Unlocked (${count(p)})`],['locked',`Locked (${defs.length-count(p)})`],['all',`All (${defs.length})`]]){const b=el('button','',label);b.type='button';b.dataset.mode=mode;b.addEventListener('click',()=>renderProfile(mode));buttons.push(b);controls.append(b);}profile.append(controls,root);renderProfile('unlocked');}

 const catalogue=document.getElementById('achievement-catalogue');
 if(catalogue)collection(catalogue);
});
