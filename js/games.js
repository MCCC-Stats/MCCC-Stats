/* MCCC Higher or Lower */
function buildHOLStats(events, games, fullEvent) {
    const canon = events.filter(e => !e.noncanon && e.canon !== false);
    const norm = n => n.trim().toLowerCase();
    const id = g => typeof g === 'string' ? g : g.id;
    const avg = a => a.reduce((s,v)=>s+v,0)/a.length;
    const totals = new Map(), players = new Map();
    const valid = v => typeof v === 'number' && Number.isFinite(v);

    const correctScore = (e,g,v) =>
        e.name === 'MCCC 4' && id(g) === 'battle_box' && valid(v)
            ? v / 2
            : v;

    const scores = (e,n) => Object.entries(e.scores || {})
        .find(([k])=>norm(k)===norm(n))?.[1]
        ?.map((v,i)=>correctScore(e,e.games[i],v));

    for (const e of canon) for (const [n,s] of Object.entries(e.scores || {})) {
        if (!fullEvent(e,n)) continue;

        e.games.forEach((g,i)=>{
            if(valid(s[i])){
                const k=e.teams.length+':'+id(g);
                if(!totals.has(k))totals.set(k,[]);
                totals.get(k).push(correctScore(e,g,s[i]));
            }
        });
    }

    function adjusted(e,g,v){
        if(id(g)==='hole_in_the_wall'||![4,6].includes(e.teams.length))return v;

        const a=totals.get('5:'+id(g)),
              b=totals.get(e.teams.length+':'+id(g));

        return a?.length && b?.length && avg(b)>0
            ? v*avg(a)/avg(b)
            : v;
    }

    for(const e of canon){
        const roster=new Map();

        for(const t of e.teams)
            for(const n of t.players)
                roster.set(norm(n),{n,t,s:scores(e,n)});

        const rows=[...roster.values()];

        const played=(r,i)=>valid(r.s?.[i]) &&
            Object.entries(e.participation||{})
                .find(([n])=>norm(n)===norm(r.n))?.[1]?.[i]!==false;

        const total=r=>e.games.reduce((s,g,i)=>s+(played(r,i)?r.s[i]:0),0);

        const teamTotals=e.teams.map(t=>window.MCCC_DATA.getTeamTotal(e,t,true));

        for(const r of rows){
            const k=norm(r.n);

            if(!players.has(k))players.set(k,{
                name:r.n,
                events:0,
                wins:0,
                finals:0,
                losses:0,
                coins:[],
                ranks:[],
                teamRanks:[],
                teammates:new Set(),
                teammateCounts:new Map(),
                colours:new Set(),
                colourCounts:new Map(),
                games:{}
            });

            const p=players.get(k);
            p.events++;

            if(e.dodgebolt?.winner===r.t.id)p.wins++;

            if(e.dodgebolt?.finalists?.includes(r.t.id)){
                p.finals++;

                if(e.dodgebolt.winner && e.dodgebolt.winner!==r.t.id)
                    p.losses++;
            }

            const teamTotal=teamTotals[e.teams.indexOf(r.t)];

            p.teamRanks.push(1+teamTotals.filter(v=>v>teamTotal).length);
            const colourAliases = {
    fuchsia: 'pink',
    ginger: 'orange',
    emerald: 'green',
    cerulean: 'aqua',
    sapphire: 'blue',
    mustard: 'yellow',
    violet: 'purple'
};

            const colour=colourAliases[r.t.id] || r.t.id;
            p.colours.add(colour);
            p.colourCounts.set(colour,(p.colourCounts.get(colour)||0)+1);

            for(const teammate of r.t.players){
                if(norm(teammate)!==k){
                    const key=norm(teammate);
                    p.teammates.add(key);
                    p.teammateCounts.set(key,(p.teammateCounts.get(key)||0)+1);
                }
            }

            if(!fullEvent(e,r.n)||!e.games.every((g,i)=>played(r,i)))continue;

            p.coins.push(e.games.reduce((s,g,i)=>s+adjusted(e,g,r.s[i]),0));
            p.ranks.push(1+rows.filter(o=>total(o)>total(r)).length);

            e.games.forEach((g,i)=>{
                const k=id(g);
                const a=p.games[k]??={coins:[],ranks:[]};

                a.coins.push(adjusted(e,g,r.s[i]));
                a.ranks.push(1+rows.filter(o=>played(o,i)&&o.s[i]>r.s[i]).length);
            });
        }
    }

    const categories=[];

    function add(label,icon,unit,fn){
        const values=[...players.values()]
            .map(p=>({name:p.name,value:fn(p)}))
            .filter(p=>Number.isFinite(p.value))
            .map(p=>({...p,value:Number(p.value.toFixed(unit==='count'?0:2))}));

        if(new Set(values.map(p=>p.value)).size>1){
            categories.push({label,icon,unit,values});
        }
    }

    const coin='assets/stats/coin.webp',
          rank='assets/stats/rank.webp',
          crown='assets/stats/crown.webp',
          db='assets/stats/dodgebolt.webp',
          ev='assets/stats/spectator.webp',
          teammates='assets/stats/teammates.png';

    const mean=a=>a?.length>=3?avg(a):null;
    const best=a=>a?.length?Math.max(...a):null;
    const lowest=a=>a?.length?Math.min(...a):null;
    const sum=a=>a?.length?a.reduce((s,v)=>s+v,0):null;

    // Individual statistics
    add('Average event coins',coin,'coins',p=>mean(p.coins));
    add('Highest event score',coin,'coins',p=>best(p.coins));
    add('Average event placement',rank,'rank',p=>mean(p.ranks));
    add('Total career coins',coin,'coins',p=>sum(p.coins));
    add('Lowest event score',coin,'coins',p=>lowest(p.coins));
    add('Best event placement',rank,'rank',p=>lowest(p.ranks));
    add('Worst event placement',rank,'rank',p=>best(p.ranks));

    // Game statistics
    for(const g of games){
        add(g.name+' average coins',g.icon,'coins',p=>mean(p.games[g.id]?.coins));
        add(g.name+' personal best',g.icon,'coins',p=>best(p.games[g.id]?.coins));
        add(g.name+' average placement',g.icon,'rank',p=>mean(p.games[g.id]?.ranks));
    }

    // Team and participation statistics
    add('Events played',ev,'count',p=>p.events);
    add('Wins',crown,'count',p=>p.wins);
    add('Dodgebolt appearances',db,'count',p=>p.finals);
    add('Win rate',crown,'percent',p=>p.events>=3?100*p.wins/p.events:null);
    add('Dodgebolt rate',db,'percent',p=>p.events>=3?100*p.finals/p.events:null);
    add('Average team placement',rank,'rank',p=>mean(p.teamRanks));
    add('Dodgebolt losses',db,'count',p=>p.losses);
    add('Unique teammates',teammates,'count',p=>p.teammates.size);
    add('Unique team colours',teammates,'count',p=>p.colours.size);

    // One category containing all valid reference players
    const teammateQuestions=[...players.entries()].map(([key,reference])=>({
        label:'Events teamed with '+reference.name,
        icon:'https://whiscey.net/render/skin/'+encodeURIComponent(reference.name)+'/face?size=128',
        unit:'count',
        values:[...players.entries()]
            .filter(([k])=>k!==key)
            .map(([k,p])=>({name:p.name,value:p.teammateCounts.get(key)||0}))
    })).filter(c=>new Set(c.values.map(p=>p.value)).size>1);

    if(teammateQuestions.length){
        categories.push({label:'Events teamed with a player',icon:teammates,unit:'count',values:[],variants:teammateQuestions});
    }

    // One category containing all valid team colours
    const teamColours=['red','orange','yellow','lime','green','cyan','aqua','blue','purple','pink'];
    const colourQuestions=teamColours.map(colour=>({
        label:'Events played on '+colour[0].toUpperCase()+colour.slice(1),
        icon:'assets/teams/'+colour+'.webp',
        unit:'count',
        values:[...players.values()].map(p=>({name:p.name,value:p.colourCounts.get(colour)||0}))
    })).filter(c=>new Set(c.values.map(p=>p.value)).size>1);

    if(colourQuestions.length){
        categories.push({label:'Events played on a colour',icon:teammates,unit:'count',values:[],variants:colourQuestions});
    }

    return categories;
}

if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{
    const $=id=>document.getElementById('hol-'+id);

    const categories=buildHOLStats(
        window.MCCC_EVENTS,
        window.MCCC_GAMES,
        window.MCCC_PLAYED_FULL_EVENT
    );

    // Preload category icons
    const preloadedIcons=[...new Set(categories.map(c=>c.icon))].map(src=>{
        const img=new Image();
        img.src=src;
        img.decode().catch(()=>{});
        return img;
    });

    let score=0,best=0,question,answered=false,previous='',used=new Set(),timer;
    const round=$('round');

    let soundEnabled=true;

    try{
        soundEnabled=localStorage.getItem('mccc-hol-sound')!=='off';
    }catch{}

    const sounds=Object.fromEntries(['smallcoins','death','queue_success'].map(name=>{
        const audio=new Audio('assets/sounds/'+name+'.ogg');
        audio.volume=.45;
        audio.preload='auto';
        return [name,audio];
    }));

    function playSound(name){
        if(!soundEnabled)return;

        const audio=sounds[name];
        audio.currentTime=0;
        audio.play().catch(()=>{});
    }

    function updateSound(){
        $('sound').textContent=soundEnabled?'🔊 Sound on':'🔇 Sound off';
        $('sound').setAttribute('aria-pressed',String(soundEnabled));
    }

    $('sound').onclick=()=>{
        soundEnabled=!soundEnabled;

        try{
            localStorage.setItem('mccc-hol-sound',soundEnabled?'on':'off');
        }catch{}

        if(!soundEnabled)Object.values(sounds).forEach(a=>a.pause());

        updateSound();
    };

    updateSound();

    function animate(el,cls){
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
    }

    try{
        best=Number(localStorage.getItem('mccc-hol-best'))||0;
    }catch{}

    $('best').textContent=best;

    const pick=a=>a[Math.floor(Math.random()*a.length)];

    const fmt=(p,c)=>p.value.toLocaleString('en-IE',{
        maximumFractionDigits:2
    })+(c.unit==='percent'?'%':'');

    async function next(){
        if(!categories.length){
            round.hidden=false;
            round.classList.remove('hol-loading','hol-leaving');
            $('feedback').textContent='Not enough statistics to play.';
            return;
        }

        // Keep the round invisible while images load
        round.classList.add('hol-loading');
        round.classList.remove('hol-enter','hol-leaving','hol-correct','hol-wrong');
        round.hidden=false;

        answered=true;
        $('higher').disabled=$('lower').disabled=true;

        const pool=categories.filter(c=>c.label!==previous);
        const category=pick(pool.length?pool:categories);
        const c=category.variants?pick(category.variants):category;

        let pairs=[];

        for(const a of c.values)for(const b of c.values){
            if(a.value!==b.value && a.value!==0){
                pairs.push({
                    a,b,
                    key:c.label+'|'+[a.name,b.name].sort().join('|')
                });
            }
        }

        let fresh=pairs.filter(p=>!used.has(p.key));

        if(!fresh.length){
            used.clear();
            fresh=pairs;
        }

        const pair=pick(fresh);

        used.add(pair.key);
        previous=category.label;
        question={c,...pair};

        $('stat').textContent=c.label;
        $('icon').src=c.icon;

        $('hint').textContent=c.unit==='rank'
            ?'Does the player on the right place higher or lower?'
            :'Does the player on the right have a higher or lower value?';

        for(const [side,p] of [['left',pair.a],['right',pair.b]]){
            $(side+'-name').textContent=p.name;
            $(side+'-img').src='https://whiscey.net/render/skin/'+encodeURIComponent(p.name)+'/face?size=128';
        }

        $('left-value').textContent=fmt(pair.a,c);
        $('right-value').textContent='???';
        $('feedback').textContent='';

        for(const k of ['again','copy'])$(k).hidden=true;

        // Wait for the category icon and both player faces
        await Promise.all([
            $('icon').decode().catch(()=>{}),
            $('left-img').decode().catch(()=>{}),
            $('right-img').decode().catch(()=>{})
        ]);

        // Fade everything in together
        round.classList.remove('hol-loading');
        animate(round,'hol-enter');

        answered=false;
        $('higher').disabled=$('lower').disabled=false;
    }

    function start(){
        playSound('queue_success');
        clearTimeout(timer);

        score=0;
        used.clear();
        previous='';

        $('score').textContent=0;
        $('start').hidden=true;

        next();
    }

    function answer(higher){
        if(answered||!question)return;

        answered=true;

        const {a,b,c}=question;
        const correct=(c.unit==='rank'?b.value<a.value:b.value>a.value)===higher;

        $('right-value').textContent=fmt(b,c);

        round.classList.add(correct?'hol-correct':'hol-wrong');

        animate($('right-value'),'hol-pop');

        $('higher').disabled=$('lower').disabled=true;

        if(correct){
            score++;
            playSound('smallcoins');

            $('score').textContent=score;

            if(score>best){
                best=score;
                $('best').textContent=best;

                try{
                    localStorage.setItem('mccc-hol-best',best);
                }catch{}
            }

            animate($('score'),'hol-pop');

            $('feedback').textContent='✓ Correct!';

            timer=setTimeout(()=>{
                round.classList.add('hol-leaving');
                timer=setTimeout(next,220);
            },1100);
        }
        else{
            playSound('death');

            $('feedback').textContent='Game over — Final score: '+score;
            $('again').hidden=$('copy').hidden=false;
        }
    }

    $('play').onclick=$('again').onclick=start;
    $('higher').onclick=()=>answer(true);
    $('lower').onclick=()=>answer(false);

    $('copy').onclick=async()=>{
        const text=`MCCC Higher or Lower — Score: ${score} | Personal best: ${best}\n${location.href}`;

        try{
            await navigator.clipboard.writeText(text);
            $('feedback').textContent='Result copied!';
        }catch{
            window.prompt('Copy your result:',text);
        }
    };
});