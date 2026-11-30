export const BESTIARY: Record<string, any> = {
    'Spider': {
        tl: 1, hp: 25, def: 0, dmg: 'D6 + 1d4 poison', short_special: 'Cobweb (Coinflip)',
        desc: "Specials: Cobweb (Coinflip): If successful, the last attacker is slowed and automatically put last in initiative. Any rolls involving agility is - 1d6.\n\nSpecial: Spiders deal an extra 1d6 damage in the dark.\n\nIn-battle special: They can crawl on the walls and ceilings, making short range weapons ineffective. When defeated, there's a small chance the spider gives birth. When the spider gives birth, all agility rolls are halved for the entire duration of the fight."
    },
    'Skeleton': {
        tl: 1, hp: 30, def: 2, dmg: 'D6', short_special: 'Maul (Coinflip)',
        desc: "Specials: Maul (Coinflip): If successful, deal 3d6 damage. Weapon bonus does not apply.\n\nWeak to: Blunt damage: +1d4 damage taken\n\nSpecial: more chances to have weapons and/or armor the more floors you descend. Damage scales by +3 per floor.\n\nIn-battle special: If dead for more than 10 turns, reassembles itself and comes back to battle with half hp."
    },
    'Goblin': {
        tl: 2, hp: 35, def: 0, dmg: 'D6', short_special: 'Steal (Coinflip)',
        desc: "Specials: Steal (Coinflip): If successful, a random weapon gets stolen\n\nWeak to: Fire & Light damage: +1d4 damage taken\n\nSpecial: more goblins spawn the more floors you descend\n\nIn-battle special: If not killed in 10 turns, they will run away. If a weapon was stolen, that goblin will reappear next battle with extra 1d4 hp"
    },
    'Ghoul': {
        tl: 3, hp: 50, def: 0, dmg: 'D6', short_special: 'Maul (Coinflip) / Reanimation',
        desc: "Specials: Maul (Coinflip): If successfull, deal 3d12 damage. Weapon bonus does not apply.\n\nReanimation : If hit by a crit, divide into two separate Ghouls with half HP (25) each, future Ghouls from this lineage will have the same HP as the original Ghouls (25 HP), and be inflicted with either Blinded or Bleeding for the whole encounter.\n\nWeak to: Slash damage: +1d8 damage taken\n\nSpecial: When killing all Ghouls, they explode to bloody bits. Everyone coinflips to not get Infected or Poisoned.\n- Infected: 60 minute timer. If the 60 minutes is up and Refreshing herb hasn't been used or any healing hasn't been cast, die and turn into a ghoul, starting an encounter on death. Allies can loot your corpse."
    },
    'Spectre': {
        tl: 3, hp: 10, def: 0, dmg: 'D12', short_special: 'Incorporeal',
        desc: "Specials: Incorporeal: Only magic can harm them.\n\nWeak to Incorporeal damage: + 1d10 taken\n\nSpecial: When inflicted with Blinding, next attempt to escape will be guaranteed to be a success. When inflicted with Dazing, party is given 2 turns to be able to escape. Escape is still counted as a win."
    },
    'Orc': {
        tl: 4, hp: 40, def: 3, dmg: '1d12', short_special: 'Heavy Bash',
        desc: "Specials: Reinforcements: D20 chance(must be more than 15), to call d4 Orcs or Goblins(coin flip)\n\nHeavy Bash: Instantly wins clash, add an extra d12 to damage but stunned for 2 turns.\n\nRetreat: When only one or two are present in the battlefield, d20 chance to retreat, all other party members roll their agility rolls to catch up to them.\n\nWeak to Pierce damage: +1d12 taken\n\nSpecial: When doing a collective attack, deal +d12 damage per Orc participating"
    },
    'Cultist': {
        tl: 4, hp: 30, def: 0, dmg: '1d8', short_special: 'Hex / Sacrifice',
        desc: "Specials:\nHex: Coin flip, if heads, a target enemy has their next action with disadvantage and inflicted with Daze, if tails, allies gain +1d6 on their attacks but have a coinflip chance to gain Daze.\n\nSacrifice: When the Cultist is at 10 or less HP, if the Cultist is faster than an attacking enemy, Cultist stabs themselves and dies, summoning 3 Skeletons and 1 Spectre. Summons a Necromancer at a certain floor instead.\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Cannot retreat, when the Cultist enters the battlefield, all enemies have a coinflip chance to gain Daze."
    },
    'Necromancer': {
        tl: 5, hp: 50, def: 0, dmg: '1d10 Magic, 1d8 physical', short_special: 'Raise Dead',
        desc: "Special:\nRaise the Dead: Summons 1d6 of any undead(except Spectre), but all of them have 25 HP. This caps at 12.\n\nSoul Bolt: Deals 3d8 magical damage to one target. The target may use a defensive action to clash against it.\n\nCurse of Frailty: Coinflip. On heads, the target suffers -1 die on offensive rolls for 2 turns, set to 1 if the value is 0 or below.\n\nGrave Pact: Sacrifices one summoned undead to restore 1d10 HP to the Necromancer.\n\nHarvest: This attack can crit. On crit, deal 2d12 damage and target becomes an Undead in 15 turns, must kill the Necromancer before the 15 turns ends. On no crit, deal 1d12 + 1d6 damage and use Grave Pact on a summoned undead.\n\nWeaknesses:\nLight magic: +1d10 damage.\nFire: +1d8 damage and prevents the Necromancer from using Grave Pact for 1 turn.\n\nSpecial: If no undead remain, it prioritizes summoning. If the Necromancer is defeated, all undead it summoned collapse immediately."
    },
    'Hobgoblin': {
        tl: 5, hp: 45, def: 5, dmg: '1d12', short_special: 'Block / Coordinated Strike',
        desc: "Specials:\nBlock: Roll d6 to soak up enemy damage\n\nCoordinated Strike: If adjacent to another Hobgoblin, use both attack rolls in the Attacking Phase against one enemy and deal extra 1d6 damage.\n\nFormation Guard, if adjacent to another Hobgoblin, gain +3 Defense. If an adjacent Hobgoblin uses their reaction/defensive action, use reaction to defend allied Hobgoblin if reaction is available.\n\nShield Counter: When successfully blocking an attack, coinflip, if heads, commit to a follow-up attack dealing 1d12 damage.\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Prioritizes defending Goblins, if all Goblins retreat with loot, all Hobgoblins retreat within 2 turns."
    },
    'Thief': {
        tl: 5, hp: 45, def: 5, dmg: '1d12', short_special: 'Backstab / Steal',
        desc: "Specials:\nBackstab: Roll a d20, if roll is greater than 15, act first in Attacking Phase and deal d20 damage to someone.\n\nSteal: Steal something from someone\n\nRun: Run yeah yeah runnnnnnnnnnnnnnnn\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Prioritizes defending Goblins, if all Goblins retreat with loot, all Hobgoblins retreat within 2 turns."
    },
    'Hobgoblin Captain': {
        tl: 6, hp: 70, def: 6, dmg: '1d12', short_special: 'Commanding Strike',
        desc: "Specials:\nBlock: Roll d6 to soak up enemy damage\n\nCommanding Strike: Coinflip. On heads, an adjacent ally immediately makes a basic attack, even if they already attacked. Does not consume attack action if ally did not attack yet.\n\nSlam: This attack may roll to land a crit. When landing a crit, attack three targets, deal 1d12 damage to each and 1 of them is stunned for 1 turn. If no crit, attack two targets and deal 3d6 damage to each.\n\nShield Wall: Gains +4 Defense while adjacent to another enemy using a shield.\n\nShield Counter: When successfully blocking an attack, coinflip, if heads, commit to a follow-up attack dealing 1d12 damage.\n\nRally: Once per battle. Coinflip. On heads, all allies gain +1 die on their next attack.\n\nWeakness: Pierce +1d10 damage.\n\nSpecial: When defeated, nearby Goblins and Hobgoblins lose their defensive bonuses and must pass a coinflip to avoid retreating. There can only be 1 Hobgoblin Captain in an encounter"
    },
    'Heavy Orc': {
        tl: 6, hp: 60, def: 10, dmg: '1d12', short_special: 'Chopping / Leaping Smash',
        desc: "Specials:\nReinforcements: D20 chance(must be more than 15), to call d4 Orcs.\n\nHeavy Bash: Instantly wins clash, add an extra d12 to damage but stunned for 1 turn.\n\nLeaping Smash: Become immobilized for 1 turn and take an extra +1d12 damage, but at the next turn start immediately launch into the air into one area and deal 2d20 damage to all enemies that fail to dodge.\n\nChopping: Deal 3d12 damage and inflict Bleed, on crit, deal and extra d6 damage and inflict Incapacitated, when clashing, this has a disadvantage.\n\nWeak to Pierce damage: +1d12 taken\n\nSpecial: When doing a collective attack, deal +d12 damage per Orc participating. Have a chance to spawn with a cannon"
    },
    'Black Knight': {
        tl: 7, hp: 60, def: 10, dmg: '2d12', short_special: 'Sword Throw / Parry',
        desc: "Specials:\nBlock: Roll d20 to soak up enemy damage\n\nParry: Roll highest possible attack Roll(including specials) to deflect enemy attacks\n\nSlash: Coinflip, if successful, target receives Bleeding and + d6 damage.\n\nShield Bash: Roll Block roll, if Block roll is higher than an enemy's attacks/defense roll, deal d20 damage and stun that enemy for 1 turn.\n\nSword Throw: D20 chance to use this attack, if d20, deal 3d20 damage and inflict Bleeding and Incapacitated, all attacks are halved until he retrieves his sword.\n\nHeavy Slash - On crit chance, deal an extra d20 damage but flip a coin, if heads, no debuffs, if tails, unable to act for the rest of the turn. Works once per turn.\n\nWeak to Blunt damage: +1d6 taken\n\nSpecial: Cannot be stunned. Initiate chase when you run from a battle."
    },
    'The Mob': {
        tl: 8, hp: 999, def: 0, dmg: 'Varies', short_special: 'Trial Encounter',
        desc: "Trial of:\n- 3 Skeletons with Heavy equipment\n- 4 Ghouls that Reanimate every 3 turns\n- 3 Skeletons with Heavy Equipment and the 4 Ghouls\n- 3 Black Knights at the end.\n- No running."
    },
    'Suspicious Armor': {
        tl: 8, hp: 60, def: 10, dmg: '1d20', short_special: 'Cleave / Bludgeon',
        desc: "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nDefensive Stance: Take no damage. Acts first.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nSpecial: Turn into Spectre after defeat."
    },
    'The Crusades': {
        tl: 9, hp: 999, def: 0, dmg: 'Varies', short_special: 'Trial Encounter',
        desc: "- 3 Black Knights, one has a spear instead of a sword, dealing piercing damage.\n- The 3 Black Knights can summon d6 Skeletons that have heavy armor(Defense +10, Weak to Piercing: +1d12 taken)\n- Win encounter if all 3 Black Knights are defeated."
    },
    'The Horde': {
        tl: 9, hp: 999, def: 0, dmg: 'Varies', short_special: 'Trial Encounter',
        desc: "The Trial of either:\n- Surviving 10 + d12 turns of Endless undead enemies, +10 at combat start, and +5 enemies at every turn start. When completing the needed amount of turns, kill all enemies.\n- Defeat 1d100 Undead Enemies with all 1 HP and no searching for equipment. Only 20 enemies per turn.\n- Necromancer at the end but they have an Injuring spell.\n- No running from the battle."
    },
    'The Troop': {
        tl: 9, hp: 999, def: 0, dmg: 'Varies', short_special: 'Trial Encounter',
        desc: "3 Heavy Orcs. 1 Heavy Orc is the Leader, kill them to win."
    },
    'Dungeon Guardian': {
        tl: 10, hp: 100, def: 20, dmg: '2d20', short_special: 'Bronze Bull',
        desc: "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nBronze Bull: When using this move, everyone flips a coin. If most of the party has a successful roll, this attack whiffs. Otherwise, they get trapped in an oven deep inside the Guardian, and they have to deal 100 damage in 3 turns in order to not die. During Bronze Bull, the Guardian cannot attack the party directly.\n\nSpecial: Turn into 3 Spectres after defeat."
    },
    'Skeleton of the Goliath': {
        tl: 10, hp: 100, def: 20, dmg: '2d20', short_special: 'Summon / Cleave',
        desc: "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nSummon: Call 3 Skeletons.\n\nSpecial: Turn into 3 Spectres after defeat."
    },
    'Shadowmen': {
        tl: 0, hp: 100, def: 0, dmg: '1d12 x d4', short_special: 'Incorporeal (Dark Floors)',
        desc: "Specials:\nIncorporeal without Light source, light a torch or use Beacon of Light or something to make them have a physical form.\n\nCan only spawn in Dark floors."
    },
    'The Alive (Boss)': {
        tl: 5, hp: 200, def: 10, dmg: '1d20', short_special: 'Cranium Press',
        desc: "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nCranium Press: Crush the skull of a victim. The victim has to coinflip to evade Cranium Press.\n\nImmune to ALL debuffs.\n\nResists ALL magic.\n\nSpecial: Turn into 3 Spectres after defeat.\n\nChases you when you run (until you escape a floor), chance to follow you\n\nAt Floor 9, no running. Not able to resist Magic anymore. + 20 damage."
    },
    'Shadowmob (Boss)': {
        tl: 0, hp: 200, def: 0, dmg: '1d12 x d6', short_special: 'Constrict',
        desc: "Specials:\nIncorporeal without Light source, light a torch or use Beacon of Light or something to make them have a physical form.\n\nCan only spawn in Dark floors.\n\nConstrict: Disable someone's spells or special moves. If someone doesn't activate a light source, they die of suffocation.\n\nSpecial: Drop Opaque Shard on defeat.\n\nCan only spawn in Dark floors."
    },
    'Paladin Roland (Phase 1)': {
    tl: 0, hp: 150, def: 20, dmg: '1d20 (+2 EP)', short_special: 'Furioso / Heavy Slash',
    desc: "Boss. Phase 1 of 3. Actions 3/turn. Can crit (+5). Clash 3×/turn.\n\nBroken Oath: Gain 2 Furioso when you fail to kill a hit target 3 times. Gain 1 Furioso when you lose a clash.\n\nFurioso (max 9, +3/turn):\n- 2+ stacks: +1d6 dmg\n- 4+ stacks: +1d12 dmg\n- 6+ stacks: +1d20 dmg and unlimited clashes\n\nDurandal: On hit, coinflip → Armor Break.\nArmor Break: Break 1 random armor piece for the phase. If no armor left, +1d6 dmg.\n\nMoves:\n- Heavy Slash: 1d20 Slash. Hit: Incapacitated d4 turns. Crit: Armor Break all → Paralyzed 1 turn. (d20+10 EP)\n- Concentrated Pierce: 1d12 Pierce × target's AB stacks. Hit with 0 AB: inflict AB. If no AB and no armor: +1d20. (d20+d6 EP)\n- Sword Lunge: 1d12 Slash vs 3 targets. +1d6 per missing target. Crit: extra attack. (d12×3 EP)\n- Furioso: needs 9 stacks. 9d6 Slash+Pierce spread randomly. Armor Break all hit. Consume all stacks. (d6×9 EP)"
    },
    'Paladin Roland (Phase 2)': {
        tl: 0, hp: 200, def: 10, dmg: '1d20 (+2 EP)', short_special: 'Waltz / Furioso',
        desc: "Boss. Phase 2 of 3. Actions 2/turn. Can crit (+5). Clash 3×/turn.\n\nBroken Oath: Same as Phase 1, plus gain 1 Furioso whenever Angelica is hit (+4/turn max).\n\nFurioso: Same thresholds as Phase 1.\n\nDurandal: On hit, coinflip → Armor Break.\n\nMemory of Angelica (while Angelica alive):\n- Heal d20 HP/turn\n- If Angelica is attacked and has clashes left, coinflip to clash it\n- After Waltz, immediately use Furioso (damage = current stacks, no consume)\n- If Angelica dies: Furioso = 9, lose Open Your Heart, EP = 50, gain Grieving Heart\n\nGrieving Heart:\n- +1d20 dmg on first attack each turn\n- No Furioso cap\n- No coinflip for Armor Break\n- +d20 EP/turn\n- Max EP 300, Def 0, 4 actions\n- First time at max EP: not Downed, but Def = -10\n\nOpen Your Heart (per stack):\n- Heal d6 × stacks/turn\n- Roland takes half damage when Angelica is hit\n- Roland can't die while Angelica lives\n- Roland and Angelica +2 × stacks Def\n- If Angelica dies: lose effect, Roland heals to 150 HP\n\nMoves:\n- Heavy Slash: as Phase 1. (d20 EP; +10 if Angelica dead)\n- Concentrated Pierce: as Phase 1. (d12 EP; d20+d6 if Angelica dead)\n- Sword Lunge: as Phase 1. (d12 EP; d20×2 if Angelica dead)\n- Furioso: as Phase 1, but if Angelica dead all damage hits one target. (d20 EP; 9d6 if Angelica dead)\n- Waltz: needs Angelica at 3 + Open Your Heart stacks of Love from the Past. Unclashable, no damage. Roll d20: >12 → all enemies Paralyzed, damage halved 1 turn; ≤12 → all enemies Confused 2 turns, Roland +3 Furioso (+1d12 next attack if at 8+). Roland +1 Open Your Heart; Angelica heals 3d20."
    },
    'Paladin Roland (Phase 3)': {
        tl: 0, hp: 250, def: 10, dmg: '1d20 (+2 EP)', short_special: 'Finale / Orchestra for the Dead',
        desc: "Boss. Phase 3 of 3. Actions 3/turn. MDef 10. Can crit (+3 + Furioso, max +8). Clash 3×/turn.\n\nUnleashed Furioso (no cap on stacks/turn):\n- 2+ stacks: +1d6 dmg\n- 4+ stacks: +1d12 dmg\n- 6+ stacks: +1d20 dmg and unlimited clashes\n- 9+ stacks: ignore Defense entirely\n- 12+ stacks: unlock Finale\n\nSword of the Angels: On hit, always inflict Armor Break.\n\nLast Chance for the Broken:\n- At 50% HP: EP = 50, gain Empty Your Heart\n- On lethal damage: HP → 0, cancel all enemy attacks, Furioso = 12, use Finale, then die\n\nEmpty Your Heart:\n- Heal 2d20/turn\n- +3d20 EP/turn\n- +2 Furioso/turn\n- +Def equal to Furioso stacks\n- If Downed: recover, Def = 0, lose effect\n\nMoves:\n- Heavy Slash — Execution: 1d20 Slash. Hit: Bleeding d4 turns. Crit: Armor Break all → Paralyzed 1 turn. On kill: Furioso = 12. (d20+10 EP)\n- Concentrated Pierce — Funeral: 1d12 Pierce × AB stacks. Ignores Def always. Hit with 0 AB: inflict AB. If no AB and no armor: +1d20. Coinflip to split half damage to another enemy (counts as action). (d20+d12 EP)\n- Sword Lunge — A Thousand Cuts: 1d12 × Furioso stacks (max 3) Slash vs all. +1d6 per missing Furioso. Crit: random enemy Paralyzed + Incapacitated. No Armor Break. (d20×3 EP)\n- Furioso — Orchestra for the Dead: needs 9 stacks. 9d6 × 2 Slash+Pierce spread (slowest → fastest). Over 9 stacks: +1d6 per extra to lowest-damage enemy. At 12 stacks: all damage to one enemy, no ×2, counts as 3 actions. Armor Break all hit. Consume 9 stacks. (d12×6 EP) If lost to a clash: Furioso = 5 instead of consuming all.\n- Finale — The End of the World: needs 12 stacks. Cannot crit. 1d20 × (enemies who clashed or Defended) damage. All enemies must combined-clash or use Defensive actions. Clash loss: Furioso = 6, +2d20 EP. Clash win: deal damage, EP = 200 if below. (1d20 × #enemies EP) Consume all stacks."
    },
    'King of Binds (Boss)': {
        tl: 0, hp: 250, def: 5, dmg: '1d20 + Faults', short_special: 'The souls of the free are chained by their desire for freedom.',
        desc: "Boss. Damage: 1d20 + Faults. HP: 250 + Faults. Def: 5 - Faults.\n\nFaults: Gain a Fault when someone lands a crit. At 20 Faults, the battle ends. HP does not go below 1. Regenerate d12 HP at turn end. Drops Crown of Binds.\n\nSpecials:\n- Fleeting Mercy: Heal 10 HP to a target. They are targeted next turn.\n- Your Own Chains: Set all of the target's endurances to -99. Repealed if target rolls a nat 20 on attack roll.\n- Chain Whip: Target up to 3 people. Deal 2d20 Blunt damage. -5 less damage per Enchained level (e.g. -5 vs Enchained I, -6 vs II, etc).\n- Self-Torment: Coinflip. If target loses, they get Insanity and must use their strongest attack. Otherwise, target is Enchained.\n- Rotary Kiln Ensemble: Target someone already targeted by Fleeting Mercy. Deal 3d20 damage and inflict Burn (I-IV scaled to Enchained level). If the attack would kill the target, the remaining damage is added to their EP instead.\n- Flesh Puppet: Target someone already targeted by Fleeting Mercy. Remove Enchained and its stacks. On the target's next 3 turns, King of Binds acts instead. King of Binds still has their own Enemy Phase.\n- Monarch's Presence: Coinflip. If target wins, they are Muted for 3 turns. Otherwise, Intimidated.\n\nEnchained:\n- I: Cannot use spells. Removed on ally's nat 20 attack roll.\n- II: Can only use a recently triggered skill while chained. Removed on ally's nat 20.\n- III: Cannot use reactions. Removed on ally's nat 20.\n- IV: Stunned. Removed on ally's nat 20."
    },
    'King of the Sun [Helios] (Boss)': {
    tl: 0, hp: 250, def: 15, dmg: 'd12 × #enemies with Burn/Scorched', short_special: 'Radiant Crown / Portable Sun',
    desc: "Boss. Damage: d12 × #enemies with Burn/Scorched. HP: 250. Def: 15 - (5 × dead horses).\n\nAlso spawns 4 Horses (100 HP each) that share Helios' Defense and tank damage. Actions per turn = horses alive (0 = cannot act). Resistant to Magic. Win when all 4 Horses are dead AND Helios is at or lower than 50 HP. Drops Crown of Dawn.\n\nMoves:\n- Blinding Rays: Coinflip. Heads: Blindness 1 turn + standard attack. Tails: Blindness d4 turns only.\n- Charge of the Scorching Chariot: 4d6 vs 3 targets. 1 target gets Scorched, rest get Burn III.\n- Flame Whip: d12 × horses alive. Inflicts Burn II for d6 turns. If target already has Burn, deal extra d20 instead.\n- Portable Sun: 1d20 vs all enemies. Burn/Scorched targets take extra 2d20. All gain Scorched. If all targets already Scorched, remove it and heal d20 HP to all Horses. On kill: set target's HP to 25 but fully heal all Horses.\n- Radiant Crown: Coinflip. Heads: Blackout. Tails: Blindness d6 turns + standard attack.\n- Suffocating Smoke (needs all enemies Burn/Scorched): All enemies d20 (Agility/M.E.). Majority >12 → those <12 get Asthma. Else → next turn smoke screen: Perception >15 needed before attacking; clashing and reactions have disadvantage.\n\nEffects:\n- Scorched: While active, gain Burn III, -3 Def. When Burn would be inflicted, take 1d12 instead. Removable by healing.\n- Asthma: Any action → d20. >10 succeeds. Fail: cancel action, +d6 EP. Failed actions (missed attacks/reactions) +2 EP. Removed at 0 EP.\n- Blackout: -10 on all rolls (incl. damage). Each turn coinflip → gain Paralyzed d6 turns and lose Blackout. +d20 EP/turn. If Downed while afflicted, removable via Ether or healing magic."
    },
    'Lone Hooded Figure (Ace of Spades)': {
        tl: 0, hp: 1, def: 0, dmg: '1d12 + d4', short_special: 'Defeatist (Nat 20 to hit)',
        desc: "Ace of Spades. Dark floors only. No other enemies may spawn in the same room.\n\nDamage: 1d12 + d4. HP: 1. Def: 0.\n\nDefeatist: Landing one hit causes surrender, but you must hit a nat 20.\n\nAll hits landed by this enemy have a coinflip chance to inflict 1 stack of Bleeding and a d4 chance to inflict Incapacitated/Injured for 2 turns.\n\nDrops Ripped Hoodie on defeat."
    },
    'Skin Merchant': {
        tl: 0, hp: 100, def: 0, dmg: '1d20 + d6', short_special: 'Peeling (Coinflip insta-kill)',
        desc: "Damage: 1d20 + d6. HP: 100. Def: 0.\n\nSpecials:\n- Peeling: Coinflip. If target fails, they die instantly.\n- Dodge: Dodge an attack at least once in battle. Can only be used 3 times.\n- Lethal Injection: Inflict Poison for 5 turns and deal d12 poison damage (ignores defense). Coinflip: on fail, target is Infected.\n\nPlayers can attempt to talk to the Skin Merchant to escape.\n\nLoot:\n- Diary of a Madman: learn Desperation and Swift Attacks.\n- Syringe: +2 damage and Bleeding, +12 and inflict Incapacitated on crit."
    },
        'Flesh Construct': {
        tl: 0, hp: 100, def: 0, dmg: '1d12', short_special: 'Leech / Bleedout / Lunge',
        desc: "Macabre Chambers only. Damage: 1d12. HP: 100. Def: 0.\n\nMoves:\n- Leech: Extract d12 HP from target, ignores Defense. Inflicts Bleeding.\n- Bleedout: Coinflip. On fail, vomit corrosive blood onto target — inflicts Poison and Infected.\n- Lunge: Maul (3d12) a random target. Inflicts Bleeding if their Defense is 4 or lower. Deal an extra d12 if the target is already Bleeding; coinflip for Incapacitation.\n\nPassive:\n- Decaying: Loses d6 HP per turn."
    },
        'Chained Puppet': {
        tl: 0, hp: 100, def: 5, dmg: '1d12', short_special: 'Chain Whip / Heavy Burden',
        desc: "Hall of Restraint only. Damage: 1d12. HP: 100. Def: 5.\n\nMoves:\n- Chain Whip: 1d20 damage to a target. If damage is 15+, inflict Bleeding. If damage is 20, inflict Incapacitated for 2 turns.\n- Heavy Burden: Coinflip. On fail, inflict Enchained on a target.\n\nPassive:\n- Bound: Agility is always 0."
    },
        'Solar Equid [Sun Horse]': {
        tl: 0, hp: 100, def: 5, dmg: '1d12', short_special: 'Trample',
        desc: "Horse.\nSpecial:\nTrample: This enemy and the target each roll a d20, if this enemy has the higher roll, deal 3d12 damage.\nPassive: Coinflip for whether an attacked ally gets Burned or not when this enemy attacks."
    },
    'Reflectives': {
        tl: 0, hp: 100, def: 5, dmg: '1d12', short_special: 'Reshapen',
        desc: "Can only Spawn in The Void.\nEntity with a fluid shape.\nSpecial:\nReshapen: Turn into another enemy (add the enemy it transformed into and disregard this enemy, they are the same), but keep old HP. If this special is used again, shift back to normal form (delete enemy just added as new form by this enemy).\nPassive: If attack roll by attacker is lower than or is 10, reflect damage and possible effects to attacker."
    },
    'King of Nothingness (Boss)': {
    tl: 0, hp: 250, def: 20, dmg: '1d20 - Panic', short_special: 'Inconsistent Statements',
    desc: "Boss.\n\nResistant to Magic, Confusion, Blindness, and Paralysis (or any stun in general)\nWin when you guess their name in under 5 tries or get their HP to 0. Drops Crown of Deception.\n\nMoves:\n\n - Identify: Inflict target with Marked. If target has been Marked already, inflict Paralyzed for 2 turns and remove Marked.\n\n - Rectify: Inflict Marked targets with a status effect:\n  - Diminished: Set Max HP and EP to 50.\n  - Defenseless: Set Defense to -d10 (from 0-9).\n  - Severe Delirium: Inflict Confusion for d4 turns, Blindness for d6 turns, and add a -d12 disadvatage to target's attack roll.\n  - Helpless: Set target's Endurances to -d10(0-9).\n  - If target has already any of these effects, remove it and replace it with Paralyzed for 1 turn.\n\n - 'Any Requests?': Allow target to ask for a favor or guess this King's name.\n  - If target attempts to guess their name, give 3 vague clues as to what their name is, then let them guess afterwards. On failure, deal 2d20 damage, divided evenly to all players.\n  - If the target asks for a favor, both the DM and the player roll a d20. If the player has the higher roll, their favor is accepted (unless it has been asked already, in which they will be given something else). Otherwise, deal 2d20 damage to them.\n\n - Mass Hysteria: Shuffle the HP's and EP's of the party. For each party member, roll a d(# of players in party). That party member will get the hp of the player who corresponds to the dice's roll, and you keep going until all players' HPs and EPs are shuffled.\n\n - Black Book: Use Harming, Injuring, Tearing, or Endless Torment on a random target.\nFacade: Heal 2d12 HP and inflict Marked on a target.\n\nSpecial: When a player lands a crit, the King of Nothingness gains a stack of Panic. On 5 stacks of Panic, they can no longer use moves that inflict Marked but can take an extra turn."
    },

};

export const CURSES: Record<string, string> = {
    'Bound to Darkness': "Requires Harming or Injuring to have been learned.\n\nA dark fate is already set for your soul. Max EP reduced to 75. Threat Level + 1 while you are nearby. You will die on Floor 10, after using your most powerful move on the final boss. Be able to learn Black Magic.",
    'Indelible Fatigue': "Max EP set to 100. Obtain the effects of Level 2 Exhaustion while in battle.\n\n- 2 Magical Endurance. If any other Class, - 2 Physical Endurance.",
    'Unculled Gaze': "Something watches you from a place you cannot comprehend. Floor 9 will be quite interesting...",
    'Closed Mind': "Spell Slots for each Level set to 1. Keep one spell in a specific archetype (Offensive, Support). (For example, if you choose to preserve offensive spells, only the Offensive spells in each level of spell slot will be preserved). Max EP set to 100. Cannot change Conduits.\n\nIf not a Mage, you can only keep ONE special move. You cannot learn any other moves. Damage scales by 1 for each encounter you win.",
    'Blinding Light': "A holy presence now watches over you, or has it always been watching?\n\nImmune to insanity. Max EP set to 60. Be able to learn White Magic.",
    'Special (Custom)': "Make up a new spell. It should be able to fit into either Offensive or Support. Cannot use d20 for damage. Must be reviewed by the DM. Cannot target specific classes/class attributes."
};

export const ITEMS: Record<string, any> = {
    'Dirt': { type: 'Crate 1', desc: 'Throw it at an enemy to potentially inflict Confusion (d20 roll > 15).', tradeWeight: 1, randomnessWeight: 73 },
    'Feces': { type: 'Crate 1', desc: 'Throw it at an enemy to potentially inflict Confusion (d20 roll > 15). Holding it in battle after the 1st Enemy Phase gives you Poison in the next Planning Phase.', tradeWeight: 1, randomnessWeight: 73 },
    'Pebble': { type: 'Crate 2', desc: 'Throw it at an enemy to do D6 damage (does not give EP, can be used with a slingshot or some sort of catapult).', tradeWeight: 1, randomnessWeight: 71 },
    'Wood pieces': { type: 'Crate 3', desc: 'D4 amount. Artificers can use this to craft weapons.', tradeWeight: 1, randomnessWeight: 69 },
    'Leather straps': { type: 'Crate 4', desc: 'D4 amount. Artificers can use this to craft weapons, other classes can use it to make Torches.', tradeWeight: 1, randomnessWeight: 67 },
    'Cloth': { type: 'Crate 4', desc: 'D4 amount. Artificers can use this to craft weapons, other classes can use it to make Torches.', tradeWeight: 1, randomnessWeight: 67 },
    'Nails': { type: 'Crate 5', desc: 'D4 amount. Artificers can use this to craft weapons. Other classes can use this as a distraction to cause Bleeding to enemies (+4 damage taken).', tradeWeight: 2, randomnessWeight: 65 },
    'String': { type: 'Crate 6', desc: 'D6 amount. Artificer can use to craft weapons. You can also use this to rig Tripwire for Chases.', tradeWeight: 2, randomnessWeight: 63 },
    'Scrap Metal': { type: 'Crate 7', desc: 'Artificers can use this.', tradeWeight: 2, randomnessWeight: 61 },
    'Arrows': { type: 'Crate 8', desc: 'D6 amount. Used as ammunition for bows and ballistas.', tradeWeight: 2, randomnessWeight: 59 },
    'Sticks': { type: 'Crate 9', desc: 'D4 amount. Can be combined with Cloth to craft Torches.', tradeWeight: 3, randomnessWeight: 57 },
    'Torch': { type: 'Crate 10', desc: 'Used to light up areas / target enemy weaknesses. Reduces EP by 1 per turn in battle when someone holds it. Can be thrown at an enemy to inflict Burn.', tradeWeight: 3, randomnessWeight: 55 },
    'Healing Vial': { type: 'Crate 11', desc: 'Heal 10 HP.', tradeWeight: 3, randomnessWeight: 53 },
    'Cleaver': { type: 'Crate 12', desc: 'Light Blade type weapon. +5 damage. On regular attack, roll a d6. If roll is greater than 4, inflict Bleeding.', tradeWeight: 3, randomnessWeight: 51 },
    'Buckler': { type: 'Crate 13', desc: 'Standard-issue buckler for raid knights of the Western territories. + 1 Armor, learn Parry if not already learned.', tradeWeight: 4, randomnessWeight: 49 },
    'Reddish-Greyish Powder': { type: 'Crate 14', desc: 'Mage can combine this with Refreshing Herbs and Glass Vials to create Combustive Vials that deals 3d6 damage to all enemies (coinflip for each enemy, if coinflip is successful, that enemy gets hit with 3d6 damage). Also used as a base for Blackpowder.', tradeWeight: 4, randomnessWeight: 47 },
    'Poison Vial': { type: 'Crate 15', desc: 'Throw it at enemies to inflict Poison for 5 turns. If used with a weapon, that weapon will be able to inflict poison for 5 battles.', tradeWeight: 4, randomnessWeight: 45 },
    'Refreshing Herb': { type: 'Crate 16', desc: 'Remove all negative effects except Burn, Insanity, and Bleeding.', tradeWeight: 4, randomnessWeight: 43 },
    'Ether': { type: 'Crate 17', desc: 'Remove 30 EP from target. Does not work if the target is downed.', tradeWeight: 5, randomnessWeight: 41 },
    'Healing Potion': { type: 'Crate 18', desc: 'Heal 20 HP.', tradeWeight: 5, randomnessWeight: 39 },
    'Ectoplasma Vessel': { type: 'Crate 19', desc: 'Weird-looking bottle used to trap ghosts. Coinflip to use on an incorporeal enemy. If coinflip is successful, the spectre gets trapped in the Vessel to create the Vessel of Soul.', tradeWeight: 5, randomnessWeight: 37 },
    'Large Ether': { type: 'Crate 19', desc: 'Remove all EP from target. This item takes 2 uses to consume.', tradeWeight: 5, randomnessWeight: 37 },
    'Lucky Charm': { type: 'Crate 20', desc: 'Roll a d4 with your d20 when you use a regular attack. Adds +1 to Crit.', tradeWeight: 5, randomnessWeight: 35 },
    'Restorative Charm': { type: 'Crate 20', desc: 'Heal D4 HP and lose D4 amount of EP at the start of the Planning Phase.', tradeWeight: 5, randomnessWeight: 35 },
    'Vessel of Otherworldly Influence': { type: 'Crate 20', desc: 'Magical Endurance +5.', tradeWeight: 5, randomnessWeight: 35 },
    'Vessel of Anxiety': { type: 'Crate 20', desc: 'Roll a d6 with your d20 when you use a regular attack, but +2 EP Gained for every action. Adds +2 to Crit.', tradeWeight: 5, randomnessWeight: 35 },
    'Purified Vial': { type: 'Artificer Material', desc: 'Soul repurposed as a potion ingredient. It is essentially ectoplasm concentrate. The method to recreating these has long since been buried in the sands of time.', tradeWeight: 3, randomnessWeight: 28 },
    
    // --- Artificer / Engineering Craftables ---
    'Blackpowder': { type: 'Artificer Material', desc: 'Explosive powder used to fire Arquebuses. Crafted from Reddish-Greyish Powder and Dirt.', tradeWeight: 3, randomnessWeight: 28 },
    'Arquebus': { type: 'Weapon', desc: 'Heavy Ranged. Matchlock firearm. Devastating but slow to reload. Requires 4 Blackpowder and 1 Nail/Pebble to fire.', tradeWeight: 6, randomnessWeight: 16 },
    'Ballista': { type: 'Weapon', desc: 'Siege Engine. Fires massive iron bolts. Too heavy to move alone. Requires 1 Arrow to fire.', tradeWeight: 6, randomnessWeight: 16 },
    'Smoke Pot': { type: 'Consumable', desc: 'Thrown: Shatters into a cloud of thick alchemical smoke, inflicting Blinded on mostly everyone. Everyone coinflips once this is used.', tradeWeight: 2, randomnessWeight: 38 },
    'Doctor\'s Mask': { type: 'Equipment', desc: 'Leather mask stuffed with herbs. Protects against gaseous Poison and airborne diseases.', tradeWeight: 4, randomnessWeight: 25 },
    'Grappling Hook': { type: 'Equipment', desc: 'Situational. Iron hook and hemp rope. Allows climbing or pulling distant objects.', tradeWeight: 4, randomnessWeight: 25 },
    'Clockwork Beetle': { type: 'Equipment', desc: 'Comparable to a children\'s toy. Useful for scouting out the next room.', tradeWeight: 4, randomnessWeight: 25 },
    
    // --- Potions / Consumables ---
    'Very Potent Healing Potion': { type: 'Consumable', desc: 'Heal 50 HP or take d20 damage.', tradeWeight: 3, randomnessWeight: 14 },
    'Cure-All': { type: 'Consumable', desc: 'Remove ALL effects (including positive ones).', tradeWeight: 3, randomnessWeight: 14 },
    'Gears': { type: 'Material', desc: 'Useful for complicated machinery and Clockwork Beetles.', tradeWeight: 2, randomnessWeight: 60 },

    // --- Books / Blueprints ---
    'Alchemia I': { type: 'Library', desc: 'Teaches how to make some useful remedies (Ether, Healing Potion).', tradeWeight: 7, randomnessWeight: 20 },
    'Alchemia II': { type: 'Library', desc: 'Teaches how to make some volatile potions (Combustive Vial, Poison Vial, Smoke Pot).', tradeWeight: 7, randomnessWeight: 20 },
    'Alchemia?': { type: 'Library', desc: 'Teaches how to make very potent remedies (Very Potent Healing Potion, Cure-All).', tradeWeight: 7, randomnessWeight: 20 },
    'Common Illnesses and Afflictions': { type: 'Library', desc: 'Teaches how to make a Doctor\'s Mask.', tradeWeight: 7, randomnessWeight: 20 },
    'Kriegsmaschinen': { type: 'Library', desc: 'A weathered book containing instructions on how to make machines of war (Arquebus, Ballista).', tradeWeight: 7, randomnessWeight: 20 },
    'Codex Mechanica': { type: 'Library', desc: 'A pamphlet containing some weird handwriting and unrealistic drawings (Grappling Hook, Clockwork Beetle).', tradeWeight: 7, randomnessWeight: 20 },

    // --- Existing Books / Scrolls ---
    'Scroll of the desperate': { type: 'Library 10', desc: 'Learn Desperation. (If this move is used when anyone is downed/dead, + 1 D6 on your next attack for each downed/dead ally, receive D12 EP on that attack).', tradeWeight: 8, randomnessWeight: 18 },
    'Scroll of swift impacts': { type: 'Library 11', desc: 'Learn Swift Impacts. (Has to be paired with Speedy Attack. If the equipped weapon is Light, flip a coin. For each coin flip success, roll for damage and deal damage to one and the same target. +2 EP for each successful hit).', tradeWeight: 9, randomnessWeight: 17 },
    'Scroll of fencing': { type: 'Library 12', desc: 'Learn Attack Stance. (+4 EP on next successful attack. +1d6 damage on next attack).', tradeWeight: 9, randomnessWeight: 16 },
    'Book of Holding': { type: 'Library 13', desc: 'Holds magical items for you. Can be used as an extra slot to store magical artifacts/equipment. Can be used as a conduit (replaces weapon for mages) to grant + 2 Magical Endurance.', tradeWeight: 10, randomnessWeight: 15 },
    'Scroll of stealth': { type: 'Library 14', desc: 'Learn Speed Attack. (Next attack roll will be boosted by Agility. If paired with Backstab, add d12 damage. +5 EP on success).', tradeWeight: 10, randomnessWeight: 14 },
    'Scroll of the reckless': { type: 'Library 15', desc: 'Learn Double Impact. (2 regular attacks condensed into 1 move, but -1 Agility on the next turn (-1 Agility stacks until you stop using this move). +D6 + 6 EP).', tradeWeight: 10, randomnessWeight: 13 },
    'Predictions': { type: 'Library 16', desc: 'A book with a title scrawled on the front: Predictions. Flip a coin, if successful, learn Visions of the Imminent (if you can). Otherwise, receive Insanity at the start of your next battle.', tradeWeight: 10, randomnessWeight: 12 },
    'The Unseen Boundary': { type: 'Library 17', desc: 'Learn Teleportation.', tradeWeight: 10, randomnessWeight: 11 },
    'Guide to Clearing Exhaustion': { type: 'Library 18', desc: 'Learn Momentary Rest. (Remove 10 EP. -3 Agility in the next battle).', tradeWeight: 10, randomnessWeight: 10 },
    'Black Book': { type: 'Library 19', desc: 'On coinflip success, Replace Level 1 and Level 2 Spells with Harming and Injuring respectively. Automatically place or replace the current curse with Dark Fate. You will still have to choose a curse at level 5. Otherwise, permanently have Insanity throughout the whole run and be still unable to use support spells and Visions of the Imminent will be inaccessible. Can be used as a Conduit to give +5 Magical Endurance when using Black Magic, Harming, Injuring, Tearing or Terror of Souls.', tradeWeight: 10, randomnessWeight: 9 },
    'Emberweaved Grimoire': { type: 'Library 19', desc: 'Learn Ring of Embers, or if Ring of Embers is already learned, learn Concentrated Pyromancy, if Concentrated Pyromancy is already learned, then make this Complex Pyromancy.', tradeWeight: 10, randomnessWeight: 9 },
    'Tome of Ivy': { type: 'Library 19', desc: 'Learn Spontaneous Poisoning. Be able to learn its upgraded version when you reach its level.', tradeWeight: 10, randomnessWeight: 9 },
    'Book of Healing': { type: 'Library 20', desc: 'If mage has a healing spell: receive Book of Healing, add a d6 to your healing spell\'s heal amount after usage of book.', tradeWeight: 10, randomnessWeight: 8 },
    'Tome of Violence': { type: 'Library 20', desc: 'If mage has Hurting, Injuring or Tearing/Terror of Souls: receive Tome of Violence, halve EP gain from the mentioned spells.', tradeWeight: 10, randomnessWeight: 8 },
    'Wishes of Protection': { type: 'Library 20', desc: 'If mage has Simple Protection, Light Shield or Arcane Shield: receive Wishes of Protection, Defense gain +1, -1 EP gain.', tradeWeight: 10, randomnessWeight: 8 },
    
    // --- Armor / Weapons ---
    'Reinforced Cloth Robe': { type: 'Armor 10', desc: '+1 Armor, +3 Fire vulnerability. Light.', tradeWeight: 6, randomnessWeight: 16 },
    'Leather Helmet': { type: 'Armor 11', desc: '+2 Armor, can be worn with only other Body armors. Weak to Blunt Damage (+3 if other armor isn\'t already weak to Blunt damage). Head armor.', tradeWeight: 6, randomnessWeight: 16 },
    'Tough Leather Vest': { type: 'Armor 13', desc: '+3 Armor, if hit with Slashing damage, +1 more defense for that attack. Weak to Blunt Damage (+2 damage). Body Armor. Heavy (-2 Speed, -4 if Mage or Rouge).', tradeWeight: 6, randomnessWeight: 16 },
    'Light Shoulder Plates': { type: 'Armor 14', desc: '+2 Armor, -1 on Attack rolls.', tradeWeight: 8, randomnessWeight: 5 },
    'Metal Shield': { type: 'Armor 15', desc: '+ 5 Armor, weak to Piercing (+3 damage).', tradeWeight: 6, randomnessWeight: 16 },
    'Tough Helmet': { type: 'Armor 16', desc: '+4 Armor, can be worn with other Body Armor. Heavy (-2 Speed, -4 if Mage or Rouge).', tradeWeight: 6, randomnessWeight: 16 },
    'Zweihandler': { type: 'Armor 17', desc: '+8 damage, Heavy Blade, +4 on Attack roll due to length, -1 Speed due to weight.', tradeWeight: 6, randomnessWeight: 16 },
    'Spear': { type: 'Armor 17', desc: '+5 damage, Heavy Spear, +6 on Attack roll. Can use Charge with this weapon equipped. (Charge: Everyone coinflips, if their coinflips are successful, everyone attacks on one enemy).', tradeWeight: 6, randomnessWeight: 16 },
    'Plate Body Armor': { type: 'Armor 18', desc: 'Complete with shoulder pieces. +8 Armor but -4 speed.', tradeWeight: 8, randomnessWeight: 5 },
    'Plate Helmet': { type: 'Armor 19', desc: 'Additional 5 Armor to Plate Armor. -2 Speed.', tradeWeight: 8, randomnessWeight: 5 },
    'Shimmering Sandpaper (Blazing)': { type: 'Armor 20', desc: 'Apply a permanent enhancement to your weapon. Blazing: Attacks can deal Burn II for d4 turns.', tradeWeight: 6, randomnessWeight: 16 },
    'Shimmering Sandpaper (Bludgeoning)': { type: 'Armor 20', desc: 'Apply a permanent enhancement to your weapon. Bludgeoning: Only for Blunt weapons, coinflip to Paralyze enemies for 2 turns.', tradeWeight: 6, randomnessWeight: 16 },
    'Shimmering Sandpaper (Cleaving)': { type: 'Armor 20', desc: 'Apply a permanent enhancement to your weapon. Cleaving: Hard +10 damage to Blades, cause Bleeding for 2 turns on regular attack.', tradeWeight: 6, randomnessWeight: 16 },
    'Black Shield': { type: 'Armor 20', desc: 'Has a little blood on it. +10 defense, HP set to 60 in battle.', tradeWeight: 8, randomnessWeight: 5 },
        // --- New Weapons (from Armor Loot 21-23 + Boss rewards) ---
    'Hidden Dagger': { type: 'Weapon', desc: 'Rogue weapon. 2d12 damage, +3 crit chance. Cannot clash — you lose every clash, and getting clashed negates all your damage (Defense does not affect this). Inflicts Poison for 3 turns on hit. Can use Backstab.', tradeWeight: 6, randomnessWeight: 16 },
    'Oddyseus\'s Bow': { type: 'Weapon', desc: 'Heavy Bow (Ranger only). Pierce and Range. +8 damage. Bypasses Defense entirely.', tradeWeight: 6, randomnessWeight: 16 },
    'Gungnir': { type: 'Weapon', desc: 'Heavy Spear (Fighter and Ranger). Pierce and Range. Can be thrown. +5 crit chance. +12 damage on Pierce. +8 damage and +7 EP on Throw. Always crits on throw, dealing +1d6 bonus damage.', tradeWeight: 8, randomnessWeight: 5 },
    'Durandal': { type: 'Weapon', desc: 'Heavy Sword (Fighters only). Counts as Slash, Blunt, AND Pierce. +10 crit chance, +12 damage. Targets weak to any of this weapon\'s types take +1d20 damage. Targets with no weakness (or wrong weakness type) take +20 damage (some bosses: d20 instead). On crit, roll a d20 — a perfect 20 with no buffs insta-kills (some enemies take d20 instead). +5 EP on use.', tradeWeight: 8, randomnessWeight: 5 },

    // --- 4 Kings Crowns (unique — only one of each may be worn) ---
    'Crown of Dawn': { type: 'Charm', desc: 'Coinflip to inflict Burn when attacking. Immune to Burn. If the target already has Burn when you attack, deal an extra D6 damage.', tradeWeight: 8, randomnessWeight: 5 },
    'Crimson Crown': { type: 'Charm', desc: 'Inflicting Bleeding converts it to Incapacitated instead. Immune to inflicted Bleeding. When inflicted with Incapacitated, it turns into Bleeding instead. +d4 HP when you attack and it hits. -10 HP after a battle.', tradeWeight: 8, randomnessWeight: 5 },
    'Crown of Deception': { type: 'Charm', desc: 'Coinflip to inflict Confusion or Blinded when attacking.', tradeWeight: 8, randomnessWeight: 5 },
    'Crown of Binds': { type: 'Charm', desc: '+15 Defense. Always have Enchained II in battle. Acquire an Enchained stack when you deal a crit.', tradeWeight: 8, randomnessWeight: 5 },

    // --- Unique Loot ---
    'Diary of a Madman': { type: 'Library', desc: 'Learn Desperation and Swift Attacks. (Dropped by the Skin Merchant.)', tradeWeight: 7, randomnessWeight: 20 },
    'Syringe': { type: 'Weapon', desc: '+2 damage and inflicts Bleeding. +12 damage and inflicts Incapacitated on crit. (Dropped by the Skin Merchant.)', tradeWeight: 6, randomnessWeight: 16 },
    'Ripped Hoodie': { type: 'Equipment', desc: 'A torn hoodie stripped from the Lone Hooded Figure. Flavor item — effect left to the DM.', tradeWeight: 4, randomnessWeight: 25 },
    'Work Goggles': { type: 'Equipment', desc: '+1 on attack rolls. 1d6 resistance to Light damage.', tradeWeight: 4, randomnessWeight: 25 },

        // --- New Head Armor ---
    'Cavalier': { type: 'Head Armor', desc: '+1 Defense. +2 Speed. Aura: Can reroll Charisma rolls.', tradeWeight: 6, randomnessWeight: 16 },
    'Cloak Hat': { type: 'Head Armor', desc: '+1 Defense. +3 on stealth rolls. Evades coinflip twice (consumes EP if 1 fails). Can roll a stealth roll in/out of combat to become invisible.', tradeWeight: 6, randomnessWeight: 16 },

    // --- New Accessory ---
    "Puss' Boots": { type: 'Charm', desc: 'When faster than target: +2 on attack roll. When trying to evade or run away: +2 Speed.', tradeWeight: 6, randomnessWeight: 18 },

    // --- New Utility Items ---
    'Porous Clay Pots': { type: 'Equipment', desc: 'Used to store items for hot conditions.', tradeWeight: 4, randomnessWeight: 25 },
    'Bottle of Ink': { type: 'Material', desc: 'Can be combined with a Quill to make Ink & Quill.', tradeWeight: 1, randomnessWeight: 60 },
    'Quill': { type: 'Material', desc: 'Can be combined with a Bottle of Ink to make Ink & Quill.', tradeWeight: 1, randomnessWeight: 60 },
    'Paper': { type: 'Material', desc: 'Used to write anything — agreements, contracts, personal notes, letters, etc.', tradeWeight: 1, randomnessWeight: 60 },
    'Book': { type: 'Material', desc: 'Compilation of all pages. Can be crafted from Paper.', tradeWeight: 2, randomnessWeight: 60 },
};

export const CRATE_LOOT: Record<number, string> = {
    1: "Dirt/Feces (Throw to Confuse) - Coinflip", 2: "Pebble (Throw for D6 damage)", 3: "D4 Wood pieces",
    4: "D4 Leather straps or D4 Cloth", 5: "D4 Nails (Causes Bleeding)", 6: "D6 String", 7: "Scrap Metal",
    8: "D6 Arrows", 9: "D4 Sticks", 10: "Torch (Reduces EP by 1, inflicts Burn)", 11: "Healing Vial (Heal 10 HP)",
    12: "Cleaver (Light Blade, +5 dmg)", 13: "Shields (Roll d3: Wooden +2, Buckler +1, Standard +4)",
    14: "D4 Reddish-Greyish Powder", 15: "Poison Vial (5 turns of Poison)", 16: "Refreshing Herb (Removes negatives)",
    17: "Ether (Remove 30 EP)", 18: "Healing Potion (Heal 20 HP)", 19: "Ectoplasma Vessel / Large Ether (Coinflip)",
    20: "Charms/Vessels (Roll d4: Lucky, Restorative, Influence, Anxiety)",
};

export const LIBRARY_LOOT: Record<number, string> = {
    1: "Nothing", 2: "Nothing", 3: "Nothing", 4: "Nothing", 5: "Nothing", 6: "Nothing", 7: "Nothing", 8: "Nothing", 9: "Nothing",
    10: "Scroll of Desperation (+1d6 per downed ally)", 11: "Scroll of Swift Impacts (Coinflip per hit)", 12: "Scroll of Fencing (Attack Stance: +1d6 dmg)",
    13: "Book of Holding (Extra magical slot)", 14: "Scroll of Stealth (Speed Attack)", 15: "Scroll of Reckless (Double Impact)",
    16: "Predictions (Coinflip: Visions of Imminent)", 17: "The Unseen Boundary (Teleportation)", 18: "Guide to Clearing Exhaustion (Momentary Rest)",
    19: "Book of Healing / Tome of Violence / Wishes of Protection", 20: "Black Book / Ember Grimoire / Tome of Ivy",
};

export const WORKSHOP_LOOT: Record<number, string> = {
  1: "Gears",
  2: "Gears",
  3: "D6 Wood pieces",
  4: "D6 Leather straps or D6 Cloth",
  5: "D6 Nails (Causes Bleeding)",
  6: "D6 String",
  7: "D4 Scrap Metal",
  8: "D6 Arrows",
  9: "D4 Sticks",
  10: "D4 Glass Vials (Empty, store potions)",
  11: "Blackpowder",
  12: "Reddish-Greyish Powder (Combustive Vial base)",
  13: "Poison Vial (5 turns of Poison)",
  14: "Refreshing Herb (Removes negatives)",
  15: "Ether (Remove 30 EP)",
  16: "D4 Blackpowder",
  17: "Ectoplasma Vessel / Large Ether (Coinflip)",
  18: "Work Goggles (+1 on attack rolls, 1d6 resistance to Light damage)",
  19: "Kriegsmaschinen (Teaches Arquebus, Ballista recipes)",
  20: "Codex Mechanica (Teaches Grappling Hook, Clockwork Beetle recipes)",
};

export const ALCHEMY_LOOT: Record<number, string> = {
  1: "Glass Vials x3", 2: "Healing Vial (Heal 10 HP)", 3: "Healing Vial (Heal 10 HP)", 4: "Poison Vial (5 turns of Poison)", 5: "Poison Vial (5 turns of Poison)", 6: "Poison Vial (5 turns of Poison)",
  10: "Healing Potion (Heal 20 HP)",
  11: "Healing Potion (Heal 20 HP)",
  12: "Healing Potion (Heal 20 HP)",
  13: "Ether (Remove 30 EP)",
  14: "Ether (Remove 30 EP)",
  15: "Purified Vial",
  16: "Refreshing Herb x3",
  17: "Reddish-Greyish Powder x3",
  18: "Alchemia I (Teaches Ether, Healing Potion recipes)",
  19: "Alchemia II (Teaches Combustive Vial, Poison Vial, Smoke Pot recipes)",
  20: "Alchemia? (Teaches Very Potent Healing Potion, Cure-All recipes)",
};

export const ARMOR_LOOT: Record<number, string> = {
    1: "Nothing", 2: "Nothing", 3: "Nothing", 4: "Nothing", 5: "Nothing", 6: "Nothing", 7: "Nothing", 8: "Nothing", 9: "Nothing",
    10: "Reinforced Cloth Robe (+1 Armor, Light)", 11: "Leather Helmet (+2 Armor, Head)", 12: "Wooden Shield (+2 Armor, Weak to Blunt)",
    13: "Tough Leather Vest (+3 Armor, Heavy)", 14: "Light Shoulder Plates (+2 Armor, -1 Attack)", 15: "Metal Shield (+5 Armor, Weak to Piercing)",
    16: "Tough Helmet (+4 Armor, Heavy)", 17: "Zweihandler (+8 dmg) / Spear (+5 dmg)", 18: "Plate Body Armor (+8 Armor, -4 Speed)",
    19: "Plate Helmet (+5 Armor, -2 Speed)", 20: "Shimmering Sandpaper (Blazing/Bludgeoning/Cleaving) / Black Shield",
};

export const RULES = [
  {
    title: "Combat & Damage",
    content: [
      "Regular attacks: 1d6 (2d6 if attack roll is 20) + damage bonus from weapon + (level - 1) - enemy defense. At level 5+, use d20s instead of d6s.",
      "Special moves/Spells: If variation of a regular attack, use regular formula. Otherwise, follow the spell's specific formula.",
      "Clashing: Compare weapon weight. If one is heavier, they win. Otherwise, both roll for new damage. Highest wins; loser gets damaged and stunned."
    ]
  },
  {
    title: "Exhaustion (EP) Debuffs",
    content: [
      "Each spell/special move adds EP. Reaching Max EP = Downed. Recovering resets EP to 0.",
      "10 EP: -3 Dmg, -1 Agility",
      "20 EP: -5 Dmg, -2 Agility",
      "30 EP: -8 Dmg, -3 Agility",
      "50 EP: -12 Dmg, -5 Agility",
      "70 EP: -16 Dmg, -7 Agility",
      "For spells: Potency (effect of spell) is reduced by 3 if EP is higher than 60% of your M.EP"
    ]
  },
  {
    title: "Turn Phases",
    content: [
      "Planning Phase: Order based on seating (left of DM first). Players lock in actions. Can choose to flee (>17 on d20). If anyone rolls <17, flee fails.",
      "Attack Phase: Order based on Speed roll (d20). Ties depend on targeting (coinflip if same target). Reactions only allowed if regular attack was used.",
      "Enemy Phase: Enemies who did not attack in Attack Phase may attack. Groups may do a collective attack."
    ]
  },
  {
    title: "Dungeon Setup & Movement",
    content: [
      "Card Ranks: 2s & 6s = Regular Hallways. 3s-5s = Crossroads. 7-9s = Enemy Encounters.",
      "10s = Storage (Loot). 10 of Diamonds = Equipment Room. 10 of Spades = Workshop.",
      "Jacks = Libraries (Spells). Jack of Spades = Alchemy Room. Queens = Regular Rooms (Rest / Loot). Queen of Hearts = Infirmary (Rest and heal 10 HP / Loot).",
      "Kings = Elite Encounters (Reward: Key). Aces = Locked Stairs (Need Key). Ace of Spades = Boss [??? or 99]",
      "Movement: Draw cards forward, put them back to move backward. Floor ends when deck is empty or stairwell (Ace) is opened.",
      "Leveling: Win 5 + Floor encounters."
    ]
  },
  {
    title: "Dungeon Modifiers (Make it random)",
    content: [
      "1. Dark: Shadowmen can spawn. The Shadowmob will spawn in Ace of Spades rooms. All attack rolls -5 unless you have a light source.",
      "2. Shifting: Rooms change type and paths can be removed. 2s are now fractured rooms (coinflip to pass through). On fail, fall to next floor and everyone takes d20 damage.",
      "3. Bloody: Blood covers the walls. Threat Level +2. Undead enemies receive a +4 damage bonus. Can be combined with the other dungeon modifiers.",
      "4. Scarce: All Queens, Jacks and 2 random 10s are removed from the deck. Enemies will not be guaranteed lootable (coinflip to loot bodies).",
      "5. Trapped: All Spades room cards have a trap in them. You can use the Clockwork Beetle to prematurely trigger and henceforth disarm said traps, or attempt to traverse them on your own.",
      " - 2 of Spades -> Spike trap: The DM makes up a d20 roll requirement (has to be a range of more than 2 numbers) up to d4 times. On failure, take 2d12 Piercing damage (if not blocked, be inflicted with Bleeding) and initiate a coinflip: on failure, be inflicted with Poison.",
      " - 3, 4 and 5 of Spades -> Cards in each direction have to be hidden. If the room the party goes in is a Spade Card, initiate a coinflip. On failure, initiate a chase from a Minor Boss or threat level 5-9 enemy. On success, the room is turned to a King, but the next room after the king is guaranteed to be a loot room (unless none exist anymore, in which that path will be blocked).",
      " - 6 of Spades -> Tiles trap: The DM makes a 7x7 grid that they put traps on. If the vertical notation is A-G and the horizontal notation is 1-7, the party starts at A4. They have to move around and hopefully not trigger any traps.",
      "   - Unstable Tile: Everyone coinflips. If majority of the party has a successful coinflip, they dodge out of the way. Otherwise, they plummet to the next floor without a level-up.",
      "   - Explosive Tile: Everyone takes 2d12 damage and adjacent tiles are destroyed, take an extra 2d12 damage for each adjacent Explosive Tile (they explode too).",
      "   - Spike Tile: A random person (roll for this) takes d6+8 damage and will have Bleeding in the next battle.",
      "   - Poisonous Tile: Everyone gets Poisoned (lasts for 5 rooms, they also count as turns that the effect is active in battle)",
      "   - Screaming Tile: This tile alerts a terrifying presence to your location (initiates a chase after this room).",
      "Domains:",
      "- Hall of Restraint: Domain of the King of Binds. All enemies in this encounter are under King of Binds' influence. DM can choose what enemies can do, or not. NPCs on this floor are all chained and can only be freed if chains are broken. King of Binds is the final boss of this floor (activated on Ace of Spades). Certain enemies are available when this floor modifier is active.",
      "- Scorched Passages: Domain of the King of Dawn. Water vials will boil and evaporate after 10 minutes (Turn to Glass Vial). In battle, all actors (players and enemies) are inflicted with Burn. Rooms are now Icehouses, which can be used to store liquids and gain immunity from Burn in the next battle. Helios is the final boss of this floor.",
      "- Macabre Chambers: Domain of the Red King. Adds effects of Bloody dungeon modifier. Only Undead (Skeletons, Ghouls) and other enemies native to this floor can spawn. All enemies are immune to Bleeding, and roll a d20 when they attack. If the roll is 15 or higher, their attack inflicts Bleeding. Enemies gain D4 HP if their attack lands on someone already Bleeding.",
      "- The Void: Domain of the King of Nothingness. Applies effects of Shifting floors. All Aces except the Ace of Spades are removed from the deck. Crossroads always have a card in each direction, including backwards. Only Reflectives can spawn in this floor. 2s and 6s of Spades and Clubs are portals, they teleport party to their custom card. It is now possible to get attacked at 3s and 5s. When the party is in this floor for already 30 minutes, when entering a new room, coinflip for an enemy encounter."
    ]
  },  
  {
    title: "Dungeon Survival Guide (Table Rules)",
    content: [
      "1. Be civil. Everyone dies if the place sounds like a bar fight.",
      "2. Do not overcomplicate things (unless it's for comedic effect).",
      "3. Do NOT disturb the dungeon map. The card arrangement is what everyone gets.",
      "4. Listen carefully to what the DM says. It will be incredibly helpful.",
      "5. Actually be creative, try to combo with others.",
      "6. Leave no one behind or The [Redacted] will follow you.",
      "7. No friendly fire.",
      "8. No distractions (unless it's a phone call).",
      "9. If there is something important to do, address it first.",
      "10. Remember what you have equipped and what your items are.",
      "11. If you don't follow Rule 10, your inventory is emptied out.",
      "12. Try to look for loopholes, there are some there.",
      "13. Be civil.",
      "14. Don't be incredibly annoying to the point no one can enjoy the game.",
      "15. Damn you actually read allat? Cool."
    ]
  },
  {
    title: "DM App Usage Guide",
    content: [
      "Traps: Use the arrows to move around the orange sqaure cursor (indicates the party). They should reach the green square to get out of the trap room.",
      "Trading: The value of the party's total offer should be greater than or equal to that of the item they are trading for.",
      "Managing Enemies: If you are unfamiliar with an enemie's attacks or just need to have a basis, open the Bestiary and keep it on the enemy you need to look up on.",
      "Making Custom Items: Custom item maker is at the bottom of the items list, while the enemy maker is in the tab called Maker. Custom enemies are accessible in the Bestiary."
    ]
  },
  {
    title: "Status Effects",
    content: [
      "Burn I: 1d4 dmg + fire vuln per turn.",
      "Burn II: 2d6 dmg + fire vuln per turn.",
      "Burn III: 2d12 dmg + fire vuln. 50% chance to set melee attackers on fire.",
      "Poison: 1d6 damage per turn.",
      "Bleeding: +4 damage taken per action.",
      "Confusion: Disadvantage (2) on all rolls.",
      "Blinded: All attack rolls -4, auto-lose Clashes.",
      "Injured: Cannot attack or use special moves.",
      "Paralyzed: Cannot move or use passives.",
      "Incapacitated: Bleeding damage + 2 EP on all actions. Removed if healed.",
      "Insanity: Attack a random ally (or cast random offensive spell on ally).",
      "Infected: 30 minute timer. Turn into Ghoul if not cured.",
      "Regeneration: +1d4 HP per turn.",
      "Armor Break: Break 1 random armor piece for the phase. If target has no armor left, +1d6 dmg on hit.",
        "Stunned: Cannot use their turn (turn skip).",
        "Enchained I: Cannot use spells. Removed on ally's nat 20 attack roll.",
        "Enchained II: Can only use a recently triggered skill. Removed on ally's nat 20 attack roll.",
        "Enchained III: Cannot use reactions. Removed on ally's nat 20 attack roll.",
        "Enchained IV: Stunned. Removed on ally's nat 20 attack roll.",
        "Muted: Cannot take any other action while this effect is present.",
        "Intimidated: Coinflip to even have your turn. If you do not have your turn for 10 consecutive turns, becomes Insanity.",
        "Haste: Increase Agility by 1 for the battle.",
        "Scalding: 2d12 damage + fire vulnerability each turn. Poison will always land, all regeneration is HALVED, and agility is HALVED. Permanent to non-bosses. Lasts 3 turns for bosses."
    ]
  }
];