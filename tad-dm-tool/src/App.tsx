import { useState, useEffect } from 'react';
import { BESTIARY, CURSES, ITEMS, CRATE_LOOT, ALCHEMY_LOOT, WORKSHOP_LOOT, LIBRARY_LOOT, ARMOR_LOOT, RULES } from './data';

type TabType =
  | 'Encounter' | 'Bestiary' | 'Maker' | 'Items' | 'Curses'
  | 'Loot'
  | 'Merchant' | 'Traps' | 'Rules' | 'Notes';

interface EnemyInstance {
  id: string; name: string; hp: number; maxHp: number;
  def: number; dmg: string; special: string; status: string; lastAction: string;
}

interface CustomEnemy {
  tl: number; hp: number; def: number; dmg: string;
  short_special: string; desc: string;
}
type CustomEnemyMap = Record<string, CustomEnemy>;

interface CustomItem { type: string; desc: string; }
type CustomItemMap = Record<string, CustomItem>;

type TrapType = 'unstable' | 'explosive' | 'spike' | 'poisonous' | 'screaming' | 'none';
type TrapGrid = Record<string, TrapType>;

const TRAP_COLORS: Record<TrapType, { bg: string; border: string; label: string; name: string }> = {
  none:      { bg: 'bg-slate-900',       border: 'border-slate-600',   label: '',  name: 'Empty' },
  unstable:  { bg: 'bg-amber-700',       border: 'border-amber-400',   label: 'U', name: 'Unstable' },
  explosive: { bg: 'bg-red-700',         border: 'border-red-400',     label: 'E', name: 'Explosive' },
  spike:     { bg: 'bg-orange-700',      border: 'border-orange-400',  label: 'S', name: 'Spike' },
  poisonous: { bg: 'bg-emerald-700',     border: 'border-emerald-400', label: 'P', name: 'Poisonous' },
  screaming: { bg: 'bg-purple-700',      border: 'border-purple-400',  label: '!', name: 'Screaming' },
};

const TRAP_LEGEND: { key: TrapType; name: string; desc: string }[] = [
  { key: 'unstable',  name: 'Unstable Tile',  desc: 'Everyone coinflips. If the majority succeeds, they dodge out of the way. Otherwise, they plummet to the next floor without a level-up.' },
  { key: 'explosive', name: 'Explosive Tile', desc: 'Everyone takes 2d12 damage. Adjacent tiles are destroyed and take an extra 2d12 damage for each adjacent Explosive Tile (chain reaction, including diagonals for other explosives).' },
  { key: 'spike',     name: 'Spike Tile',     desc: 'A random person takes d6+8 damage and will have Bleeding next battle.' },
  { key: 'poisonous', name: 'Poisonous Tile', desc: 'Everyone gets Poisoned (lasts 5 rooms; also counts as turns in battle).' },
  { key: 'screaming', name: 'Screaming Tile', desc: 'Alerts a terrifying presence — initiates a chase after this room.' },
];

const TRAP_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const TRAP_COLS = [1, 2, 3, 4, 5, 6, 7];

const rollDice = (formula: string): number => {
  try {
    const m = formula.match(/(\d*)d(\d+)(?:\+(\d+))?/i);
    if (!m) return 0;
    const count = parseInt(m[1]) || 1;
    const sides = parseInt(m[2]);
    const mod = parseInt(m[3]) || 0;
    let total = 0;
    for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
    return total + mod;
  } catch { return 0; }
};

const orthogonalNeighbors = (key: string): string[] => {
  const rowChar = key[0];
  const colNum = parseInt(key.slice(1), 10);
  const rowIdx = TRAP_ROWS.indexOf(rowChar);
  const colIdx = TRAP_COLS.indexOf(colNum);
  const out: string[] = [];
  if (rowIdx > 0) out.push(`${TRAP_ROWS[rowIdx - 1]}${colNum}`);
  if (rowIdx < TRAP_ROWS.length - 1) out.push(`${TRAP_ROWS[rowIdx + 1]}${colNum}`);
  if (colIdx > 0) out.push(`${rowChar}${TRAP_COLS[colIdx - 1]}`);
  if (colIdx < TRAP_COLS.length - 1) out.push(`${rowChar}${TRAP_COLS[colIdx + 1]}`);
  return out;
};

const diagonalNeighbors = (key: string): string[] => {
  const rowChar = key[0];
  const colNum = parseInt(key.slice(1), 10);
  const rowIdx = TRAP_ROWS.indexOf(rowChar);
  const colIdx = TRAP_COLS.indexOf(colNum);
  const out: string[] = [];
  if (rowIdx > 0 && colIdx > 0) out.push(`${TRAP_ROWS[rowIdx - 1]}${TRAP_COLS[colIdx - 1]}`);
  if (rowIdx > 0 && colIdx < TRAP_COLS.length - 1) out.push(`${TRAP_ROWS[rowIdx - 1]}${TRAP_COLS[colIdx + 1]}`);
  if (rowIdx < TRAP_ROWS.length - 1 && colIdx > 0) out.push(`${TRAP_ROWS[rowIdx + 1]}${TRAP_COLS[colIdx - 1]}`);
  if (rowIdx < TRAP_ROWS.length - 1 && colIdx < TRAP_COLS.length - 1) out.push(`${TRAP_ROWS[rowIdx + 1]}${TRAP_COLS[colIdx + 1]}`);
  return out;
};

const randomEndTile = (): string => {
  const edgeCells: string[] = [];
  for (const c of TRAP_COLS) if (`A${c}` !== 'A4') edgeCells.push(`A${c}`);
  for (const c of TRAP_COLS) if (`G${c}` !== 'A4') edgeCells.push(`G${c}`);
  for (const r of TRAP_ROWS) if (`${r}1` !== 'A4') edgeCells.push(`${r}1`);
  for (const r of TRAP_ROWS) if (`${r}7` !== 'A4') edgeCells.push(`${r}7`);
  const unique = Array.from(new Set(edgeCells));
  return unique[Math.floor(Math.random() * unique.length)];
};

const TROOP_EXPANSIONS: Record<string, { name: string; qty: number }[]> = {
  'The Mob': [
    { name: 'Skeleton', qty: 3 },
    { name: 'Ghoul', qty: 3 },
  ],
  'The Crusades': [
    { name: 'Black Knight', qty: 3 },
  ],
  'The Horde': [
    { name: 'Skeleton', qty: 3 },
    { name: 'Necromancer', qty: 1 },
  ],
  'The Troop': [
    { name: 'Heavy Orc', qty: 3 },
  ],
};

const loadCustomEnemies = (): CustomEnemyMap => {
  try {
    const saved = localStorage.getItem('tad_custom_enemies');
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
};

const loadCustomItems = (): CustomItemMap => {
  try {
    const saved = localStorage.getItem('tad_custom_items');
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
};

const loadTrapGrid = (): TrapGrid => {
  try {
    const saved = localStorage.getItem('tad_trap_grid');
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
};

const loadTriggeredCells = (): Record<string, boolean> => {
  try {
    const saved = localStorage.getItem('tad_trap_triggered');
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch { return {}; }
};

const loadPartySize = (): string => {
  try {
    return localStorage.getItem('tad_party_size') || '4';
  } catch { return '4'; }
};

const loadPartyPosition = (): string => {
  try {
    return localStorage.getItem('tad_party_position') || 'A4';
  } catch { return 'A4'; }
};

const loadEndTile = (): string => {
  try {
    const saved = localStorage.getItem('tad_trap_end');
    if (saved && typeof saved === 'string') return saved;
    const fresh = randomEndTile();
    localStorage.setItem('tad_trap_end', fresh);
    return fresh;
  } catch {
    return 'G7';
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('Encounter');

  const [enemies, setEnemies] = useState<EnemyInstance[]>([]);
  const [spawnName, setSpawnName] = useState('Skeleton');
  const [spawnQty, setSpawnQty] = useState('1');
  const [floorNum, setFloorNum] = useState('1');

  const [searchQuery, setSearchQuery] = useState('');
  const [itemQuery, setItemQuery] = useState('');
  const [lootInput, setLootInput] = useState('');
  const [lootRoomType, setLootRoomType] = useState<'Crate' | 'Alchemy' | 'Workshop' | 'Library' | 'Armor'>('Crate');
  const [lootResult, setLootResult] = useState<string | null>(null);

  const [customEnemies, setCustomEnemies] = useState<CustomEnemyMap>(loadCustomEnemies);
  const [makerName, setMakerName] = useState('');
  const [makerTl, setMakerTl] = useState('0');
  const [makerHp, setMakerHp] = useState('10');
  const [makerDef, setMakerDef] = useState('0');
  const [makerDmg, setMakerDmg] = useState('1d6');
  const [makerShort, setMakerShort] = useState('');
  const [makerDesc, setMakerDesc] = useState('');
  const [makerEditingName, setMakerEditingName] = useState<string | null>(null);

  const [customItems, setCustomItems] = useState<CustomItemMap>(loadCustomItems);
  const [merchantOffers, setMerchantOffers] = useState<{ item: string; id: string }[]>([]);
  const [merchantItemQuery, setMerchantItemQuery] = useState('');

  const [itemMakerMode, setItemMakerMode] = useState<'item' | 'equipment'>('item');
  const [itemMakerName, setItemMakerName] = useState('');
  const [itemMakerType, setItemMakerType] = useState('Consumable');
  const [itemMakerSlot, setItemMakerSlot] = useState<'weapon' | 'head' | 'body' | 'shield'>('weapon');
  const [itemMakerDmg, setItemMakerDmg] = useState('0');
  const [itemMakerCrit, setItemMakerCrit] = useState('0');
  const [itemMakerDef, setItemMakerDef] = useState('0');
  const [itemMakerDesc, setItemMakerDesc] = useState('');
  const [itemMakerEditingName, setItemMakerEditingName] = useState<string | null>(null);

  const [trapGrid, setTrapGrid] = useState<TrapGrid>(loadTrapGrid);
  const [activeTrap, setActiveTrap] = useState<TrapType>('unstable');
  const [triggerMode, setTriggerMode] = useState(false);
  const [triggeredCells, setTriggeredCells] = useState<Record<string, boolean>>(loadTriggeredCells);
  const [triggerMessage, setTriggerMessage] = useState<string | null>(null);
  const [partySize, setPartySize] = useState(loadPartySize);
  const [partyPosition, setPartyPosition] = useState<string>(loadPartyPosition);
  const [endTile, setEndTile] = useState<string>(loadEndTile);

  useEffect(() => {
    try { localStorage.setItem('tad_custom_enemies', JSON.stringify(customEnemies)); } catch {}
  }, [customEnemies]);

  useEffect(() => {
    try { localStorage.setItem('tad_custom_items', JSON.stringify(customItems)); } catch {}
  }, [customItems]);



  useEffect(() => {
    try { localStorage.setItem('tad_trap_grid', JSON.stringify(trapGrid)); } catch {}
  }, [trapGrid]);

  useEffect(() => {
    try { localStorage.setItem('tad_trap_triggered', JSON.stringify(triggeredCells)); } catch {}
  }, [triggeredCells]);

  useEffect(() => {
    try { localStorage.setItem('tad_party_size', partySize); } catch {}
  }, [partySize]);

  useEffect(() => {
    try { localStorage.setItem('tad_party_position', partyPosition); } catch {}
  }, [partyPosition]);

  useEffect(() => {
    try { localStorage.setItem('tad_trap_end', endTile); } catch {}
  }, [endTile]);

  const getTLString = (tl: number) => (tl === 0 ? '???' : `TL ${tl}`);
  const allEnemies: Record<string, any> = { ...BESTIARY, ...customEnemies };
  const sortedEnemies = Object.keys(allEnemies).sort(
    (a, b) => (Number(allEnemies[a]?.tl) || 0) - (Number(allEnemies[b]?.tl) || 0) || a.localeCompare(b),
  );
  const allItems: Record<string, any> = { ...ITEMS, ...customItems };
  const sortedItemEntries = Object.entries(allItems).sort(([a], [b]) => a.localeCompare(b));
  const merchantExcludedItems = new Set([
    'Very Potent Healing Potion',
    'Cure-All',
    'Alchemia?',
    'Durandal',
    'Diary of a Madman',
    'Syringe',
    'Ripped Hoodie',
    'Work Goggles',
    'Crown of Dawn',
    'Crimson Crown',
    'Crown of Deception',
    'Crown of Binds',
    'Gungnir',
  ]);
  const merchantPriceListEntries = sortedItemEntries.filter(([name]) => !merchantExcludedItems.has(name));

  const rollMerchant = () => {
    const pool = Object.entries(allItems).filter(([name, item]: [string, any]) =>
      !merchantExcludedItems.has(name) && Number(item?.randomnessWeight ?? 20) > 0
    );
    const weightedPick = (entries: [string, any][]) => {
      const total = entries.reduce((sum, [, item]) => sum + Math.max(0, Number(item?.randomnessWeight ?? 20)), 0);
      let roll = Math.random() * total;
      for (const entry of entries) {
        roll -= Math.max(0, Number(entry[1]?.randomnessWeight ?? 20));
        if (roll <= 0) return entry;
      }
      return entries[entries.length - 1];
    };
    const chosen: { item: string; id: string }[] = [];
    for (let slot = 0; slot < 5 && pool.length; slot++) {
      const available = pool.filter(([name]) => !chosen.some(o => o.item === name));
      if (!available.length) break;
      const [itemName] = weightedPick(available);
      chosen.push({ item: itemName, id: `${Date.now()}-${slot}-${Math.random().toString(36).slice(2, 8)}` });
    }
    setMerchantOffers(chosen);
  };

  const buildEnemyInstances = (queue: { name: string; qty: number }[]): EnemyInstance[] => {
    const newEnemies: EnemyInstance[] = [];
    for (let q = 0; q < queue.length; q++) {
      const { name, qty } = queue[q];
      const stats = allEnemies[name];
      if (!stats) continue;
      for (let i = 0; i < qty; i++) {
        const existingCount = [...enemies, ...newEnemies].filter(e => e.name.startsWith(`${name} #`)).length;
        newEnemies.push({
          id: `${Date.now()}-${q}-${i}-${Math.random().toString(36).slice(2, 9)}`,
          name: `${name} #${existingCount + 1}`,
          hp: typeof stats.hp === 'number' ? stats.hp : 10,
          maxHp: typeof stats.hp === 'number' ? stats.hp : 10,
          def: typeof stats.def === 'number' ? stats.def : 0,
          dmg: typeof stats.dmg === 'string' ? stats.dmg : '1d6',
          special: typeof stats.short_special === 'string' ? stats.short_special : 'Custom',
          status: '', lastAction: '',
        });
      }
    }
    return newEnemies;
  };

  const handleSpawn = () => {
    const stats = allEnemies[spawnName];
    if (!stats) return;
    const qty = Math.max(1, parseInt(spawnQty, 10) || 1);
    const newEnemies = buildEnemyInstances([{ name: spawnName, qty }]);
    setEnemies([...enemies, ...newEnemies]);
  };

  const handleRandomEncounter = () => {
    const floor = Math.max(1, Math.min(10, parseInt(floorNum, 10) || 1));

    const eligible = Object.keys(allEnemies).filter(name => {
      const stats = allEnemies[name];
      const tl = Number(stats?.tl) || 0;
      if (tl <= 0) return false;
      if (tl > floor) return false;
      if (name.toLowerCase().includes('(boss)')) return false;
      if (typeof stats?.hp === 'number' && stats.hp >= 150 && !TROOP_EXPANSIONS[name]) return false;
      return true;
    });

    if (eligible.length === 0) {
      alert(`No eligible enemies at Floor ${floor}. (Enemies need a positive TL ≤ ${floor}.)`);
      return;
    }

    const MAX = 6;
    const queue: { name: string; qty: number }[] = [];
    let total = 0;

    const addToQueue = (name: string, qty: number) => {
      const existing = queue.find(q => q.name === name);
      if (existing) existing.qty += qty;
      else queue.push({ name, qty });
      total += qty;
    };

    const r = Math.random();
    let targetTotal: number;
    if (r < 0.15) targetTotal = 1;
    else if (r < 0.45) targetTotal = 2;
    else if (r < 0.75) targetTotal = 3;
    else if (r < 0.90) targetTotal = 4;
    else if (r < 0.97) targetTotal = 5;
    else targetTotal = 6;

    const cap = Math.min(MAX, targetTotal);

    while (total < cap) {
      const remaining = cap - total;

      if (Math.random() < 0.25) {
        const troops = Object.keys(TROOP_EXPANSIONS).filter(t => eligible.includes(t));
        if (troops.length > 0) {
          const troopName = troops[Math.floor(Math.random() * troops.length)];
          const expansion = TROOP_EXPANSIONS[troopName];
          const troopSize = expansion.reduce((s, g) => s + g.qty, 0);
          if (troopSize <= remaining) {
            for (const group of expansion) addToQueue(group.name, group.qty);
            continue;
          }
        }
      }

      const regularPool = eligible.filter(n => !TROOP_EXPANSIONS[n]);
      const pool = regularPool.length > 0 ? regularPool : eligible;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const qty = remaining >= 2 && Math.random() < 0.3 ? 2 : 1;
      addToQueue(pick, qty);
    }

    if (queue.length === 0) return;

    const newEnemies = buildEnemyInstances(queue);
    setEnemies([...enemies, ...newEnemies]);

    const summary = queue.map(q => `${q.qty}x ${q.name}`).join('\n');
    alert(`Random Encounter — Floor ${floor}\n\n${summary}\n\nSpawned ${newEnemies.length} enemies.`);
  };

  const updateHp = (id: string, amount: number) => {
    setEnemies(enemies.map(e => e.id === id ? { ...e, hp: Math.max(0, Math.min(e.maxHp, e.hp + amount)) } : e));
  };

  const rollAction = (id: string) => {
    setEnemies(enemies.map(e => {
      if (e.id !== id) return e;
      const isBasic = Math.random() > 0.5;
      return { ...e, lastAction: isBasic ? `Basic (${e.dmg})` : `Special (${e.special})` };
    }));
  };

  const updateStatus = (id: string, status: string) => {
    setEnemies(enemies.map(e => e.id === id ? { ...e, status } : e));
  };

  const removeEnemy = (id: string) => setEnemies(enemies.filter(e => e.id !== id));

  const handleLootRoll = (table: Record<number, string>) => {
    const roll = parseInt(lootInput, 10);
    if (roll >= 1 && roll <= 20) setLootResult(table[roll] ?? 'Nothing.');
    else setLootResult('Please enter a number between 1 and 20.');
  };

  const lootTables: Record<typeof lootRoomType, Record<number, string>> = {
    Crate: CRATE_LOOT,
    Alchemy: ALCHEMY_LOOT,
    Workshop: WORKSHOP_LOOT,
    Library: LIBRARY_LOOT,
    Armor: ARMOR_LOOT,
  };

  const toggleTrapCell = (key: string) => {
    setTrapGrid(prev => {
      const next = { ...prev };
      if (activeTrap === 'none' || prev[key] === activeTrap) {
        delete next[key];
      } else {
        next[key] = activeTrap;
      }
      return next;
    });
    setTriggeredCells(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const triggerTrap = (key: string) => {
    if (triggeredCells[key]) {
      setTriggerMessage(`Tile ${key} has already been triggered.\n\nHit "Reset Triggered" if you want to allow re-triggering.`);
      return;
    }

    const trap = trapGrid[key];
    if (!trap || trap === 'none') {
      setTriggerMessage(`Tile ${key} — Empty.\n\nNothing happens.`);
      return;
    }

    const size = Math.max(1, parseInt(partySize, 10) || 4);
    const colors = TRAP_COLORS[trap];
    let msg = `✦ ${colors.name} Tile at ${key}!\n\n`;

    if (trap === 'unstable') {
      const needed = Math.ceil(size / 2);
      msg += `Every party member (${size}) coinflips.\n\n`;
      msg += `Need ${needed} or more successes to dodge out of the way.\n\n`;
      msg += `If the majority fails: everyone who failed plummets to the next floor without a level-up.`;
      setTriggeredCells(prev => ({ ...prev, [key]: true }));
      setTriggerMessage(msg);
      return;
    }

    if (trap === 'explosive') {
      const orth = orthogonalNeighbors(key);
      const diag = diagonalNeighbors(key);

      const newTriggered: Record<string, boolean> = { ...triggeredCells, [key]: true };
      const adjacentExplosives: { key: string; diagonal: boolean }[] = [];
      const destroyedTraps: { key: string; type: TrapType }[] = [];

      for (const n of orth) {
        if (triggeredCells[n]) continue;
        const nTrap = trapGrid[n];
        if (!nTrap || nTrap === 'none') continue;
        if (nTrap === 'explosive') {
          adjacentExplosives.push({ key: n, diagonal: false });
          newTriggered[n] = true;
        } else {
          destroyedTraps.push({ key: n, type: nTrap });
          newTriggered[n] = true;
        }
      }

      for (const n of diag) {
        if (triggeredCells[n]) continue;
        const nTrap = trapGrid[n];
        if (nTrap === 'explosive') {
          adjacentExplosives.push({ key: n, diagonal: true });
          newTriggered[n] = true;
        }
      }

      const baseRoll = rollDice('2d12');
      msg += `Base explosion: every party member takes 2d12 → ${baseRoll} damage.\n`;

      if (adjacentExplosives.length > 0) {
        let totalExtra = 0;
        let details = '';
        for (const e of adjacentExplosives) {
          const extra = rollDice('2d12');
          totalExtra += extra;
          details += `   • ${e.key}${e.diagonal ? ' (diagonal)' : ''}: +2d12 → ${extra} extra damage\n`;
          newTriggered[e.key] = true;
        }
        msg += `\n💥 Chain reaction! ${adjacentExplosives.length} adjacent Explosive tile(s) detonate:\n${details}`;
        msg += `\nExtra chain damage: ${totalExtra}\n`;
        msg += `═══════════════════════════════\n⚠ TOTAL per party member: ${baseRoll + totalExtra}\n`;
      } else {
        msg += `\nNo adjacent Explosive tiles — no chain damage.\n`;
      }

      if (destroyedTraps.length > 0) {
        msg += `\n🔥 ${destroyedTraps.length} adjacent trap(s) destroyed:\n`;
        for (const d of destroyedTraps) {
          msg += `   • ${d.key} (${TRAP_COLORS[d.type].name})\n`;
        }
      }

      setTriggeredCells(newTriggered);
      setTriggerMessage(msg);
      return;
    }

    if (trap === 'spike') {
      const dmg = rollDice('1d6') + 8;
      const who = 1 + Math.floor(Math.random() * size);
      msg += `Random party member rolled: #${who} (of ${size})\n\n`;
      msg += `Damage: 1d6+8 → ${dmg}\n\n`;
      msg += `Party member #${who} also has Bleeding in the next battle.`;
      setTriggeredCells(prev => ({ ...prev, [key]: true }));
      setTriggerMessage(msg);
      return;
    }

    if (trap === 'poisonous') {
      msg += `All ${size} party members are now Poisoned.\n\n`;
      msg += `Lasts for 5 rooms. Poison also counts as turns in battle.`;
      setTriggeredCells(prev => ({ ...prev, [key]: true }));
      setTriggerMessage(msg);
      return;
    }

    if (trap === 'screaming') {
      msg += `⚠ A terrifying presence has been alerted!\n\n`;
      msg += `Initiate a chase after this room.`;
      setTriggeredCells(prev => ({ ...prev, [key]: true }));
      setTriggerMessage(msg);
      return;
    }
  };

  const handleCellClick = (key: string) => {
    if (!triggerMode) {
      toggleTrapCell(key);
      return;
    }

    setPartyPosition(key);

    if (trapGrid[key] && trapGrid[key] !== 'none') {
      triggerTrap(key);
    } else {
      setTriggerMessage(null);
    }
  };

  const moveParty = (direction: 'up' | 'down' | 'left' | 'right') => {
    const rowIdx = TRAP_ROWS.indexOf(partyPosition[0]);
    const colNum = parseInt(partyPosition.slice(1), 10);
    const colIdx = TRAP_COLS.indexOf(colNum);

    let newRow = rowIdx;
    let newCol = colIdx;

    if (direction === 'up') newRow -= 1;
    if (direction === 'down') newRow += 1;
    if (direction === 'left') newCol -= 1;
    if (direction === 'right') newCol += 1;

    if (
      newRow < 0 || newRow >= TRAP_ROWS.length ||
      newCol < 0 || newCol >= TRAP_COLS.length
    ) return;

    const newKey = `${TRAP_ROWS[newRow]}${TRAP_COLS[newCol]}`;

    setPartyPosition(newKey);

    if (trapGrid[newKey] && trapGrid[newKey] !== 'none') {
      triggerTrap(newKey);
    } else {
      setTriggerMessage(null);
    }
  };

  const randomizeTraps = () => {
    const next: TrapGrid = {};
    const types: TrapType[] = ['unstable', 'explosive', 'spike', 'poisonous', 'screaming'];
    const numTraps = 8 + Math.floor(Math.random() * 5);
    let placed = 0;
    let attempts = 0;
    while (placed < numTraps && attempts < 300) {
      attempts++;
      const r = TRAP_ROWS[Math.floor(Math.random() * TRAP_ROWS.length)];
      const c = TRAP_COLS[Math.floor(Math.random() * TRAP_COLS.length)];
      const key = `${r}${c}`;
      if (key === 'A4' || key === endTile || next[key]) continue;
      next[key] = types[Math.floor(Math.random() * types.length)];
      placed++;
    }
    setTrapGrid(next);
    setTriggeredCells({});
    setPartyPosition('A4');
  };

  const resetMakerForm = () => {
    setMakerName(''); setMakerTl('0'); setMakerHp('10'); setMakerDef('0');
    setMakerDmg('1d6'); setMakerShort(''); setMakerDesc(''); setMakerEditingName(null);
  };

  const handleCreateEnemy = () => {
    const name = makerName.trim();
    if (!name) return alert('Please enter a name.');
    const hp = parseInt(makerHp, 10);
    if (isNaN(hp) || hp < 1) return alert('HP must be a positive number.');
    const def = parseInt(makerDef, 10);
    if (isNaN(def) || def < 0) return alert('Defense must be 0 or higher.');
    const dmg = makerDmg.trim();
    if (!dmg) return alert('Please enter an attack die (e.g. 1d6).');
    const tl = Math.max(0, parseInt(makerTl, 10) || 0);
    const newEnemy: CustomEnemy = {
      tl, hp, def, dmg,
      short_special: makerShort.trim() || 'Custom',
      desc: makerDesc.trim() || 'No description.',
    };
    setCustomEnemies(prev => {
      const next = { ...prev };
      if (makerEditingName && makerEditingName !== name) delete next[makerEditingName];
      next[name] = newEnemy;
      return next;
    });
    resetMakerForm();
  };

  const startEditEnemy = (name: string, data: CustomEnemy) => {
    setMakerName(name); setMakerTl(String(data.tl ?? 0)); setMakerHp(String(data.hp ?? 10));
    setMakerDef(String(data.def ?? 0)); setMakerDmg(data.dmg ?? '1d6');
    setMakerShort(data.short_special ?? ''); setMakerDesc(data.desc ?? '');
    setMakerEditingName(name);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteCustomEnemy = (name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setCustomEnemies(prev => { const next = { ...prev }; delete next[name]; return next; });
    if (makerEditingName === name) resetMakerForm();
  };

  const resetItemForm = () => {
    setItemMakerMode('item'); setItemMakerName(''); setItemMakerType('Consumable');
    setItemMakerSlot('weapon'); setItemMakerDmg('0'); setItemMakerCrit('0');
    setItemMakerDef('0'); setItemMakerDesc(''); setItemMakerEditingName(null);
  };

  const handleCreateItem = () => {
    const name = itemMakerName.trim();
    if (!name) return alert('Please enter a name.');
    let type: string, desc: string;
    if (itemMakerMode === 'equipment') {
      const dmg = parseInt(itemMakerDmg, 10) || 0;
      const crit = parseInt(itemMakerCrit, 10) || 0;
      const def = parseInt(itemMakerDef, 10) || 0;
      const userDesc = itemMakerDesc.trim();
      const parts: string[] = [];
      if (itemMakerSlot === 'weapon') {
        if (dmg !== 0) parts.push(`${dmg > 0 ? '+' : ''}${dmg} damage`);
        if (crit !== 0) parts.push(`${crit > 0 ? '+' : ''}${crit} crit`);
      } else {
        if (def !== 0) parts.push(`${def > 0 ? '+' : ''}${def} Defense`);
      }
      const statsPart = parts.join(', ');
      const slotLabel = itemMakerSlot === 'weapon' ? 'Weapon'
        : itemMakerSlot === 'head' ? 'Head Armor'
        : itemMakerSlot === 'body' ? 'Body Armor' : 'Shield';
      type = slotLabel;
      const descParts: string[] = [];
      if (statsPart) descParts.push(statsPart + '.');
      if (userDesc) descParts.push(userDesc);
      desc = descParts.length > 0 ? descParts.join(' ') : 'Custom equipment.';
    } else {
      type = itemMakerType.trim() || 'Custom';
      desc = itemMakerDesc.trim() || 'No description.';
    }
    setCustomItems(prev => {
      const next = { ...prev };
      if (itemMakerEditingName && itemMakerEditingName !== name) delete next[itemMakerEditingName];
      next[name] = { type, desc };
      return next;
    });
    resetItemForm();
  };

  const startEditItem = (name: string, data: CustomItem) => {
    setItemMakerMode('item'); setItemMakerName(name);
    setItemMakerType(data.type || 'Consumable'); setItemMakerDesc(data.desc || '');
    setItemMakerEditingName(name);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const deleteCustomItem = (name: string) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setCustomItems(prev => { const next = { ...prev }; delete next[name]; return next; });
    if (itemMakerEditingName === name) resetItemForm();
  };

  // ---- Style tokens ----
  const card = 'bg-slate-800 border-2 border-slate-500 p-2 shadow-[3px_3px_0_0_black]';
  const input = 'w-full bg-slate-900 text-white border-2 border-slate-600 p-2 text-sm focus:outline-none focus:border-red-500';
  const label = 'block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider';
  const btnPrimary = 'bg-red-700 hover:bg-red-600 border-2 border-red-900 text-white font-bold py-2 px-3 text-sm shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none';
  const btnPurple = 'bg-purple-700 hover:bg-purple-600 border-2 border-purple-900 text-white font-bold py-2 px-3 text-sm shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none';
  const btnSlate = 'bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white font-bold py-2 px-3 text-sm shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none';
  const btnGreen = 'bg-emerald-700 hover:bg-emerald-600 border-2 border-emerald-900 text-white font-bold py-2 px-3 text-sm shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none';
  const btnOrange = 'bg-orange-700 hover:bg-orange-600 border-2 border-orange-900 text-white font-bold py-2 px-3 text-sm shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none';

  return (
    <div
      className="min-h-screen bg-slate-900 text-slate-200 font-mono pb-24"
      style={{ fontFamily: '"Courier New", Courier, monospace' }}
    >
      <div className="max-w-4xl mx-auto p-2">
        <h1 className="text-xl font-bold text-center text-red-500 mb-3 tracking-widest uppercase border-4 border-red-700 bg-slate-800 p-2 shadow-[4px_4px_0_0_black]">
          T.A.D. Dungeon Master Tool
        </h1>

        <div className="flex overflow-x-auto gap-1 mb-3 pb-1 scrollbar-hide border-2 border-slate-600 bg-slate-800 p-1 shadow-[3px_3px_0_0_black]">
          {(['Encounter','Bestiary','Maker','Items','Curses','Loot','Merchant','Traps','Rules','Notes'] as TabType[]).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-2 py-1.5 whitespace-nowrap text-[10px] font-bold border-2 ${
                activeTab === tab
                  ? 'bg-red-700 border-red-500 text-white shadow-[1px_1px_0_0_black]'
                  : 'bg-slate-900 border-slate-600 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >{tab}</button>
          ))}
        </div>

        {activeTab === 'Encounter' && (
          <div className="space-y-2">
            <div className={card}>
              <div className="flex flex-wrap gap-2 items-end">
                <div className="flex-1 min-w-[160px]">
                  <label className={label}>Select Enemy</label>
                  <select value={spawnName} onChange={e => setSpawnName(e.target.value)} className={input}>
                    {sortedEnemies.map(name => (
                      <option key={name} value={name}>[{getTLString(Number(allEnemies[name]?.tl) || 0)}] {name}</option>
                    ))}
                  </select>
                </div>
                <div className="w-20">
                  <label className={label}>Qty</label>
                  <input type="number" value={spawnQty} onChange={e => setSpawnQty(e.target.value)} className={input} min="1" />
                </div>
                <button onClick={handleSpawn} className={btnPrimary}>Spawn</button>
              </div>

              <div className="mt-2 pt-2 border-t-2 border-slate-700 flex flex-wrap gap-2 items-end">
                <div className="w-24">
                  <label className={label}>Floor</label>
                  <input type="number" value={floorNum} onChange={e => setFloorNum(e.target.value)} className={input} min="1" max="10" />
                </div>
                <button onClick={handleRandomEncounter} className={btnPurple}>Random Encounter</button>
                <button onClick={() => setEnemies([])} className={`${btnSlate} ml-auto`}>Clear All</button>
              </div>
              <p className="text-[9px] text-slate-500 mt-2 leading-tight">
                Random Encounter picks 2–4 enemies whose TL ≤ Floor (max 6 total). Troop entries expand into their real enemies.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {enemies.map(enemy => (
                <div key={enemy.id} className="bg-slate-800 border-2 border-slate-500 p-2 shadow-[3px_3px_0_0_black] flex flex-col gap-2 relative">
                  <button onClick={() => removeEnemy(enemy.id)} className="absolute top-1 right-1 w-6 h-6 bg-red-700 border-2 border-red-900 text-white font-bold text-sm leading-none shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">×</button>
                  <div className="flex justify-between items-center pr-8">
                    <h3 className="font-bold text-sm text-white">{enemy.name}</h3>
                    <span className={`font-bold text-xs ${enemy.hp === 0 ? 'text-red-500' : enemy.hp < enemy.maxHp / 2 ? 'text-yellow-500' : 'text-green-500'}`}>
                      HP: {enemy.hp} / {enemy.maxHp}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 bg-slate-950 border-2 border-slate-700 p-1.5">
                    DEF: {enemy.def} | DMG: {enemy.dmg} <br/>
                    <span className="text-slate-300 font-bold">SP:</span> {enemy.special}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => updateHp(enemy.id, -5)} className="flex-1 bg-red-900 hover:bg-red-800 border-2 border-red-700 text-red-200 py-1 text-xs font-bold shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">-5</button>
                    <button onClick={() => updateHp(enemy.id, -1)} className="flex-1 bg-red-900 hover:bg-red-800 border-2 border-red-700 text-red-200 py-1 text-xs font-bold shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">-1</button>
                    <button onClick={() => updateHp(enemy.id, 1)} className="flex-1 bg-green-900 hover:bg-green-800 border-2 border-green-700 text-green-200 py-1 text-xs font-bold shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">+1</button>
                    <button onClick={() => updateHp(enemy.id, 5)} className="flex-1 bg-green-900 hover:bg-green-800 border-2 border-green-700 text-green-200 py-1 text-xs font-bold shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">+5</button>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => rollAction(enemy.id)} className="flex-1 bg-yellow-700 hover:bg-yellow-600 border-2 border-yellow-900 text-white font-bold py-1 text-xs shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">Roll Action</button>
                    <div className="flex-1 flex items-center justify-center text-xs bg-slate-950 border-2 border-slate-700 px-1 text-yellow-500 font-bold">{enemy.lastAction || '...'}</div>
                  </div>
                  <input type="text" placeholder="Status (Burn, Daze...)" value={enemy.status} onChange={e => updateStatus(enemy.id, e.target.value)} className={input} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Bestiary' && (
          <div className="space-y-2">
            <input type="text" placeholder="Search by name or TL..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className={`${input} text-base`} />
            <div className="space-y-2">
              {sortedEnemies.filter(n => n.toLowerCase().includes(searchQuery.toLowerCase()) || getTLString(Number(allEnemies[n]?.tl) || 0).toLowerCase().includes(searchQuery.toLowerCase())).map(name => {
                const data = allEnemies[name] || {};
                const isCustom = !!customEnemies[name];
                return (
                  <div key={name} className={card}>
                    <h3 className="font-bold text-sm text-yellow-500 mb-1">
                      [{getTLString(Number(data.tl) || 0)}] {name}
                      {isCustom && <span className="ml-2 text-[9px] uppercase text-purple-400 border-2 border-purple-500 px-1 align-middle">Custom</span>}
                    </h3>
                    <p className="text-[11px] text-green-400 mb-1">HP: {data.hp ?? '?'} | DEF: {data.def ?? '?'} | DMG: {data.dmg ?? '?'}</p>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap">{data.desc || 'No description.'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'Maker' && (
          <div className="space-y-2">
            <div className={card}>
              <h2 className="text-base font-bold text-center mb-2 text-red-500 uppercase tracking-wider">
                {makerEditingName ? `Editing: ${makerEditingName}` : 'Enemy Maker'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="md:col-span-2">
                  <label className={label}>Name *</label>
                  <input type="text" value={makerName} onChange={e => setMakerName(e.target.value)} placeholder="e.g. Bandit" className={input} />
                  {makerName.trim() && BESTIARY[makerName.trim()] && !customEnemies[makerName.trim()] && (
                    <p className="text-[10px] text-yellow-500 mt-1">WARNING: matches built-in enemy — your version will override.</p>
                  )}
                </div>
                <div>
                  <label className={label}>Threat Level (0=???)</label>
                  <input type="number" value={makerTl} onChange={e => setMakerTl(e.target.value)} min="0" className={input} />
                </div>
                <div>
                  <label className={label}>HP *</label>
                  <input type="number" value={makerHp} onChange={e => setMakerHp(e.target.value)} min="1" className={input} />
                </div>
                <div>
                  <label className={label}>Defense *</label>
                  <input type="number" value={makerDef} onChange={e => setMakerDef(e.target.value)} min="0" className={input} />
                </div>
                <div>
                  <label className={label}>Attack Die *</label>
                  <input type="text" value={makerDmg} onChange={e => setMakerDmg(e.target.value)} placeholder="1d6" className={input} />
                </div>
                <div className="md:col-span-2">
                  <label className={label}>Short Special</label>
                  <input type="text" value={makerShort} onChange={e => setMakerShort(e.target.value)} placeholder="e.g. Maul (Coinflip)" className={input} />
                </div>
                <div className="md:col-span-2">
                  <label className={label}>Skills, Specials &amp; Abilities</label>
                  <textarea value={makerDesc} onChange={e => setMakerDesc(e.target.value)} placeholder="Attacks, passives, weaknesses..." className={`${input} h-32 resize-y`} />
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={handleCreateEnemy} className={`${btnPrimary} flex-1`}>
                  {makerEditingName ? 'Save Changes' : 'Create Enemy'}
                </button>
                {(makerEditingName || makerName || makerDesc) && (
                  <button onClick={resetMakerForm} className={btnSlate}>{makerEditingName ? 'Cancel' : 'Clear'}</button>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-200 uppercase">Custom Enemies ({Object.keys(customEnemies).length})</h3>
              {Object.keys(customEnemies).length === 0 ? (
                <p className="text-slate-400 text-center py-4 italic text-xs">No custom enemies yet.</p>
              ) : Object.entries(customEnemies).map(([name, data]) => (
                <div key={name} className={card}>
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <h4 className="font-bold text-yellow-500 text-sm">[{getTLString(Number(data.tl) || 0)}] {name}</h4>
                      <p className="text-[11px] text-green-400 mt-1">HP: {data.hp} | DEF: {data.def} | DMG: {data.dmg}</p>
                      {data.short_special && <p className="text-[10px] text-slate-400 mt-1"><span className="font-bold">SP:</span> {data.short_special}</p>}
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => startEditEnemy(name, data)} className="bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white font-bold px-2 py-1 text-[10px] shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">Edit</button>
                      <button onClick={() => deleteCustomEnemy(name)} className="bg-red-900 hover:bg-red-800 border-2 border-red-700 text-red-200 font-bold px-2 py-1 text-[10px] shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">Del</button>
                    </div>
                  </div>
                  {data.desc && data.desc !== 'No description.' && (
                    <p className="text-xs text-slate-300 whitespace-pre-wrap mt-2 pt-2 border-t-2 border-slate-700">{data.desc}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Items' && (
          <div className="space-y-2">
            <input type="text" placeholder="Search items..." value={itemQuery} onChange={e => setItemQuery(e.target.value)}
              className={`${input} text-base`} />
            <div className="space-y-2">
              {sortedItemEntries.filter(([name, data]: [string, any]) => {
                const q = itemQuery.toLowerCase();
                return String(name).toLowerCase().includes(q) || String(data?.type ?? '').toLowerCase().includes(q);
              }).map(([name, data]: [string, any]) => {
                const isCustom = !!customItems[name];
                return (
                  <div key={name} className={card}>
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-blue-400 mb-1">
                          {name} <span className="text-[10px] text-slate-500">({data?.type ?? '?'})</span>
                          {isCustom && <span className="ml-2 text-[9px] uppercase text-purple-400 border-2 border-purple-500 px-1 align-middle">Custom</span>}
                        </h3>
                        <p className="text-xs text-slate-300">{data?.desc ?? ''}</p>
                      </div>
                      {isCustom && (
                        <div className="flex flex-col gap-1 shrink-0">
                          <button onClick={() => startEditItem(name, data as CustomItem)} className="bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white font-bold px-2 py-1 text-[10px] shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">Edit</button>
                          <button onClick={() => deleteCustomItem(name)} className="bg-red-900 hover:bg-red-800 border-2 border-red-700 text-red-200 font-bold px-2 py-1 text-[10px] shadow-[1px_1px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">Del</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={`${card} mt-4`}>
              <h2 className="text-base font-bold text-center mb-2 text-red-500 uppercase tracking-wider">
                {itemMakerEditingName ? `Editing: ${itemMakerEditingName}` : 'Custom Item Creator'}
              </h2>
              <div className="flex gap-1 mb-2">
                <button onClick={() => setItemMakerMode('item')}
                  className={`flex-1 py-1.5 text-xs font-bold border-2 ${
                    itemMakerMode === 'item'
                      ? 'bg-blue-700 border-blue-500 text-white shadow-[1px_1px_0_0_black]'
                      : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                  }`}>Item</button>
                <button onClick={() => setItemMakerMode('equipment')}
                  className={`flex-1 py-1.5 text-xs font-bold border-2 ${
                    itemMakerMode === 'equipment'
                      ? 'bg-blue-700 border-blue-500 text-white shadow-[1px_1px_0_0_black]'
                      : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                  }`}>Equipment</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="md:col-span-2">
                  <label className={label}>Name *</label>
                  <input type="text" value={itemMakerName} onChange={e => setItemMakerName(e.target.value)} placeholder="Name" className={input} />
                </div>
                {itemMakerMode === 'item' ? (
                  <div className="md:col-span-2">
                    <label className={label}>Type</label>
                    <input type="text" value={itemMakerType} onChange={e => setItemMakerType(e.target.value)} list="item-type-suggestions" placeholder="Consumable" className={input} />
                    <datalist id="item-type-suggestions">
                      <option value="Consumable" /><option value="Material" /><option value="Weapon" />
                      <option value="Armor" /><option value="Shield" /><option value="Equipment" />
                      <option value="Charm" /><option value="Library" /><option value="Crate" />
                    </datalist>
                  </div>
                ) : (
                  <>
                    <div className="md:col-span-2">
                      <label className={label}>Slot</label>
                      <select value={itemMakerSlot} onChange={e => setItemMakerSlot(e.target.value as any)} className={input}>
                        <option value="weapon">Weapon</option><option value="head">Head Armor</option>
                        <option value="body">Body Armor</option><option value="shield">Shield</option>
                      </select>
                    </div>
                    {itemMakerSlot === 'weapon' ? (
                      <>
                        <div>
                          <label className={label}>Damage Bonus</label>
                          <input type="number" value={itemMakerDmg} onChange={e => setItemMakerDmg(e.target.value)} className={input} />
                        </div>
                        <div>
                          <label className={label}>Crit Bonus</label>
                          <input type="number" value={itemMakerCrit} onChange={e => setItemMakerCrit(e.target.value)} className={input} />
                        </div>
                      </>
                    ) : (
                      <div className="md:col-span-2">
                        <label className={label}>Defense Bonus</label>
                        <input type="number" value={itemMakerDef} onChange={e => setItemMakerDef(e.target.value)} className={input} />
                      </div>
                    )}
                  </>
                )}
                <div className="md:col-span-2">
                  <label className={label}>Description</label>
                  <textarea value={itemMakerDesc} onChange={e => setItemMakerDesc(e.target.value)}
                    placeholder={itemMakerMode === 'equipment' ? 'Properties, passives...' : 'What does it do?'}
                    className={`${input} h-20 resize-y`} />
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <button onClick={handleCreateItem} className={`${btnPrimary} flex-1`}>
                  {itemMakerEditingName ? 'Save Changes' : 'Create Item'}
                </button>
                {(itemMakerEditingName || itemMakerName || itemMakerDesc) && (
                  <button onClick={resetItemForm} className={btnSlate}>{itemMakerEditingName ? 'Cancel' : 'Clear'}</button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Curses' && (
          <div className="space-y-2">
            {Object.entries(CURSES).map(([name, desc]) => (
              <div key={name} className={card}>
                <h3 className="font-bold text-sm text-purple-400 mb-1 uppercase">{name}</h3>
                <p className="text-xs text-slate-300 whitespace-pre-wrap">{String(desc)}</p>
              </div>
            ))}
          </div>
        )}


        {activeTab === 'Merchant' && (
          <div className="space-y-3">
            <div className={`${card} text-center`}>
              <h2 className="text-lg font-bold text-amber-400 tracking-[0.25em]">MERCHANT</h2>
              <p className="text-[10px] text-slate-400 mt-1">A rotating selection of five items, plus the complete item price list.</p>
              <button onClick={rollMerchant} className={`${btnOrange} mt-3 w-full`}>REROLL MERCHANT STOCK</button>
            </div>
            {merchantOffers.length === 0 ? (
              <div className={`${card} text-center text-sm text-slate-400`}>Reroll to generate five randomly selected items.</div>
            ) : (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-amber-300 uppercase">Current Stock</h3>
                {merchantOffers.map((offer, index) => {
                  const data = allItems[offer.item] || {};
                  return (
                    <div key={offer.id} className={card}>
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-emerald-300 font-bold break-words">{index + 1}. {offer.item}</p>
                          <p className="text-[10px] text-slate-400">{data.type ?? 'Item'}</p>
                          <p className="text-[10px] text-slate-300 mt-1">{data.desc ?? ''}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm text-amber-300 font-bold">Value {Number(data.tradeWeight ?? 2)}</p>
                          <p className="text-[9px] text-slate-500">Spawn weight: {Number(data.randomnessWeight ?? 20)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div className={card}>
              <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                <h3 className="text-sm font-bold text-amber-300 uppercase">General Price List</h3>
                <span className="text-[9px] text-slate-500">All built-in and custom items</span>
              </div>
              <p className="text-[10px] text-slate-400 mb-2">Trade value is the item's relative price. Use it as a guide when deciding what the party must offer; it is not tied to a tracked inventory or currency.</p>
              <input type="text" placeholder="Search by item name or type..." value={merchantItemQuery}
                onChange={e => setMerchantItemQuery(e.target.value)} className={`${input} mb-2`} />
              <div className="space-y-1 max-h-[520px] overflow-y-auto pr-1">
                {merchantPriceListEntries.filter(([name, item]: [string, any]) =>
                  name.toLowerCase().includes(merchantItemQuery.toLowerCase()) ||
                  String(item?.type ?? '').toLowerCase().includes(merchantItemQuery.toLowerCase())
                ).map(([name, item]: [string, any]) => (
                  <div key={name} className="flex justify-between items-center gap-2 bg-slate-950 border border-slate-700 p-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-200 break-words">{name}</p>
                      <p className="text-[9px] text-slate-500">{item?.type ?? 'Custom'}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-amber-300">Value: {Number(item?.tradeWeight ?? 2)}</p>
                      <p className="text-[9px] text-slate-500">Spawn: {Number(item?.randomnessWeight ?? 20)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Traps' && (
          <div className="space-y-2">
            <div className={card}>
              <h2 className="text-base font-bold text-center mb-1 text-red-500 uppercase tracking-wider">6 of Spades — Tiles Trap</h2>
              <p className="text-[10px] text-slate-400 text-center mb-2">
                Party starts at <span className="font-bold text-blue-400">A4</span>. Reach <span className="font-bold text-emerald-400">END</span> to escape.
              </p>

              <div className="flex gap-1 mb-2">
                <button
                  onClick={() => setTriggerMode(false)}
                  className={`flex-1 py-1.5 text-xs font-bold border-2 ${
                    !triggerMode ? 'bg-blue-700 border-blue-500 text-white shadow-[1px_1px_0_0_black]' : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  🖌 Paint
                </button>
                <button
                  onClick={() => setTriggerMode(true)}
                  className={`flex-1 py-1.5 text-xs font-bold border-2 ${
                    triggerMode ? 'bg-red-700 border-red-500 text-white shadow-[1px_1px_0_0_black]' : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  ⚡ Trigger
                </button>
              </div>

              {!triggerMode ? (
                <div className="flex flex-wrap gap-1 mb-2">
                  {TRAP_LEGEND.map(t => (
                    <button
                      key={t.key}
                      onClick={() => setActiveTrap(t.key)}
                      title={t.desc}
                      className={`px-2 py-1 text-[10px] font-bold border-2 ${
                        activeTrap === t.key
                          ? `${TRAP_COLORS[t.key].bg} ${TRAP_COLORS[t.key].border} text-white shadow-[1px_1px_0_0_black]`
                          : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      <span className="inline-block w-3 text-center mr-1">{TRAP_COLORS[t.key].label}</span>
                      {t.name.replace(' Tile', '')}
                    </button>
                  ))}
                  <button
                    onClick={() => setActiveTrap('none')}
                    className={`px-2 py-1 text-[10px] font-bold border-2 ${
                      activeTrap === 'none'
                        ? 'bg-slate-600 border-slate-400 text-white shadow-[1px_1px_0_0_black]'
                        : 'bg-slate-900 border-slate-600 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    Erase
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 items-center mb-2 p-2 bg-slate-950 border-2 border-slate-700">
                  <div className="flex flex-col">
                    <label className={label}>Party Size</label>
                    <input
                      type="number"
                      value={partySize}
                      onChange={e => setPartySize(e.target.value)}
                      min="1"
                      className={`${input} w-16`}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 flex-1 min-w-[150px] leading-tight">
                    Click a tile to teleport + trigger. Or use D-pad.
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 items-start">
                <div className="overflow-x-auto flex-1">
                  <div className="inline-block">
                    <div className="flex">
                      <div className="w-6" />
                      {TRAP_COLS.map(n => (
                        <div key={n} className="w-10 h-5 flex items-center justify-center text-[10px] font-bold text-slate-500">{n}</div>
                      ))}
                    </div>
                    {TRAP_ROWS.map(rowLetter => (
                      <div key={rowLetter} className="flex">
                        <div className="w-6 h-10 flex items-center justify-center text-[10px] font-bold text-slate-500">{rowLetter}</div>
                        {TRAP_COLS.map(colNum => {
                          const key = `${rowLetter}${colNum}`;
                          const trap = trapGrid[key] || 'none';
                          const isStart = key === 'A4';
                          const isEnd = key === endTile;
                          const isParty = key === partyPosition;
                          const isTriggered = !!triggeredCells[key];
                          const colors = TRAP_COLORS[trap];
                          return (
                            <button
                              key={key}
                              onClick={() => handleCellClick(key)}
                              title={
                                triggerMode
                                  ? `${key}${trap !== 'none' ? ' — ' + colors.name + (isTriggered ? ' (triggered)' : '') : ' — empty'}`
                                  : `${key}${trap !== 'none' ? ' — ' + colors.name : ''}`
                              }
                              className={`w-10 h-10 border-2 ${colors.border} ${colors.bg} flex items-center justify-center relative ${
                                isTriggered ? 'opacity-30' : 'hover:opacity-80'
                              } ${isStart ? 'outline outline-2 outline-blue-400 outline-offset-[-2px]' : ''} ${
                                isEnd ? 'outline outline-2 outline-emerald-400 outline-offset-[-2px]' : ''
                              } ${
                                isParty ? 'shadow-[inset_0_0_0_3px_rgba(250,204,21,1)]' : ''
                              } ${
                                triggerMode && trap !== 'none' && !isTriggered ? 'cursor-crosshair' : ''
                              }`}
                            >
                              {isStart && (
                                <span className="absolute top-0 left-0 text-[6px] bg-blue-500 text-white px-1 leading-tight font-bold">S</span>
                              )}
                              {isEnd && (
                                <span className="absolute bottom-0 left-0 text-[6px] bg-emerald-500 text-white px-1 leading-tight font-bold">E</span>
                              )}
                              {isParty && (
                                <span className="absolute top-0 right-0 text-[8px] bg-yellow-500 text-black px-1 leading-tight font-bold">P</span>
                              )}
                              {isTriggered && (
                                <span className="absolute bottom-0 right-0 text-[7px] bg-green-600 text-white px-1 leading-tight font-bold">✓</span>
                              )}
                              <span className="text-white text-xs font-bold">{colors.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {triggerMode && (
                  <div className="flex flex-col items-center gap-1">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Party</p>
                    <button
                      onClick={() => moveParty('up')}
                      className="w-10 h-10 bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white text-base font-bold shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                    >↑</button>
                    <div className="flex gap-1">
                      <button
                        onClick={() => moveParty('left')}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white text-base font-bold shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                      >←</button>
                      <button
                        onClick={() => moveParty('down')}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white text-base font-bold shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                      >↓</button>
                      <button
                        onClick={() => moveParty('right')}
                        className="w-10 h-10 bg-slate-700 hover:bg-slate-600 border-2 border-slate-900 text-white text-base font-bold shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                      >→</button>
                    </div>
                    <p className="text-[10px] text-yellow-400 font-bold mt-1">{partyPosition}</p>
                    <button
                      onClick={() => { setPartyPosition('A4'); }}
                      className="text-[9px] text-slate-400 hover:text-white underline"
                    >
                      Reset A4
                    </button>
                  </div>
                )}
              </div>

              <div className="flex gap-1 mt-2 flex-wrap">
                <button
                  onClick={() => { setTrapGrid({}); setTriggeredCells({}); setPartyPosition('A4'); }}
                  className={`${btnSlate} text-[11px] py-1.5 px-2`}
                >
                  Clear
                </button>
                <button
                  onClick={randomizeTraps}
                  className={`${btnPurple} text-[11px] py-1.5 px-2`}
                >
                  🎲 Randomize
                </button>
                <button
                  onClick={() => setTriggeredCells({})}
                  disabled={Object.keys(triggeredCells).length === 0}
                  className={`text-[11px] font-bold py-1.5 px-2 border-2 shadow-[2px_2px_0_0_black] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${
                    Object.keys(triggeredCells).length > 0
                      ? 'bg-orange-700 hover:bg-orange-600 border-orange-900 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-600 cursor-not-allowed shadow-none'
                  }`}
                >
                  Reset Trig
                </button>
                <button
                  onClick={() => setEndTile(randomEndTile())}
                  className={`${btnGreen} text-[11px] py-1.5 px-2`}
                >
                  🎲 END
                </button>
                <div className="ml-auto text-[9px] text-slate-400 self-center flex flex-col items-end leading-tight">
                  <span>{Object.keys(trapGrid).length} traps</span>
                  <span className="text-orange-400">{Object.keys(triggeredCells).length} triggered</span>
                </div>
              </div>
            </div>

            <div className={card}>
              <h3 className="text-sm font-bold text-red-500 mb-2 border-b-2 border-slate-700 pb-1 uppercase">Trap Effects</h3>
              <div className="space-y-2">
                {TRAP_LEGEND.map(t => (
                  <div key={t.key} className="flex gap-2">
                    <div className={`w-7 h-7 border-2 ${TRAP_COLORS[t.key].border} ${TRAP_COLORS[t.key].bg} flex items-center justify-center text-[10px] font-bold shrink-0`}>
                      <span className="text-white">{TRAP_COLORS[t.key].label}</span>
                    </div>
                    <div>
                      <p className="font-bold text-xs text-white">{t.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{t.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Rules' && (
          <div className="space-y-2">
            {RULES.map((section: any, idx: number) => (
              <div key={idx} className={card}>
                <h2 className="text-base font-bold text-red-500 mb-2 border-b-2 border-slate-700 pb-1 uppercase">{section.title}</h2>
                <ul className="list-disc pl-4 space-y-1">
                  {(section.content as string[]).map((item, i) => (
                    <li key={i} className="text-xs text-slate-300 leading-snug">{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Loot' && (
          <div className="space-y-2 bg-slate-800 border-2 border-slate-500 p-3 shadow-[3px_3px_0_0_black] max-w-lg mx-auto mt-4">
            <h2 className="text-base font-bold text-center mb-2 uppercase tracking-wider">Loot Room</h2>
            <div>
              <label className={label}>Room Type</label>
              <select value={lootRoomType} onChange={e => {
                setLootRoomType(e.target.value as typeof lootRoomType);
                setLootResult(null);
              }} className={input}>
                <option value="Crate">Crate / Storage</option>
                <option value="Alchemy">Alchemy</option>
                <option value="Workshop">Workshop</option>
                <option value="Library">Library</option>
                <option value="Armor">Equipment / Armor</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input type="number" placeholder="d20 (1-20)" value={lootInput} onChange={e => setLootInput(e.target.value)}
                className={`${input} text-center text-lg`} min="1" max="20" />
              <button onClick={() => handleLootRoll(lootTables[lootRoomType])} className={btnPrimary}>Get Loot</button>
            </div>
            {lootResult && (
              <div className="mt-2 p-2 bg-slate-950 border-l-4 border-yellow-500 text-sm text-center text-slate-200 font-bold">
                {lootResult}
              </div>
            )}
          </div>
        )}

        {activeTab === 'Notes' && (
          <div className="h-[70vh] flex flex-col gap-2">
            <textarea className={`${input} flex-1 resize-none`}
              placeholder="Session notes, loot, secrets..." />
          </div>
        )}

        {triggerMessage && (
          <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-2">
            <div className="bg-slate-800 border-4 border-red-500 shadow-[6px_6px_0_0_black] max-w-md w-full p-3">
              <h2 className="text-base font-bold text-red-400 mb-2 text-center uppercase tracking-wider">Trap Triggered</h2>
              <div className="text-xs text-slate-200 whitespace-pre-wrap max-h-96 overflow-y-auto mb-3 bg-slate-950 p-2 border-2 border-slate-700">
                {triggerMessage}
              </div>
              <button onClick={() => setTriggerMessage(null)} className={`${btnPrimary} w-full`}>OK</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}