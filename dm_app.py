import os
import random
from kivy.app import App
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.label import Label
from kivy.uix.button import Button
from kivy.uix.textinput import TextInput
from kivy.uix.spinner import Spinner
from kivy.uix.scrollview import ScrollView
from kivy.uix.tabbedpanel import TabbedPanel, TabbedPanelItem
from kivy.metrics import dp
from kivy.core.window import Window

# ==========================================
# 1. T.A.D. BESTIARY DATABASE
# ==========================================
BESTIARY = {
    'Spider': {
        'tl': 1, 'hp': 25, 'def': 0, 'dmg': 'D6 + 1d4 poison', 'short_special': 'Cobweb (Coinflip)',
        'desc': "Specials: Cobweb (Coinflip): If successful, the last attacker is slowed and automatically put last in initiative. Any rolls involving agility is - 1d6.\n\nSpecial: Spiders deal an extra 1d6 damage in the dark.\n\nIn-battle special: They can crawl on the walls and ceilings, making short range weapons ineffective. When defeated, there's a small chance the spider gives birth. When the spider gives birth, all agility rolls are halved for the entire duration of the fight."
    },
    'Skeleton': {
        'tl': 1, 'hp': 30, 'def': 2, 'dmg': 'D6', 'short_special': 'Maul (Coinflip)',
        'desc': "Specials: Maul (Coinflip): If successful, deal 3d6 damage. Weapon bonus does not apply.\n\nWeak to: Blunt damage: +1d4 damage taken\n\nSpecial: more chances to have weapons and/or armor the more floors you descend. Damage scales by +3 per floor.\n\nIn-battle special: If dead for more than 10 turns, reassembles itself and comes back to battle with half hp."
    },
    'Goblin': {
        'tl': 2, 'hp': 35, 'def': 0, 'dmg': 'D6', 'short_special': 'Steal (Coinflip)',
        'desc': "Specials: Steal (Coinflip): If successful, a random weapon gets stolen\n\nWeak to: Fire & Light damage: +1d4 damage taken\n\nSpecial: more goblins spawn the more floors you descend\n\nIn-battle special: If not killed in 10 turns, they will run away. If a weapon was stolen, that goblin will reappear next battle with extra 1d4 hp"
    },
    'Ghoul': {
        'tl': 3, 'hp': 50, 'def': 0, 'dmg': 'D6', 'short_special': 'Maul (Coinflip) / Reanimation',
        'desc': "Specials: Maul (Coinflip): If successfull, deal 3d12 damage. Weapon bonus does not apply.\n\nReanimation : If hit by a crit, divide into two separate Ghouls with half HP (25) each, future Ghouls from this lineage will have the same HP as the original Ghouls (25 HP), and be inflicted with either Blinded or Bleeding for the whole encounter.\n\nWeak to: Slash damage: +1d8 damage taken\n\nSpecial: When killing all Ghouls, they explode to bloody bits. Everyone coinflips to not get Infected or Poisoned.\n- Infected: 60 minute timer. If the 60 minutes is up and Refreshing herb hasn't been used or any healing hasn't been cast, die and turn into a ghoul, starting an encounter on death. Allies can loot your corpse."
    },
    'Spectre': {
        'tl': 3, 'hp': 10, 'def': 0, 'dmg': 'D12', 'short_special': 'Incorporeal',
        'desc': "Specials: Incorporeal: Only magic can harm them.\n\nWeak to Incorporeal damage: + 1d10 taken\n\nSpecial: When inflicted with Blinding, next attempt to escape will be guaranteed to be a success. When inflicted with Dazing, party is given 2 turns to be able to escape. Escape is still counted as a win."
    },
    'Orc': {
        'tl': 4, 'hp': 40, 'def': 3, 'dmg': '1d12', 'short_special': 'Heavy Bash',
        'desc': "Specials: Reinforcements: D20 chance(must be more than 15), to call d4 Orcs or Goblins(coin flip)\n\nHeavy Bash: Instantly wins clash, add an extra d12 to damage but stunned for 2 turns.\n\nRetreat: When only one or two are present in the battlefield, d20 chance to retreat, all other party members roll their agility rolls to catch up to them.\n\nWeak to Pierce damage: +1d12 taken\n\nSpecial: When doing a collective attack, deal +d12 damage per Orc participating"
    },
    'Cultist': {
        'tl': 4, 'hp': 30, 'def': 0, 'dmg': '1d8', 'short_special': 'Hex / Sacrifice',
        'desc': "Specials:\nHex: Coin flip, if heads, a target enemy has their next action with disadvantage and inflicted with Daze, if tails, allies gain +1d6 on their attacks but have a coinflip chance to gain Daze.\n\nSacrifice: When the Cultist is at 10 or less HP, if the Cultist is faster than an attacking enemy, Cultist stabs themselves and dies, summoning 3 Skeletons and 1 Spectre. Summons a Necromancer at a certain floor instead.\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Cannot retreat, when the Cultist enters the battlefield, all enemies have a coinflip chance to gain Daze."
    },
    'Necromancer': {
        'tl': 5, 'hp': 50, 'def': 0, 'dmg': '1d10 Magic, 1d8 physical', 'short_special': 'Raise Dead',
        'desc': "Special:\nRaise the Dead: Summons 1d6 of any undead(except Spectre), but all of them have 25 HP. This caps at 12.\n\nSoul Bolt: Deals 3d8 magical damage to one target. The target may use a defensive action to clash against it.\n\nCurse of Frailty: Coinflip. On heads, the target suffers -1 die on offensive rolls for 2 turns, set to 1 if the value is 0 or below.\n\nGrave Pact: Sacrifices one summoned undead to restore 1d10 HP to the Necromancer.\n\nHarvest: This attack can crit. On crit, deal 2d12 damage and target becomes an Undead in 15 turns, must kill the Necromancer before the 15 turns ends. On no crit, deal 1d12 + 1d6 damage and use Grave Pact on a summoned undead.\n\nWeaknesses:\nLight magic: +1d10 damage.\nFire: +1d8 damage and prevents the Necromancer from using Grave Pact for 1 turn.\n\nSpecial: If no undead remain, it prioritizes summoning. If the Necromancer is defeated, all undead it summoned collapse immediately."
    },
    'Hobgoblin': {
        'tl': 5, 'hp': 45, 'def': 5, 'dmg': '1d12', 'short_special': 'Block / Coordinated Strike',
        'desc': "Specials:\nBlock: Roll d6 to soak up enemy damage\n\nCoordinated Strike: If adjacent to another Hobgoblin, use both attack rolls in the Attacking Phase against one enemy and deal extra 1d6 damage.\n\nFormation Guard, if adjacent to another Hobgoblin, gain +3 Defense. If an adjacent Hobgoblin uses their reaction/defensive action, use reaction to defend allied Hobgoblin if reaction is available.\n\nShield Counter: When successfully blocking an attack, coinflip, if heads, commit to a follow-up attack dealing 1d12 damage.\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Prioritizes defending Goblins, if all Goblins retreat with loot, all Hobgoblins retreat within 2 turns."
    },
    'Thief': {
        'tl': 5, 'hp': 45, 'def': 5, 'dmg': '1d12', 'short_special': 'Backstab / Steal',
        'desc': "Specials:\nBackstab: Roll a d20, if roll is greater than 15, act first in Attacking Phase and deal d20 damage to someone.\n\nSteal: Steal something from someone\n\nRun: Run yeah yeah runnnnnnnnnnnnnnnn\n\nWeak to Slash Damage: +1d8 taken\n\nSpecial: Prioritizes defending Goblins, if all Goblins retreat with loot, all Hobgoblins retreat within 2 turns."
    },
    'Hobgoblin Captain': {
        'tl': 6, 'hp': 70, 'def': 6, 'dmg': '1d12', 'short_special': 'Commanding Strike',
        'desc': "Specials:\nBlock: Roll d6 to soak up enemy damage\n\nCommanding Strike: Coinflip. On heads, an adjacent ally immediately makes a basic attack, even if they already attacked. Does not consume attack action if ally did not attack yet.\n\nSlam: This attack may roll to land a crit. When landing a crit, attack three targets, deal 1d12 damage to each and 1 of them is stunned for 1 turn. If no crit, attack two targets and deal 3d6 damage to each.\n\nShield Wall: Gains +4 Defense while adjacent to another enemy using a shield.\n\nShield Counter: When successfully blocking an attack, coinflip, if heads, commit to a follow-up attack dealing 1d12 damage.\n\nRally: Once per battle. Coinflip. On heads, all allies gain +1 die on their next attack.\n\nWeakness: Pierce +1d10 damage.\n\nSpecial: When defeated, nearby Goblins and Hobgoblins lose their defensive bonuses and must pass a coinflip to avoid retreating. There can only be 1 Hobgoblin Captain in an encounter"
    },
    'Heavy Orc': {
        'tl': 6, 'hp': 60, 'def': 10, 'dmg': '1d12', 'short_special': 'Chopping / Leaping Smash',
        'desc': "Specials:\nReinforcements: D20 chance(must be more than 15), to call d4 Orcs.\n\nHeavy Bash: Instantly wins clash, add an extra d12 to damage but stunned for 1 turn.\n\nLeaping Smash: Become immobilized for 1 turn and take an extra +1d12 damage, but at the next turn start immediately launch into the air into one area and deal 2d20 damage to all enemies that fail to dodge.\n\nChopping: Deal 3d12 damage and inflict Bleed, on crit, deal and extra d6 damage and inflict Incapacitated, when clashing, this has a disadvantage.\n\nWeak to Pierce damage: +1d12 taken\n\nSpecial: When doing a collective attack, deal +d12 damage per Orc participating. Have a chance to spawn with a cannon"
    },
    'Black Knight': {
        'tl': 7, 'hp': 60, 'def': 10, 'dmg': '2d12', 'short_special': 'Sword Throw / Parry',
        'desc': "Specials:\nBlock: Roll d20 to soak up enemy damage\n\nParry: Roll highest possible attack Roll(including specials) to deflect enemy attacks\n\nSlash: Coinflip, if successful, target receives Bleeding and + d6 damage.\n\nShield Bash: Roll Block roll, if Block roll is higher than an enemy's attacks/defense roll, deal d20 damage and stun that enemy for 1 turn.\n\nSword Throw: D20 chance to use this attack, if d20, deal 3d20 damage and inflict Bleeding and Incapacitated, all attacks are halved until he retrieves his sword.\n\nHeavy Slash - On crit chance, deal an extra d20 damage but flip a coin, if heads, no debuffs, if tails, unable to act for the rest of the turn. Works once per turn.\n\nWeak to Blunt damage: +1d6 taken\n\nSpecial: Cannot be stunned. Initiate chase when you run from a battle."
    },
    'The Mob': {
        'tl': 8, 'hp': 999, 'def': 0, 'dmg': 'Varies', 'short_special': 'Trial Encounter',
        'desc': "Trial of:\n- 3 Skeletons with Heavy equipment\n- 4 Ghouls that Reanimate every 3 turns\n- 3 Skeletons with Heavy Equipment and the 4 Ghouls\n- 3 Black Knights at the end.\n- No running."
    },
    'Suspicious Armor': {
        'tl': 8, 'hp': 60, 'def': 10, 'dmg': '1d20', 'short_special': 'Cleave / Bludgeon',
        'desc': "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nDefensive Stance: Take no damage. Acts first.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nSpecial: Turn into Spectre after defeat."
    },
    'The Crusades': {
        'tl': 9, 'hp': 999, 'def': 0, 'dmg': 'Varies', 'short_special': 'Trial Encounter',
        'desc': "- 3 Black Knights, one has a spear instead of a sword, dealing piercing damage.\n- The 3 Black Knights can summon d6 Skeletons that have heavy armor(Defense +10, Weak to Piercing: +1d12 taken)\n- Win encounter if all 3 Black Knights are defeated."
    },
    'The Horde': {
        'tl': 9, 'hp': 999, 'def': 0, 'dmg': 'Varies', 'short_special': 'Trial Encounter',
        'desc': "The Trial of either:\n- Surviving 10 + d12 turns of Endless undead enemies, +10 at combat start, and +5 enemies at every turn start. When completing the needed amount of turns, kill all enemies.\n- Defeat 1d100 Undead Enemies with all 1 HP and no searching for equipment. Only 20 enemies per turn.\n- Necromancer at the end but they have an Injuring spell.\n- No running from the battle."
    },
    'The Troop': {
        'tl': 9, 'hp': 999, 'def': 0, 'dmg': 'Varies', 'short_special': 'Trial Encounter',
        'desc': "3 Heavy Orcs. 1 Heavy Orc is the Leader, kill them to win."
    },
    'Dungeon Guardian': {
        'tl': 10, 'hp': 100, 'def': 20, 'dmg': '2d20', 'short_special': 'Bronze Bull',
        'desc': "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nBronze Bull: When using this move, everyone flips a coin. If most of the party has a successful roll, this attack whiffs. Otherwise, they get trapped in an oven deep inside the Guardian, and they have to deal 100 damage in 3 turns in order to not die. During Bronze Bull, the Guardian cannot attack the party directly.\n\nSpecial: Turn into 3 Spectres after defeat."
    },
    'Skeleton of the Goliath': {
        'tl': 10, 'hp': 100, 'def': 20, 'dmg': '2d20', 'short_special': 'Summon / Cleave',
        'desc': "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nSummon: Call 3 Skeletons.\n\nSpecial: Turn into 3 Spectres after defeat."
    },
    'Shadowmen': {
        'tl': 0, 'hp': 100, 'def': 0, 'dmg': '1d12 x d4', 'short_special': 'Incorporeal (Dark Floors)',
        'desc': "Specials:\nIncorporeal without Light source, light a torch or use Beacon of Light or something to make them have a physical form.\n\nCan only spawn in Dark floors."
    },
    'The Alive (Boss)': {
        'tl': 5, 'hp': 200, 'def': 10, 'dmg': '1d20', 'short_special': 'Cranium Press',
        'desc': "Specials:\nCleave: Cause Incapacitated to someone. +1d20 damage\n\nStomp: Stun everyone without Heavy Armor.\n\nBludgeon: Cause Incapacitated and stun to someone. +1d20 damage. Deals Piercing damage with War Hammer.\n\nCranium Press: Crush the skull of a victim. The victim has to coinflip to evade Cranium Press.\n\nImmune to ALL debuffs.\n\nResists ALL magic.\n\nSpecial: Turn into 3 Spectres after defeat.\n\nChases you when you run (until you escape a floor), chance to follow you\n\nAt Floor 9, no running. Not able to resist Magic anymore. + 20 damage."
    },
    'Shadowmob (Boss)': {
        'tl': 0, 'hp': 200, 'def': 0, 'dmg': '1d12 x d6', 'short_special': 'Constrict',
        'desc': "Specials:\nIncorporeal without Light source, light a torch or use Beacon of Light or something to make them have a physical form.\n\nCan only spawn in Dark floors.\n\nConstrict: Disable someone's spells or special moves. If someone doesn't activate a light source, they die of suffocation.\n\nSpecial: Drop Opaque Shard on defeat.\n\nCan only spawn in Dark floors."
    }
}

# Format the ENEMIES dictionary for the Tracker
ENEMIES = {}
for name, data in BESTIARY.items():
    if data['hp'] != 999: # Skip trial encounters for the tracker
        ENEMIES[f"[TL {data['tl']}] {name}"] = {
            'hp': data['hp'], 'def': data['def'], 'dmg': data['dmg'], 'special': data['short_special']
        }

# ==========================================
# 2. CURSES DATABASE
# ==========================================
CURSES = {
    'Bound to Darkness': "Requires Harming or Injuring to have been learned.\n\nA dark fate is already set for your soul. Max EP reduced to 75. Threat Level + 1 while you are nearby. You will die on Floor 10, after using your most powerful move on the final boss. Be able to learn Black Magic.",
    'Indelible Fatigue': "Max EP set to 100. Obtain the effects of Level 2 Exhaustion while in battle.\n\n- 2 Magical Endurance. If any other Class, - 2 Physical Endurance.",
    'Unculled Gaze': "Something watches you from a place you cannot comprehend. Floor 9 will be quite interesting...",
    'Closed Mind': "Spell Slots for each Level set to 1. Keep one spell in a specific archetype (Offensive, Support). (For example, if you choose to preserve offensive spells, only the Offensive spells in each level of spell slot will be preserved). Max EP set to 100. Cannot change Conduits.\n\nIf not a Mage, you can only keep ONE special move. You cannot learn any other moves. Damage scales by 1 for each encounter you win.",
    'Blinding Light': "A holy presence now watches over you, or has it always been watching?\n\nImmune to insanity. Max EP set to 60. Be able to learn White Magic.",
    'Special (Custom)': "Make up a new spell. It should be able to fit into either Offensive or Support. Cannot use d20 for damage. Must be reviewed by the DM. Cannot target specific classes/class attributes."
}

# ==========================================
# 3. ITEM DATABASE
# ==========================================
ITEMS = {
    # Crate Loot (1-20)
    'Dirt': {'type': 'Crate 1', 'desc': 'Throw it at an enemy to potentially inflict Confusion (d20 roll > 15).'},
    'Feces': {'type': 'Crate 1', 'desc': 'Throw it at an enemy to potentially inflict Confusion (d20 roll > 15). Holding it in battle after the 1st Enemy Phase gives you Poison in the next Planning Phase.'},
    'Pebble': {'type': 'Crate 2', 'desc': 'Throw it at an enemy to do D6 damage (does not give EP, can be used with a slingshot or some sort of catapult).'},
    'Wood pieces': {'type': 'Crate 3', 'desc': 'D4 amount. Artificers can use this to craft weapons.'},
    'Leather straps': {'type': 'Crate 4', 'desc': 'D4 amount. Artificers can use this to craft weapons, other classes can use it to make Torches.'},
    'Cloth': {'type': 'Crate 4', 'desc': 'D4 amount. Artificers can use this to craft weapons, other classes can use it to make Torches.'},
    'Nails': {'type': 'Crate 5', 'desc': 'D4 amount. Artificers can use this to craft weapons. Other classes can use this as a distraction to cause Bleeding to enemies (+4 damage taken).'},
    'String': {'type': 'Crate 6', 'desc': 'D6 amount. Artificer can use to craft weapons. You can also use this to rig Tripwire for Chases.'},
    'Scrap Metal': {'type': 'Crate 7', 'desc': 'Artificers can use this.'},
    'Arrows': {'type': 'Crate 8', 'desc': 'D6 amount.'},
    'Sticks': {'type': 'Crate 9', 'desc': 'D4 amount. Can be combined with Cloth to craft Torches.'},
    'Torch': {'type': 'Crate 10', 'desc': 'Used to light up areas / target enemy weaknesses. Reduces EP by 1 per turn in battle when someone holds it. Can be thrown at an enemy to inflict Burn.'},
    'Healing Vial': {'type': 'Crate 11', 'desc': 'Heal 10 HP.'},
    'Cleaver': {'type': 'Crate 12', 'desc': 'Light Blade type weapon. +5 damage. On regular attack, roll a d6. If roll is greater than 4, inflict Bleeding.'},
    'Wooden Shield': {'type': 'Crate 13', 'desc': 'Simple piece of protective equipment. + 2 Armor.'},
    'Buckler': {'type': 'Crate 13', 'desc': 'Standard-issue buckler for raid knights of the Western territories. + 1 Armor, learn Parry if not already learned.'},
    'Standard-issue Shield': {'type': 'Crate 13', 'desc': 'It has a crest you are unfamiliar with. + 4 Armor, -1 Speed. Learn Guard if not already learned.'},
    'Reddish-Greyish Powder': {'type': 'Crate 14', 'desc': 'Mage can combine this with Refreshing Herbs and Glass Vials to create Combustive Vials that deals 3d6 damage to all enemies (coinflip for each enemy, if coinflip is successful, that enemy gets hit with 3d6 damage).'},
    'Poison Vial': {'type': 'Crate 15', 'desc': 'Throw it at enemies to inflict Poison for 5 turns. If used with a weapon, that weapon will be able to inflict poison for 5 battles.'},
    'Refreshing Herb': {'type': 'Crate 16', 'desc': 'Remove all negative effects except Burn, Insanity, and Bleeding.'},
    'Ether': {'type': 'Crate 17', 'desc': 'Remove 30 EP from target. Does not work if the target is downed.'},
    'Healing Potion': {'type': 'Crate 18', 'desc': 'Heal 20 HP.'},
    'Ectoplasma Vessel': {'type': 'Crate 19', 'desc': 'Weird-looking bottle used to trap ghosts. Coinflip to use on an incorporeal enemy. If coinflip is successful, the spectre gets trapped in the Vessel to create the Vessel of Soul.'},
    'Large Ether': {'type': 'Crate 19', 'desc': 'Remove all EP from target. This item takes 2 uses to consume.'},
    'Lucky Charm': {'type': 'Crate 20', 'desc': 'Roll a d4 with your d20 when you use a regular attack.'},
    'Restorative Charm': {'type': 'Crate 20', 'desc': 'Heal D4 HP and lose D4 amount of EP at the start of the Planning Phase.'},
    'Vessel of Otherworldly Influence': {'type': 'Crate 20', 'desc': 'Magical Endurance +5.'},
    'Vessel of Anxiety': {'type': 'Crate 20', 'desc': 'Roll a d6 with your d20 when you use a regular attack, but +2 EP Gained for every action.'},

    # Library Loot (10-20)
    'Scroll of the desperate': {'type': 'Library 10', 'desc': 'Learn Desperation. (If this move is used when anyone is downed/dead, + 1 D6 on your next attack for each downed/dead ally, receive D12 EP on that attack).'},
    'Scroll of swift impacts': {'type': 'Library 11', 'desc': 'Learn Swift Impacts. (Has to be paired with Speedy Attack. If the equipped weapon is Light, flip a coin. For each coin flip success, roll for damage and deal damage to one and the same target. +2 EP for each successful hit).'},
    'Scroll of fencing': {'type': 'Library 12', 'desc': 'Learn Attack Stance. (+4 EP on next successful attack. +1d6 damage on next attack).'},
    'Book of Holding': {'type': 'Library 13', 'desc': 'Holds magical items for you. Can be used as an extra slot to store magical artifacts/equipment. Can be used as a conduit (replaces weapon for mages) to grant + 2 Magical Endurance.'},
    'Scroll of stealth': {'type': 'Library 14', 'desc': 'Learn Speed Attack. (Next attack roll will be boosted by Agility. If paired with Backstab, add d12 damage. +5 EP on success).'},
    'Scroll of the reckless': {'type': 'Library 15', 'desc': 'Learn Double Impact. (2 regular attacks condensed into 1 move, but -1 Agility on the next turn (-1 Agility stacks until you stop using this move). +D6 + 6 EP).'},
    'Predictions': {'type': 'Library 16', 'desc': 'A book with a title scrawled on the front: Predictions. Flip a coin, if successful, learn Visions of the Imminent (if you can). Otherwise, receive Insanity at the start of your next battle.'},
    'The Unseen Boundary': {'type': 'Library 17', 'desc': 'Learn Teleportation.'},
    'Guide to Clearing Exhaustion': {'type': 'Library 18', 'desc': 'Learn Momentary Rest. (Remove 10 EP. -3 Agility in the next battle).'},
    'Black Book': {'type': 'Library 19', 'desc': 'On coinflip success, Replace Level 1 and Level 2 Spells with Harming and Injuring respectively. Automatically place or replace the current curse with Dark Fate. You will still have to choose a curse at level 5. Otherwise, permanently have Insanity throughout the whole run and be still unable to use support spells and Visions of the Imminent will be inaccessible. Can be used as a Conduit to give +5 Magical Endurance when using Black Magic, Harming, Injuring, Tearing or Terror of Souls.'},
    'Emberweaved Grimoire': {'type': 'Library 19', 'desc': 'Learn Ring of Embers, or if Ring of Embers is already learned, learn Concentrated Pyromancy, if Concentrated Pyromancy is already learned, then make this Complex Pyromancy.'},
    'Tome of Ivy': {'type': 'Library 19', 'desc': 'Learn Spontaneous Poisoning. Be able to learn its upgraded version when you reach its level.'},
    'Book of Healing': {'type': 'Library 20', 'desc': 'If mage has a healing spell: receive Book of Healing, add a d6 to your healing spell\'s heal amount after usage of book.'},
    'Tome of Violence': {'type': 'Library 20', 'desc': 'If mage has Hurting, Injuring or Tearing/Terror of Souls: receive Tome of Violence, halve EP gain from the mentioned spells.'},
    'Wishes of Protection': {'type': 'Library 20', 'desc': 'If mage has Simple Protection, Light Shield or Arcane Shield: receive Wishes of Protection, Defense gain +1, -1 EP gain.'},

    # Armor Room Loot (10-20)
    'Reinforced Cloth Robe': {'type': 'Armor 10', 'desc': '+1 Armor, +3 Fire vulnerability. Light.'},
    'Leather Helmet': {'type': 'Armor 11', 'desc': '+2 Armor, can be worn with only other Body armors. Weak to Blunt Damage (+3 if other armor isn\'t already weak to Blunt damage). Head armor.'},
    'Wooden Shield (Armor)': {'type': 'Armor 12', 'desc': 'Plank of hard wood that gives +2 defense. Weak to Blunt damage (+3 damage taken).'},
    'Tough Leather Vest': {'type': 'Armor 13', 'desc': '+3 Armor, if hit with Slashing damage, +1 more defense for that attack. Weak to Blunt Damage (+2 damage). Body Armor. Heavy (-2 Speed, -4 if Mage or Rouge).'},
    'Light Shoulder Plates': {'type': 'Armor 14', 'desc': '+2 Armor, -1 on Attack rolls.'},
    'Metal Shield': {'type': 'Armor 15', 'desc': '+ 5 Armor, weak to Piercing (+3 damage).'},
    'Tough Helmet': {'type': 'Armor 16', 'desc': '+4 Armor, can be worn with other Body Armor. Heavy (-2 Speed, -4 if Mage or Rouge).'},
    'Zweihandler': {'type': 'Armor 17', 'desc': '+8 damage, Heavy Blade, +4 on Attack roll due to length, -1 Speed due to weight.'},
    'Spear': {'type': 'Armor 17', 'desc': '+5 damage, Heavy Spear, +6 on Attack roll. Can use Charge with this weapon equipped. (Charge: Everyone coinflips, if their coinflips are successful, everyone attacks on one enemy).'},
    'Plate Body Armor': {'type': 'Armor 18', 'desc': 'Complete with shoulder pieces. +8 Armor but -4 speed.'},
    'Plate Helmet': {'type': 'Armor 19', 'desc': 'Additional 5 Armor to Plate Armor. -2 Speed.'},
    'Shimmering Sandpaper (Blazing)': {'type': 'Armor 20', 'desc': 'Apply a permanent enhancement to your weapon. Blazing: Attacks can deal Burn II for d4 turns.'},
    'Shimmering Sandpaper (Bludgeoning)': {'type': 'Armor 20', 'desc': 'Apply a permanent enhancement to your weapon. Bludgeoning: Only for Blunt weapons, coinflip to Paralyze enemies for 2 turns.'},
    'Shimmering Sandpaper (Cleaving)': {'type': 'Armor 20', 'desc': 'Apply a permanent enhancement to your weapon. Cleaving: Hard +10 damage to Blades, cause Bleeding for 2 turns on regular attack.'},
    'Black Shield': {'type': 'Armor 20', 'desc': 'Has a little blood on it. +10 defense, HP set to 60 in battle.'},
}

# ==========================================
# 4. LOOT TABLES
# ==========================================
CRATE_LOOT = {
    1: "Dirt/Feces (Throw to Confuse) - Coinflip", 2: "Pebble (Throw for D6 damage)", 3: "D4 Wood pieces",
    4: "D4 Leather straps or D4 Cloth", 5: "D4 Nails (Causes Bleeding)", 6: "D6 String", 7: "Scrap Metal",
    8: "D6 Arrows", 9: "D4 Sticks", 10: "Torch (Reduces EP by 1, inflicts Burn)", 11: "Healing Vial (Heal 10 HP)",
    12: "Cleaver (Light Blade, +5 dmg)", 13: "Shields (Roll d3: Wooden +2, Buckler +1, Standard +4)",
    14: "Reddish-Greyish Powder (Combustive Vial)", 15: "Poison Vial (5 turns of Poison)", 16: "Refreshing Herb (Removes negatives)",
    17: "Ether (Remove 30 EP)", 18: "Healing Potion (Heal 20 HP)", 19: "Ectoplasma Vessel / Large Ether (Coinflip)",
    20: "Charms/Vessels (Roll d4: Lucky, Restorative, Influence, Anxiety)",
}

LIBRARY_LOOT = {
    1: "Nothing", 2: "Nothing", 3: "Nothing", 4: "Nothing", 5: "Nothing", 6: "Nothing", 7: "Nothing", 8: "Nothing", 9: "Nothing",
    10: "Scroll of Desperation (+1d6 per downed ally)", 11: "Scroll of Swift Impacts (Coinflip per hit)", 12: "Scroll of Fencing (Attack Stance: +1d6 dmg)",
    13: "Book of Holding (Extra magical slot)", 14: "Scroll of Stealth (Speed Attack)", 15: "Scroll of Reckless (Double Impact)",
    16: "Predictions (Coinflip: Visions of Imminent)", 17: "The Unseen Boundary (Teleportation)", 18: "Guide to Clearing Exhaustion (Momentary Rest)",
    19: "Black Book / Ember Grimoire / Tome of Ivy", 20: "Mage buff books (Healing/Violence/Protection)",
}

ARMOR_LOOT = {
    1: "Nothing", 2: "Nothing", 3: "Nothing", 4: "Nothing", 5: "Nothing", 6: "Nothing", 7: "Nothing", 8: "Nothing", 9: "Nothing",
    10: "Reinforced Cloth Robe (+1 Armor, Light)", 11: "Leather Helmet (+2 Armor, Head)", 12: "Wooden Shield (+2 Armor, Weak to Blunt)",
    13: "Tough Leather Vest (+3 Armor, Heavy)", 14: "Light Shoulder Plates (+2 Armor, -1 Attack)", 15: "Metal Shield (+5 Armor, Weak to Piercing)",
    16: "Tough Helmet (+4 Armor, Heavy)", 17: "Zweihandler (+8 dmg) / Spear (+5 dmg)", 18: "Plate Body Armor (+8 Armor, -4 Speed)",
    19: "Plate Helmet (+5 Armor, -2 Speed)", 20: "Shimmering Sandpaper (Blazing/Bludgeoning/Cleaving) / Black Shield",
}

# ==========================================
# 5. UI COMPONENTS
# ==========================================
class EnemyCard(BoxLayout):
    def __init__(self, enemy_name, unique_id, stats, **kwargs):
        super().__init__(**kwargs)
        self.orientation = 'vertical'
        self.size_hint_y = None
        self.height = dp(190)
        self.padding = dp(10)
        self.spacing = dp(5)
        self.enemy_name = enemy_name
        self.stats = stats
        self.current_hp = stats['hp']
        self.max_hp = stats['hp']

        top_row = BoxLayout(size_hint_y=None, height=dp(30))
        top_row.add_widget(Label(text=f"{enemy_name} #{unique_id}", bold=True, size_hint_x=0.7))
        self.hp_label = Label(text=f"HP: {self.current_hp}/{self.max_hp}", color=(0, 1, 0, 1), bold=True, size_hint_x=0.3)
        top_row.add_widget(self.hp_label)
        self.add_widget(top_row)

        stats_text = f"DEF: {stats['def']} | DMG: {stats['dmg']}\n{stats['special']}"
        self.add_widget(Label(text=stats_text, font_size=dp(12), halign='left', valign='top', size_hint_y=None, height=dp(35)))

        action_row = BoxLayout(size_hint_y=None, height=dp(35), spacing=dp(5))
        btn_action = Button(text="Roll Action (50/50)", background_color=(0.9, 0.7, 0.2, 1), bold=True)
        btn_action.bind(on_press=self.roll_action)
        self.action_result = Label(text="", bold=True, color=(1, 0.6, 0.2, 1), size_hint_x=0.6)
        action_row.add_widget(btn_action)
        action_row.add_widget(self.action_result)
        self.add_widget(action_row)

        btn_row = BoxLayout(size_hint_y=None, height=dp(40), spacing=dp(5))
        btn_minus5 = Button(text="-5", size_hint_x=None, width=dp(45), background_color=(1, 0.3, 0.3, 1))
        btn_minus5.bind(on_press=lambda x: self.change_hp(-5))
        btn_minus1 = Button(text="-1", size_hint_x=None, width=dp(45), background_color=(1, 0.3, 0.3, 1))
        btn_minus1.bind(on_press=lambda x: self.change_hp(-1))
        btn_plus1 = Button(text="+1", size_hint_x=None, width=dp(45), background_color=(0.3, 1, 0.3, 1))
        btn_plus1.bind(on_press=lambda x: self.change_hp(1))
        btn_plus5 = Button(text="+5", size_hint_x=None, width=dp(45), background_color=(0.3, 1, 0.3, 1))
        btn_plus5.bind(on_press=lambda x: self.change_hp(5))
        self.status_input = TextInput(hint_text="Status", multiline=False, size_hint_y=None, height=dp(35))
        btn_remove = Button(text="X", size_hint_x=None, width=dp(35), background_color=(0.8, 0.1, 0.1, 1))
        btn_remove.bind(on_press=self.remove_self)

        btn_row.add_widget(btn_minus5)
        btn_row.add_widget(btn_minus1)
        btn_row.add_widget(btn_plus1)
        btn_row.add_widget(btn_plus5)
        btn_row.add_widget(self.status_input)
        btn_row.add_widget(btn_remove)
        self.add_widget(btn_row)

    def change_hp(self, amount):
        self.current_hp += amount
        if self.current_hp < 0: self.current_hp = 0
        if self.current_hp > self.max_hp: self.current_hp = self.max_hp
        self.hp_label.text = f"HP: {self.current_hp}/{self.max_hp}"
        if self.current_hp == 0:
            self.hp_label.color = (1, 0, 0, 1)
            self.hp_label.text += " (DEAD)"
        elif self.current_hp <= (self.max_hp / 2):
            self.hp_label.color = (1, 1, 0, 1)
        else:
            self.hp_label.color = (0, 1, 0, 1)

    def roll_action(self, instance):
        flip = random.choice([True, False])
        if flip:
            self.action_result.text = f"Basic: {self.stats['dmg']}"
            self.action_result.color = (0.3, 1, 0.3, 1)
        else:
            if self.stats['special'] and self.stats['special'].strip() != "":
                self.action_result.text = f"Special: {self.stats['special']}"
                self.action_result.color = (1, 0.3, 0.3, 1)
            else:
                self.action_result.text = f"Basic: {self.stats['dmg']}"
                self.action_result.color = (0.3, 1, 0.3, 1)

    def remove_self(self, instance):
        self.parent.remove_widget(self)

# ==========================================
# 6. MAIN APPLICATION
# ==========================================
class DMToolApp(App):
    def build(self):
        self.title = 'T.A.D. Dungeon Master Tool'
        
        main_layout = TabbedPanel(do_default_tab=False)
        main_layout.tab_width = dp(65)
        main_layout.tab_height = dp(40)

        # --- TAB 1: ENCOUNTER ---
        tab_encounter = TabbedPanelItem(text='Encounter')
        layout_encounter = BoxLayout(orientation='vertical', padding=dp(10), spacing=dp(10))
        
        spawn_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.enemy_spinner = Spinner(text='[TL 1] Skeleton', values=sorted(list(ENEMIES.keys())), size_hint_x=0.6)
        self.qty_input = TextInput(text='1', input_filter='int', multiline=False, size_hint_x=0.2)
        btn_spawn = Button(text='Spawn', size_hint_x=0.2, background_color=(0.2, 0.6, 1, 1))
        btn_spawn.bind(on_press=self.spawn_enemy)
        
        spawn_box.add_widget(Label(text="Enemy:", size_hint_x=0.15))
        spawn_box.add_widget(self.enemy_spinner)
        spawn_box.add_widget(Label(text="Qty:", size_hint_x=0.1))
        spawn_box.add_widget(self.qty_input)
        spawn_box.add_widget(btn_spawn)
        layout_encounter.add_widget(spawn_box)

        util_box = BoxLayout(size_hint_y=None, height=dp(40), spacing=dp(10))
        btn_clear = Button(text="Clear Encounter", background_color=(0.8, 0.2, 0.2, 1))
        btn_clear.bind(on_press=self.clear_encounter)
        btn_roll_d20 = Button(text="Roll d20", background_color=(0.6, 0.3, 0.8, 1))
        btn_roll_d20.bind(on_press=self.roll_d20)
        self.dice_result = Label(text="", bold=True, color=(1, 0.8, 0.2, 1))
        
        util_box.add_widget(btn_clear)
        util_box.add_widget(btn_roll_d20)
        util_box.add_widget(self.dice_result)
        layout_encounter.add_widget(util_box)

        self.scroll = ScrollView()
        self.enemy_container = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None)
        self.enemy_container.bind(minimum_height=self.enemy_container.setter('height'))
        self.scroll.add_widget(self.enemy_container)
        layout_encounter.add_widget(self.scroll)
        tab_encounter.add_widget(layout_encounter)

        # --- TAB 2: BESTIARY ---
        tab_bestiary = TabbedPanelItem(text='Bestiary')
        layout_bestiary = BoxLayout(orientation='vertical', padding=dp(10), spacing=dp(10))
        
        search_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.search_input = TextInput(hint_text="Search by name or TL (e.g., 'Spider', 'TL 3')...", multiline=False, font_size=dp(16))
        self.search_input.bind(text=self.on_search)
        search_box.add_widget(self.search_input)
        layout_bestiary.add_widget(search_box)

        self.bestiary_scroll = ScrollView()
        self.bestiary_container = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None)
        self.bestiary_container.bind(minimum_height=self.bestiary_container.setter('height'))
        self.bestiary_scroll.add_widget(self.bestiary_container)
        layout_bestiary.add_widget(self.bestiary_scroll)
        tab_bestiary.add_widget(layout_bestiary)

        # --- TAB 3: ITEM SEARCH ---
        tab_items = TabbedPanelItem(text='Items')
        layout_items = BoxLayout(orientation='vertical', padding=dp(10), spacing=dp(10))
        
        item_search_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.item_search_input = TextInput(hint_text="Search items (e.g., 'Potion', 'Shield', 'Scroll')...", multiline=False, font_size=dp(16))
        self.item_search_input.bind(text=self.on_item_search)
        item_search_box.add_widget(self.item_search_input)
        layout_items.add_widget(item_search_box)

        self.items_scroll = ScrollView()
        self.items_container = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None)
        self.items_container.bind(minimum_height=self.items_container.setter('height'))
        self.items_scroll.add_widget(self.items_container)
        layout_items.add_widget(self.items_scroll)
        tab_items.add_widget(layout_items)

        # --- TAB 4: CURSES ---
        tab_curses = TabbedPanelItem(text='Curses')
        layout_curses = BoxLayout(orientation='vertical', padding=dp(10), spacing=dp(10))
        
        self.curses_scroll = ScrollView()
        self.curses_container = BoxLayout(orientation='vertical', spacing=dp(10), size_hint_y=None)
        self.curses_container.bind(minimum_height=self.curses_container.setter('height'))
        
        for curse_name, curse_desc in CURSES.items():
            card = BoxLayout(orientation='vertical', size_hint_y=None, padding=dp(10), spacing=dp(5))
            card.bind(minimum_height=card.setter('height'))
            
            header = Label(text=curse_name, bold=True, color=(0.8, 0.2, 0.8, 1), size_hint_y=None, height=dp(30), halign='left')
            header.bind(size=header.setter('text_size'))
            card.add_widget(header)
            
            desc = Label(text=curse_desc, size_hint_y=None, halign='left', valign='top')
            desc.bind(width=lambda instance, width: setattr(instance, 'text_size', (width, None)))
            desc.bind(texture_size=lambda instance, size: setattr(instance, 'height', size[1]))
            card.add_widget(desc)
            
            card.add_widget(Label(text="-----------------------------------------------------------------------------------------", size_hint_y=None, height=dp(20), color=(0.5, 0.5, 0.5, 1)))
            self.curses_container.add_widget(card)

        self.curses_scroll.add_widget(self.curses_container)
        layout_curses.add_widget(self.curses_scroll)
        tab_curses.add_widget(layout_curses)

        # --- TAB 5: CRATE LOOT ---
        tab_crate = TabbedPanelItem(text='Crate')
        layout_crate = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        crate_input_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.crate_input = TextInput(hint_text="Enter d20 roll (1-20)", input_filter='int', multiline=False, font_size=dp(18))
        btn_crate = Button(text="Get Crate Loot", size_hint_x=None, width=dp(150), background_color=(0.8, 0.5, 0.2, 1))
        btn_crate.bind(on_press=lambda x: self.get_loot(self.crate_input, CRATE_LOOT, self.crate_result))
        crate_input_box.add_widget(self.crate_input)
        crate_input_box.add_widget(btn_crate)
        
        self.crate_result = Label(text="Enter a number and click Get Loot", font_size=dp(20), halign='center', valign='middle')
        self.crate_result.bind(size=self.crate_result.setter('text_size'))
        
        layout_crate.add_widget(crate_input_box)
        layout_crate.add_widget(self.crate_result)
        tab_crate.add_widget(layout_crate)

        # --- TAB 6: LIBRARY LOOT ---
        tab_lib = TabbedPanelItem(text='Library')
        layout_lib = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        lib_input_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.lib_input = TextInput(hint_text="Enter d20 roll (1-20)", input_filter='int', multiline=False, font_size=dp(18))
        btn_lib = Button(text="Get Library Loot", size_hint_x=None, width=dp(150), background_color=(0.2, 0.5, 0.8, 1))
        btn_lib.bind(on_press=lambda x: self.get_loot(self.lib_input, LIBRARY_LOOT, self.lib_result))
        lib_input_box.add_widget(self.lib_input)
        lib_input_box.add_widget(btn_lib)
        
        self.lib_result = Label(text="Enter a number and click Get Loot", font_size=dp(20), halign='center', valign='middle')
        self.lib_result.bind(size=self.lib_result.setter('text_size'))
        
        layout_lib.add_widget(lib_input_box)
        layout_lib.add_widget(self.lib_result)
        tab_lib.add_widget(layout_lib)

        # --- TAB 7: ARMOR LOOT ---
        tab_armor = TabbedPanelItem(text='Armor')
        layout_armor = BoxLayout(orientation='vertical', padding=dp(20), spacing=dp(20))
        
        armor_input_box = BoxLayout(size_hint_y=None, height=dp(50), spacing=dp(10))
        self.armor_input = TextInput(hint_text="Enter d20 roll (1-20)", input_filter='int', multiline=False, font_size=dp(18))
        btn_armor = Button(text="Get Armor Loot", size_hint_x=None, width=dp(150), background_color=(0.5, 0.5, 0.5, 1))
        btn_armor.bind(on_press=lambda x: self.get_loot(self.armor_input, ARMOR_LOOT, self.armor_result))
        armor_input_box.add_widget(self.armor_input)
        armor_input_box.add_widget(btn_armor)
        
        self.armor_result = Label(text="Enter a number and click Get Loot", font_size=dp(20), halign='center', valign='middle')
        self.armor_result.bind(size=self.armor_result.setter('text_size'))
        
        layout_armor.add_widget(armor_input_box)
        layout_armor.add_widget(self.armor_result)
        tab_armor.add_widget(layout_armor)

        # --- TAB 8: DM NOTES ---
        tab_notes = TabbedPanelItem(text='Notes')
        layout_notes = BoxLayout(orientation='vertical', padding=dp(10), spacing=dp(10))
        self.notes_input = TextInput(
            text="Write your session notes, loot, and secrets here...\n\n[T.A.D. Loot]\n- Crate 12: Cleaver\n- Library 18: Momentary Rest", 
            multiline=True, 
            font_size=dp(16)
        )
        layout_notes.add_widget(self.notes_input)
        tab_notes.add_widget(layout_notes)

        # Add all tabs
        main_layout.add_widget(tab_encounter)
        main_layout.add_widget(tab_bestiary)
        main_layout.add_widget(tab_items)
        main_layout.add_widget(tab_curses)
        main_layout.add_widget(tab_crate)
        main_layout.add_widget(tab_lib)
        main_layout.add_widget(tab_armor)
        main_layout.add_widget(tab_notes)
        
        # Initial populate of Bestiary and Items
        self.on_search(None, "")
        self.on_item_search(None, "")

        return main_layout

    # --- UTILITY FUNCTIONS ---
    def spawn_enemy(self, instance):
        enemy_key = self.enemy_spinner.text
        stats = ENEMIES[enemy_key]
        
        try:
            qty = int(self.qty_input.text)
        except ValueError:
            qty = 1
            
        for _ in range(qty):
            existing_count = sum(1 for child in self.enemy_container.children if hasattr(child, 'enemy_name') and child.enemy_name == enemy_key)
            unique_id = existing_count + 1
            card = EnemyCard(enemy_key, unique_id, stats)
            self.enemy_container.add_widget(card)

    def clear_encounter(self, instance):
        self.enemy_container.clear_widgets()

    def roll_d20(self, instance):
        roll = random.randint(1, 20)
        self.dice_result.text = f"Rolled: {roll}"

    def get_loot(self, input_widget, table, label_widget):
        try:
            roll = int(input_widget.text)
            if 1 <= roll <= 20:
                result = table.get(roll, "Nothing")
                label_widget.text = f"Rolled {roll}:\n{result}"
            else:
                label_widget.text = "Please enter a number between 1 and 20."
        except ValueError:
            label_widget.text = "Please enter a valid number."

    def on_search(self, instance, value):
        self.bestiary_container.clear_widgets()
        query = value.lower()
        
        for name, data in BESTIARY.items():
            if query in name.lower() or query in str(data['tl']):
                card = BoxLayout(orientation='vertical', size_hint_y=None, padding=dp(10), spacing=dp(5))
                card.bind(minimum_height=card.setter('height'))
                
                header = Label(text=f"[TL {data['tl']}] {name}", bold=True, color=(1, 0.8, 0.2, 1), size_hint_y=None, height=dp(30), halign='left')
                header.bind(size=header.setter('text_size'))
                card.add_widget(header)
                
                stats = Label(text=f"HP: {data['hp']} | DEF: {data['def']} | DMG: {data['dmg']}", color=(0.3, 1, 0.3, 1), size_hint_y=None, height=dp(25), halign='left')
                stats.bind(size=stats.setter('text_size'))
                card.add_widget(stats)
                
                desc = Label(text=data['desc'], size_hint_y=None, halign='left', valign='top')
                desc.bind(width=lambda instance, width: setattr(instance, 'text_size', (width, None)))
                desc.bind(texture_size=lambda instance, size: setattr(instance, 'height', size[1]))
                card.add_widget(desc)
                
                card.add_widget(Label(text="-----------------------------------------------------------------------------------------", size_hint_y=None, height=dp(20), color=(0.5, 0.5, 0.5, 1)))
                
                self.bestiary_container.add_widget(card)

    def on_item_search(self, instance, value):
        self.items_container.clear_widgets()
        query = value.lower()
        
        for name, data in ITEMS.items():
            if query in name.lower() or query in data['type'].lower():
                card = BoxLayout(orientation='vertical', size_hint_y=None, padding=dp(10), spacing=dp(5))
                card.bind(minimum_height=card.setter('height'))
                
                header = Label(text=f"{name} ({data['type']})", bold=True, color=(0.4, 0.8, 1, 1), size_hint_y=None, height=dp(30), halign='left')
                header.bind(size=header.setter('text_size'))
                card.add_widget(header)
                
                desc = Label(text=data['desc'], size_hint_y=None, halign='left', valign='top')
                desc.bind(width=lambda instance, width: setattr(instance, 'text_size', (width, None)))
                desc.bind(texture_size=lambda instance, size: setattr(instance, 'height', size[1]))
                card.add_widget(desc)
                
                card.add_widget(Label(text="-----------------------------------------------------------------------------------------", size_hint_y=None, height=dp(20), color=(0.5, 0.5, 0.5, 1)))
                
                self.items_container.add_widget(card)

if __name__ == '__main__':
    DMToolApp().run()