export const GUIDE_CATEGORIES = [
  'All',
  'Progression',
  'Armies',
  'Heroes',
  'Clans',
  'Wars',
  'Capital'
]

export const CLASH_GUIDES = [
  {
    id: 'town-hall-progression',
    category: 'Progression',
    title: 'Town Hall progression',
    summary: 'Learn how Town Hall upgrades shape Home Village progression, and how to choose a useful next step.',
    sections: [
      {
        heading: 'What a Town Hall upgrade changes',
        body: 'Your Town Hall is the main progression milestone for the Home Village. Advancing it can unlock new buildings, troops, defenses, or upgrade levels, but existing buildings and units do not automatically advance with it. The exact unlocks and maximum levels depend on the current game version, so use the in-game upgrade screen as the source of truth for your account.'
      },
      {
        heading: 'Plan an upgrade path',
        body: 'Pick a goal that matches how you play. If you enjoy attacking, consider the troops, spells, Army Camps, and Laboratory upgrades that support your regular army. If you are focusing on defense, plan around the defenses and traps you rely on. Builders work on construction, while research progresses separately in the Laboratory, so planning both helps avoid idle time.'
      },
      {
        heading: 'Before moving up',
        body: 'Review your most-used army, heroes, key defenses, storage capacity, and available builders. You do not have to max every item before upgrading; decide whether you prefer a slower, more complete base or reaching new content sooner. Keep a short priority list, and check the game for current costs, timers, and level limits.'
      }
    ],
    keywords: 'town hall upgrade unlock levels laboratory builder home village'
  },
  {
    id: 'villages-and-resources',
    category: 'Progression',
    title: 'Villages and resources',
    summary: 'A quick orientation to the different village areas and the resources used to develop them.',
    sections: [
      {
        heading: 'Three places to progress',
        body: 'The Home Village is the main base for building, collecting resources, and multiplayer attacks. The Builder Base is a separate village with its own progression and versus-style battles. The Clan Capital is a cooperative area developed with clanmates. Progress and choices in one area do not replace the planning needed in the others.'
      },
      {
        heading: 'Know what you are spending',
        body: 'Gold, Elixir, and Dark Elixir are used for different upgrades and actions, with exact costs depending on the item and level. Gems and Magic Items offer other ways to speed up or support progression. Check the upgrade screen before spending, especially when you are saving for a specific building, research project, or army improvement.'
      },
      {
        heading: 'A simple resource routine',
        body: 'Collect resources regularly, keep collectors and storages in mind, and avoid letting builders sit idle when you have a clear next upgrade. If a storage is close to its limit, start an upgrade or spend resources before collecting a large reward. The best routine is one that fits how often you play.'
      }
    ],
    keywords: 'home village builder base clan capital gold elixir dark elixir gems resources'
  },
  {
    id: 'army-building',
    category: 'Armies',
    title: 'Building an army',
    summary: 'Understand army roles, make a plan for the target base, and improve your composition through practice.',
    sections: [
      {
        heading: 'Give each part of the army a role',
        body: 'A reliable army usually has a way to start the attack, remove or distract important defenses, and guide the main force toward its objective. Durable units can absorb damage, damage dealers can remove buildings, and support units or spells can keep the push moving. The exact mix depends on the target and the troops available to your account.'
      },
      {
        heading: 'Plan the route before choosing troops',
        body: 'Look for a good entry point, identify how you will make a funnel, and decide where the main force should travel. Think about threats such as splash damage, traps, and defenses that can target air or ground units. Then choose spells, siege support, and hero equipment that help solve the problems you expect to face.'
      },
      {
        heading: 'Practice, then change one thing',
        body: 'Use friendly challenges or practice opportunities to see how the army behaves. If troops split away from the target, improve the funnel; if they stop under heavy fire, adjust the entry or support. Change one part at a time so you can tell what helped. Confirm housing space and available options in the in-game Army screen.'
      }
    ],
    keywords: 'troops spells siege machine housing capacity attack strategy'
  },
  {
    id: 'heroes-equipment',
    category: 'Heroes',
    title: 'Heroes and equipment',
    summary: 'Learn how hero equipment affects a hero’s role, and how to choose a setup for your army.',
    sections: [
      {
        heading: 'Equipment changes a hero’s options',
        body: 'Hero equipment provides abilities that shape how a hero contributes during an attack. Depending on the equipment, a setup may emphasize damage, survivability, or support for nearby troops. This makes equipment part of the army plan rather than just a cosmetic choice.'
      },
      {
        heading: 'Match the setup to the job',
        body: 'First decide what you need the hero to do: lead an entry, support a group, clear a section, or help secure the end of an attack. Choose equipment that supports that job and works with the rest of the army. A popular setup is not automatically best for every base or strategy.'
      },
      {
        heading: 'Upgrade with a plan',
        body: 'Compare the in-game descriptions, levels, and upgrade costs before spending ores or other resources. Focus on equipment you actually use, and test combinations in friendly challenges when possible. Game balance changes, so revisit your choices if an update changes an ability or your preferred army.'
      }
    ],
    keywords: 'hero equipment abilities barbarian king archer queen grand warden royal champion'
  },
  {
    id: 'clan-basics',
    category: 'Clans',
    title: 'Making the most of a clan',
    summary: 'Learn what clans offer, how to find one that suits you, and ways to be a dependable teammate.',
    sections: [
      {
        heading: 'What a clan is for',
        body: 'A clan is a group of players who can coordinate, share troops through donations, and participate in clan activities. Depending on the clan and the current game, members may also take part in Clan Wars, Clan War Leagues, Clan Games, and Clan Capital progression.'
      },
      {
        heading: 'Find a good fit',
        body: 'Look for a clan whose activity, language, and expectations suit you. Read its description and labels, check its entry requirements, and ask about war participation or donation expectations if they are unclear. A clan that matches your schedule is often a better fit than one chosen only for its level or points.'
      },
      {
        heading: 'Help the group work well',
        body: 'Read clan mail and pinned instructions, make donation requests specific, and communicate when you cannot take part in an event. In wars, follow the clan’s target plan. In shared events, check the current rules in-game so you know what participation is expected.'
      }
    ],
    keywords: 'clan donations recruitment clan games activity'
  },
  {
    id: 'war-planning',
    category: 'Wars',
    title: 'Planning Clan War attacks',
    summary: 'Prepare a target, coordinate with your clan, and learn from each attack.',
    sections: [
      {
        heading: 'Read the map and agree on a target',
        body: 'Look at the opponent’s layout, Town Hall position, defensive coverage, and likely trap locations. Decide how the attack will enter, where it should move next, and what the main objective is. Coordinate with clanmates before attacking so the roster does not leave important bases uncovered or duplicate a plan unnecessarily.'
      },
      {
        heading: 'Use a fallback plan',
        body: 'An attack can go differently from the plan once troops move or traps trigger. Know which nearby target or cleanup task makes sense if the first plan changes. For a missed attack, prioritize the clan’s current instructions instead of assuming every base should be hit in numerical order.'
      },
      {
        heading: 'Review the result',
        body: 'After the battle, note what worked and what surprised you: pathing, timing, spell placement, or an unexpected defense. Share useful observations with the clan. The goal is not only to judge the result, but to make the next plan more informed.'
      }
    ],
    keywords: 'clan war war league cwl attacks scout target plan'
  },
  {
    id: 'clan-war-leagues',
    category: 'Wars',
    title: 'Clan War Leagues',
    summary: 'Clan War Leagues are a separate competitive war format with a schedule and roster to manage.',
    sections: [
      {
        heading: 'How to approach the league',
        body: 'CWL uses a sequence of league battles rather than one regular Clan War. The clan chooses and manages its participating roster, then attacks opposing clans according to the active round. Check the in-game league screen for the current schedule, group, rules, and available roster options.'
      },
      {
        heading: 'Coordinate participation',
        body: 'Before the league begins, agree on who is available and how the clan will assign targets. Keep communication clear when someone cannot attack, and make sure members know where to find the clan’s plan. A simple assignment and reminder system can prevent missed attacks.'
      },
      {
        heading: 'Use league medals deliberately',
        body: 'League performance can award medals used in the League Shop. Consider saving them for a goal you care about, and compare the current shop options in-game before spending. Rewards and shop contents can change, so the game is the authoritative reference.'
      }
    ],
    keywords: 'CWL league medals roster rounds war schedule'
  },
  {
    id: 'clan-capital',
    category: 'Capital',
    title: 'Clan Capital and Raid Weekends',
    summary: 'Discover how clans develop Capital districts together and coordinate Raid Weekend attacks.',
    sections: [
      {
        heading: 'Build the Capital together',
        body: 'The Clan Capital is a shared progression area made up of districts. Clanmates contribute Capital Gold toward eligible upgrades, helping the group develop its defenses and buildings. The Capital view shows available upgrades and contribution opportunities; check it in-game for current requirements and costs.'
      },
      {
        heading: 'Raid Weekend basics',
        body: 'During Raid Weekend, clan members attack enemy Capital districts as a team. Damage and district progress can carry between attacks, so coordination and choosing a useful next target matter. Review the current raid map, remaining defenses, and clan plan before using an attack.'
      },
      {
        heading: 'Understand the rewards',
        body: 'Raid activity can provide Capital Gold and Raid Medals, which have different uses. Capital Gold contributes to Capital upgrades; Raid Medals can be spent through the in-game Trader. Exact reward rules and shop options may change, so check the current game screens.'
      }
    ],
    keywords: 'capital district raid weekend capital gold raid medals'
  },
  {
    id: 'resources-magic-items',
    category: 'Progression',
    title: 'Resources and Magic Items',
    summary: 'Know the role of your resources and use one-time items when they advance a clear goal.',
    sections: [
      {
        heading: 'Resources have different uses',
        body: 'Gold, Elixir, and Dark Elixir support different parts of village progression, from construction to training and research. The cost and resource type depend on the specific building, unit, or upgrade. Check the item’s in-game information before collecting rewards or committing resources.'
      },
      {
        heading: 'What Magic Items do',
        body: 'Magic Items provide a specific one-time effect, such as completing or speeding up eligible upgrades, boosting activity, or providing resources. Each item has its own restrictions and may only work on certain targets. Read its description and confirm the eligible upgrade before using it.'
      },
      {
        heading: 'Avoid wasting value',
        body: 'Before using a Book, Potion, Rune, or other item, check whether you have a suitable builder, research project, or storage space ready. If an item is close to its storage limit or expiry, plan around the game’s current rules. Save items for goals that would otherwise take meaningful time or resources.'
      }
    ],
    keywords: 'gold elixir dark elixir gems magic items books potions resources'
  }
]
