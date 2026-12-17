import { useState, useEffect } from 'react';
import { 
  CLASS_STATS, WEAPONS, HEAD_ARMOR, BODY_ARMOR, SHIELD_ARMOR, 
  SPELLBOOK, SCROLL_SKILLS, REACTIONS, ALL_REACTIONS, STATUS_EFFECTS,
  CURSES
} from './data';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

// --- KURODOKO MINIGAME LOGIC ---
const generateKurodoko = (size: number) => {
  let grid: any[][] = Array(size).fill(null).map(() => Array(size).fill(null).map(() => ({ isBlack: false, num: 0 })));
  let blackCount = Math.floor(size * size * 0.15);
  let attempts = 0;
  while (blackCount > 0 && attempts < 500) {
    attempts++;
    let r = Math.floor(Math.random() * size);
    let c = Math.floor(Math.random() * size);
    if (grid[r][c].isBlack) continue;
    let adj = false;
    if (r > 0 && grid[r-1][c].isBlack) adj = true;
    if (r < size-1 && grid[r+1][c].isBlack) adj = true;
    if (c > 0 && grid[r][c-1].isBlack) adj = true;
    if (c < size-1 && grid[r][c+1].isBlack) adj = true;
    if (!adj) {
      grid[r][c].isBlack = true;
      let whites = [];
      for (let i=0; i<size; i++) for (let j=0; j<size; j++) if (!grid[i][j].isBlack) whites.push({r: i, c: j});
      let visited = new Set();
      if (whites.length > 0) {
        let queue = [whites[0]];
        visited.add(`${whites[0].r},${whites[0].c}`);
        while (queue.length > 0) {
          let curr = queue.shift()!;
          let dirs = [[-1,0],[1,0],[0,-1],[0,1]];
          for (let [dr, dc] of dirs) {
            let nr = curr.r + dr, nc = curr.c + dc;
            if (nr >=0 && nr < size && nc >=0 && nc < size && !grid[nr][nc].isBlack) {
              let key = `${nr},${nc}`;
              if (!visited.has(key)) { visited.add(key); queue.push({r: nr, c: nc}); }
            }
          }
        }
      }
      if (visited.size !== whites.length) grid[r][c].isBlack = false;
      else blackCount--;
    }
  }
  for (let r=0; r<size; r++) for (let c=0; c<size; c++) {
    if (!grid[r][c].isBlack) {
      let count = 0;
      for (let i=r; i>=0; i--) { if (grid[i][c].isBlack) break; count++; }
      for (let i=r+1; i<size; i++) { if (grid[i][c].isBlack) break; count++; }
      for (let i=c-1; i>=0; i--) { if (grid[r][i].isBlack) break; count++; }
      for (let i=c+1; i<size; i++) { if (grid[r][i].isBlack) break; count++; }
      grid[r][c].num = Math.random() > 0.5 ? count : 0;
    } else grid[r][c].num = 0;
  }
  return grid;
};

const isValidKurodoko = (grid: any[][]) => {
  const size = grid.length;
  for (let r=0; r<size; r++) for (let c=0; c<size; c++) {
    if (grid[r][c].isBlack) {
      if (r>0 && grid[r-1][c].isBlack) return false;
      if (c>0 && grid[r][c-1].isBlack) return false;
    }
  }
  let whites = [];
  for (let i=0; i<size; i++) for (let j=0; j<size; j++) if (!grid[i][j].isBlack) whites.push({r: i, c: j});
  if (whites.length === 0) return false;
  let visited = new Set();
  let queue = [whites[0]];
  visited.add(`${whites[0].r},${whites[0].c}`);
  while (queue.length > 0) {
    let curr = queue.shift()!;
    let dirs = [[-1,0],[1,0],[0,-1],[0,1]];
    for (let [dr, dc] of dirs) {
      let nr = curr.r + dr, nc = curr.c + dc;
      if (nr >=0 && nr < size && nc >=0 && nc < size && !grid[nr][nc].isBlack) {
        let key = `${nr},${nc}`;
        if (!visited.has(key)) { visited.add(key); queue.push({r: nr, c: nc}); }
      }
    }
  }
  if (visited.size !== whites.length) return false;
  for (let r=0; r<size; r++) for (let c=0; c<size; c++) {
    if (!grid[r][c].isBlack && grid[r][c].num > 0) {
      let count = 0;
      for (let i=r; i>=0; i--) { if (grid[i][c].isBlack) break; count++; }
      for (let i=r+1; i<size; i++) { if (grid[i][c].isBlack) break; count++; }
      for (let i=c-1; i>=0; i--) { if (grid[r][i].isBlack) break; count++; }
      for (let i=c+1; i<size; i++) { if (grid[r][i].isBlack) break; count++; }
      if (count !== grid[r][c].num) return false;
    }
  }
  return true;
};

type Coord = { r: number; c: number };
const generateNorinori = () => {
  const size = 6;
  const regions = [[0,0,1,1,2,2],[0,0,1,1,2,2],[3,3,4,4,5,5],[3,3,4,4,5,5],[6,6,7,7,8,8],[6,6,7,7,8,8]];
  let grid: { region: number; isBlack: boolean }[][] = Array(size).fill(null).map((_, r) => Array(size).fill(null).map((_, c) => ({ region: regions[r][c], isBlack: false })));
  let attempts = 0;
  while (attempts < 500) {
    for (let r=0; r<size; r++) for (let c=0; c<size; c++) grid[r][c].isBlack = false;
    let regionCells: Coord[][] = Array(9).fill(null).map(() => []);
    for (let r=0; r<size; r++) for (let c=0; c<size; c++) regionCells[regions[r][c]].push({r, c});
    for (let i=0; i<9; i++) {
      let cells = regionCells[i];
      let validPairs: Coord[][] = [];
      for (let j=0; j<4; j++) for (let k=j+1; k<4; k++) {
        let c1 = cells[j], c2 = cells[k];
        if (Math.abs(c1.r - c2.r) + Math.abs(c1.c - c2.c) === 1) validPairs.push([c1, c2]);
      }
      let pair = validPairs[Math.floor(Math.random() * validPairs.length)];
      grid[pair[0].r][pair[0].c].isBlack = true;
      grid[pair[1].r][pair[1].c].isBlack = true;
    }
    let success = true;
    for (let r=0; r<size; r++) for (let c=0; c<size; c++) {
      if (grid[r][c].isBlack) {
        let reg = grid[r][c].region;
        if (r > 0 && grid[r-1][c].isBlack && grid[r-1][c].region !== reg) success = false;
        if (c > 0 && grid[r][c-1].isBlack && grid[r][c-1].region !== reg) success = false;
      }
    }
    if (success) return grid;
    attempts++;
  }
  return grid;
};

const isValidNorinori = (grid: any[][]) => {
  let regionCounts = Array(9).fill(0);
  let regionCells: Coord[][] = Array(9).fill(null).map(() => []);
  for (let r=0; r<6; r++) for (let c=0; c<6; c++) {
    if (grid[r][c].isBlack) { regionCounts[grid[r][c].region]++; regionCells[grid[r][c].region].push({r, c}); }
  }
  if (regionCounts.some(count => count !== 2)) return false;
  for (let i=0; i<9; i++) {
    if (regionCells[i].length !== 2) return false;
    let c1 = regionCells[i][0], c2 = regionCells[i][1];
    if (Math.abs(c1.r - c2.r) + Math.abs(c1.c - c2.c) !== 1) return false;
  }
  for (let r=0; r<6; r++) for (let c=0; c<6; c++) {
    if (grid[r][c].isBlack) {
      let region = grid[r][c].region;
      if (r > 0 && grid[r-1][c].isBlack && grid[r-1][c].region !== region) return false;
      if (c > 0 && grid[r][c-1].isBlack && grid[r][c-1].region !== region) return false;
    }
  }
  return true;
};

const DEFAULT_STATE = {
  name: "",
  charClass: 'Fighter', level: 1, hp: 100, ep: 0,
  head: 'None', body: 'None', shield: 'None', weapon: 'Unarmed',
  accessory: 'None',
  learnedSpells: [] as any[], learnedSkills: [] as any[],
  inventory: [] as any[], effects: [] as string[], notes: "",
  infectedEndTime: 0,
  activeCurse: null as string | null,
  learnedRecipes: ['torch', 'wooden_shield'] as string[],
  potionMixerUnlocked: false,
  discoveredMixes: [] as string[],
  customMods: [] as any[],
  customItems: [] as any[],
  customEquips: [] as any[],
  weaponEnchantments: {} as { [weaponName: string]: { unlocked: boolean; enchantment?: string } },
  armorEnchantments: {} as { [itemName: string]: { unlocked: boolean; enchantment?: string; slot?: 'head' | 'body' | 'shield' } },
  customSkills: [] as any[],
  permanentEffects: [] as string[],
  blackBookResult: null as 'insanity' | 'darkFate' | null,
  darkFateLevel2Processed: false,
  darkFateL6Choice: null as 'tearing' | 'terror' | null,
  darkFateL6Learned: false,
};

const PASSIVE_BOOK_KEYS = ['book_healing', 'tome_violence', 'wishes_protection'];
const VIOLENCE_SPELLS = ['Harming', 'Hurting', 'Injuring', 'Tearing', 'Terror of Souls'];
const PROTECTION_SPELLS = ['Simple Protection', 'Light Shield', 'Arcane Shield', 'Blessing of Protection'];
const HEALING_SPELLS = ['Simple Restoration', 'Primitive Healing', 'Universal Restoration', 'Ultimate Healing'];

type ItemCategory =
  | 'material' | 'consumable' | 'equipment' | 'weapon'
  | 'shield' | 'armor' | 'book' | 'charm' | 'special';

type ItemEntry = {
  key: string;
  name: string;
  category: ItemCategory;
  aliases?: string[];
  note?: string;
  teachesRecipe?: string;
  teachesRecipes?: string[];
};

const ITEM_DATABASE: ItemEntry[] = [
  { key: 'dirt', name: 'Dirt', category: 'material', note: 'Throw: d20 > 15 to inflict Confusion' },
  { key: 'feces', name: 'Feces', category: 'material', note: 'Throw: d20 > 15 to inflict Confusion. Holding it in battle gives Poison.' },
  { key: 'pebble', name: 'Pebble', category: 'material', note: 'Throw: D6 damage (no EP)' },
  { key: 'wood_pieces', name: 'Wood Pieces', category: 'material', aliases: ['wood', 'wood piece', 'wooden piece'], note: 'Crafting material' },
  { key: 'leather_straps', name: 'Leather Straps', category: 'material', aliases: ['leather', 'leather strap', 'strap', 'straps'], note: 'Crafting material' },
  { key: 'cloth', name: 'Cloth', category: 'material', note: 'Artificer crafting material / makes Torches with Sticks' },
  { key: 'nails', name: 'Nails', category: 'material', aliases: ['nail'], note: 'Crafting material / distraction: Bleeding' },
  { key: 'string', name: 'String', category: 'material', note: 'Crafting material, great for tripwire.' },
  { key: 'scrap_metal', name: 'Scrap Metal', category: 'material', aliases: ['scrap'], note: 'Artificer crafting material' },
  { key: 'arrows', name: 'Arrows', category: 'material', aliases: ['arrow'], note: 'Ammunition for bows and ballistas' },
  { key: 'stick', name: 'Stick', category: 'material', aliases: ['stick'], note: 'Combine with Cloth -> Torch' },
  { key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', category: 'material', aliases: ['powder', 'red powder', 'reddish powder'], note: 'Volatile substance used as a base for potions' },
  { key: 'blackpowder', name: 'Blackpowder', category: 'material', aliases: ['black powder', 'gunpowder'], note: 'Explosive powder used to fire Arquebuses.' },
  { key: 'shimmering_sandpaper', name: 'Shimmering Sandpaper', category: 'material', note: 'Use to prepare your currently equipped weapon for a permanent enchantment.' },
  { key: 'opaque_shard', name: 'Opaque Shard', category: 'material', note: 'Solid darkness' },
  { key: 'vessel_soul', name: 'Vessel of a Soul', category: 'special', aliases: ['vessel of souls', 'vessel of soul'], note: 'Trapped spectre. Use to prepare your currently equipped weapon for a permanent enchantment.' },
  { key: 'gears', name: 'Gears', category: 'material', aliases: ['gears'], note: 'Useful for complicated machinery.' },
  { key: 'green_vial', name: 'Green Vial', category: 'material', aliases: ['green vial'], note: 'Acidic substance, slightly corrosive.' },
  { key: 'water_vial', name: 'Water Vial', category: 'material', aliases: ['water vial','water'], note: 'Murky vial of water.' },
  { key: 'glow_vial', name: 'Glowing Vial', category: 'material', aliases: ['glowing','glowing vial'], note: 'Impure form of the Ether.' },
  { key: 'pure_vial', name: 'Purified Vial', category: 'material', aliases: ['pure vial', 'purified vial', 'purified', 'pure'], note: 'Soul repurposed as a potion ingredient.' },
  { key: 'glass_vial', name: 'Glass Vial', category: 'material', aliases: ['empty vial', 'vial'], note: 'An empty glass vial.' },
  { key: 'torch', name: 'Torch', category: 'equipment', note: 'Light source. -1 EP/turn held. Throw to inflict Burn.' },
  { key: 'combustive_vial', name: 'Combustive Vial', category: 'consumable', note: 'Thrown: 3d6 fire damage to all enemies (coinflip per enemy).' },
  { key: 'healing_vial', name: 'Healing Vial', category: 'consumable', aliases: ['heal vial'], note: 'Heal 10 HP' },
  { key: 'healing_potion', name: 'Healing Potion', category: 'consumable', aliases: ['heal potion'], note: 'Heal 20 HP' },
  { key: 'very_potent_healing_potion', name: 'Very Potent Healing Potion', category: 'consumable', aliases: ['very potent heal potion', 'very potent'], note: 'Heal 50 HP or take d20 damage' },
  { key: 'refreshing_herb', name: 'Refreshing Herb', category: 'consumable', aliases: ['herb'], note: 'Remove negative effects (except Burn, Insanity, Bleeding)' },
  { key: 'ether', name: 'Ether', category: 'consumable', note: 'Remove 30 EP (not if Downed)' },
  { key: 'large_ether', name: 'Large Ether', category: 'consumable', note: 'Remove ALL EP (2 uses)' },
  { key: 'poison_vial', name: 'Poison Vial', category: 'consumable', note: 'Inflict Poison for 5 turns' },
  { key: 'ectoplasma_vessel', name: 'Ectoplasma Vessel', category: 'consumable', aliases: ['ectoplasm vessel'], note: 'Trap spectres (coinflip)' },
  { key: 'cure_all', name: 'Cure-All', category: 'consumable', aliases: ['cure', 'cure all'], note: 'Remove ALL effects.' },
  { key: 'smoke_pot', name: 'Smoke Pot', category: 'consumable', aliases: ['smoke bomb'], note: 'Thrown: Shatters into a cloud of thick alchemical smoke, inflicting Blinded.' },
  { key: 'lucky_charm', name: 'Lucky Charm', category: 'charm', note: 'Roll d4 with d20 on regular attack' },
  { key: 'restorative_charm', name: 'Restorative Charm', category: 'charm', note: 'Heal d4 HP, lose d4 EP at Planning start' },
  { key: 'vessel_otherworldly', name: 'Vessel of Otherworldly Influence', category: 'charm', aliases: ['vessel otherworldly', 'otherworldly vessel'], note: '+5 Magical Endurance' },
  { key: 'vessel_anxiety', name: 'Vessel of Anxiety', category: 'charm', aliases: ['vessel anxiety', 'anxiety vessel'], note: '+d6 with d20 on regular attack, +2 EP per action' },
  { key: 'cleaver', name: 'Cleaver', category: 'weapon', note: 'Light Blade. +5 dmg. d6 > 4 inflicts Bleeding.' },
  { key: 'zweihandler', name: 'Zweihandler', category: 'weapon', aliases: ['zweihander', 'greatsword'], note: 'Heavy Blade. +8 dmg, +4 Atk, -1 Spd.' },
  { key: 'spear', name: 'Spear', category: 'weapon', note: 'Heavy Spear. +5 dmg, +6 Atk. Can Charge.' },
  { key: 'short_sword', name: 'Short Sword', category: 'weapon', note: 'Light Blade. Slashing/Stab. +4 dmg.' },
  { key: 'morning_star', name: 'Morning Star', category: 'weapon', note: 'Heavy Club. Blunt/Pierce. +8 dmg.' },
  { key: 'longsword', name: 'Longsword', category: 'weapon', note: 'Heavy Blade. Slashing. +6 dmg.' },
  { key: 'throwing_spear', name: 'Throwing Spear', category: 'weapon', note: 'Light Pike. Pierce/Range. +5 dmg (+4 on throw).' },
  { key: 'dagger', name: 'Dagger', category: 'weapon', note: 'Light Blade. Stab. +3 dmg, +3 on Backstab.' },
  { key: 'shortbow', name: 'Shortbow', category: 'weapon', note: 'Light Ranged. Pierce. +5 dmg. Charged Shot.' },
  { key: 'light_crossbow', name: 'Light Crossbow', category: 'weapon', note: 'Light Ranged. Pierce. +5 dmg. Requires bolts.' },
  { key: 'long_staff', name: 'Long Staff', category: 'weapon', note: 'Light Staff. Blunt. +1 dmg. Stance +d4 Def.' },
  { key: 'nail_hammer', name: 'Nail Hammer', category: 'weapon', note: 'Heavy Tool. Blunt/Pierce. +5 dmg (+3 Nail and Hammer).' },
  { key: 'wrench', name: 'Wrench', category: 'weapon', note: 'Heavy Tool. Blunt. +5 dmg. -2 EP on Construct spells.' },
  { key: 'arquebus', name: 'Arquebus', category: 'weapon', note: 'Heavy Ranged. Matchlock firearm. Devastating but slow to reload. Requires blackpowder.' },
  { key: 'ballista', name: 'Ballista', category: 'weapon', note: 'Siege Engine. Fires massive iron bolts. Too heavy to move alone.' },
  { key: 'halberd', name: 'Halberd', category: 'weapon', note: 'Heavy Polearm. Slash, Pierce, Blunt. Polearm: When losing a clash, coinflip to reroll. When winning clashes, the enemy that clashed with you this turn cannot attack you next turn. Options: +6 Pierce, +2 Attack Roll, +1 EP/use, can be considered Range; +8 Slash damage, +1 EP/use; +6 Blunt damage, +5 Attack Roll, +2 EP/use. Wield: Fighter.' },
  { key: 'rondel_dagger', name: 'Rondel Dagger', category: 'weapon', note: 'Light Dagger. Pierce. Centralized Blade: Pierces through defense. If target has no defense, +3 attack roll. +6 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'dual_axes', name: 'Dual Axes', category: 'weapon', note: 'Light Dual-Axes. Slash, Ranged. Axe Throw: Throw one axe for 1d20 damage and Incapacitated for d6 turns. Cannot throw both. Retrieve axe to remove Incapacitated; if not retrieved, remove a d6 from attack property. +2d6, +1 EP/use. Wield: Fighter, Rouge.' },
  { key: 'longbow', name: 'Longbow', category: 'weapon', note: 'Heavy Ranged. Pierce, Ranged. +2 EP per turn of nocking; requires arrows. Multi-shot: requires 3 arrows, deals 3d6, coinflip to break (may coinflip twice if first fails), +d6 EP/use, +8 EP on break. Charged Shot: +2 damage per nocking turn; each turn may coinflip for guaranteed crit. Heads: crit and fire immediately. Tails: fire anyway, but no damage modifiers. +6 damage. Wield: Ranger.' },
  { key: 'rapier', name: 'Rapier', category: 'weapon', note: 'Medium Sword. Slash, Pierce. En Garde: can clash despite not attacking target last turn; unlocks Parry. Duel: on hit inflicts Dueling; against the inflicter, that enemy deals +1d6 damage. Only one enemy can have this effect per encounter. Fence: if faster than target, deal extra Speed damage when attacking. +5 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'mace', name: 'Mace', category: 'weapon', note: 'Heavy Mace. Blunt. Smash: on crit, deal +3d6 instead of +1d6, but gain an extra +1d6 EP. +8 damage, +2 Attack Roll, +2 EP/use. Wield: Fighter, Artificer.' },
  { key: 'knife_gloves', name: 'Knife Gloves', category: 'weapon', note: 'Light Gloves. Pierce, Slash. Extendable/Retractable Knives: extended = +1d6 slash damage; retracted = +4 attack roll. Takedown: on crit against an enemy below 30% HP, insta-kill. +4 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'wooden_shield', name: 'Wooden Shield', category: 'shield', note: '+2 Armor. Weak to Blunt (+3).' },
  { key: 'buckler', name: 'Buckler', category: 'shield', note: '+1 Armor. Learn Parry if not already learned.' },
  { key: 'standard_shield', name: 'Standard-issue Shield', category: 'shield', aliases: ['standard shield', 'standard issue shield'], note: '+4 Armor, -1 Spd. Learn Guard if not already learned.' },
  { key: 'metal_shield', name: 'Metal Shield', category: 'shield', note: '+5 Armor. Weak to Piercing (+3).' },
  { key: 'black_shield', name: 'Black Shield', category: 'shield', note: '+10 Defense. HP set to 60 in battle.' },
  { key: 'reinforced_cloth_robe', name: 'Reinforced Cloth Robe', category: 'armor', aliases: ['cloth robe', 'robe'], note: '+1 Armor, +3 Fire vulnerability. Light.' },
  { key: 'leather_helmet', name: 'Leather Helmet', category: 'armor', note: '+2 Armor. Head armor. Weak to Blunt (+3).' },
  { key: 'tough_leather_vest', name: 'Tough Leather Vest', category: 'armor', aliases: ['leather vest', 'vest'], note: '+3 Armor. Weak to Blunt (+2). Heavy (-2 Spd, -4 for Mage/Rogue).' },
  { key: 'light_shoulder_plates', name: 'Light Shoulder Plates', category: 'armor', aliases: ['shoulder plates'], note: '+2 Armor, -1 Atk.' },
  { key: 'tough_helmet', name: 'Tough Helmet', category: 'armor', note: '+4 Armor. Heavy (-2 Spd, -4 for Mage/Rogue).' },
  { key: 'plate_body_armor', name: 'Plate Body Armor', category: 'armor', aliases: ['plate armor', 'plate body'], note: '+8 Armor, -4 Spd.' },
  { key: 'plate_helmet', name: 'Plate Helmet', category: 'armor', note: '+5 Armor (with Plate Armor), -2 Spd.' },
  { key: 'crown_dawn', name: 'Crown of Dawn', category: 'armor', note: 'Shed from the calvarium of the so-called "King of the Sun", the light of frauds now blesses their prosecutors and burns away the pride of their victims' },
  { key: 'crimson_crown', name: 'Crimson Crown', category: 'armor', note: 'The blood of sinners paints the spines of this thorny wreath, gilded with stolen lifeforce and wrath.' },
  { key: 'crown_deception', name: 'Crown of Deception', category: 'armor', note: 'The abyss of lies, while intimidating, is easy to decipher, for one ought not to argue with the nothingness, but to recognize its nature and use it against itself.' },
  { key: 'crown_binds', name: 'Crown of Binds', category: 'armor', note: 'Another weight to don on your head, so as to hunch you down and keep you humble, for restraint is man\'s best quality' },
  { key: 'cavalier', name: 'Cavalier', category: 'armor', note: '+2 Speed. +1 Defense. Aura: Can reroll Charisma rolls.' },
  { key: 'cloak_hat', name: 'Cloak Hat', category: 'armor', note: '+1 Defense. +3 on stealth rolls. Evades coinflip twice (consumes EP if 1 fails). Can roll a stealth roll in and out of combat to become invisible.' },
  { key: 'puss_boots', name: "Puss' Boots", category: 'charm', aliases: ["puss boots", "puss's boots", 'boots'], note: 'When faster than target, +2 on attack roll. When trying to evade or run away, +2 Speed.' },
  { key: 'grappling_hook', name: 'Grappling Hook', category: 'equipment', note: 'Situational. Iron hook and hemp rope. Allows climbing or pulling distant objects.' },
  { key: 'doctor_mask', name: 'Doctor\'s Mask', category: 'equipment', aliases: ['doctors mask'], note: 'Leather mask stuffed with herbs. Protects against gaseous Poison and airborne diseases.' },
  { key: 'clockwork_beetle', name: 'Clockwork Beetle', category: 'equipment', aliases: ['mechanical spider'], note: 'Situational. A brass and gear trinket. Can scuttle into small spaces for scouting.' },
  { key: 'porous_clay_pots', name: 'Porous Clay Pots', category: 'equipment', aliases: ['clay pots', 'pots'], note: 'Used to store items for hot conditions.' },
  { key: 'bottle_ink', name: 'Bottle of Ink', category: 'material', aliases: ['ink', 'ink bottle'], note: 'Can be combined with a Quill to make Ink & Quill.' },
  { key: 'quill', name: 'Quill', category: 'material', note: 'Can be combined with a Bottle of Ink to make Ink & Quill.' },
  { key: 'paper', name: 'Paper', category: 'material', note: 'Used to write anything — agreements, contracts, personal notes, letters, etc.' },
  { key: 'book', name: 'Book', category: 'material', note: 'Compilation of all pages. Can be crafted from Paper.' },
  { key: 'ink_and_quill', name: 'Ink & Quill', category: 'material', aliases: ['ink quill'], note: 'Combined writing tool. Use to write on Paper.' },
  { key: 'scroll_desperate', name: 'Scroll of the Desperate', category: 'book', aliases: ['desperation scroll'], note: 'Learn Desperation' },
  { key: 'scroll_swift', name: 'Scroll of Swift Impacts', category: 'book', aliases: ['swift impacts'], note: 'Learn Swift Impacts' },
  { key: 'scroll_fencing', name: 'Scroll of Fencing', category: 'book', aliases: ['fencing'], note: 'Learn Attack Stance' },
  { key: 'book_holding', name: 'Book of Holding', category: 'book', note: 'Extra storage slot / +2 Magical Endurance as conduit' },
  { key: 'scroll_stealth', name: 'Scroll of Stealth', category: 'book', aliases: ['stealth scroll'], note: 'Learn Speed Attack' },
  { key: 'scroll_reckless', name: 'Scroll of the Reckless', category: 'book', aliases: ['reckless scroll'], note: 'Learn Double Impact' },
  { key: 'predictions', name: 'Predictions', category: 'book', note: 'Coinflip: learn Visions of the Imminent, else Insanity next battle' },
  { key: 'unseen_boundary', name: 'The Unseen Boundary', category: 'book', note: 'Learn Teleportation' },
  { key: 'guide_exhaustion', name: 'Guide to Cleared Exhaustion', category: 'book', aliases: ['clearing exhaustion', 'exhaustion guide'], note: 'Learn Momentary Rest' },
  { key: 'black_book', name: 'Black Book', category: 'book', note: 'Coinflip: replace L1/L2 spells with Harming/Injuring, gain Dark Fate' },
  { key: 'emberweaved_grimoire', name: 'Emberweaved Grimoire', category: 'book', aliases: ['ember grimoire'], note: 'Learn Ring of Embers / Concentrated Pyromancy' },
  { key: 'tome_ivy', name: 'Tome of Ivy', category: 'book', aliases: ['ivy tome'], note: 'Learn Spontaneous Poisoning' },
  { key: 'book_healing', name: 'Book of Healing', category: 'book', note: 'Passive while held: +1d6 to your healing spells\' heal amount' },
  { key: 'tome_violence', name: 'Tome of Violence', category: 'book', aliases: ['violence tome'], note: 'Passive while held: EP gain from Harming/Injuring/Tearing/Terror of Souls halved' },
  { key: 'wishes_protection', name: 'Wishes of Protection', category: 'book', aliases: ['protection wishes'], note: 'Passive while held: +1 Defense, -1 EP gain on protection spells' },
  { key: 'book_al_artifice', name: "Alchemia I", category: 'book', teachesRecipes: ['ether', 'healing_potion'], note: 'Teaches how to make some useful remedies.' },
  { key: 'book_al_artifice2', name: "Alchemia II", category: 'book', teachesRecipes: ['combustive_vial','poison_vial','smoke_pot'], note: 'Teaches how to make some volatile potions.' },
  { key: 'book_illnesses', name: 'Common Illnesses and Afflictions', category: 'book', teachesRecipes: ['doctor_mask'], note: 'Teaches how to make some useful remedies.' },
  { key: 'book_al_artifice3', name: "Alchemia?", category: 'book', teachesRecipes: ['very_potent_healing_potion','cure_all'], note: '???' },
  { key: 'kriegsmaschinen', name: "Kriegsmaschinen", category: 'book', teachesRecipes: ['arquebus', 'ballista'], note: 'A weathered book containing instructions on how to make machines of war.' },
  { key: 'codex_mechanica', name: "Codex Mechanica", category: 'book', teachesRecipes: ['grappling_hook', 'clockwork_beetle'], note: 'A pamphlet containing some weird handwriting and unrealistic drawings.' },
];

// Homebrew equipment additions. These extend the imported game data without requiring
// changes to the companion data.ts file; item descriptions retain all special rules.
const HOMEBREW_WEAPON_REACTION_NOTES: Record<string, string> = {
  'Polearm': 'When losing a clash, coinflip to reroll. When winning clashes, the enemy that clashed with you this turn cannot attack you next turn.',
  'Centralized Blade': 'Pierces through defense. If target does not have defense, +3 on attack roll.',
  'Axe Throw': 'Throw one axe to deal 1d20 damage and inflict Incapacitated for d6 turns. Can retrieve axe but Incapacitated effect is removed. Cannot throw both axes. Remove a d6 from attack property if axe is thrown and not retrieved.',
  'Multi-shot': 'Must have 3 arrows, deals 3d6 damage but coinflip chance of breaking (can coinflip twice if first is failed), gain +d6 EP on use, +8 EP on break.',
  'Charged Shot': '+2 Damage per turn of nocking. Every turn of nocking, can choose to coinflip for a chance to land a guaranteed crit. If heads, crit and must fire immediately; if tails, must fire arrow (will still deal damage) but no damage modifiers.',
  'En Garde': 'Can clash despite not attacking the enemy last turn. Unlocks Parry.',
  'Duel': 'When hitting an enemy, inflict Dueling. Against an enemy who inflicted this status, they deal +1d6 on damage roll. Only one enemy can have this effect for the whole encounter.',
  'Fence': 'Deal an extra +Speed damage when attacking if faster than target.',
  'Smash': 'When landing a crit, deal +3d6 damage instead of +1d6, but gain an extra +1d6 EP.',
  'Extendable/Retractable Knives': 'Knives can be extended and retracted. When extended, deal +1d6 slash damage. When retracted, +4 on attack roll.',
  'Takedown': 'When landing a crit and enemy is below 30% HP, insta-kill.',
};

Object.assign(WEAPONS as any, {
  'Halberd': { damage: 6, attack: 2, speed: 0, grants: ['Polearm'], properties: 'Heavy Polearm | Slash/Pierce/Blunt | Polearm passive. Pierce setup: +6 Pierce, +2 Attack Roll, +1 EP/use, may count as Range. Slash setup: +8 Slash damage, +1 EP/use. Blunt setup: +6 Blunt damage, +5 Attack Roll, +2 EP/use. Wield: Fighter.' },
  'Rondel Dagger': { damage: 6, attack: 0, speed: 0, grants: ['Centralized Blade'], properties: 'Light Dagger | Pierce | Centralized Blade: pierces defense; +3 attack roll if target has no defense. +6 damage, +1 EP/use. Wield: Rouge.' },
  'Dual Axes': { damage: 0, attack: 0, speed: 0, grants: ['Axe Throw'], properties: 'Light Dual-Axes | Slash/Ranged | +2d6, +1 EP/use. Axe Throw: throw one axe for 1d20 damage and Incapacitated for d6 turns; cannot throw both. Retrieving axe removes Incapacitated; if not retrieved, remove a d6 from attack property. Wield: Fighter, Rouge.' },
  'Longbow': { damage: 6, attack: 0, speed: 0, grants: ['Multi-shot', 'Charged Shot'], properties: 'Heavy Ranged | Pierce/Ranged | Requires arrows; +2 EP per nocking turn. Multi-shot: 3 arrows, 3d6 damage, coinflip break (may retry once if first fails), +d6 EP/use, +8 EP on break. Charged Shot: +2 damage per nocking turn; coinflip each turn for guaranteed crit. Heads: crit and fire immediately. Tails: fire with no damage modifiers. Wield: Ranger.' },
  'Rapier': { damage: 5, attack: 0, speed: 0, grants: ['En Garde', 'Duel', 'Fence'], properties: 'Medium Sword | Slash/Pierce | En Garde: clash even if you did not attack target last turn; unlocks Parry. Duel: hit inflicts Dueling; inflicted enemy deals +1d6 against you; only one enemy per encounter. Fence: if faster, add your Speed to attack damage. +5 damage, +1 EP/use. Wield: Rouge.' },
  'Mace': { damage: 8, attack: 2, speed: 0, grants: ['Smash'], properties: 'Heavy Mace | Blunt | Smash: on crit, +3d6 instead of +1d6 and gain extra +1d6 EP. +8 damage, +2 Attack Roll, +2 EP/use. Wield: Fighter, Artificer.' },
  'Knife Gloves': { damage: 4, attack: 0, speed: 0, grants: ['Extendable/Retractable Knives', 'Takedown'], properties: 'Light Gloves | Pierce/Slash | Extendable/retractable: extended +1d6 Slash; retracted +4 attack roll. Takedown: crit against target below 30% HP insta-kills. +4 damage, +1 EP/use. Wield: Rouge.' }
});
Object.assign(HEAD_ARMOR as any, {
  'Cavalier': { bonus: 1, attack: 0, speed: 2, passive: 'Aura: can reroll Charisma rolls.' },
  'Cloak Hat': { bonus: 1, attack: 0, speed: 0, passive: '+3 stealth rolls. Evades coinflip twice (consumes EP if one fails). Can roll Stealth in or out of combat to become invisible.' }
});

const ALL_CRAFTING_RECIPES = [
  { key: 'torch', name: 'Torch', category: 'equipment', note: 'Light source. -1 EP/turn held. Throw to inflict Burn.', isSimple: true, ingredients: [{ key: 'stick', name: 'Stick', qty: 1 }, { key: 'cloth', name: 'Cloth', qty: 1 }] },
  { key: 'combustive_vial', name: 'Combustive Vial', category: 'consumable', note: 'Thrown: 3d6 fire damage to all enemies.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'refreshing_herb', name: 'Refreshing Herb', qty: 1 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'blackpowder', name: 'Blackpowder', category: 'material', note: 'Explosive powder for Arquebuses.', isSimple: true, ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 2 }, { key: 'dirt', name: 'Dirt', qty: 1 }] },
  { key: 'halberd', name: 'Halberd', category: 'weapon', note: 'Heavy Polearm. Slash, Pierce, Blunt. Polearm: When losing a clash, coinflip to reroll. When winning clashes, the enemy that clashed with you this turn cannot attack you next turn. Options: +6 Pierce, +2 Attack Roll, +1 EP/use, can be considered Range; +8 Slash damage, +1 EP/use; +6 Blunt damage, +5 Attack Roll, +2 EP/use. Wield: Fighter.' },
  { key: 'rondel_dagger', name: 'Rondel Dagger', category: 'weapon', note: 'Light Dagger. Pierce. Centralized Blade: Pierces through defense. If target has no defense, +3 attack roll. +6 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'dual_axes', name: 'Dual Axes', category: 'weapon', note: 'Light Dual-Axes. Slash, Ranged. Axe Throw: Throw one axe for 1d20 damage and Incapacitated for d6 turns. Cannot throw both. Retrieve axe to remove Incapacitated; if not retrieved, remove a d6 from attack property. +2d6, +1 EP/use. Wield: Fighter, Rouge.' },
  { key: 'longbow', name: 'Longbow', category: 'weapon', note: 'Heavy Ranged. Pierce, Ranged. +2 EP per turn of nocking; requires arrows. Multi-shot: requires 3 arrows, deals 3d6, coinflip to break (may coinflip twice if first fails), +d6 EP/use, +8 EP on break. Charged Shot: +2 damage per nocking turn; each turn may coinflip for guaranteed crit. Heads: crit and fire immediately. Tails: fire anyway, but no damage modifiers. +6 damage. Wield: Ranger.' },
  { key: 'rapier', name: 'Rapier', category: 'weapon', note: 'Medium Sword. Slash, Pierce. En Garde: can clash despite not attacking target last turn; unlocks Parry. Duel: on hit inflicts Dueling; against the inflicter, that enemy deals +1d6 damage. Only one enemy can have this effect per encounter. Fence: if faster than target, deal extra Speed damage when attacking. +5 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'mace', name: 'Mace', category: 'weapon', note: 'Heavy Mace. Blunt. Smash: on crit, deal +3d6 instead of +1d6, but gain an extra +1d6 EP. +8 damage, +2 Attack Roll, +2 EP/use. Wield: Fighter, Artificer.' },
  { key: 'knife_gloves', name: 'Knife Gloves', category: 'weapon', note: 'Light Gloves. Pierce, Slash. Extendable/Retractable Knives: extended = +1d6 slash damage; retracted = +4 attack roll. Takedown: on crit against an enemy below 30% HP, insta-kill. +4 damage, +1 EP/use. Wield: Rouge.' },
  { key: 'wooden_shield', name: 'Wooden Shield', category: 'shield', note: '+2 Armor. Weak to Blunt (+3).', isSimple: true, ingredients: [{ key: 'wood_pieces', name: 'Wood Pieces', qty: 5 }, { key: 'nails', name: 'Nails', qty: 3 }, { key: 'scrap_metal', name: 'Scrap Metal', qty: 2 }] },
  { key: 'poison_vial', name: 'Poison Vial', category: 'consumable', note: 'Inflict Poison for 5 turns.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'green_vial', name: 'Green Vial', qty: 1 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'ether', name: 'Ether', category: 'consumable', note: 'Remove 30 EP.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'pure_vial', name: 'Purified Vial', qty: 1 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'healing_potion', name: 'Healing Potion', category: 'consumable', note: 'Heal 20 HP.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'pure_vial', name: 'Purified Vial', qty: 1 }, { key: 'refreshing_herb', name: 'Refreshing Herb', qty: 1 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'very_potent_healing_potion', name: 'Very Potent Healing Potion', category: 'consumable', note: 'Heal 50 HP or take d20 damage.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'refreshing_herb', name: 'Refreshing Herb', qty: 1 }, { key: 'healing_potion', name: 'Healing Potion', qty: 2 }] },
  { key: 'cure_all', name: 'Cure-all', category: 'consumable', note: 'Remove ALL effects.', ingredients: [{ key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 2 }, { key: 'pure_vial', name: 'Purified Vial', qty: 3 }, { key: 'refreshing_herb', name: 'Refreshing Herb', qty: 3 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'smoke_pot', name: 'Smoke Pot', category: 'consumable', note: 'Shatters into thick smoke, inflicting Blinded.', ingredients: [{ key: 'cloth', name: 'Cloth', qty: 1 }, { key: 'reddish_greyish_powder', name: 'Reddish-Greyish Powder', qty: 1 }, { key: 'glass_vial', name: 'Glass Vial', qty: 1 }] },
  { key: 'arquebus', name: 'Arquebus', category: 'weapon', note: 'Heavy Ranged. Requires blackpowder.', ingredients: [{ key: 'wood_pieces', name: 'Wood Pieces', qty: 4 }, { key: 'scrap_metal', name: 'Scrap Metal', qty: 3 }, { key: 'string', name: 'String', qty: 2 }, { key: 'blackpowder', name: 'Blackpowder', qty: 1 }] },
  { key: 'ballista', name: 'Ballista', category: 'weapon', note: 'Siege Engine.', ingredients: [{ key: 'wood_pieces', name: 'Wood Pieces', qty: 8 }, { key: 'scrap_metal', name: 'Scrap Metal', qty: 6 }, { key: 'string', name: 'String', qty: 4 }, { key: 'leather_straps', name: 'Leather Straps', qty: 4 }] },
  { key: 'grappling_hook', name: 'Grappling Hook', category: 'equipment', note: 'Allows climbing/pulling distant objects.', ingredients: [{ key: 'scrap_metal', name: 'Scrap Metal', qty: 2 }, { key: 'string', name: 'String', qty: 3 }, { key: 'stick', name: 'Stick', qty: 1 }] },
  { key: 'clockwork_beetle', name: 'Clockwork Beetle', category: 'equipment', note: 'Useful for scouting.', ingredients: [{ key: 'scrap_metal', name: 'Scrap Metal', qty: 3 }, { key: 'gears', name: 'Gears', qty: 3 }] },
  { key: 'doctor_mask', name: 'Doctor\'s Mask', category: 'equipment', note: 'Protects against Poison.', isSimple: true, ingredients: [{ key: 'leather_straps', name: 'Leather Straps', qty: 2 }, { key: 'refreshing_herb', name: 'Refreshing Herb', qty: 1 }, { key: 'cloth', name: 'Cloth', qty: 1 }] },
  { key: 'ink_and_quill', name: 'Ink & Quill', category: 'material', note: 'Combined writing tool. Use to write on Paper.', isSimple: true, ingredients: [{ key: 'bottle_ink', name: 'Bottle of Ink', qty: 1 }, { key: 'quill', name: 'Quill', qty: 1 }] },
  { key: 'book', name: 'Book', category: 'material', note: 'Compilation of all pages.', isSimple: true, ingredients: [{ key: 'paper', name: 'Paper', qty: 5 }] },
];

// Recipes that never require a puzzle (anyone can instant-craft these).
const ALWAYS_INSTANT_CRAFT_KEYS = ['torch', 'wooden_shield'];

// "Alchemia" recipes — Mages get the same instant-craft treatment Artificers enjoy.
const ALCHEMIA_RECIPE_KEYS = [
  'ether', 'healing_potion', 'combustive_vial', 'poison_vial',
  'smoke_pot', 'very_potent_healing_potion', 'cure_all',
];

const ENCHANTMENTS = [
  { key: 'blazing', name: 'Blazing', desc: 'Attacks can deal Burn II for d4 turns.' },
  { key: 'bludgeoning', name: 'Bludgeoning', desc: 'Only for Blunt weapons. Coinflip to Paralyze enemies for 2 turns.' },
  { key: 'cleaving', name: 'Cleaving', desc: '+10 damage to Blades. Cause Bleeding for 2 turns on regular attack.' },
];

const ARMOR_ENCHANTMENTS = [
  { key: 'otherworldly_resistance', name: 'Otherworldly Resistance', slots: ['head', 'body', 'shield'], desc: 'Defense from this piece of armor applies to Magic attacks.' },
  { key: 'wings_swiftness', name: 'Wings of Swiftness', slots: ['head'], desc: '+3 Speed. Gain the ability to fly, for a short amount of time.' },
  { key: 'karma', name: 'Karma', slots: ['head', 'body', 'shield'], desc: 'Attackers take half the damage they dealt to you. If the damage they dealt to you is the most damage they can deal or is critical, they become Paralyzed for 1 turn.' },
  { key: 'toughness', name: 'Toughness', slots: ['head', 'body', 'shield'], desc: '+5 defense, armor piece is unable to be broken.' },
];

const ENCHANTMENT_UNLOCK_KEYS = ['shimmering_sandpaper', 'vessel_soul'];

const BOOK_LEARNING_MAP: Record<string, {
  kind: 'skill' | 'spell' | 'spellChoice' | 'coinflip';
  name?: string;
  choices?: string[];
  coinSuccess?: string;
  coinFailEffect?: string;
}> = {
  scroll_desperate:     { kind: 'skill', name: 'Desperation' },
  scroll_swift:         { kind: 'skill', name: 'Swift Impacts' },
  scroll_fencing:       { kind: 'skill', name: 'Attack Stance' },
  scroll_stealth:       { kind: 'skill', name: 'Speed Attack' },
  scroll_reckless:      { kind: 'skill', name: 'Double Impact' },
  guide_exhaustion:     { kind: 'skill', name: 'Momentary Rest' },
  unseen_boundary:      { kind: 'spell', name: 'Teleportation' },
  tome_ivy:             { kind: 'spell', name: 'Spontaneous Poisoning' },
  emberweaved_grimoire: { kind: 'spellChoice', choices: ['Ring of Embers', 'Concentrated Pyromancy'] },
  predictions:          { kind: 'coinflip', coinSuccess: 'Visions of the Imminent', coinFailEffect: 'Insanity' },
};

const searchItems = (query: string): ItemEntry[] => {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return ITEM_DATABASE
    .map(item => {
      const name = item.name.toLowerCase();
      const aliases = item.aliases?.map(a => a.toLowerCase()) ?? [];
      let score = Infinity;
      if (name === q) score = 0;
      else if (aliases.some(a => a === q)) score = 1;
      else if (name.startsWith(q)) score = 2;
      else if (aliases.some(a => a.startsWith(q))) score = 3;
      else if (name.includes(q)) score = 4;
      else if (aliases.some(a => a.includes(q))) score = 5;
      return { item, score };
    })
    .filter(({ score }) => score !== Infinity)
    .sort((a, b) => a.score !== b.score ? a.score - b.score : a.item.name.localeCompare(b.item.name))
    .slice(0, 6)
    .map(s => s.item);
};

const resolveItem = (typed: string): ItemEntry | null => {
  const lower = typed.trim().toLowerCase();
  if (!lower) return null;
  const exact = ITEM_DATABASE.find(i => i.name.toLowerCase() === lower);
  if (exact) return exact;
  const aliasExact = ITEM_DATABASE.find(i => i.aliases?.some(a => a.toLowerCase() === lower));
  if (aliasExact) return aliasExact;
  const guesses = searchItems(typed);
  if (guesses.length === 0) return null;
  if (guesses.length === 1) return guesses[0];
  if (guesses[0].name.toLowerCase().startsWith(lower)) return guesses[0];
  if (guesses[0].aliases?.some(a => a.toLowerCase().startsWith(lower))) return guesses[0];
  return null;
};

const rollDice = (formula: string) => {
  if (!formula || formula === 'None' || formula === 'Manual') return 0;
  try {
    const match = formula.match(/(\d*)d(\d+)(?:\+(\d+))?/i);
    if (!match) return parseInt(formula) || 0;
    const count = parseInt(match[1]) || 1;
    const sides = parseInt(match[2]);
    const mod = parseInt(match[3]) || 0;
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
    return total + mod;
  } catch { return 0; }
};

const getMaxRoll = (formula: string) => {
  if (!formula || formula === 'None' || formula === 'Manual') return 0;
  try {
    const match = formula.match(/(\d*)d(\d+)(?:\+(\d+))?/i);
    if (!match) return parseInt(formula) || 0;
    const count = parseInt(match[1]) || 1;
    const sides = parseInt(match[2]);
    const mod = parseInt(match[3]) || 0;
    return (count * sides) + mod;
  } catch { return 0; }
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

type SmartNumberInputProps = {
  value: number;
  onCommit: (n: number) => void;
  className?: string;
  min?: number;
  max?: number;
  title?: string;
};

const SmartNumberInput = ({ value, onCommit, className, min = 0, max = Infinity, title }: SmartNumberInputProps) => {
  const [text, setText] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) setText(String(value));
  }, [value, isFocused]);

  const commit = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (raw.trim() === '' || isNaN(parsed)) { setText(String(value)); return; }
    const clamped = Math.max(min, Math.min(max, parsed));
    setText(String(clamped));
    if (clamped !== value) onCommit(clamped);
  };

  return (
    <input
      type="number"
      className={className}
      value={text}
      title={title}
      onFocus={() => setIsFocused(true)}
      onChange={e => {
        const raw = e.target.value;
        setText(raw);
        if (raw.trim() === '') return;
        const n = parseInt(raw, 10);
        if (!isNaN(n) && n >= min) onCommit(Math.min(max, Math.max(min, n)));
      }}
      onBlur={e => { setIsFocused(false); commit(e.target.value); }}
      onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
    />
  );
};

export default function App() {
  const [tab, setTab] = useState<'main' | 'inventory' | 'spells' | 'skills' | 'effects' | 'curses' | 'notes'>('main');
  const [currentSlot, setCurrentSlot] = useState(0);
  const [state, setState] = useState(DEFAULT_STATE);
  const [lastRoll, setLastRoll] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [activeVersion, setActiveVersion] = useState('?');
  const [showArchive, setShowArchive] = useState(false);
  const [archivedCharacters, setArchivedCharacters] = useState<any[]>([]);
  const [expandedArchiveId, setExpandedArchiveId] = useState<string | null>(null);

  const [hpStep, setHpStep] = useState(1);
  const [epStep, setEpStep] = useState(1);
  const [levelStep, setLevelStep] = useState(1);

  const [showPuzzle, setShowPuzzle] = useState(false);
  const [puzzleType, setPuzzleType] = useState<'kurodoko' | 'norinori'>('kurodoko');
  const [puzzleGrid, setPuzzleGrid] = useState<any[][]>([]);
  const [craftingRecipe, setCraftingRecipe] = useState<any>(null);
  const [puzzleError, setPuzzleError] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  const [itemNameInput, setItemNameInput] = useState('');
  const [itemQtyInput, setItemQtyInput] = useState('1');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [modNameInput, setModNameInput] = useState('');
  const [modStatInput, setModStatInput] = useState('def');
  const [modAmountInput, setModAmountInput] = useState('-1');

  const [makerType, setMakerType] = useState<'item' | 'equip'>('item');
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [equipSlot, setEquipSlot] = useState<'weapon' | 'head' | 'body' | 'shield'>('weapon');
  const [equipDmg, setEquipDmg] = useState('0');
  const [equipCrit, setEquipCrit] = useState('0');
  const [equipDef, setEquipDef] = useState('0');
  const [equipMods, setEquipMods] = useState<any[]>([]);
  const [tempModStat, setTempModStat] = useState('maxEp');
  const [tempModAmount, setTempModAmount] = useState('0');

  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillEpType, setCustomSkillEpType] = useState<'d4' | 'd6' | 'd12' | 'd20' | 'flat'>('d6');
  const [customSkillEpValue, setCustomSkillEpValue] = useState('10');
  const [customSkillDesc, setCustomSkillDesc] = useState('');

  useEffect(() => {
    try {
      const rawArchive = localStorage.getItem('tad_character_archive');
      const parsedArchive = rawArchive ? JSON.parse(rawArchive) : [];
      if (Array.isArray(parsedArchive)) setArchivedCharacters(parsedArchive);
    } catch (error) {
      console.warn('Could not load character archive:', error);
    }
  }, []);

  const persistArchive = (entries: any[]) => {
    setArchivedCharacters(entries);
    localStorage.setItem('tad_character_archive', JSON.stringify(entries));
  };

  // --- OTA ---
  useEffect(() => {
    CapacitorUpdater.notifyAppReady().catch(console.warn);
    const timer = setTimeout(() => { checkForOTAUpdate(); }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    CapacitorUpdater.current().then(c => { setActiveVersion(c?.bundle?.version || 'builtin'); }).catch(() => setActiveVersion('ERR'));
  }, []);

  const checkForOTAUpdate = async () => {
    const GITHUB_REPO = 'deepcoolforce23/The-Actual-Dungeon';
    try {
      const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`);
      if (!response.ok) return;
      const latestRelease = await response.json();
      const currentBundle = await CapacitorUpdater.current();
      const currentVersion = currentBundle?.bundle?.version ?? 'unknown';
      const latestVersion = (latestRelease.tag_name || '').replace(/^v/, '');
      if (latestVersion === currentVersion) return;
      const zipAsset = (latestRelease.assets || []).find((asset: any) => asset.name.toLowerCase().endsWith('.zip') && !asset.name.toLowerCase().includes('source'));
      if (!zipAsset) return;
      if (!window.confirm(`New update (v${latestVersion}) is available!\nAsset: ${zipAsset.name}\n\nDownload now?`)) return;
      const bundle = await CapacitorUpdater.download({ url: zipAsset.browser_download_url, version: latestVersion });
      await CapacitorUpdater.set(bundle);
      await CapacitorUpdater.reload();
    } catch (err: any) {
      alert('OTA failed: ' + (err?.message || String(err)));
    }
  };

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const infectedSeconds = Math.max(0, Math.floor((state.infectedEndTime - now) / 1000));
  useEffect(() => {
    if (state.infectedEndTime > 0 && infectedSeconds <= 0) {
      alert("INFECTED TIMER UP! You have become a Ghoul.");
      setState(prev => ({ ...prev, infectedEndTime: 0, effects: prev.effects.filter(e => e !== 'Infected') }));
    }
  }, [infectedSeconds, state.infectedEndTime]);

  useEffect(() => {
    const saved = localStorage.getItem(`tad_save_${currentSlot}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.skills && !parsed.learnedSpells) { parsed.learnedSpells = parsed.skills; delete parsed.skills; }
      if (!parsed.learnedRecipes) parsed.learnedRecipes = ['torch', 'wooden_shield'];
      if (!parsed.customMods) parsed.customMods = [];
      if (!parsed.customItems) parsed.customItems = [];
      if (!parsed.customEquips) parsed.customEquips = [];
      if (!parsed.armorEnchantments) parsed.armorEnchantments = {};
      if (!parsed.customSkills) parsed.customSkills = [];
      if (!parsed.permanentEffects) parsed.permanentEffects = [];
      if (parsed.blackBookResult === undefined) parsed.blackBookResult = null;
      if (parsed.darkFateLevel2Processed === undefined) parsed.darkFateLevel2Processed = false;
      if (parsed.darkFateL6Choice === undefined) parsed.darkFateL6Choice = null;
      if (parsed.darkFateL6Learned === undefined) parsed.darkFateL6Learned = false;

      const oldEns: any = parsed.weaponEnchantments || {};
      const newEns: { [k: string]: { unlocked: boolean; enchantment?: string } } = {};
      for (const k of Object.keys(oldEns)) {
        const v = oldEns[k];
        if (Array.isArray(v)) { if (v.length > 0 && typeof v[0] === 'string') newEns[k] = { unlocked: true, enchantment: v[0] }; }
        else if (typeof v === 'string' && v) newEns[k] = { unlocked: true, enchantment: v };
        else if (v && typeof v === 'object') newEns[k] = { unlocked: v.unlocked === true || !!v.enchantment, enchantment: v.enchantment };
      }
      if (parsed.enchantmentsUnlocked === true && parsed.weapon && parsed.weapon !== 'Unarmed' && !newEns[parsed.weapon]) newEns[parsed.weapon] = { unlocked: true };
      parsed.weaponEnchantments = newEns;
      delete parsed.enchantmentsUnlocked;
      if (parsed.weapon && parsed.weapon !== 'Unarmed' && Array.isArray(parsed.inventory)) {
        const inv = [...parsed.inventory];
        const idx = inv.findIndex((it: any) => it?.name === parsed.weapon);
        if (idx >= 0) {
          const copy = { ...inv[idx], qty: (inv[idx].qty || 0) - 1 };
          if (copy.qty > 0) inv[idx] = copy; else inv.splice(idx, 1);
          parsed.inventory = inv;
        }
      }
      if (parsed.weapon === 'Arquebus' || parsed.weapon === 'Ballista') {
        const name = parsed.weapon;
        const db = ITEM_DATABASE.find(i => i.name === name);
        parsed.weapon = 'Unarmed';
        if (Array.isArray(parsed.inventory) && !parsed.inventory.some((it: any) => it?.name === name)) {
          parsed.inventory = [...parsed.inventory, { name: db?.name || name, qty: 1, itemKey: db?.key, category: db?.category, note: db?.note }];
        }
      }
      const loadedState = { ...DEFAULT_STATE, ...parsed };
      loadedState.hp = Math.min(100, Math.max(0, loadedState.hp));
      loadedState.ep = Math.max(0, loadedState.ep);
      setState(loadedState);
    } else {
      setState(DEFAULT_STATE);
    }
  }, [currentSlot]);

  // --- Dark Fate L2: auto-learn Injuring ---
  useEffect(() => {
    if (state.blackBookResult === 'darkFate' && state.level >= 2 && !state.darkFateLevel2Processed) {
      const injuringSpell = SPELLBOOK.find(s => s.name === 'Injuring');
      if (injuringSpell) {
        setState(prev => {
          const withoutHarming = prev.learnedSpells.filter(s => s.name !== 'Harming');
          const alreadyHasInjuring = withoutHarming.some(s => s.name === 'Injuring');
          return {
            ...prev,
            learnedSpells: alreadyHasInjuring ? withoutHarming : [...withoutHarming, injuringSpell],
            darkFateLevel2Processed: true,
          };
        });
      }
    }
  }, [state.level, state.blackBookResult, state.darkFateLevel2Processed]);

  // --- Dark Fate L6: fallback auto-learn ---
  useEffect(() => {
    if (state.blackBookResult === 'darkFate' && state.level >= 6 && state.darkFateL6Choice && !state.darkFateL6Learned) {
      const spellName = state.darkFateL6Choice === 'tearing' ? 'Tearing' : 'Terror of Souls';
      const spell = SPELLBOOK.find(s => s.name === spellName);
      if (spell) {
        setState(prev => {
          const filtered = prev.learnedSpells.filter(s => !['Injuring', 'Tearing', 'Terror of Souls'].includes(s.name));
          return { ...prev, learnedSpells: [...filtered, spell], darkFateL6Learned: true };
        });
      }
    }
  }, [state.level, state.blackBookResult, state.darkFateL6Choice, state.darkFateL6Learned]);

  const archiveCurrentCharacter = () => {
    const savedRaw = localStorage.getItem(`tad_save_${currentSlot}`);
    const characterToArchive = savedRaw ? JSON.parse(savedRaw) : state;
    if (!characterToArchive || (!characterToArchive.name?.trim() && !savedRaw)) {
      alert('This slot is empty.');
      return;
    }
    const displayName = characterToArchive.name?.trim() || `Slot ${currentSlot + 1} character`;
    if (!window.confirm(`Move "${displayName}" to the archive? Its complete sheet and notes will be kept there, and this active slot will be cleared.`)) return;

    const archiveEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      archivedAt: new Date().toISOString(),
      sourceSlot: currentSlot,
      name: displayName,
      data: characterToArchive
    };
    persistArchive([archiveEntry, ...archivedCharacters]);
    localStorage.removeItem(`tad_save_${currentSlot}`);
    setState(DEFAULT_STATE);
    alert(`"${displayName}" was moved to the archive.`);
  };

  const permanentlyDeleteArchivedCharacter = (id: string) => {
    const entry = archivedCharacters.find((item: any) => item.id === id);
    if (!entry) return;
    if (!window.confirm(`Permanently delete "${entry.name}" and all archived details? This cannot be undone.`)) return;
    persistArchive(archivedCharacters.filter((item: any) => item.id !== id));
    if (expandedArchiveId === id) setExpandedArchiveId(null);
  };

  const restoreArchivedCharacter = (entry: any) => {
    const targetSlot = currentSlot;
    if (localStorage.getItem(`tad_save_${targetSlot}`) &&
        !window.confirm(`Slot ${targetSlot + 1} already contains a character. Replace it with "${entry.name}"?`)) return;
    localStorage.setItem(`tad_save_${targetSlot}`, JSON.stringify(entry.data));
    setShowArchive(false);
    setCurrentSlot(targetSlot);
    // Force the slot loader to refresh even when restoring into the currently selected slot.
    setState({ ...DEFAULT_STATE });
    window.setTimeout(() => {
      const restored = JSON.parse(localStorage.getItem(`tad_save_${targetSlot}`) || '{}');
      setState({ ...DEFAULT_STATE, ...restored });
    }, 0);
  };

  const saveGame = () => {
    localStorage.setItem(`tad_save_${currentSlot}`, JSON.stringify(state));
    alert(`${state.name.trim() || 'Character'} saved to Slot ${currentSlot + 1}!`);
  };

  const baseData = CLASS_STATS[state.charClass];
  const customWep = (state.customEquips || []).find((e: any) => e.slot === 'weapon' && e.name === state.weapon);
  const customHead = (state.customEquips || []).find((e: any) => e.slot === 'head' && e.name === state.head);
  const customBody = (state.customEquips || []).find((e: any) => e.slot === 'body' && e.name === state.body);
  const customShield = (state.customEquips || []).find((e: any) => e.slot === 'shield' && e.name === state.shield);
  const wData = customWep || WEAPONS[state.weapon] || { damage: 0, attack: 0, speed: 0, properties: '' };
  const hData = customHead || HEAD_ARMOR[state.head] || { bonus: 0, attack: 0, speed: 0, passive: '' };
  const bData = customBody || BODY_ARMOR[state.body] || { bonus: 0, attack: 0, speed: 0, passive: '' };
  const sData = customShield || SHIELD_ARMOR[state.shield] || { bonus: 0, attack: 0, speed: 0, passive: '' };

  const equippedMods = [...(wData.mods || []), ...(hData.mods || []), ...(bData.mods || []), ...(sData.mods || []), ...(state.customMods || [])];
  const getMod = (stat: string) => equippedMods.filter((m: any) => m.stat === stat).reduce((sum: number, m: any) => sum + m.amount, 0);

  const hasBookHealing = state.inventory.some((it: any) => it?.itemKey === 'book_healing' || it?.name === 'Book of Healing');
  const hasTomeViolence = state.inventory.some((it: any) => it?.itemKey === 'tome_violence' || it?.name === 'Tome of Violence');
  const hasWishesProtection = state.inventory.some((it: any) => it?.itemKey === 'wishes_protection' || it?.name === 'Wishes of Protection');
  const hasAnyPassiveBook = hasBookHealing || hasTomeViolence || hasWishesProtection;

  let maxEp = baseData.max_ep;
  if (state.activeCurse === 'Bound to Darkness') maxEp = 75;
  else if (state.activeCurse === 'Indelible Fatigue') maxEp = 100;
  else if (state.activeCurse === 'Blinding Light') maxEp = 60;
  else if (state.activeCurse === 'Closed Mind') maxEp = 100;
  maxEp = Math.max(1, maxEp + getMod('maxEp'));

  let physEnd = baseData.phys_end + getMod('physEnd');
  let magEnd = baseData.mag_end + getMod('magEnd');
  let agility = baseData.agility + getMod('agility');
  let maxSpellSlots = 1;
  if (state.activeCurse === 'Indelible Fatigue') { magEnd -= 2; physEnd -= 2; }
  else if (state.activeCurse === 'Closed Mind') maxSpellSlots = 1;
  else maxSpellSlots = 3;

  const aeStats = state.armorEnchantments || {};
  const toughnessCount = (['head', 'body', 'shield'] as const).filter(slot => {
    const name = (state as any)[slot];
    return name && name !== 'None' && aeStats[name]?.enchantment === 'toughness';
  }).length;
  const wingsEquipped = state.head && state.head !== 'None' && aeStats[state.head]?.enchantment === 'wings_swiftness';

  const totalDef = Math.max(0, (hData.bonus || 0) + (bData.bonus || 0) + (sData.bonus || 0) + getMod('def') + (hasWishesProtection ? 1 : 0) + toughnessCount * 5);
  let totalCrit = (hData.attack || 0) + (bData.attack || 0) + (sData.attack || 0) + (wData.attack || 0) + getMod('crit');
  if (state.accessory === 'Lucky Charm') totalCrit += 1;
  if (state.accessory === 'Vessel of Anxiety') totalCrit += 2;

  let armorSpeed = (hData.speed || 0) + (bData.speed || 0) + (sData.speed || 0);
  if (['Mage', 'Rogue'].includes(state.charClass)) {
    if (hData.speed < 0) armorSpeed += hData.speed;
    if (bData.speed < 0) armorSpeed += bData.speed;
  }
  const totalSpd = armorSpeed + (wData.speed || 0) + getMod('spd') + (wingsEquipped ? 3 : 0);

  const epDebuffs = state.ep >= 70 ? { dmg: -16, agi: -7 } :
                    state.ep >= 50 ? { dmg: -12, agi: -5 } :
                    state.ep >= 30 ? { dmg: -8, agi: -3 } :
                    state.ep >= 20 ? { dmg: -5, agi: -2 } :
                    state.ep >= 10 ? { dmg: -3, agi: -1 } : { dmg: 0, agi: 0 };

  const isDowned = state.ep >= maxEp;
  const die = state.level >= 6 ? 'd20' : 'd6';
  const baseDmg = (wData.damage || 0) + (state.level - 1) + getMod('dmg');
  const finalDmg = baseDmg + epDebuffs.dmg;
  const levelBonus = state.level > 1 ? ` (+${state.level - 1})` : '';
  const finalAgi = agility + (state.level - 1) + epDebuffs.agi;

  const activeReactions = [...REACTIONS[state.charClass]];
  const activeReactionNames = new Set(activeReactions.map(r => r.name));
  [hData, bData, sData, wData].forEach(item => {
    if (item.grants) {
      item.grants.forEach((rName: string) => {
        if (activeReactionNames.has(rName)) return;

        // Normal equipment grants use the canonical reaction from data.ts.
        if (ALL_REACTIONS[rName]) {
          activeReactions.push(ALL_REACTIONS[rName]);
          activeReactionNames.add(rName);
          return;
        }

        // Homebrew weapon specials are also surfaced as reaction entries.
        // Their note comes from the weapon's properties; they don't invent
        // an EP cost or perform the special automatically.
        if (item === wData) {
          const specialNote = HOMEBREW_WEAPON_REACTION_NOTES[rName]
            || 'Weapon special — resolve this effect using the weapon rules.';
          activeReactions.push({
            name: rName,
            ep: '0',
            type: 'Physical',
            note: specialNote
          });
          activeReactionNames.add(rName);
        }
      });
    }
  });

  const adjustStat = (stat: 'hp' | 'ep', amount: number) => {
    setState(prev => {
      let newVal = prev[stat] + amount;
      if (stat === 'ep') newVal = Math.min(maxEp, newVal);
      if (stat === 'hp') newVal = Math.min(100, newVal);
      return { ...prev, [stat]: Math.max(0, newVal) };
    });
  };

  const adjustLevel = (amount: number) => setState(prev => ({ ...prev, level: Math.max(1, prev.level + amount) }));

  const rollDamage = () => {
    const roll = rollDice(`${die}`) + finalDmg;
    setLastRoll(`Damage Roll: ${die} (${roll - finalDmg}) + ${finalDmg} = ${roll}`);
  };

  const rollAttack = () => {
    const roll = rollDice('1d20');
    const total = roll + totalCrit;
    let msg = `Attack Roll: d20 (${roll}) + ${totalCrit} = ${total}`;
    if (roll === 20 || total >= 20) msg += `\nCRIT! Roll an extra d6 for damage.`;
    setLastRoll(msg);
  };

  const useMove = (move: any) => {
    const epRolled = rollDice(move.ep);
    const maxEpRoll = getMaxRoll(move.ep);
    const endurance = move.type === 'Magical' ? magEnd : physEnd;
    let finalEp = epRolled;
    let msg = `${move.name}: Rolled ${epRolled} EP`;
    if (endurance < 0) { finalEp = Math.max(0, epRolled - endurance); msg += `, ${endurance} Endurance (Always applies)`; }
    else if (endurance > 0) {
      if (epRolled === maxEpRoll && epRolled > 0) { finalEp = Math.max(0, epRolled - endurance); msg += ` (MAX ROLL!), -${endurance} Endurance`; }
      else msg += ` (Endurance inactive - need ${maxEpRoll} EP to trigger)`;
    }

    if (hasTomeViolence && VIOLENCE_SPELLS.includes(move.name) && finalEp > 0) {
      const halved = Math.floor(finalEp / 2);
      msg += ` | Tome of Violence: EP halved (${finalEp} → ${halved})`;
      finalEp = halved;
    }

    if (hasWishesProtection && PROTECTION_SPELLS.includes(move.name) && finalEp > 0) {
      const reduced = Math.max(0, finalEp - 1);
      msg += ` | Wishes of Protection: -1 EP (${finalEp} → ${reduced})`;
      finalEp = reduced;
    }

    if (hasBookHealing && HEALING_SPELLS.includes(move.name)) {
      const healBonus = rollDice('1d6');
      msg += ` | Book of Healing: +${healBonus} additional healing (1d6)`;
    }

    msg += ` → +${finalEp} EP`;
    setState(prev => ({ ...prev, ep: Math.min(maxEp, prev.ep + finalEp) }));
    setLastRoll(msg);
  };

  const customSkills: any[] = state.customSkills || [];
  const hasCustomSkill5 = customSkills.some((s: any) => s.milestone === 5);
  const hasCustomSkill10 = customSkills.some((s: any) => s.milestone === 10);
  const showCustomSkillMaker = (state.level === 5 && !hasCustomSkill5) || (state.level === 10 && !hasCustomSkill10);

  const createCustomSkill = () => {
    const name = customSkillName.trim();
    if (!name) return alert('Please enter a skill name.');
    const milestone = state.level === 5 ? 5 : state.level === 10 ? 10 : null;
    if (!milestone) return;
    if (customSkills.some((s: any) => s.milestone === milestone)) return alert(`You already created your level ${milestone} custom skill.`);
    const newSkill = {
      id: Date.now().toString(), milestone, name,
      epType: customSkillEpType,
      epValue: customSkillEpType === 'flat' ? Math.max(0, parseInt(customSkillEpValue, 10) || 0) : 0,
      description: customSkillDesc.trim(),
    };
    setState(prev => ({ ...prev, customSkills: [...(prev.customSkills || []), newSkill] }));
    setCustomSkillName(''); setCustomSkillDesc(''); setCustomSkillEpValue('10');
  };

  const useCustomSkill = (skill: any) => {
    if (!skill) return;
    let epGained = 0, msg = '';
    if (skill.epType === 'flat') { epGained = Math.max(0, skill.epValue || 0); msg = `${skill.name}: +${epGained} EP (flat)`; }
    else { epGained = rollDice(`1${skill.epType}`); msg = `${skill.name}: Rolled ${epGained} EP (1${skill.epType})`; }
    setState(prev => ({ ...prev, ep: Math.min(maxEp, prev.ep + epGained) }));
    setLastRoll(msg);
  };

  const addItemToInventory = (itemToAdd: any, currentInv: any[]) => {
    let newInv = [...currentInv];
    let remaining = itemToAdd.qty;
    for (let item of newInv) {
      if (item.name.toLowerCase() === itemToAdd.name.toLowerCase() && item.qty < 99) {
        const add = Math.min(remaining, 99 - item.qty);
        item.qty += add; remaining -= add;
      }
    }
    while (remaining > 0 && newInv.length < 10) {
      const add = Math.min(remaining, 99);
      newInv.push({ name: itemToAdd.name, qty: add, itemKey: itemToAdd.key || itemToAdd.itemKey, category: itemToAdd.category, note: itemToAdd.note });
      remaining -= add;
    }
    return { newInv, remaining };
  };

  const addItem = () => {
    const typed = itemNameInput.trim();
    if (!typed) return;
    const qty = Math.max(1, parseInt(itemQtyInput, 10) || 1);
    const matched = resolveItem(typed);
    const finalName = matched ? matched.name : typed;
    const { newInv, remaining } = addItemToInventory({ name: finalName, qty, key: matched?.key, category: matched?.category, note: matched?.note }, state.inventory);
    if (remaining > 0) alert("Inventory full!");
    setState({ ...state, inventory: newInv });
    setItemNameInput(''); setItemQtyInput('1'); setShowSuggestions(false);
  };

  const unequipWeapon = () => {
    if (!state.weapon || state.weapon === 'Unarmed') return;
    const oldWeapon = state.weapon;
    const dbItem = ITEM_DATABASE.find(i => i.name === oldWeapon);
    const custom = (state.customEquips || []).find((e: any) => e.name === oldWeapon);
    const itemToAdd = dbItem
      ? { name: dbItem.name, qty: 1, key: dbItem.key, category: dbItem.category, note: dbItem.note }
      : custom ? { name: custom.name, qty: 1, key: custom.name.toLowerCase().replace(/\s+/g, '_'), category: 'weapon', note: custom.note || '' }
      : { name: oldWeapon, qty: 1 };
    const { newInv, remaining } = addItemToInventory(itemToAdd, state.inventory);
    if (remaining > 0) { setLastRoll("Inventory full! Cannot unequip."); return; }
    setState({ ...state, weapon: 'Unarmed', inventory: newInv });
    setLastRoll(`Unequipped ${oldWeapon}.`);
  };

  const handleUseItem = (index: number) => {
    const item = state.inventory[index];
    const key = item.itemKey || item.name.toLowerCase().replace(/\s+/g, '_');

    if (PASSIVE_BOOK_KEYS.includes(key)) {
      setLastRoll(`✦ ${item.name} is passive — it grants its bonus while held in inventory. No need to use it. (Remove from inventory to lose the bonus.)`);
      return;
    }

    if (ENCHANTMENT_UNLOCK_KEYS.includes(key)) {
      const ae = state.armorEnchantments || {};
      const candidates: { slot: 'weapon' | 'head' | 'body' | 'shield'; name: string }[] = [];

      if (state.weapon && state.weapon !== 'Unarmed' && !state.weaponEnchantments[state.weapon]?.unlocked) {
        candidates.push({ slot: 'weapon', name: state.weapon });
      }
      if (state.head && state.head !== 'None' && !ae[state.head]?.unlocked) {
        candidates.push({ slot: 'head', name: state.head });
      }
      if (state.body && state.body !== 'None' && !ae[state.body]?.unlocked) {
        candidates.push({ slot: 'body', name: state.body });
      }
      if (state.shield && state.shield !== 'None' && !ae[state.shield]?.unlocked) {
        candidates.push({ slot: 'shield', name: state.shield });
      }

      if (candidates.length === 0) {
        const anyEquipped = (state.weapon && state.weapon !== 'Unarmed')
          || state.head !== 'None' || state.body !== 'None' || state.shield !== 'None';
        setLastRoll(anyEquipped
          ? `All equipped items are already prepared for enchantment. ${item.name} not consumed.`
          : `Equip a weapon or armor first before using ${item.name}.`);
        return;
      }

      let chosen = candidates[0];
      if (candidates.length > 1) {
        const list = candidates.map((c, i) => `${i + 1}. ${c.name} (${c.slot})`).join('\n');
        const answer = window.prompt(`Prepare which item for enchantment?\n\n${list}\n\nEnter a number (1-${candidates.length}):`, '1');
        if (answer === null) return;
        const idx = parseInt(answer, 10) - 1;
        if (isNaN(idx) || !candidates[idx]) { setLastRoll('Invalid selection.'); return; }
        chosen = candidates[idx];
      }

      const newInv = [...state.inventory];
      newInv[index].qty -= 1;
      if (newInv[index].qty <= 0) newInv.splice(index, 1);

      if (chosen.slot === 'weapon') {
        setState({
          ...state, inventory: newInv,
          weaponEnchantments: { ...state.weaponEnchantments, [chosen.name]: { ...(state.weaponEnchantments[chosen.name] || {}), unlocked: true } },
        });
      } else {
        setState({
          ...state, inventory: newInv,
          armorEnchantments: { ...ae, [chosen.name]: { ...(ae[chosen.name] || {}), unlocked: true, slot: chosen.slot } },
        });
      }
      setLastRoll(`✦ ${item.name} used! ${chosen.name} is now ready for a permanent enchantment.`);
      return;
    }

    if (key === 'arquebus') {
      let powderCount = 0, pebbleCount = 0, nailCount = 0;
      state.inventory.forEach(i => {
        if (i.itemKey === 'blackpowder' || i.name === 'Blackpowder') powderCount += i.qty;
        if (i.itemKey === 'pebble' || i.name === 'Pebble') pebbleCount += i.qty;
        if (i.itemKey === 'nails' || i.name === 'Nails') nailCount += i.qty;
      });
      if (powderCount >= 4 && (pebbleCount >= 1 || nailCount >= 1)) {
        let tempInv = JSON.parse(JSON.stringify(state.inventory));
        let needed = 4;
        for (let i = 0; i < tempInv.length; i++) {
          if (tempInv[i].itemKey === 'blackpowder' || tempInv[i].name === 'Blackpowder') {
            const take = Math.min(needed, tempInv[i].qty); tempInv[i].qty -= take; needed -= take; if (needed <= 0) break;
          }
        }
        needed = 1;
        for (let i = 0; i < tempInv.length; i++) {
          if (tempInv[i].itemKey === 'nails' || tempInv[i].name === 'Nails' || tempInv[i].itemKey === 'pebble' || tempInv[i].name === 'Pebble') {
            const take = Math.min(needed, tempInv[i].qty); tempInv[i].qty -= take; needed -= take; if (needed <= 0) break;
          }
        }
        tempInv = tempInv.filter((i: any) => i.qty > 0);
        setState({ ...state, inventory: tempInv });
        setLastRoll('Fired the Arquebus! (Consumed 4 Blackpowder and 1 Nail/Pebble.)');
      } else setLastRoll('Failed to fire Arquebus. Need 4 Blackpowder and 1 Nail or Pebble.');
      return;
    }

    if (key === 'ballista') {
      let arrowCount = 0;
      state.inventory.forEach(i => { if (i.itemKey === 'arrows' || i.name === 'Arrows') arrowCount += i.qty; });
      if (arrowCount >= 1) {
        let tempInv = JSON.parse(JSON.stringify(state.inventory));
        let needed = 1;
        for (let i = 0; i < tempInv.length; i++) {
          if (tempInv[i].itemKey === 'arrows' || tempInv[i].name === 'Arrows') {
            const take = Math.min(needed, tempInv[i].qty); tempInv[i].qty -= take; needed -= take; if (needed <= 0) break;
          }
        }
        tempInv = tempInv.filter((i: any) => i.qty > 0);
        setState({ ...state, inventory: tempInv });
        setLastRoll('Fired the Ballista! (Consumed 1 Arrow.)');
      } else setLastRoll('Failed to fire Ballista. Need 1 Arrow.');
      return;
    }

    let newHp = state.hp;
    let newEp = state.ep;
    let newEffects = [...state.effects];
    let newInfectedEndTime = state.infectedEndTime;
    let newInv = [...state.inventory];
    let newRecipes = [...state.learnedRecipes];
    let newHead = state.head, newBody = state.body, newShield = state.shield, newWeapon = state.weapon;
    let newAccessory = state.accessory || 'None';
    let newLearnedSkills = [...state.learnedSkills];
    let newLearnedSpells = [...state.learnedSpells];
    let newPermanent = [...(state.permanentEffects || [])];
    let msg = `Used ${item.name}! `;

    const dbItem = ITEM_DATABASE.find(i => i.key === key);
    const isBook = item.category === 'book';
    const permanent = state.permanentEffects || [];

    const isHead = !!HEAD_ARMOR[item.name] || (state.customEquips || []).some((e: any) => e.slot === 'head' && e.name === item.name);
    const isBody = !!BODY_ARMOR[item.name] || (state.customEquips || []).some((e: any) => e.slot === 'body' && e.name === item.name);
    const isShield = !!SHIELD_ARMOR[item.name] || (state.customEquips || []).some((e: any) => e.slot === 'shield' && e.name === item.name);
    const isWeapon = !!WEAPONS[item.name] || (state.customEquips || []).some((e: any) => e.slot === 'weapon' && e.name === item.name);
    const isAccessory = (item.category === 'charm' || item.category === 'equipment') && !isHead && !isBody && !isShield && !isWeapon;

    if (isHead || isBody || isShield || isWeapon || isAccessory) {
      const currentlyEquipped = isHead ? newHead : isBody ? newBody : isShield ? newShield : isWeapon ? newWeapon : newAccessory;
      if (currentlyEquipped === item.name) { setLastRoll(`${item.name} is already equipped.`); return; }
      let oldItemName = 'None';
      let slotName = '';
      if (isHead) { oldItemName = newHead; newHead = item.name; slotName = 'Head'; }
      else if (isBody) { oldItemName = newBody; newBody = item.name; slotName = 'Body'; }
      else if (isShield) { oldItemName = newShield; newShield = item.name; slotName = 'Shield'; }
      else if (isWeapon) { oldItemName = newWeapon; newWeapon = item.name; slotName = 'Weapon'; }
      else if (isAccessory) { oldItemName = newAccessory; newAccessory = item.name; slotName = 'Accessory'; }
      newInv.splice(index, 1);
      if (oldItemName && oldItemName !== 'None' && oldItemName !== 'Unarmed') {
        const oldDbItem = ITEM_DATABASE.find(i => i.name === oldItemName);
        const oldCustom = (state.customEquips || []).find((e: any) => e.name === oldItemName);
        let itemToAdd;
        if (oldDbItem) itemToAdd = { name: oldDbItem.name, qty: 1, key: oldDbItem.key, category: oldDbItem.category, note: oldDbItem.note };
        else if (oldCustom) itemToAdd = { name: oldCustom.name, qty: 1, key: oldCustom.name.toLowerCase().replace(/\s+/g, '_'), category: oldCustom.slot === 'weapon' ? 'weapon' : 'armor', note: oldCustom.note || '' };
        else itemToAdd = { name: oldItemName, qty: 1 };
        const { newInv: invWithOld } = addItemToInventory(itemToAdd, newInv);
        newInv = invWithOld;
      }
      msg += `Equipped ${item.name} to ${slotName}.`;
      if (oldItemName !== 'None' && oldItemName !== 'Unarmed') msg += ` ${oldItemName} returned to inventory.`;
      setState({ ...state, head: newHead, body: newBody, shield: newShield, weapon: newWeapon, accessory: newAccessory, inventory: newInv });
      setLastRoll(msg);
      return;
    }

    if (key === 'black_book') {
      if (state.blackBookResult) {
        if (!confirm(`Black Book was already used (${state.blackBookResult === 'insanity' ? 'Permanent Insanity' : 'Dark Fate'}). Re-roll anyway?`)) return;
      }
      const isHeads = Math.random() > 0.5;
      const inv = [...state.inventory];
      inv[index].qty -= 1;
      if (inv[index].qty <= 0) inv.splice(index, 1);

      if (isHeads) {
        if (!newEffects.includes('Insanity')) newEffects.push('Insanity');
        if (!newPermanent.includes('Insanity')) newPermanent.push('Insanity');
        setState({ ...state, effects: newEffects, permanentEffects: newPermanent, blackBookResult: 'insanity', inventory: inv });
        setLastRoll('Black Book (Heads): PERMANENT INSANITY.\n\nSupport spells and Visions of the Imminent are now inaccessible. This cannot be undone.');
      } else {
        const harmingSpell = SPELLBOOK.find(s => s.name === 'Harming');
        const filteredSpells = newLearnedSpells.filter(s => s.level !== 1);
        if (harmingSpell) filteredSpells.push(harmingSpell);
        setState({
          ...state,
          learnedSpells: filteredSpells,
          activeCurse: 'Bound to Darkness',
          blackBookResult: 'darkFate',
          darkFateLevel2Processed: false,
          inventory: inv,
        });
        setLastRoll('Black Book (Tails): DARK FATE activated.\n\nCurse set to Bound to Darkness. Level 1 spells replaced with Harming. At Level 2 you will automatically gain Injuring (Harming removed). At Level 6 you will choose between Tearing and Terror of Souls.');
      }
      return;
    }

    if (key === 'healing_vial') { newHp += 10; msg += `Healed 10 HP.`; }
    else if (key === 'healing_potion') { newHp += 20; msg += `Healed 20 HP.`; }
    else if (key === 'ether') { newEp = Math.max(0, newEp - 30); msg += `Removed 30 EP.`; }
    else if (key === 'large_ether') { newEp = 0; msg += `Removed ALL EP.`; }
    else if (key === 'refreshing_herb') {
      newEffects = newEffects.filter(e => permanent.includes(e) || !['Poison', 'Blinded', 'Confusion', 'Injured', 'Paralyzed', 'Incapacitated'].includes(e));
      msg += `Removed negative effects (permanent ones remain).`;
    }
    else if (key === 'cure_all') { newEffects = [...permanent]; newInfectedEndTime = 0; msg += `Removed ALL effects (permanent ones remain).`; }
    else if (key === 'combustive_vial') { msg += `Thrown! 3d6 fire damage to all enemies.`; }
    else if (key === 'smoke_pot') { if (!newEffects.includes('Blinded')) newEffects.push('Blinded'); msg += `Thrown! Blinded.`; }
    else if (dbItem?.teachesRecipe || dbItem?.teachesRecipes) {
      const recipesToLearn: string[] = [];
      if (dbItem.teachesRecipe) recipesToLearn.push(dbItem.teachesRecipe);
      if (dbItem.teachesRecipes) recipesToLearn.push(...dbItem.teachesRecipes);
      let learnedCount = 0;
      for (const rKey of recipesToLearn) if (!newRecipes.includes(rKey)) { newRecipes.push(rKey); learnedCount++; }
      msg += learnedCount > 0 ? `Learned ${learnedCount} new crafting recipe(s)!` : `You already know all these recipes.`;
    }
    else if (BOOK_LEARNING_MAP[key]) {
      const learnData = BOOK_LEARNING_MAP[key];
      if (learnData.kind === 'skill') {
        const skill = SCROLL_SKILLS.find(s => s.name === learnData.name);
        if (skill && !newLearnedSkills.some(s => s.name === skill.name)) { newLearnedSkills = [...newLearnedSkills, skill]; msg += `Learned skill: ${skill.name}!`; }
        else if (skill) msg += `Already know ${skill.name}.`;
      } else if (learnData.kind === 'spell') {
        const spell = SPELLBOOK.find(s => s.name === learnData.name);
        if (spell && !newLearnedSpells.some(s => s.name === spell.name)) { newLearnedSpells = [...newLearnedSpells, spell]; msg += `Learned spell: ${spell.name}!`; }
        else if (spell) msg += `Already know ${spell.name}.`;
      } else if (learnData.kind === 'spellChoice' && learnData.choices) {
        let learnedOne = false;
        for (const choiceName of learnData.choices) {
          const spell = SPELLBOOK.find(s => s.name === choiceName);
          if (spell && !newLearnedSpells.some(s => s.name === spell.name)) {
            newLearnedSpells = [...newLearnedSpells, spell];
            msg += `Learned spell: ${spell.name}!`;
            learnedOne = true;
            break;
          }
        }
        if (!learnedOne) msg += `Already know all spells from this book.`;
      } else if (learnData.kind === 'coinflip') {
        const isHeads = Math.random() > 0.5;
        if (isHeads) {
          const spell = SPELLBOOK.find(s => s.name === learnData.coinSuccess);
          if (spell && !newLearnedSpells.some(s => s.name === spell.name)) { newLearnedSpells = [...newLearnedSpells, spell]; msg += `Coinflip HEADS! Learned spell: ${spell.name}!`; }
          else msg += `Coinflip HEADS but already know ${learnData.coinSuccess}.`;
        } else {
          if (learnData.coinFailEffect === 'Insanity') {
            if (!newEffects.includes('Insanity')) newEffects.push('Insanity');
            msg += `Coinflip TAILS! Gained Insanity.`;
          } else msg += `Coinflip TAILS. No effect.`;
        }
      }
    }
    else if (isBook) { msg += `Read. (No automated effect — apply per the book's description.)`; }
    else if (item.category === 'material') { setLastRoll(`${item.name} cannot be used directly. Use it in the Crafting menu.`); return; }
    else { msg += `No immediate effect, but consumed.`; }

    newInv[index].qty -= 1;
    if (newInv[index].qty <= 0) newInv.splice(index, 1);
    newHp = Math.min(100, Math.max(0, newHp));
    newEp = Math.min(maxEp, Math.max(0, newEp));

    setState({
      ...state, hp: newHp, ep: newEp, effects: newEffects, infectedEndTime: newInfectedEndTime,
      inventory: newInv, learnedRecipes: newRecipes, learnedSkills: newLearnedSkills, learnedSpells: newLearnedSpells,
      permanentEffects: newPermanent,
    });
    setLastRoll(msg);
  };

  const triggerCharm = () => {
    const acc = state.accessory;
    if (!acc || acc === 'None') return;
    const dbItem = ITEM_DATABASE.find(i => i.name === acc);
    if (!dbItem || dbItem.category !== 'charm') return;
    let msg = `Triggered ${acc}! `;
    let newHp = state.hp, newEp = state.ep;
    if (acc === 'Lucky Charm') { const roll = rollDice('1d4'); msg += `Rolled d4: ${roll}. Add to next attack.`; }
    else if (acc === 'Restorative Charm') {
      const heal = rollDice('1d4'); const epLoss = rollDice('1d4');
      newHp = Math.min(100, newHp + heal); newEp = Math.max(0, newEp - epLoss);
      msg += `Healed ${heal} HP, lost ${epLoss} EP.`;
    } else if (acc === 'Vessel of Otherworldly Influence') { msg += `Passive: +5 Magical Endurance.`; }
    else if (acc === 'Vessel of Anxiety') { const roll = rollDice('1d6'); msg += `Rolled d6: ${roll}. Add to next attack.`; }
    else if (acc === "Puss' Boots") { msg += `Passive — no trigger needed. When faster than target: +2 attack roll. When evading/running: +2 Speed.`; }
    else msg += `No special trigger effect defined.`;
    setState({ ...state, hp: newHp, ep: newEp });
    setLastRoll(msg);
  };

  const startCraft = (recipe: any) => {
    let canCraft = true;
    for (const ing of recipe.ingredients) {
      const total = state.inventory.filter(invItem =>
        (invItem.itemKey || invItem.name.toLowerCase().replace(/\s+/g, '_')) === ing.key
        || invItem.name.toLowerCase() === ing.name.toLowerCase()
      ).reduce((sum, invItem) => sum + invItem.qty, 0);
      if (total < ing.qty) { canCraft = false; break; }
    }
    if (!canCraft) return alert("Missing ingredients!");

    // Instant craft (no puzzle) for:
    //   • Artificers (all recipes)
    //   • Everyone for basic recipes: Torch, Wooden Shield
    //   • Mages for Alchemia (potion) recipes
    const isInstantCraft =
      state.charClass === 'Artificer'
      || ALWAYS_INSTANT_CRAFT_KEYS.includes(recipe.key)
      || (state.charClass === 'Mage' && ALCHEMIA_RECIPE_KEYS.includes(recipe.key));

    if (isInstantCraft) {
      let tempInv = JSON.parse(JSON.stringify(state.inventory));
      for (const ing of recipe.ingredients) {
        let needed = ing.qty;
        for (let i = 0; i < tempInv.length; i++) {
          const invKey = tempInv[i].itemKey || tempInv[i].name.toLowerCase().replace(/\s+/g, '_');
          if (invKey === ing.key || tempInv[i].name.toLowerCase() === ing.name.toLowerCase()) {
            const deduct = Math.min(needed, tempInv[i].qty);
            tempInv[i].qty -= deduct;
            needed -= deduct;
            if (needed <= 0) break;
          }
        }
      }
      tempInv = tempInv.filter((item: any) => item.qty > 0);
      const { newInv: finalInv, remaining } = addItemToInventory(
        { name: recipe.name, qty: 1, key: recipe.key, category: recipe.category, note: recipe.note },
        tempInv
      );
      if (remaining > 0) alert("Inventory full! Crafted item lost.");
      else setLastRoll(`Crafted 1x ${recipe.name}!`);
      setState({ ...state, inventory: finalInv });
      return;
    }

    // Otherwise: puzzle flow
    setCraftingRecipe(recipe);
    if (recipe.isSimple) {
      setPuzzleType('norinori');
      const newGrid = generateNorinori();
      setPuzzleGrid(newGrid.map(row => row.map(cell => ({ ...cell, isBlack: false }))));
    } else {
      setPuzzleType('kurodoko');
      const newGrid = generateKurodoko(6);
      setPuzzleGrid(newGrid.map(row => row.map(cell => ({ ...cell, isBlack: false }))));
    }
    setShowPuzzle(true);
    setPuzzleError('');
    setShowHelp(false);
  };

  const checkPuzzle = () => {
    const isValid = puzzleType === 'norinori' ? isValidNorinori(puzzleGrid) : isValidKurodoko(puzzleGrid);
    let tempInv = JSON.parse(JSON.stringify(state.inventory));
    for (const ing of craftingRecipe.ingredients) {
      let needed = ing.qty;
      for (let i = 0; i < tempInv.length; i++) {
        const invKey = tempInv[i].itemKey || tempInv[i].name.toLowerCase().replace(/\s+/g, '_');
        if (invKey === ing.key || tempInv[i].name.toLowerCase() === ing.name.toLowerCase()) {
          const deduct = Math.min(needed, tempInv[i].qty); tempInv[i].qty -= deduct; needed -= deduct; if (needed <= 0) break;
        }
      }
    }
    tempInv = tempInv.filter((item: any) => item.qty > 0);
    if (isValid) {
      const { newInv: finalInv, remaining } = addItemToInventory({ name: craftingRecipe.name, qty: 1, key: craftingRecipe.key, category: craftingRecipe.category, note: craftingRecipe.note }, tempInv);
      if (remaining > 0) alert("Inventory full! Crafted item lost.");
      else setLastRoll(`Crafted 1x ${craftingRecipe.name}!`);
      setState({ ...state, inventory: finalInv });
    } else {
      setState({ ...state, inventory: tempInv });
      setLastRoll("Crafting failed! Materials destroyed.");
    }
    setShowPuzzle(false);
  };

  const toggleEffect = (effect: string) => {
    if ((state.permanentEffects || []).includes(effect)) { alert(`${effect} is permanent and cannot be removed.`); return; }
    if (state.effects.includes(effect)) {
      setState({ ...state, effects: state.effects.filter(e => e !== effect), infectedEndTime: effect === 'Infected' ? 0 : state.infectedEndTime });
    } else {
      if (state.effects.length >= 5) return alert('Max 5 effects allowed.');
      setState({ ...state, effects: [...state.effects, effect], infectedEndTime: effect === 'Infected' ? Date.now() + 1800000 : state.infectedEndTime });
    }
  };

  const triggerEffects = () => {
    let log: string[] = [];
    let newHp = state.hp, newEp = state.ep;
    for (const eff of state.effects) {
      const data = STATUS_EFFECTS[eff];
      if (data.trigger === 'damage') { const dmg = data.dice ? rollDice(data.dice) : data.fixed; newHp = Math.max(0, newHp - dmg); log.push(`${eff}: -${dmg} HP`); }
      else if (data.trigger === 'heal') { const heal = rollDice(data.dice); newHp += heal; log.push(`${eff}: +${heal} HP`); }
      else if (data.trigger === 'damage_ep') { newHp = Math.max(0, newHp - data.fixed); newEp += data.ep; log.push(`${eff}: -${data.fixed} HP, +${data.ep} EP`); }
    }
    if (log.length === 0) return alert("No active damage/healing effects triggered.");
    newHp = Math.min(100, Math.max(0, newHp));
    newEp = Math.min(maxEp, Math.max(0, newEp));
    setState({ ...state, hp: newHp, ep: newEp });
    setLastRoll(log.join("\n"));
  };

  const getSpellStatus = (spell: any): { allowed: boolean, reason: string } => {
    const currentSpells = state.learnedSpells;
    if (currentSpells.some((s: any) => s.name === spell.name)) return { allowed: false, reason: '' };
    if (spell.level > state.level) return { allowed: false, reason: `Requires Level ${spell.level}` };
    const levelSpells = currentSpells.filter((s: any) => s.level === spell.level);
    if (levelSpells.length >= maxSpellSlots) return { allowed: false, reason: `Max ${maxSpellSlots} spells of this level` };
    const spellNames = currentSpells.map((s: any) => s.name);
    const replaces =
      (spell.name === 'Injuring' && spellNames.includes('Harming')) ||
      (spell.name === 'Arcane Shield' && spellNames.some((n: string) => ['Light Shield', 'Simple Protection'].includes(n))) ||
      (['Tearing', 'Terror of Souls'].includes(spell.name) && spellNames.includes('Injuring'));
    if (!replaces) {
      if (spellNames.includes('Ultimate Healing')) return { allowed: false, reason: 'Blocked by Ultimate Healing' };
      if (spellNames.includes('Light Shield') && currentSpells.length >= 2) return { allowed: false, reason: 'Blocked by Light Shield' };
      if (spell.name === 'Ultimate Healing' && currentSpells.length > 0) return { allowed: false, reason: 'Must be your only spell' };
      if (spell.name === 'Light Shield' && currentSpells.length < 2) return { allowed: false, reason: 'Requires 2 other spells' };
      const hasLimiter = spellNames.some((n: string) => ['Harming', 'Simple Protection', 'Injuring', 'Arcane Shield'].includes(n));
      if (hasLimiter && currentSpells.length >= 2) return { allowed: false, reason: 'A learned spell limits you to 2 total spells' };
      if (['Harming', 'Simple Protection', 'Injuring', 'Arcane Shield'].includes(spell.name) && currentSpells.length >= 2) return { allowed: false, reason: 'This spell limits you to 2 total spells' };
      if (spell.level === 6 && levelSpells.length >= 1) return { allowed: false, reason: 'Only 1 Level 6 spell allowed' };
    } else {
      if (spell.level === 6 && (spellNames.includes('Tearing') || spellNames.includes('Terror of Souls'))) return { allowed: false, reason: 'Already have a Level 6 spell' };
    }
    return { allowed: true, reason: '' };
  };

  // ---- BRUTALIST STYLE TOKENS ----
  const card = 'bg-white border-2 border-black p-2 space-y-2 shadow-[3px_3px_0_0_black]';
  const inp = 'w-full bg-white text-black border-2 border-black p-1.5 text-sm focus:outline-none focus:bg-yellow-50';
  const lbl = 'block text-[10px] font-bold text-black mb-1 uppercase tracking-wider';
  const btnBase = 'font-bold text-sm border-2 border-black shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none py-2 px-2';
  const btnBlue = `${btnBase} bg-blue-600 hover:bg-blue-500 text-white`;
  const btnRed = `${btnBase} bg-red-600 hover:bg-red-500 text-white`;
  const btnGreen = `${btnBase} bg-green-600 hover:bg-green-500 text-white`;
  const btnAmber = `${btnBase} bg-amber-500 hover:bg-amber-400 text-black`;
  const btnGray = `${btnBase} bg-gray-200 hover:bg-gray-300 text-black`;
  const btnPurple = `${btnBase} bg-purple-600 hover:bg-purple-500 text-white`;
  const badge = 'text-[9px] uppercase tracking-wider border-2 border-black px-1 py-0.5 font-bold';

  const ListItem = ({ item, type }: { item: any, type: 'spell' | 'skill' }) => {
    const isLearned = type === 'spell'
      ? state.learnedSpells.some((s: any) => s.name === item.name)
      : state.learnedSkills.some((s: any) => s.name === item.name);
    const status = type === 'spell' ? getSpellStatus(item) : { allowed: true, reason: '' };
    const isPermanentInsanity = (state.permanentEffects || []).includes('Insanity');
    const blockedByInsanity = isPermanentInsanity && type === 'spell' && (item.type || '').toLowerCase().includes('support');
    const blockedByVisions = isPermanentInsanity && item.name === 'Visions of the Imminent';

    const handleToggle = () => {
      if (blockedByInsanity || blockedByVisions) return;
      if (isLearned) {
        if (type === 'spell') setState({ ...state, learnedSpells: state.learnedSpells.filter((s: any) => s.name !== item.name) });
        else setState({ ...state, learnedSkills: state.learnedSkills.filter((s: any) => s.name !== item.name) });
      } else {
        if (type === 'spell') {
          if (!status.allowed) return;
          let newSpells = [...state.learnedSpells];
          if (item.name === 'Injuring') newSpells = newSpells.filter((s: any) => s.name !== 'Harming');
          if (item.name === 'Arcane Shield') newSpells = newSpells.filter((s: any) => !['Light Shield', 'Simple Protection'].includes(s.name));
          if (['Tearing', 'Terror of Souls'].includes(item.name)) newSpells = newSpells.filter((s: any) => !['Injuring', 'Tearing', 'Terror of Souls'].includes(s.name));
          setState({ ...state, learnedSpells: [...newSpells, item] });
        } else {
          setState({ ...state, learnedSkills: [...state.learnedSkills, item] });
        }
      }
    };

    return (
      <div className="flex justify-between items-start py-2 border-b-2 border-black last:border-0 gap-2">
        <div className="pr-1 min-w-0">
          <p className={`font-bold text-xs ${isLearned ? 'text-blue-700' : 'text-black'}`}>{item.name}</p>
          <p className="text-[10px] text-gray-700 mt-0.5 leading-tight">{item.ep} EP — {item.note}</p>
          {!isLearned && !status.allowed && status.reason && <p className="text-[9px] text-red-700 mt-1 font-bold">{status.reason}</p>}
          {isPermanentInsanity && !isLearned && (blockedByInsanity || blockedByVisions) && <p className="text-[9px] text-purple-700 mt-1 font-bold">Blocked by permanent Insanity.</p>}
        </div>
        <div className="flex gap-1 shrink-0">
          {isLearned && <button onClick={() => useMove(item)} className={`${btnGray} py-1 px-2 text-[10px]`}>Use</button>}
          {isLearned ? (
            <button onClick={handleToggle} className={`${btnRed} py-1 px-2 text-[10px]`}>Forget</button>
          ) : (
            <button onClick={handleToggle} disabled={!status.allowed || blockedByInsanity || blockedByVisions}
              className={`${status.allowed && !blockedByInsanity && !blockedByVisions ? btnBlue : 'bg-gray-200 text-gray-400 border-2 border-gray-400 cursor-not-allowed shadow-none'} py-1 px-2 text-[10px] font-bold`}>
              Learn
            </button>
          )}
        </div>
      </div>
    );
  };

  const allSuggestions = [...ITEM_DATABASE, ...(state.customItems || []), ...(state.customEquips || [])];
  const getSuggestions = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allSuggestions.filter(item => item.name.toLowerCase().includes(q)).slice(0, 6);
  };
  const suggestions = showSuggestions ? getSuggestions(itemNameInput) : [];
  const resolvedPreview = itemNameInput.trim() ? resolveItem(itemNameInput) : null;
  const willRename = resolvedPreview && resolvedPreview.name.toLowerCase() !== itemNameInput.trim().toLowerCase();
  const accItem = ITEM_DATABASE.find(i => i.name === state.accessory);
  const isCharmEquipped = accItem && accItem.category === 'charm';

  const addCustomMod = () => {
    const name = modNameInput.trim() || 'Custom Effect';
    const amount = parseInt(modAmountInput, 10);
    if (isNaN(amount)) return alert("Please enter a valid number.");
    setState({ ...state, customMods: [...(state.customMods || []), { id: Date.now().toString(), name, stat: modStatInput, amount }] });
    setModNameInput('');
  };
  const removeCustomMod = (id: string) => setState({ ...state, customMods: (state.customMods || []).filter((m: any) => m.id !== id) });

  const handleCreateCustom = () => {
    const name = customName.trim();
    if (!name) return alert("Please enter a name.");
    if (makerType === 'item') {
      const newItem = { key: name.toLowerCase().replace(/\s+/g, '_'), name, category: 'consumable', note: customDesc.trim() };
      setState({ ...state, customItems: [...(state.customItems || []), newItem], inventory: [...state.inventory, { name: newItem.name, qty: 1, itemKey: newItem.key, category: newItem.category, note: newItem.note }] });
    } else {
      const newEquip = {
        name, slot: equipSlot,
        damage: equipSlot === 'weapon' ? (parseInt(equipDmg) || 0) : 0,
        attack: equipSlot === 'weapon' ? (parseInt(equipCrit) || 0) : 0,
        bonus: (equipSlot === 'head' || equipSlot === 'body' || equipSlot === 'shield') ? (parseInt(equipDef) || 0) : 0,
        speed: 0, properties: '', passive: '', note: customDesc.trim(), mods: equipMods
      };
      setState({ ...state, customEquips: [...(state.customEquips || []), newEquip], inventory: [...state.inventory, { name: newEquip.name, qty: 1, itemKey: name.toLowerCase().replace(/\s+/g, '_'), category: equipSlot === 'weapon' ? 'weapon' : 'armor', note: newEquip.note }] });
    }
    setCustomName(''); setCustomDesc(''); setEquipDmg('0'); setEquipCrit('0'); setEquipDef('0'); setEquipMods([]);
  };

  const addEquipMod = () => {
    const amount = parseInt(tempModAmount, 10);
    if (isNaN(amount)) return;
    setEquipMods([...equipMods, { stat: tempModStat, amount }]);
    setTempModAmount('0');
  };
  const removeEquipMod = (index: number) => setEquipMods(equipMods.filter((_, i) => i !== index));

  const currentWeaponEns = (state.weaponEnchantments || {})[state.weapon];
  const isCurrentWeaponUnlocked = currentWeaponEns?.unlocked === true;
  const currentEnchantmentKey = currentWeaponEns?.enchantment || null;
  const currentEnchantmentData = currentEnchantmentKey ? ENCHANTMENTS.find(e => e.key === currentEnchantmentKey) || null : null;

  const isItemUsable = (it: any) => {
    const cat = it.category || '';
    if (['consumable', 'equipment', 'book', 'charm', 'weapon', 'shield', 'armor'].includes(cat)) return true;
    const k = it.itemKey || it.name.toLowerCase().replace(/\s+/g, '_');
    return ENCHANTMENT_UNLOCK_KEYS.includes(k);
  };

  const chooseDarkFateL6Spell = (choice: 'tearing' | 'terror') => {
    if (!confirm(`Choose ${choice === 'tearing' ? 'Tearing' : 'Terror of Souls'} as your Level 6 spell? This cannot be changed.`)) return;
    const spellName = choice === 'tearing' ? 'Tearing' : 'Terror of Souls';
    const spell = SPELLBOOK.find(s => s.name === spellName);
    if (!spell) { alert(`Could not find ${spellName} in the spellbook.`); return; }
    setState(prev => {
      const filtered = prev.learnedSpells.filter(s => !['Injuring', 'Tearing', 'Terror of Souls'].includes(s.name));
      return {
        ...prev,
        darkFateL6Choice: choice,
        darkFateL6Learned: true,
        learnedSpells: [...filtered, spell],
      };
    });
    setLastRoll(`Dark Fate: Learned ${spellName}!`);
  };

  const tabs: { id: 'main' | 'inventory' | 'spells' | 'skills' | 'effects' | 'curses' | 'notes'; label: string }[] = [
    { id: 'main', label: 'MAIN' },
    { id: 'inventory', label: 'INV' },
    { id: 'spells', label: 'SPELLS' },
    { id: 'skills', label: 'SKILLS' },
    { id: 'effects', label: 'EFFECTS' },
    { id: 'curses', label: 'CURSES' },
    { id: 'notes', label: 'NOTES' },
  ];

  return (
    <div
      className="min-h-screen bg-gray-100 text-black pb-24"
      style={{ fontFamily: '"Courier New", Courier, monospace' }}
    >
      <div className="max-w-md mx-auto p-2">
        <h1 className="text-lg font-bold text-center mb-1 uppercase tracking-widest border-b-4 border-black pb-1">
          T.A.D. Sheet
        </h1>
        <p className="text-center text-[9px] text-gray-500 mb-1">bundle: {activeVersion}</p>
        {state.name.trim() ? (
          <p className="text-center text-xs mb-2 italic">— {state.name.trim()} —</p>
        ) : (
          <div className="mb-2" />
        )}

        {state.blackBookResult && (
          <div className="bg-purple-100 border-2 border-black p-1.5 mb-2 shadow-[2px_2px_0_0_black]">
            <p className="text-[10px] font-bold text-black text-center uppercase tracking-wider">
              ⚠ Black Book: {state.blackBookResult === 'insanity' ? 'Permanent Insanity' : 'Dark Fate'}
            </p>
            {state.blackBookResult === 'darkFate' && (
              <p className="text-[9px] text-black mt-0.5 text-center">
                L2: {state.darkFateLevel2Processed ? '✓ Injuring' : 'pending'} · L6: {state.darkFateL6Choice ? (state.darkFateL6Choice === 'tearing' ? 'Tearing' : 'Terror') : 'pending'} {state.darkFateL6Learned ? '(learned)' : ''}
              </p>
            )}
          </div>
        )}

        <div className="flex bg-white border-2 border-black mb-1 shadow-[2px_2px_0_0_black]">
          {[0, 1, 2].map(slot => (
            <button key={slot} onClick={() => setCurrentSlot(slot)}
              className={`flex-1 py-1.5 text-xs font-bold border-r-2 border-black last:border-r-0 ${
                currentSlot === slot ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-200'
              }`}>
              SLOT {slot + 1}
            </button>
          ))}
        </div>
        <div className="flex gap-1 mb-3">
          <button onClick={archiveCurrentCharacter} className="flex-1 bg-red-100 border-2 border-black py-1 text-[10px] font-bold hover:bg-red-200">
            Archive / Delete Character
          </button>
          <button onClick={() => setShowArchive(true)} className="flex-1 bg-yellow-100 border-2 border-black py-1 text-[10px] font-bold hover:bg-yellow-200">
            Character Archive ({archivedCharacters.length})
          </button>
        </div>

        {showArchive && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-2">
            <div className="bg-white border-4 border-black shadow-[6px_6px_0_0_black] max-w-md w-full max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-2 border-b-2 border-black">
                <h2 className="font-bold text-sm uppercase">Character Archive</h2>
                <button onClick={() => setShowArchive(false)} className="border-2 border-black px-2 font-bold bg-gray-200">Close</button>
              </div>
              <div className="p-2 overflow-y-auto space-y-2">
                <p className="text-[10px]">Archived sheets stay here until you permanently delete them. Expand a character to inspect their saved details.</p>
                {archivedCharacters.length === 0 ? (
                  <p className="text-xs italic text-center p-4">Archive is empty.</p>
                ) : archivedCharacters.map((entry: any) => (
                  <div key={entry.id} className="border-2 border-black p-2">
                    <div className="flex justify-between items-start gap-2">
                      <button onClick={() => setExpandedArchiveId(expandedArchiveId === entry.id ? null : entry.id)} className="text-left flex-1 font-bold text-xs underline">
                        {entry.name} {expandedArchiveId === entry.id ? '−' : '+'}
                      </button>
                      <button onClick={() => restoreArchivedCharacter(entry)} className="bg-blue-100 border-2 border-black px-1.5 py-0.5 text-[9px] font-bold">Restore to Slot {currentSlot + 1}</button>
                      <button onClick={() => permanentlyDeleteArchivedCharacter(entry.id)} className="bg-red-100 border-2 border-black px-1.5 py-0.5 text-[9px] font-bold">Delete</button>
                    </div>
                    <p className="text-[9px] text-gray-600 mt-1">Archived {new Date(entry.archivedAt).toLocaleString()}</p>
                    {expandedArchiveId === entry.id && (
                      <div className="mt-2 space-y-1 text-[10px] bg-gray-50 border border-gray-400 p-2">
                        <p><b>Class / Level:</b> {entry.data.charClass || '—'} / {entry.data.level ?? '—'}</p>
                        <p><b>HP / EP:</b> {entry.data.hp ?? '—'} / {entry.data.ep ?? '—'}</p>
                        <p><b>Equipped:</b> Weapon: {entry.data.weapon || '—'}; Head: {entry.data.head || '—'}; Body: {entry.data.body || '—'}; Shield: {entry.data.shield || '—'}; Accessory: {entry.data.accessory || '—'}</p>
                        <p><b>Inventory:</b> {(entry.data.inventory || []).map((item: any) => `${item.name}${item.qty > 1 ? ` ×${item.qty}` : ''}`).join(', ') || 'Empty'}</p>
                        <p><b>Stats / learned abilities / effects:</b></p>
                        <pre className="whitespace-pre-wrap break-words max-h-48 overflow-y-auto">{JSON.stringify({
                          stats: { class: entry.data.charClass, level: entry.data.level, hp: entry.data.hp, ep: entry.data.ep },
                          learnedSpells: entry.data.learnedSpells,
                          learnedSkills: entry.data.learnedSkills,
                          effects: entry.data.effects,
                          permanentEffects: entry.data.permanentEffects,
                          customMods: entry.data.customMods,
                          customEquips: entry.data.customEquips
                        }, null, 2)}</pre>
                        <p><b>Notes:</b></p>
                        <pre className="whitespace-pre-wrap break-words max-h-40 overflow-y-auto">{entry.data.notes || '(No notes)'}</pre>
                        <details>
                          <summary className="cursor-pointer font-bold">View complete saved sheet data</summary>
                          <pre className="whitespace-pre-wrap break-words max-h-64 overflow-y-auto">{JSON.stringify(entry.data, null, 2)}</pre>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {lastRoll && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-2">
            <div className="bg-white border-4 border-black shadow-[6px_6px_0_0_black] max-w-sm w-full p-3">
              <div className="flex justify-between items-center mb-2 border-b-2 border-black pb-1">
                <span className="font-bold text-black text-sm uppercase tracking-wider">RESULT</span>
                <button onClick={() => setLastRoll(null)} className="text-black font-bold text-xl leading-none border-2 border-black px-1.5 bg-gray-200 shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">&times;</button>
              </div>
              <div className="text-xs whitespace-pre-wrap max-h-64 overflow-y-auto bg-yellow-50 border-2 border-black p-2">
                {lastRoll}
              </div>
              <button onClick={() => setLastRoll(null)} className={`${btnBlue} w-full mt-2`}>OK</button>
            </div>
          </div>
        )}

        {/* --- Dark Fate Level 6 Popup --- */}
        {state.blackBookResult === 'darkFate' && state.level >= 6 && !state.darkFateL6Choice && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-2">
            <div className="bg-white border-4 border-black shadow-[6px_6px_0_0_black] max-w-md w-full p-3">
              <h2 className="text-sm font-bold text-black text-center mb-2 uppercase tracking-wider border-b-2 border-black pb-1">
                ✦ Dark Fate — Choose L6 Spell
              </h2>
              <p className="text-[10px] text-black text-center mb-2 leading-snug">
                Choose one. Replaces Injuring. Permanent.
              </p>
              <div className="flex gap-1">
                <button onClick={() => chooseDarkFateL6Spell('tearing')} className={`${btnPurple} flex-1`}>Tearing</button>
                <button onClick={() => chooseDarkFateL6Spell('terror')} className={`${btnPurple} flex-1`}>Terror</button>
              </div>
            </div>
          </div>
        )}

        {showPuzzle && craftingRecipe && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-2">
            <div className="bg-white p-3 border-4 border-black shadow-[6px_6px_0_0_black] w-full max-w-sm">
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-bold text-sm">Crafting: {craftingRecipe.name}</h2>
                <button onClick={() => setShowHelp(!showHelp)} className="w-6 h-6 border-2 border-black bg-gray-200 text-black font-bold flex items-center justify-center text-xs hover:bg-gray-300 shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">?</button>
              </div>
              {showHelp ? (
                <div className="bg-yellow-50 border-2 border-black p-2 mb-2 text-[10px] text-black leading-snug">
                  <p className="font-bold mb-1 uppercase">{puzzleType === 'norinori' ? 'Norinori Rules' : 'Kurodoko Rules'}</p>
                  {puzzleType === 'norinori' ? (
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>Shade exactly 2 cells in each colored region.</li>
                      <li>They must be orthogonally adjacent.</li>
                      <li>Shaded cells from different regions can't touch orthogonally.</li>
                    </ul>
                  ) : (
                    <ul className="list-disc pl-4 space-y-0.5">
                      <li>Numbers show visible white cells in all 4 directions.</li>
                      <li>Shade cells to block visibility.</li>
                      <li>Shaded cells cannot touch orthogonally.</li>
                      <li>All white cells must be connected.</li>
                    </ul>
                  )}
                </div>
              ) : (
                <p className="text-[10px] text-gray-700 mb-2 text-center leading-tight">
                  {state.charClass === 'Artificer' ? 'Artificer: 6x6 Norinori.' : 'Non-crafter: 6x6 Kurodoko.'}
                  <br/>Tap cells to shade. Press ? for rules.
                </p>
              )}
              <div className="grid mx-auto mb-2" style={{ gridTemplateColumns: `repeat(6, minmax(0, 1fr))`, maxWidth: '300px' }}>
                {puzzleGrid.map((row, r) => row.map((cell, c) => {
                  const isNorinori = puzzleType === 'norinori';
                  let borderClasses = "";
                  if (isNorinori) {
                    if (r === 0 || puzzleGrid[r-1][c].region !== cell.region) borderClasses += " border-t-2 border-t-black";
                    if (c === 0 || puzzleGrid[r][c-1].region !== cell.region) borderClasses += " border-l-2 border-l-black";
                    if (r === 5 || puzzleGrid[r+1][c].region !== cell.region) borderClasses += " border-b-2 border-b-black";
                    if (c === 5 || puzzleGrid[r][c+1].region !== cell.region) borderClasses += " border-r-2 border-r-black";
                  } else borderClasses = " border border-black";
                  const bgClass = cell.isBlack ? 'bg-black text-white' : 'bg-white hover:bg-yellow-100';
                  return (
                    <button key={`${r}-${c}`}
                      onClick={() => {
                        if (isNorinori || cell.num === 0) {
                          let newGrid = [...puzzleGrid];
                          newGrid[r][c].isBlack = !newGrid[r][c].isBlack;
                          setPuzzleGrid(newGrid);
                        }
                      }}
                      className={`aspect-square flex items-center justify-center text-sm font-bold ${bgClass} ${borderClasses} ${(!isNorinori && cell.num > 0) ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                      {(!isNorinori && cell.num > 0) ? cell.num : ''}
                    </button>
                  );
                }))}
              </div>
              {puzzleError && <p className="text-red-700 text-[10px] text-center mb-1 font-bold">{puzzleError}</p>}
              <div className="flex gap-1">
                <button onClick={() => setShowPuzzle(false)} className={`${btnGray} flex-1`}>Cancel</button>
                <button onClick={checkPuzzle} className={`${btnBlue} flex-1`}>Submit</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'main' && (
          <div className="space-y-2">
            <div className={card}>
              <div>
                <label className={lbl}>Character Name</label>
                <input className={inp} placeholder="Name" value={state.name} maxLength={40}
                  onChange={e => setState({ ...state, name: e.target.value })} />
              </div>
              <div>
                <label className={lbl}>Class</label>
                <select className={inp} value={state.charClass} onChange={e => setState({ ...state, charClass: e.target.value })}>
                  {Object.keys(CLASS_STATS).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-1">
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <label className={`${lbl} mb-0`}>LVL</label>
                    <SmartNumberInput className="w-8 text-[10px] text-center border-2 border-black px-0.5 bg-white" value={levelStep} min={1} onCommit={setLevelStep} title="Step" />
                  </div>
                  <div className="flex">
                    <button onClick={() => adjustLevel(-levelStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">-</button>
                    <SmartNumberInput className={`${inp} text-center border-x-0 px-0.5`} value={state.level} min={1} onCommit={n => setState({ ...state, level: n })} />
                    <button onClick={() => adjustLevel(levelStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">+</button>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <label className={`${lbl} mb-0`}>HP</label>
                    <SmartNumberInput className="w-8 text-[10px] text-center border-2 border-black px-0.5 bg-white" value={hpStep} min={1} onCommit={setHpStep} title="Step" />
                  </div>
                  <div className="flex">
                    <button onClick={() => adjustStat('hp', -hpStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">-</button>
                    <SmartNumberInput className={`${inp} text-center border-x-0 px-0.5`} value={state.hp} min={0} max={100} onCommit={n => setState({ ...state, hp: Math.min(100, Math.max(0, n)) })} />
                    <button onClick={() => adjustStat('hp', hpStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">+</button>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-0.5">
                    <label className={`${lbl} mb-0`}>EP</label>
                    <SmartNumberInput className="w-8 text-[10px] text-center border-2 border-black px-0.5 bg-white" value={epStep} min={1} onCommit={setEpStep} title="Step" />
                  </div>
                  <div className="flex">
                    <button onClick={() => adjustStat('ep', -epStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">-</button>
                    <SmartNumberInput className={`${inp} text-center border-x-0 px-0.5`} value={state.ep} min={0} max={maxEp} onCommit={n => setState({ ...state, ep: Math.min(maxEp, Math.max(0, n)) })} />
                    <button onClick={() => adjustStat('ep', epStep)} className="bg-gray-200 border-2 border-black px-1.5 text-black font-bold active:translate-x-[1px]">+</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border-2 border-black p-2 text-xs shadow-[3px_3px_0_0_black]">
              <div className="grid grid-cols-2 gap-y-0.5">
                <p>Max EP: <span className="font-bold">{maxEp}</span></p>
                <p>Def: <span className="font-bold">{totalDef}</span></p>
                <p>Phys End: <span className="font-bold">{physEnd}{levelBonus}</span></p>
                <p>Crit: <span className="font-bold">{totalCrit}</span></p>
                <p>Mag End: <span className="font-bold">{magEnd}{levelBonus}</span></p>
                <p>Spd: <span className="font-bold">{totalSpd}</span></p>
                <p>Agi: <span className="font-bold">{finalAgi}</span></p>
              </div>
              <div className="pt-1 border-t-2 border-black mt-1">
                <p>EP Debuff: <span className={isDowned ? 'text-red-700 font-bold text-base' : epDebuffs.dmg !== 0 ? 'text-red-700 font-bold' : 'text-green-700 font-bold'}>
                  {isDowned ? 'DOWNED' : epDebuffs.dmg !== 0 ? `${epDebuffs.dmg} Dmg, ${epDebuffs.agi} Agi` : 'None'}
                </span></p>
              </div>
            </div>

            <div className={card}>
              <h2 className="text-xs font-bold border-b-2 border-black pb-1 mb-1 uppercase tracking-wider">Equipment</h2>
              <div className="grid grid-cols-2 gap-1">
                <div className="col-span-2">
                  <label className={lbl}>Weapon {isCurrentWeaponUnlocked && currentEnchantmentData && '✦'}</label>
                  <div className="flex gap-1">
                    <div className="flex-1 bg-gray-50 border-2 border-black px-1.5 py-1.5 text-xs flex items-center">
                      <span className="font-bold">{state.weapon || 'Unarmed'}</span>
                    </div>
                    <button onClick={unequipWeapon} disabled={!state.weapon || state.weapon === 'Unarmed'}
                      className={`${state.weapon && state.weapon !== 'Unarmed' ? btnGray : 'bg-gray-100 border-2 border-gray-300 text-gray-400 shadow-none cursor-not-allowed'} py-1 px-2 text-[10px] whitespace-nowrap`}>
                      Unequip
                    </button>
                  </div>
                  <p className="text-[9px] text-gray-600 mt-0.5">Equip via Inventory → Use.</p>
                </div>
                <div>
                  <label className={lbl}>Head</label>
                  <select className={inp} value={state.head} onChange={e => setState({ ...state, head: e.target.value })}>
                    {Object.keys(HEAD_ARMOR).map(a => <option key={a}>{a}</option>)}
                    {(state.customEquips || []).filter((e: any) => e.slot === 'head').map((e: any) => <option key={e.name}>{e.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={lbl}>Body</label>
                  <select className={inp} value={state.body} onChange={e => setState({ ...state, body: e.target.value })}>
                    {Object.keys(BODY_ARMOR).map(a => <option key={a}>{a}</option>)}
                    {(state.customEquips || []).filter((e: any) => e.slot === 'body').map((e: any) => <option key={e.name}>{e.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className={lbl}>Shield</label>
                  <select className={inp} value={state.shield} onChange={e => setState({ ...state, shield: e.target.value })}>
                    {Object.keys(SHIELD_ARMOR).map(a => <option key={a}>{a}</option>)}
                    {(state.customEquips || []).filter((e: any) => e.slot === 'shield').map((e: any) => <option key={e.name}>{e.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className={lbl}>Accessory</label>
                  <select className={inp} value={state.accessory || 'None'} onChange={e => {
                    const newAcc = e.target.value;
                    if (newAcc === state.accessory) return;
                    let newInv = [...state.inventory];
                    if (state.accessory && state.accessory !== 'None') {
                      const oldDbItem = ITEM_DATABASE.find(i => i.name === state.accessory);
                      if (oldDbItem) {
                        const { newInv: invWithOld } = addItemToInventory({ name: oldDbItem.name, qty: 1, key: oldDbItem.key, category: oldDbItem.category, note: oldDbItem.note }, newInv);
                        newInv = invWithOld;
                      } else {
                        const { newInv: invWithOld } = addItemToInventory({ name: state.accessory, qty: 1 }, newInv);
                        newInv = invWithOld;
                      }
                    }
                    setState({ ...state, accessory: newAcc, inventory: newInv });
                  }}>
                    <option value="None">None</option>
                    {state.accessory && state.accessory !== 'None' && <option value={state.accessory}>{state.accessory}</option>}
                  </select>
                </div>
                <div className="col-span-2 mt-1">
                  <button onClick={triggerCharm} disabled={!isCharmEquipped}
                    className={`w-full ${isCharmEquipped ? btnAmber : 'bg-gray-100 border-2 border-gray-300 text-gray-400 shadow-none cursor-not-allowed'} font-bold text-xs py-2 px-2`}>
                    Trigger Charm
                  </button>
                </div>
              </div>
              {isCurrentWeaponUnlocked && (
                <div className="mt-2 pt-2 border-t-2 border-black">
                  <h3 className="text-xs font-bold mb-1 uppercase">✦ Weapon Enchantments</h3>
                  <p className="text-[10px] text-black mb-1">
                    On <span className="font-bold">{state.weapon}</span> (max 1, permanent):
                  </p>
                  {currentEnchantmentData ? (
                    <div className="mb-1 bg-yellow-50 border-2 border-black p-1.5">
                      <p className="text-[10px] leading-snug">✦ <span className="font-bold">{currentEnchantmentData.name}</span> — {currentEnchantmentData.desc}</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-[10px] text-gray-600 mb-1 italic">None applied.</p>
                      <div className="flex flex-wrap gap-1">
                        {ENCHANTMENTS.map(en => (
                          <button key={en.key} title={en.desc} onClick={() => {
                            if (!confirm(`Permanently enchant ${state.weapon} with "${en.name}"? Cannot be undone.`)) return;
                            setState(prev => ({
                              ...prev,
                              weaponEnchantments: { ...prev.weaponEnchantments, [prev.weapon]: { unlocked: true, enchantment: en.key } },
                            }));
                          }} className="text-[9px] bg-yellow-200 hover:bg-yellow-300 border-2 border-black text-black font-bold px-1.5 py-0.5 shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">
                            + {en.name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
              {(() => {
                const ae = state.armorEnchantments || {};
                const armorPieces = [
                  { slot: 'head' as const, label: 'Head', equipped: state.head },
                  { slot: 'body' as const, label: 'Body', equipped: state.body },
                  { slot: 'shield' as const, label: 'Shield', equipped: state.shield },
                ];
                const prepared = armorPieces.filter(p => p.equipped && p.equipped !== 'None' && ae[p.equipped]?.unlocked);
                if (prepared.length === 0) return null;
                return (
                  <div className="mt-2 pt-2 border-t-2 border-black">
                    <h3 className="text-xs font-bold mb-1 uppercase">✦ Armor Enchantments</h3>
                    {prepared.map(({ slot, label, equipped }) => {
                      const data = ae[equipped];
                      const currentEnch = data?.enchantment ? ARMOR_ENCHANTMENTS.find(e => e.key === data.enchantment) : null;
                      // Pre-filter by slot — this is the "skip non-applicable" rule.
                      const available = ARMOR_ENCHANTMENTS.filter(e => e.slots.includes(slot));
                      return (
                        <div key={slot} className="mb-2 last:mb-0">
                          <p className="text-[10px] text-black mb-1">
                            <span className="font-bold">{label}:</span> {equipped} (random, permanent)
                          </p>
                          {currentEnch ? (
                            <div className="mb-1 bg-yellow-50 border-2 border-black p-1.5">
                              <p className="text-[10px] leading-snug">✦ <span className="font-bold">{currentEnch.name}</span> — {currentEnch.desc}</p>
                            </div>
                          ) : (
                            <>
                              <p className="text-[10px] text-gray-600 mb-1 italic">
                                Prepared — enchantment is random from {available.length} possible option{available.length === 1 ? '' : 's'} for {label.toLowerCase()} armor.
                              </p>
                              <div className="flex flex-wrap gap-1 mb-1">
                                {available.map(en => (
                                  <span key={en.key} title={en.desc} className="text-[9px] bg-gray-100 border-2 border-dashed border-gray-500 text-gray-700 px-1.5 py-0.5">
                                    ? {en.name}
                                  </span>
                                ))}
                              </div>
                              <button onClick={() => {
                                const rolled = available[Math.floor(Math.random() * available.length)];
                                if (!rolled) return;
                                setState(prev => ({
                                  ...prev,
                                  armorEnchantments: {
                                    ...(prev.armorEnchantments || {}),
                                    [equipped]: {
                                      ...(prev.armorEnchantments?.[equipped] || { unlocked: true, slot }),
                                      enchantment: rolled.key,
                                      slot,
                                    },
                                  },
                                }));
                                setLastRoll(`✦ ${equipped} rolled: ${rolled.name}!\n${rolled.desc}`);
                              }} className="text-[10px] bg-yellow-200 hover:bg-yellow-300 border-2 border-black text-black font-bold px-2 py-1 shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">
                                🎲 Enchant (Random)
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="bg-white border-2 border-black p-2 flex justify-between items-center shadow-[3px_3px_0_0_black]">
              <div><p className="font-bold text-xs">DMG: <span className="text-blue-700">{die} {finalDmg >= 0 ? `+${finalDmg}` : finalDmg}</span></p></div>
              <div className="flex gap-1">
                <button onClick={rollAttack} className={`${btnGray} py-1 px-2 text-[10px]`}>Atk</button>
                <button onClick={rollDamage} className={`${btnGray} py-1 px-2 text-[10px]`}>Dmg</button>
              </div>
            </div>

            <div className="bg-white border-2 border-black p-2 text-xs space-y-1 shadow-[3px_3px_0_0_black]">
              <h2 className="text-xs font-bold border-b-2 border-black pb-1 mb-1 uppercase">Equipped Properties</h2>
              {wData.note && <p><span className="font-bold">Weapon Description:</span> {wData.note}</p>}
              {hData.note && <p><span className="font-bold">Head Description:</span> {hData.note}</p>}
              {bData.note && <p><span className="font-bold">Body Description:</span> {bData.note}</p>}
              {sData.note && <p><span className="font-bold">Shield Description:</span> {sData.note}</p>}
              {(wData.properties || (isCurrentWeaponUnlocked && currentEnchantmentData)) && (
                <p><span className="font-bold">Weapon:</span> {wData.properties || state.weapon}{isCurrentWeaponUnlocked && currentEnchantmentData && <span className="ml-1 font-bold">✦</span>}</p>
              )}
              {hData.passive && <p><span className="font-bold">Head:</span> {hData.passive}</p>}
              {bData.passive && <p><span className="font-bold">Body:</span> {bData.passive}</p>}
              {sData.passive && <p><span className="font-bold">Shield:</span> {sData.passive}</p>}
              {wData.mods && wData.mods.length > 0 && <p><span className="font-bold">Weapon Mods:</span> {wData.mods.map((m: any) => `${m.amount > 0 ? '+' : ''}${m.amount} ${m.stat}`).join(', ')}</p>}
              {isCurrentWeaponUnlocked && currentEnchantmentData && (
                <div className="pt-1">
                  <p className="font-bold">Weapon Enchantment:</p>
                  <p className="ml-2">✦ <span className="font-bold">{currentEnchantmentData.name}</span>: {currentEnchantmentData.desc}</p>
                </div>
              )}               
              {(() => {
                const ae = state.armorEnchantments || {};
                const enchants: { slot: string; piece: string; ench: any }[] = [];
                const slots: { slot: 'head' | 'body' | 'shield'; label: string }[] = [
                  { slot: 'head', label: 'Head' },
                  { slot: 'body', label: 'Body' },
                  { slot: 'shield', label: 'Shield' },
                ];
                for (const { slot, label } of slots) {
                  const name = (state as any)[slot];
                  if (name && name !== 'None' && ae[name]?.enchantment) {
                    const ench = ARMOR_ENCHANTMENTS.find(e => e.key === ae[name].enchantment);
                    if (ench) enchants.push({ slot: label, piece: name, ench });
                  }
                }
                if (enchants.length === 0) return null;
                return (
                  <div className="pt-1">
                    <p className="font-bold">Armor Enchantments:</p>
                    {enchants.map((e, i) => (
                      <p key={i} className="ml-2">✦ <span className="font-bold">{e.slot} ({e.piece}) — {e.ench.name}:</span> {e.ench.desc}</p>
                    ))}
                  </div>
                );
              })()}
              {(() => {
                const accData = ITEM_DATABASE.find(i => i.name === state.accessory);
                return accData?.note ? <p><span className="font-bold">Accessory:</span> {accData.note}</p> : null;
              })()}
              {hasBookHealing && (
                <p className="bg-blue-50 border-2 border-black px-1.5 py-0.5 leading-snug">
                  <span className="font-bold">📘 Book of Healing:</span> +1d6 to healing spells.
                </p>
              )}
              {hasTomeViolence && (
                <p className="bg-blue-50 border-2 border-black px-1.5 py-0.5 leading-snug">
                  <span className="font-bold">📘 Tome of Violence:</span> EP halved for Harming/Injuring/Tearing/Terror.
                </p>
              )}
              {hasWishesProtection && (
                <p className="bg-blue-50 border-2 border-black px-1.5 py-0.5 leading-snug">
                  <span className="font-bold">📘 Wishes of Protection:</span> +1 Def, -1 EP on protection spells.
                </p>
              )}
              {(!wData.properties && !hData.passive && !bData.passive && !sData.passive && !ITEM_DATABASE.find(i => i.name === state.accessory)?.note && (!wData.mods || wData.mods.length === 0) && !wData.note && !hData.note && !bData.note && !sData.note && !(isCurrentWeaponUnlocked && currentEnchantmentData) && !hasAnyPassiveBook) && (
                <p className="text-gray-500 italic">No special properties.</p>
              )}
            </div>

            <div className={card}>
              <h2 className="text-xs font-bold border-b-2 border-black pb-1 mb-1 uppercase">Reactions</h2>
              {activeReactions.map((r, i) => (
                <div key={i} className="flex justify-between items-start text-[10px] py-1 border-b-2 border-black last:border-0 gap-1">
                  <div className="pr-1 min-w-0">
                    <span className="font-bold">{r.name} ({r.ep} EP):</span> {r.note}
                  </div>
                  <button onClick={() => useMove(r)} className={`${btnGray} py-0.5 px-1.5 text-[9px] shrink-0`}>Use</button>
                </div>
              ))}
            </div>

            <button onClick={saveGame} className={`${btnBlue} w-full`}>Save to Slot {currentSlot + 1}</button>
          </div>
        )}

        {tab === 'inventory' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Inventory ({state.inventory.length}/10)</h2>
            <div className="bg-white border-2 border-black shadow-[3px_3px_0_0_black]">
              {state.inventory.length === 0 ? (
                <p className="text-gray-600 text-xs p-3 text-center italic">Empty.</p>
              ) : (
                state.inventory.map((item, i) => {
                  const usable = isItemUsable(item);
                  const enchantData = (state.weaponEnchantments || {})[item.name];
                  const hasEnchant = !!enchantData?.enchantment;
                  const isEquippedWeapon = item.name === state.weapon && !!item.category && ['weapon'].includes(item.category);
                  const isBlackBook = item.itemKey === 'black_book' || item.name === 'Black Book';
                  const isPassiveBook = PASSIVE_BOOK_KEYS.includes(item.itemKey || item.name.toLowerCase().replace(/\s+/g, '_'));
                  return (
                    <div key={i} className="flex justify-between items-start p-2 border-b-2 border-black last:border-0 gap-1">
                      <div className="pr-1 flex-1 min-w-0">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span className={`text-xs font-bold ${isEquippedWeapon ? 'text-blue-700' : ''}`}>{item.name}</span>
                          <span className="text-gray-600 text-[10px]">×{item.qty}</span>
                          {item.category && <span className={`${badge} text-gray-700`}>{item.category}</span>}
                          {hasEnchant && <span className={`${badge} text-purple-700`}>✦ Ench</span>}
                          {isEquippedWeapon && <span className={`${badge} text-blue-700`}>Eqp</span>}
                          {isPassiveBook && <span className={`${badge} text-blue-700`}>Passive</span>}
                          {isBlackBook && state.blackBookResult && <span className={`${badge} text-purple-700`}>Used</span>}
                        </div>
                        {item.note && <p className="text-[9px] text-gray-600 mt-0.5 leading-tight">{item.note}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        {usable && (
                          <button className={`${btnBlue} py-0.5 px-1.5 text-[10px]`} onClick={() => handleUseItem(i)}>Use</button>
                        )}
                        <button className={`${btnRed} py-0.5 px-1.5 text-[10px]`}
                          onClick={() => {
                            const newInv = [...state.inventory];
                            newInv.splice(i, 1);
                            setState({ ...state, inventory: newInv });
                          }}>
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black]">
              <h3 className="text-xs font-bold mb-1 uppercase">Add Item</h3>
              <div className="flex gap-1 items-end">
                <div className="flex-1 relative">
                  <label className={lbl}>Name</label>
                  <input
                    className={inp}
                    placeholder="Wood, Healing Potion..."
                    value={itemNameInput}
                    onChange={e => { setItemNameInput(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
                  />
                  {showSuggestions && suggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-0.5 bg-white border-2 border-black shadow-[2px_2px_0_0_black] z-30 max-h-52 overflow-y-auto">
                      {suggestions.map((s: any) => (
                        <button
                          key={s.key || s.name}
                          type="button"
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => { setItemNameInput(s.name); setShowSuggestions(false); }}
                          className="w-full text-left px-2 py-1 text-[11px] hover:bg-yellow-100 border-b-2 border-black last:border-b-0">
                          <div className="flex justify-between items-center gap-1">
                            <span className="font-bold">{s.name}</span>
                            <span className="text-[9px] uppercase text-gray-600 shrink-0">{s.category || s.slot}</span>
                          </div>
                          {s.note && <p className="text-[9px] text-gray-600 mt-0.5 leading-tight">{s.note}</p>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="w-16">
                  <label className={lbl}>Qty</label>
                  <input type="number" className={inp} value={itemQtyInput} onChange={e => setItemQtyInput(e.target.value)} />
                </div>
                <button onClick={addItem} className={`${btnGray} px-2`}>Add</button>
              </div>
              {willRename ? (
                <p className="text-[10px] text-blue-700 font-bold mt-1">Will add: {resolvedPreview!.name}</p>
              ) : (
                <p className="text-[9px] text-gray-600 mt-1">Auto-fills canonical names.</p>
              )}
            </div>

            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black] space-y-2">
              <h3 className="text-xs font-bold uppercase">Custom Creator</h3>
              <div className="flex gap-1">
                <button onClick={() => setMakerType('item')}
                  className={`flex-1 py-1 text-xs font-bold border-2 border-black ${makerType === 'item' ? 'bg-blue-600 text-white shadow-[1px_1px_0_0_black]' : 'bg-gray-200 hover:bg-gray-300'}`}>Item</button>
                <button onClick={() => setMakerType('equip')}
                  className={`flex-1 py-1 text-xs font-bold border-2 border-black ${makerType === 'equip' ? 'bg-blue-600 text-white shadow-[1px_1px_0_0_black]' : 'bg-gray-200 hover:bg-gray-300'}`}>Equip</button>
              </div>
              <input className={inp} placeholder="Name" value={customName} onChange={e => setCustomName(e.target.value)} />
              {makerType === 'item' ? (
                <textarea className={`${inp} h-14 resize-none`} placeholder="Description" value={customDesc} onChange={e => setCustomDesc(e.target.value)} />
              ) : (
                <>
                  <select className={inp} value={equipSlot} onChange={e => setEquipSlot(e.target.value as any)}>
                    <option value="weapon">Weapon</option>
                    <option value="head">Head Armor</option>
                    <option value="body">Body Armor</option>
                    <option value="shield">Shield</option>
                  </select>
                  <textarea className={`${inp} h-14 resize-none`} placeholder="Description" value={customDesc} onChange={e => setCustomDesc(e.target.value)} />
                  {equipSlot === 'weapon' ? (
                    <div className="flex gap-1">
                      <div className="flex-1"><label className={lbl}>Dmg</label><input type="number" className={inp} value={equipDmg} onChange={e => setEquipDmg(e.target.value)} /></div>
                      <div className="flex-1"><label className={lbl}>Crit</label><input type="number" className={inp} value={equipCrit} onChange={e => setEquipCrit(e.target.value)} /></div>
                    </div>
                  ) : (
                    <div><label className={lbl}>Defense</label><input type="number" className={inp} value={equipDef} onChange={e => setEquipDef(e.target.value)} /></div>
                  )}
                  <div className="border-t-2 border-black pt-1 mt-1">
                    <label className={lbl}>Stat Modifiers</label>
                    <div className="space-y-0.5 mb-1">
                      {equipMods.map((mod: any, i: number) => (
                        <div key={i} className="flex justify-between items-center text-[10px] bg-gray-100 p-0.5 border-2 border-black">
                          <span>{mod.amount > 0 ? '+' : ''}{mod.amount} {mod.stat}</span>
                          <button onClick={() => removeEquipMod(i)} className="text-red-700 font-bold px-1">&times;</button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <select className="flex-1 text-[10px] border-2 border-black p-0.5 bg-gray-100" value={tempModStat} onChange={e => setTempModStat(e.target.value)}>
                        <option value="maxEp">Max EP</option>
                        <option value="physEnd">Phys</option>
                        <option value="magEnd">Mag</option>
                        <option value="agility">Agi</option>
                        <option value="def">Def</option>
                        <option value="crit">Crit</option>
                        <option value="spd">Spd</option>
                        <option value="dmg">Dmg</option>
                      </select>
                      <input type="number" className="w-12 text-[10px] border-2 border-black p-0.5" value={tempModAmount} onChange={e => setTempModAmount(e.target.value)} />
                      <button onClick={addEquipMod} className={`${btnGray} py-0.5 px-1.5 text-[10px]`}>Add</button>
                    </div>
                  </div>
                </>
              )}
              <button onClick={handleCreateCustom} className={`${btnGreen} w-full mt-1`}>
                Create {makerType === 'item' ? 'Item' : 'Equip'}
              </button>
            </div>

            <h2 className="text-sm font-bold border-b-2 border-black pb-1 mt-3 uppercase">Crafting</h2>
            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black]">
              {ALL_CRAFTING_RECIPES.map(recipe => {
                const isKnown = state.learnedRecipes.includes(recipe.key);
                if (!isKnown) return null;
                const recipeIngredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
                const canCraft = recipeIngredients.every((ing: any) => {
                  const total = state.inventory
                    .filter(invItem => (invItem.itemKey || invItem.name.toLowerCase().replace(/\s+/g, '_')) === ing.key || invItem.name.toLowerCase() === ing.name.toLowerCase())
                    .reduce((sum, invItem) => sum + invItem.qty, 0);
                  return total >= ing.qty;
                });
                return (
                  <div key={recipe.key} className="border-b-2 border-black last:border-0 py-2">
                    <div className="flex justify-between items-start mb-1 gap-1">
                      <div className="min-w-0">
                        <p className="text-xs font-bold">{recipe.name}</p>
                        <p className="text-[9px] text-gray-600 mt-0.5 leading-tight">{recipe.note}</p>
                      </div>
                      <button onClick={() => startCraft(recipe)} disabled={!canCraft}
                        className={`${canCraft ? btnGreen : 'bg-gray-100 border-2 border-gray-300 text-gray-400 shadow-none cursor-not-allowed'} py-0.5 px-1.5 text-[10px] whitespace-nowrap`}>
                        Craft
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1 text-[9px] mt-0.5">
                      <span className="font-bold">Req:</span>
                      {recipeIngredients.map((ing: any, idx: number) => {
                        const owned = state.inventory
                          .filter(invItem => (invItem.itemKey || invItem.name.toLowerCase().replace(/\s+/g, '_')) === ing.key || invItem.name.toLowerCase() === ing.name.toLowerCase())
                          .reduce((sum, invItem) => sum + invItem.qty, 0);
                        return <span key={idx} className={owned >= ing.qty ? 'text-green-700 font-bold' : 'text-red-700 font-bold'}>{ing.qty}× {ing.name} ({owned})</span>;
                      })}
                    </div>
                  </div>
                );
              })}
              {ALL_CRAFTING_RECIPES.filter(r => state.learnedRecipes.includes(r.key)).length === 0 && (
                <p className="text-gray-600 text-xs text-center">No recipes known.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'spells' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Spellbook</h2>
            {(state.permanentEffects || []).includes('Insanity') && (
              <div className="bg-purple-100 border-2 border-black p-1.5 text-[10px] shadow-[2px_2px_0_0_black]">
                <span className="font-bold">Permanent Insanity:</span> Support spells and Visions of the Imminent blocked.
              </div>
            )}
            {state.learnedSpells.length > 0 && (
              <div>
                <h3 className="text-xs font-bold mb-1 uppercase">Learned Spells</h3>
                <div className="bg-blue-50 border-2 border-black px-2 shadow-[3px_3px_0_0_black]">
                  {state.learnedSpells.map((sp, i) => <ListItem key={`learned-${i}`} item={sp} type="spell" />)}
                </div>
              </div>
            )}
            <h3 className="text-xs font-bold mb-1 uppercase">Available Spells</h3>
            <div className="bg-white border-2 border-black px-2 shadow-[3px_3px_0_0_black]">
              {SPELLBOOK.map((sp, i) => <ListItem key={i} item={sp} type="spell" />)}
            </div>
          </div>
        )}

        {tab === 'skills' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Scroll Skills</h2>

            {state.blackBookResult === 'darkFate' && state.darkFateL6Choice && (
              <div className="bg-purple-100 border-2 border-black p-1.5 text-[10px] shadow-[2px_2px_0_0_black]">
                <span className="font-bold">Dark Fate L6:</span> {state.darkFateL6Choice === 'tearing' ? 'Tearing' : 'Terror of Souls'} ✓
              </div>
            )}

            {showCustomSkillMaker && (
              <div className="bg-purple-50 border-2 border-black p-2 space-y-2 shadow-[3px_3px_0_0_black]">
                <h3 className="text-xs font-bold uppercase">✦ Custom Skill Maker (Lv {state.level === 5 ? 5 : 10})</h3>
                <p className="text-[10px]">Design one signature move.</p>
                <input className={inp} placeholder="Skill Name" value={customSkillName} onChange={e => setCustomSkillName(e.target.value)} />
                <div className="flex gap-1">
                  <select className={`${inp} flex-1`} value={customSkillEpType} onChange={e => setCustomSkillEpType(e.target.value as any)}>
                    <option value="d4">d4 EP</option>
                    <option value="d6">d6 EP</option>
                    <option value="d12">d12 EP</option>
                    <option value="d20">d20 EP</option>
                    <option value="flat">Flat EP</option>
                  </select>
                  {customSkillEpType === 'flat' && (
                    <input type="number" className={`${inp} w-20`} placeholder="EP" value={customSkillEpValue} onChange={e => setCustomSkillEpValue(e.target.value)} />
                  )}
                </div>
                <textarea className={`${inp} h-14 resize-none`} placeholder="What does it do?" value={customSkillDesc} onChange={e => setCustomSkillDesc(e.target.value)} />
                <button onClick={createCustomSkill} className={`${btnPurple} w-full`}>Create Custom Skill</button>
              </div>
            )}

            {customSkills.length > 0 && (
              <div>
                <h3 className="text-xs font-bold mb-1 uppercase">Custom Skills</h3>
                <div className="bg-purple-50 border-2 border-black px-2 shadow-[3px_3px_0_0_black]">
                  {customSkills.map((sk: any) => (
                    <div key={sk.id} className="flex justify-between items-start py-2 border-b-2 border-black last:border-0 gap-1">
                      <div className="pr-1 min-w-0">
                        <p className="font-bold text-xs">{sk.name} <span className="text-[9px] font-normal text-gray-600">(Lv {sk.milestone})</span></p>
                        <p className="text-[10px] text-gray-700 mt-0.5 leading-tight">{sk.epType === 'flat' ? `${sk.epValue} EP` : `1${sk.epType} EP`} — {sk.description || 'No description.'}</p>
                      </div>
                      <button onClick={() => useCustomSkill(sk)} className={`${btnPurple} py-1 px-2 text-[10px] shrink-0`}>Use</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {state.learnedSkills.length > 0 && (
              <div>
                <h3 className="text-xs font-bold mb-1 uppercase">Learned Skills</h3>
                <div className="bg-green-50 border-2 border-black px-2 shadow-[3px_3px_0_0_black]">
                  {state.learnedSkills.map((sk, i) => <ListItem key={`learned-${i}`} item={sk} type="skill" />)}
                </div>
              </div>
            )}
            <h3 className="text-xs font-bold mb-1 uppercase">Available Skills</h3>
            <div className="bg-white border-2 border-black px-2 shadow-[3px_3px_0_0_black]">
              {SCROLL_SKILLS.map((sk, i) => <ListItem key={i} item={sk} type="skill" />)}
            </div>
          </div>
        )}

        {tab === 'effects' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Status Effects ({state.effects.length}/5)</h2>
            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black]">
              <button onClick={triggerEffects} className={`${btnRed} w-full mb-2`}>Trigger Active Effects</button>
              <div className="space-y-2">
                {Object.keys(STATUS_EFFECTS).map(eff => {
                  const isActive = state.effects.includes(eff);
                  const isPermanent = (state.permanentEffects || []).includes(eff);
                  return (
                    <div key={eff} className="flex justify-between items-start border-b-2 border-black pb-1.5 last:border-0 gap-1">
                      <div className="min-w-0">
                        <p className={`text-xs font-bold ${isActive ? 'text-red-700' : ''}`}>
                          {eff}
                          {isPermanent && <span className={`${badge} text-purple-700 ml-1`}>Permanent</span>}
                        </p>
                        <p className="text-[9px] text-gray-600 leading-tight mt-0.5">{STATUS_EFFECTS[eff].desc}</p>
                        {eff === 'Infected' && isActive && <p className="text-red-700 font-bold text-xs mt-0.5">{formatTime(infectedSeconds)}</p>}
                      </div>
                      {isPermanent ? (
                        <span className={`${badge} bg-purple-100 text-purple-700 shrink-0`}>🔒 Locked</span>
                      ) : (
                        <button onClick={() => toggleEffect(eff)}
                          className={`${isActive ? btnRed : btnGray} py-0.5 px-1.5 text-[10px] shrink-0`}>
                          {isActive ? 'Rm' : 'Add'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase mt-3">Custom Stat Modifiers</h2>
            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black]">
              <div className="space-y-1 mb-2">
                {(state.customMods || []).map((mod: any) => (
                  <div key={mod.id} className="flex justify-between items-center border-b-2 border-black pb-1 last:border-0">
                    <div>
                      <p className="text-xs font-bold">{mod.name}</p>
                      <p className="text-[10px] text-gray-700">{mod.amount > 0 ? '+' : ''}{mod.amount} {mod.stat}</p>
                    </div>
                    <button onClick={() => removeCustomMod(mod.id)} className={`${btnRed} py-0.5 px-1.5 text-[10px]`}>Rm</button>
                  </div>
                ))}
                {(state.customMods || []).length === 0 && <p className="text-gray-600 text-xs text-center py-1">None active.</p>}
              </div>
              <h3 className="text-xs font-bold mb-1 uppercase">Add</h3>
              <div className="flex flex-col gap-1">
                <input className={inp} placeholder="Effect Name" value={modNameInput} onChange={e => setModNameInput(e.target.value)} />
                <div className="flex gap-1">
                  <select className={inp} value={modStatInput} onChange={e => setModStatInput(e.target.value)}>
                    <option value="maxEp">Max EP</option>
                    <option value="physEnd">Phys</option>
                    <option value="magEnd">Mag</option>
                    <option value="agility">Agi</option>
                    <option value="def">Def</option>
                    <option value="crit">Crit</option>
                    <option value="spd">Spd</option>
                    <option value="dmg">Dmg</option>
                  </select>
                  <input type="number" className={`${inp} w-16`} placeholder="+/-" value={modAmountInput} onChange={e => setModAmountInput(e.target.value)} />
                  <button onClick={addCustomMod} className={`${btnBlue} px-3`}>Add</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'curses' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Curses</h2>
            <p className="text-[10px] text-gray-700">Permanent per save slot.</p>
            <div className="bg-white border-2 border-black p-2 shadow-[3px_3px_0_0_black] space-y-2">
              {CURSES.map((curse, i) => {
                const isActive = state.activeCurse === curse.name;
                return (
                  <div key={i} className={`p-1.5 border-2 ${isActive ? 'border-purple-700 bg-purple-50' : 'border-black'}`}>
                    <div className="flex justify-between items-start mb-1 gap-1">
                      <h3 className={`font-bold text-xs ${isActive ? 'text-purple-700' : ''}`}>{curse.name}</h3>
                      {!isActive && (
                        <button disabled={state.activeCurse !== null}
                          onClick={() => {
                            if (confirm(`Are you sure? ${curse.name} is PERMANENT.`)) setState({ ...state, activeCurse: curse.name });
                          }}
                          className={`${state.activeCurse !== null ? 'bg-gray-100 border-2 border-gray-300 text-gray-400 shadow-none cursor-not-allowed' : btnPurple} py-0.5 px-1.5 text-[10px] whitespace-nowrap`}>
                          Activate
                        </button>
                      )}
                      {isActive && <span className={`${badge} bg-purple-700 text-white`}>Active</span>}
                    </div>
                    <p className="text-[10px] leading-snug">{curse.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'notes' && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold border-b-2 border-black pb-1 uppercase">Game Notes</h2>
            <textarea
              className={`${inp} h-64 resize-none`}
              placeholder="Session notes..."
              value={state.notes}
              onChange={e => setState({ ...state, notes: e.target.value })}
            />
            <button onClick={saveGame} className={`${btnBlue} w-full`}>Save to Slot {currentSlot + 1}</button>
          </div>
        )}

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-black flex z-40">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2 text-[9px] font-bold border-r-2 border-black last:border-r-0 ${
                tab === t.id
                  ? t.id === 'curses'
                    ? 'bg-purple-700 text-white'
                    : 'bg-black text-white'
                  : 'bg-white text-black hover:bg-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
