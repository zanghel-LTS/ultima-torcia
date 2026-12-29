// All dungeon content: monsters, items, places, floors, numbers. No rules, no screen code, no words.
// A future "your files are the dungeon" version replaces this object and nothing else.
const Content = {
  size: 12,
  hero: { hp: 30, hpPerLevel: 4, healPerLevel: 6, bag: 10, focus: 3, dodge: 0.03, fleeBonus: 0.05,
    stats: { might: 0, guard: 0, swift: 1 }, start: [['potion', 2]], worn: { weapon: 'knife', armour: 'cloak', charm: null } },
  xp: n => 12 + 10 * (n - 1),        // experience needed to go from level n to n + 1
  crown: 500,
  // The torch is a mood, not a countdown: 5 flames, each lasting 80 steps. When it is out, shadows come.
  torch: { max: 400, flame: 80, sight: [[161, 6], [1, 5], [0, 3]], shadowEvery: 14, shadows: 2 },
  wander: { every: 80, cap: 7 },     // a new monster drifts in every so many steps

  // speed: squares per turn. flee: chance to get away. grow: extra health / damage per floor.
  // Moves: dmg; hits (how many blows); burn (torch); steal; guard (your hits count half); heal; numb (focus lost); breakAt (hit this hard to cancel the next move)
  monsters: {
    moth:     { hp: 10, grow: [4, 5.8], xp: 4, speed: 1.5, flee: .35, loot: 0, first: 'dust',
      moves: { dust: { dmg: 4, burn: 20 }, flutter: { dmg: 0, guard: true } }, next: { dust: [['dust', .6], ['flutter', .4]], flutter: [['dust', 1]] } },
    thief:    { hp: 13, grow: [6, 5.8], xp: 6, speed: 1, flee: .8, loot: 4, first: 'lurk',
      moves: { lurk: { dmg: 0 }, grab: { dmg: 5, steal: .4 } }, next: { lurk: [['grab', 1]], grab: [['lurk', .5], ['grab', .5]] } },
    strider:  { hp: 14, grow: [6, 4.8], xp: 7, speed: 1.5, flee: .3, loot: 3, first: 'crouch',
      moves: { crouch: { dmg: 0 }, peck: { dmg: 4, hits: 2 }, kick: { dmg: 6 } }, next: { crouch: [['peck', 1]], peck: [['crouch', .5], ['kick', .5]], kick: [['crouch', 1]] } },
    colossus: { hp: 24, grow: [8, 4.8], xp: 10, speed: .5, flee: .95, loot: 6, first: 'windup',
      moves: { windup: { dmg: 0 }, smash: { dmg: 14 }, jab: { dmg: 6 } }, next: { windup: [['smash', 1]], smash: [['windup', .7], ['jab', .3]], jab: [['windup', 1]] } },
    medusa:   { hp: 15, grow: [6, 5.8], xp: 7, speed: .5, flee: .9, loot: 3, first: 'sting',
      moves: { sting: { dmg: 4, numb: 1 }, mend: { dmg: 0, heal: 5 } }, next: { sting: [['sting', .6], ['mend', .4]], mend: [['sting', 1]] } },
    eye:      { hp: 19, grow: [6, 5.8], xp: 9, speed: .5, flee: .8, loot: 5, first: 'gather',
      moves: { gather: { dmg: 0, breakAt: 6 }, beam: { dmg: 15 }, blink: { dmg: 5 } }, next: { gather: [['beam', 1]], beam: [['blink', .6], ['gather', .4]], blink: [['gather', 1]] } },
    guardian: { hp: 26, grow: [10, 5.8], xp: 14, speed: 0, flee: 1, loot: 0, first: 'shield', still: true,
      moves: { shield: { dmg: 0, guard: true }, strike: { dmg: 8 } }, next: { shield: [['strike', 1]], strike: [['shield', .5], ['strike', .5]] } },
    shadow:   { hp: 13, grow: [6, 5.8], xp: 3, speed: 1, flee: .5, loot: 0, first: 'claw',
      moves: { claw: { dmg: 6 }, fade: { dmg: 0, guard: true } }, next: { claw: [['claw', .6], ['fade', .4]], fade: [['claw', 1]] } },
    king:     { hp: 120, grow: [0, 0], xp: 40, speed: 0, flee: 1, loot: 40, first: 'hum', still: true,
      moves: { hum: { dmg: 0, breakAt: 9 }, wave: { dmg: 26 }, hand: { dmg: 14 }, veil: { dmg: 0, guard: true, heal: 4 } },
      next: { hum: [['wave', 1]], wave: [['hand', .6], ['veil', .4]], hand: [['hum', .5], ['hand', .3], ['veil', .2]], veil: [['hand', .5], ['hum', .5]] } }
  },

  // where: 'fight' only in a fight, 'walk' only outside, 'any' both. slot: can be worn.
  items: {
    // price: what a merchant asks. Merchants pay a third of it.
    potion:  { price: 24, where: 'any', heal: 16 },
    oil:     { price: 18, where: 'any', torch: 160 },
    fire:    { price: 21, where: 'fight', dmg: 12 },
    smoke:   { price: 18, where: 'fight', vanish: true },
    scroll:  { price: 15, where: 'walk', reveal: true },
    rope:    { price: 15, where: 'walk', recall: true },
    knife:   { price: 5, slot: 'weapon', hit: [2, 4], power: 'double' },
    sword:   { price: 45, slot: 'weapon', hit: [3, 6], power: 'crush' },
    spear:   { price: 72, slot: 'weapon', hit: [4, 6], power: 'pierce' },
    staff:   { price: 83, slot: 'weapon', hit: [2, 8], power: 'drain' },
    hammer:  { price: 105, slot: 'weapon', hit: [5, 8], swift: -1, power: 'stun' },
    cloak:   { price: 5, slot: 'armour', guard: 0 },
    leather: { price: 39, slot: 'armour', guard: 1 },
    shell:   { price: 83, slot: 'armour', guard: 2 },
    mail:    { price: 135, slot: 'armour', guard: 3, swift: -1 },
    moon:    { price: 68, slot: 'charm', hp: 8 },
    feather: { price: 54, slot: 'charm', swift: 3 },
    tooth:   { price: 75, slot: 'charm', might: 1 },
    ember:   { price: 45, slot: 'charm', slowTorch: true },
    beetle:  { price: 60, slot: 'charm', gold: 1.4 }
  },
  // Special blow of each weapon (costs all focus): times = damage multiplier
  powers: { double: { times: 1, blows: 2 }, crush: { times: 2 }, pierce: { times: 1.7, pierce: true }, drain: { times: 1.5, drain: .6 }, stun: { times: 1.3, stun: true } },
  // Places: each works once
  places: { spring: { heal: 18 }, brazier: { torch: 200 }, sleeper: { cost: 6 }, merchant: {} },
  // One merchant in every world. Each teaches one lesson (an ability point); every lesson costs more than the last.
  trade: { buyBack: 1 / 3, lesson: 60, lessonMore: 30, near: [3, 9] },

  // way: shortest walk from arrival to the stairs (or the crown). A nested list means "one of these at random".
  floors: [
    { way: [9, 16], rooms: 3, gold: [5, 6, 8, 8], chest: [15, ['leather', 'sword', 'feather']],
      monsters: ['moth', 'moth', 'thief', 'strider', 'medusa'], drift: ['moth', 'thief', 'strider'],
      items: ['potion', ['fire', 'smoke'], ['sword', 'leather', 'tooth'], ['scroll', 'rope', 'oil']], places: ['spring', 'sleeper'],
      stock: ['potion', 'potion', 'oil', ['fire', 'smoke'], ['scroll', 'rope'], ['sword', 'leather'], ['feather', 'ember', 'beetle']] },
    { way: [10, 18], rooms: 4, gold: [8, 10, 12, 12], chest: [25, ['spear', 'staff', 'shell']],
      monsters: ['moth', 'thief', 'strider', 'colossus', 'medusa', 'eye'], drift: ['moth', 'strider', 'medusa'],
      items: ['potion', 'potion', ['fire', 'smoke'], ['spear', 'staff', 'leather'], ['moon', 'ember', 'beetle'], ['scroll', 'oil']], places: ['spring', 'brazier'],
      stock: ['potion', 'potion', 'oil', 'fire', 'smoke', ['spear', 'sword'], ['leather', 'shell'], ['tooth', 'beetle', 'moon']] },
    { way: [11, 20], rooms: 4, gold: [12, 14, 16, 18], chest: [40, ['mail', 'hammer', 'moon']],
      monsters: ['thief', 'strider', 'strider', 'colossus', 'medusa', 'eye'], drift: ['strider', 'medusa', 'eye'],
      items: ['potion', 'potion', 'fire', ['smoke', 'rope'], ['shell', 'hammer', 'feather'], ['scroll', 'oil']], places: ['spring', 'sleeper', 'brazier'],
      stock: ['potion', 'potion', 'fire', 'smoke', 'scroll', ['staff', 'hammer', 'spear'], ['shell', 'mail'], ['tooth', 'moon', 'feather']] },
    { way: [12, 22], rooms: 5, gold: [18, 20, 24], chest: [60, ['mail', 'staff', 'hammer']],
      monsters: ['thief', 'strider', 'colossus', 'colossus', 'medusa', 'eye'], drift: ['colossus', 'eye', 'strider'],
      items: ['potion', 'potion', 'potion', ['fire', 'smoke'], ['oil', 'rope']], places: ['spring', 'spring', 'brazier'],
      stock: ['potion', 'potion', 'fire', 'fire', 'oil', 'rope', ['hammer', 'staff'], 'mail', ['tooth', 'moon']] }
  ],
  wake: ['strider', 'eye', 'colossus', 'eye'] // extra hunter on each floor once the crown is taken
};
if (typeof module !== 'undefined') module.exports = Content;
