
// ====== State ======
let players = [];      // {name, avatar, team}
let scores = {};       // name -> score
let mode = 'classique';
let category = 'soft';
let currentCard = null;
let shotIntervalId = null;

// ====== Utilities ======
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const rand = n => Math.floor(Math.random() * n);
const choice = arr => arr[rand(arr.length)];
const shuffle = arr => arr.sort(() => Math.random() - 0.5);

function save() {
  localStorage.setItem('noobs.players', JSON.stringify(players));
  localStorage.setItem('noobs.scores', JSON.stringify(scores));
}
function load() {
  try {
    players = JSON.parse(localStorage.getItem('noobs.players')) || [];
    scores = JSON.parse(localStorage.getItem('noobs.scores')) || {};
  } catch(e){ players=[]; scores={}; }
}

// ====== Questions (PG-13) ======
const DECKS = {
  soft: [
    "Complimente {p} sur quelque chose de précis 🌟",
    "Raconte ta pire honte au collège 😅",
    "Montre la photo la plus récente de ta pellicule (si OK) 📸",
    "Imite l'emoji que {p} choisit 🤪",
    "Raconte une blague nulle et rigole fort 😂",
    "Danse 10s sans musique 🕺",
    "Échange ta place avec {p}",
    "Fais un high five à tout le monde ✋",
    "Confie un talent caché 🎭",
    "Dis 'vous êtes trop beaux' en regardant chacun dans les yeux 👀",
    "Fais deviner un film avec des mimes 🎬",
    "Choisis un thème musical, tout le monde fait un beat 5s 🎶",
    "Raconte un petit mensonge sur toi, les autres devinent 🤥",
    "Bois si tu parles en dormant 😴",
    "Ton last Google sans trap (si OK) 🔎",
    "Lis le dernier emoji récemment utilisé 😊",
    "Les gauchers boivent 2 gorgées ✋",
    "Raconte un souvenir d'enfance drôle 🧒",
    "Fais un toast pour {p} 🥂",
    "The floor is lava pendant 5s 🌋"
  ],
  hot: [
    "Regarde {p} dans les yeux et dis 3 qualités 😘",
    "Avoue ton plus gros flirt raté 💘",
    "Envoie un emoji 🔥 à quelqu'un dans tes DM (si OK)",
    "Donne un surnom mignon à {p}",
    "Mime une scène romantique de film 🎥",
    "Fais un compliment 'charme' à {p}",
    "Choisis deux joueurs qui doivent trinquer nez à nez 🥂",
    "Raconte un date awkward 😬",
    "Laisse {p} choisir une story embarrassante à raconter",
    "Montre ta meilleure pose 'magazine' 📸",
    "Applique un filtre selfie marrant et montre-le 🤳",
    "Décris ton 'red flag' assumé 🚩",
    "Appelle quelqu'un 'mon coeur' pendant 1 tour 💗",
    "Fais un clin d'œil à {p} et dis 'ce soir tu brilles' 😉",
    "Raconte un message que tu n'aurais jamais dû envoyer 📱",
    "Donne un massage des épaules 5s à {p}",
    "Avoue le plus gros râteau reçu 🧊",
    "Fais deviner ton dernier crush avec 3 indices 💬",
    "Désigne le meilleur sourire de la table 😄",
    "Fais un selfie de groupe immédiat 📸"
  ],
  ultra: [
    "Chuchote à l'oreille de {p} un compliment très audacieux 😏",
    "Laisse {p} écrire un message court (gentil) depuis ton tel (si OK)",
    "Danse collée 10s (si consentant) 💃🕺",
    "Raconte ton rêve le plus bizarre (sans filtre) 🌙",
    "Décris TON meilleur baiser (sans nommer) 💋",
    "Regardez-vous {p} et toi sans parler durant 15s",
    "Fais tourner une 'vérité piquante' sur toi 🔥",
    "Laisse {p} choisir ta bio de groupe pour 1 tour",
    "Écris un compliment audacieux sur un papier et donne-le à {p}",
    "Partage la chose la plus 'spicy' que tu as cuisinée 🌶️",
    "Montre ta 'pose confiante' 3s 🦚",
    "Fais un toast 'osé' pour le groupe 🥂",
    "Dis en 5 mots ta meilleure qualité au lit... en blaguant 😉",
    "Avoue un endroit insolite où tu as voulu embrasser quelqu'un",
    "Choisis 2 joueurs: ils font un check 'nez' 👃",
    "Duel de regard avec {p} — celui qui rit boit",
    "Ton 'green flag' irrésistible ✅",
    "Choisis une chanson et fais un mini playback 10s 🎤",
    "Raconte une 'almost' histoire croustillante 🙈",
    "Spin the bottle immédiatement 🍾"
  ],
  custom: []
};

// ====== Confetti (minimal) ======
const confettiCanvas = $('#confetti');
const ctx = confettiCanvas.getContext('2d');
let confs = [];
function resizeCanvas(){ const r = $('.game-card'); if(!r) return; const b = r.getBoundingClientRect(); confettiCanvas.width=b.width; confettiCanvas.height=b.height; }
window.addEventListener('resize', resizeCanvas);
function burstConfetti(type='soft'){
  resizeCanvas(); confs=[];
  const colors = type==='soft' ? ['#ff9ee2','#7cf6f6','#ffffff'] :
                 type==='hot' ? ['#ff2d2d','#ff9c00','#ffd6a5'] :
                 ['#ff007f','#ffdd00','#ffffff'];
  for(let i=0;i<120;i++){
    confs.push({x:confettiCanvas.width/2,y:confettiCanvas.height/2,
      vx:(Math.random()-0.5)*6, vy:(Math.random()-1.2)*6, g:0.15+Math.random()*0.2,
      r:2+Math.random()*4, c:colors[rand(colors.length)], a:1});
  }
  if(!burstConfetti.animating){ burstConfetti.animating=true; requestAnimationFrame(step); }
  function step(){
    ctx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);
    confs.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy; p.vy+=p.g; p.a-=0.008;
      ctx.globalAlpha=Math.max(p.a,0);
      ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    });
    ctx.globalAlpha=1;
    confs = confs.filter(p=>p.a>0 && p.y<confettiCanvas.height+10);
    if(confs.length) requestAnimationFrame(step); else burstConfetti.animating=false;
  }
}

// ====== Sounds (WebAudio simple) ======
let ac = null;
function beep(freq=600, dur=0.08, type='square'){
  try{
    ac = ac || new (window.AudioContext||window.webkitAudioContext)();
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type=type; o.frequency.value=freq; o.connect(g); g.connect(ac.destination);
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, ac.currentTime+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime+dur);
    o.start(); o.stop(ac.currentTime+dur+0.02);
  }catch(e){}
}

// ====== Players ======
function renderPlayers(){
  const list = $('#playerList'); list.innerHTML='';
  players.forEach((p,i)=>{
    const el = document.createElement('div'); el.className='pill';
    el.innerHTML = `${p.avatar||'🙂'} <strong>${p.name}</strong> <button class="kick" title="Retirer">✖</button>`;
    el.querySelector('.kick').onclick = ()=>{ scores[p.name]=0; players.splice(i,1); renderPlayers(); renderScores(); save(); };
    list.appendChild(el);
  });
}
function renderScores(){
  const s = $('#scores'); s.innerHTML='';
  players.forEach(p=>{
    if(!(p.name in scores)) scores[p.name]=0;
    const div=document.createElement('div'); div.className='score';
    div.innerHTML = `<div class="name">${p.avatar||'🙂'} ${p.name}</div><div class="pts">${scores[p.name]} pts</div>`;
    s.appendChild(div);
  });
}

$('#addPlayerBtn').onclick = ()=>{
  const name=$('#playerName').value.trim(); if(!name) return;
  const avatar=$('#playerAvatar').value.trim();
  players.push({name, avatar, team:null});
  scores[name]=0; $('#playerName').value=''; $('#playerAvatar').value='';
  renderPlayers(); renderScores(); save();
};

$('#autoTeamsBtn').onclick = ()=>{
  if(players.length<2) return alert('Ajoute au moins 2 joueurs');
  shuffle(players); const a=[], b=[];
  players.forEach((p,i)=>(i%2?a:b).push(p));
  a.forEach(p=>p.team='A'); b.forEach(p=>p.team='B');
  renderTeams();
};

function renderTeams(){
  const wrap = $('#teams'); wrap.innerHTML='';
  if(mode!=='equipe'){ wrap.innerHTML='<small>Astuce: utilise "Auto équipes" pour répartir.</small>'; return; }
  const teamA = players.filter(p=>p.team==='A'); const teamB = players.filter(p=>p.team==='B');
  wrap.innerHTML = `
    <div class="team"><h4>Équipe A</h4>${teamA.map(p=>`${p.avatar||'🙂'} ${p.name}`).join(' • ')||'<i>vide</i>'}</div>
    <div class="team"><h4>Équipe B</h4>${teamB.map(p=>`${p.avatar||'🙂'} ${p.name}`).join(' • ')||'<i>vide</i>'}</div>
  `;
}

// ====== Modes / Categories ======
$$('[data-mode]').forEach(b=>b.onclick=()=>{
  $$('[data-mode]').forEach(x=>x.classList.remove('active')); b.classList.add('active');
  mode = b.getAttribute('data-mode'); renderTeams();
});
$$('[data-cat]').forEach(b=>b.onclick=()=>{
  $$('[data-cat]').forEach(x=>x.classList.remove('active')); b.classList.add('active');
  category = b.getAttribute('data-cat');
});

$('#addCustomBtn').onclick = ()=>{
  const v = $('#customCardInput').value.trim();
  if(v){ DECKS.custom.push(v); $('#customCardInput').value=''; alert('Ajouté à Custom ✅'); }
};

// ====== Card Flow ======
function formatCard(text){
  if(!players.length) return text;
  const p = choice(players).name;
  return text.replace('{p}', p);
}

function flipTo(text){
  const gc = $('.game-card');
  const back = $('.card-back');
  back.innerHTML = text;
  gc.classList.add('is-flipped');
  setTimeout(()=>{
    $('.card-front').innerHTML = text;
    gc.classList.remove('is-flipped');
  }, 420);
}

function nextCard(){
  if(!players.length) return alert('Ajoute des joueurs');
  const deck = DECKS[category]; if(!deck.length) return alert('Aucune carte dans cette catégorie');
  const t = formatCard(choice(deck));
  currentCard = t;
  flipTo(t);
  // confetti by category
  burstConfetti(category==='soft'?'soft':category==='hot'?'hot':'ultra');
  beep(700, .06);
  // scoring: the targeted player gains a point for playing
  const targeted = players.find(p=> t.includes(p.name) );
  if(targeted){ scores[targeted.name] = (scores[targeted.name]||0)+1; renderScores(); save(); }
}

$('#nextBtn').onclick = nextCard;
$('#refuseBtn').onclick = ()=>{
  if(!players.length) return;
  const p = choice(players);
  scores[p.name] = (scores[p.name]||0)-1;
  flipTo(`${p.avatar||'🙂'} <b>${p.name}</b> a refusé → -1 pt 🍺`);
  renderScores(); beep(220,.08,'sawtooth'); save();
};

// ====== Shot Timer ======
$('#shotTimer').onchange = e=>{
  if(shotIntervalId){ clearInterval(shotIntervalId); shotIntervalId=null; }
  const val = +e.target.value; if(!val) return;
  shotIntervalId = setInterval(()=>{
    flipTo("⏱️ <b>Shot Time!</b> Tout le monde trinque 🥂");
    burstConfetti('hot'); beep(900,.09,'triangle');
  }, val);
};

// ====== Mini-jeux ======
$('#spinBottleBtn').onclick = ()=>{
  if(players.length<2) return alert('Ajoute des joueurs');
  const body = $('#modalBody');
  const names = players.map(p=>`${p.avatar||'🙂'} ${p.name}`);
  body.innerHTML = `
    <h3>🍾 Spin the Bottle</h3>
    <div id="bottleWrap" style="display:flex;align-items:center;justify-content:center;height:220px">
      <div id="bottle" style="font-size:120px; transform-origin:50% 60%;">🍾</div>
    </div>
    <div style="text-align:center"><button id="spinGo" class="btn">Tourner</button></div>
    <p id="spinResult" style="text-align:center;opacity:.8"></p>
  `;
  $('#modal').classList.remove('hidden');
  $('#spinGo').onclick = ()=>{
    const turns = 5 + Math.random()*5;
    const angle = turns*360 + Math.random()*360;
    const el = $('#bottle'); el.style.transition='transform 2000ms cubic-bezier(.2,.7,.2,1)';
    el.style.transform=`rotate(${angle}deg)`;
    const target = choice(players);
    setTimeout(()=>{
      $('#spinResult').innerHTML = `➡️ ${target.avatar||'🙂'} <b>${target.name}</b> !`;
      scores[target.name] = (scores[target.name]||0)+1; renderScores(); burstConfetti('soft'); beep(800,.09);
    }, 2100);
  };
};

$('#rpsBtn').onclick = ()=>{
  if(players.length<2) return alert('Ajoute des joueurs');
  const p1 = choice(players), p2 = choice(players.filter(x=>x!==p1));
  const body = $('#modalBody');
  body.innerHTML = `
    <h3>✊✋✌️ Pierre-Feuille-Ciseaux</h3>
    <p>${p1.avatar||'🙂'} <b>${p1.name}</b> vs ${p2.avatar||'🙂'} <b>${p2.name}</b></p>
    <div style="display:flex;gap:.6rem;justify-content:center">
      <button class="chip" data-move="rock">✊</button>
      <button class="chip" data-move="paper">✋</button>
      <button class="chip" data-move="scissors">✌️</button>
    </div>
    <p id="rpsRes" style="text-align:center;margin-top:.6rem;opacity:.85"></p>
  `;
  $('#modal').classList.remove('hidden');
  $$('#modalBody .chip').forEach(b=>b.onclick=()=>{
    const p1m=b.dataset.move; const moves=['rock','paper','scissors']; const p2m=choice(moves);
    const win = (a,b)=>(a==='rock'&&b==='scissors')||(a==='scissors'&&b==='paper')||(a==='paper'&&b==='rock');
    let msg = `${emoji(p1m)} vs ${emoji(p2m)} → `;
    if(p1m===p2m){ msg+='Égalité 😄'; }
    else if(win(p1m,p2m)){ msg+=`${p1.name} gagne !`; scores[p1.name]++; }
    else { msg+=`${p2.name} gagne !`; scores[p2.name]++; }
    $('#rpsRes').innerHTML = msg; renderScores(); burstConfetti('soft'); beep(700,.08);
  });
  function emoji(m){ return m==='rock'?'✊':m==='paper'?'✋':'✌️'; }
});

$('#musicBtn').onclick = ()=>{
  const note = choice(['🎵','🎶','🎼','🎺','🎸','🎤','🥁']);
  const body = $('#modalBody');
  body.innerHTML = `
    <h3>🎶 Gage musical</h3>
    <p>Le joueur tiré doit chanter une note ${note} pendant 3...2...1 !</p>
    <div style="display:flex;gap:.3rem;justify-content:center;margin:.6rem 0">
      <div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>
    </div>
    <div style="text-align:center"><button id="musicGo" class="btn">Tirer un joueur</button></div>
    <p id="musicRes" style="text-align:center;opacity:.8"></p>
  `;
  $('#modal').classList.remove('hidden');
  const bars = ()=>$$('#modalBody .bar').forEach((b,i)=>{ b.style.cssText='width:10px;height:40px;background:var(--accent);animation: eq 900ms ease '+(i*90)+'ms infinite'; });
  bars();
  $('#musicGo').onclick = ()=>{
    const p = choice(players);
    $('#musicRes').innerHTML = `${p.avatar||'🙂'} <b>${p.name}</b> → ${note}`;
    scores[p.name]++; renderScores(); burstConfetti('soft'); beep(880,.2,'sine');
  };
};
// equalizer animation
const style = document.createElement('style');
style.textContent = `@keyframes eq{0%{transform:scaleY(.2)}50%{transform:scaleY(1)}100%{transform:scaleY(.2)}}`;
document.head.appendChild(style);

$('#closeModal').onclick = ()=>$('#modal').classList.add('hidden');
window.addEventListener('click', e=>{ if(e.target.id==='modal') $('#modal').classList.add('hidden'); });

// ====== End Game ======
$('#endBtn').onclick = ()=>{
  const arr = Object.keys(scores).map(k=>({name:k, pts:scores[k], avatar:(players.find(p=>p.name===k)||{}).avatar}));
  arr.sort((a,b)=>b.pts-a.pts);
  const podium = $('#podium'); podium.innerHTML='';
  const ranks = [arr[0], arr[1], arr[2]].filter(Boolean);
  ['p2','p1','p3'].forEach((cl,idx)=>{
    const r = ranks[idx]; if(!r) return;
    const d = document.createElement('div'); d.className = 'p '+(idx===0?'p1':idx===1?'p2':'p3');
    d.innerHTML = `<h3>${idx===0?'🥇':idx===1?'🥈':'🥉'}</h3><div style="font-size:1.2rem">${r.avatar||'🙂'} ${r.name}</div><div>${r.pts} pts</div>`;
    podium.appendChild(d);
  });
  $('#endScreen').classList.remove('hidden'); burstConfetti('hot');
};
$('#restartBtn').onclick = ()=>{ $('#endScreen').classList.add('hidden'); };

// ====== Theme & Install & Reset ======
$('#themeSelect').onchange = e=>{ document.body.className = e.target.value; };
$('#resetBtn').onclick = ()=>{ if(confirm('Réinitialiser ?')){ localStorage.clear(); location.reload(); } };

// PWA install prompt
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); deferredPrompt=e; $('#installBtn').classList.remove('ghost'); });
$('#installBtn').onclick = async ()=>{ if(deferredPrompt){ deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; } };

// ====== Init ======
window.addEventListener('load', ()=>{
  // Splash
  setTimeout(()=>{ $('#splash').style.display='none'; $('#app').classList.remove('hidden'); }, 2400);
  load(); renderPlayers(); renderScores(); renderTeams();
});
