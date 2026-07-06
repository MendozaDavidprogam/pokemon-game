
const API          = "https://pokeapi.co/api/v2";
const SPR_ANIM     = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated";
const SPR_STATIC   = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
const SPR_ITEMS    = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items";
const SAVE_KEY     = "rutaSalvaje_v3";
const MIN_ID = 1, MAX_ID = 386;
const SHINY_CHANCE = 1/150;
const DROP_CHANCE  = 0.10;

// TABLA DE TIPOS (18x18, solo valores no-1.0)
const TYPE_CHART = {
  normal:   {rock:.5,ghost:0,steel:.5},
  fire:     {fire:.5,water:.5,grass:2,ice:2,bug:2,rock:.5,dragon:.5,steel:2},
  water:    {fire:2,water:.5,grass:.5,ground:2,rock:2,dragon:.5},
  electric: {water:2,electric:.5,grass:.5,ground:0,flying:2,dragon:.5},
  grass:    {fire:.5,water:2,grass:.5,poison:.5,ground:2,flying:.5,bug:.5,rock:2,dragon:.5,steel:.5},
  ice:      {water:.5,grass:2,ice:.5,ground:2,flying:2,dragon:2,steel:.5,fire:.5},
  fighting: {normal:2,ice:2,poison:.5,flying:.5,psychic:.5,bug:.5,rock:2,ghost:0,dark:2,steel:2,fairy:.5},
  poison:   {grass:2,poison:.5,ground:.5,rock:.5,ghost:.5,steel:0,fairy:2},
  ground:   {fire:2,electric:2,grass:.5,poison:2,flying:0,bug:.5,rock:2,steel:2},
  flying:   {electric:.5,grass:2,fighting:2,bug:2,rock:.5,steel:.5},
  psychic:  {fighting:2,poison:2,psychic:.5,dark:0,steel:.5},
  bug:      {fire:.5,grass:2,fighting:.5,poison:.5,flying:.5,psychic:2,ghost:.5,dark:2,steel:.5,fairy:.5},
  rock:     {fire:2,ice:2,fighting:.5,ground:.5,flying:2,bug:2,steel:.5},
  ghost:    {normal:0,psychic:2,ghost:2,dark:.5},
  dragon:   {dragon:2,steel:.5,fairy:0},
  dark:     {fighting:.5,psychic:2,ghost:2,dark:.5,fairy:.5},
  steel:    {fire:.5,water:.5,electric:.5,ice:2,rock:2,steel:.5,fairy:2},
  fairy:    {fighting:2,dragon:2,dark:2,fire:.5,poison:.5,steel:.5},
};

function typeEffectiveness(atkType, defTypes) {
  let m = 1;
  (defTypes||[]).forEach(dt => { m *= (TYPE_CHART[atkType]||{})[dt] ?? 1; });
  return m;
}

// TIPOS → COLORES CSS

const TYPE_COLOR = {
  fire:"tc-fire",water:"tc-water",grass:"tc-grass",electric:"tc-electric",
  ice:"tc-ice",fighting:"tc-fighting",poison:"tc-poison",ground:"tc-ground",
  flying:"tc-flying",psychic:"tc-psychic",bug:"tc-bug",rock:"tc-rock",
  ghost:"tc-ghost",dragon:"tc-dragon",dark:"tc-dark",steel:"tc-steel",
  fairy:"tc-fairy",normal:"tc-normal",
};

// OBJETOS

const ITEMS = {
  "potion":     {label:"Poción",       sprite:`${SPR_ITEMS}/potion.png`},
  "great-ball": {label:"Superball",    sprite:`${SPR_ITEMS}/great-ball.png`},
  "oran-berry": {label:"Baya Aranja",  sprite:`${SPR_ITEMS}/oran-berry.png`},
  "rare-candy": {label:"Caramelo Raro",sprite:`${SPR_ITEMS}/rare-candy.png`},
  "revive":     {label:"Revivir",      sprite:`${SPR_ITEMS}/revive.png`},
  "lucky-egg":  {label:"Huevo Suerte", sprite:`${SPR_ITEMS}/lucky-egg.png`},
};
const ITEM_KEYS = Object.keys(ITEMS);

// POKÉBALLS

const BALLS = {
  "poke-ball":  {label:"Pokéball",    rarity:"Común",       mult:1,    sprite:`${SPR_ITEMS}/poke-ball.png`},
  "great-ball": {label:"Superball",   rarity:"Poco común",  mult:1.5,  sprite:`${SPR_ITEMS}/great-ball.png`},
  "ultra-ball": {label:"Ultraball",   rarity:"Rara",        mult:2,    sprite:`${SPR_ITEMS}/ultra-ball.png`},
  "master-ball":{label:"Master Ball", rarity:"¡ÉPICA!",     mult:9999, sprite:`${SPR_ITEMS}/master-ball.png`},
};
const BALL_KEYS = ["poke-ball","great-ball","ultra-ball","master-ball"];


function svgTrainer(opts){
  const {skin,hair,cap,body,skirt,female}=opts;
  return `<svg viewBox="0 0 64 84" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="32" cy="80" rx="18" ry="4" fill="#000" opacity=".25"/>
  ${female
    ? `<rect x="20" y="${skirt?52:42}" width="24" height="${skirt?24:32}" rx="5" fill="${body}" stroke="#000" stroke-width="2"/>
       ${skirt?`<path d="M18 64 Q20 78 32 80 Q44 78 46 64 Z" fill="${skirt}" stroke="#000" stroke-width="1.5"/>`:''}
       <rect x="12" y="54" width="8" height="16" rx="3" fill="${skin}" stroke="#000" stroke-width="1.5"/>
       <rect x="44" y="54" width="8" height="16" rx="3" fill="${skin}" stroke="#000" stroke-width="1.5"/>`
    : `<rect x="19" y="42" width="26" height="30" rx="5" fill="${body}" stroke="#000" stroke-width="2"/>
       <rect x="12" y="50" width="9" height="18" rx="3" fill="${body}" stroke="#000" stroke-width="1.5"/>
       <rect x="43" y="50" width="9" height="18" rx="3" fill="${body}" stroke="#000" stroke-width="1.5"/>`
  }
  <rect x="${female?'17':'16'}" y="68" width="11" height="14" rx="3" fill="#333" stroke="#000" stroke-width="1.5"/>
  <rect x="${female?'36':'37'}" y="68" width="11" height="14" rx="3" fill="#333" stroke="#000" stroke-width="1.5"/>
  <circle cx="32" cy="24" r="15" fill="${skin}" stroke="#000" stroke-width="2"/>
  ${cap
    ? `<path d="M17 22 a15 13 0 0 1 30 0 Q32 14 17 22Z" fill="${cap}" stroke="#000" stroke-width="2"/>
       <rect x="14" y="20" width="36" height="5" rx="2" fill="${cap}" stroke="#000" stroke-width="1.5"/>`
    : `<path d="M18 18 Q32 6 46 18 Q44 10 32 8 Q20 10 18 18Z" fill="${hair}" stroke="#000" stroke-width="1.5"/>`
  }
  <path d="M20 26 Q32 38 44 26 Q40 18 32 16 Q24 18 20 26Z" fill="${hair}" stroke="#000" stroke-width="1.5"/>
  <circle cx="26" cy="26" r="2.2" fill="#222"/><circle cx="38" cy="26" r="2.2" fill="#222"/>
  <path d="M28 32 Q32 35 36 32" stroke="#222" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

const TRAINERS = [
  {id:"rojo",   name:"Rojo",   sub:"♂ Entrenador", color:"#e3350d",
   svg:svgTrainer({skin:"#f4c89a",hair:"#2a1a00",cap:"#e3350d",body:"#e3350d",female:false})},
  {id:"verde",  name:"Verde",  sub:"♂ Entrenador", color:"#2f9e44",
   svg:svgTrainer({skin:"#f4c89a",hair:"#3a2200",cap:null,body:"#2f9e44",female:false})},
  {id:"ash",    name:"Ash",    sub:"♂ Aventurero", color:"#1971c2",
   svg:svgTrainer({skin:"#f4c89a",hair:"#111",cap:"#1971c2",body:"#1971c2",female:false})},
  {id:"roja",   name:"Roja",   sub:"♀ Entrenadora",color:"#c92a2a",
   svg:svgTrainer({skin:"#f4c89a",hair:"#2a1a00",cap:"#c92a2a",body:"#c92a2a",skirt:"#fff",female:true})},
  {id:"hoja",   name:"Hoja",   sub:"♀ Entrenadora",color:"#37b24d",
   svg:svgTrainer({skin:"#f4c89a",hair:"#8b4513",cap:null,body:"#37b24d",skirt:"#e9ecef",female:true})},
  {id:"hikari", name:"Hikari", sub:"♀ Aventurera", color:"#1864ab",
   svg:svgTrainer({skin:"#f4c89a",hair:"#1864ab",cap:"#fff",body:"#1864ab",skirt:"#cfe2ff",female:true})},
];

// LOGROS (10) — cada uno entrega una Pokéball random al desbloquearse

const ACHIEVEMENTS = [
  {id:"first_catch",  name:"Primer Paso",         icon:"🎯", desc:"Captura tu primer Pokémon.",              check:s=>s.totalCaptures>=1},
  {id:"collector5",   name:"Coleccionista",        icon:"📘", desc:"Captura 5 Pokémon.",                      check:s=>s.totalCaptures>=5},
  {id:"master15",     name:"Maestro Pokédex",      icon:"📚", desc:"Captura 15 Pokémon.",                     check:s=>s.totalCaptures>=15},
  {id:"shiny1",       name:"Destello Raro",        icon:"✨", desc:"Captura un Pokémon Shiny.",               check:s=>s.shinyCaptures>=1},
  {id:"legend1",      name:"Leyenda Atrapada",     icon:"⭐", desc:"Captura un legendario o mítico.",         check:s=>s.legendaryCaptures>=1},
  {id:"item1",        name:"Botín de Combate",     icon:"🎁", desc:"Consigue tu primer objeto.",             check:s=>s.itemsObtained>=1},
  {id:"explorer25",   name:"Explorador Incansable",icon:"🥾", desc:"Explora 25 veces.",                      check:s=>s.explorations>=25},
  {id:"lowhp",        name:"As Bajo la Manga",     icon:"🔥", desc:"Captura con tu compañero bajo 15% PS.",  check:s=>s.lowHpCapture},
  {id:"swap1",        name:"Nuevo Compañero",      icon:"🔄", desc:"Elige un Pokémon capturado como activo.", check:s=>s.companionSwitched},
  {id:"level20",      name:"Veterano",             icon:"💪", desc:"Sube a tu compañero al nivel 20.",        check:s=>s.highestLevel>=20},
];

// ESTADO GLOBAL

const DEFAULT_STATE = () => ({
  trainer:null,
  companion:null,
  pokedex:[],
  balls:{"poke-ball":10,"great-ball":0,"ultra-ball":0,"master-ball":0},
  bag:{},
  stats:{totalCaptures:0,shinyCaptures:0,legendaryCaptures:0,itemsObtained:0,explorations:0,lowHpCapture:false,companionSwitched:false,highestLevel:1},
  achievementsUnlocked:[],
});

let state = DEFAULT_STATE();
let current = null;
let selectedBallKey = "poke-ball";
let pendingCelebs = [];
const moveCache = new Map();
const evoCache  = new Map();


function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch(e){}
}
function hasSave() {
  return !!localStorage.getItem(SAVE_KEY);
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { state = JSON.parse(raw); return true; }
  } catch(e){}
  return false;
}
function deleteSave() {
  localStorage.removeItem(SAVE_KEY);
  state = DEFAULT_STATE();
}


const ri = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const cap1 = s => s.charAt(0).toUpperCase()+s.slice(1);

function showToast(msg, ms=2200){
  toast.textContent=msg; toast.classList.add("show");
  clearTimeout(toast._t); toast._t=setTimeout(()=>toast.classList.remove("show"),ms);
}

function setView(v){
  [routeView,encounterView,loadingView].forEach(el=>el.classList.add("hidden"));
  v.classList.remove("hidden");
}
function setScanning(on){ scanBar.classList.toggle("active",on); }

// SISTEMA XP y NIVELES

function xpForLevel(lv)    { return Math.floor(Math.pow(lv,3)); }
function xpGained(baseExp, wildLv) { return Math.floor((baseExp*wildLv)/7); }

function calcStats(base, lv){
  return {
    maxHp:  Math.floor((base.hp *2*lv)/100)+lv+10,
    attack: Math.floor((base.atk*2*lv)/100)+5,
    defense:Math.floor((base.def*2*lv)/100)+5,
    spAtk:  Math.floor((base.spa*2*lv)/100)+5,
    spDef:  Math.floor((base.spd*2*lv)/100)+5,
    speed:  Math.floor((base.spe*2*lv)/100)+5,
  };
}

// SPRITES ANIMADOS

function animatedSprite(id, shiny){
  return `${SPR_ANIM}/${shiny?"shiny/":""}${id}.gif`;
}
function staticSprite(id){
  return `${SPR_STATIC}/${id}.png`;
}

// API CALLS

async function fetchPokemon(id){ const r=await fetch(`${API}/pokemon/${id}`); if(!r.ok)throw new Error(); return r.json(); }
async function fetchSpecies(id){ const r=await fetch(`${API}/pokemon-species/${id}`); if(!r.ok)throw new Error(); return r.json(); }

async function fetchMoveDetail(name){
  if(moveCache.has(name)) return moveCache.get(name);
  try{
    const r=await fetch(`${API}/move/${name}`);
    if(!r.ok) return null;
    const d=await r.json();
    const mv={name:d.name,type:d.type.name,power:d.power||40,accuracy:d.accuracy||100,damageClass:d.damage_class.name,pp:d.pp||20,maxPp:d.pp||20};
    moveCache.set(name,mv);
    return mv;
  }catch{return null;}
}

async function fetchEvoChain(url){
  if(evoCache.has(url)) return evoCache.get(url);
  try{ const r=await fetch(url); if(!r.ok)return null; const d=await r.json(); evoCache.set(url,d); return d; }
  catch{return null;}
}


function getRawMoves(pokemonData){
  const seen=new Set(); const result=[];
  pokemonData.moves.forEach(mv=>{
    mv.version_group_details.forEach(vd=>{
      if(vd.move_learn_method.name==="level-up"&&!seen.has(mv.move.name)){
        seen.add(mv.move.name);
        result.push({name:mv.move.name, level:vd.level_learned_at});
      }
    });
  });
  return result;
}

async function loadMoves(rawMoves, level, count=4){
  const eligible = rawMoves.filter(m=>m.level<=Math.max(1,level)).sort((a,b)=>b.level-a.level).slice(0,count);
  if(eligible.length===0) eligible.push({name:"tackle",level:1});
  const details = await Promise.all(eligible.map(m=>fetchMoveDetail(m.name)));
  return details.filter(Boolean).map(m=>({...m,pp:m.maxPp}));
}

async function findEvolution(pokemonId, speciesData){
  try{
    const chainData = await fetchEvoChain(speciesData.evolution_chain.url);
    if(!chainData) return null;
    function traverse(node){
      if(!node) return null;
      const currentId = parseInt(node.species.url.split("/").filter(Boolean).pop());
      for(const evo of (node.evolves_to||[])){
        const nextId = parseInt(evo.species.url.split("/").filter(Boolean).pop());
        if(currentId===pokemonId){
          const lvlDetail = evo.evolution_details.find(d=>d.trigger.name==="level-up"&&d.min_level);
          if(lvlDetail) return {nextId, nextName:evo.species.name, minLevel:lvlDetail.min_level};
        }
        const found=traverse(evo);
        if(found) return found;
      }
      return null;
    }
    return traverse(chainData.chain);
  }catch{return null;}
}

async function buildPokemon(pokemonData, speciesData, isShiny, startLevel=5){
  const base={
    hp: pokemonData.stats.find(s=>s.stat.name==="hp")?.base_stat||45,
    atk:pokemonData.stats.find(s=>s.stat.name==="attack")?.base_stat||45,
    def:pokemonData.stats.find(s=>s.stat.name==="defense")?.base_stat||40,
    spa:pokemonData.stats.find(s=>s.stat.name==="special-attack")?.base_stat||45,
    spd:pokemonData.stats.find(s=>s.stat.name==="special-defense")?.base_stat||40,
    spe:pokemonData.stats.find(s=>s.stat.name==="speed")?.base_stat||45,
  };
  const lv = startLevel;
  const stats = calcStats(base, lv);
  const rawMoves = getRawMoves(pokemonData);
  const moves = await loadMoves(rawMoves, lv);
  const evo = await findEvolution(pokemonData.id, speciesData);

  return {
    id:          pokemonData.id,
    name:        pokemonData.name,
    sprite:      animatedSprite(pokemonData.id, isShiny),
    staticSprite: staticSprite(pokemonData.id),
    types:       pokemonData.types.map(t=>t.type.name),
    isShiny:     !!isShiny,
    isLegendary: speciesData.is_legendary||speciesData.is_mythical,
    catchRate:   speciesData.capture_rate,
    baseExp:     pokemonData.base_experience||64,
    base,
    level:       lv,
    xp:          0,
    xpNext:      xpForLevel(lv+1),
    ...stats,
    hp:          stats.maxHp,
    rawMoves,
    moves,
    evolution:   evo,
  };
}

// DOM REFERENCES

const starterScreen   = document.getElementById("starterScreen");
const trainerGrid     = document.getElementById("trainerGrid");
const starterReveal   = document.getElementById("starterReveal");
const starterLoading  = document.getElementById("starterLoading");
const starterSprite   = document.getElementById("starterSprite");
const starterName     = document.getElementById("starterName");
const starterTypes    = document.getElementById("starterTypes");
const confirmStarterBtn=document.getElementById("confirmStarterBtn");
const continueGameDiv = document.getElementById("continueGameDiv");
const continueBtn     = document.getElementById("continueBtn");
const gameRoot        = document.getElementById("gameRoot");

const exploreBtn      = document.getElementById("exploreBtn");
const captureBtn      = document.getElementById("captureBtn");
const potionBtn       = document.getElementById("potionBtn");
const potionCount     = document.getElementById("potionCount");
const fleeBtn         = document.getElementById("fleeBtn");

const routeView       = document.getElementById("routeView");
const encounterView   = document.getElementById("encounterView");
const loadingView     = document.getElementById("loadingView");
const scanBar         = document.getElementById("scanBar");

const pokeSprite      = document.getElementById("pokeSprite");
const pokeName        = document.getElementById("pokeName");
const wildLvBadge     = document.getElementById("wildLvBadge");
const shinyTag        = document.getElementById("shinyTag");
const legendTag       = document.getElementById("legendTag");
const legendaryAura   = document.getElementById("legendaryAura");
const sparkles        = document.getElementById("sparkles");
const ballThrow       = document.getElementById("ballThrow");
const wildTypes       = document.getElementById("wildTypes");
const hpBar           = document.getElementById("hpBar");
const hpText          = document.getElementById("hpText");
const logText         = document.getElementById("logText");
const captureChanceText=document.getElementById("captureChanceText");

const battleCompanionSprite=document.getElementById("battleCompanionSprite");
const battleCompanionName  =document.getElementById("battleCompanionName");
const battleCompanionLv    =document.getElementById("battleCompanionLv");
const battleCompanionHpBar =document.getElementById("battleCompanionHpBar");
const battleCompanionHpTxt =document.getElementById("battleCompanionHpTxt");

const movesGrid       = document.getElementById("movesGrid");
const movesLoading    = document.getElementById("movesLoading");
const ballSelector    = document.getElementById("ballSelector");

const companionSprite = document.getElementById("companionSprite");
const companionName   = document.getElementById("companionName");
const companionLevel  = document.getElementById("companionLevel");
const companionHpBar  = document.getElementById("companionHpBar");
const companionHpText = document.getElementById("companionHpText");
const companionXpBar  = document.getElementById("companionXpBar");
const companionXpText = document.getElementById("companionXpText");
const trainerChip     = document.getElementById("trainerChip");

const dexGrid         = document.getElementById("dexGrid");
const dexEmpty        = document.getElementById("dexEmpty");
const dexCounter      = document.getElementById("dexCounter");
const toast           = document.getElementById("toast");

const bagBtn          = document.getElementById("bagBtn");
const achBtn          = document.getElementById("achBtn");
const menuBtn         = document.getElementById("menuBtn");
const bagModal        = document.getElementById("bagModal");
const ballGrid        = document.getElementById("ballGrid");
const bagGrid         = document.getElementById("bagGrid");
const bagEmpty        = document.getElementById("bagEmpty");
const achievementsModal=document.getElementById("achievementsModal");
const achGrid         = document.getElementById("achGrid");
const achProgress     = document.getElementById("achProgress");

const pokemonModal    = document.getElementById("pokemonModal");
const modalSprite     = document.getElementById("modalSprite");
const modalName       = document.getElementById("modalName");
const modalShinyTag   = document.getElementById("modalShinyTag");
const modalLegendTag  = document.getElementById("modalLegendTag");
const modalTypes      = document.getElementById("modalTypes");
const modalLevel      = document.getElementById("modalLevel");
const modalXp         = document.getElementById("modalXp");
const modalStats      = document.getElementById("modalStats");
const modalMoves      = document.getElementById("modalMoves");
const selectCompanionBtn=document.getElementById("selectCompanionBtn");

const celebrationModal=document.getElementById("celebrationModal");
const confettiContainer=document.getElementById("confettiContainer");
const celebIcon       = document.getElementById("celebIcon");
const celebName       = document.getElementById("celebName");
const celebDesc       = document.getElementById("celebDesc");
const celebBallSprite = document.getElementById("celebBallSprite");
const celebBallName   = document.getElementById("celebBallName");
const celebBallRarity = document.getElementById("celebBallRarity");
const celebContinueBtn= document.getElementById("celebContinueBtn");

const evolutionModal  = document.getElementById("evolutionModal");
const evoFromSprite   = document.getElementById("evoFromSprite");
const evoFromName     = document.getElementById("evoFromName");
const evoToSprite     = document.getElementById("evoToSprite");
const evoToName       = document.getElementById("evoToName");
const evoLog          = document.getElementById("evoLog");
const evoContinueBtn  = document.getElementById("evoContinueBtn");

const gameMenuModal   = document.getElementById("gameMenuModal");
const saveBtn         = document.getElementById("saveBtn");
const newGameBtn      = document.getElementById("newGameBtn");
const deleteBtn       = document.getElementById("deleteBtn");

const confirmModal    = document.getElementById("confirmModal");
const confirmText     = document.getElementById("confirmText");
const confirmYes      = document.getElementById("confirmYes");
const confirmNo       = document.getElementById("confirmNo");

let modalTargetIndex = null;


function hpColor(pct){ return pct>50?"var(--hp-green)":pct>20?"var(--hp-yellow)":"var(--hp-red)"; }

function renderCompanionBar(){
  const c=state.companion; if(!c)return;
  companionSprite.src=c.staticSprite;
  companionName.textContent=c.name;
  companionLevel.textContent=`Nv.${c.level}`;
  const hpPct=clamp((c.hp/c.maxHp)*100,0,100);
  companionHpBar.style.width=`${hpPct}%`;
  companionHpBar.style.backgroundColor=hpColor(hpPct);
  companionHpText.textContent=`${c.hp}/${c.maxHp}`;
  const xpPct=clamp((c.xp/c.xpNext)*100,0,100);
  companionXpBar.style.width=`${xpPct}%`;
  companionXpText.textContent=`${c.xp}/${c.xpNext}`;
}

function renderBattleCompanion(){
  const c=state.companion; if(!c)return;
  battleCompanionSprite.src=c.staticSprite;
  battleCompanionName.textContent=c.name;
  battleCompanionLv.textContent=`Nv.${c.level}`;
  const pct=clamp((c.hp/c.maxHp)*100,0,100);
  battleCompanionHpBar.style.width=`${pct}%`;
  battleCompanionHpBar.style.backgroundColor=hpColor(pct);
  battleCompanionHpTxt.textContent=`${c.hp}/${c.maxHp}`;
}

function renderWildHp(){
  const pct=clamp((current.hp/current.maxHp)*100,0,100);
  hpBar.style.width=`${pct}%`;
  hpBar.style.backgroundColor=hpColor(pct);
  hpText.textContent=`${Math.round(pct)}%`;
}

function renderTypeChips(container, types){
  container.innerHTML="";
  (types||[]).forEach(t=>{
    const chip=document.createElement("span");
    chip.className=`type-chip ${TYPE_COLOR[t]||""}`;
    chip.textContent=t;
    container.appendChild(chip);
  });
}

function renderBallSelector(){
  ballSelector.innerHTML="";
  BALL_KEYS.forEach(key=>{
    const b=BALLS[key];
    const qty=state.balls[key]||0;
    const btn=document.createElement("button");
    btn.className="ball-btn"+(key==="master-ball"?" master":"")+(key===selectedBallKey?" selected":"");
    btn.disabled=qty<=0;
    btn.innerHTML=`<img src="${b.sprite}" alt="${b.label}"><span>${b.label}</span><span class="ball-qty">x${qty}</span>`;
    btn.addEventListener("click",()=>{
      selectedBallKey=key;
      renderBallSelector();
    });
    ballSelector.appendChild(btn);
  });
}

function renderMoves(){
  movesGrid.innerHTML="";
  movesLoading.classList.add("hidden");
  const c=state.companion;
  if(!c||!c.moves||c.moves.length===0){
    movesLoading.classList.remove("hidden");
    movesLoading.textContent="Sin movimientos cargados.";
    return;
  }
  c.moves.forEach((mv,i)=>{
    const btn=document.createElement("button");
    btn.className=`move-btn`;
    const eff=typeEffectiveness(mv.type, current?.types||[]);
    const effTxt=eff>=2?"":eff<=0.5&&eff>0?"":eff===0?"":"";
    btn.innerHTML=`<span class="mv-name">${mv.name.replace(/-/g," ")}</span>
      <div class="mv-info">
        <span class="type-chip ${TYPE_COLOR[mv.type]||""}">${mv.type}</span>
        <span>${mv.power?`Pwr:${mv.power}`:"Estado"}</span>
        ${effTxt?`<span>${effTxt}</span>`:""}
      </div>
      <span class="mv-pp">PP ${mv.pp}/${mv.maxPp}</span>`;
    btn.disabled=mv.pp<=0;
    btn.addEventListener("click",()=>useMove(i));
    movesGrid.appendChild(btn);
  });
}

function updateCaptureChance(){
  const pct=Math.round(computeCapture()*100);
  const ballMult=BALLS[selectedBallKey]?.mult||1;
  if(ballMult>=9999){ captureChanceText.textContent="⚡ Master Ball: captura GARANTIZADA"; return; }
  captureChanceText.textContent=`Prob. captura: ${Math.min(99,Math.round(pct*Math.min(ballMult,3)))}% con ${BALLS[selectedBallKey].label}`;
}

function setActionsEnabled(on){
  captureBtn.disabled=!on;
  fleeBtn.disabled=!on;
  document.querySelectorAll(".move-btn").forEach(b=>{ b.disabled=!on; });
}

// PANTALLA DE SELECCIÓN DE ENTRENADOR

function renderTrainerGrid(){
  trainerGrid.innerHTML="";
  TRAINERS.forEach(t=>{
    const card=document.createElement("div");
    card.className="trainer-card";
    card.innerHTML=`${t.svg}<span class="t-name">${t.name}</span><span class="t-sub">${t.sub}</span>`;
    card.addEventListener("click",()=>selectTrainer(t,card));
    trainerGrid.appendChild(card);
  });
}

let _pendingStarter=null;

async function selectTrainer(trainer, cardEl){
  document.querySelectorAll(".trainer-card").forEach(c=>c.classList.remove("selected"));
  cardEl.classList.add("selected");
  state.trainer=trainer;
  trainerGrid.classList.add("hidden");
  document.querySelector(".starter-sub").classList.add("hidden");
  continueGameDiv.classList.add("hidden");
  starterLoading.classList.remove("hidden");
  try{
    const pokemon = await findNonLegendaryStarter();
    _pendingStarter=pokemon;
    starterLoading.classList.add("hidden");
    starterSprite.src=pokemon.staticSprite;
    starterSprite.onerror=()=>{starterSprite.src=pokemon.staticSprite;};
    starterName.textContent=pokemon.name;
    renderTypeChips(starterTypes, pokemon.types);
    starterReveal.classList.remove("hidden");
  }catch(e){
    showToast("Error de red. Intenta de nuevo.");
    trainerGrid.classList.remove("hidden");
    starterLoading.classList.add("hidden");
  }
}

async function findNonLegendaryStarter(){
  for(let i=0;i<30;i++){
    try{
      const id=ri(MIN_ID,MAX_ID);
      const [p,s]=await Promise.all([fetchPokemon(id),fetchSpecies(id)]);
      if(s.is_legendary||s.is_mythical) continue;
      return buildPokemon(p,s,false,5);
    }catch{}
  }
  const [p,s]=await Promise.all([fetchPokemon(16),fetchSpecies(16)]);
  return buildPokemon(p,s,false,5);
}

confirmStarterBtn.addEventListener("click",async()=>{
  if(!_pendingStarter) return;
  state.companion={..._pendingStarter};
  // añadir el inicial a la pokédex también
  state.pokedex.push({..._pendingStarter});
  save();
  starterScreen.classList.add("hidden");
  gameRoot.classList.remove("hidden");
  initGame();
});

function initGame(){
  trainerChip.innerHTML=state.trainer.svg;
  renderCompanionBar();
  renderDex();
  renderAchievements();
  setView(routeView);
  // Asegurar que selectedBallKey tenga al menos 1 ball
  const first=BALL_KEYS.find(k=>(state.balls[k]||0)>0);
  if(first) selectedBallKey=first;
}


async function startExplore(){
  exploreBtn.disabled=true;
  setView(loadingView);
  setScanning(true);
  try{
    const id=ri(MIN_ID,MAX_ID);
    const [p,s]=await Promise.all([fetchPokemon(id),fetchSpecies(id)]);
    const isShiny=Math.random()<SHINY_CHANCE;
    const wildLv=clamp(5+Math.floor(state.stats.explorations*0.6),5,65);
    current=await buildPokemon(p,s,isShiny,wildLv);
    state.stats.explorations+=1;
    checkAchievements();
    renderEncounter();
  }catch(e){
    showToast("Error de conexión. Intenta de nuevo.");
    setView(routeView);
  }finally{
    exploreBtn.disabled=false;
    setScanning(false);
  }
}

function renderEncounter(){
  // sprite animado del salvaje (con fallback)
  pokeSprite.dataset.fallback=current.staticSprite;
  pokeSprite.src=current.sprite;
  pokeSprite.classList.remove("shake","faint-flee");
  pokeSprite.style.animation="none";
  requestAnimationFrame(()=>{pokeSprite.style.animation="";});

  pokeName.textContent=current.name;
  wildLvBadge.textContent=`Nv.${current.level}`;
  shinyTag.classList.toggle("hidden",!current.isShiny);
  legendTag.classList.toggle("hidden",!current.isLegendary);
  legendaryAura.classList.toggle("hidden",!current.isLegendary);
  sparkles.classList.toggle("hidden",!current.isShiny);
  renderTypeChips(wildTypes, current.types);
  renderWildHp();
  renderBattleCompanion();
  renderMoves();
  renderBallSelector();
  updateCaptureChance();

  let intro=`¡Un ${current.name} salvaje (Nv.${current.level}) aparece!`;
  if(current.isLegendary) intro=`¡Un Pokémon LEGENDARIO (${current.name}) se revela!`;
  if(current.isShiny) intro+=" ✦ ¡Brilla de forma especial!";
  logText.textContent=intro;

  refreshPotionBtn();
  setActionsEnabled(true);
  setView(encounterView);
}

function refreshPotionBtn(){
  const qty=state.bag["potion"]||0;
  potionCount.textContent=qty;
  potionBtn.classList.toggle("hidden",qty<=0);
}

function useMove(idx){
  if(!current||!state.companion) return;
  const mv=state.companion.moves[idx];
  if(!mv||mv.pp<=0) return;
  mv.pp--;
  setActionsEnabled(false);

  // Calcular daño del compañero al salvaje
  const eff=typeEffectiveness(mv.type, current.types);
  const isPhysical=mv.damageClass!=="special";
  const atkStat=isPhysical?state.companion.attack:state.companion.spAtk;
  const defStat=isPhysical?current.defense:current.spDef;
  const dmg=Math.max(1,Math.floor(((2*state.companion.level/5+2)*(mv.power||40)*(atkStat/defStat))/50+2)*eff*(0.85+Math.random()*0.15));
  current.hp=Math.max(0,current.hp-Math.round(dmg));

  // efecto visual
  pokeSprite.classList.remove("shake");
  void pokeSprite.offsetWidth;
  pokeSprite.classList.add("shake");
  renderWildHp();

  let msg=`${state.companion.name} usa ${mv.name.replace(/-/g," ")} (${mv.type}). `;
  if(eff>=2) msg+="¡Es supereficaz! "; else if(eff===0) msg+="No afecta al rival. "; else if(eff<1) msg+="Poco eficaz. ";
  msg+=`${Math.round(dmg)} de daño.`;
  logText.textContent=msg;
  renderMoves();

  setTimeout(()=>{
    if(current.hp<=0){ onWildFainted(); return; }

    // Contraataque del salvaje
    const wildMv=current.moves[ri(0,current.moves.length-1)]||{power:40,type:"normal",damageClass:"physical",name:"tackle"};
    const wEff=typeEffectiveness(wildMv.type||"normal", state.companion.types);
    const wDmg=Math.max(1,Math.floor(((2*current.level/5+2)*(wildMv.power||40)*(current.attack/state.companion.defense))/50+2)*wEff*(0.85+Math.random()*0.15));
    state.companion.hp=Math.max(0,state.companion.hp-Math.round(wDmg));
    renderBattleCompanion();
    renderCompanionBar();
    logText.textContent=`${current.name} contrataca con ${wDmg} de daño.`;

    if(state.companion.hp<=0){ setTimeout(onCompanionFainted,500); return; }

    // ¿huye el salvaje?
    const fc=0.05+(1-current.hp/current.maxHp)*0.08;
    if(Math.random()<fc){ wildFlees(); return; }

    updateCaptureChance();
    setActionsEnabled(true);
  }, 520);
}

function onWildFainted(){
  logText.textContent=`¡${current.name} se ha debilitado! Ahora es más fácil capturarlo.`;
  maybeDropItem();
  giveXp();
  updateCaptureChance();
  setActionsEnabled(true);
  // deshabilitar movimientos para atacar más (ya caído)
  document.querySelectorAll(".move-btn").forEach(b=>b.disabled=true);
  captureBtn.disabled=false; fleeBtn.disabled=false;
}

function wildFlees(){
  pokeSprite.classList.add("faint-flee");
  logText.textContent=`¡${current.name} ha escapado!`;
  setActionsEnabled(false);
  setTimeout(endEncounter,700);
}

function onCompanionFainted(){
  logText.textContent=`${state.companion.name} se ha debilitado. ¡Retirada!`;
  setActionsEnabled(false);
  state.companion.hp=state.companion.maxHp; // descanso al volver
  renderCompanionBar();
  save();
  setTimeout(endEncounter,1200);
}

// XP Y SUBIDA DE NIVEL

function giveXp(){
  const c=state.companion;
  const gained=xpGained(current.baseExp, current.level);
  c.xp+=gained;
  showToast(`+${gained} EXP para ${c.name}`);

  let leveled=false;
  while(c.xp>=c.xpNext&&c.level<100){
    c.xp-=c.xpNext;
    c.level+=1;
    c.xpNext=xpForLevel(c.level+1);
    const newStats=calcStats(c.base,c.level);
    const wasMaxHp=c.hp>=c.maxHp;
    Object.assign(c,newStats);
    if(wasMaxHp) c.hp=c.maxHp;
    leveled=true;
    // aprender nuevos movimientos
    learnNewMoves(c);
    if(c.level>state.stats.highestLevel) state.stats.highestLevel=c.level;
  }

  // sincronizar en pokédex
  const dexIdx=state.pokedex.findIndex(p=>p.id===c.id&&p.name===c.name&&p.isShiny===c.isShiny);
  if(dexIdx>=0) state.pokedex[dexIdx]={...c};

  renderCompanionBar();
  if(leveled){
    showToast(`¡${c.name} subió al nivel ${c.level}!`,3000);
    checkAchievements();
    // ¿puede evolucionar?
    checkEvolution(c);
  }
  save();
}

async function learnNewMoves(c){
  const newMovesRaw=c.rawMoves.filter(m=>m.level===c.level);
  for(const mr of newMovesRaw){
    const detail=await fetchMoveDetail(mr.name);
    if(!detail) continue;
    if(c.moves.length<4){ c.moves.push({...detail,pp:detail.maxPp}); }
    else{
      // reemplazar el más antiguo
      c.moves.shift();
      c.moves.push({...detail,pp:detail.maxPp});
    }
    showToast(`¡${c.name} aprendió ${mr.name.replace(/-/g," ")}!`,3000);
  }
}

// EVOLUCIÓN

async function checkEvolution(c){
  if(!c.evolution) return;
  if(c.level<c.evolution.minLevel) return;

  const evo=c.evolution;
  try{
    const [evoP,evoS]=await Promise.all([fetchPokemon(evo.nextId),fetchSpecies(evo.nextId)]);
    const evoBuilt=await buildPokemon(evoP,evoS,c.isShiny,c.level);

    // Mostrar modal de evolucion
    evoFromSprite.src=c.staticSprite;
    evoFromName.textContent=c.name;
    evoToSprite.src=evoBuilt.staticSprite;
    evoToName.textContent=evo.nextName;
    evoLog.textContent=`¡${c.name} está evolucionando a ${evo.nextName}!`;
    evoContinueBtn.style.display="none";
    evolutionModal.classList.remove("hidden");

    setTimeout(()=>{
      evoLog.textContent=`¡Felicidades! ¡${c.name} evolucionó a ${evo.nextName}!`;
      evoContinueBtn.style.display="";
    },2500);

    evoContinueBtn.onclick=()=>{
      const prevHp=c.hp; const prevHpMax=c.maxHp;
      Object.assign(c, evoBuilt);
      c.hp=Math.round((prevHp/prevHpMax)*c.maxHp);
      const dexIdx=state.pokedex.findIndex(p=>p.id===evoBuilt.id-1&&p.isShiny===c.isShiny);
      if(dexIdx>=0) state.pokedex[dexIdx]={...c};
      renderCompanionBar(); renderDex(); save();
      evolutionModal.classList.add("hidden");
      showToast(`¡${c.name} completó su evolución!`);
    };
  }catch{}
}

function computeCapture(){
  const wildHpFactor=1-current.hp/current.maxHp;
  const myHpFactor=1-state.companion.hp/state.companion.maxHp;
  let chance=(current.catchRate/255)*0.45+wildHpFactor*0.35+myHpFactor*0.15;
  if(current.isShiny) chance*=0.45;
  if(current.isLegendary) chance*=0.3;
  return clamp(chance,0.03,0.96);
}

// CAPTURAR

function capture(){
  if(!current) return;
  const qty=state.balls[selectedBallKey]||0;
  if(qty<=0){ showToast("¡No tienes esa Pokéball!"); return; }
  setActionsEnabled(false);

  state.balls[selectedBallKey]-=1;
  ballThrow.src=BALLS[selectedBallKey].sprite;

  logText.textContent=`¡Lanzas una ${BALLS[selectedBallKey].label}!`;
  ballThrow.classList.remove("hidden","throwing","shaking");
  void ballThrow.offsetWidth;
  ballThrow.classList.add("throwing");

  setTimeout(()=>{
    ballThrow.classList.remove("throwing");
    ballThrow.classList.add("shaking");
    setTimeout(()=>{
      ballThrow.classList.add("hidden");
      const ballMult=BALLS[selectedBallKey]?.mult||1;
      const success=ballMult>=9999||Math.random()<Math.min(0.99,computeCapture()*ballMult);
      renderBallSelector();
      if(success) onCaptureSuccess();
      else onCaptureFail();
    },950);
  },900);
}

async function onCaptureSuccess(){
  const captured={...current};
  state.pokedex.push(captured);
  state.stats.totalCaptures+=1;
  if(captured.isShiny) state.stats.shinyCaptures+=1;
  if(captured.isLegendary) state.stats.legendaryCaptures+=1;
  if(state.companion.hp/state.companion.maxHp<0.15) state.stats.lowHpCapture=true;
  maybeDropItem();
  renderDex();
  logText.textContent=`¡${current.name} fue capturado! 🎉`;
  showToast(`${cap1(current.name)} añadido a tu Pokédex`);
  checkAchievements();
  save();
  setTimeout(endEncounter,1200);
}

function onCaptureFail(){
  logText.textContent=`¡${current.name} se escapó de la Pokéball!`;
  updateCaptureChance();
  setActionsEnabled(true);
}

// OBJETOS

function maybeDropItem(){
  if(Math.random()>=DROP_CHANCE) return;
  const key=ITEM_KEYS[ri(0,ITEM_KEYS.length-1)];
  state.bag[key]=(state.bag[key]||0)+1;
  state.stats.itemsObtained+=1;
  showToast(`🎁 ¡${ITEMS[key].label} encontrado!`,2800);
  checkAchievements();
  save();
}

function usePotion(){
  if((state.bag["potion"]||0)<=0) return;
  state.bag["potion"]-=1;
  const heal=30;
  state.companion.hp=Math.min(state.companion.maxHp,state.companion.hp+heal);
  renderBattleCompanion(); renderCompanionBar(); refreshPotionBtn();
  logText.textContent=`Usas una Poción. ${state.companion.name} recupera ${heal} PS.`;
  save();
}


function flee(){ if(!current)return; setActionsEnabled(false); logText.textContent="Huyes..."; setTimeout(endEncounter,400); }
function endEncounter(){ current=null; renderCompanionBar(); setView(routeView); }

// LOGROS + CELEBRACIÓN + RECOMPENSA

function checkAchievements(){
  const toUnlock=ACHIEVEMENTS.filter(a=>!state.achievementsUnlocked.includes(a.id)&&a.check(state.stats));
  toUnlock.forEach(a=>{
    state.achievementsUnlocked.push(a.id);
    const reward=giveAchievementBall();
    pendingCelebs.push({ach:a,reward});
  });
  renderAchievements();
  if(pendingCelebs.length>0) showNextCeleb();
}

function giveAchievementBall(){
  const r=Math.random();
  const key=r<0.05?"master-ball":r<0.20?"ultra-ball":r<0.50?"great-ball":"poke-ball";
  state.balls[key]=(state.balls[key]||0)+1;
  save();
  return {key,...BALLS[key]};
}

let celebShowing=false;
function showNextCeleb(){
  if(celebShowing||pendingCelebs.length===0) return;
  celebShowing=true;
  const {ach,reward}=pendingCelebs.shift();

  celebIcon.textContent=ach.icon;
  celebName.textContent=ach.name;
  celebDesc.textContent=ach.desc;
  celebBallSprite.src=reward.sprite;
  celebBallName.textContent=reward.label;
  celebBallRarity.textContent=reward.rarity;

  confettiContainer.innerHTML="";
  const colors=["#e3350d","#ffd23f","#3b6cf6","#3fbf5f","#ff7a59","#7a4dff","#ff79c6"];
  for(let i=0;i<60;i++){
    const p=document.createElement("div");
    p.className="confetti-piece";
    p.style.left=Math.random()*100+"%";
    p.style.animationDelay=Math.random()*1.5+"s";
    p.style.animationDuration=(1.8+Math.random()*0.8)+"s";
    p.style.background=colors[ri(0,colors.length-1)];
    p.style.transform=`rotate(${Math.random()*360}deg)`;
    confettiContainer.appendChild(p);
  }
  celebrationModal.classList.remove("hidden");
}

celebContinueBtn.addEventListener("click",()=>{
  celebrationModal.classList.add("hidden");
  celebShowing=false;
  renderBallSelector();
  if(pendingCelebs.length>0) setTimeout(showNextCeleb,400);
});

// POKÉDEX UI

function renderDex(){
  dexGrid.innerHTML="";
  if(state.pokedex.length===0){ dexGrid.appendChild(dexEmpty); dexCounter.textContent="DEX 000"; return; }
  state.pokedex.forEach((p,idx)=>{
    const card=document.createElement("div");
    card.className="dex-card";
    if(p.isShiny) card.classList.add("is-shiny");
    if(p.isLegendary) card.classList.add("is-legend");
    const isActive=state.companion&&state.companion.id===p.id&&state.companion.isShiny===p.isShiny&&state.companion.name===p.name;
    if(isActive) card.classList.add("is-active");
    card.innerHTML=`<img src="${p.staticSprite}" alt="${p.name}"><span class="name">${p.name}</span><span class="lv-text">Nv.${p.level}</span>`;
    card.addEventListener("click",()=>openPokemonModal(idx));
    dexGrid.appendChild(card);
  });
  dexCounter.textContent=`DEX ${String(state.pokedex.length).padStart(3,"0")}`;
}

// MODAL DETALLE DE POKEMON

function openPokemonModal(idx){
  modalTargetIndex=idx;
  const p=state.pokedex[idx];
  const anim=animatedSprite(p.id,p.isShiny);
  const stat=p.staticSprite||staticSprite(p.id);
  modalSprite.dataset.fallback=stat;
  modalSprite.src=anim;
  modalName.textContent=cap1(p.name);
  modalShinyTag.classList.toggle("hidden",!p.isShiny);
  modalLegendTag.classList.toggle("hidden",!p.isLegendary);
  renderTypeChips(modalTypes, p.types);
  modalLevel.textContent=`Nv. ${p.level}`;
  modalXp.textContent=`${p.xp||0} / ${p.xpNext||xpForLevel((p.level||1)+1)} EXP`;

  const statDefs=[
    {label:"PS",   val:p.maxHp,  max:400},
    {label:"ATAQ", val:p.attack, max:200},
    {label:"DEF",  val:p.defense,max:200},
    {label:"SATQ", val:p.spAtk, max:200},
    {label:"SDEF", val:p.spDef, max:200},
    {label:"VEL",  val:p.speed,  max:200},
  ];
  modalStats.innerHTML=statDefs.map(s=>{
    const pct=clamp((s.val/s.max)*100,4,100);
    return `<div class="stat-line"><span class="label">${s.label}</span>
      <div class="bar-bg"><div class="bar" style="width:${pct}%"></div></div>
      <span class="val">${s.val}</span></div>`;
  }).join("");

  modalMoves.innerHTML="";
  if(p.moves&&p.moves.length>0){
    p.moves.forEach(mv=>{
      const card=document.createElement("div");
      card.className="modal-move-card";
      card.innerHTML=`<span class="mv-name">${mv.name.replace(/-/g," ")}</span>
        <span class="type-chip ${TYPE_COLOR[mv.type]||""}">${mv.type}</span>
        <span class="mv-detail">Pwr:${mv.power||"—"} | PP:${mv.pp}/${mv.maxPp} | ${mv.damageClass}</span>`;
      modalMoves.appendChild(card);
    });
  } else {
    modalMoves.innerHTML="<p class='dex-empty'>Sin movimientos.</p>";
  }

  pokemonModal.classList.remove("hidden");
}

selectCompanionBtn.addEventListener("click",()=>{
  if(modalTargetIndex===null) return;
  const p=state.pokedex[modalTargetIndex];
  state.companion={...p, hp:p.maxHp};
  state.stats.companionSwitched=true;
  renderCompanionBar(); renderDex(); checkAchievements(); save();
  showToast(`${cap1(p.name)} es ahora tu compañero`);
  pokemonModal.classList.add("hidden");
});

function renderBag(){
  // Pokéballs
  ballGrid.innerHTML="";
  BALL_KEYS.forEach(k=>{
    const b=BALLS[k]; const qty=state.balls[k]||0;
    const card=document.createElement("div");
    card.className="bag-card";
    card.innerHTML=`<img src="${b.sprite}" alt="${b.label}"><span class="name">${b.label}</span><span class="qty">x${qty}</span>`;
    ballGrid.appendChild(card);
  });
  // Objetos
  bagGrid.innerHTML="";
  const keys=Object.keys(state.bag).filter(k=>(state.bag[k]||0)>0);
  if(keys.length===0){ bagGrid.appendChild(bagEmpty); return; }
  keys.forEach(k=>{
    const def=ITEMS[k]; if(!def)return;
    const card=document.createElement("div");
    card.className="bag-card";
    card.innerHTML=`<img src="${def.sprite}" alt="${def.label}"><span class="name">${def.label}</span><span class="qty">x${state.bag[k]}</span>`;
    bagGrid.appendChild(card);
  });
}

// LOGROS UI

function renderAchievements(){
  achGrid.innerHTML="";
  const unlocked=state.achievementsUnlocked.length;
  achProgress.textContent=`${unlocked}/${ACHIEVEMENTS.length} desbloqueados`;
  ACHIEVEMENTS.forEach(a=>{
    const isUnlocked=state.achievementsUnlocked.includes(a.id);
    const card=document.createElement("div");
    card.className="ach-card"+(isUnlocked?" unlocked":"");
    card.innerHTML=`<span class="ach-icon">${isUnlocked?a.icon:"🔒"}</span>
      <span class="ach-text"><span class="a-name">${a.name}</span><span class="a-desc">${a.desc}</span></span>`;
    achGrid.appendChild(card);
  });
}

// GUARDAR / BORRAR / NUEVA PARTIDA

function confirmAction(text, yes){
  confirmText.textContent=text;
  confirmModal.classList.remove("hidden");
  confirmYes.onclick=()=>{ confirmModal.classList.add("hidden"); yes(); };
  confirmNo.onclick=()=>{ confirmModal.classList.add("hidden"); };
}

saveBtn.addEventListener("click",()=>{ save(); showToast("💾 Partida guardada."); gameMenuModal.classList.add("hidden"); });

newGameBtn.addEventListener("click",()=>{
  confirmAction("¿Iniciar nueva partida? Se perderá el progreso no guardado.",()=>{
    deleteSave();
    gameRoot.classList.add("hidden");
    starterScreen.classList.remove("hidden");
    trainerGrid.classList.remove("hidden");
    starterReveal.classList.add("hidden");
    starterLoading.classList.add("hidden");
    document.querySelector(".starter-sub").classList.remove("hidden");
    if(hasSave()) continueGameDiv.classList.remove("hidden");
    renderTrainerGrid();
    gameMenuModal.classList.add("hidden");
  });
});

deleteBtn.addEventListener("click",()=>{
  confirmAction("¿BORRAR TODOS LOS DATOS? Esta acción no se puede deshacer.",()=>{
    deleteSave();
    location.reload();
  });
});


// EVENTOS

exploreBtn.addEventListener("click", startExplore);
captureBtn.addEventListener("click", capture);
fleeBtn.addEventListener("click", flee);
potionBtn.addEventListener("click", usePotion);
bagBtn.addEventListener("click",()=>{ renderBag(); bagModal.classList.remove("hidden"); });
achBtn.addEventListener("click",()=>{ renderAchievements(); achievementsModal.classList.remove("hidden"); });
menuBtn.addEventListener("click",()=>{ gameMenuModal.classList.remove("hidden"); });

document.getElementById("closePokemonModal").addEventListener("click",()=>pokemonModal.classList.add("hidden"));
document.getElementById("closeBagModal").addEventListener("click",()=>bagModal.classList.add("hidden"));
document.getElementById("closeAchModal").addEventListener("click",()=>achievementsModal.classList.add("hidden"));
document.getElementById("closeMenuModal").addEventListener("click",()=>gameMenuModal.classList.add("hidden"));

continueBtn.addEventListener("click",()=>{
  if(loadSave()&&state.trainer&&state.companion){
    starterScreen.classList.add("hidden");
    gameRoot.classList.remove("hidden");
    initGame();
  }
});

evoContinueBtn.addEventListener("click",()=>evolutionModal.classList.add("hidden"));

// Cerrar modales haciendo clic fuera
[pokemonModal,bagModal,achievementsModal,gameMenuModal].forEach(m=>{
  m.addEventListener("click",e=>{ if(e.target===m) m.classList.add("hidden"); });
});

renderTrainerGrid();
if(hasSave()) continueGameDiv.classList.remove("hidden");