/* Career statistics, using the same definitions as Higher or Lower. */
function buildLeaderboardStats(events, games, fullEvent) {
    const canon = events.filter(e => !e.noncanon && e.canon !== false).slice().sort((a,b)=>Number(a.id)-Number(b.id));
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

    for(const [eventIndex,e] of canon.entries()){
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
                games:{},
                lastEvent:-2,
                eventRun:0,
                winRun:0,
                finalRun:0,
                maxEventRun:0,
                maxWinRun:0,
                maxFinalRun:0,
                firsts:0,
                topFives:0,
                lasts:0,
                debut:null,
                wonWith:new Set(),
                seasonCoins:{}
            });

            const p=players.get(k);
            p.events++;

            const win=e.dodgebolt?.winner===r.t.id;
            const finalist=e.dodgebolt?.finalists?.includes(r.t.id)||win;
            const consecutive=p.lastEvent===eventIndex-1;

            p.eventRun=consecutive?p.eventRun+1:1;
            p.winRun=win?(consecutive?p.winRun+1:1):0;
            p.finalRun=finalist?(consecutive?p.finalRun+1:1):0;

            p.maxEventRun=Math.max(p.maxEventRun,p.eventRun);
            p.maxWinRun=Math.max(p.maxWinRun,p.winRun);
            p.maxFinalRun=Math.max(p.maxFinalRun,p.finalRun);

            p.lastEvent=eventIndex;

            if(e.dodgebolt?.winner===r.t.id)p.wins++;

            if(e.dodgebolt?.finalists?.includes(r.t.id)){
                p.finals++;

                if(e.dodgebolt.winner && e.dodgebolt.winner!==r.t.id)
                    p.losses++;
            }

            const teamTotal=teamTotals[e.teams.indexOf(r.t)];

            p.teamRanks.push(1+teamTotals.filter(v=>v>teamTotal).length);

            const colourAliases = {
                fuchsia:'pink',
                ginger:'orange',
                emerald:'green',
                cerulean:'aqua',
                sapphire:'blue',
                mustard:'yellow',
                violet:'purple'
            };

            const colour=colourAliases[r.t.id] || r.t.id;

            p.colours.add(colour);
            p.colourCounts.set(colour,(p.colourCounts.get(colour)||0)+1);

            for(const teammate of r.t.players){
                if(norm(teammate)!==k){
                    const key=norm(teammate);

                    p.teammates.add(key);

                    if(win)p.wonWith.add(key);

                    p.teammateCounts.set(key,(p.teammateCounts.get(key)||0)+1);
                }
            }

            if(!fullEvent(e,r.n)||!e.games.every((g,i)=>played(r,i)))continue;

            const eventCoins=e.games.reduce((s,g,i)=>s+adjusted(e,g,r.s[i]),0);
            const eventRank=1+rows.filter(o=>total(o)>total(r)).length;

            p.coins.push(eventCoins);
            p.ranks.push(eventRank);

            (p.seasonCoins[e.season??1]??=[]).push(eventCoins);

            if(p.events===1)p.debut=eventCoins;
            if(eventRank===1)p.firsts++;
            if(eventRank<=5)p.topFives++;

            if(!rows.some(o=>o!==r&&total(o)<total(r)))p.lasts++;

            e.games.forEach((g,i)=>{
                const k=id(g);
                const a=p.games[k]??={coins:[],ranks:[]};

                a.coins.push(adjusted(e,g,r.s[i]));
                a.ranks.push(
                    1+rows.filter(o=>played(o,i)&&o.s[i]>r.s[i]).length
                );
            });
        }
    }

    const categories=[];

    function add(label,icon,unit,fn){
        const values=[...players.values()]
            .map(p=>({name:p.name,value:fn(p)}))
            .filter(p=>Number.isFinite(p.value))
            .map(p=>({
                ...p,
                value:Number(p.value.toFixed(unit==='count'?0:2))
            }));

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

    add('Individual first-place finishes',rank,'count',p=>p.firsts);
    add('Individual top-five finishes',rank,'count',p=>p.topFives);
    add('Individual last-place finishes',rank,'count',p=>p.lasts);
    add('Highest-scoring debuts',coin,'coins',p=>p.debut);

    add('Most consistent players',coin,'coins',p=>
        p.coins.length>=3
            ? Math.sqrt(avg(p.coins.map(v=>(v-avg(p.coins))**2)))
            : null
    );

    const seasonNumbers=[
        ...new Set(canon.map(e=>Number(e.season??1)))
    ].sort((a,b)=>a-b);

    for(let i=1;i<seasonNumbers.length;i++){
        const a=seasonNumbers[i-1],
              b=seasonNumbers[i];

        add('Most improved · Seasons '+a+' → '+b,coin,'coins',p=>{
            const x=p.seasonCoins[a],
                  y=p.seasonCoins[b];

            return x?.length>=3&&y?.length>=3
                ? avg(y)-avg(x)
                : null;
        });
    }

    // Game statistics

    for(const g of games){
        add(g.name+' average coins',g.icon,'coins',
            p=>mean(p.games[g.id]?.coins));

        add(g.name+' personal best',g.icon,'coins',
            p=>best(p.games[g.id]?.coins));

        add(g.name+' average placement',g.icon,'rank',
            p=>mean(p.games[g.id]?.ranks));

        add(g.name+' first-place finishes',g.icon,'count',
            p=>p.games[g.id]?.ranks.filter(r=>r===1).length??0);
    }

    // Team and participation statistics

    add('Events played',ev,'count',p=>p.events);
    add('Wins',crown,'count',p=>p.wins);
    add('Dodgebolt appearances',db,'count',p=>p.finals);

    add('Win rate',crown,'percent',
        p=>p.events>=3?100*p.wins/p.events:null);

    add('Dodgebolt rate',db,'percent',
        p=>p.events>=3?100*p.finals/p.events:null);

    add('Average team placement',rank,'rank',p=>mean(p.teamRanks));
    add('Dodgebolt losses',db,'count',p=>p.losses);
    add('Unique teammates',teammates,'count',p=>p.teammates.size);
    add('Unique team colours',teammates,'count',p=>p.colours.size);
    add('Events played without a win',ev,'count',p=>p.events-p.wins);
    add('Most consecutive events played',ev,'count',p=>p.maxEventRun);
    add('Most consecutive wins',crown,'count',p=>p.maxWinRun);
    add('Most consecutive Dodgebolt appearances',db,'count',p=>p.maxFinalRun);
    add('Unique teammates won with',teammates,'count',p=>p.wonWith.size);

    // Events teamed with a specific player

    const teammateQuestions=[...players.entries()].map(([key,reference])=>({
        label:'Events teamed with '+reference.name,

        icon:'https://whiscey.net/render/skin/'+
            encodeURIComponent(reference.name)+'/face?size=128',

        unit:'count',

        values:[...players.entries()]
            .filter(([k])=>k!==key)
            .map(([k,p])=>({
                name:p.name,
                value:p.teammateCounts.get(key)||0
            }))
    })).filter(c=>new Set(c.values.map(p=>p.value)).size>1);

    if(teammateQuestions.length){
        categories.push({
            label:'Events teamed with a player',
            icon:teammates,
            unit:'count',
            values:[],
            variants:teammateQuestions
        });
    }

    // Events played on specific team colours

    const teamColours=[
        'red','orange','yellow','lime','green',
        'cyan','aqua','blue','purple','pink'
    ];

    const colourQuestions=teamColours.map(colour=>({
        label:'Events played on '+colour[0].toUpperCase()+colour.slice(1),

        icon:'assets/teams/'+colour+'.webp',

        unit:'count',

        values:[...players.values()].map(p=>({
            name:p.name,
            value:p.colourCounts.get(colour)||0
        }))
    })).filter(c=>new Set(c.values.map(p=>p.value)).size>1);

    if(colourQuestions.length){
        categories.push({
            label:'Events played on a colour',
            icon:teammates,
            unit:'count',
            values:[],
            variants:colourQuestions
        });
    }

    return categories;
}


/* ==========================================
   BUILD LEADERBOARD QUESTIONS
   ========================================== */

function buildLeaderboardQuestions(events, games, fullEvent) {

    const canon=events.filter(e=>!e.noncanon&&e.canon!==false)
        .slice()
        .sort((a,b)=>Number(a.id)-Number(b.id));

    const families=[];

    function addFamily(key,variants){

        const boards=variants.map(c=>{

            const ascending=
                /Lowest event score$|Most consistent players$/.test(c.label) ||
                (c.unit==='rank'&&!/Worst event placement$/.test(c.label));

            const compare=(a,b)=>
                (ascending?a.value-b.value:b.value-a.value) ||
                (a.name<b.name?-1:a.name>b.name?1:0);

            const allValues=c.values
                .filter(p=>Number.isFinite(p.value))
                .slice()
                .sort(compare);

            // Never include players with zero counts or zero rates.

            const values=allValues.filter(p=>
                c.unit!=='count'&&c.unit!=='percent'||p.value>0
            );

            return {
                ...c,
                values,
                ascending,
                allValues
            };

        }).filter(c=>
            c.values.length>=5 &&
            new Set(c.values.map(p=>p.value)).size>1
        );

        if(boards.length){
            families.push({key,boards});
        }
    }

    const career=buildLeaderboardStats(events,games,fullEvent);

    for(const c of career){

        addFamily(c.label,(c.variants||[c]).map(v=>({

            ...v,

            description:
                v.label==='Most consistent players'
                    ? 'Lowest standard deviation of normalised event coins · 3+ events'

                : v.label.startsWith('Most improved')
                    ? 'Change in normalised average coins · 3+ events per season'

                : v.label==='Highest-scoring debuts'
                    ? 'Normalised coins in first canon event'

                : /Most consecutive/.test(v.label)
                    ? 'Longest streak across consecutive canon events'

                : /first-place finishes|top-five finishes|last-place finishes/.test(v.label)
                    ? 'Full-event individual placements · Canon events'

                : 'All canon events · '+(
                    v.unit==='coins'
                        ? 'Normalised individual coins'
                        : v.unit==='rank'
                            ? 'Individual or team placement'
                            : 'Career statistics'
                )

        })));
    }

    const names=e=>[
        ...new Map(
            e.teams.flatMap(t=>t.players)
                .map(n=>[n.toLowerCase(),n])
        ).values()
    ];

    const scoresFor=(e,n)=>Object.entries(e.scores||{})
        .find(([k])=>k.toLowerCase()===n.toLowerCase())?.[1];

    const played=(e,n,i)=>{

        const score=scoresFor(e,n)?.[i];

        const flags=Object.entries(e.participation||{})
            .find(([k])=>k.toLowerCase()===n.toLowerCase())?.[1];

        return typeof score==='number' &&
            Number.isFinite(score) &&
            flags?.[i]!==false;
    };

    // Historical individual event leaderboards

    addFamily('Individual event results',canon.map(e=>({

        label:e.name+' · Individual leaderboard',

        icon:'assets/stats/coin.webp',

        unit:'coins',

        description:'Recorded unmultiplied event coins',

        values:names(e)
            .filter(n=>e.games.some((g,i)=>played(e,n,i)))
            .map(name=>({
                name,
                value:e.games.reduce((sum,g,i)=>
                    sum+(played(e,name,i)?scoresFor(e,name)[i]:0),0)
            }))
    })));

    // Historical game leaderboards

    for(const game of games){

        addFamily(game.name+' event results',canon.flatMap(e=>{

            const i=e.games.findIndex(g=>
                (typeof g==='string'?g:g.id)===game.id
            );

            return i<0?[]:[{

                label:e.name+' · '+game.name,

                icon:game.icon,

                unit:'coins',

                description:'Recorded unmultiplied game coins',

                values:names(e)
                    .filter(n=>played(e,n,i))
                    .map(name=>({
                        name,
                        value:scoresFor(e,name)[i]
                    }))
            }];

        }));
    }

    // Season leaderboards

    for(const season of [...new Set(canon.map(e=>e.season??1))]){

        const seasonEvents=canon.filter(e=>(e.season??1)===season);

        const stats=buildLeaderboardStats(seasonEvents,games,fullEvent);

        addFamily('Season '+season,stats.filter(c=>[

            'Average event coins',
            'Highest event score',
            'Average event placement',
            'Total career coins',
            'Events played',
            'Wins',
            'Dodgebolt appearances'

        ].includes(c.label)).map(c=>({

            ...c,

            label:'Season '+season+' · '+
                c.label.replace('Total career coins','Total coins'),

            description:c.unit==='coins'
                ? 'Normalised individual coins within this season'
                : 'Canon events in this season'

        })));
    }

    return families;
}


/* ==========================================
   LEADERBOARD ROUND
   ========================================== */

function makeLeaderboardRound(board,size,missingIndex=null){

    const key=name=>name.trim().toLowerCase();

    const rows=board.values.slice(0,size).map((p,i,all)=>({

        value:p.value,

        rank:i&&p.value===all[i-1].value
            ? all.findIndex(x=>x.value===p.value)+1
            : i+1,

        name:missingIndex!==null&&i!==missingIndex
            ? p.name
            : null,

        given:missingIndex!==null&&i!==missingIndex

    }));

    // Players tied at the cutoff are eligible answers.

    const eligible=board.values.filter(p=>

        rows.some(r=>!r.given&&r.value===p.value) &&

        !rows.some(r=>r.given&&key(r.name)===key(p.name))
    );

    const byName=new Map(eligible.map(p=>[key(p.name),p]));

    const found=new Set(),
          guessed=new Set();

    return {

        rows,
        size,
        target:missingIndex===null?size:1,
        missingIndex,
        board,
        found,
        guessed,
        eligible,

        guess(name){

            const k=key(name);

            if(guessed.has(k)||rows.some(r=>r.given&&key(r.name)===k)){
                return {status:'duplicate'};
            }

            guessed.add(k);

            const player=byName.get(k);

            const index=player
                ? rows.findIndex(r=>r.value===player.value&&!r.name)
                : -1;

            if(index<0){
                return {
                    status:player?'tie-filled':'wrong'
                };
            }

            rows[index].name=player.name;

            found.add(k);

            return {
                status:'correct',
                index
            };
        },

        reveal(){

            for(const row of rows){

                if(row.name)continue;

                const p=eligible.find(p=>

                    p.value===row.value &&

                    !found.has(key(p.name)) &&

                    !rows.some(r=>r.name&&key(r.name)===key(p.name))
                );

                if(p){
                    row.name=p.name;
                    row.revealed=true;
                }
            }
        }
    };
}


/* ==========================================
   AUTOCOMPLETE
   ========================================== */

function findLeaderboardPlayers(roster,query,limit=8){

    const q=query.trim().toLowerCase();

    if(!q)return [];

    return roster
        .filter(name=>name.toLowerCase().includes(q))
        .sort((a,b)=>
            Number(!a.toLowerCase().startsWith(q))-
            Number(!b.toLowerCase().startsWith(q)) ||
            a.localeCompare(b)
        )
        .slice(0,limit);
}


/* ==========================================
   NAME THE LEADERBOARD
   ========================================== */

if(typeof document!=='undefined')
document.addEventListener('DOMContentLoaded',()=>{

    const $=id=>document.getElementById('ntl-'+id);

    if(!$('start'))return;

    if(
        !Array.isArray(window.MCCC_EVENTS) ||
        !Array.isArray(window.MCCC_GAMES) ||
        typeof window.MCCC_PLAYED_FULL_EVENT!=='function'
    ){

        $('play').disabled=true;
        $('start-error').hidden=false;

        $('start-error').textContent=
            'Event statistics could not be loaded.';

        return;
    }

    const families=buildLeaderboardQuestions(
        window.MCCC_EVENTS,
        window.MCCC_GAMES,
        window.MCCC_PLAYED_FULL_EVENT
    );

    const key=n=>n.trim().toLowerCase();

    const rosterNames=[
        ...new Map(
            window.MCCC_EVENTS
                .flatMap(e=>e.teams.flatMap(t=>t.players))
                .concat(window.MCCC_PLAYERS||[])
                .map(n=>[key(n),n])
        ).values()
    ];

    const roster=new Set(rosterNames.map(key));

    // Random leaderboard sizes

    const sizes=[5,10,15,20];

    const pick=a=>a[Math.floor(Math.random()*a.length)];

    let streak=0,
        best=0,
        lives=0,
        maxLives=0;

    let perfects=0,
        wrongNames=[],
        guessLog=[],
        phase='active',
        restoring=false;

    const runKey='mccc-ntl-run-v2';

    let round=null,
        finished=true,
        used=new Set(),
        lastFamily='';

    let soundEnabled=true;


    /* ======================================
       LOCAL STORAGE
       ====================================== */

    const getLocal=k=>{
        try{
            return localStorage.getItem(k);
        }catch{
            return null;
        }
    };

    const setLocal=(k,v)=>{
        try{
            localStorage.setItem(k,v);
        }catch{}
    };


    /* ======================================
       SOUND
       ====================================== */

    soundEnabled=getLocal('mccc-hol-sound')!=='off';

    const sounds=Object.fromEntries(

        ['smallcoins','death','queue_success'].map(name=>{

            const audio=new Audio('assets/sounds/'+name+'.ogg');

            audio.volume=.45;
            audio.preload='auto';

            return [name,audio];
        })
    );

    function sound(name){

        if(!soundEnabled)return;

        const audio=sounds[name];

        audio.currentTime=0;

        audio.play().catch(()=>{});
    }

    function updateSound(){

        $('sound').textContent=
            soundEnabled?'🔊 Sound on':'🔇 Sound off';

        $('sound').setAttribute(
            'aria-pressed',
            String(soundEnabled)
        );
    }

    $('sound').onclick=()=>{

        soundEnabled=!soundEnabled;

        setLocal(
            'mccc-hol-sound',
            soundEnabled?'on':'off'
        );

        if(!soundEnabled){
            Object.values(sounds).forEach(a=>a.pause());
        }

        updateSound();
    };

    updateSound();


    /* ======================================
       SAVE GAME
       ====================================== */

    const bestKey=()=> 'mccc-ntl-best-random';

    const clearRun=()=>{
        try{
            localStorage.removeItem(runKey);
        }catch{}
    };

    function snapshot(){

        return {

            version:2,

            gameMode:'classic',
            difficulty:'easy',
            mode:'random',

            streak,
            perfects,
            lives,
            maxLives,
            phase,

            board:round.board,
            size:round.size,
            missingIndex:round.missingIndex,

            guesses:[...round.guessed],

            wrongNames,
            guessLog,

            used:[...used],
            lastFamily
        };
    }

    function saveRun(){

        if(!round||restoring)return;

        const state=snapshot();

        if(phase==='lost'){
            clearRun();
        }else{
            setLocal(runKey,JSON.stringify(state));
        }
    }

    function readState(k){

        try{
            return JSON.parse(getLocal(k));
        }catch{
            return null;
        }
    }


    /* ======================================
       SCORE AND HEARTS
       ====================================== */

    function updateStats(){

        $('streak').textContent=streak;
        $('best').textContent=best;

        $('lives').textContent=
            round?lives+' / '+maxLives:'—';

        $('lives').setAttribute(
            'aria-label',
            round
                ? lives+' lives remaining out of '+maxLives
                : 'Not started'
        );

        const hearts=$('hearts');

        const previous=hearts.children.length===maxLives;

        if(!round){
            hearts.replaceChildren();
            return;
        }

        if(!previous){

            hearts.replaceChildren();

            for(let i=0;i<maxLives;i++){

                const heart=document.createElement('span');

                heart.textContent='♥';
                heart.className='ntl-heart';

                hearts.append(heart);
            }
        }

        Array.from(hearts.children).forEach((heart,i)=>{

            const lost=i>=lives;

            if(
                lost &&
                !heart.classList.contains('ntl-heart-lost') &&
                previous
            ){

                heart.classList.remove('ntl-heart-break');

                void heart.offsetWidth;

                heart.classList.add('ntl-heart-break');
            }

            heart.classList.toggle('ntl-heart-lost',lost);

            if(!lost){
                heart.classList.remove('ntl-heart-break');
            }
        });
    }

    function loadBest(){

        best=Number(getLocal(bestKey()))||0;

        updateStats();
    }

    function feedback(message,status=''){

        $('feedback').textContent=message;
        $('feedback').dataset.status=status;
    }


    /* ======================================
       RANDOM LEADERBOARD SELECTION
       ====================================== */

    function matchingFamilies(size){

        return families.map(f=>({

            ...f,

            boards:f.boards.filter(b=>

                b.values.length>=size &&

                // Never show a leaderboard containing zero-value answers.

                b.values.slice(0,size).every(p=>p.value!==0) &&

                new Set(
                    b.values.slice(0,size).map(p=>p.value)
                ).size>1 &&

                !used.has(b.label)

            )

        })).filter(f=>f.boards.length);
    }

    function getBoard(){

        const optionsFor=()=>sizes.map(size=>({

            size,
            pool:matchingFamilies(size)

        })).filter(o=>o.pool.length);

        let options=optionsFor();

        if(!options.length){

            used.clear();

            options=optionsFor();
        }

        if(!options.length)return null;

        const {size,pool}=pick(options);

        const different=pool.filter(f=>f.key!==lastFamily);

        const family=pick(
            different.length?different:pool
        );

        const board=pick(family.boards);

        lastFamily=family.key;

        used.add(board.label);

        return makeLeaderboardRound(board,size);
    }

    function format(value,unit){

        return value.toLocaleString('en-IE',{
            maximumFractionDigits:2
        })+(unit==='percent'?'%':'');
    }


    /* ======================================
       PLAYER FACES
       ====================================== */

    const faceCache=new Map();

    function preloadFace(name){

        if(!faceCache.has(name)){

            const image=new Image();

            image.src=
                'https://whiscey.net/render/skin/'+
                encodeURIComponent(name)+
                '/face?size=128';

            faceCache.set(name,image);
        }

        return faceCache.get(name);
    }

    function playerAvatar(name){

        const avatar=document.createElement('span');

        avatar.className='ntl-avatar';

        avatar.setAttribute('aria-hidden','true');

        avatar.textContent='?';

        if(name){

            const image=preloadFace(name);

            const face=image.cloneNode();

            face.alt='';
            face.className='ntl-face';

            const show=()=>{

                if(face.naturalWidth){
                    avatar.classList.add('ntl-avatar-ready');
                }
            };

            face.addEventListener('load',show,{once:true});

            avatar.append(face);

            if(face.complete)show();
        }

        return avatar;
    }


    /* ======================================
       PLAYER AUTOCOMPLETE
       ====================================== */

    const input=$('guess'),
          suggestions=$('suggestions');

    let matches=[],
        activeIndex=-1;

    function closeSuggestions(){

        matches=[];
        activeIndex=-1;

        suggestions.hidden=true;
        suggestions.replaceChildren();

        input.setAttribute('aria-expanded','false');
        input.removeAttribute('aria-activedescendant');
    }

    function selectSuggestion(index){

        if(!matches[index])return;

        input.value=matches[index];

        closeSuggestions();

        input.focus();
    }

    function highlightSuggestion(index){

        activeIndex=index;

        Array.from(suggestions.children).forEach((option,i)=>{

            option.setAttribute(
                'aria-selected',
                String(i===index)
            );

            option.classList.toggle(
                'ntl-option-active',
                i===index
            );
        });

        if(index>=0){

            const option=suggestions.children[index];

            input.setAttribute(
                'aria-activedescendant',
                option.id
            );

            option.scrollIntoView({
                block:'nearest'
            });

        }else{

            input.removeAttribute('aria-activedescendant');
        }
    }

    function refreshSuggestions(){

        if(finished){

            closeSuggestions();

            return;
        }

        const names=findLeaderboardPlayers(
            rosterNames,
            input.value
        );

        closeSuggestions();

        // An exact username is already ready to submit.

        if(
            !names.length ||
            (
                names.length===1 &&
                key(names[0])===key(input.value)
            )
        )return;

        matches=names;

        names.forEach((name,index)=>{

            const option=document.createElement('li');

            option.id='ntl-option-'+index;
            option.className='ntl-option';

            option.setAttribute('role','option');
            option.setAttribute('aria-selected','false');

            option.append(
                playerAvatar(name),
                document.createTextNode(name)
            );

            option.addEventListener(
                'pointerdown',
                e=>e.preventDefault()
            );

            option.addEventListener(
                'click',
                ()=>selectSuggestion(index)
            );

            suggestions.append(option);
        });

        suggestions.hidden=false;

        input.setAttribute('aria-expanded','true');
    }

    input.addEventListener('input',refreshSuggestions);

    input.addEventListener('keydown',e=>{

        if(e.key==='Escape'){

            closeSuggestions();

            return;
        }

        if(e.key==='ArrowDown'||e.key==='ArrowUp'){

            if(suggestions.hidden){
                refreshSuggestions();
            }

            if(!matches.length)return;

            e.preventDefault();

            const next=e.key==='ArrowDown'

                ? (activeIndex+1)%matches.length

                : activeIndex<=0
                    ? matches.length-1
                    : activeIndex-1;

            highlightSuggestion(next);

        }else if(
            e.key==='Enter' &&
            activeIndex>=0 &&
            !suggestions.hidden
        ){

            e.preventDefault();

            selectSuggestion(activeIndex);

        }else if(e.key==='Tab'){

            if(
                !e.shiftKey &&
                !suggestions.hidden &&
                matches.length
            ){

                e.preventDefault();

                const exactIndex=matches.findIndex(
                    name=>key(name)===key(input.value)
                );

                selectSuggestion(
                    activeIndex>=0
                        ? activeIndex
                        : exactIndex>=0
                            ? exactIndex
                            : 0
                );

            }else{

                closeSuggestions();
            }
        }
    });

    input.addEventListener('blur',e=>{

        if(!suggestions.contains(e.relatedTarget)){
            closeSuggestions();
        }
    });

    document.addEventListener('pointerdown',e=>{

        if(
            !suggestions.contains(e.target) &&
            e.target!==input
        ){
            closeSuggestions();
        }
    });


    /* ======================================
       LEADERBOARD TABLE
       ====================================== */

    function renderRows(newIndex=-1){

        // Keep already-revealed images in the DOM.

        round.rows.forEach((r,i)=>{

            let tr=$('rows').children[i];

            if(!tr){

                tr=document.createElement('tr');

                for(let j=0;j<3;j++){
                    tr.append(document.createElement('td'));
                }

                tr.children[0].textContent=r.rank;

                tr.children[2].textContent=
                    format(r.value,round.board.unit);

                $('rows').append(tr);
            }

            if(tr.dataset.name===(r.name||''))return;

            tr.dataset.name=r.name||'';

            tr.className=
                r.given
                    ? 'ntl-given'
                    : r.name
                        ? r.revealed
                            ? 'ntl-revealed'
                            : 'ntl-correct'
                        : 'ntl-unknown';

            if(i===newIndex){
                tr.classList.add('ntl-new');
            }

            const cell=document.createElement('span');

            cell.className='ntl-player';

            const name=document.createElement('span');

            name.className='ntl-player-name';

            name.textContent=r.name||'???';

            cell.append(
                playerAvatar(r.name),
                name
            );

            if(r.name&&!r.revealed&&!r.given){

                const check=document.createElement('span');

                check.className='ntl-check';
                check.textContent='✓';

                check.setAttribute('aria-label','Correct');

                cell.append(check);
            }

            tr.children[1].replaceChildren(cell);
        });

        $('found').textContent=
            round.found.size+' / '+round.target+' found';

        $('progress').max=round.target;
        $('progress').value=round.found.size;
    }


    /* ======================================
       INCORRECT GUESS HISTORY
       ====================================== */

    function showHistory(){

        $('history').hidden=!wrongNames.length;

        $('history-count').textContent=wrongNames.length;

        const history=$('history-names');

        history.replaceChildren();

        for(const name of wrongNames){

            const entry=document.createElement('span');

            entry.className='ntl-history-player';

            entry.append(
                playerAvatar(name),
                document.createTextNode(name)
            );

            history.append(entry);
        }
    }


    /* ======================================
       DISPLAY CURRENT LEADERBOARD
       ====================================== */

    function showBoard(){

        $('start').hidden=true;
        $('round').hidden=false;
        $('result').hidden=true;

        $('form').hidden=false;
        $('give-up').hidden=false;
        $('menu').hidden=true;

        $('round-number').textContent=
            'Round '+(streak+1);

        $('size-label').textContent=
            'Top '+round.size;

        $('title').textContent=round.board.label;

        $('description').textContent=
            round.board.description||'';

        const icon=$('icon');

        icon.classList.remove('ntl-icon-ready');

        icon.onload=()=>{
            icon.classList.add('ntl-icon-ready');
        };

        icon.onerror=()=>{

            icon.onerror=null;

            icon.src='assets/stats/rank.webp';
        };

        icon.src=round.board.icon;

        if(icon.complete&&icon.naturalWidth){
            icon.classList.add('ntl-icon-ready');
        }

        $('value-label').textContent=
            round.board.unit==='rank'
                ? 'Placement'
                : round.board.unit==='coins'
                    ? 'Coins'
                    : round.board.unit==='percent'
                        ? 'Rate'
                        : 'Count';

        $('rows').replaceChildren();

        renderRows();
        updateStats();
        showHistory();

        $('guess').value='';

        closeSuggestions();

        feedback('');

        $('round').classList.remove('ntl-enter');

        void $('round').offsetWidth;

        $('round').classList.add('ntl-enter');
    }


    /* ======================================
       START NEXT ROUND
       ====================================== */

    function next(){

        round=getBoard();

        if(!round){

            $('round').hidden=true;
            $('start').hidden=false;

            $('start-error').hidden=false;

            $('start-error').textContent=
                'Not enough eligible statistics to play.';

            finished=true;

            clearRun();

            updateStats();

            return;
        }

        maxLives=
            round.size<=5
                ? 3
                : round.size<=15
                    ? 5
                    : 7;

        lives=maxLives;

        finished=false;
        phase='active';

        wrongNames=[];
        guessLog=[];

        showBoard();

        saveRun();

        $('guess').focus();
    }


    /* ======================================
       RESTORE SAVED GAME
       ====================================== */

    function restore(state){

        if(

            !state ||

            state.version!==2 ||

            state.gameMode!=='classic' ||

            state.difficulty!=='easy' ||

            state.mode!=='random' ||

            !state.board ||

            state.board.reverse ||

            !Array.isArray(state.board.values) ||

            !sizes.includes(state.size) ||

            state.board.values
                .slice(0,state.size)
                .some(p=>p.value===0) ||

            state.missingIndex!=null ||

            !['active','won'].includes(state.phase)

        )return false;

        restoring=true;

        streak=state.streak;
        perfects=state.perfects||0;

        lives=state.lives;
        maxLives=state.maxLives;

        phase=state.phase;

        wrongNames=state.wrongNames||[];
        guessLog=state.guessLog||[];

        used=new Set(state.used||[]);

        lastFamily=state.lastFamily||'';

        round=makeLeaderboardRound(
            state.board,
            state.size
        );

        for(const name of state.guesses||[]){
            round.guess(name);
        }

        finished=phase!=='active';

        loadBest();

        showBoard();

        restoring=false;

        if(finished){

            showResult(phase==='won',false);

        }else{

            feedback('Run restored.');

            saveRun();
        }

        return true;
    }

    function start(){

        streak=0;
        perfects=0;

        used.clear();

        lastFamily='';

        loadBest();

        sound('queue_success');

        next();
    }


    /* ======================================
       ROUND RESULTS
       ====================================== */

    function showResult(won,animate=true){

        finished=true;

        closeSuggestions();

        $('form').hidden=true;
        $('give-up').hidden=true;
        $('menu').hidden=false;

        if(!won){

            round.reveal();

            renderRows();
        }

        $('result').hidden=false;

        $('next').hidden=!won;
        $('restart').hidden=won;
        $('copy').hidden=won;

        $('copy').textContent='Copy result';

        const perfect=won&&wrongNames.length===0;

        $('result').classList.toggle(
            'ntl-perfect',
            perfect
        );

        $('result-title').textContent=

            perfect
                ? 'Perfect round!'
                : won
                    ? 'Leaderboard complete!'
                    : 'Game over';

        $('result-text').textContent=won

            ? 'Streak: '+streak+
              ' · Perfect rounds: '+perfects+
              ' · Press Enter to continue.'

            : 'Streak: '+streak+
              ' · '+round.found.size+
              ' / '+round.target+
              ' found · '+wrongNames.length+
              ' incorrect';

        updateStats();

        showHistory();

        if(won){

            $('next').focus({
                preventScroll:true
            });

            if(animate&&$('result').scrollIntoView){

                const reduce=
                    typeof matchMedia==='function' &&
                    matchMedia('(prefers-reduced-motion: reduce)').matches;

                $('result').scrollIntoView({
                    block:'nearest',
                    behavior:reduce?'auto':'smooth'
                });
            }

        }else{

            $('restart').focus({
                preventScroll:true
            });
        }
    }


    /* ======================================
       FINISH ROUND
       ====================================== */

    function finish(won){

        finished=true;

        if(won){

            streak++;

            if(!wrongNames.length){
                perfects++;
            }

            if(streak>best){

                best=streak;

                setLocal(bestKey(),best);
            }

        }else{

            sound('death');
        }

        phase=won?'won':'lost';

        saveRun();

        showResult(won);
    }


    /* ======================================
       SUBMIT ANSWER
       ====================================== */

    $('form').addEventListener('submit',e=>{

        e.preventDefault();

        if(finished||$('give-up-dialog').open)return;

        const name=$('guess').value.trim();

        if(!name)return;

        closeSuggestions();

        if(!roster.has(key(name))){

            feedback('Player not found. Check the spelling.');

            $('guess').select();

            return;
        }

        const result=round.guess(name);

        $('guess').value='';

        $('guess').focus({
            preventScroll:true
        });

        if(result.status==='duplicate'){

            feedback('You already guessed that player.');

            return;
        }

        if(result.status==='tie-filled'){

            feedback(
                'That player is tied with a position you have already filled.'
            );

            return;
        }

        if(result.status==='correct'){

            guessLog.push(true);

            renderRows(result.index);

            sound('smallcoins');

            feedback(

                '✓ '+round.rows[result.index].name+
                ' — #'+round.rows[result.index].rank+
                ' on this leaderboard',

                'correct'
            );

            if(round.found.size===round.target){

                finish(true);

            }else{

                saveRun();

                const row=$('rows').children[result.index];

                if(row?.scrollIntoView){

                    const reduce=
                        typeof matchMedia==='function' &&
                        matchMedia('(prefers-reduced-motion: reduce)').matches;

                    row.scrollIntoView({
                        block:'nearest',
                        behavior:reduce?'auto':'smooth'
                    });
                }
            }

        }else{

            wrongNames.push(
                rosterNames.find(n=>key(n)===key(name))||name
            );

            guessLog.push(false);

            lives--;

            updateStats();

            showHistory();

            feedback(
                'Not on the remaining leaderboard.',
                'wrong'
            );

            if(lives<=0){

                finish(false);

            }else{

                sound('death');

                saveRun();
            }
        }
    });


    /* ======================================
       MANUAL ROUND ADVANCEMENT
       ====================================== */

    $('play').onclick=$('restart').onclick=start;

    function advance(){

        if(
            phase!=='won' ||
            !finished ||
            $('result').hidden
        )return;

        sound('queue_success');

        next();
    }

    // Allows mobile players to continue with the button.

    $('next').onclick=advance;

    // Press Enter to move to the next leaderboard.
    // No automatic advancement or countdown.

    document.addEventListener('keydown',e=>{

        if(

            e.key!=='Enter' ||

            phase!=='won' ||

            !finished ||

            $('result').hidden

        )return;

        // Allow other focused buttons to work normally.

        if(
            e.target?.closest?.('button') &&
            e.target!==$('next')
        )return;

        e.preventDefault();

        // Holding Enter cannot skip the result screen.

        if(!e.repeat&&!e.isComposing){

            advance();
        }
    });


    /* ======================================
       GIVE UP CONFIRMATION
       ====================================== */

    const giveUpDialog=$('give-up-dialog');

    function dismissGiveUp(){

        if(!giveUpDialog.open)return;

        giveUpDialog.close();

        $('give-up').focus();
    }

    $('give-up').onclick=()=>{

        if(finished||giveUpDialog.open)return;

        closeSuggestions();

        giveUpDialog.showModal();

        $('cancel-give-up').focus();
    };

    $('cancel-give-up').onclick=dismissGiveUp;

    giveUpDialog.addEventListener('cancel',e=>{

        e.preventDefault();

        dismissGiveUp();
    });

    giveUpDialog.addEventListener('click',e=>{

        if(e.target!==giveUpDialog)return;

        const bounds=giveUpDialog.getBoundingClientRect();

        if(

            e.clientX<bounds.left ||

            e.clientX>bounds.right ||

            e.clientY<bounds.top ||

            e.clientY>bounds.bottom

        ){

            dismissGiveUp();
        }
    });

    $('confirm-give-up').onclick=()=>{

        if(!giveUpDialog.open||finished)return;

        giveUpDialog.close();

        finish(false);
    };


    /* ======================================
       RETURN TO MENU
       ====================================== */

    $('menu').onclick=()=>{

        clearRun();

        round=null;

        streak=0;

        finished=true;

        closeSuggestions();

        $('round').hidden=true;
        $('start').hidden=false;

        loadBest();

        $('play').focus();
    };


    /* ======================================
       SHARE RESULT
       ====================================== */

    $('copy').onclick=async()=>{

        const text=

            'MCCC Name the Leaderboard'+

            ' | Streak: '+streak+

            ' | Perfect rounds: '+perfects+

            ' | Personal best: '+best+

            '\n'+location.href;

        try{

            await navigator.clipboard.writeText(text);

            $('copy').textContent='Copied!';

        }catch{

            window.prompt('Copy your result:',text);
        }
    };


    /* ======================================
       INITIALISE GAME
       ====================================== */

    loadBest();

    const saved=readState(runKey);

    if(saved){

        try{

            if(!restore(saved)){

                clearRun();
            }

        }catch{

            clearRun();

            round=null;

            finished=true;

            $('round').hidden=true;
            $('start').hidden=false;

            loadBest();
        }
    }

});