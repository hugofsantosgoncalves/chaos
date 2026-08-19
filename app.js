'use strict';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const choice=a=>a[Math.floor(Math.random()*a.length)];
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const uid=()=>Math.random().toString(36).slice(2,10);

function storageGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function storageSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function storageRemove(k){try{localStorage.removeItem(k)}catch(e){}}

const COLORS=['#4aa9ff','#ff514d','#78d977','#d18cff','#ffc857','#67e8f9','#ff8a55','#d7dde9'];
const ARCHETYPES={
  arcane:{name:'Arcanista',desc:'Versátil, móvel e excelente com teleporte.',hp:38,mana:48,power:8,def:5,res:7,move:4,aff:0,icon:'✦',fav:['arcane_blast','teleport','dispel','magic_shield']},
  chaos:{name:'Bruxo do Chaos',desc:'Muito poder, necromancia e risco.',hp:34,mana:52,power:10,def:4,res:6,move:4,aff:3,icon:'☄',fav:['shadow_bolt','chaos_surge','raise_dead','black_dragon']},
  law:{name:'Mago de Law',desc:'Defesa, cura e estabilidade mágica.',hp:42,mana:44,power:7,def:7,res:9,move:3,aff:-3,icon:'⚖',fav:['magic_shield','heal','law_surge','golden_dragon']},
  druid:{name:'Druida',desc:'Invoca animais, cura e controla o terreno.',hp:44,mana:40,power:7,def:7,res:7,move:4,aff:-1,icon:'❧',fav:['wolf','bear','ent','heal']},
  necro:{name:'Necromante',desc:'Undead, drenagem e domínio de cadáveres.',hp:35,mana:50,power:9,def:4,res:8,move:3,aff:2,icon:'☠',fav:['raise_dead','wraith','bone_dragon','soul_drain']},
  element:{name:'Elementalista',desc:'Ataques elementais e controlo em área.',hp:36,mana:50,power:10,def:4,res:6,move:4,aff:0,icon:'⚡',fav:['fireball','ice_spear','lightning','ice_storm']},
  war:{name:'Mago de Guerra',desc:'Mais vida e combate direto.',hp:50,mana:34,power:7,def:9,res:5,move:4,aff:0,icon:'⚔',fav:['stone_skin','haste','ogre','golem']},
  illusion:{name:'Ilusionista',desc:'Controlo, medo e manipulação.',hp:34,mana:50,power:8,def:4,res:9,move:5,aff:0,icon:'◈',fav:['fog','mind_control','fear','swap']},
  pyromancer:{name:'Piromante',desc:'Fogo, pressão e dano explosivo.',hp:37,mana:46,power:11,def:4,res:5,move:4,aff:1,icon:'🔥',fav:['fireball','meteor','wall_fire','red_dragon']},
  guardian:{name:'Guardião Rúnico',desc:'Barreiras, runas e resistência.',hp:48,mana:39,power:6,def:10,res:9,move:3,aff:-1,icon:'◆',fav:['barrier','trap_rune','anti_magic','golem']}
};

const POWERS={
  arcane:{name:'Foco Arcano',desc:'Recupera 16 mana e aumenta o poder mágico durante 2 turnos.',cd:5},
  chaos:{name:'Pacto de Sangue',desc:'Sacrifica 8 de vida, recupera 22 mana e empurra o mundo para Chaos.',cd:5},
  law:{name:'Égide de Law',desc:'Concede escudo às unidades aliadas próximas e favorece Law.',cd:5},
  druid:{name:'Crescimento Selvagem',desc:'Cura invocações aliadas e fortalece criaturas naturais.',cd:5},
  necro:{name:'Colheita de Almas',desc:'Canaliza a energia de um cadáver próximo sem o destruir, recuperando vida e mana.',cd:4},
  element:{name:'Sobrecarga Elemental',desc:'Aumenta fortemente o dano mágico durante 2 turnos.',cd:5},
  war:{name:'Transe de Batalha',desc:'Aumenta defesa e movimento do feiticeiro durante 3 turnos.',cd:5},
  illusion:{name:'Miragem',desc:'Torna o feiticeiro invisível e melhora a esquiva.',cd:5},
  pyromancer:{name:'Inferno',desc:'Incendeia inimigos num raio de 2 casas.',cd:5},
  guardian:{name:'Bastião Rúnico',desc:'Protege aliados próximos com escudos e resistência mágica.',cd:5}
};

const SUMMONS={
  wolf:{name:'Lobo',icon:'🐺',hp:22,atk:7,def:2,res:2,move:7,range:1,precision:88,initiative:9,rarity:'common',trait:'pack',traits:['pack'],summonBase:86,image:'assets/summons/wolf.webp',desc:'Caçador muito rápido; ganha +2 Força quando combate perto de outro Lobo.'},
  bear:{name:'Urso',icon:'🐻',hp:34,atk:11,def:6,res:3,move:4,range:1,precision:82,initiative:5,rarity:'common',trait:'brutal',traits:['brutal'],summonBase:78,image:'assets/summons/bear.webp',desc:'Muito resistente no corpo a corpo; os golpes podem atordoar.'},
  ogre:{name:'Ogre',icon:'👹',hp:46,atk:14,def:5,res:2,move:3,range:1,precision:76,initiative:3,rarity:'uncommon',trait:'knockback',traits:['knockback'],summonBase:64,image:'assets/summons/ogre.webp',desc:'Força física enorme; os golpes podem empurrar o alvo.'},
  green_dragon:{name:'Dragão Verde',icon:'🐉',hp:52,atk:12,def:7,res:8,move:6,range:4,precision:78,initiative:7,rarity:'legendary',trait:'poison',traits:['poison','flying','breath'],summonBase:46,image:'assets/summons/green_dragon.webp',desc:'Dragão venenoso; o sopro a distância pode aplicar Poison.'},
  golden_dragon:{name:'Dragão Dourado',icon:'🐲',hp:62,atk:13,def:10,res:11,move:5,range:4,precision:80,initiative:6,rarity:'legendary',trait:'law',traits:['law','flying','breath'],summonBase:40,image:'assets/summons/golden_dragon.webp',desc:'Dragão de Law; muito resistente e cura ligeiramente aliados próximos.'},
  red_dragon:{name:'Dragão Vermelho',icon:'🐉',hp:58,atk:16,def:7,res:6,move:6,range:5,precision:75,initiative:7,rarity:'legendary',trait:'fire',traits:['fire','flying','breath'],summonBase:44,image:'assets/summons/red_dragon.webp',desc:'Dragão de fogo; enorme dano e Burn através do sopro.'},
  bone_dragon:{name:'Dragão de Osso',icon:'☠️',hp:50,atk:14,def:8,res:12,move:5,range:4,precision:74,initiative:5,rarity:'legendary',trait:'undead',traits:['undead','flying','breath'],summonBase:42,image:'assets/summons/bone_dragon.webp',desc:'Dragão undead; alta resistência mágica e imunidade a Poison e Fear.'},
  black_dragon:{name:'Dragão Negro',icon:'🐉',hp:54,atk:17,def:6,res:10,move:7,range:5,precision:72,initiative:8,rarity:'legendary',trait:'chaos',traits:['chaos','fear','flying','breath'],summonBase:38,image:'assets/summons/black_dragon.webp',desc:'Dragão do Chaos; ofensivo, veloz e capaz de provocar Fear.'},
  phoenix:{name:'Fénix',icon:'🦅',hp:38,atk:13,def:4,res:9,move:8,range:4,precision:82,initiative:10,rarity:'legendary',trait:'rebirth',traits:['rebirth','fire','flying'],summonBase:44,image:'assets/summons/phoenix.webp',desc:'Criatura de fogo muito móvel; renasce uma vez com parte da vida.'},
  spider:{name:'Aranha Gigante',icon:'🕷️',hp:24,atk:6,def:3,res:4,move:6,range:2,precision:84,initiative:8,rarity:'uncommon',trait:'web',traits:['web','poison'],summonBase:74,image:'assets/summons/spider.webp',desc:'Controla espaço com teia e veneno; pode prender o alvo.'},
  golem:{name:'Golem',icon:'🗿',hp:64,atk:12,def:12,res:8,move:2,range:1,precision:72,initiative:1,rarity:'rare',trait:'construct',traits:['construct'],summonBase:54,image:'assets/summons/golem.webp',desc:'Tanque quase impenetrável; imune a Poison, Burn e Fear.'},
  wraith:{name:'Wraith',icon:'👻',hp:27,atk:9,def:2,res:10,move:6,range:2,precision:86,initiative:8,rarity:'rare',trait:'ethereal',traits:['ethereal','undead'],summonBase:60,image:'assets/summons/wraith.webp',desc:'Etéreo e resistente à magia; atravessa obstáculos e sofre menos dano físico.'},
  griffin:{name:'Grifo',icon:'🦅',hp:35,atk:10,def:5,res:5,move:8,range:1,precision:84,initiative:9,rarity:'rare',trait:'flying',traits:['flying'],summonBase:58,image:'assets/summons/griffin.svg',desc:'Unidade voadora extremamente móvel, ideal para flanquear.'},
  hydra:{name:'Hidra',icon:'🐍',hp:70,atk:15,def:8,res:7,move:3,range:2,precision:76,initiative:4,rarity:'legendary',trait:'regen',traits:['regen','multiattack'],summonBase:42,image:'assets/summons/hydra.svg',desc:'Muita vida, regeneração e ataques adicionais contra inimigos próximos.'},
  chaos_beast:{name:'Besta do Chaos',icon:'👾',hp:50,atk:15,def:6,res:6,move:5,range:2,precision:70,initiative:6,rarity:'legendary',trait:'chaos',traits:['chaos','volatile'],summonBase:40,image:'assets/summons/chaos_beast.webp',desc:'Poderosa e imprevisível; a Força cresce com o domínio de Chaos.'},
  ent:{name:'Ent',icon:'🌳',hp:52,atk:11,def:9,res:7,move:2,range:2,precision:74,initiative:2,rarity:'rare',trait:'entangle',traits:['entangle','regen'],summonBase:60,image:'assets/summons/ent.webp',desc:'Guardião vegetal muito resistente; regenera e pode prender inimigos.'},
  unicorn:{name:'Unicórnio',icon:'🦄',hp:40,atk:8,def:6,res:11,move:7,range:2,precision:90,initiative:9,rarity:'rare',trait:'healer',traits:['healer'],summonBase:62,image:'assets/summons/unicorn.svg',desc:'Criatura de Law rápida; cura ligeiramente aliados próximos.'},
  vampire:{name:'Vampiro',icon:'🧛',hp:40,atk:12,def:5,res:8,move:6,range:1,precision:84,initiative:8,rarity:'rare',trait:'lifesteal',traits:['lifesteal','undead'],summonBase:58,image:'assets/summons/vampire.svg',desc:'Predador undead que recupera metade do dano causado.'},
  basilisk:{name:'Basilisco',icon:'🦎',hp:44,atk:10,def:7,res:7,move:4,range:2,precision:80,initiative:5,rarity:'rare',trait:'petrify',traits:['petrify'],summonBase:56,image:'assets/summons/basilisk.svg',desc:'Pode petrificar temporariamente a criatura atingida.'},
  fire_elemental:{name:'Elemental de Fogo',icon:'🔥',hp:42,atk:12,def:5,res:9,move:5,range:3,precision:82,initiative:7,rarity:'rare',trait:'fire',traits:['fire'],summonBase:58,image:'assets/summons/fire_elemental.svg',desc:'Ataca à distância e aplica Burn; imune ao fogo.'},
  ice_elemental:{name:'Elemental de Gelo',icon:'❄️',hp:46,atk:10,def:7,res:10,move:4,range:3,precision:84,initiative:5,rarity:'rare',trait:'ice',traits:['ice'],summonBase:58,image:'assets/summons/ice_elemental.svg',desc:'Ataques gelados podem aplicar Slow; resistente a Freeze.'},
  storm_elemental:{name:'Elemental da Tempestade',icon:'🌩️',hp:40,atk:11,def:5,res:11,move:6,range:4,precision:86,initiative:8,rarity:'rare',trait:'storm',traits:['storm','flying'],summonBase:54,image:'assets/summons/storm_elemental.svg',desc:'Atacante mágico móvel; relâmpagos podem saltar para outro inimigo.'},
  demon:{name:'Demónio',icon:'😈',hp:54,atk:14,def:7,res:8,move:5,range:2,precision:78,initiative:6,rarity:'legendary',trait:'chaos',traits:['chaos','fear'],summonBase:44,image:'assets/summons/demon.svg',desc:'Criatura agressiva favorecida por Chaos; pode aterrorizar o inimigo.'},
  angel:{name:'Anjo de Law',icon:'😇',hp:52,atk:11,def:9,res:12,move:6,range:3,precision:88,initiative:7,rarity:'legendary',trait:'law',traits:['law','healer','flying'],summonBase:44,image:'assets/summons/angel.svg',desc:'Protetor de Law com excelente resistência e aura de cura.'},
  giant:{name:'Gigante',icon:'🧌',hp:82,atk:15,def:8,res:4,move:2,range:1,precision:68,initiative:1,rarity:'legendary',trait:'knockback',traits:['knockback'],summonBase:42,image:'assets/summons/giant.svg',desc:'Enorme reserva de vida e Força, mas muito lento e pouco preciso.'},
  gargoyle:{name:'Gárgula',icon:'🗿',hp:50,atk:10,def:10,res:7,move:6,range:1,precision:80,initiative:6,rarity:'uncommon',trait:'flying',traits:['flying'],summonBase:68,image:'assets/summons/gargoyle.svg',desc:'Voadora e resistente a ataques físicos.'},
  skeleton:{name:'Esqueleto',icon:'💀',hp:20,atk:6,def:3,res:6,move:4,range:1,precision:78,initiative:4,rarity:'common',trait:'undead',traits:['undead'],summonBase:82,image:'assets/summons/skeleton.webp',desc:'Undead barato; imune a Poison e Fear.'},
  zombie:{name:'Zombie',icon:'🧟',hp:28,atk:7,def:4,res:5,move:3,range:1,precision:66,initiative:1,rarity:'common',trait:'undead',traits:['undead'],summonBase:80,image:'assets/summons/zombie.svg',desc:'Undead lento e persistente, bom a ocupar espaço.'},
  lion:{name:'Leão',icon:'🦁',hp:30,atk:10,def:4,res:3,move:6,range:1,precision:86,initiative:8,rarity:'common',trait:'brutal',traits:['brutal'],summonBase:80,image:'assets/summons/lion.webp',desc:'Predador rápido e agressivo, com boa Precisão.'},
  centaur:{name:'Centauro',icon:'🏹',hp:40,atk:9,def:5,res:5,move:6,range:4,precision:88,initiative:7,rarity:'uncommon',trait:'ranged',traits:['ranged'],summonBase:70,image:'assets/summons/centaur.svg',desc:'Arqueiro móvel de longo alcance e alta Precisão.'},
  crocodile:{name:'Crocodilo',icon:'🐊',hp:46,atk:10,def:8,res:3,move:3,range:1,precision:80,initiative:3,rarity:'uncommon',trait:'brutal',traits:['brutal'],summonBase:72,image:'assets/summons/crocodile.svg',desc:'Corpo a corpo duro, com excelente Defesa física.'},
  chaos_blob:{name:'Gooey Blob',icon:'🟣',hp:34,atk:6,def:5,res:8,move:3,range:2,precision:72,initiative:2,rarity:'uncommon',trait:'web',traits:['web','chaos'],summonBase:68,image:'assets/summons/chaos_blob.svg',desc:'Massa caótica de controlo; prende unidades e beneficia de Chaos.'}
};
const SPELLS=[
  // Attack
  S('fireball','Fireball','Ataque',5,'🔥','Bola de fogo de dano direto; pode aplicar Burn.',{kind:'damageStatus',power:12,status:'burn',duration:2,value:4,range:5,align:1,base:80}),
  S('lightning','Lightning','Ataque',9,'⚡','Raio preciso e poderoso.',{kind:'damage',power:18,range:8}),
  S('chain_lightning','Chain Lightning','Ataque',8,'🌩️','Relâmpago que salta entre inimigos próximos.',{kind:'chain',power:13,range:6,chains:3,base:68}),
  S('ice_spear','Ice Spear','Ataque',5,'🧊','Lança de gelo; dano e possibilidade de Slow.',{kind:'damageStatus',power:11,status:'slow',duration:2,range:5,align:-1,base:78}),
  S('poison_cloud','Poison Cloud','Ataque',6,'☣️','Nuvem tóxica persistente numa pequena área.',{kind:'areaStatus',power:4,status:'poison',duration:3,radius:1,range:4,align:1,base:72}),
  S('meteor','Meteor Strike','Ataque',10,'☄️','Impacto devastador em área, poderoso mas difícil.',{kind:'areaDamage',power:20,radius:2,range:6,cd:2,align:2,base:56}),
  S('arcane_blast','Arcane Blast','Ataque',7,'✦','Explosão arcana equilibrada e relativamente fiável.',{kind:'damage',power:14,range:5,base:74}),
  S('shadow_bolt','Shadow Bolt','Ataque',5,'🌑','Dano sombrio que ignora parte da resistência.',{kind:'pierce',power:12,range:5,align:2,base:76}),
  S('flame_wave','Flame Wave','Ataque',12,'🌊','Onda de fogo em área.',{kind:'areaDamage',power:17,radius:2,range:5,align:1}),
  S('frost_nova','Frost Nova','Ataque',12,'❄️','Congela inimigos próximos.',{kind:'areaStatus',power:8,status:'freeze',duration:1,radius:2,range:0,centerSelf:true,align:-1}),
  S('ice_storm','Ice Storm','Ataque',13,'🌨️','Tempestade de gelo que causa dano e abranda.',{kind:'areaStatus',power:11,status:'slow',duration:2,radius:2,range:8,align:-1,cd:1}),
  S('soul_drain','Soul Drain','Ataque',11,'🩸','Drena vida do alvo.',{kind:'drain',power:15,range:6,align:2}),
  S('earthquake','Earthquake','Ataque',14,'🌋','Dano a unidades numa zona ampla.',{kind:'areaDamage',power:18,radius:3,range:7,cd:2}),
  S('acid_bolt','Acid Bolt','Ataque',8,'🧪','Ácido corrói defesa e causa dano.',{kind:'damageStatus',power:12,status:'corrode',value:3,duration:3,range:8,align:1}),
  S('thunderstorm','Thunderstorm','Ataque',14,'⛈️','Tempestade elétrica numa área ampla.',{kind:'areaDamage',power:19,radius:3,range:8,cd:2}),
  S('blizzard','Blizzard','Ataque',14,'🌨️','Dano gelado e Slow numa grande área.',{kind:'areaStatus',power:10,status:'slow',duration:2,radius:3,range:8,align:-1,cd:2}),
  S('holy_lance','Holy Lance','Ataque',10,'🔱','Raio de Law que perfura resistência.',{kind:'pierce',power:18,range:9,align:-2}),
  S('death_touch','Death Touch','Ataque',13,'💀','Ataque de Chaos devastador a curta distância.',{kind:'pierce',power:27,range:3,align:3,cd:2,base:70}),
  S('arcane_missiles','Arcane Missiles','Ataque',10,'✨','Mísseis arcanos saltam entre inimigos.',{kind:'chain',power:11,range:8,chains:4}),
  S('lava_burst','Lava Burst','Ataque',12,'🌋','Explosão de lava que deixa queimaduras.',{kind:'areaStatus',power:12,status:'burn',duration:2,radius:2,range:7,align:2}),
  S('mana_burn','Mana Burn','Ataque',9,'💠','Drena mana do feiticeiro inimigo e causa dano.',{kind:'manaBurn',power:14,range:7,align:1}),
  // Defense
  S('magic_shield','Magic Shield','Defesa',4,'🛡️','Escudo mágico que absorve dano.',{kind:'buff',status:'shield',value:10,duration:3,range:4,align:-1,base:88}),
  S('reflect','Reflect Spell','Defesa',9,'🔄','Reflete parte do próximo feitiço.',{kind:'buff',status:'reflect',value:50,duration:3,range:4,align:-1}),
  S('stone_skin','Stone Skin','Defesa',5,'🪨','Aumenta a Defesa durante 3 turnos.',{kind:'buff',status:'stone',value:3,duration:3,range:4,align:-1,base:78}),
  S('anti_magic','Anti-Magic Aura','Defesa',11,'🚫','Aumenta resistência e reduz efeitos mágicos.',{kind:'buff',status:'antimagic',value:6,duration:4,range:4,align:-2}),
  S('barrier','Barrier Wall','Defesa',8,'🧱','Cria uma parede bloqueadora.',{kind:'wall',range:6,align:-1}),
  S('heal','Heal','Defesa',4,'💚','Recupera vida de uma unidade aliada.',{kind:'heal',power:10,range:4,align:-1,base:86}),
  S('cleanse','Cleanse','Defesa',6,'✨','Remove estados negativos.',{kind:'cleanse',range:5,align:-1}),
  S('regeneration','Regeneration','Defesa',9,'🌿','Regenera vida por vários turnos.',{kind:'buff',status:'regen',value:6,duration:4,range:5,align:-1}),
  S('sanctuary','Sanctuary','Defesa',12,'⛪','Proteção forte por um turno.',{kind:'buff',status:'sanctuary',value:60,duration:1,range:4,align:-2,cd:2}),
  S('greater_heal','Greater Heal','Defesa',13,'💚','Cura poderosa de emergência.',{kind:'heal',power:38,range:6,align:-2,cd:1}),
  S('mana_shield','Mana Shield','Defesa',10,'🔷','Escudo robusto contra dano mágico e físico.',{kind:'buff',status:'shield',value:28,duration:3,range:5,align:-1}),
  S('fortify','Fortify','Defesa',9,'🏰','Aumenta defesa e resistência.',{kind:'buff',status:'fortify',value:4,duration:4,range:5,align:-1}),
  S('blessing','Blessing','Defesa',9,'🌟','Aumenta ataque, poder e defesa.',{kind:'buff',status:'blessed',value:2,duration:4,range:5,align:-2}),
  S('mirror_image','Mirror Image','Defesa',9,'🪞','Cria imagens que aumentam a esquiva.',{kind:'buff',status:'invisible',value:35,duration:3,range:4}),
  S('divine_light','Divine Light','Defesa',14,'☀️','Cura aliados numa área.',{kind:'areaHeal',power:20,radius:2,range:5,align:-3,cd:2}),
  S('elemental_ward','Elemental Ward','Defesa',10,'🔰','Proteção contra magia elemental.',{kind:'buff',status:'antimagic',value:8,duration:4,range:5,align:-1}),
  // Summon
  summonSpell('wolf','Wolf',5,'🐺',0), summonSpell('bear','Bear',7,'🐻',0), summonSpell('ogre','Ogre',9,'👹',1),
  summonSpell('green_dragon','Green Dragon',13,'🐉',0), summonSpell('golden_dragon','Golden Dragon',14,'🐲',-2), summonSpell('red_dragon','Red Dragon',14,'🐉',2),
  summonSpell('bone_dragon','Bone Dragon',14,'☠️',2), summonSpell('black_dragon','Black Dragon',17,'🐉',3), summonSpell('phoenix','Phoenix',12,'🦅',-1),
  summonSpell('spider','Giant Spider',7,'🕷️',1), summonSpell('golem','Golem',11,'🗿',-1), summonSpell('wraith','Wraith',10,'👻',2),
  summonSpell('griffin','Griffin',11,'🦅',-1), summonSpell('hydra','Hydra',14,'🐍',1), summonSpell('chaos_beast','Chaos Beast',15,'👾',3), summonSpell('ent','Ent',12,'🌳',-2),
  summonSpell('unicorn','Unicorn',10,'🦄',-2), summonSpell('vampire','Vampire',10,'🧛',2), summonSpell('basilisk','Basilisk',11,'🦎',1),
  summonSpell('fire_elemental','Fire Elemental',11,'🔥',1), summonSpell('ice_elemental','Ice Elemental',11,'❄️',-1), summonSpell('storm_elemental','Storm Elemental',12,'🌩️',0),
  summonSpell('demon','Demon',13,'😈',3), summonSpell('angel','Angel of Law',13,'😇',-3), summonSpell('giant','Giant',13,'🧌',1), summonSpell('gargoyle','Gargoyle',10,'🗿',0),
  summonSpell('skeleton','Skeleton',6,'💀',2), summonSpell('zombie','Zombie',7,'🧟',2), summonSpell('lion','Lion',7,'🦁',0), summonSpell('centaur','Centaur',9,'🏹',0), summonSpell('crocodile','Crocodile',8,'🐊',0), summonSpell('chaos_blob','Gooey Blob',8,'🟣',2),
  S('raise_dead','Raise Dead','Invocação',7,'💀','Escolhe um cadáver real, amigo ou inimigo, e ergue a mesma criatura como Undead sob o teu controlo.',{kind:'raiseDead',range:4,align:2,base:72,cd:1}),
  // Tactical
  S('teleport','Teleport','Tática',5,'🌀','Teletransporta uma unidade aliada.',{kind:'teleport',range:6,base:82}),
  S('swap','Swap Positions','Tática',8,'🔀','Troca posições de duas unidades.',{kind:'swap',range:8}),
  S('fog','Summon Fog','Tática',8,'🌫️','Reduz alcance e precisão durante 3 turnos.',{kind:'global',status:'fog',duration:3}),
  S('raise_wall','Raise Wall','Tática',7,'🧱','Cria obstáculo no mapa.',{kind:'wall',range:7}),
  S('wall_fire','Wall of Fire','Tática',9,'🔥','Cria uma linha de fogo durante 3 turnos.',{kind:'fireWall',range:7,align:2}),
  S('trap_rune','Trap Rune','Tática',7,'🔻','Runa oculta que causa dano.',{kind:'trap',power:18,range:6}),
  S('silence','Silence','Tática',8,'🤐','Impede um mago de lançar magia.',{kind:'status',status:'silence',duration:2,range:7}),
  S('slow','Slow','Tática',6,'🐌','Reduz movimento.',{kind:'status',status:'slow',duration:3,range:7}),
  S('haste','Haste','Tática',7,'💨','Aumenta movimento.',{kind:'buff',status:'haste',value:2,duration:3,range:5}),
  S('mind_control','Mind Control','Tática',13,'🧠','Controla uma criatura inimiga por 2 turnos.',{kind:'mind',duration:2,range:6,cd:2,align:2}),
  S('fear','Fear','Tática',7,'😱','Assusta uma criatura.',{kind:'status',status:'fear',duration:2,range:7,align:1}),
  S('dispel','Dispel','Tática',6,'💠','Remove buffs, debuffs ou invocações mágicas frágeis.',{kind:'dispel',range:7}),
  S('disbelieve','Disbelieve','Tática',0,'👁️','Testa uma criatura invocada. Se for uma ilusão, desaparece imediatamente; se for real, nada acontece.',{kind:'disbelieve',range:9,base:100}),
  S('resurrection','Resurrection','Tática',14,'✝️','Ressuscita a última criatura aliada caída.',{kind:'resurrect',range:5,align:-2,cd:2}),
  S('push','Push','Tática',5,'➡️','Empurra uma unidade 2 casas.',{kind:'push',dir:1,range:6}),
  S('pull','Pull','Tática',5,'⬅️','Puxa uma unidade 2 casas.',{kind:'push',dir:-1,range:6}),
  S('freeze','Freeze','Tática',8,'🧊','Imobiliza por 1 turno.',{kind:'status',status:'freeze',duration:1,range:6,align:-1}),
  S('root','Root','Tática',7,'🌱','Prende a unidade ao solo.',{kind:'status',status:'root',duration:2,range:6,align:-1}),
  S('invisibility','Invisibility','Tática',9,'👁️','Unidade fica difícil de atingir.',{kind:'buff',status:'invisible',value:35,duration:3,range:4}),
  S('curse','Curse','Tática',8,'🕸️','Reduz ataque, poder e defesa.',{kind:'status',status:'cursed',value:2,duration:4,range:7,align:2}),
  S('web_field','Web Field','Tática',10,'🕸️','Prende inimigos numa zona.',{kind:'areaStatus',status:'root',duration:2,radius:2,range:6}),
  S('time_stop','Time Stop','Tática',16,'⏳','Congela inimigos próximos durante um turno.',{kind:'areaStatus',status:'freeze',duration:1,radius:3,range:0,centerSelf:true,cd:3,base:72}),
  S('mana_gift','Mana Gift','Tática',7,'💎','Transfere mana para um aliado.',{kind:'manaGift',power:18,range:5,align:-1}),
  S('purge','Purge','Tática',8,'🧹','Remove efeitos benéficos de um inimigo.',{kind:'purge',range:7,align:-1}),
  S('gravity_well','Gravity Well','Tática',12,'🕳️','Puxa inimigos de uma área para o centro.',{kind:'gravity',radius:3,range:7,cd:2}),
  S('mass_haste','Mass Haste','Tática',13,'💨','Aumenta movimento de aliados próximos.',{kind:'areaBuff',status:'haste',value:2,duration:3,radius:2,range:4,align:-1}),
  S('mass_fear','Mass Fear','Tática',13,'👁️','Aterroriza inimigos numa área.',{kind:'areaStatus',status:'fear',duration:2,radius:2,range:6,align:2}),
  // Alignment
  S('law_surge','Law Surge','Alinhamento',9,'⚖️','Move o mundo fortemente para Law.',{kind:'align',value:-4,align:-3}),
  S('chaos_surge','Chaos Surge','Alinhamento',9,'🌀','Move o mundo fortemente para Chaos.',{kind:'align',value:4,align:3}),
  S('balance_shift','Balance Shift','Alinhamento',7,'☯️','Aproxima o mundo do equilíbrio.',{kind:'balance'}),
  S('law_ward','Law Ward','Alinhamento',10,'🔷','Buff defensivo que cresce com Law.',{kind:'lawward',align:-2}),
  S('chaos_rift','Chaos Rift','Alinhamento',13,'🔴','Fenda caótica de dano variável em área.',{kind:'chaosrift',range:7,radius:2,align:3,cd:2}),
  S('order_nova','Order Nova','Alinhamento',14,'🔵','Explosão de Law que fere inimigos e protege aliados.',{kind:'orderNova',power:16,radius:2,range:6,align:-3,cd:2}),
  S('entropy_wave','Entropy Wave','Alinhamento',14,'🔻','Onda de Chaos com dano crescente e Curse.',{kind:'entropy',power:15,radius:2,range:6,align:3,cd:2}),
  S('equilibrium_field','Equilibrium Field','Alinhamento',11,'☯️','Equilibra o mundo e protege unidades próximas.',{kind:'equilibrium',radius:2,align:0}),
  S('avatar_law','Avatar of Law','Alinhamento',16,'👼','Fortalece muito o feiticeiro quando Law domina.',{kind:'avatar',side:-1,duration:3,align:-3,cd:3}),
  S('avatar_chaos','Avatar of Chaos','Alinhamento',16,'👿','Aumenta enormemente o poder quando Chaos domina.',{kind:'avatar',side:1,duration:3,align:3,cd:3})
];

function S(id,name,cat,cost,icon,desc,fx={}){let auto=cat==='Defesa'?80:cat==='Tática'?76:cat==='Alinhamento'?72:74;auto-=Math.max(0,cost-7)*1.8;if(fx.cd>=2)auto-=3;return {id,name,cat,cost,icon,desc,base:clamp(Math.round(auto),42,86),cd:0,...fx}}
function summonSpell(id,name,cost,icon,align){const u=SUMMONS[id]||{};return S(id,name,'Invocação',cost,icon,`Invoca ${name}.`,{kind:'summon',summon:id,range:4,align,base:u.summonBase??68,cd:1})}
const SPELL_BY_ID=Object.fromEntries(SPELLS.map(s=>[s.id,s]));
const CATS=['Todos','Ataque','Defesa','Invocação','Tática','Alinhamento'];

const state={
  screen:'menu',mode:'quick',map:'ruins',w:16,h:12,turn:1,active:0,players:[],units:[],terrain:[],corpses:[],alignment:0,summonIllusion:false,
  selectedUnit:null,selectedSpell:null,action:'move',spellCategory:'Todos',spellSearch:'',zoom:1,globalStatuses:{},log:[],battleOver:false,autosave:true,
  setupPlayers:[],spellLoadout:14,previewSpell:null,arcaneFlux:0,spellFluxes:{},lastDraw:null,panX:0,panY:0
};

const canvas=$('#gameCanvas'),ctx=canvas.getContext('2d');
const arenaImg=new Image();arenaImg.src='assets/arena-panorama.webp';
const floorTextureImg=new Image();floorTextureImg.src='assets/arena-floor.webp';
const floorMapImgs={};['ruins','ash','forest','frost'].forEach(k=>{const im=new Image();im.src=`assets/floor-${k}.webp`;floorMapImgs[k]=im});
const TOKEN_IMAGES={};
[['wizardBlue','token-wizard-blue.webp'],['wizardRed','token-wizard-red.webp'],['dragon','token-dragon.webp'],['wolf','token-wolf.webp'],['skeleton','token-skeleton.webp'],['chaos','token-chaos-beast.webp']].forEach(([k,f])=>{const im=new Image();im.src='assets/'+f;TOKEN_IMAGES[k]=im});
const SUMMON_IMAGES={};Object.entries(SUMMONS).forEach(([k,u])=>{if(u.image){const im=new Image();im.src=u.image;SUMMON_IMAGES[k]=im}});
function tokenImage(u){if(u.kind==='wizard')return u.owner===0?TOKEN_IMAGES.wizardBlue:TOKEN_IMAGES.wizardRed;if(u.summonKey&&SUMMON_IMAGES[u.summonKey])return SUMMON_IMAGES[u.summonKey];if(u.name?.includes('Dragão')||u.name?.includes('Dragon'))return TOKEN_IMAGES.dragon;if(['Lobo','Leão'].includes(u.name))return TOKEN_IMAGES.wolf;if(['Esqueleto','Zombie'].includes(u.name))return TOKEN_IMAGES.skeleton;if(['Besta do Chaos','Demónio'].includes(u.name))return TOKEN_IMAGES.chaos;return null}
let dpr=1,cell=58,offX=0,offY=0,lastFrame=0,particles=[];
let isoTileW=58,isoTileH=30,isoOriginX=0,isoOriginY=0,isoMapW=0,isoMapH=0,boardGesture=null;
let perspTopY=0,perspBottomY=0,perspTopW=0,perspBottomW=0,perspCenterX=0,perspBoardH=0;
let audioCtx=null,masterGain=null,ambientGain=null,ambientFilter=null,ambientNodes=[],ambientTimer=null,audioUnlocked=false,ambientNoise=null,ambientScene=null,ambientAudio=null,ambientAudioKey=null;
const GAME_RULESET_VERSION=32;
const settings=(()=>{try{const s={...{sound:true,ambient:true,effects:true,volume:.86,haptics:true,aiSpeed:1,confirmEnd:false,audioEngine:5},...JSON.parse(storageGet('chaosLegendsSettings')||'{}')};if((s.audioEngine||0)<5){s.sound=true;s.ambient=true;s.effects=true;s.volume=Math.max(.82,Number(s.volume)||.86);s.audioEngine=5;storageSet('chaosLegendsSettings',JSON.stringify(s));}return s}catch(e){return {sound:true,ambient:true,effects:true,volume:.86,haptics:true,aiSpeed:1,confirmEnd:false,audioEngine:5}}})();
let soundOn=settings.sound!==false;
function saveSettings(){storageSet('chaosLegendsSettings',JSON.stringify(settings))}
function profileData(){try{return {...{battles:0,wins:0,spells:0,summons:0,kills:0,campaignWins:0,bestTurn:0},...JSON.parse(storageGet('chaosLegendsProfile')||'{}')}}catch(e){return {battles:0,wins:0,spells:0,summons:0,kills:0,campaignWins:0,bestTurn:0}}}
function profileAdd(k,n=1){const p=profileData();p[k]=(p[k]||0)+n;storageSet('chaosLegendsProfile',JSON.stringify(p))}


function init(){
  for(let n=2;n<=8;n++) $('#wizardCount').insertAdjacentHTML('beforeend',`<option value="${n}">${n}</option>`);
  $('#wizardCount').value='2';
  bindUI();
  buildSpellTabs();
  try{const sv=JSON.parse(storageGet('chaosLegendsSave')||'null');if(sv&&sv.rulesetVersion===GAME_RULESET_VERSION)$('#resumeBtn').classList.remove('hidden');else if(sv)storageRemove('chaosLegendsSave')}catch(e){storageRemove('chaosLegendsSave')}
  renderCampaign();
  showScreen('menuScreen');
  const launchMode=new URLSearchParams(location.search).get('mode');if(['quick','skirmish','classic','hotseat','campaign'].includes(launchMode))setTimeout(()=>openMode(launchMode),80);
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
}

function setSpellbookOpen(open, preserveSearch=true){
  const drawer=$('#spellDrawer'),workspace=$('#gameWorkspace');
  if(!drawer||!workspace)return;
  drawer.classList.toggle('open',!!open);
  workspace.classList.toggle('spells-open',!!open);
  if(open&&!preserveSearch){state.spellSearch='';$('#spellSearch').value='';}
  requestAnimationFrame(()=>requestAnimationFrame(resizeCanvas));
}
function openSpellbook(preserveSearch=false){
  if(!preserveSearch){state.spellSearch='';$('#spellSearch').value='';}
  state.previewSpell=state.selectedSpell||state.previewSpell||null;
  setSpellbookOpen(true,true);
  renderSpells();
}
function closeSpellbook(){setSpellbookOpen(false,true)}

function bindUI(){
  $$('[data-mode]').forEach(b=>b.onclick=()=>{sfx('menu');openMode(b.dataset.mode)});
  $('#setupBack').onclick=()=>showScreen('menuScreen');
  $('#wizardCount').onchange=()=>rebuildPlayerConfig(+$('#wizardCount').value);
  $('#startBattleBtn').onclick=startConfiguredBattle;
  $('#menuGameBtn').onclick=()=>openGameMenu();
  $('#spellbookBtn').onclick=()=>openSpellbook(false);
  $('#meditateBtn').onclick=()=>forgoSpellForRandom(false);
  $('#closeSpells').onclick=()=>closeSpellbook();
  $('#cancelSpellBtn').onclick=()=>{cancelArmedSpell(false);state.previewSpell=null;renderSpells();closeSpellbook();toast('Seleção cancelada.');};
  $('#spellSearch').oninput=e=>{state.spellSearch=e.target.value.trim().toLowerCase();renderSpells()};
  $('#endTurnBtn').onclick=()=>{if(settings.confirmEnd&&!confirm('Terminar o turno?'))return;endTurn()};
  $('#moveBtn').onclick=()=>setAction('move');$('#attackBtn').onclick=()=>setAction('attack');
  $('#inspectBtn').onclick=()=>inspectSelected();$('#waitBtn').onclick=()=>{state.selectedUnit=null;toast('Unidade em espera.');};
  $('#powerBtn').onclick=useWizardPower;
  $('#soundBtn').onclick=$('#soundMenuBtn').onclick=handleSoundButton;const asb=$('#audioStartBtn');if(asb)asb.onclick=forceAudioStart;
  $('#focusBtn').onclick=()=>toggleBoardFocus();
  $('#cameraResetBtn').onclick=()=>resetCamera();
  $('#zoomIn').onclick=()=>{state.zoom=clamp(state.zoom+.12,.7,1.8);resizeCanvas()};
  $('#zoomOut').onclick=()=>{state.zoom=clamp(state.zoom-.12,.7,1.8);resizeCanvas()};
  $('#howBtn').onclick=showHow;
  $('#profileBtn').onclick=showProfile;
  $('#settingsBtn').onclick=showSettings;
  $('#modalClose').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
  $('#resumeBtn').onclick=resumeBattle;
  $('#campaignBack').onclick=()=>showScreen('menuScreen');$('#campaignStart').onclick=prepareCampaign;$('#campaignReset').onclick=resetCampaign;
  canvas.addEventListener('pointerdown',beginBoardGesture,{passive:false});
  canvas.addEventListener('pointermove',moveBoardGesture,{passive:false});
  canvas.addEventListener('pointerup',endBoardGesture,{passive:false});
  canvas.addEventListener('pointercancel',cancelBoardGesture,{passive:false});
  window.addEventListener('resize',resizeCanvas);
  document.addEventListener('pointerdown',()=>{if(soundOn&&settings.ambient!==false&&(!ambientAudio||ambientAudio.paused))startAmbientTrack(false);if(!audioUnlocked)unlockAudio(false)},{passive:true});
  document.addEventListener('keydown',()=>{if(!audioUnlocked)unlockAudio(false)},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseAmbient();else if(soundOn)startAmbient()});
  updateSoundButtons();
}



function toggleBoardFocus(force=null){
  const screen=$('#gameScreen'),btn=$('#focusBtn');if(!screen)return;
  const on=force==null?!screen.classList.contains('board-focus'):!!force;screen.classList.toggle('board-focus',on);if(btn){btn.classList.toggle('active',on);btn.textContent=on?'▣':'⛶';btn.title=on?'Sair do modo tabuleiro máximo':'Modo tabuleiro máximo'}requestAnimationFrame(()=>requestAnimationFrame(resizeCanvas));
}

function showScreen(id){$$('.screen').forEach(s=>s.classList.remove('active'));$('#'+id).classList.add('active');state.screen=id;if(id==='gameScreen')setTimeout(resizeCanvas,60);syncAmbientForScreen()}

function openMode(mode){
  state.mode=mode;
  if(mode==='campaign'){showScreen('campaignScreen');return}
  const presets={
    quick:{title:'BATALHA RÁPIDA',sub:'Tu contra uma IA • grimórios aleatórios e especializados',count:2,board:'20x16',map:'ruins',spells:'14'},
    classic:{title:'MODO CLÁSSICO',sub:'Magia muito volátil • poucos feitiços • um uso por feitiço',count:2,board:'18x14',map:'ruins',spells:'12'},
    hotseat:{title:'HOTSEAT LOCAL',sub:'Vários humanos • grimórios aleatórios por especialidade',count:2,board:'20x16',map:'forest',spells:'14'},
    skirmish:{title:'SKIRMISH',sub:'2 a 8 feiticeiros • grimórios distintos e aleatórios',count:4,board:'22x16',map:'ash',spells:'14'}
  }[mode];
  $('#setupTitle').textContent=presets.title;$('#setupSubtitle').textContent=presets.sub;$('#wizardCount').value=presets.count;$('#boardSelect').value=presets.board;$('#mapSelect').value=presets.map;$('#spellLoadout').value=presets.spells;
  rebuildPlayerConfig(presets.count);
  if(mode==='quick'){state.setupPlayers[0].type='human';state.setupPlayers[1].type='ai';state.setupPlayers[1].difficulty=4}
  if(mode==='hotseat') state.setupPlayers.forEach(p=>p.type='human');
  renderPlayerConfig();showScreen('setupScreen');
}

function rebuildPlayerConfig(n){
  const old=state.setupPlayers;
  state.setupPlayers=Array.from({length:n},(_,i)=>old[i]||{name:i===0?'Zarek':`Mago ${i+1}`,type:i===0?'human':'ai',difficulty:3,arch:Object.keys(ARCHETYPES)[i%Object.keys(ARCHETYPES).length],color:COLORS[i%COLORS.length]});
  if(state.mode==='hotseat')state.setupPlayers.forEach(p=>p.type='human');
  renderPlayerConfig();
}
function renderPlayerConfig(){
  const host=$('#playersConfig');host.innerHTML='';
  state.setupPlayers.forEach((p,i)=>{
    const el=document.createElement('div');el.className='player-config';
    el.innerHTML=`<div class="pname"><span class="color-dot" style="background:${p.color};color:${p.color}"></span><input data-k="name" value="${escapeHtml(p.name)}" style="flex:1;background:#191f2a;color:#fff;border:1px solid #30394a;border-radius:8px;padding:.65rem"></div>
      <label>Tipo<select data-k="type"><option value="human">Humano</option><option value="ai">IA</option></select></label>
      <label>Classe<select data-k="arch">${Object.entries(ARCHETYPES).map(([k,a])=>`<option value="${k}">${a.name}</option>`).join('')}</select></label>
      <label>Dificuldade<select data-k="difficulty">${[1,2,3,4,5,6,7,8].map(x=>`<option>${x}</option>`).join('')}</select></label>
      <div class="class-preview"></div><button class="deck-edit">✦ VER ESPECIALIZAÇÃO</button>`;
    const type=el.querySelector('[data-k="type"]'),arch=el.querySelector('[data-k="arch"]'),diff=el.querySelector('[data-k="difficulty"]');type.value=p.type;arch.value=p.arch;diff.value=p.difficulty;
    const refresh=()=>{const a=ARCHETYPES[p.arch],pw=POWERS[p.arch];el.querySelector('.class-preview').innerHTML=`<div class="class-icon">${a.icon}</div><div><b>${a.name}</b><span>${a.desc}</span><small>♥ ${a.hp} • ◆ ${a.mana} • ✦ ${a.power} • DEF ${a.def} • RES ${a.res} • MOV ${a.move}<br><strong>Poder:</strong> ${pw.name} — ${pw.desc}</small></div>`;diff.closest('label').classList.toggle('dimmed',p.type!=='ai')};
    el.querySelectorAll('[data-k]').forEach(inp=>inp.onchange=()=>{p[inp.dataset.k]=inp.dataset.k==='difficulty'?+inp.value:inp.value;refresh()});el.querySelector('.deck-edit').onclick=()=>openDeckEditor(i);host.appendChild(el);refresh();
  });
}

function openDeckEditor(index){
  const p=state.setupPlayers[index],a=ARCHETYPES[p.arch]||ARCHETYPES.arcane,cats=CLASS_CATS[p.arch]||[];
  const fav=(a.fav||[]).map(id=>SPELL_BY_ID[id]).filter(Boolean);
  const examples=fav.map(sp=>`<div class="specialty-spell"><i>${sp.icon}</i><span><b>${escapeHtml(sp.name)}</b><small>${sp.cat} • ${spellRarity(sp).toUpperCase()}</small></span></div>`).join('');
  openModal(`<h2>${a.icon} ${escapeHtml(a.name)}</h2><p>${escapeHtml(a.desc)}</p><div class="specialty-summary"><b>ESCOLAS FAVORECIDAS</b><p>${cats.length?cats.join(' • '):'Versátil'}</p><b>FEITIÇOS DE ASSINATURA</b><div class="specialty-list">${examples||'<span>Sem assinatura fixa.</span>'}</div></div><p><b>O grimório não é escolhido manualmente.</b> Cada batalha gera um conjunto novo e aleatório. A classe aumenta fortemente a probabilidade das suas escolas e feitiços de assinatura, mas não os garante.</p><p class="muted">Regras do sorteio: 10–18 feitiços iniciais; máximo de 1 dragão e 1 lendário no início; Disbelieve é permanente e não ocupa um feitiço consumível.</p><button id="closeSpec" class="primary big" style="width:100%">ENTENDI</button>`);$('#closeSpec').onclick=closeModal;
}
function startConfiguredBattle(){
  const [w,h]=$('#boardSelect').value.split('x').map(Number);state.w=w;state.h=h;state.map=$('#mapSelect').value;state.spellLoadout=clamp(+$('#spellLoadout').value||14,10,18);
  state.setupPlayers.forEach((p,i)=>{const box=$$('#playersConfig .player-config')[i];p.name=box.querySelector('[data-k="name"]').value.trim()||`Mago ${i+1}`;p.type=box.querySelector('[data-k="type"]').value;p.arch=box.querySelector('[data-k="arch"]').value;p.difficulty=+box.querySelector('[data-k="difficulty"]').value});
  newBattle(state.setupPlayers,{mode:state.mode,obstacles:$('#randomObstacles').checked});
}

function newBattle(config,{mode='skirmish',obstacles=true,campaign=false}={}){
  state.mode=mode;toggleBoardFocus(false);state.panX=0;state.panY=0;state.zoom=(window.innerWidth>window.innerHeight)?(window.innerWidth<=932?1.12:1.00):1;state.turn=1;state.active=0;state.units=[];state.corpses=[];state.alignment=0;state.summonIllusion=false;state.log=[];state.globalStatuses={};state.battleOver=false;state.selectedUnit=null;state.selectedSpell=null;state.previewSpell=null;state.action='move';state.campaign=campaign;state.profileRecorded=false;$('#battleBanner').classList.add('hidden');$('#battleBanner').innerHTML='';profileAdd('battles');
  buildTerrain(obstacles);
  const starts=startPositions(config.length,state.w,state.h);
  state.players=config.map((c,i)=>makeWizard(c,i,starts[i]));
  state.players.forEach(w=>state.units.push(w));
  showScreen('gameScreen');renderHUD();renderSpells();renderTargetBar();startTurn(true);saveBattle();
}
function makeWizard(c,i,pos){
  const a=ARCHETYPES[c.arch]||ARCHETYPES.arcane,b=c.bonuses||{};
  const initialCount=clamp(state.spellLoadout||14,10,18);
  const deck=buildDeck(c.arch,initialCount);if(!deck.includes('disbelieve'))deck.push('disbelieve');
  const hp=a.hp+(b.hp||0),mana=a.mana+(b.mana||0);
  return {id:'wiz_'+uid(),kind:'wizard',owner:i,name:c.name,arch:c.arch,archName:a.name,type:c.type,difficulty:c.difficulty||3,color:c.color||COLORS[i%COLORS.length],x:pos.x,y:pos.y,hp,maxHp:hp,mana,maxMana:mana,power:a.power+(b.power||0),def:a.def+(b.def||0),res:a.res+(b.res||0),move:clamp(a.move+(b.move||0),2,7),precision:82,initiative:6,aff:a.aff,range:1,statuses:{},cooldowns:{},powerCooldown:0,deck,spentSpells:[],acted:false,moved:false,alive:true,icon:a.icon};
}
const LEGENDARY_SPELLS=new Set(['black_dragon','red_dragon','golden_dragon','bone_dragon','hydra','chaos_beast','phoenix','angel','demon','giant','meteor','time_stop','avatar_law','avatar_chaos','chaos_rift','order_nova','entropy_wave']);
const RARE_SPELLS=new Set(['green_dragon','griffin','ent','golem','wraith','basilisk','storm_elemental','fire_elemental','ice_elemental','greater_heal','divine_light','thunderstorm','blizzard','earthquake','mind_control','resurrection','mass_fear','mass_haste','gravity_well']);
const CLASS_CATS={arcane:['Tática','Ataque'],chaos:['Alinhamento','Invocação','Ataque'],law:['Defesa','Alinhamento'],druid:['Invocação','Defesa','Tática'],necro:['Invocação','Ataque','Tática'],element:['Ataque'],war:['Defesa','Invocação'],illusion:['Tática','Defesa'],pyromancer:['Ataque','Invocação'],guardian:['Defesa','Tática']};
function spellRarity(sp){if(sp?.kind==='summon'&&SUMMONS[sp.summon]?.rarity)return SUMMONS[sp.summon].rarity;if(LEGENDARY_SPELLS.has(sp.id))return'legendary';if(RARE_SPELLS.has(sp.id))return'rare';if(sp.cost>=11)return'uncommon';return'common'}
function specialtyWeight(arch,sp){
  let w=1;const a=ARCHETYPES[arch]||ARCHETYPES.arcane,fav=a.fav||[],cats=CLASS_CATS[arch]||[];
  if(fav.includes(sp.id))w*=5.5;if(cats.includes(sp.cat))w*=2.0;
  if(a.aff>0&&sp.align>0)w*=1.7;if(a.aff<0&&sp.align<0)w*=1.7;if(a.aff>0&&sp.align<0)w*=.55;if(a.aff<0&&sp.align>0)w*=.55;
  const rarity=spellRarity(sp);w*=rarity==='legendary'?.11:rarity==='rare'?.34:rarity==='uncommon'?.72:1;
  return Math.max(.015,w);
}
function weightedSpellChoice(arch,pool){
  if(!pool.length)return null;const weights=pool.map(sp=>specialtyWeight(arch,sp)),sum=weights.reduce((a,b)=>a+b,0);let r=Math.random()*sum;
  for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0)return pool[i]}return pool[pool.length-1];
}
const DECK_PROFILES={
  arcane:['Tática','Tática','Tática','Ataque','Ataque','Defesa','Invocação','Alinhamento','Tática','Ataque'],
  chaos:['Invocação','Invocação','Invocação','Ataque','Ataque','Alinhamento','Alinhamento','Tática','Ataque','Invocação'],
  law:['Defesa','Defesa','Defesa','Alinhamento','Alinhamento','Tática','Ataque','Invocação','Defesa','Tática'],
  druid:['Invocação','Invocação','Invocação','Invocação','Defesa','Defesa','Tática','Tática','Ataque','Invocação'],
  necro:['Invocação','Invocação','Invocação','Ataque','Ataque','Tática','Tática','Alinhamento','Ataque','Invocação'],
  element:['Ataque','Ataque','Ataque','Ataque','Invocação','Invocação','Defesa','Tática','Ataque','Invocação'],
  war:['Ataque','Ataque','Defesa','Defesa','Invocação','Invocação','Tática','Ataque','Defesa','Invocação'],
  illusion:['Tática','Tática','Tática','Tática','Defesa','Defesa','Invocação','Alinhamento','Tática','Ataque'],
  pyromancer:['Ataque','Ataque','Ataque','Ataque','Invocação','Invocação','Tática','Defesa','Ataque','Invocação'],
  guardian:['Defesa','Defesa','Defesa','Defesa','Tática','Tática','Invocação','Ataque','Defesa','Alinhamento']
};
function addDeckSpell(deck,arch,cat,caps){
  let pool=SPELLS.filter(sp=>sp.id!=='disbelieve'&&sp.cat===cat&&!deck.includes(sp.id));
  pool=pool.filter(sp=>spellRarity(sp)!=='legendary'||caps.legendary<1)
    .filter(sp=>spellRarity(sp)!=='rare'||caps.rare<3)
    .filter(sp=>!sp.id.includes('dragon')||caps.dragon<1);
  const sp=weightedSpellChoice(arch,pool);if(!sp)return false;deck.push(sp.id);
  if(spellRarity(sp)==='legendary')caps.legendary++;if(spellRarity(sp)==='rare')caps.rare++;if(sp.id.includes('dragon'))caps.dragon++;
  return true;
}
function buildDeck(arch,count){
  count=clamp(+count||14,10,18);const deck=[],caps={rare:0,legendary:0,dragon:0};
  // O grimório deve conter várias invocações, sem transformar todos os magos na mesma classe.
  // Classes de invocação recebem ainda mais criaturas; mesmo um Arcanista tem variedade suficiente para uma batalha de Chaos.
  const summonMinimum={arcane:4,chaos:5,law:4,druid:6,necro:6,element:5,war:5,illusion:4,pyromancer:5,guardian:4}[arch]||4;
  const desiredSummons=Math.min(summonMinimum,Math.max(3,count-7));
  while(deck.filter(id=>SPELL_BY_ID[id]?.cat==='Invocação').length<desiredSummons){if(!addDeckSpell(deck,arch,'Invocação',caps))break}
  // Garante também ferramentas ofensivas, defensivas e táticas.
  ['Ataque','Defesa','Tática'].forEach(cat=>{if(!deck.some(id=>SPELL_BY_ID[id]?.cat===cat))addDeckSpell(deck,arch,cat,caps)});
  const profile=(DECK_PROFILES[arch]||DECK_PROFILES.arcane).slice().sort(()=>Math.random()-.5);
  let guard=0;
  while(deck.length<count&&guard++<180){
    const cat=profile[(deck.length+guard)%profile.length];
    if(!addDeckSpell(deck,arch,cat,caps)){
      const fallback=choice(['Ataque','Defesa','Invocação','Tática','Alinhamento']);addDeckSpell(deck,arch,fallback,caps);
    }
  }
  return deck.sort(()=>Math.random()-.5);
}
function drawRandomSpell(w){
  if(!w)return null;w.spentSpells=w.spentSpells||[];
  const activeDragon=(w.deck||[]).some(id=>id.includes('dragon')),activeLegend=(w.deck||[]).some(id=>spellRarity(SPELL_BY_ID[id])==='legendary');
  let pool=SPELLS.filter(sp=>sp.id!=='disbelieve'&&!w.deck.includes(sp.id)&&!w.spentSpells.includes(sp.id));
  pool=pool.filter(sp=>!activeDragon||!sp.id.includes('dragon')).filter(sp=>!activeLegend||spellRarity(sp)!=='legendary');
  if(w.lastDrawCat&&pool.length>8){const alt=pool.filter(sp=>sp.cat!==w.lastDrawCat);if(alt.length>=4)pool=alt}
  if(!pool.length){pool=SPELLS.filter(sp=>sp.id!=='disbelieve'&&!w.deck.includes(sp.id));pool=pool.filter(sp=>!activeDragon||!sp.id.includes('dragon')).filter(sp=>!activeLegend||spellRarity(sp)!=='legendary')}
  if(!pool.length)return null;const sp=weightedSpellChoice(w.arch,pool);if(sp){w.deck.push(sp.id);w.lastDrawCat=sp.cat;state.lastDraw={wizard:w.id,spell:sp.id,turn:state.turn}}return sp;
}
function consumeSpell(w,sp){if(!w||!sp||sp.id==='disbelieve')return;w.deck=w.deck.filter(id=>id!==sp.id);w.spentSpells=w.spentSpells||[];if(!w.spentSpells.includes(sp.id))w.spentSpells.push(sp.id)}
function receivedSpellMarkup(w,sp){
  const r=spellRarity(sp).toUpperCase(),chance=Math.round(spellSuccess(sp,w));
  return `<div class="received-spell"><div class="received-kicker">NOVO FEITIÇO ADICIONADO AO GRIMÓRIO</div><div class="received-main"><div class="received-icon">${sp.kind==='summon'?spellIconHtml(sp):sp.icon}</div><div><h2>${escapeHtml(sp.name)}</h2><p>${escapeHtml(sp.desc)}</p><div class="received-facts"><span>ESCOLA <b>${escapeHtml(sp.cat)}</b></span><span>RARIDADE <b>${r}</b></span><span>MANA <b>${sp.cost}</b></span><span>SUCESSO ATUAL <b>${chance}%</b></span></div></div></div>${sp.kind==='summon'?summonDetail(sp):`<div class="spell-rules"><b>EFEITO</b><span>${escapeHtml(spellRulesText(sp))}</span></div>`}<p class="muted">Fica disponível a partir do próximo turno. O sorteio respeita a especialidade de ${escapeHtml(ARCHETYPES[w.arch]?.name||w.archName)}.</p><div class="modal-actions"><button id="viewDrawnSpell">VER NO GRIMÓRIO</button><button id="closeDrawnSpell" class="primary">CONTINUAR</button></div></div>`;
}
function forgoSpellForRandom(ai=false){
  const w=currentWizard();if(!w||w.type==='ai'&&!ai)return false;if(w.acted){if(!ai)toast('Já usaste a ação mágica deste turno.');return false}
  const doIt=()=>{const sp=drawRandomSpell(w);w.acted=true;state.selectedSpell=null;state.previewSpell=null;closeSpellbook();renderTargetBar();renderHUD();renderSpells();updatePowerButton();if(sp){log(`${w.name} não lança magia e recebe ${sp.name} (${spellRarity(sp)}).`);sfx('draw');if(!ai){openModal(receivedSpellMarkup(w,sp));$('#closeDrawnSpell').onclick=()=>closeModal();$('#viewDrawnSpell').onclick=()=>{closeModal();state.previewSpell=sp.id;openSpellbook(true)}}}else{log(`${w.name} medita, mas o grimório já contém todo o conhecimento disponível.`);if(!ai)toast('Não há novos feitiços disponíveis.')}saveBattle();return true};
  if(ai)return doIt();openModal(`<h2>🎲 NÃO LANÇAR FEITIÇO</h2><p>Abdicas do lançamento de magia neste turno e recebes <b>1 feitiço aleatório novo</b>.</p><p>O sorteio é diferente para cada classe: favorece a especialidade de <b>${escapeHtml(ARCHETYPES[w.arch]?.name||w.archName)}</b>, mas continua imprevisível. Magias raras e dragões são pouco prováveis.</p><p class="muted">Depois da confirmação será mostrada uma ficha completa do feitiço recebido.</p><button id="confirmMeditate" class="primary big" style="width:100%">ABDICAR E SORTEAR +1</button>`);$('#confirmMeditate').onclick=()=>{closeModal();doIt()};return true;
}
function startPositions(n,w,h){
  const edge=[{x:1,y:1},{x:w-2,y:h-2},{x:w-2,y:1},{x:1,y:h-2},{x:Math.floor(w/2),y:1},{x:Math.floor(w/2),y:h-2},{x:1,y:Math.floor(h/2)},{x:w-2,y:Math.floor(h/2)}];return edge.slice(0,n);
}
function buildTerrain(obstacles){
  state.terrain=Array.from({length:state.h},()=>Array.from({length:state.w},()=>({type:'floor',block:false,trap:null,charged:false})));
  if(!obstacles)return;
  const safe=(x,y)=>x>=2&&y>=2&&x<state.w-2&&y<state.h-2&&!(Math.abs(x-state.w/2)<2&&Math.abs(y-state.h/2)<2);
  const put=(x,y,type)=>{if(!safe(x,y))return false;const block=['rock','tree','wall'].includes(type);state.terrain[y][x]={type,block,trap:null,charged:type==='rune'};return true};
  const profiles={
    ruins:['wall','rock','wall','rune','tree','rock'],
    ash:['lava','rock','lava','rune','rock','wall'],
    forest:['tree','tree','rock','tree','rune','wall'],
    frost:['ice','rock','ice','rune','rock','wall']
  };
  const pool=profiles[state.map]||profiles.ruins;
  const clusterCount=clamp(Math.round((state.w*state.h)/70),4,8);
  for(let c=0;c<clusterCount;c++){
    const cx=rand(3,state.w-4),cy=rand(3,state.h-4),radius=rand(1,2),items=rand(3,6);
    for(let i=0;i<items;i++){const x=clamp(cx+rand(-radius,radius),2,state.w-3),y=clamp(cy+rand(-radius,radius),2,state.h-3);if(state.terrain[y][x].type!=='floor')continue;put(x,y,choice(pool))}
  }
  // Alguns elementos isolados evitam que a arena pareça vazia, sem criar ruído aleatório uniforme.
  for(let i=0;i<Math.floor(state.w*state.h*.018);i++){const x=rand(2,state.w-3),y=rand(2,state.h-3);if(state.terrain[y][x].type==='floor')put(x,y,choice(pool))}
  [{x:Math.floor(state.w*.34),y:Math.floor(state.h*.50)},{x:Math.floor(state.w*.66),y:Math.floor(state.h*.50)}].forEach(p=>{if(state.terrain[p.y]?.[p.x])state.terrain[p.y][p.x]={type:'rune',block:false,trap:null,charged:true}});
}

function tickTerrainRound(){
  for(const row of state.terrain)for(const t of row){
    if(['wall','firewall'].includes(t.type)&&t.turns!=null){t.turns--;if(t.turns<=0)Object.assign(t,{type:'floor',block:false,trap:null,turns:undefined})}
    if(t.type==='rune')t.charged=true;
  }
}
function applyAuras(owner){
  const allies=unitsOf(owner);
  for(const src of allies.filter(u=>u.kind==='summon')){
    if(hasTrait(src,'law'))allies.filter(u=>dist(src,u)<=2).forEach(u=>u.hp=Math.min(u.maxHp,u.hp+2));
    if(hasTrait(src,'healer'))allies.filter(u=>dist(src,u)<=2).forEach(u=>u.hp=Math.min(u.maxHp,u.hp+3));
  }
}
function startTurn(initial=false){
  const p=currentWizard();if(!p||!p.alive){advanceActive();return}
  if(state.active===0&&!initial){tickTerrainRound();Object.keys(state.globalStatuses).forEach(k=>{state.globalStatuses[k]--;if(state.globalStatuses[k]<=0)delete state.globalStatuses[k]})}
  tickStatuses(p);if(!p.alive){advanceActive();return}p.moved=false;p.acted=false;state.arcaneFlux=rand(state.mode==='classic'?-10:-8,state.mode==='classic'?10:8);state.spellFluxes={};for(const id of (p.deck||[])){state.spellFluxes[id]=id==='disbelieve'?0:rand(state.mode==='classic'?-12:-7,state.mode==='classic'?12:7)};
  const manaRegen=p.arch==='arcane'?8:(p.arch==='law'?7:6);p.mana=Math.min(p.maxMana,p.mana+manaRegen);p.powerCooldown=Math.max(0,(p.powerCooldown||0)-1);
  unitsOf(p.owner).filter(u=>u.kind==='summon').forEach(u=>{tickStatuses(u);u.moved=false;u.acted=false;if(hasTrait(u,'regen'))u.hp=Math.min(u.maxHp,u.hp+4)});
  applyAuras(p.owner);
  Object.keys(p.cooldowns).forEach(k=>p.cooldowns[k]=Math.max(0,p.cooldowns[k]-1));
  state.selectedUnit=p.id;state.selectedSpell=null;setAction('move');renderHUD();renderSpells();updatePowerButton();
  log(`${p.name} inicia o turno ${state.turn}. Fluxo mágico ${state.arcaneFlux>=0?'+':''}${state.arcaneFlux}%.`);if(!initial)sfx('turn');saveBattle();
  if(p.type==='ai')setTimeout(aiTurn,Math.round(350*settings.aiSpeed));
}
function currentWizard(){return state.players[state.active]}
function advanceActive(){
  let attempts=0;do{state.active=(state.active+1)%state.players.length;if(state.active===0)state.turn++;attempts++}while((!currentWizard()?.alive)&&attempts<state.players.length+1);
  if(checkVictory())return;startTurn();
}
function endTurn(){if(state.battleOver)return;closeSpellbook();cancelArmedSpell(false);advanceActive()}

function tickStatuses(u){
  if(!u?.statuses)return;
  for(const [k,s] of Object.entries({...u.statuses})){
    if(k==='poison')damageUnit(u,s.value||5,null,true);
    if(k==='burn')damageUnit(u,s.value||6,null,true);
    if(k==='regen')u.hp=Math.min(u.maxHp,u.hp+(s.value||5));
    if(!u.alive)break;s.turns--;if(s.turns<=0){if(k==='mind'&&u.originalOwner!=null){u.owner=u.originalOwner;delete u.originalOwner}delete u.statuses[k]}
  }
}
function status(u,k){return u.statuses?.[k]}


function resetCamera(){state.panX=0;state.panY=0;state.zoom=(window.innerWidth>window.innerHeight)?(window.innerWidth<=932?1.12:1.00):1;resizeCanvas();toast('Câmara centrada.')}
function beginBoardGesture(e){if(state.battleOver||currentWizard()?.type==='ai')return;e.preventDefault();boardGesture={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,panX:state.panX||0,panY:state.panY||0,drag:false};try{canvas.setPointerCapture(e.pointerId)}catch(_){} }
function moveBoardGesture(e){if(!boardGesture||boardGesture.id!==e.pointerId)return;e.preventDefault();const dx=e.clientX-boardGesture.startX,dy=e.clientY-boardGesture.startY;if(!boardGesture.drag&&Math.hypot(dx,dy)>9)boardGesture.drag=true;if(boardGesture.drag){const r=$('#boardWrap').getBoundingClientRect();state.panX=clamp(boardGesture.panX+dx,-r.width*.38,r.width*.38);state.panY=clamp(boardGesture.panY+dy,-r.height*.38,r.height*.38);resizeCanvas()}boardGesture.lastX=e.clientX;boardGesture.lastY=e.clientY}
function endBoardGesture(e){if(!boardGesture||boardGesture.id!==e.pointerId)return;e.preventDefault();const drag=boardGesture.drag;boardGesture=null;try{canvas.releasePointerCapture(e.pointerId)}catch(_){}if(!drag)onBoardPointer(e)}
function cancelBoardGesture(e){if(boardGesture&&boardGesture.id===e.pointerId)boardGesture=null}

function onBoardPointer(e){
  if(state.battleOver||currentWizard()?.type==='ai')return;e.preventDefault();
  const rect=canvas.getBoundingClientRect(),sx=(e.clientX-rect.left)*(canvas.width/rect.width)/dpr,sy=(e.clientY-rect.top)*(canvas.height/rect.height)/dpr;
  const tile=screenToIsoTile(sx,sy);if(!tile)return;
  handleTile(tile.x,tile.y);
}
function handleTile(x,y){
  const actor=currentWizard();if(!actor||actor.type==='ai')return;
  if(state.selectedSpell){castSelectedSpell(x,y);return}
  const hit=unitAt(x,y);const selected=getUnit(state.selectedUnit);
  if(hit&&hit.owner===actor.owner){state.selectedUnit=hit.id;toast(`${hit.name} selecionado.`);renderHUD();return}
  if(!selected||selected.owner!==actor.owner)return;
  if(hit&&hit.owner!==actor.owner){if(state.action==='attack')attackUnit(selected,hit);else toast('Escolhe ATACAR para atacar.');return}
  if(state.action==='move')moveUnit(selected,x,y);
}
function hasTrait(u,t){return !!u&&(u.trait===t||Array.isArray(u.traits)&&u.traits.includes(t))}
function effectiveDef(u){return Math.max(0,(u.def||0)+(status(u,'stone')?.value||0)+(status(u,'fortify')?.value||0)+(status(u,'blessed')?.value||0)-(status(u,'cursed')?.value||0)-(status(u,'corrode')?.value||0))}
function effectiveRes(u){return Math.max(0,(u.res||0)+(status(u,'antimagic')?.value||0)+(status(u,'fortify')?.value||0)-(status(u,'cursed')?.value||0))}
function effectiveMove(u){return Math.max(1,(u.move||1)+(status(u,'haste')?.value||0)-(status(u,'slow')?2:0)-(status(u,'cursed')?1:0))}
function effectivePower(u){return Math.max(1,(u.power||u.atk||1)+(status(u,'blessed')?.value||0)-(status(u,'cursed')?.value||0)+(status(u,'focus')?.value||0)+(status(u,'overload')?.value||0)+(status(u,'avatar')?.value||0))}
function canOccupy(x,y,u=null,ignoreId=null){
  if(x<0||y<0||x>=state.w||y>=state.h)return false;const t=state.terrain[y][x];
  const phases=u&&(hasTrait(u,'flying')||hasTrait(u,'ethereal'));if(t.block&&!phases)return false;const hit=unitAt(x,y);return !hit||hit.id===ignoreId||hit.id===u?.id;
}
function reachableTiles(u,mv=effectiveMove(u)){
  const out=new Map([[`${u.x},${u.y}`,{x:u.x,y:u.y,d:0}]]),q=[{x:u.x,y:u.y,d:0}],dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  while(q.length){const a=q.shift();if(a.d>=mv)continue;for(const [dx,dy] of dirs){const x=a.x+dx,y=a.y+dy,k=`${x},${y}`;if(out.has(k)||!canOccupy(x,y,u,u.id))continue;const n={x,y,d:a.d+1};out.set(k,n);q.push(n)}}return out;
}
function hasLineOfSight(a,b){
  let x0=a.x,y0=a.y,x1=b.x,y1=b.y,dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy;
  while(!(x0===x1&&y0===y1)){const e2=2*err;if(e2>-dy){err-=dy;x0+=sx}if(e2<dx){err+=dx;y0+=sy}if(x0===x1&&y0===y1)break;const t=state.terrain[y0]?.[x0];if(t?.block)return false}return true;
}
function moveUnit(u,x,y){
  if(u.moved||status(u,'freeze')||status(u,'root')){toast('Esta unidade não pode mover-se agora.');return}
  const mv=effectiveMove(u),reach=reachableTiles(u,mv);if(!reach.has(`${x},${y}`)){toast(`Não existe percurso livre até essa casa (MOV ${mv}).`);return}
  if(!canOccupy(x,y,u,u.id)){toast('Casa bloqueada.');return}u.x=x;u.y=y;u.moved=true;triggerTile(u);sfx('move');particles.push({x,y,type:'move',life:18});saveBattle();
}
function attackUnit(a,b){
  if(a.acted){toast('Esta unidade já atacou.');return}if(status(a,'fear')){toast('A unidade está aterrorizada.');return}if(status(a,'freeze')){toast('A unidade está imobilizada.');return}
  let range=a.range||1;if(state.globalStatuses.fog)range=Math.max(1,range-1);const d=dist(a,b);if(d>range){toast(`Alcance de ataque: ${range}.`);return}if(range>1&&!hasLineOfSight(a,b)){toast('Sem linha de visão.');return}
  const basePrecision=a.precision??82,distancePenalty=range>1?Math.max(0,d-1)*3:0,targetEvasion=Math.max(0,(b.initiative||4)-4)*1.2;
  let hit=basePrecision-distancePenalty-targetEvasion-(status(b,'invisible')?30:0)-(state.globalStatuses.fog?10:0)+(status(a,'blessed')?5:0)-(status(a,'cursed')?6:0);hit=clamp(hit,22,96);a.acted=true;
  if(Math.random()*100>hit){toast(`${a.name} falhou o ataque (${Math.round(hit)}%).`);log(`${a.name} falhou contra ${b.name} (${Math.round(hit)}%).`);sfx('fail');saveBattle();return}
  let atk=(a.atk||a.power||6)+(status(a,'blessed')?.value||0)-(status(a,'cursed')?.value||0);if(hasTrait(a,'pack')&&unitsOf(a.owner).some(u=>u.id!==a.id&&hasTrait(u,'pack')&&dist(a,u)<=2))atk+=2;if(hasTrait(a,'chaos'))atk+=Math.max(0,state.alignment)*.55;
  const base=atk+rand(-2,3),physical=a.kind!=='wizard';let dmg=Math.max(2,base-Math.floor(effectiveDef(b)*.45));if(physical&&hasTrait(b,'ethereal'))dmg=Math.ceil(dmg*.55);if(status(b,'sanctuary'))dmg=Math.ceil(dmg*.4);
  damageUnit(b,dmg,a);sfx('attack');particles.push({x:b.x,y:b.y,type:'hit',life:20});
  if(b.alive){
    if(hasTrait(a,'web')&&Math.random()<.40)addStatus(b,'root',2);
    if(hasTrait(a,'entangle')&&Math.random()<.32)addStatus(b,'root',2);
    if(hasTrait(a,'poison')&&Math.random()<.48)addStatus(b,'poison',3,5);
    if(hasTrait(a,'fire')&&Math.random()<.45)addStatus(b,'burn',2,6);
    if(hasTrait(a,'ice')&&Math.random()<.45)addStatus(b,'slow',2);
    if(hasTrait(a,'petrify')&&Math.random()<.25)addStatus(b,'freeze',1);
    if(hasTrait(a,'brutal')&&Math.random()<.20)addStatus(b,'freeze',1);
    if(hasTrait(a,'knockback')&&Math.random()<.50)pushUnit(a,b,1);
    if(hasTrait(a,'fear')&&Math.random()<.28)addStatus(b,'fear',2);
    if(hasTrait(a,'lifesteal'))a.hp=Math.min(a.maxHp,a.hp+Math.ceil(dmg*.5));
    if(hasTrait(a,'storm')){const n=state.units.filter(u=>u.alive&&u.owner!==a.owner&&u.id!==b.id&&dist(b,u)<=2).sort((x,y)=>dist(b,x)-dist(b,y))[0];if(n)damageUnit(n,Math.ceil(dmg*.45),a)}
    if(hasTrait(a,'breath')&&d>1){const splash=state.units.filter(u=>u.alive&&u.owner!==a.owner&&u.id!==b.id&&dist(b,u)<=1).slice(0,2);splash.forEach(u=>{damageUnit(u,Math.max(2,Math.ceil(dmg*.35)),a);if(hasTrait(a,'fire'))addStatus(u,'burn',2,4);if(hasTrait(a,'poison'))addStatus(u,'poison',2,4)});}
    if(hasTrait(a,'multiattack')){const extra=state.units.filter(u=>u.alive&&u.owner!==a.owner&&u.id!==b.id&&dist(a,u)<=Math.max(1,a.range||1)).slice(0,2);extra.forEach(u=>damageUnit(u,Math.max(2,Math.ceil(dmg*.5)),a));}
  }
  renderHUD();saveBattle();
}
function magicDamage(u,amount,source=null,pierce=.0){const resist=effectiveRes(u);const reduction=clamp(resist*.025*(1-pierce),0,.48);damageUnit(u,Math.round(amount*(1-reduction)),source)}
function damageUnit(u,amount,source=null,dot=false){
  if(status(u,'shield')){const sh=status(u,'shield');const absorb=Math.min(amount,sh.value);sh.value-=absorb;amount-=absorb;if(sh.value<=0)delete u.statuses.shield}
  if(amount<=0)return;u.hp-=Math.round(amount);let sourceDead=false;
  if(!dot&&status(u,'reflect')&&source&&source.alive!==false){const r=Math.ceil(amount*(status(u,'reflect').value/100));source.hp-=r;sourceDead=source.hp<=0}
  const targetDead=u.hp<=0;if(targetDead)killUnit(u,source,true);if(sourceDead&&source.alive!==false)killUnit(source,u,true);if(targetDead||sourceDead)checkVictory();
}
function killUnit(u,source,skipCheck=false){
  if(hasTrait(u,'rebirth')&&!u.rebirthed){u.rebirthed=true;u.hp=Math.ceil(u.maxHp*.45);particles.push({x:u.x,y:u.y,type:'rebirth',life:40});toast(`${u.name} renasce das cinzas!`);return}
  particles.push({x:u.x,y:u.y,type:'death',life:42,color:'#ff5b55'});u.alive=false;const leavesCorpse=u.kind!=='wizard'&&!u.illusion&&!isUndead(u);if(leavesCorpse)state.corpses.push({...u,deadAt:state.turn});state.units=state.units.filter(x=>x.id!==u.id);if(source&&state.players[source.owner]?.type==='human')profileAdd('kills');if(u.kind==='wizard'){const p=state.players[u.owner];p.alive=false;log(`${p.name} foi derrotado.`)}else log(`${u.name} caiu em combate.`);if(state.selectedUnit===u.id)state.selectedUnit=currentWizard()?.id;sfx('death');if(!skipCheck)checkVictory();
}
function checkVictory(){
  const alive=state.players.filter(p=>p.alive);if(state.campaign){const hero=state.players.find(p=>p.type==='human');if(hero&&!hero.alive){state.battleOver=true;showVictory(alive[0]||null);return true}}if(alive.length<=1&&state.players.length>1){state.battleOver=true;const win=alive[0];showVictory(win);return true}return false;
}
function showVictory(win){
  if(!state.profileRecorded){state.profileRecorded=true;if(win?.type==='human'){profileAdd('wins');const p=profileData();if(!p.bestTurn||state.turn<p.bestTurn){p.bestTurn=state.turn;storageSet('chaosLegendsProfile',JSON.stringify(p))}}}
  $('#battleBanner').classList.remove('hidden');$('#battleBanner').innerHTML=`<h2>${win?win.name:'EMPATE'}</h2><p>${win?'vence a batalha!':'Nenhum feiticeiro sobreviveu.'}</p><p class="victory-meta">Turno ${state.turn} • ${SPELLS.length} feitiços disponíveis no jogo</p><button id="victoryMenu" class="primary">CONTINUAR</button>`;$('#victoryMenu').onclick=()=>{storageRemove('chaosLegendsSave');if(state.campaign&&win?.type==='human')campaignWin();else showScreen('menuScreen')};sfx('win');
}

function castSelectedSpell(x,y){
  const caster=currentWizard(),sp=SPELL_BY_ID[state.selectedSpell];if(!caster||!sp)return;
  if(caster.acted){toast('Já lançaste um feitiço neste turno.');return}if(status(caster,'silence')){toast('O feiticeiro está silenciado.');return}if(caster.mana<sp.cost){toast('Mana insuficiente.');return}if((caster.cooldowns[sp.id]||0)>0){toast(`Em cooldown: ${caster.cooldowns[sp.id]} turno(s).`);return}
  if(sp.range!=null&&!sp.centerSelf&&dist(caster,{x,y})>sp.range){toast(`Fora de alcance (${sp.range}).`);return}
  const target=unitAt(x,y);
  if(!validateSpellTarget(sp,caster,target,x,y))return;
  caster.mana-=sp.cost;caster.acted=true;caster.cooldowns[sp.id]=sp.cd||0;
  const success=spellSuccess(sp,caster,target);if(Math.random()*100>success){toast(`${sp.name} falhou! (${Math.round(success)}%)`);log(`${caster.name}: ${sp.name} falhou.`);shiftAlignment(sp.align||0);finishCast(sp,caster,x,y,false);return}
  applySpell(sp,caster,target,x,y);shiftAlignment(sp.align||0);finishCast(sp,caster,x,y,true);
}
function validateSpellTarget(sp,caster,t,x,y){
  const friendly=t&&t.owner===caster.owner,enemy=t&&t.owner!==caster.owner;
  const enemyKinds=['damage','pierce','drain','damageStatus','status','mind','push','manaBurn','purge'];
  if(enemyKinds.includes(sp.kind)&&!enemy){toast('Escolhe uma unidade inimiga.');return false}
  if(['heal','buff','cleanse'].includes(sp.kind)&&(!t||!friendly)){toast('Escolhe uma unidade aliada.');return false}
  if(sp.kind==='manaGift'&&(!t||!friendly||t.kind!=='wizard'||t.id===caster.id)){toast('Mana Gift só pode ser usado noutro feiticeiro aliado.');return false}
  if(sp.kind==='mind'&&(!t||!enemy||t.kind!=='summon')){toast('Mind Control só funciona em criaturas invocadas inimigas.');return false}
  if(sp.kind==='dispel'&&!t){toast('Escolhe uma unidade para dissipar.');return false}
  if(sp.kind==='teleport'&&!canOccupy(x,y,getUnit(state.selectedUnit)||caster,(getUnit(state.selectedUnit)||caster).id)){toast('Escolhe uma casa livre para teletransporte.');return false}
  if(sp.kind==='summon'){if(!canOccupy(x,y,null,null)){toast('Precisas de uma casa livre.');return false}if(sp.summon?.includes('dragon')&&unitsOf(caster.owner).some(u=>u.kind==='summon'&&u.alive&&u.summonKey?.includes('dragon'))){toast('Já controlas um dragão. Só podes manter 1 dragão vivo de cada vez.');return false}}
  if(['wall','trap'].includes(sp.kind)&&(unitAt(x,y)||state.terrain[y][x].block)){toast('A casa está ocupada ou bloqueada.');return false}
  if(sp.kind==='swap'&&!t){toast('Seleciona uma unidade no tabuleiro para trocar posições.');return false}
  if(sp.kind==='resurrect'){const c=corpseAt(x,y);if(!c||!eligibleCorpse(c)||c.owner!==caster.owner){toast('Escolhe diretamente um cadáver aliado válido.');return false}if(unitAt(x,y)){toast('O cadáver está coberto por uma unidade.');return false}}
  if(sp.kind==='raiseDead'){const c=corpseAt(x,y);if(!c||!eligibleCorpse(c)){toast('Escolhe um cadáver válido no tabuleiro. Undead e ilusões não podem ser erguidos.');return false}if(unitAt(x,y)){toast('O cadáver está coberto por uma unidade.');return false}}
  if(sp.kind==='disbelieve'&&(!t||t.kind!=='summon')){toast('Disbelieve só pode testar uma criatura invocada.');return false}
  const direct=['damage','pierce','drain','damageStatus','status','mind','push','manaBurn','purge','heal','buff','cleanse','manaGift','dispel','disbelieve'];
  if(t&&direct.includes(sp.kind)&&!hasLineOfSight(caster,t)){toast('Sem linha de visão.');return false}
  return true;
}
function spellSuccess(sp,caster,target=null){
  if(sp.kind==='disbelieve')return 100;if(sp.kind==='summon'&&state.summonIllusion)return 100;
  let chance=sp.base??70;const a=state.alignment||0,worldFlux=state.arcaneFlux||0,spellFlux=state.spellFluxes?.[sp.id]||0;
  // Law/Chaos é deliberadamente forte: magia alinhada pode florescer ou colapsar com o estado do mundo.
  if(sp.align>0)chance+=(a>=0?a*3.4:a*4.4);if(sp.align<0)chance+=(a<=0?(-a)*3.4:a*-4.4);
  chance+=worldFlux+spellFlux;chance+=(effectivePower(caster)-7)*.6;
  const fav=ARCHETYPES[caster.arch]?.fav||[],cats=CLASS_CATS[caster.arch]||[];
  if(fav.includes(sp.id))chance+=6;else if(cats.includes(sp.cat))chance+=2;else chance-=5;
  if(caster.arch==='illusion'&&sp.cat==='Tática')chance+=3;if(caster.arch==='law'&&sp.align<0)chance+=3;if(caster.arch==='chaos'&&sp.align>0)chance+=3;
  if(target&&target.owner!==caster.owner){chance-=status(target,'invisible')?18:0;chance-=Math.min(18,effectiveRes(target)*.72)}
  return clamp(chance,5,90);
}
function spellChanceClass(v){return v>=75?'high':v>=48?'medium':'low'}
function signedPct(v){const n=Math.round(v);return `${n>=0?'+':''}${n}%`}
function spellChanceExplanation(sp,caster){
  if(sp.kind==='disbelieve')return 'Disbelieve é sempre executado; o resultado depende de a criatura ser real ou ilusão.';
  if(sp.kind==='summon'&&state.summonIllusion)return 'Ilusão selecionada: 100%, mas desaparece imediatamente se for descoberta por Disbelieve.';
  const parts=[`Base ${Math.round(sp.base??70)}%`],a=state.alignment||0,worldFlux=state.arcaneFlux||0,spellFlux=state.spellFluxes?.[sp.id]||0,p=effectivePower(caster),power=(p-7)*.6;
  if(Math.abs(power)>=.5)parts.push(`Poder ${signedPct(power)}`);if(worldFlux)parts.push(`Fluxo do mundo ${signedPct(worldFlux)}`);if(spellFlux)parts.push(`Oscilação do feitiço ${signedPct(spellFlux)}`);
  let alignBonus=0;if(sp.align>0)alignBonus=a>=0?a*3.4:a*4.4;if(sp.align<0)alignBonus=a<=0?(-a)*3.4:a*-4.4;if(Math.abs(alignBonus)>=.5)parts.push(`${sp.align>0?'Chaos':'Law'} ${signedPct(alignBonus)}`);
  const fav=ARCHETYPES[caster.arch]?.fav||[],cats=CLASS_CATS[caster.arch]||[];if(fav.includes(sp.id))parts.push('Assinatura +6%');else if(cats.includes(sp.cat))parts.push('Escola +2%');else parts.push('Fora da escola −5%');
  if(['damage','pierce','drain','damageStatus','status','mind','push','manaBurn','purge','chain','dispel','disbelieve'].includes(sp.kind))parts.push('Resistência/Invisibilidade do alvo pode reduzir o valor final');
  return parts.join(' · ');
}
function applySpell(sp,caster,target,x,y){
  let powerScale=1+(effectivePower(caster)-7)*.05;if(caster.arch==='element'&&sp.cat==='Ataque')powerScale*=1.10;if(caster.arch==='pyromancer'&&['fireball','meteor','flame_wave','lava_burst'].includes(sp.id))powerScale*=1.22;if(caster.arch==='necro'&&['shadow_bolt','soul_drain','chaos_rift','death_touch'].includes(sp.id))powerScale*=1.12;
  switch(sp.kind){
    case'damage':magicDamage(target,Math.round((sp.power+rand(-3,3))*powerScale),caster);break;
    case'pierce':magicDamage(target,Math.round((sp.power+rand(-2,3))*powerScale),caster,.72);break;
    case'damageStatus':magicDamage(target,Math.round(sp.power*powerScale),caster);addStatus(target,sp.status,sp.duration,sp.value||0);break;
    case'areaDamage':unitsInRadius(x,y,sp.radius).filter(u=>u.owner!==caster.owner).forEach(u=>magicDamage(u,Math.round((sp.power+rand(-3,3))*powerScale),caster));break;
    case'areaStatus':unitsInRadius(sp.centerSelf?caster.x:x,sp.centerSelf?caster.y:y,sp.radius).filter(u=>u.owner!==caster.owner).forEach(u=>{if(sp.power)magicDamage(u,Math.round(sp.power*powerScale),caster);addStatus(u,sp.status,sp.duration,sp.value||0)});break;
    case'chain':{let chain=[target];let pool=state.units.filter(u=>u.owner!==caster.owner&&u.id!==target.id&&u.alive),count=sp.chains||3;for(let i=1;i<count;i++){const last=chain[chain.length-1],n=pool.filter(u=>dist(last,u)<=3).sort((a,b)=>dist(last,a)-dist(last,b))[0];if(n){chain.push(n);pool=pool.filter(u=>u.id!==n.id)}}chain.forEach((u,i)=>magicDamage(u,Math.round(sp.power*powerScale*(1-i*.16)),caster));break}
    case'drain':{const before=target.hp;magicDamage(target,Math.round(sp.power*powerScale),caster,.25);const d=Math.max(0,before-target.hp);caster.hp=Math.min(caster.maxHp,caster.hp+Math.ceil(d*.6));break}
    case'heal':target.hp=Math.min(target.maxHp,target.hp+Math.round(sp.power*powerScale));break;
    case'areaHeal':unitsInRadius(x,y,sp.radius).filter(u=>u.owner===caster.owner).forEach(u=>u.hp=Math.min(u.maxHp,u.hp+Math.round(sp.power*powerScale)));break;
    case'buff':addStatus(target,sp.status,sp.duration,sp.value);break;
    case'areaBuff':unitsInRadius(x,y,sp.radius).filter(u=>u.owner===caster.owner).forEach(u=>addStatus(u,sp.status,sp.duration,sp.value));break;
    case'cleanse':Object.keys(target.statuses).filter(k=>['poison','burn','slow','freeze','root','silence','fear','cursed','corrode'].includes(k)).forEach(k=>delete target.statuses[k]);break;
    case'summon':summonUnit(caster,sp.summon,x,y,state.summonIllusion);profileAdd('summons');break;
    case'teleport':{const mover=getUnit(state.selectedUnit),u=mover&&mover.owner===caster.owner?mover:caster;if(canOccupy(x,y,u,u.id)){u.x=x;u.y=y;u.moved=true}break}
    case'wall':state.terrain[y][x]={type:'wall',block:true,trap:null,turns:5,charged:false};break;
    case'fireWall':{for(const dx of [-1,0,1]){const xx=x+dx;if(xx>=0&&xx<state.w&&!unitAt(xx,y))state.terrain[y][xx]={type:'firewall',block:false,trap:null,turns:3,charged:false}}break}
    case'trap':state.terrain[y][x].trap={owner:caster.owner,power:sp.power,hidden:true};break;
    case'global':state.globalStatuses[sp.status]=sp.duration;break;
    case'status':addStatus(target,sp.status,sp.duration,sp.value||0);break;
    case'mind':if(target?.kind!=='summon')return;target.originalOwner=target.owner;target.owner=caster.owner;addStatus(target,'mind',sp.duration);break;
    case'dispel':if(target){target.statuses={};if(target.kind==='summon'&&target.hp<target.maxHp*.3)killUnit(target,caster)}break;
    case'purge':if(target){['shield','reflect','stone','antimagic','regen','sanctuary','haste','invisible','fortify','blessed','focus','overload','avatar'].forEach(k=>delete target.statuses[k])}break;
    case'raiseDead':raiseDead(caster,x,y);break;
    case'disbelieve':if(target.illusion){log(`${caster.name} desmascara a ilusão: ${target.name}.`);toast(`${target.name} era uma ILUSÃO!`);killUnit(target,caster)}else{log(`${caster.name} usa Disbelieve em ${target.name}: era real.`);toast(`${target.name} é REAL.`)}break;
    case'resurrect':resurrect(caster,x,y);break;
    case'push':pushUnit(caster,target,sp.dir);break;
    case'manaBurn':{const drain=target.kind==='wizard'?Math.min(target.mana||0,sp.power):0;if(target.kind==='wizard')target.mana-=drain;magicDamage(target,Math.round((sp.power+drain*.45)*powerScale),caster,.3);break}
    case'manaGift':{const give=Math.min(caster.mana,sp.power);caster.mana-=give;target.mana=Math.min(target.maxMana||target.mana||0,(target.mana||0)+give);break}
    case'gravity':unitsInRadius(x,y,sp.radius).filter(u=>u.owner!==caster.owner).forEach(u=>pullTowardPoint(u,x,y,2));break;
    case'align':state.alignment=clamp(state.alignment+sp.value,-10,10);break;
    case'balance':state.alignment=Math.round(state.alignment*.35);break;
    case'lawward':addStatus(caster,'shield',3,12+Math.max(0,-state.alignment)*2);break;
    case'chaosrift':unitsInRadius(x,y,sp.radius).filter(u=>u.owner!==caster.owner).forEach(u=>magicDamage(u,rand(12,28)+Math.max(0,state.alignment),caster,.2));break;
    case'orderNova':{state.alignment=clamp(state.alignment-2,-10,10);unitsInRadius(x,y,sp.radius).forEach(u=>u.owner===caster.owner?addStatus(u,'shield',2,10+Math.max(0,-state.alignment)):magicDamage(u,Math.round(sp.power*powerScale),caster,.2));break}
    case'entropy':{state.alignment=clamp(state.alignment+2,-10,10);unitsInRadius(x,y,sp.radius).filter(u=>u.owner!==caster.owner).forEach(u=>{magicDamage(u,Math.round((sp.power+Math.max(0,state.alignment))*powerScale),caster);addStatus(u,'cursed',2,2)});break}
    case'equilibrium':{state.alignment=Math.round(state.alignment*.2);unitsInRadius(caster.x,caster.y,sp.radius).filter(u=>u.owner===caster.owner).forEach(u=>addStatus(u,'shield',2,12));break}
    case'avatar':{const aligned=sp.side<0?Math.max(0,-state.alignment):Math.max(0,state.alignment);addStatus(caster,'avatar',sp.duration,3+Math.floor(aligned/3));break}
    case'swap':{const selected=getUnit(state.selectedUnit);if(selected&&target&&selected.id!==target.id&&selected.owner===caster.owner){const tx=selected.x,ty=selected.y;selected.x=target.x;selected.y=target.y;target.x=tx;target.y=ty}else toast('Seleciona uma unidade aliada e uma unidade diferente para trocar.');break}
  }
}
function pullTowardPoint(u,x,y,steps=1){for(let i=0;i<steps;i++){const opts=[[Math.sign(x-u.x),0],[0,Math.sign(y-u.y)]].filter(([dx,dy])=>dx||dy).map(([dx,dy])=>({x:u.x+dx,y:u.y+dy})).filter(p=>canOccupy(p.x,p.y,u,u.id));if(!opts.length)break;const p=opts.sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0];u.x=p.x;u.y=p.y}}
function finishCast(sp,caster,x,y,success){
  profileAdd('spells');consumeSpell(caster,sp);state.selectedSpell=null;state.summonIllusion=false;closeSpellbook();$('#spellHint').textContent='Seleciona um feitiço e depois o alvo';renderTargetBar();particles.push({x,y,type:success?'spell':'fail',life:36,color:spellColor(sp)});sfx(success?spellSfxKey(sp):'fail');renderHUD();renderSpells();saveBattle();checkVictory();
}
function spellColor(sp){return sp.cat==='Ataque'?'#ff704e':sp.cat==='Defesa'?'#5eafff':sp.cat==='Invocação'?'#c685ff':sp.cat==='Alinhamento'?'#ffd35e':'#76e1cf'}
function isUndead(u){return !!u&&(u.undead===true||hasTrait(u,'undead'))}
function eligibleCorpse(c){return !!c&&c.kind!=='wizard'&&!c.illusion&&!isUndead(c)}
function corpseAt(x,y){return [...state.corpses].reverse().find(c=>c.x===x&&c.y===y)||null}
function addStatus(u,k,turns,value=0){if(!u?.statuses)return;if((isUndead(u)||hasTrait(u,'construct'))&&['poison','fear'].includes(k))return;if(hasTrait(u,'fire')&&k==='burn')return;if(hasTrait(u,'ice')&&k==='freeze')return;u.statuses[k]={turns,value}}
function shiftAlignment(v){if(v)state.alignment=clamp(state.alignment+clamp(Math.round(v),-3,3),-10,10);updateAlign()}
function summonUnit(caster,key,x,y,illusion=false){
  const t=SUMMONS[key];if(!t)return;let hp=t.hp,atk=t.atk,def=t.def,res=t.res,precision=t.precision,initiative=t.initiative;
  if(caster.arch==='druid'&&['wolf','bear','spider','ent','griffin','unicorn','lion'].includes(key)){hp=Math.round(hp*1.15);atk=Math.round(atk*1.08);precision=Math.min(96,precision+3)}
  if(caster.arch==='necro'&&['wraith','bone_dragon','vampire','skeleton','zombie'].includes(key)){hp=Math.round(hp*1.12);atk=Math.round(atk*1.12);res+=1}
  if(caster.arch==='element'&&key.includes('elemental')){atk+=2;res+=2;precision=Math.min(96,precision+4)}if(caster.arch==='war')def+=1;
  const u={id:'u_'+uid(),kind:'summon',summonKey:key,owner:caster.owner,name:t.name,icon:t.icon,x,y,hp,maxHp:hp,atk,def,res,move:t.move,range:t.range,precision,initiative,rarity:t.rarity||'common',statuses:{},trait:t.trait,traits:[...(t.traits||[])],alive:true,moved:true,acted:true,illusion:!!illusion};state.units.push(u);log(`${caster.name} invoca ${t.name}${illusion?' como ILUSÃO':''}.`)
}

function raiseDead(caster,x,y){
  const c=corpseAt(x,y);if(!eligibleCorpse(c))return false;const i=state.corpses.indexOf(c);if(i>=0)state.corpses.splice(i,1);
  const maxHp=Math.max(1,Math.round((c.maxHp||c.hp||20)*.80));
  const u={...c,id:'u_'+uid(),owner:caster.owner,alive:true,undead:true,illusion:false,name:`Undead ${String(c.name).replace(/^Undead /,'')}`,maxHp,hp:maxHp,res:(c.res||0)+2,move:Math.max(1,(c.move||1)-1),precision:Math.max(45,(c.precision||75)-5),initiative:Math.max(1,(c.initiative||4)-1),traits:[...new Set([...(c.traits||[]),c.trait,'undead'].filter(Boolean))],x,y,statuses:{},moved:true,acted:true,originalOwner:c.owner};
  state.units.push(u);log(`${caster.name} ergue ${c.name} como Undead${c.owner===caster.owner?'':' a partir das forças inimigas'}.`);toast(`${c.name} regressa como UNDEAD.`);sfx('undead');return true
}
function resurrect(caster,x,y){
  const c=corpseAt(x,y);if(!c||!eligibleCorpse(c)||c.owner!==caster.owner)return false;if(unitAt(x,y))return false;
  const real=state.corpses.indexOf(c);if(real>=0)state.corpses.splice(real,1);const u={...c,id:'u_'+uid(),alive:true,hp:Math.max(1,Math.ceil(c.maxHp*.45)),x,y,statuses:{},undead:false,illusion:false,moved:true,acted:true};state.units.push(u);log(`${caster.name} ressuscita ${c.name}.`);toast(`${c.name} regressa à batalha.`);sfx('heal');return true
}
function pushUnit(caster,target,dir){const dx=Math.sign(target.x-caster.x),dy=Math.sign(target.y-caster.y);for(let i=0;i<2;i++){const nx=target.x+dx*dir,ny=target.y+dy*dir;if(walkable(nx,ny,target.id)){target.x=nx;target.y=ny}else break}}
function triggerTile(u){const t=state.terrain[u.y]?.[u.x];if(!t)return;if(t.trap&&t.trap.owner!==u.owner){damageUnit(u,t.trap.power,null);t.trap=null;toast(`${u.name} ativou uma runa-armadilha!`);sfx('trap')}if(t.type==='rune'&&t.charged&&u.kind==='wizard'){u.mana=Math.min(u.maxMana,u.mana+7);t.charged=false;toast(`${u.name} absorve 7 mana da runa.`)}if(t.type==='firewall'&&!hasTrait(u,'fire')){damageUnit(u,8,null,true);addStatus(u,'burn',2,5)}if(t.type==='lava'&&!hasTrait(u,'fire')&&!hasTrait(u,'flying')&&!hasTrait(u,'ethereal')){damageUnit(u,6,null,true);addStatus(u,'burn',2,4)}if(t.type==='ice'&&Math.random()<.25)addStatus(u,'slow',1)}
function updatePowerButton(){const w=currentWizard(),b=$('#powerBtn');if(!w||!b)return;const p=POWERS[w.arch]||POWERS.arcane,cd=w.powerCooldown||0;b.textContent=cd?`✧ ${p.name.toUpperCase()} • ${cd}`:`✧ ${p.name.toUpperCase()}`;b.disabled=cd>0||w.type==='ai'||state.mode==='classic';b.title=state.mode==='classic'?'Poderes de classe desativados no modo Clássico.':p.desc}
function useWizardPower(force=false){
  const w=currentWizard();if(!w||(!force&&w.type==='ai')||state.battleOver)return;if(state.mode==='classic'){if(!force)toast('Poderes de classe estão desativados no modo Clássico.');return}const p=POWERS[w.arch]||POWERS.arcane;if((w.powerCooldown||0)>0){toast(`Poder disponível em ${w.powerCooldown} turno(s).`);return}
  let used=true;
  switch(w.arch){
    case'arcane':w.mana=Math.min(w.maxMana,w.mana+16);addStatus(w,'focus',2,2);break;
    case'chaos':if(w.hp<=9){toast('Vida insuficiente para o Pacto de Sangue.');used=false;break}w.hp-=8;w.mana=Math.min(w.maxMana,w.mana+22);state.alignment=clamp(state.alignment+2,-10,10);break;
    case'law':unitsOf(w.owner).filter(u=>dist(w,u)<=3).forEach(u=>addStatus(u,'shield',2,16));state.alignment=clamp(state.alignment-2,-10,10);break;
    case'druid':unitsOf(w.owner).filter(u=>u.kind==='summon').forEach(u=>{u.hp=Math.min(u.maxHp,u.hp+10);addStatus(u,'blessed',2,1)});break;
    case'necro':{const c=state.corpses.filter(eligibleCorpse).sort((a,b)=>dist(w,a)-dist(w,b))[0];if(!c||dist(w,c)>5){toast('Não há cadáver válido a até 5 casas.');used=false;break}w.hp=Math.min(w.maxHp,w.hp+10);w.mana=Math.min(w.maxMana,w.mana+20);break}
    case'element':addStatus(w,'overload',2,3);break;
    case'war':addStatus(w,'fortify',3,4);addStatus(w,'haste',3,2);break;
    case'illusion':addStatus(w,'invisible',3,45);break;
    case'pyromancer':state.units.filter(u=>u.owner!==w.owner&&dist(w,u)<=2).forEach(u=>{magicDamage(u,14,w);addStatus(u,'burn',2,5)});break;
    case'guardian':unitsOf(w.owner).filter(u=>dist(w,u)<=3).forEach(u=>{addStatus(u,'shield',3,14);addStatus(u,'antimagic',3,4)});break;
  }
  if(!used)return;w.powerCooldown=p.cd;log(`${w.name} usa ${p.name}.`);particles.push({x:w.x,y:w.y,type:'power',life:42,color:w.color});sfx('power');renderHUD();renderSpells();saveBattle();checkVictory();toast(`${p.name} ativado.`)
}

function setAction(a){state.action=a;if(state.selectedSpell){cancelArmedSpell(false);renderSpells();toast('Feitiço cancelado.')}$$('.cmd').forEach(x=>x.classList.toggle('active',x.id===a+'Btn'))}
function renderHUD(){
  const cur=currentWizard();$('#turnWizardName').textContent=cur?cur.name:'—';$('#turnInfo').textContent=cur?`Turno ${state.turn} • ${cur.type==='ai'?'IA':'Humano'} • ♥ ${Math.max(0,Math.ceil(cur.hp))}/${cur.maxHp} • ◆ ${Math.ceil(cur.mana)}/${cur.maxMana}`:`Turno ${state.turn}`;updateAlign();
  $('#leftHud').innerHTML=cur?wizardCard(cur):'';const enemy=closestEnemyWizard(cur);$('#rightHud').innerHTML=enemy?wizardCard(enemy):'';updatePowerButton();renderArenaHUD();
}
function wizardCard(w){return `<div class="wizard-card" style="--wiz-color:${w.color}"><div class="wizard-identity"><div class="wizard-portrait ${w.aff>0?'chaos-portrait':'law-portrait'}"></div><div><h3>${escapeHtml(w.name)}</h3><div class="archetype">${ARCHETYPES[w.arch]?.name||''}</div></div></div>${bar('VIDA',w.hp,w.maxHp,'#e04e48')}${bar('MANA',w.mana,w.maxMana,'#4aa9ff')}<div class="mini-stats"><div class="mini-stat">PODER <b>${effectivePower(w)}</b></div><div class="mini-stat">DEF <b>${effectiveDef(w)}</b></div><div class="mini-stat">RES <b>${effectiveRes(w)}</b></div><div class="mini-stat">MOV <b>${effectiveMove(w)}</b></div></div><div class="power-line">✧ ${POWERS[w.arch]?.name||'Poder'} ${w.powerCooldown?`• CD ${w.powerCooldown}`:'• PRONTO'}</div><div class="grimoire-line">📜 ${Math.max(0,(w.deck||[]).filter(id=>id!=='disbelieve').length)} feitiços • ${ARCHETYPES[w.arch]?.name||''}${state.lastDraw?.wizard===w.id?`<small>Último +1: <b>${escapeHtml(SPELL_BY_ID[state.lastDraw.spell]?.name||'—')}</b></small>`:''}</div><div>${Object.keys(w.statuses).map(k=>`<span class="status-chip">${statusLabel(k)}</span>`).join('')}</div></div>`}
function renderArenaHUD(){
  const terrainNames={ruins:'Ruínas do Eclipse',ash:'Campos de Cinza',forest:'Bosque Lunar',frost:'Vale Congelado'};
  const tb=$('#terrainBadge');if(tb)tb.innerHTML=`<b>${terrainNames[state.map]||'Arena'}</b><span>${state.w}×${state.h} • Fluxo ${state.arcaneFlux>=0?'+':''}${state.arcaneFlux||0}%</span>`;
  const ribbon=$('#unitRibbon'),cur=currentWizard();if(ribbon&&cur){
    const us=unitsOf(cur.owner).filter(u=>u.kind==='summon').slice(0,6);
    ribbon.innerHTML=us.length?`<small>SUAS INVOCAÇÕES</small><div>${us.map(u=>{const t=SUMMONS[u.summonKey];const art=t?.image?`<img src="${t.image}" alt="">`:`<i>${u.icon||'◆'}</i>`;return `<button data-unit="${u.id}" class="${state.selectedUnit===u.id?'sel':''}">${art}<span><b>${escapeHtml(u.name)}</b><em>${Math.ceil(u.hp)}/${u.maxHp} • ⚔${u.atk||0} • 🛡${u.def||0} • 🎯${u.range||1}</em></span></button>`}).join('')}</div>`:'';
    ribbon.querySelectorAll('button[data-unit]').forEach(b=>b.onclick=()=>{state.selectedUnit=b.dataset.unit;renderHUD();renderSelectedUnitCard();});
  }
  renderSelectedUnitCard();
}
function renderSelectedUnitCard(){
  const box=$('#selectedUnitCard');if(!box)return;const u=getUnit(state.selectedUnit);if(!u){box.classList.add('hidden');box.innerHTML='';return}
  const t=u.kind==='summon'?SUMMONS[u.summonKey]:null,art=t?.image?`<img class="${isUndead(u)?'undead-art':''}" src="${t.image}" alt="">`:`<i>${u.icon||'✦'}</i>`;
  box.innerHTML=`${art}<div><b>${escapeHtml(u.name)}</b><span>❤️ ${Math.ceil(u.hp)}/${u.maxHp} &nbsp; ⚔ ${u.atk||u.power||0} &nbsp; 🛡 ${effectiveDef(u)} &nbsp; 🔮 ${effectiveRes(u)} &nbsp; 👣 ${effectiveMove(u)} &nbsp; 🎯 ${u.range||1}</span></div>`;box.classList.remove('hidden');
}
function statusLabel(k){return ({poison:'VENENO',burn:'QUEIMADURA',slow:'LENTO',freeze:'IMÓVEL',root:'PRESO',silence:'SILÊNCIO',fear:'MEDO',shield:'ESCUDO',reflect:'REFLEXO',stone:'PELE DE PEDRA',antimagic:'ANTI-MAGIA',regen:'REGENERAÇÃO',sanctuary:'SANTUÁRIO',haste:'RÁPIDO',invisible:'MIRAGEM',mind:'CONTROLADO',corrode:'CORROÍDO',cursed:'MALDIÇÃO',blessed:'BÊNÇÃO',fortify:'FORTIFICADO',focus:'FOCO',overload:'SOBRECARGA',avatar:'AVATAR'}[k]||k.toUpperCase())}
function bar(l,v,m,c){return `<div class="stat-row"><div class="stat-label"><span>${l}</span><b>${Math.max(0,Math.ceil(v))}/${m}</b></div><div class="stat-bar"><i style="width:${clamp(v/m*100,0,100)}%;--bar:${c}"></i></div></div>`}
function updateAlign(){const pct=(state.alignment+10)/20*100;$('#alignMarker').style.left=pct+'%'}
function buildSpellTabs(){const h=$('#spellTabs');h.innerHTML=CATS.map(c=>`<button data-cat="${c}">${c}</button>`).join('');h.querySelectorAll('button').forEach(b=>b.onclick=()=>{state.spellCategory=b.dataset.cat;renderSpells()})}
function spellTargetText(sp){
  if(sp.centerSelf)return 'O próprio feiticeiro / área à volta';
  if(sp.kind==='summon')return 'Casa livre no tabuleiro';
  if(sp.kind==='raiseDead')return 'Cadáver real não-undead';
  if(sp.kind==='resurrect')return 'Cadáver aliado real no tabuleiro';
  if(sp.kind==='disbelieve')return 'Criatura invocada';
  if(sp.kind==='dispel')return 'Unidade com efeitos mágicos';
  if(['damage','pierce','drain','damageStatus','status','mind','push','manaBurn','purge'].includes(sp.kind))return 'Unidade inimiga';
  if(['heal','buff','cleanse','manaGift'].includes(sp.kind))return 'Unidade aliada';
  if(['areaDamage','areaStatus','areaHeal','areaBuff','gravity','chaosrift','orderNova','entropy'].includes(sp.kind))return 'Casa / área do tabuleiro';
  if(sp.kind==='teleport')return 'Casa livre (unidade aliada selecionada)';
  if(sp.kind==='swap')return 'Outra unidade para trocar posição';
  if(['wall','fireWall','trap'].includes(sp.kind))return 'Casa livre do tabuleiro';
  return 'Automático / sem alvo';
}
function spellAlignmentText(sp){return sp.align>0?`Chaos +${Math.abs(sp.align)}`:sp.align<0?`Law +${Math.abs(sp.align)}`:'Neutro'}
function spellExtraText(sp){
  const bits=[];
  if(sp.power!=null)bits.push(`Potência ${sp.power}`);
  if(sp.radius)bits.push(`Área raio ${sp.radius}`);
  if(sp.duration)bits.push(`Duração ${sp.duration} turno${sp.duration===1?'':'s'}`);
  if(sp.status)bits.push(`Estado: ${statusLabel(sp.status)}`);
  if(sp.kind==='chain'&&sp.chains)bits.push(`${sp.chains} saltos`);
  if(sp.kind==='push')bits.push(`${sp.dir>0?'Empurra':'Puxa'} 2 casas`);
  return bits.join(' • ');
}
function summonArt(key,cls=''){const u=SUMMONS[key];if(!u)return '';return u.image?`<img class="summon-art ${cls}" src="${u.image}" alt="${escapeHtml(u.name)}">`:`<div class="summon-art-fallback ${cls}">${u.icon}</div>`}
function spellIconHtml(sp){return sp.kind==='summon'&&sp.summon?summonArt(sp.summon,'spell-summon-art'):`<span>${sp.icon}</span>`}
function summonDetail(sp){
  if(sp.kind!=='summon')return '';const u=SUMMONS[sp.summon];if(!u)return '';
  return `<div class="summon-stats enhanced">${summonArt(sp.summon,'summon-detail-art')}<div class="summon-detail-data"><b>${escapeHtml(u.name)} <em>${String(u.rarity||'common').toUpperCase()}</em></b><div class="summon-stat-grid"><span>❤️ SAÚDE <strong>${u.hp}</strong></span><span>⚔ FORÇA <strong>${u.atk}</strong></span><span>🛡 DEFESA <strong>${u.def}</strong></span><span>🔮 RESIST. <strong>${u.res}</strong></span><span>👣 MOV <strong>${u.move}</strong></span><span>🎯 RANGE <strong>${u.range}</strong></span><span>◎ PRECISÃO <strong>${u.precision}%</strong></span><span>⚡ INICIATIVA <strong>${u.initiative}</strong></span></div><small>${escapeHtml(u.desc)}</small></div></div>`;
}
function spellRulesText(sp){
  const parts=[];
  const power=sp.power!=null?sp.power:null;
  switch(sp.kind){
    case 'damage': parts.push(`Causa ${power} de dano mágico base ao alvo; o Poder do feiticeiro aumenta o dano e a Resistência do alvo reduz o efeito.`);break;
    case 'pierce': parts.push(`Causa ${power} de dano mágico base e ignora parte da resistência mágica.`);break;
    case 'damageStatus': parts.push(`Causa ${power} de dano base e aplica ${statusLabel(sp.status)} durante ${sp.duration||1} turno(s).`);break;
    case 'areaDamage': parts.push(`Causa ${power} de dano base a todas as unidades válidas num raio de ${sp.radius||1} casas.`);break;
    case 'areaStatus': parts.push(`${power?`Causa ${power} de dano base e `:''}aplica ${statusLabel(sp.status)} numa área de raio ${sp.radius||1} durante ${sp.duration||1} turno(s).`);break;
    case 'chain': parts.push(`Atinge o alvo inicial e pode saltar até ${sp.chains||3} vezes para inimigos próximos, perdendo potência a cada salto.`);break;
    case 'drain': parts.push(`Drena vida do inimigo: causa ${power} de dano base e cura o lançador em parte do dano realmente causado.`);break;
    case 'heal': parts.push(`Recupera ${power} pontos de vida base no alvo aliado, ajustados pelo Poder do feiticeiro.`);break;
    case 'buff': parts.push(`Aplica ${statusLabel(sp.status)} ao aliado durante ${sp.duration||1} turno(s)${sp.value!=null?`, intensidade ${sp.value}`:''}.`);break;
    case 'cleanse': parts.push('Remove os principais estados negativos do alvo aliado.');break;
    case 'summon': {const u=SUMMONS[sp.summon];parts.push(`Invoca ${u?.name||'uma criatura'} numa casa livre. Antes de lançar, escolhes REAL ou ILUSÃO: a ilusão é garantida, mas Disbelieve destrói-a imediatamente.`);break}
    case 'raiseDead': parts.push('Escolhe o cadáver de qualquer criatura REAL, amiga ou inimiga. A mesma criatura regressa como UNDEAD sob o teu controlo. Feiticeiros, ilusões e undead não são elegíveis.');break;
    case 'disbelieve': parts.push('Testa uma criatura invocada. Se for ILUSÃO, desaparece imediatamente; se for REAL, permanece em jogo. Disbelieve não custa mana.');break;
    case 'resurrect': parts.push('Ressuscita uma criatura aliada real caída; não converte o alvo em undead.');break;
    case 'teleport': parts.push('Move uma unidade aliada selecionada para uma casa livre dentro do alcance do feitiço.');break;
    case 'swap': parts.push('Troca a posição da unidade aliada selecionada com outra unidade válida.');break;
    case 'wall': parts.push('Cria uma parede que bloqueia movimento e linha de visão.');break;
    case 'fireWall': parts.push('Cria terreno em chamas; unidades vulneráveis sofrem dano e queimadura ao atravessá-lo.');break;
    case 'trap': parts.push(`Coloca uma runa-armadilha oculta que causa ${power||0} de dano quando um inimigo a ativa.`);break;
    case 'status': parts.push(`Aplica ${statusLabel(sp.status)} durante ${sp.duration||1} turno(s).`);break;
    case 'mind': parts.push(`Controla temporariamente uma criatura inimiga durante ${sp.duration||1} turno(s); não funciona em feiticeiros.`);break;
    case 'dispel': parts.push('Remove efeitos mágicos do alvo e pode desfazer invocações muito enfraquecidas.');break;
    case 'purge': parts.push('Remove efeitos benéficos do inimigo alvo.');break;
    case 'push': parts.push(`${sp.dir>0?'Empurra':'Puxa'} a unidade até 2 casas, se o percurso estiver livre.`);break;
    case 'manaBurn': parts.push(`Drena mana de um feiticeiro inimigo e converte parte dessa energia em dano.`);break;
    case 'manaGift': parts.push('Transfere mana do lançador para um aliado.');break;
    case 'areaHeal': parts.push(`Cura aliados numa área de raio ${sp.radius||1}.`);break;
    case 'areaBuff': parts.push(`Aplica ${statusLabel(sp.status)} a aliados numa área de raio ${sp.radius||1} durante ${sp.duration||1} turno(s).`);break;
    case 'gravity': parts.push(`Puxa inimigos numa área de raio ${sp.radius||1} em direção ao centro escolhido.`);break;
    case 'align': parts.push(`Desloca o equilíbrio global para ${sp.value<0?'LAW':'CHAOS'}, alterando as probabilidades das magias alinhadas.`);break;
    case 'balance': parts.push('Aproxima o equilíbrio global de Law/Chaos do centro.');break;
    default: parts.push(sp.desc);
  }
  if(sp.cd)parts.push(`Depois de usado, entra em cooldown durante ${sp.cd} turno(s).`);
  if(sp.align)parts.push(`Afinidade: ${spellAlignmentText(sp)}; o alinhamento atual do mundo altera a probabilidade de sucesso.`);
  return parts.join(' ');
}

function renderSpellDetail(){
  const box=$('#spellDetail'),w=currentWizard();if(!box||!w)return;
  const id=state.previewSpell||state.selectedSpell;
  if(!id){box.innerHTML='<div class="spell-detail-empty">Toca num feitiço para veres a ficha completa antes de o usar.</div>';return}
  const sp=SPELL_BY_ID[id];if(!sp){box.innerHTML='';return}
  const cd=w.cooldowns[sp.id]||0,success=Math.round(spellSuccess(sp,w)),disabled=w.mana<sp.cost||cd>0||w.acted;
  const extra=spellExtraText(sp);
  box.innerHTML=`<div class="spell-detail-icon" style="--spell-glow:${spellColor(sp)}">${sp.kind==='summon'?spellIconHtml(sp):sp.icon}</div><div class="spell-detail-copy"><div class="spell-detail-title"><b>${escapeHtml(sp.name)}</b><span>${sp.cat}</span></div><p>${escapeHtml(sp.desc)}</p><div class="spell-success-panel"><span>PROBABILIDADE ATUAL</span><strong>${success}%</strong><small>${escapeHtml(spellChanceExplanation(sp,w))}</small></div><div class="spell-rules"><b>EFEITO COMPLETO</b><span>${escapeHtml(spellRulesText(sp))}</span></div><div class="spell-facts"><span>◆ Mana <b>${sp.cost}</b></span><span>🎯 Alvo <b>${escapeHtml(spellTargetText(sp))}</b></span><span>↔ Alcance <b>${sp.centerSelf?'próprio':(sp.range??'—')}</b></span><span>✦ Sucesso <b>${success}%</b></span><span>⏳ Cooldown <b>${sp.cd||0}</b></span><span>🎲 Raridade <b>${spellRarity(sp).toUpperCase()}</b></span><span>📜 Uso <b>${sp.id==='disbelieve'?'PERMANENTE':'ÚNICO'}</b></span><span>⚖ <b>${spellAlignmentText(sp)}</b></span>${extra?`<span class="fact-wide">${escapeHtml(extra)}</span>`:''}</div>${summonDetail(sp)}</div><button id="usePreviewSpell" class="primary spell-use" ${disabled?'disabled':''}>${disabled?(w.acted?'MAGIA JÁ USADA':w.mana<sp.cost?'MANA INSUFICIENTE':`COOLDOWN ${cd}`):'USAR FEITIÇO'}</button>`;
  const use=$('#usePreviewSpell');if(use)use.onclick=()=>selectSpell(sp.id);
}
function renderSpells(){
  const w=currentWizard();if(!w)return;
  $('#spellTabs').querySelectorAll('button').forEach(b=>{const cat=b.dataset.cat,count=cat==='Todos'?(w.deck||[]).filter(id=>id!=='disbelieve').length+1:(w.deck||[]).filter(id=>SPELL_BY_ID[id]?.cat===cat).length+(cat==='Tática'&&!w.deck.includes('disbelieve')?1:0);b.textContent=`${cat} ${count}`;b.classList.toggle('active',cat===state.spellCategory)});
  const q=state.spellSearch||'';const list=SPELLS.filter(s=>(w.deck.includes(s.id)||s.id==='disbelieve')&&(state.spellCategory==='Todos'||s.cat===state.spellCategory)&&(!q||`${s.name} ${s.desc} ${spellRulesText(s)}`.toLowerCase().includes(q)));
  $('#spellGrid').innerHTML=list.map(sp=>{const cd=w.cooldowns[sp.id]||0,ch=Math.round(spellSuccess(sp,w)),disabled=w.mana<sp.cost||cd>0||w.acted,selected=(state.previewSpell||state.selectedSpell)===sp.id;return `<button class="spell-card ${disabled?'disabled':''} ${selected?'selected':''}" data-spell="${sp.id}" style="--spell-glow:${spellColor(sp)}"><div class="spell-chance-badge ${spellChanceClass(ch)}">${ch}%</div><div class="spell-card-main"><div class="spell-icon">${spellIconHtml(sp)}</div><div class="spell-card-copy"><h4>${escapeHtml(sp.name)}</h4><p>${escapeHtml(sp.desc)}</p>${selected?`<small class="spell-card-rule">${escapeHtml(spellRulesText(sp))}</small>`:''}</div></div><div class="spell-meta"><span class="spell-cost">◆ ${sp.cost}</span><span>${sp.cat}</span><span class="spell-cd">${cd?'CD '+cd:spellRarity(sp).toUpperCase()}</span></div></button>`}).join('');
  $$('#spellGrid [data-spell]').forEach(b=>b.onclick=()=>{state.previewSpell=b.dataset.spell;renderSpells();const d=$('#spellDetail');if(d&&window.innerWidth<760)d.scrollIntoView({block:'nearest',behavior:'smooth'})});renderSpellDetail();
}
function selectSpell(id){const w=currentWizard(),sp=SPELL_BY_ID[id];if(w.acted){toast('Já lançaste magia neste turno.');return}if(w.mana<sp.cost){toast('Mana insuficiente.');return}if(w.cooldowns[id]>0){toast('Feitiço em cooldown.');return}if(sp.kind==='summon'){openSummonChoice(sp);return}armSpell(sp)}
function targetInstruction(sp){
  if(sp.kind==='raiseDead')return 'Toca no cadáver que queres erguer como Undead.';
  if(sp.kind==='disbelieve')return 'Toca numa criatura invocada para testar se é uma ilusão.';
  if(sp.kind==='summon')return `Toca numa casa livre até ${sp.range} casas do feiticeiro.`;
  if(['damage','pierce','drain','damageStatus','status','mind','push','manaBurn','purge'].includes(sp.kind))return `Toca numa unidade inimiga${sp.range!=null?` até ${sp.range} casas`:''}.`;
  if(['heal','buff','cleanse','manaGift'].includes(sp.kind))return `Toca numa unidade aliada${sp.range!=null?` até ${sp.range} casas`:''}.`;
  if(sp.kind==='teleport')return `Seleciona uma unidade aliada e toca numa casa livre até ${sp.range} casas.`;
  if(['wall','fireWall','trap'].includes(sp.kind))return `Toca numa casa válida do tabuleiro${sp.range!=null?` até ${sp.range} casas`:''}.`;
  if(['areaDamage','areaStatus','areaHeal','areaBuff','gravity','chaosrift','orderNova','entropy'].includes(sp.kind))return `Toca no centro da área do feitiço${sp.range!=null?` até ${sp.range} casas`:''}.`;
  return `Toca no alvo do feitiço${sp.range!=null?` (alcance ${sp.range})`:''}.`;
}
function renderTargetBar(){
  const bar=$('#targetBar');if(!bar)return;
  const sp=state.selectedSpell?SPELL_BY_ID[state.selectedSpell]:null;
  if(!sp){bar.classList.add('hidden');bar.innerHTML='';return}
  bar.innerHTML=`<div class="target-spell"><i>${sp.icon}</i><div><b>${escapeHtml(sp.name)} <em>◆${sp.cost}</em></b><small>${escapeHtml(targetInstruction(sp))} • Alcance ${sp.centerSelf?'próprio':(sp.range??'—')} • Sucesso ${Math.round(spellSuccess(sp,currentWizard()))}%${spellExtraText(sp)?' • '+escapeHtml(spellExtraText(sp)):''}</small></div></div><div class="target-actions"><button id="targetInfoBtn">ⓘ INFO</button><button id="cancelTargetBtn">✕ CANCELAR</button></div>`;bar.classList.remove('hidden');$('#targetInfoBtn').onclick=()=>{state.previewSpell=sp.id;openSpellbook(true)};$('#cancelTargetBtn').onclick=()=>cancelArmedSpell(true);
}
function cancelArmedSpell(showToast=true){state.selectedSpell=null;state.summonIllusion=false;$('#spellHint').textContent='Seleciona um feitiço e depois o alvo';renderTargetBar();if(showToast)toast('Feitiço cancelado.');}
function armSpell(sp){const w=currentWizard();state.selectedSpell=sp.id;state.previewSpell=sp.id;if(!['swap','teleport'].includes(sp.kind)||!getUnit(state.selectedUnit)||getUnit(state.selectedUnit).owner!==w.owner)state.selectedUnit=w.id;renderSpells();const instant=sp.centerSelf||['global','align','balance','lawward','avatar','equilibrium'].includes(sp.kind);closeSpellbook();if(instant){castSelectedSpell(w.x,w.y);return}$('#spellHint').textContent=`${sp.name}: toca num alvo no tabuleiro`;renderTargetBar();toast(`${sp.name} selecionado — escolhe o alvo no tabuleiro.`)}
function openSummonChoice(sp){const realChance=Math.round(spellSuccess(sp,currentWizard()));openModal(`<h2>${sp.icon} ${escapeHtml(sp.name)}</h2><p>${escapeHtml(sp.desc)}</p>${summonDetail(sp)}<div class="spell-success-panel"><span>INVOCAR COMO REAL</span><strong>${realChance}%</strong><small>${escapeHtml(spellChanceExplanation(sp,currentWizard()))}</small></div><p>Queres tentar uma invocação <b>REAL</b> ou criar uma <b>ILUSÃO</b>?</p><p class="muted"><b>REAL: ${realChance}%</b>. <b>ILUSÃO: 100%</b>, mas pode ser destruída instantaneamente por <b>Disbelieve</b>.</p><div class="modal-actions"><button id="summonReal" class="primary">REAL • ${realChance}%</button><button id="summonIllusion" class="secondary">ILUSÃO • 100%</button></div>`);$('#summonReal').onclick=()=>{state.summonIllusion=false;closeModal();armSpell(sp)};$('#summonIllusion').onclick=()=>{state.summonIllusion=true;closeModal();armSpell(sp)}}

function inspectSelected(){
  const u=getUnit(state.selectedUnit);if(!u){toast('Seleciona uma unidade.');return}const p=$('#inspectPanel');p.classList.remove('hidden');
  const t=u.kind==='summon'?(SUMMONS[u.summonKey]||Object.values(SUMMONS).find(s=>s.name===String(u.name).replace(/^Undead /,''))):null;
  const art=u.kind==='summon'&&t?(t.image?`<img class="inspect-art ${isUndead(u)?'undead-art':''}" src="${t.image}" alt="${escapeHtml(u.name)}">`:`<div class="inspect-art-fallback">${u.icon}</div>`):'';
  p.innerHTML=`<button class="close-inspect">×</button><div class="inspect-head">${art}<div><h3>${u.icon||'✦'} ${escapeHtml(u.name)}</h3><p>${u.kind==='wizard'?(ARCHETYPES[u.arch]?.desc||'Feiticeiro'):(t?.desc||'Criatura invocada')}</p></div></div>${bar('VIDA',u.hp,u.maxHp,'#e04e48')}<div class="unit-stat-grid"><div>⚔ FORÇA/PODER <b>${u.atk||u.power}</b></div><div>🛡 DEFESA <b>${effectiveDef(u)}</b></div><div>🔮 RESISTÊNCIA <b>${effectiveRes(u)}</b></div><div>👣 MOVIMENTO <b>${effectiveMove(u)}</b></div><div>🎯 RANGE <b>${u.range||1}</b></div><div>◎ PRECISÃO <b>${u.precision??82}%</b></div><div>⚡ INICIATIVA <b>${u.initiative??6}</b></div><div>🎲 RARIDADE <b>${u.rarity?String(u.rarity).toUpperCase():'—'}</b></div></div><p><b>Natureza:</b> ${u.illusion?'ILUSÃO':isUndead(u)?'UNDEAD':'REAL'}</p><p><b>Estados:</b> ${Object.keys(u.statuses).map(statusLabel).join(', ')||'nenhum'}</p>`;p.querySelector('.close-inspect').onclick=()=>p.classList.add('hidden')
}
function resizeCanvas(){
  const r=$('#boardWrap').getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.max(1,Math.floor(r.width*dpr));canvas.height=Math.max(1,Math.floor(r.height*dpr));canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';
  const logicalW=r.width,logicalH=r.height,landscape=logicalW>logicalH,zoom=state.zoom||1;
  // v3.3: cinematic arena. Wide trapezoid in perspective — NEVER an isometric diamond.
  const usableW=logicalW*(landscape?.965:.95)*zoom;
  const usableH=logicalH*(landscape?.70:.72)*zoom;
  const cinematicAspect=landscape?2.22:1.55;
  const boardW=Math.min(usableW,usableH*cinematicAspect),boardH=Math.min(usableH,boardW/cinematicAspect);
  perspBoardH=boardH;perspBottomW=boardW;perspTopW=boardW*(landscape?.79:.84);
  state.panX=clamp(state.panX||0,-logicalW*.42,logicalW*.42);state.panY=clamp(state.panY||0,-logicalH*.42,logicalH*.42);
  perspCenterX=logicalW/2+(state.panX||0);
  const naturalTop=landscape?logicalH*.235:logicalH*.17;
  perspTopY=naturalTop+(state.panY||0);perspBottomY=perspTopY+boardH;
  isoTileW=perspBottomW/state.w;isoTileH=boardH/state.h;isoOriginX=perspCenterX;isoOriginY=perspTopY;isoMapW=boardW;isoMapH=boardH;offX=isoOriginX;offY=isoOriginY;draw(performance.now());
}
function projectGridPoint(gx,gy){
  const t=clamp(gy/state.h,0,1),smooth=Math.pow(t,1.08),width=perspTopW+(perspBottomW-perspTopW)*smooth,left=perspCenterX-width/2;
  return{x:left+(gx/state.w)*width,y:perspTopY+smooth*perspBoardH};
}
function perspectiveScale(y){return .76+.34*clamp((y+.5)/state.h,0,1)}
function isoCenter(x,y){return projectGridPoint(x+.5,y+.5)}
function isoPoly(x,y,lift=0){const a=projectGridPoint(x,y),b=projectGridPoint(x+1,y),c=projectGridPoint(x+1,y+1),d=projectGridPoint(x,y+1);return [[a.x,a.y-lift],[b.x,b.y-lift],[c.x,c.y-lift],[d.x,d.y-lift]]}
function pathPoly(points){ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath()}
function screenToIsoTile(sx,sy){
  if(sy<perspTopY||sy>perspBottomY)return null;const t=clamp((sy-perspTopY)/Math.max(1,perspBoardH),0,1),gy=Math.pow(t,1/1.08)*state.h,y=Math.min(state.h-1,Math.max(0,Math.floor(gy)));
  const rowT=clamp((y+.5)/state.h,0,1),width=perspTopW+(perspBottomW-perspTopW)*Math.pow(rowT,1.08),left=perspCenterX-width/2,gx=(sx-left)/Math.max(1,width)*state.w,x=Math.floor(gx);if(x<0||x>=state.w)return null;
  const poly=isoPoly(x,y);let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1],hit=((yi>sy)!=(yj>sy))&&(sx<(xj-xi)*(sy-yi)/(yj-yi+1e-9)+xi);if(hit)inside=!inside}return inside?{x,y}:null;
}
function draw(t){
  if(state.screen!=='gameScreen')return;const w=canvas.width/dpr,h=canvas.height/dpr;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);drawBackdrop(w,h,t);drawBoard(t);drawMapAtmosphere(w,h,t);drawHighlights();
  state.corpses.filter(eligibleCorpse).sort((a,b)=>(a.x+a.y)-(b.x+b.y)).forEach(drawCorpse);
  state.units.filter(u=>u.alive).sort((a,b)=>(a.x+a.y)-(b.x+b.y)||a.x-b.x).forEach(drawUnit);drawParticles();lastFrame=t;requestAnimationFrame(draw)
}
function mapVisual(){return ({
  ruins:{bg1:'#21152f',bg2:'#05060a',a:'#9a70e8',b:'#d0a36a',floor1:'#332d3a',floor2:'#201e27',edge:'#15121a'},
  ash:{bg1:'#49180f',bg2:'#080403',a:'#ff6a2a',b:'#b84422',floor1:'#4a2b20',floor2:'#291a17',edge:'#160907'},
  forest:{bg1:'#123422',bg2:'#030806',a:'#72c483',b:'#c1d79c',floor1:'#294335',floor2:'#17271f',edge:'#08130d'},
  frost:{bg1:'#183d5a',bg2:'#03080d',a:'#84d7ff',b:'#d7f4ff',floor1:'#3c6177',floor2:'#243d4d',edge:'#0b1d29'}
})[state.map]||({bg1:'#21152f',bg2:'#05060a',a:'#9a70e8',b:'#d0a36a',floor1:'#332d3a',floor2:'#201e27',edge:'#15121a'})}
function tileHash(x,y,n=0){let v=Math.sin((x+1)*12.9898+(y+1)*78.233+n*37.719)*43758.5453;return v-Math.floor(v)}
function drawBackdrop(w,h,t=0){
  const p=mapVisual(),g=ctx.createRadialGradient(w*.5,h*.12,10,w*.5,h*.62,Math.max(w,h));g.addColorStop(0,p.bg1);g.addColorStop(.52,p.bg2);g.addColorStop(1,'#010203');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  // Usa apenas o panorama superior do artwork aprovado. Assim preserva o castelo/céu e elimina a grelha, botões e criaturas pré-desenhadas da imagem-base.
  if(arenaImg.complete&&arenaImg.naturalWidth){ctx.save();const srcH=Math.max(1,arenaImg.naturalHeight*.43),dstH=Math.min(h*.48,Math.max(105,h*.38));ctx.globalAlpha=state.map==='ruins'?.76:.54;ctx.filter=state.map==='forest'?'hue-rotate(58deg) saturate(.72) brightness(.76)':state.map==='frost'?'hue-rotate(165deg) saturate(.78) brightness(.84)':state.map==='ash'?'hue-rotate(-16deg) saturate(1.32) brightness(.82)':'brightness(.82) saturate(1.08)';ctx.drawImage(arenaImg,0,0,arenaImg.naturalWidth,srcH,0,0,w,dstH);ctx.filter='none';const fade=ctx.createLinearGradient(0,dstH*.48,0,dstH);fade.addColorStop(0,'#00000000');fade.addColorStop(1,p.bg2);ctx.globalAlpha=1;ctx.fillStyle=fade;ctx.fillRect(0,dstH*.45,w,dstH*.6);ctx.restore()}
  drawArenaScenery(w,h,t,p);
  const vign=ctx.createRadialGradient(w*.5,h*.48,Math.min(w,h)*.2,w*.5,h*.5,Math.max(w,h)*.7);vign.addColorStop(0,'#00000000');vign.addColorStop(1,'#000000d8');ctx.fillStyle=vign;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<9;i++){const x=(tileHash(i,3)*w+t*.003*(i%3+1))%(w+160)-80,y=tileHash(i,7)*h,r=30+tileHash(i,8)*90;const q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,p.a+'24');q.addColorStop(1,'#00000000');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.restore();
}
function drawArenaScenery(w,h,t,p){
  ctx.save();const edge=Math.max(18,Math.min(w,h)*.055);for(const side of [-1,1]){const x=side<0?edge:w-edge,y=h*.30;ctx.shadowColor=p.a;ctx.shadowBlur=18;ctx.fillStyle='#17151a';ctx.fillRect(x-edge*.34,y-edge*.15,edge*.68,h*.47);ctx.fillStyle='#4a4038';ctx.fillRect(x-edge*.43,y-edge*.22,edge*.86,edge*.22);ctx.fillStyle=p.a;ctx.globalCompositeOperation='screen';ctx.beginPath();ctx.arc(x,y-edge*.34,edge*(.22+.035*Math.sin(t*.006+side)),0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over'}
  if(state.map==='forest'){ctx.globalAlpha=.35;for(let i=0;i<7;i++){const x=i<4?i*w*.055:w-(i-3)*w*.055,y=h*(.42+tileHash(i,82)*.42);ctx.fillStyle='#13291c';ctx.beginPath();ctx.arc(x,y,edge*(.6+tileHash(i,83)),0,Math.PI*2);ctx.fill()}}
  if(state.map==='frost'){ctx.globalAlpha=.5;ctx.fillStyle='#8bdcff';for(let i=0;i<6;i++){const x=i<3?edge*(1+i*.9):w-edge*(1+(i-3)*.9),y=h*(.58+tileHash(i,91)*.25);ctx.beginPath();ctx.moveTo(x,y-edge);ctx.lineTo(x+edge*.24,y);ctx.lineTo(x,y+edge*.18);ctx.lineTo(x-edge*.22,y);ctx.closePath();ctx.fill()}}
  ctx.restore();
}
function drawBoard(t=0){
  const p=mapVisual(),tl=projectGridPoint(0,0),tr=projectGridPoint(state.w,0),br=projectGridPoint(state.w,state.h),bl=projectGridPoint(0,state.h),depth=Math.max(10,isoTileH*.42),boardPoly=[[tl.x,tl.y],[tr.x,tr.y],[br.x,br.y],[bl.x,bl.y]];
  ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=42;pathPoly(boardPoly);ctx.fillStyle='#070708';ctx.fill();ctx.restore();
  // Solo contínuo: uma única superfície texturada, sem o aspecto de mosaico artificial da v3.1.
  const tex=floorMapImgs[state.map]||floorTextureImg;ctx.save();pathPoly(boardPoly);ctx.clip();
  const minX=Math.min(tl.x,bl.x),maxX=Math.max(tr.x,br.x),minY=tl.y,maxY=br.y;
  if(tex.complete&&tex.naturalWidth){ctx.globalAlpha=.96;ctx.drawImage(tex,minX,minY,maxX-minX,maxY-minY)}else{const g=ctx.createLinearGradient(0,minY,0,maxY);g.addColorStop(0,shade(p.floor1,.9));g.addColorStop(1,shade(p.floor1,.62));ctx.fillStyle=g;ctx.fillRect(minX,minY,maxX-minX,maxY-minY)}
  // Luz de profundidade e manchas ambientais integradas no chão.
  const light=ctx.createLinearGradient(0,minY,0,maxY);light.addColorStop(0,'#00000078');light.addColorStop(.40,'#ffffff05');light.addColorStop(1,'#0000002b');ctx.fillStyle=light;ctx.fillRect(minX,minY,maxX-minX,maxY-minY);
  ctx.globalCompositeOperation='screen';for(let i=0;i<7;i++){const x=minX+tileHash(i,201)*(maxX-minX),y=minY+tileHash(i,202)*(maxY-minY),r=60+tileHash(i,203)*120,g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,(state.map==='ash'?'#ff5b22':state.map==='forest'?'#4b9d62':state.map==='frost'?'#75cfff':p.a)+'16');g.addColorStop(1,'#00000000');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.restore();
  // Plataforma global: profundidade só nas bordas da arena, não em cada casa.
  ctx.save();pathPoly([[bl.x,bl.y],[br.x,br.y],[br.x,br.y+depth],[bl.x,bl.y+depth]]);ctx.fillStyle=shade(p.edge,.45);ctx.fill();pathPoly([[tr.x,tr.y],[br.x,br.y],[br.x,br.y+depth],[tr.x,tr.y+depth*.35]]);ctx.fillStyle=shade(p.edge,.62);ctx.fill();ctx.restore();
  for(let y=0;y<state.h;y++)for(let x=0;x<state.w;x++)drawIsoTile(x,y,state.terrain[y][x],p,t);
  drawArenaFloorDetails(t,p);
  ctx.save();pathPoly(boardPoly);ctx.strokeStyle='#c79a425c';ctx.lineWidth=Math.max(1.2,isoTileW*.025);ctx.shadowColor='#d7a83c';ctx.shadowBlur=10;ctx.stroke();ctx.restore();
}
function drawArenaFloorDetails(t,p){
  // Pequenos escombros, fissuras e tochas decorativas não jogáveis para aproximar o campo da arte conceptual.
  ctx.save();for(let i=0;i<26;i++){const x=Math.floor(tileHash(i,301)*state.w),y=Math.floor(tileHash(i,302)*state.h);if(!state.terrain[y]||state.terrain[y][x]?.type!=='floor')continue;const c=isoCenter(x,y),sc=perspectiveScale(y),kind=i%4;ctx.globalAlpha=.28;
    if(kind===0){ctx.strokeStyle=state.map==='frost'?'#cbeeff55':'#c3b59c44';ctx.lineWidth=Math.max(.7,isoTileW*.012);ctx.beginPath();ctx.moveTo(c.x-isoTileW*.12*sc,c.y);ctx.lineTo(c.x-isoTileW*.02*sc,c.y+isoTileH*.12*sc);ctx.lineTo(c.x+isoTileW*.11*sc,c.y-isoTileH*.05*sc);ctx.stroke()}
    else if(kind===1){ctx.fillStyle=state.map==='forest'?'#28462d':'#48423b';for(let n=0;n<3;n++){ctx.beginPath();ctx.arc(c.x+(n-1)*isoTileW*.045*sc,c.y+isoTileH*.04*sc,Math.max(1.4,isoTileW*.018*sc),0,Math.PI*2);ctx.fill()}}
    else if(kind===2&&state.map==='ash'){ctx.strokeStyle='#ff6b323c';ctx.shadowColor='#ff3c10';ctx.shadowBlur=5;ctx.beginPath();ctx.moveTo(c.x-isoTileW*.10*sc,c.y);ctx.lineTo(c.x+isoTileW*.12*sc,c.y+isoTileH*.05*sc);ctx.stroke();ctx.shadowBlur=0}
    else if(kind===3&&state.map==='forest'){ctx.fillStyle='#557a48';ctx.beginPath();ctx.ellipse(c.x,c.y,isoTileW*.035*sc,isoTileH*.09*sc,.5,0,Math.PI*2);ctx.fill()}
  }ctx.restore();
}
function drawIsoTile(x,y,tile,p,t){
  const poly=isoPoly(x,y),c=isoCenter(x,y),sc=perspectiveScale(y);let overlay='#00000000';
  if(tile.type==='lava')overlay='#8d2b13aa';else if(tile.type==='ice')overlay='#4b93b788';else if(tile.type==='tree')overlay='#15331b30';else if(tile.type==='rock')overlay='#11131838';else if(tile.type==='wall')overlay='#2b211c48';else if(((x+y)&1)===0)overlay='#ffffff06';
  pathPoly(poly);ctx.fillStyle=overlay;ctx.fill();pathPoly(poly);ctx.strokeStyle='#e6d7be18';ctx.lineWidth=Math.max(.5,isoTileW*.009);ctx.stroke();drawIsoTexture(x,y,tile,p,t,c);drawTerrainObject(x,y,tile,p,t,c,sc);
}
function shade(hex,m){const h=hex.replace('#','');if(h.length!==6)return hex;const n=parseInt(h,16),r=clamp(Math.round(((n>>16)&255)*m),0,255),g=clamp(Math.round(((n>>8)&255)*m),0,255),b=clamp(Math.round((n&255)*m),0,255);return `rgb(${r},${g},${b})`}
function drawIsoTexture(x,y,tile,p,t,c){
  const a=tileHash(x,y,1),b=tileHash(x,y,2);ctx.save();pathPoly(isoPoly(x,y));ctx.clip();ctx.lineWidth=Math.max(.5,isoTileW*.012);
  if(state.map==='ruins'){ctx.strokeStyle='#cbb8ef22';for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(c.x-isoTileW*(.25-.18*i),c.y-isoTileH*(.1+a*.2));ctx.lineTo(c.x+isoTileW*(.22+b*.1),c.y+isoTileH*(.12+i*.12));ctx.stroke()}}
  if(state.map==='ash'){ctx.strokeStyle='#ff7b3d45';ctx.beginPath();ctx.moveTo(c.x-isoTileW*.22,c.y);ctx.lineTo(c.x-isoTileW*.02,c.y+isoTileH*.12);ctx.lineTo(c.x+isoTileW*.24,c.y-isoTileH*.08);ctx.stroke()}
  if(state.map==='forest'){ctx.fillStyle='#9ed98b24';for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(c.x+(tileHash(x,y,10+i)-.5)*isoTileW*.55,c.y+(tileHash(x,y,20+i)-.5)*isoTileH*.55,isoTileW*.025,isoTileH*.05,.5,0,Math.PI*2);ctx.fill()}}
  if(state.map==='frost'){ctx.strokeStyle='#d9f6ff38';ctx.beginPath();ctx.moveTo(c.x-isoTileW*.26,c.y+isoTileH*.08);ctx.lineTo(c.x+isoTileW*.18,c.y-isoTileH*.1);ctx.stroke()}
  ctx.restore();
}
function drawTerrainObject(x,y,tile,p,t,c,sc=1){
  if(tile.type==='rune'){ctx.save();ctx.strokeStyle=tile.charged?p.a:'#756a8c';ctx.shadowColor=p.a;ctx.shadowBlur=12;ctx.lineWidth=Math.max(1.2,isoTileW*.024*sc);ctx.beginPath();ctx.ellipse(c.x,c.y,isoTileW*.19*sc,isoTileH*.24*sc,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.55+.35*Math.sin(t*.004+x);ctx.fillStyle=p.a;ctx.font=`${Math.max(12,isoTileW*.21*sc)}px serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✧',c.x,c.y);ctx.restore()}
  if(tile.type==='rock')drawRock(c.x,c.y,p,sc);
  if(tile.type==='tree')drawTree(c.x,c.y,p,sc);
  if(tile.type==='wall')drawWall(c.x,c.y,p,sc);
  if(tile.type==='firewall')drawFireWall(c.x,c.y,t,sc);
  if(tile.type==='lava')drawLava(c.x,c.y,t,sc);
  if(tile.type==='ice')drawCrystal(c.x,c.y,p,sc);
  if(tile.trap&&!tile.trap.hidden){ctx.save();ctx.strokeStyle='#ff6359';ctx.shadowColor='#ff5c4d';ctx.shadowBlur=10;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(c.x,c.y,isoTileW*.15*sc,isoTileH*.20*sc,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
}
function drawRock(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=12;ctx.fillStyle='#222329';ctx.beginPath();ctx.ellipse(x,y+h*.14,w*.28,h*.16,0,0,Math.PI*2);ctx.fill();for(let i=0;i<3;i++){const dx=(i-1)*w*.11,hh=h*(.55+i*.16),ww=w*(.16+(2-i)*.025),g=ctx.createLinearGradient(x+dx,y-hh,x+dx+ww,y);g.addColorStop(0,'#8a8c91');g.addColorStop(.35,'#55565d');g.addColorStop(1,'#282a30');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+dx-ww,y);ctx.lineTo(x+dx-ww*.55,y-hh*.52);ctx.lineTo(x+dx,y-hh);ctx.lineTo(x+dx+ww*.65,y-hh*.34);ctx.lineTo(x+dx+ww,y);ctx.closePath();ctx.fill()}ctx.restore()}
function drawTree(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=12;ctx.fillStyle='#1c140d';ctx.fillRect(x-w*.035,y-h*.72,w*.07,h*.78);for(let i=0;i<5;i++){const ang=i*1.27,dx=Math.cos(ang)*w*.11,dy=Math.sin(ang)*h*.10-h*(.68+i*.02),r=w*(.15+(i%2)*.025),g=ctx.createRadialGradient(x+dx-r*.25,y+dy-r*.18,2,x+dx,y+dy,r);g.addColorStop(0,state.map==='forest'?'#6c9864':'#405c45');g.addColorStop(1,state.map==='forest'?'#142719':'#18241c');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,Math.PI*2);ctx.fill()}ctx.restore()}
function drawWall(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc,blocks=3;ctx.shadowColor='#000';ctx.shadowBlur=10;for(let i=0;i<blocks;i++){const yy=y-h*(.18+i*.24),bw=w*(.22+(i===0?.04:0));ctx.fillStyle=i%2?'#63574f':'#77685d';ctx.fillRect(x-w*.34+i*w*.22,yy,bw,h*.30);ctx.strokeStyle='#b7a18b44';ctx.strokeRect(x-w*.34+i*w*.22,yy,bw,h*.30)}ctx.fillStyle='#8f7967';ctx.fillRect(x-w*.38,y-h*.78,w*.76,h*.13);ctx.restore()}
function drawFireWall(x,y,t,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.globalCompositeOperation='screen';ctx.shadowColor='#ff4a12';ctx.shadowBlur=18;for(let i=0;i<4;i++){const dx=(i-1.5)*w*.12,hh=h*(.65+.22*Math.sin(t*.011+i));const g=ctx.createLinearGradient(x,y,x,y-hh);g.addColorStop(0,'#ff3410');g.addColorStop(.5,'#ff9a25');g.addColorStop(1,'#fff2a0cc');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+dx-w*.055,y);ctx.quadraticCurveTo(x+dx+w*.08,y-hh*.52,x+dx,y-hh);ctx.quadraticCurveTo(x+dx-w*.08,y-hh*.48,x+dx-w*.055,y);ctx.fill()}ctx.restore()}
function drawLava(x,y,t,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.globalCompositeOperation='screen';ctx.strokeStyle='#ff8b35';ctx.shadowColor='#ff3100';ctx.shadowBlur=16;ctx.lineWidth=Math.max(1.5,w*.035);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x-w*.32+i*w*.08,y-h*.12+i*h*.05);ctx.lineTo(x-w*.08+i*w*.06,y+h*.05);ctx.lineTo(x+w*.30-i*w*.04,y-h*.10);ctx.stroke()}ctx.restore()}
function drawCrystal(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#78dfff';ctx.shadowBlur=18;for(let i=0;i<3;i++){const dx=(i-1)*w*.11,hh=h*(.65+i*.12);ctx.fillStyle=i===1?'#b9f1ffdd':'#63c9f4bb';ctx.beginPath();ctx.moveTo(x+dx,y-hh);ctx.lineTo(x+dx+w*.08,y-h*.08);ctx.lineTo(x+dx,y+h*.08);ctx.lineTo(x+dx-w*.07,y-h*.10);ctx.closePath();ctx.fill()}ctx.restore()}
function drawMapAtmosphere(w,h,t=0){
  const p=mapVisual();ctx.save();ctx.globalCompositeOperation='screen';const n=state.map==='ash'?25:state.map==='frost'?20:16;for(let i=0;i<n;i++){const speed=.007+(i%5)*.002,x=(tileHash(i,22)*w+t*speed*(state.map==='ash'?1:-.35))%(w+60)-30,y=(tileHash(i,23)*h+(state.map==='frost'?t*.005*(i%3+1):0))%(h+30)-15,r=state.map==='forest'?2.8:state.map==='ash'?2.0:1.6;ctx.globalAlpha=.10+.25*tileHash(i,24);ctx.fillStyle=state.map==='ash'?'#ff8a4a':state.map==='forest'?'#a8d79a':state.map==='frost'?'#d8f6ff':p.a;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.restore();
}
function highlightTile(x,y,color,alpha=.20,line=null){const poly=isoPoly(x,y);ctx.save();pathPoly(poly);ctx.fillStyle=color;ctx.globalAlpha=alpha;ctx.fill();ctx.globalAlpha=1;if(line){ctx.strokeStyle=line;ctx.lineWidth=Math.max(1.3,isoTileW*.025);ctx.stroke()}ctx.restore()}
function drawHighlights(){
  const cur=currentWizard(),sel=getUnit(state.selectedUnit);if(!cur)return;
  if(sel&&sel.owner===cur.owner&&!state.selectedSpell){if(state.action==='move'){for(const p of reachableTiles(sel).values()){if(p.x===sel.x&&p.y===sel.y)continue;highlightTile(p.x,p.y,'#3b9dff',.22)}}else if(state.action==='attack'){const radius=sel.range||1;for(let y=0;y<state.h;y++)for(let x=0;x<state.w;x++)if(dist(sel,{x,y})<=radius)highlightTile(x,y,'#ff4a45',.16)}}
  if(state.selectedSpell){const sp=SPELL_BY_ID[state.selectedSpell],r=sp.range??0;for(let y=0;y<state.h;y++)for(let x=0;x<state.w;x++)if(sp.centerSelf||dist(cur,{x,y})<=r)highlightTile(x,y,'#bd78ff',.15)}
  if(state.selectedSpell==='raise_dead')state.corpses.filter(c=>eligibleCorpse(c)&&dist(cur,c)<=SPELL_BY_ID.raise_dead.range).forEach(c=>highlightTile(c.x,c.y,'#75ff9a',.20,'#7cff9d'));
}
function drawCorpse(c){
  const p=isoCenter(c.x,c.y),ti=tokenImage(c);ctx.save();ctx.globalAlpha=.72;ctx.fillStyle='#050505cc';ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.12,isoTileW*.27,isoTileH*.15,0,0,Math.PI*2);ctx.fill();if(ti?.complete&&ti.naturalWidth){ctx.save();ctx.translate(p.x,p.y-isoTileH*.10);ctx.rotate(-.24);ctx.filter='grayscale(1) brightness(.55)';ctx.drawImage(ti,-isoTileW*.25,-isoTileW*.25,isoTileW*.5,isoTileW*.5);ctx.restore()}else{ctx.fillStyle='#b7a78e';ctx.font=`${Math.max(15,isoTileW*.30)}px serif`;ctx.textAlign='center';ctx.fillText('☠',p.x,p.y)}ctx.fillStyle='#d8c69c';ctx.font=`bold ${Math.max(10,isoTileW*.18)}px serif`;ctx.fillText('†',p.x+isoTileW*.20,p.y-isoTileH*.30);ctx.restore()
}
function drawUnit(u){
  const p=isoCenter(u.x,u.y),owner=state.players[u.owner],selected=state.selectedUnit===u.id,ti=tokenImage(u),sc=perspectiveScale(u.y),size=isoTileW*sc*(u.kind==='wizard'?1.18:(u.rarity==='legendary'?1.42:1.15));ctx.save();
  ctx.shadowColor=owner?.color||'#fff';ctx.shadowBlur=selected?28:14;ctx.fillStyle='#020304b8';ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.18*sc,isoTileW*.32*sc,isoTileH*.18*sc,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=selected?'#f6d982':owner?.color||'#fff';ctx.lineWidth=selected?3:1.8;ctx.stroke();ctx.shadowBlur=0;
  const top=p.y-size*.68;if(ti?.complete&&ti.naturalWidth){ctx.save();if(isUndead(u))ctx.filter='grayscale(.85) sepia(.45) hue-rotate(70deg) saturate(1.5) brightness(.78)';else if(u.illusion)ctx.filter='hue-rotate(235deg) saturate(1.35) brightness(1.12)';ctx.globalAlpha=.98;ctx.drawImage(ti,p.x-size*.43,top,size*.86,size*.86);ctx.filter='none';ctx.restore()}else{ctx.font=`${Math.max(20,size*.5)}px system-ui,Apple Color Emoji,Segoe UI Emoji`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(u.icon||'◆',p.x,p.y-size*.20)}
  if(u.illusion){ctx.save();ctx.strokeStyle='#d89cff';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.18*sc,isoTileW*.36*sc,isoTileH*.22*sc,0,0,Math.PI*2);ctx.stroke();ctx.restore()}if(isUndead(u)){ctx.fillStyle='#8cffaa';ctx.font=`bold ${Math.max(10,isoTileW*.17*sc)}px system-ui`;ctx.textAlign='center';ctx.fillText('☠',p.x+isoTileW*.28*sc,p.y-isoTileH*.52*sc)}
  const hp=clamp(u.hp/u.maxHp,0,1),bw=isoTileW*.72*sc,bh=Math.max(4,isoTileW*.052*sc),bx=p.x-bw/2,by=p.y+isoTileH*.30*sc;ctx.fillStyle='#050608';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=hp>.45?'#55da77':hp>.2?'#ffc857':'#ef5350';ctx.fillRect(bx,by,bw*hp,bh);ctx.strokeStyle='#ffffff55';ctx.lineWidth=.7;ctx.strokeRect(bx,by,bw,bh);
  if((selected||u.kind==='wizard')&&isoTileW>28){ctx.font=`700 ${Math.max(10,isoTileW*.15*sc)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff4d0';ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.fillText(u.name,p.x,top-4)}ctx.restore();
}
function drawParticles(){particles=particles.filter(p=>p.life-->0);particles.forEach(q=>{const p=isoCenter(q.x,q.y),max=q.type==='power'||q.type==='death'?42:36,a=clamp(q.life/max,0,1),c=q.color||'#ffd45c';ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=2;if(q.type==='hit'||q.type==='death'){for(let i=0;i<8;i++){const ang=i*Math.PI/4+.35,rr=isoTileW*(.10+(1-a)*.32);ctx.beginPath();ctx.moveTo(p.x+Math.cos(ang)*rr*.3,p.y+Math.sin(ang)*rr*.15);ctx.lineTo(p.x+Math.cos(ang)*rr,p.y+Math.sin(ang)*rr*.55);ctx.stroke()}}else{ctx.beginPath();ctx.ellipse(p.x,p.y,isoTileW*(.12+(1-a)*.35),isoTileH*(.10+(1-a)*.32),0,0,Math.PI*2);ctx.stroke()}ctx.restore()})}

async function aiTurn(){
  const w=currentWizard();if(!w||w.type!=='ai'||state.battleOver)return;const pace=()=>settings.aiSpeed||1,delay=ms=>new Promise(r=>setTimeout(r,Math.max(60,Math.round(ms*pace()))));
  // Higher difficulties make active use of class powers.
  if((w.powerCooldown||0)===0&&w.difficulty>=4&&Math.random()<(.22+w.difficulty*.06)){useWizardPower(true);await delay(220)}
  // Summoned units act first and use proper pathfinding.
  for(const u of unitsOf(w.owner).filter(x=>x.kind==='summon')){
    if(state.battleOver)break;const enemy=nearestEnemy(u);if(!enemy)continue;const range=Math.max(1,(u.range||1)-(state.globalStatuses.fog?1:0));
    if(dist(u,enemy)<=range&&(range===1||hasLineOfSight(u,enemy)))attackUnit(u,enemy);else{const p=stepToward(u,enemy,effectiveMove(u));if(p)moveUnit(u,p.x,p.y);const e2=nearestEnemy(u);if(e2&&!u.acted&&dist(u,e2)<=range&&(range===1||hasLineOfSight(u,e2)))attackUnit(u,e2)}
    await delay(clamp(390-w.difficulty*26,120,360));
  }
  if(state.battleOver)return;
  const enemyW=closestEnemyWizard(w),candidates=w.deck.map(id=>SPELL_BY_ID[id]).filter(sp=>sp&&w.mana>=sp.cost&&(w.cooldowns[sp.id]||0)===0&&!w.acted);
  const ranked=candidates.map(sp=>({sp,score:aiSpellScore(w,sp,enemyW)+rand(0,Math.max(1,18-w.difficulty*2))})).filter(x=>x.score>-500).sort((a,b)=>b.score-a.score);
  for(const {sp} of ranked.slice(0,Math.min(6,ranked.length))){
    const target=aiSpellTarget(w,sp,enemyW);if(!target)continue;state.selectedSpell=sp.id;state.selectedUnit=w.id;state.summonIllusion=sp.kind==='summon'&&Math.random()<(w.difficulty>=6?.30:w.difficulty>=4?.17:.06);await delay(180);const actedBefore=w.acted;castSelectedSpell(target.x,target.y);if(w.acted&&!actedBefore)break;
  }
  if(!w.acted)forgoSpellForRandom(true);
  // Tactical repositioning: fragile wizards keep distance, battle mages close it.
  if(!w.moved&&enemyW&&!state.battleOver){const d=dist(w,enemyW),desired=['war','guardian'].includes(w.arch)?5:7;let p=null;if(d<desired-2)p=stepAway(w,enemyW,effectiveMove(w));else if(d>desired+3&&w.difficulty>3)p=stepToward(w,enemyW,Math.max(1,effectiveMove(w)-1));if(p)moveUnit(w,p.x,p.y)}
  await delay(360);if(!state.battleOver)endTurn();
}
function aiSpellScore(w,sp,enemyW){
  const hp=w.hp/w.maxHp,allies=unitsOf(w.owner),enemies=state.units.filter(u=>u.alive&&u.owner!==w.owner),summons=allies.filter(u=>u.kind==='summon').length;
  if(['damage','pierce','drain','damageStatus','chain','manaBurn'].includes(sp.kind)){const t=bestEnemyTarget(w,sp);if(!t)return-999;return 42+(1-t.hp/t.maxHp)*20+sp.power*.7}
  if(['areaDamage','areaStatus'].includes(sp.kind)&&!sp.centerSelf){const t=bestAreaTarget(w,sp);if(!t)return-999;const n=enemies.filter(u=>dist(t,u)<=sp.radius).length;return 28+n*18+(sp.power||0)}
  if(sp.centerSelf&&['areaStatus'].includes(sp.kind)){const n=enemies.filter(u=>dist(w,u)<=sp.radius).length;return n?30+n*16:-300}
  if(sp.kind==='summon')return summons<2+Math.floor(w.difficulty/2)?58-summons*6-sp.cost*.25:18-summons*3;
  if(sp.kind==='heal'||sp.kind==='areaHeal')return hp<.38?105:hp<.65?66:8;
  if(sp.kind==='buff')return !status(w,sp.status)?(hp<.55?52:34):5;
  if(sp.kind==='cleanse')return Object.keys(w.statuses).some(k=>['poison','burn','slow','freeze','root','silence','fear','cursed','corrode'].includes(k))?85:-200;
  if(['status','mind','purge'].includes(sp.kind)){const t=bestEnemyTarget(w,sp);return t?40+(sp.kind==='mind'&&t.kind==='summon'?20:0):-999}
  if(sp.kind==='wall'||sp.kind==='trap')return enemyW&&dist(w,enemyW)<7?34:16;
  if(sp.kind==='raiseDead')return state.corpses.some(c=>eligibleCorpse(c)&&dist(w,c)<=sp.range)?82:-999;
  if(sp.kind==='disbelieve'){const suspected=state.units.filter(u=>u.kind==='summon'&&u.owner!==w.owner&&dist(w,u)<=sp.range);return suspected.length?(w.difficulty>=6?46:24):-999}
  if(sp.kind==='resurrect')return state.corpses.some(c=>eligibleCorpse(c)&&c.owner===w.owner)?78:-999;
  if(sp.kind==='global')return state.globalStatuses[sp.status]?5:36;
  if(sp.kind==='align')return (w.aff<0&&sp.value<0)||(w.aff>0&&sp.value>0)?45:15;
  if(['lawward','avatar'].includes(sp.kind))return 40;
  if(['balance','equilibrium'].includes(sp.kind))return Math.abs(state.alignment)>5?50:12;
  if(['chaosrift','orderNova','entropy'].includes(sp.kind))return bestAreaTarget(w,sp)?56:-999;
  if(sp.kind==='gravity')return bestAreaTarget(w,sp)?38:-999;
  return 20;
}
function aiSpellTarget(w,sp,enemyW){
  if(sp.kind==='summon'||sp.kind==='wall'||sp.kind==='trap')return randomFreeNear(w,sp.range||4);
  if(['heal','buff','cleanse','manaGift','areaHeal','areaBuff'].includes(sp.kind))return w;
  if(sp.kind==='raiseDead'){const c=state.corpses.filter(c=>eligibleCorpse(c)&&dist(w,c)<=sp.range&&!unitAt(c.x,c.y)).sort((a,b)=>{const av=(a.maxHp||0)+(a.atk||0)*2,bv=(b.maxHp||0)+(b.atk||0)*2;return bv-av})[0];return c||null}
  if(sp.kind==='disbelieve'){const targets=state.units.filter(u=>u.kind==='summon'&&u.owner!==w.owner&&dist(w,u)<=sp.range);if(!targets.length)return null;const ill=targets.filter(u=>u.illusion);return (w.difficulty>=6&&ill.length?choice(ill):choice(targets))}
  if(sp.kind==='resurrect'||sp.kind==='global'||sp.kind==='align'||sp.kind==='balance'||sp.kind==='lawward'||sp.kind==='avatar'||sp.kind==='equilibrium'||sp.centerSelf)return w;
  if(['areaDamage','areaStatus','chaosrift','orderNova','entropy','gravity'].includes(sp.kind))return bestAreaTarget(w,sp)||enemyW||w;
  return bestEnemyTarget(w,sp)||enemyW||w;
}
function bestAreaTarget(w,sp){const enemies=state.units.filter(u=>u.alive&&u.owner!==w.owner&&dist(w,u)<=(sp.range||99));let best=null,score=0;for(const e of enemies){const n=enemies.filter(u=>dist(e,u)<=Math.max(1,sp.radius||1)).length;if(n>score){score=n;best=e}}return best}
function bestEnemyTarget(w,sp){const enemies=state.units.filter(u=>u.alive&&u.owner!==w.owner&&dist(w,u)<=(sp.range||99)&&((sp.range||1)<=1||hasLineOfSight(w,u)));return enemies.sort((a,b)=>((a.hp/a.maxHp)-(b.hp/b.maxHp))+(a.kind==='wizard'?-0.18:0))[0]}
function stepToward(a,b,mv){let best=null,bestD=dist(a,b);for(const p of reachableTiles(a,mv).values()){const d=dist(p,b);if(d<bestD){bestD=d;best=p}}return best}
function stepAway(a,b,mv){let best=null,bestD=dist(a,b);for(const p of reachableTiles(a,mv).values()){const d=dist(p,b);if(d>bestD){bestD=d;best=p}}return best}
function randomFreeNear(w,r){const opts=[];for(let y=Math.max(0,w.y-r);y<=Math.min(state.h-1,w.y+r);y++)for(let x=Math.max(0,w.x-r);x<=Math.min(state.w-1,w.x+r);x++)if(dist(w,{x,y})<=r&&canOccupy(x,y,null,null))opts.push({x,y});return choice(opts)}

function getUnit(id){return state.units.find(u=>u.id===id)}
function unitAt(x,y){return state.units.find(u=>u.alive&&u.x===x&&u.y===y)}
function unitsOf(owner){return state.units.filter(u=>u.alive&&u.owner===owner)}
function unitsInRadius(x,y,r){return state.units.filter(u=>u.alive&&dist(u,{x,y})<=r)}
function nearestEnemy(u){return state.units.filter(x=>x.alive&&x.owner!==u.owner).sort((a,b)=>dist(u,a)-dist(u,b))[0]}
function closestEnemyWizard(w){return state.players.filter(p=>p.alive&&p.owner!==w?.owner).sort((a,b)=>dist(w,a)-dist(w,b))[0]}
function walkable(x,y,ignoreId=null){return canOccupy(x,y,null,ignoreId)}
function findFreeNear(x,y){for(let r=0;r<5;r++)for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++)if(walkable(xx,yy))return{x:xx,y:yy};return null}
function log(s){state.log.unshift(`[T${state.turn}] ${s}`);state.log=state.log.slice(0,80)}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._to);t._to=setTimeout(()=>t.classList.remove('show'),1700)}
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

function openGameMenu(){
  openModal(`<h2>PAUSA</h2><button id="mResume" class="primary big" style="width:100%">CONTINUAR</button><button id="mSave" class="big" style="width:100%;margin-top:8px">GUARDAR</button><button id="mLog" class="big" style="width:100%;margin-top:8px">HISTÓRICO</button><button id="mOptions" class="big" style="width:100%;margin-top:8px">OPÇÕES</button><button id="mQuit" class="big" style="width:100%;margin-top:8px">SAIR PARA MENU</button>`);
  $('#mResume').onclick=closeModal;$('#mSave').onclick=()=>{saveBattle();toast('Batalha guardada.');closeModal()};$('#mOptions').onclick=showSettings;$('#mLog').onclick=()=>openModal(`<h2>HISTÓRICO</h2><div style="max-height:60vh;overflow:auto">${state.log.map(x=>`<p>${escapeHtml(x)}</p>`).join('')}</div>`);$('#mQuit').onclick=()=>{saveBattle();closeModal();showScreen('menuScreen')}
}
function showHow(){openModal(`<h2>COMO JOGAR</h2><p><b>Objetivo:</b> derrota todos os feiticeiros adversários usando posicionamento, criaturas e magia.</p><ul><li>Cada feiticeiro recebe um <b>grimório aleatório</b> de 10–18 feitiços, fortemente influenciado pela sua classe. Os feitiços normais são de <b>uso único</b>; Disbelieve é permanente.</li><li>Podes escolher <b>NÃO LANÇAR FEITIÇO</b> e receber +1 feitiço aleatório, mantendo a ação de movimento.</li><li>Cada invocação tem <b>Saúde, Força, Defesa, Resistência, Movimento, Range, Precisão e Iniciativa próprios</b>. Dragões e criaturas têm habilidades diferentes, não apenas outra imagem.</li><li><b>Law/Chaos</b>, o Fluxo do Mundo e a oscilação individual do feitiço tornam a probabilidade volátil em cada turno.</li><li>Invocações podem ser <b>REAIS</b> ou <b>ILUSÕES</b>. Disbelieve elimina imediatamente uma ilusão.</li><li>Quando uma criatura real não-undead morre, o corpo fica na arena. <b>Raise Dead</b> pode erguer um cadáver amigo ou inimigo como a mesma criatura em versão Undead.</li><li>Paredes e obstáculos bloqueiam percursos e linha de visão; unidades voadoras/etéreas têm regras próprias.</li></ul><p><b>${SPELLS.length} feitiços</b> • <b>${Object.keys(SUMMONS).length} invocações</b> • 10 classes • 2–8 feiticeiros.</p>`)}
function showProfile(){const p=profileData(),rate=p.battles?Math.round(p.wins/p.battles*100):0;openModal(`<h2>PERFIL DO ARQUIMAGO</h2><div class="profile-grid"><div><b>${p.battles}</b><span>Batalhas</span></div><div><b>${p.wins}</b><span>Vitórias</span></div><div><b>${rate}%</b><span>Taxa vitória</span></div><div><b>${p.spells}</b><span>Feitiços</span></div><div><b>${p.summons}</b><span>Invocações</span></div><div><b>${p.kills}</b><span>Eliminações</span></div><div><b>${p.campaignWins}</b><span>Campanhas</span></div><div><b>${p.bestTurn||'—'}</b><span>Melhor turno</span></div></div>`)}
function showSettings(){openModal(`<h2>OPÇÕES</h2><p class="audio-status"><b>Áudio v3.4 — Dread Ambience:</b> quatro paisagens sonoras de horror com 90 segundos, drones graves, vento, ruídos distantes e acontecimentos irregulares. Toca em “ATIVAR AMBIENTE” ou num controlo para iniciar.</p><label class="setting-row"><span>Som geral</span><input id="setSound" type="checkbox" ${settings.sound?'checked':''}></label><label class="setting-row"><span>Som ambiente</span><input id="setAmbient" type="checkbox" ${settings.ambient!==false?'checked':''}></label><label class="setting-row"><span>Efeitos sonoros</span><input id="setEffects" type="checkbox" ${settings.effects!==false?'checked':''}></label><label class="setting-block"><span>Volume</span><input id="setVolume" type="range" min="0.25" max="1" step="0.05" value="${settings.volume??.72}" style="width:100%;margin-top:8px"></label><label class="setting-row"><span>Vibração / haptics</span><input id="setHaptics" type="checkbox" ${settings.haptics?'checked':''}></label><label class="setting-row"><span>Confirmar fim do turno</span><input id="setConfirm" type="checkbox" ${settings.confirmEnd?'checked':''}></label><label class="setting-block"><span>Velocidade da IA</span><select id="setAISpeed"><option value="0.55">Rápida</option><option value="1">Normal</option><option value="1.55">Cinemática</option></select></label><button id="saveOptions" class="primary big" style="width:100%;margin-top:14px">GUARDAR</button>`);$('#setAISpeed').value=String(settings.aiSpeed);$('#saveOptions').onclick=()=>{settings.sound=$('#setSound').checked;settings.ambient=$('#setAmbient').checked;settings.effects=$('#setEffects').checked;settings.volume=+$('#setVolume').value;settings.haptics=$('#setHaptics').checked;settings.confirmEnd=$('#setConfirm').checked;settings.aiSpeed=+$('#setAISpeed').value;soundOn=settings.sound;saveSettings();applyAudioSettings();updateSoundButtons();closeModal();toast('Opções de áudio e jogo guardadas.')}}
function openModal(html){$('#modalBody').innerHTML=html;$('#modal').classList.remove('hidden')}
function closeModal(){$('#modal').classList.add('hidden')}

function saveBattle(){if(!state.autosave||state.battleOver)return;try{const data={...state,terrain:state.terrain,rulesetVersion:GAME_RULESET_VERSION};delete data.setupPlayers;storageSet('chaosLegendsSave',JSON.stringify(data));$('#resumeBtn').classList.remove('hidden')}catch(e){}}
function resumeBattle(){try{const saved=JSON.parse(storageGet('chaosLegendsSave'));if(!saved)return;if(saved.rulesetVersion!==GAME_RULESET_VERSION){storageRemove('chaosLegendsSave');$('#resumeBtn').classList.add('hidden');toast('A batalha antiga era de outra versão e foi descartada.');return}Object.assign(state,saved);state.players.forEach(w=>{w.spentSpells=w.spentSpells||[]});state.previewSpell=state.previewSpell||state.selectedSpell||null;showScreen('gameScreen');renderHUD();renderSpells();renderTargetBar();updatePowerButton();resizeCanvas();if(currentWizard()?.type==='ai')setTimeout(aiTurn,Math.round(300*(settings.aiSpeed||1)))}catch(e){toast('Não foi possível recuperar a batalha.')}}

function campaignData(){return JSON.parse(storageGet('chaosLegendsCampaign')||'null')||{chapter:0,xp:0,level:1,arch:'arcane',name:'Aster',wins:0,pendingReward:false,bonuses:{hp:0,mana:0,power:0,def:0,res:0,move:0}}}
function renderCampaign(){const c=campaignData(),b=c.bonuses||{};$('#campaignName').textContent=`${c.name} • NÍVEL ${c.level}`;$('#campaignStats').innerHTML=`<p>Capítulo ${Math.min(c.chapter+1,10)} de 10 • Vitórias: ${c.wins}</p><p>XP: ${c.xp} / ${c.level*100}</p><div class="campaign-bonuses">♥ +${b.hp||0} &nbsp; ◆MANA +${b.mana||0} &nbsp; ✦PODER +${b.power||0} &nbsp; DEF +${b.def||0} &nbsp; RES +${b.res||0} &nbsp; MOV +${b.move||0}</div>`;$('#campaignProgress').style.width=(Math.min(c.chapter,10)/10*100)+'%'}

function prepareCampaign(){
  const c=campaignData();if(c.pendingReward){campaignReward(c);return}if(c.chapter>0||c.wins>0){startCampaignBattle();return}
  openModal(`<h2>CRIAR FEITICEIRO</h2><label>Nome<input id="campName" value="${escapeHtml(c.name)}" style="width:100%;margin-top:6px;background:#191f2a;color:white;border:1px solid #354055;border-radius:9px;padding:.75rem"></label><label style="display:block;margin-top:12px">Classe<select id="campArch" style="width:100%;margin-top:6px;background:#191f2a;color:white;border:1px solid #354055;border-radius:9px;padding:.75rem">${Object.entries(ARCHETYPES).map(([k,a])=>`<option value="${k}">${a.name} — ${a.desc}</option>`).join('')}</select></label><button id="campConfirm" class="primary big" style="width:100%;margin-top:16px">COMEÇAR CAMPANHA</button>`);
  $('#campArch').value=c.arch;$('#campConfirm').onclick=()=>{c.name=$('#campName').value.trim()||'Aster';c.arch=$('#campArch').value;storageSet('chaosLegendsCampaign',JSON.stringify(c));closeModal();renderCampaign();startCampaignBattle()};
}
const CAMPAIGN_ENEMIES=[
  ['Ignis','pyromancer','ruins'],['Sylva','druid','forest'],['Veyra','illusion','frost'],['Mordren','necro','ash'],['Krag','war','ruins'],['Thalos','element','frost'],['Aureon','law','forest'],['Varkesh','guardian','ruins'],['Nyxara','chaos','ash'],['Malgor','chaos','ash']
];
function startCampaignBattle(){
  const c=campaignData();if(c.pendingReward){campaignReward(c);return}if(c.chapter>=10){openModal('<h2>CAMPANHA CONCLUÍDA</h2><p>O teu arquimago dominou Law e Chaos e venceu a Ascensão.</p>');return}
  const [enemyName,enemyArch,map]=CAMPAIGN_ENEMIES[c.chapter];state.w=c.chapter<3?16:c.chapter<7?18:20;state.h=c.chapter<7?12:14;state.map=map;state.spellLoadout=clamp(12+Math.floor(c.level/2),12,18);
  const p=[{name:c.name,type:'human',difficulty:1,arch:c.arch,color:COLORS[0],bonuses:c.bonuses||{}},{name:enemyName,type:'ai',difficulty:Math.min(8,2+Math.floor(c.chapter*.75)),arch:enemyArch,color:COLORS[1]}];
  if(c.chapter===9){p.push({name:'Arauto do Vazio',type:'ai',difficulty:7,arch:'element',color:COLORS[3]});state.w=22;state.h=14}
  newBattle(p,{mode:'campaign',obstacles:true,campaign:true});
}
function campaignWin(){
  let c=campaignData();c.chapter++;c.wins++;c.xp+=90+c.chapter*24;c.pendingReward=c.chapter<10;profileAdd('campaignWins',c.chapter>=10?1:0);while(c.xp>=c.level*100){c.xp-=c.level*100;c.level++}storageSet('chaosLegendsCampaign',JSON.stringify(c));renderCampaign();showScreen('campaignScreen');campaignReward(c);
}
function campaignReward(c){
  if(c.chapter>=10){openModal(`<h2>ARQUIMAGO</h2><p>Concluíste os 10 capítulos da campanha.</p><p>O teu feiticeiro terminou no nível <b>${c.level}</b>.</p>`);return}
  const pool=[['hp','Vitalidade','+6 Vida máxima',6],['mana','Reserva Arcana','+6 Mana máxima',6],['power','Poder Mágico','+1 Poder',1],['def','Armadura Mística','+1 Defesa',1],['res','Resistência','+1 Resistência',1],['move','Passo Etéreo','+1 Movimento (máx. +2)',1]];
  const opts=[...pool].sort(()=>Math.random()-.5).slice(0,3);openModal(`<h2>RECOMPENSA DO CAPÍTULO</h2><p>Escolhe uma melhoria permanente.</p><div class="reward-grid">${opts.map(([k,n,d,v])=>`<button data-reward="${k}" data-value="${v}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`);
  $$('[data-reward]').forEach(b=>b.onclick=()=>{const k=b.dataset.reward,v=+b.dataset.value;c.bonuses=c.bonuses||{};if(k==='move'&&(c.bonuses.move||0)>=2){c.bonuses.mana=(c.bonuses.mana||0)+6}else c.bonuses[k]=(c.bonuses[k]||0)+v;c.pendingReward=false;storageSet('chaosLegendsCampaign',JSON.stringify(c));closeModal();renderCampaign();toast('Melhoria permanente adquirida.')});
}
function resetCampaign(){if(confirm('Reiniciar toda a campanha?')){storageRemove('chaosLegendsCampaign');renderCampaign()}}

function updateSoundButtons(){
  const x=soundOn?'🔊':'🔇';$('#soundBtn').textContent=x;$('#soundMenuBtn').textContent=x+' SOM';const b=$('#audioStartBtn');if(b){b.textContent=audioUnlocked&&soundOn?'♪ AMBIENTE ATIVO':'♪ ATIVAR AMBIENTE';b.classList.toggle('active',audioUnlocked&&soundOn)}
}
async function forceAudioStart(){
  soundOn=true;settings.sound=true;settings.ambient=true;settings.effects=true;saveSettings();ensureAudio();const was=audioUnlocked;
  // A reprodução da faixa é pedida imediatamente dentro do gesto do utilizador — essencial no Safari/iPhone.
  const trackAttempt=startAmbientTrack(false);const ok=await unlockAudio(false);if(ok){startAmbient(false);await trackAttempt.catch(()=>false);if(!was){activationChime();toast('Som ambiente ATIVO.')}}else toast('O iPhone bloqueou o áudio. Toca novamente em ATIVAR AMBIENTE.');updateSoundButtons();return ok
}
async function handleSoundButton(){if(!soundOn||!audioUnlocked){await forceAudioStart();return}setSoundEnabled(false);toast('Som desligado.');}
async function unlockAudio(notify=false){
  if(!soundOn)return false;if(!ensureAudio())return false;try{if(audioCtx?.state!=='running')await audioCtx.resume()}catch(e){}audioUnlocked=audioCtx?.state==='running';if(audioUnlocked&&settings.ambient!==false)startAmbient(false);if(audioUnlocked&&notify)activationChime();updateSoundButtons();return audioUnlocked;
}
function activationChime(){
  if(!audioCtx||audioCtx.state!=='running')return;const t=audioCtx.currentTime;
  // v3.4: confirmação sombria, sem o antigo acorde ascendente "feliz".
  [[98,0,.34,.075],[73.42,.11,.55,.065],[51.91,.24,.85,.052]].forEach(([f,d,len,vol])=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),flt=audioCtx.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(f,t+d);o.frequency.exponentialRampToValueAtTime(f*.82,t+d+len);flt.type='lowpass';flt.frequency.value=520;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(vol,t+d+.055);g.gain.exponentialRampToValueAtTime(.0001,t+d+len);o.connect(flt).connect(g).connect(masterGain);o.start(t+d);o.stop(t+d+len+.03)});
  noiseBurst(.42,.016,.04,230);
}
function ensureAudio(){
  if(!soundOn)return false;if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;audioCtx=new AC({latencyHint:'interactive'});masterGain=audioCtx.createGain();masterGain.gain.value=settings.volume??.86;masterGain.connect(audioCtx.destination);ambientGain=audioCtx.createGain();ambientGain.gain.value=0;ambientGain.connect(masterGain);ambientFilter=audioCtx.createBiquadFilter();ambientFilter.type='lowpass';ambientFilter.frequency.value=2200;ambientFilter.Q.value=.35;ambientFilter.connect(ambientGain)}return true;
}
function applyAudioSettings(){if(!soundOn){stopAmbient();return}if(!ensureAudio())return;if(masterGain)masterGain.gain.setTargetAtTime(settings.volume??.86,audioCtx.currentTime,.04);if(ambientAudio)ambientAudio.volume=clamp((settings.volume??.86)*.64,0,.84);unlockAudio(false).then(ok=>{if(ok&&settings.ambient!==false)startAmbient(true);else pauseAmbient();if(ok&&settings.effects!==false)sfx('menu')})}
function setSoundEnabled(on){soundOn=!!on;settings.sound=soundOn;saveSettings();updateSoundButtons();if(soundOn)forceAudioStart();else stopAmbient()}
function ambientProfile(){
  if(state.screen!=='gameScreen')return {key:'menu',root:164.81,tones:[1,1.5,2,2.5],filter:2300,noise:850,noiseQ:.45,noiseGain:.11,accent:[220,261.63,329.63,392,523.25],wave:['sine','triangle']};
  const p={
    ruins:{root:146.83,tones:[1,1.25,1.5,2],filter:1850,noise:720,noiseQ:.55,noiseGain:.13,accent:[196,220,293.66,349.23,440],wave:['triangle','sine']},
    ash:{root:110,tones:[1,1.5,2,2.25],filter:1250,noise:430,noiseQ:.7,noiseGain:.18,accent:[146.83,174.61,220,261.63,329.63],wave:['sawtooth','triangle']},
    forest:{root:130.81,tones:[1,1.5,2,3],filter:2650,noise:1280,noiseQ:.35,noiseGain:.12,accent:[261.63,329.63,392,493.88,659.25],wave:['sine','triangle']},
    frost:{root:164.81,tones:[1,1.25,2,3],filter:3400,noise:1850,noiseQ:.3,noiseGain:.10,accent:[329.63,392,493.88,659.25,783.99],wave:['sine','sine']}
  }[state.map]||null;return {...p,key:`${state.map}:${state.alignment>2?'chaos':state.alignment<-2?'law':'neutral'}`}
}
function clearAmbientNodes(){clearTimeout(ambientTimer);ambientTimer=null;if(ambientNodes.length){ambientNodes.forEach(n=>{try{if(n.stop)n.stop()}catch(e){};try{n.disconnect()}catch(e){}});ambientNodes=[]}ambientNoise=null}
function createAmbientNoise(profile){
  if(!audioCtx||ambientNoise)return;const seconds=5,len=Math.floor(audioCtx.sampleRate*seconds),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);let last=0;
  for(let i=0;i<len;i++){const white=Math.random()*2-1;last=last*.97+white*.03;d[i]=state.map==='ash'?(white*.18+last*.82):last*.72}const src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=buf;src.loop=true;f.type='bandpass';f.frequency.value=profile.noise;f.Q.value=profile.noiseQ;g.gain.value=profile.noiseGain;src.connect(f).connect(g).connect(ambientFilter);src.start();ambientNoise={src,f,g};ambientNodes.push(src,f,g);
}
function ambientTrackKey(){return state.screen==='gameScreen'?(state.map||'ruins'):'ruins'}
async function startAmbientTrack(force=false){
  if(!soundOn||settings.ambient===false||document.hidden)return false;const key=ambientTrackKey();
  if(ambientAudio&&ambientAudioKey===key&&!force){ambientAudio.volume=clamp((settings.volume??.86)*.64,0,.84);try{if(ambientAudio.paused)await ambientAudio.play();return true}catch(e){return false}}
  if(ambientAudio){try{ambientAudio.pause()}catch(e){}ambientAudio=null}
  const a=new Audio(`assets/audio/${key}.m4a?v=34`);a.loop=true;a.preload='auto';a.volume=clamp((settings.volume??.86)*.64,0,.84);ambientAudio=a;ambientAudioKey=key;
  // Começar num ponto diferente evita ouvir sempre os mesmos acontecimentos pela mesma ordem.
  a.addEventListener('loadedmetadata',()=>{try{if(Number.isFinite(a.duration)&&a.duration>35&&a.currentTime<1)a.currentTime=Math.random()*(a.duration*.72)}catch(e){}},{once:true});
  try{await a.play();return true}catch(e){return false}
}
function startAmbient(force=false){
  if(!soundOn||settings.ambient===false||document.hidden)return;
  // v3.4: long-form horror soundscape. No repeating musical chord bed.
  // The old repeating oscillator chord layer was deliberately removed.
  if(ambientGain&&audioCtx&&audioCtx.state==='running')ambientGain.gain.setTargetAtTime(0,audioCtx.currentTime,.25);
  clearAmbientNodes();ambientScene=`track:${ambientTrackKey()}`;startAmbientTrack(force);
}
function scheduleAmbientAccent(){clearTimeout(ambientTimer);if(!soundOn||settings.ambient===false||!audioUnlocked)return;ambientTimer=setTimeout(()=>{ambientAccent();scheduleAmbientAccent()},1800+Math.random()*4200)}
function ambientAccent(){
  if(!soundOn||settings.ambient===false||!audioCtx||audioCtx.state!=='running')return;const p=ambientProfile(),f=choice(p.accent)*(state.alignment>2?.96:state.alignment<-2?1.04:1),t=audioCtx.currentTime,d=state.map==='ash'?1.25:state.map==='frost'?2.7:2.05;
  [f,f*(state.map==='ruins'?1.25:1.5)].forEach((freq,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=p.wave[(i+1)%p.wave.length];o.frequency.setValueAtTime(freq,t+i*.05);o.frequency.exponentialRampToValueAtTime(freq*(state.map==='ash'?.72:.86),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(i?.035:.065,t+.08+i*.04);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ambientFilter);o.start(t+i*.05);o.stop(t+d+.05)});
  if(state.map==='ash'&&Math.random()<.7)noiseBurst(.12,.025,.05);if(state.map==='frost'&&Math.random()<.45){beep(f*2.5,.28,'sine',.025,.15);beep(f*3.2,.32,'sine',.018,.28)}if(state.map==='forest'&&Math.random()<.5){beep(f*2,.18,'sine',.018,.12)}
}
function pauseAmbient(){if(ambientGain&&audioCtx)ambientGain.gain.setTargetAtTime(0,audioCtx.currentTime,.2);if(ambientAudio){try{ambientAudio.pause()}catch(e){}}clearTimeout(ambientTimer);ambientTimer=null}
function stopAmbient(){clearAmbientNodes();ambientScene=null;if(ambientAudio){try{ambientAudio.pause()}catch(e){}ambientAudio=null;ambientAudioKey=null}if(ambientGain&&audioCtx)ambientGain.gain.setTargetAtTime(0,audioCtx.currentTime,.03);audioUnlocked=audioCtx?.state==='running'&&soundOn}
function syncAmbientForScreen(){if(!soundOn||settings.ambient===false)return;unlockAudio(false).then(ok=>{if(ok)startAmbient(true)})}
function beep(freq=300,d=.06,type='square',vol=.055,delay=0){if(!soundOn||settings.effects===false||!ensureAudio()||audioCtx.state!=='running')return;const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(Math.max(.0001,vol),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(masterGain);o.start(t);o.stop(t+d)}
function noiseBurst(d=.1,vol=.05,delay=0,center=820){if(!soundOn||settings.effects===false||!ensureAudio()||audioCtx.state!=='running')return;const len=Math.max(1,Math.floor(audioCtx.sampleRate*d)),buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);const src=audioCtx.createBufferSource(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter(),t=audioCtx.currentTime+delay;src.buffer=buf;f.type='bandpass';f.frequency.value=center;g.gain.value=vol;src.connect(f).connect(g).connect(masterGain);src.start(t)}
function spellSfxKey(sp){
  if(sp.kind==='summon'){const u=SUMMONS[sp.summon]||{};if(sp.id.includes('dragon'))return'summon_dragon';if(['skeleton','zombie','wraith','vampire','bone_dragon'].includes(sp.summon))return'undead';if(['fire_elemental','ice_elemental','storm_elemental','golem'].includes(sp.summon))return'elemental';return'summon_beast'}
  if(['heal','areaHeal','cleanse','manaGift'].includes(sp.kind))return'heal';if(sp.kind==='teleport'||sp.kind==='swap')return'teleport';if(sp.kind==='raiseDead'||sp.kind==='resurrect')return'undead';if(sp.kind==='disbelieve'||sp.kind==='dispel'||sp.kind==='purge')return'dispel';if(['fireWall'].includes(sp.kind)||['fireball','meteor','flame_wave','lava_burst'].includes(sp.id))return'fire';if(['chain'].includes(sp.kind)||['lightning','chain_lightning'].includes(sp.id))return'lightning';if(sp.id.includes('ice')||sp.id.includes('frost')||sp.id==='blizzard')return'ice';if(sp.id.includes('poison')||sp.id.includes('venom'))return'poison';if(sp.align>0)return'chaos';if(sp.align<0)return'law';return'spell'}

const SFX_FILE_MAP={menu:'draw',move:'move',attack:'attack',spell:'spell',summon_beast:'summon_beast',summon_dragon:'summon_dragon',elemental:'spell',heal:'heal',teleport:'teleport',undead:'undead',dispel:'spell',fire:'fire',lightning:'lightning',ice:'ice',poison:'spell',chaos:'spell',law:'spell',power:'spell',fail:'attack',death:'death',turn:'turn',win:'draw',trap:'attack',draw:'draw'};
const sfxVoices=[];
function playSfxFile(k){
  if(!soundOn||settings.effects===false)return false;const file=SFX_FILE_MAP[k]||'spell';
  try{const a=new Audio(`assets/audio/sfx/${file}.m4a?v=34`);a.preload='auto';a.volume=clamp((settings.volume??.86)*.72,0,.92);sfxVoices.push(a);while(sfxVoices.length>10){const old=sfxVoices.shift();try{old.pause()}catch(e){}}a.addEventListener('ended',()=>{const i=sfxVoices.indexOf(a);if(i>=0)sfxVoices.splice(i,1)},{once:true});a.play().catch(()=>{});return true}catch(e){return false}
}
function sfx(k){
  if(!soundOn||settings.effects===false)return;playSfxFile(k);unlockAudio();const jitter=()=>.94+Math.random()*.12;
  // WebAudio layer is now only a very quiet fallback/accent, not the main sound.
  const originalVolume=settings.volume;
  const variants={
    menu:[[[330,.055],[440,.075]],[[294,.06],[392,.09]]],move:[[[175,.045]],[[210,.04]]],attack:[[[145,.06],[88,.11]],[[180,.05],[105,.12]]],spell:[[[392,.07],[587,.10],[784,.13]],[[349,.08],[523,.11],[698,.15]]],
    summon_beast:[[[150,.11],[225,.13],[300,.17]],[[132,.12],[198,.15],[264,.19]]],summon_dragon:[[[73,.16],[110,.18],[220,.24]],[[82,.15],[123,.19],[246,.25]]],elemental:[[[260,.08],[520,.13],[390,.16]],[[310,.08],[620,.12],[465,.16]]],
    heal:[[[392,.08],[523,.11],[659,.17]],[[440,.07],[554,.11],[740,.18]]],teleport:[[[240,.05],[420,.09],[840,.16]],[[300,.05],[510,.09],[920,.15]]],undead:[[[105,.12],[78,.16],[156,.21]],[[118,.11],[88,.17],[176,.22]]],
    dispel:[[[760,.055],[520,.09],[290,.13]],[[880,.05],[590,.08],[330,.14]]],fire:[[[180,.07],[280,.10],[420,.15]],[[220,.06],[330,.10],[495,.15]]],lightning:[[[920,.04],[390,.065],[1120,.09]],[[780,.045],[520,.065],[1040,.1]]],ice:[[[740,.06],[990,.12],[1320,.18]],[[660,.06],[880,.11],[1175,.18]]],poison:[[[170,.09],[210,.12],[155,.16]],[[190,.08],[235,.12],[145,.18]]],
    chaos:[[[196,.09],[233,.11],[185,.16]],[[174,.08],[261,.12],[207,.17]]],law:[[[392,.08],[493,.11],[587,.16]],[[440,.07],[554,.11],[659,.17]]],power:[[[392,.08],[587,.1],[784,.15]],[[330,.08],[660,.11],[990,.16]]],fail:[[[125,.1],[92,.15]],[[150,.08],[105,.16]]],death:[[[145,.08],[96,.12],[58,.22]],[[130,.08],[82,.12],[52,.24]]],turn:[[[262,.06],[330,.08]],[[294,.06],[370,.08]]],win:[[[523,.09],[659,.09],[784,.12],[1046,.2]]],trap:[[[180,.06],[120,.12]],[[220,.05],[135,.13]]],draw:[[[294,.06],[392,.08],[523,.12]],[[330,.06],[440,.08],[587,.12]]]
  };const opts=variants[k]||variants.spell,seq=choice(opts);seq.forEach(([f,d],i)=>beep(f*jitter(),d,['spell','summon_beast','elemental','heal','teleport','power','win','dispel','draw','ice','law'].includes(k)?'sine':k==='summon_dragon'?'sawtooth':'square',.018,i*.055));
  if(['attack','death','trap','fire','lightning','summon_dragon'].includes(k))noiseBurst(k==='death'?.2:k==='summon_dragon'?.22:.09,k==='summon_dragon'?.018:.012,.02,k==='fire'?520:k==='summon_dragon'?240:820);if(settings.haptics&&navigator.vibrate&&['attack','spell','summon_beast','summon_dragon','elemental','power','death','fire','lightning'].includes(k))navigator.vibrate(k==='death'?70:k==='summon_dragon'?55:25)
}


init();


/* === v3.2 ARENA REBUILD — APPROVED VISUAL PASS === */
function drawBackdrop(w,h,t=0){
  const p=mapVisual();
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,p.bg1);g.addColorStop(.46,p.bg2);g.addColorStop(1,'#010203');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const horizon=Math.min(h*.43,390);
  if(arenaImg.complete&&arenaImg.naturalWidth){
    ctx.save();ctx.globalAlpha=state.map==='ruins'?.98:.80;
    ctx.filter=state.map==='forest'?'hue-rotate(48deg) saturate(.78) brightness(.78) contrast(1.1)':state.map==='frost'?'hue-rotate(165deg) saturate(.82) brightness(.86) contrast(1.08)':state.map==='ash'?'hue-rotate(-14deg) saturate(1.35) brightness(.82) contrast(1.12)':'brightness(.86) saturate(1.12) contrast(1.1)';
    ctx.drawImage(arenaImg,0,0,arenaImg.naturalWidth,arenaImg.naturalHeight,0,0,w,horizon);ctx.filter='none';ctx.restore();
  }
  // Deep atmospheric fade between panorama and arena floor.
  const fade=ctx.createLinearGradient(0,horizon*.55,0,horizon+110);fade.addColorStop(0,'#00000000');fade.addColorStop(.72,p.bg2+'c8');fade.addColorStop(1,p.bg2);ctx.fillStyle=fade;ctx.fillRect(0,horizon*.48,w,horizon*.78);
  drawArenaScenery(w,h,t,p);
  // side cliffs / foreground frame like the approved concept
  ctx.save();
  const edge=Math.max(70,w*.075),floorTop=Math.max(h*.24,perspTopY-36);
  for(const side of [-1,1]){
    const x=side<0?0:w-edge;
    const cliff=ctx.createLinearGradient(side<0?0:w,0,side<0?edge:w-edge,0);cliff.addColorStop(0,'#020304f8');cliff.addColorStop(1,'#101016cc');ctx.fillStyle=cliff;
    ctx.beginPath(); if(side<0){ctx.moveTo(0,floorTop-45);ctx.lineTo(edge*.92,floorTop+20);ctx.lineTo(edge*.72,h);ctx.lineTo(0,h)}else{ctx.moveTo(w,floorTop-45);ctx.lineTo(w-edge*.92,floorTop+20);ctx.lineTo(w-edge*.72,h);ctx.lineTo(w,h)}ctx.closePath();ctx.fill();
    for(let i=0;i<12;i++){const xx=side<0?tileHash(i,900)*edge:w-tileHash(i,900)*edge,yy=floorTop+tileHash(i,901)*(h-floorTop),rr=8+tileHash(i,902)*22;ctx.fillStyle=i%3===0?'#353038':'#1b1b20';ctx.beginPath();ctx.ellipse(xx,yy,rr,rr*.55,tileHash(i,903)*2,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore();
  const vign=ctx.createRadialGradient(w*.5,h*.50,Math.min(w,h)*.22,w*.5,h*.52,Math.max(w,h)*.72);vign.addColorStop(0,'#00000000');vign.addColorStop(1,'#000000d9');ctx.fillStyle=vign;ctx.fillRect(0,0,w,h);
  // drifting arcane light, deliberately restrained
  ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<10;i++){const x=(tileHash(i,3)*w+t*.002*(i%3+1))%(w+160)-80,y=h*.14+tileHash(i,7)*h*.72,r=22+tileHash(i,8)*66;const q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,p.a+'24');q.addColorStop(1,'#00000000');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}ctx.restore();
}
function drawArenaScenery(w,h,t,p){
  ctx.save();const floorTop=Math.max(h*.24,perspTopY-28),torchY=floorTop+18;
  // monumental braziers at the arena shoulders
  for(const side of [-1,1]){const x=side<0?w*.115:w*.885;ctx.shadowColor='#000';ctx.shadowBlur=22;ctx.fillStyle='#211d20';ctx.fillRect(x-21,torchY-8,42,116);ctx.fillStyle='#574841';ctx.fillRect(x-28,torchY-13,56,14);ctx.fillRect(x-24,torchY+90,48,15);ctx.globalCompositeOperation='screen';const flame=state.map==='frost'?'#79dfff':side<0?'#4b9dff':'#ff552f';ctx.shadowColor=flame;ctx.shadowBlur=28;for(let i=0;i<3;i++){ctx.fillStyle=i===2?'#fff0a0':flame;ctx.beginPath();ctx.moveTo(x-10+i*8,torchY-12);ctx.quadraticCurveTo(x+6+i*3,torchY-48-(i%2)*9,x+i*3,torchY-68+i*8);ctx.quadraticCurveTo(x-12+i*5,torchY-38,x-10+i*8,torchY-12);ctx.fill()}ctx.globalCompositeOperation='source-over'}
  // map-specific scenery outside the playable floor
  if(state.map==='forest'){for(let i=0;i<9;i++){const side=i%2?-1:1,x=side<0?w*(.025+.018*(i%4)):w*(.975-.018*(i%4)),y=floorTop+45+tileHash(i,811)*(h-floorTop-70);drawTree(x,y,p,1.45+tileHash(i,812)*.55)}}
  if(state.map==='frost'){for(let i=0;i<8;i++){const side=i%2?-1:1,x=side<0?w*(.025+.025*(i%4)):w*(.975-.025*(i%4)),y=floorTop+55+tileHash(i,821)*(h-floorTop-80);drawCrystal(x,y,p,1.8)}}
  if(state.map==='ash'){ctx.globalCompositeOperation='screen';for(let i=0;i<10;i++){const x=i%2?w*(.02+.025*(i%5)):w*(.98-.025*(i%5)),y=floorTop+60+tileHash(i,831)*(h-floorTop-80);const q=ctx.createRadialGradient(x,y,0,x,y,34);q.addColorStop(0,'#ff522c88');q.addColorStop(1,'#00000000');ctx.fillStyle=q;ctx.beginPath();ctx.arc(x,y,34,0,Math.PI*2);ctx.fill()}ctx.globalCompositeOperation='source-over'}
  ctx.restore();
}
function drawPerspectiveTexture(tex,tl,tr,br,bl){
  if(!(tex&&tex.complete&&tex.naturalWidth))return false;
  const strips=90,sh=tex.naturalHeight/strips;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  for(let i=0;i<strips;i++){
    const t0=i/strips,t1=(i+1)/strips;
    const lx0=tl.x+(bl.x-tl.x)*t0,rx0=tr.x+(br.x-tr.x)*t0,y0=tl.y+(bl.y-tl.y)*t0;
    const lx1=tl.x+(bl.x-tl.x)*t1,rx1=tr.x+(br.x-tr.x)*t1,y1=tl.y+(bl.y-tl.y)*t1;
    const dx=Math.min(lx0,lx1),dw=Math.max(rx0,rx1)-dx,dh=Math.max(1.5,y1-y0+1);
    ctx.drawImage(tex,0,i*sh,tex.naturalWidth,sh+1,dx,y0,dw,dh);
  }
  ctx.restore();return true;
}
function drawBoard(t=0){
  const p=mapVisual(),tl=projectGridPoint(0,0),tr=projectGridPoint(state.w,0),br=projectGridPoint(state.w,state.h),bl=projectGridPoint(0,state.h),depth=Math.max(12,isoTileH*.56),boardPoly=[[tl.x,tl.y],[tr.x,tr.y],[br.x,br.y],[bl.x,bl.y]];
  // cinematic platform shadow
  ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=55;pathPoly(boardPoly);ctx.fillStyle='#060607';ctx.fill();ctx.restore();
  const tex=floorMapImgs[state.map]||floorTextureImg;
  ctx.save();pathPoly(boardPoly);ctx.clip();
  if(tex.complete&&tex.naturalWidth){ctx.globalAlpha=1;ctx.filter='contrast(1.26) saturate(1.20) brightness(.96)';drawPerspectiveTexture(tex,tl,tr,br,bl);ctx.filter='none'}else{const g=ctx.createLinearGradient(0,tl.y,0,bl.y);g.addColorStop(0,shade(p.floor1,.95));g.addColorStop(1,shade(p.floor2,.72));ctx.fillStyle=g;ctx.fillRect(Math.min(tl.x,bl.x),tl.y,Math.max(tr.x,br.x)-Math.min(tl.x,bl.x),bl.y-tl.y)}
  // localized light pools and ambient tint, rather than grey veil
  ctx.globalCompositeOperation='screen';for(let i=0;i<8;i++){const c=isoCenter(Math.floor(tileHash(i,610)*state.w),Math.floor(tileHash(i,611)*state.h)),r=55+tileHash(i,612)*95;const q=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,r);q.addColorStop(0,(state.map==='ash'?'#ff5828':state.map==='forest'?'#4aaf72':state.map==='frost'?'#71ceff':p.a)+'20');q.addColorStop(1,'#00000000');ctx.fillStyle=q;ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);ctx.fill()}ctx.globalCompositeOperation='source-over';ctx.restore();
  // thick stone platform front/sides
  ctx.save();pathPoly([[bl.x,bl.y],[br.x,br.y],[br.x,br.y+depth],[bl.x,bl.y+depth]]);let fg=ctx.createLinearGradient(0,bl.y,0,bl.y+depth);fg.addColorStop(0,'#3c3533');fg.addColorStop(1,'#0a090b');ctx.fillStyle=fg;ctx.fill();pathPoly([[tr.x,tr.y],[br.x,br.y],[br.x,br.y+depth],[tr.x,tr.y+depth*.22]]);ctx.fillStyle='#181316';ctx.fill();ctx.restore();
  // grid and actual terrain
  for(let y=0;y<state.h;y++)for(let x=0;x<state.w;x++)drawIsoTile(x,y,state.terrain[y][x],p,t);
  drawArenaFloorDetails(t,p);
  ctx.save();pathPoly(boardPoly);ctx.strokeStyle='#d5a94a99';ctx.lineWidth=Math.max(1.4,isoTileW*.025);ctx.shadowColor='#d5a94a';ctx.shadowBlur=14;ctx.stroke();ctx.restore();
}
function drawArenaFloorDetails(t,p){
  ctx.save();
  const count=Math.min(62,Math.floor(state.w*state.h*.20));
  for(let i=0;i<count;i++){
    const x=Math.floor(tileHash(i,301)*state.w),y=Math.floor(tileHash(i,302)*state.h);if(!state.terrain[y]||state.terrain[y][x]?.type!=='floor')continue;const c=isoCenter(x,y),sc=perspectiveScale(y),kind=i%6;ctx.globalAlpha=.34;
    if(kind===0){ctx.strokeStyle=state.map==='frost'?'#d6f5ff66':'#b8a68f55';ctx.lineWidth=Math.max(.8,isoTileW*.013);ctx.beginPath();ctx.moveTo(c.x-isoTileW*.14*sc,c.y);ctx.lineTo(c.x-isoTileW*.02*sc,c.y+isoTileH*.12*sc);ctx.lineTo(c.x+isoTileW*.14*sc,c.y-isoTileH*.05*sc);ctx.stroke()}
    else if(kind===1||kind===4){ctx.fillStyle=state.map==='forest'?'#486a42':'#554b43';for(let n=0;n<3;n++){ctx.beginPath();ctx.ellipse(c.x+(n-1)*isoTileW*.05*sc,c.y+isoTileH*.05*sc,Math.max(1.8,isoTileW*.025*sc),Math.max(1.1,isoTileH*.045*sc),.3,0,Math.PI*2);ctx.fill()}}
    else if(kind===2&&state.map==='ash'){ctx.globalCompositeOperation='screen';ctx.strokeStyle='#ff642c77';ctx.shadowColor='#ff3514';ctx.shadowBlur=7;ctx.beginPath();ctx.moveTo(c.x-isoTileW*.13*sc,c.y);ctx.lineTo(c.x+isoTileW*.15*sc,c.y+isoTileH*.05*sc);ctx.stroke();ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over'}
    else if(kind===3&&state.map==='forest'){ctx.fillStyle='#659457';for(let n=0;n<2;n++){ctx.beginPath();ctx.ellipse(c.x+(n-.5)*isoTileW*.07,c.y,isoTileW*.028*sc,isoTileH*.10*sc,.6,0,Math.PI*2);ctx.fill()}}
    else if(kind===5&&state.map==='ruins'){ctx.fillStyle='#8b7767';ctx.fillRect(c.x-isoTileW*.08*sc,c.y-isoTileH*.05*sc,isoTileW*.16*sc,isoTileH*.09*sc)}
  }
  ctx.restore();
}
function drawIsoTile(x,y,tile,p,t){
  const poly=isoPoly(x,y),c=isoCenter(x,y),sc=perspectiveScale(y);let overlay='#00000000';
  if(tile.type==='lava')overlay='#b83918a8';else if(tile.type==='ice')overlay='#52a6d699';else if(tile.type==='tree')overlay='#19482020';else if(tile.type==='rock')overlay='#07080a20';else if(tile.type==='wall')overlay='#2c211d35';
  if(overlay!=='#00000000'){pathPoly(poly);ctx.fillStyle=overlay;ctx.fill()}
  // tactical grid is intentionally subtle until a tile is highlighted
  pathPoly(poly);ctx.strokeStyle=((x%4===0||y%4===0)?'#e8d8b418':'#ffffff07');ctx.lineWidth=Math.max(.45,isoTileW*.007);ctx.stroke();
  drawIsoTexture(x,y,tile,p,t,c);drawTerrainObject(x,y,tile,p,t,c,sc*1.28);
}
function drawRock(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=18;ctx.fillStyle='#050608b0';ctx.beginPath();ctx.ellipse(x,y+h*.16,w*.33,h*.18,0,0,Math.PI*2);ctx.fill();for(let i=0;i<4;i++){const dx=(i-1.5)*w*.095,hh=h*(.44+tileHash(i,730)*.50),ww=w*(.12+tileHash(i,731)*.07),g=ctx.createLinearGradient(x+dx,y-hh,x+dx+ww,y);g.addColorStop(0,state.map==='frost'?'#9eb3c2':'#817b78');g.addColorStop(.4,state.map==='frost'?'#526477':'#4a484b');g.addColorStop(1,'#18191d');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+dx-ww,y);ctx.lineTo(x+dx-ww*.55,y-hh*.48);ctx.lineTo(x+dx,y-hh);ctx.lineTo(x+dx+ww*.7,y-hh*.32);ctx.lineTo(x+dx+ww,y);ctx.closePath();ctx.fill()}ctx.restore()}
function drawTree(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=18;ctx.fillStyle='#23160e';ctx.beginPath();ctx.moveTo(x-w*.05,y);ctx.lineTo(x-w*.025,y-h*.92);ctx.lineTo(x+w*.04,y-h*.92);ctx.lineTo(x+w*.06,y);ctx.closePath();ctx.fill();for(let i=0;i<7;i++){const ang=i*2.1,dx=Math.cos(ang)*w*(.10+.03*(i%2)),dy=-h*(.70+.13*(i%3))+Math.sin(ang)*h*.05,r=w*(.14+.025*(i%3)),g=ctx.createRadialGradient(x+dx-r*.25,y+dy-r*.15,2,x+dx,y+dy,r);g.addColorStop(0,state.map==='forest'?'#75a169':'#506750');g.addColorStop(.55,state.map==='forest'?'#29452d':'#28362b');g.addColorStop(1,'#0a140d');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,Math.PI*2);ctx.fill()}ctx.restore()}
function drawWall(x,y,p,sc=1){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=14;for(let row=0;row<3;row++)for(let col=0;col<3;col++){const bw=w*.25,bh=h*.24,xx=x-w*.38+col*bw+(row%2?bw*.08:0),yy=y-h*(.18+row*.22);const g=ctx.createLinearGradient(xx,yy-bh,xx,yy);g.addColorStop(0,'#9b8877');g.addColorStop(1,'#3c3431');ctx.fillStyle=g;ctx.fillRect(xx,yy-bh,bw*.92,bh*.9);ctx.strokeStyle='#d6bea13a';ctx.strokeRect(xx,yy-bh,bw*.92,bh*.9)}ctx.restore()}
function drawUnit(u){
  const p=isoCenter(u.x,u.y),owner=state.players[u.owner],selected=state.selectedUnit===u.id,ti=tokenImage(u),sc=perspectiveScale(u.y),size=isoTileW*sc*(u.kind==='wizard'?1.60:(u.rarity==='legendary'?2.02:1.55));ctx.save();
  // luminous faction base, like the approved concept
  ctx.globalCompositeOperation='screen';const aura=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,isoTileW*.52*sc);aura.addColorStop(0,(owner?.color||'#fff')+'66');aura.addColorStop(1,'#00000000');ctx.fillStyle=aura;ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.12*sc,isoTileW*.48*sc,isoTileH*.28*sc,0,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation='source-over';
  ctx.shadowColor=selected?'#f6d982':owner?.color||'#fff';ctx.shadowBlur=selected?30:16;ctx.fillStyle='#020304c8';ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.17*sc,isoTileW*.36*sc,isoTileH*.18*sc,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=selected?'#f6d982':owner?.color||'#fff';ctx.lineWidth=selected?3:2;ctx.stroke();ctx.shadowBlur=0;
  const top=p.y-size*.66;
  if(ti?.complete&&ti.naturalWidth){ctx.save();if(isUndead(u))ctx.filter='grayscale(.82) sepia(.38) hue-rotate(70deg) saturate(1.55) brightness(.82)';else if(u.illusion)ctx.filter='hue-rotate(235deg) saturate(1.35) brightness(1.14)';ctx.globalAlpha=.99;let sy=0,sh=ti.naturalHeight;if(/dragon/i.test(u.name)&&ti.naturalHeight>100){sy=Math.floor(ti.naturalHeight*.08);sh=Math.floor(ti.naturalHeight*.82)}ctx.drawImage(ti,0,sy,ti.naturalWidth,sh,p.x-size*.46,top,size*.92,size*.92);ctx.filter='none';ctx.restore()}else{ctx.font=`${Math.max(22,size*.52)}px system-ui,Apple Color Emoji,Segoe UI Emoji`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(u.icon||'◆',p.x,p.y-size*.20)}
  if(u.illusion){ctx.save();ctx.strokeStyle='#d89cff';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.17*sc,isoTileW*.42*sc,isoTileH*.23*sc,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
  if(isUndead(u)){ctx.fillStyle='#8cffaa';ctx.font=`bold ${Math.max(11,isoTileW*.19*sc)}px system-ui`;ctx.textAlign='center';ctx.fillText('☠',p.x+isoTileW*.31*sc,p.y-isoTileH*.60*sc)}
  const hp=clamp(u.hp/u.maxHp,0,1),bw=isoTileW*.86*sc,bh=Math.max(5,isoTileW*.058*sc),bx=p.x-bw/2,by=p.y+isoTileH*.31*sc;ctx.fillStyle='#030406';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=hp>.45?'#55da77':hp>.2?'#ffc857':'#ef5350';ctx.fillRect(bx,by,bw*hp,bh);ctx.strokeStyle='#ffffff66';ctx.lineWidth=.8;ctx.strokeRect(bx,by,bw,bh);
  if((selected||u.kind==='wizard')&&isoTileW>25){ctx.font=`700 ${Math.max(11,isoTileW*.17*sc)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff4d0';ctx.shadowColor='#000';ctx.shadowBlur=7;ctx.fillText(u.name,p.x,top-5)}ctx.restore();
}

/* === v3.2 creature integration pass: remove square-card look === */
function drawUnit(u){
  const p=isoCenter(u.x,u.y),owner=state.players[u.owner],selected=state.selectedUnit===u.id,ti=tokenImage(u),sc=perspectiveScale(u.y),isLegend=u.rarity==='legendary';
  const dia=isoTileW*sc*(u.kind==='wizard'?1.32:(isLegend?1.72:1.34));
  ctx.save();
  // ground shadow + faction rune
  ctx.fillStyle='#000000b8';ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.18*sc,isoTileW*.38*sc,isoTileH*.19*sc,0,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle=selected?'#ffe18b':(owner?.color||'#fff');ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=selected?24:14;ctx.globalAlpha=selected?.95:.66;ctx.lineWidth=selected?3:1.8;ctx.beginPath();ctx.ellipse(p.x,p.y+isoTileH*.14*sc,isoTileW*.42*sc,isoTileH*.23*sc,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  const cx=p.x,cy=p.y-dia*.34;
  if(ti?.complete&&ti.naturalWidth){
    ctx.save();
    // vignetted medallion crop: no more visible square card edges/text strips
    ctx.beginPath();ctx.ellipse(cx,cy,dia*.43,dia*.47,0,0,Math.PI*2);ctx.clip();
    if(isUndead(u))ctx.filter='grayscale(.82) sepia(.38) hue-rotate(70deg) saturate(1.55) brightness(.82)';else if(u.illusion)ctx.filter='hue-rotate(235deg) saturate(1.35) brightness(1.14)';
    let sy=0,sh=ti.naturalHeight;
    if(/dragon|phoenix/i.test(u.name)){sy=Math.floor(ti.naturalHeight*.10);sh=Math.floor(ti.naturalHeight*.76)}
    ctx.drawImage(ti,0,sy,ti.naturalWidth,sh,cx-dia*.50,cy-dia*.50,dia,dia);
    ctx.filter='none';ctx.restore();
    ctx.save();ctx.strokeStyle=selected?'#f8d26a':(owner?.color||'#ddd');ctx.lineWidth=selected?3:1.5;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=10;ctx.beginPath();ctx.ellipse(cx,cy,dia*.43,dia*.47,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }else{
    ctx.font=`${Math.max(24,dia*.52)}px system-ui,Apple Color Emoji,Segoe UI Emoji`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(u.icon||'◆',cx,cy);
  }
  if(u.illusion){ctx.save();ctx.strokeStyle='#d89cff';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy,dia*.48,dia*.52,0,0,Math.PI*2);ctx.stroke();ctx.restore()}
  if(isUndead(u)){ctx.fillStyle='#8cffaa';ctx.font=`bold ${Math.max(11,isoTileW*.19*sc)}px system-ui`;ctx.textAlign='center';ctx.fillText('☠',cx+dia*.37,cy-dia*.31)}
  const hp=clamp(u.hp/u.maxHp,0,1),bw=isoTileW*.92*sc,bh=Math.max(5,isoTileW*.058*sc),bx=p.x-bw/2,by=p.y+isoTileH*.32*sc;ctx.fillStyle='#020304';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle=hp>.45?'#55da77':hp>.2?'#ffc857':'#ef5350';ctx.fillRect(bx,by,bw*hp,bh);ctx.strokeStyle='#ffffff77';ctx.lineWidth=.8;ctx.strokeRect(bx,by,bw,bh);
  if((selected||u.kind==='wizard')&&isoTileW>25){ctx.font=`700 ${Math.max(11,isoTileW*.17*sc)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff4d0';ctx.shadowColor='#000';ctx.shadowBlur=7;ctx.fillText(u.name,p.x,cy-dia*.52)}ctx.restore();
}

function drawTree(x,y,p,sc=1){
  // Same terrain semantic, different art per map.
  if(state.map==='ruins'){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=16;ctx.fillStyle='#3d3938';ctx.beginPath();ctx.ellipse(x,y+h*.08,w*.18,h*.10,0,0,Math.PI*2);ctx.fill();const g=ctx.createLinearGradient(x,y-h*.8,x,y);g.addColorStop(0,'#80756d');g.addColorStop(1,'#302d2d');ctx.fillStyle=g;ctx.fillRect(x-w*.08,y-h*.72,w*.16,h*.72);ctx.fillStyle='#958477';ctx.fillRect(x-w*.13,y-h*.72,w*.26,h*.10);ctx.strokeStyle='#99a36b66';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+w*.02,y-h*.55);ctx.quadraticCurveTo(x+w*.16,y-h*.32,x+w*.04,y-h*.12);ctx.stroke();ctx.restore();return}
  if(state.map==='ash'){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.strokeStyle='#25130d';ctx.lineCap='round';ctx.lineWidth=Math.max(3,w*.07);ctx.shadowColor='#ff3b12';ctx.shadowBlur=7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-w*.02,y-h*.72);ctx.moveTo(x,y-h*.42);ctx.lineTo(x-w*.22,y-h*.60);ctx.moveTo(x-w*.01,y-h*.48);ctx.lineTo(x+w*.18,y-h*.68);ctx.stroke();ctx.restore();return}
  if(state.map==='frost'){ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#78dfff';ctx.shadowBlur=12;for(let i=0;i<3;i++){ctx.fillStyle=i===1?'#8fd8e7':'#315d68';ctx.beginPath();ctx.moveTo(x,y-h*(.92-i*.17));ctx.lineTo(x-w*(.24-i*.04),y-h*(.30+i*.10));ctx.lineTo(x+w*(.24-i*.04),y-h*(.30+i*.10));ctx.closePath();ctx.fill()}ctx.fillStyle='#3e5255';ctx.fillRect(x-w*.035,y-h*.34,w*.07,h*.36);ctx.restore();return}
  // forest
  ctx.save();const w=isoTileW*sc,h=isoTileH*sc;ctx.shadowColor='#000';ctx.shadowBlur=18;ctx.fillStyle='#23160e';ctx.fillRect(x-w*.035,y-h*.88,w*.07,h*.88);for(let i=0;i<8;i++){const ang=i*2.17,dx=Math.cos(ang)*w*(.11+.025*(i%2)),dy=-h*(.72+.12*(i%3))+Math.sin(ang)*h*.05,r=w*(.15+.025*(i%3)),g=ctx.createRadialGradient(x+dx-r*.25,y+dy-r*.15,2,x+dx,y+dy,r);g.addColorStop(0,'#81ad73');g.addColorStop(.55,'#315138');g.addColorStop(1,'#0b170f');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,Math.PI*2);ctx.fill()}ctx.restore();
}
