const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

export const documentTypes = [
  {
    id: 'financial',
    name: 'Financial',
    shortName: 'FIN',
    color: '#d6b968',
    image: assetUrl('documents/financial.webp'),
  },
  {
    id: 'pmcPersonnel',
    name: 'PMC Personnel',
    shortName: 'PMC',
    color: '#9a8772',
    image: assetUrl('documents/pmc-personnel.webp'),
  },
  {
    id: 'project',
    name: 'Project',
    shortName: 'PRJ',
    color: '#91a97e',
    image: assetUrl('documents/project.webp'),
  },
  {
    id: 'blueprintsTechnical',
    name: 'Blueprints & Technical',
    shortName: 'B&T',
    color: '#739a9d',
    image: assetUrl('documents/blueprints-technical.webp'),
  },
  {
    id: 'test',
    name: 'Test',
    shortName: 'TST',
    color: '#a78d73',
    image: assetUrl('documents/test.webp'),
  },
  {
    id: 'user',
    name: 'User',
    shortName: 'USR',
    color: '#b0a78c',
    image: assetUrl('documents/user.webp'),
  },
  {
    id: 'medical',
    name: 'Medical',
    shortName: 'MED',
    color: '#9c7b78',
    image: assetUrl('documents/medical.webp'),
  },
  {
    id: 'technical',
    name: 'Technical',
    shortName: 'TEC',
    color: '#778e91',
    image: assetUrl('documents/technical.webp'),
  },
] as const

export type DocumentTypeId = (typeof documentTypes)[number]['id']
export type DocumentInventory = Record<DocumentTypeId, number>
export type DocumentCosts = Partial<DocumentInventory>

export interface RewardItem {
  id: string
  name: string
  category: string
  code: string
  description: string
  image: string
  costs: DocumentCosts
}

export interface BattlepassPage {
  number: number
  title: string
  requiredPreviousClaims: number
  items: RewardItem[]
}

interface RewardSeed extends Omit<RewardItem, 'id' | 'description'> {}

function reward(
  name: string,
  category: string,
  code: string,
  image: string,
  costs: DocumentCosts,
): RewardSeed {
  return { name, category, code, image: assetUrl(`rewards/${image}.webp`), costs }
}

const rewardPages: RewardSeed[][] = [
  [
    reward('Marked Dogtag', 'Dogtag', 'DT', 'page-01-dogtag', { financial: 1 }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-01-tarcoin', {
      project: 2,
      blueprintsTechnical: 1,
    }),
    reward('BURN Poster', 'Poster', 'BP', 'page-01-burn-poster', { test: 2, user: 1 }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-01-gear-crate', {
      blueprintsTechnical: 2,
      financial: 1,
    }),
    reward('Black Wood Ceiling', 'Hideout customization', 'HC', 'page-01-black-wood-ceiling', {
      user: 2,
      project: 2,
      test: 1,
    }),
  ],
  [
    reward('Gentex Ops-Core SOTR Respirator', 'Trade offer', 'SOTR', 'page-02-respirator', {
      medical: 2,
      blueprintsTechnical: 2,
    }),
    reward('Red Hawaii', 'Tactical clothing', 'RH', 'page-02-red-hawaii', {
      project: 3,
      financial: 3,
      medical: 1,
    }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-02-gear-crate', {
      test: 3,
    }),
    reward('Scorpion Target', 'Hideout customization', 'ST', 'page-02-scorpion-target', {
      user: 1,
      pmcPersonnel: 1,
      test: 1,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-02-tarcoin', { user: 2, project: 1 }),
  ],
  [
    reward('Mystery Ranch NICE Frame Load Sling', 'Trade offer', 'MR', 'page-03-load-sling', {
      user: 2,
      pmcPersonnel: 1,
      test: 1,
    }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-03-gear-crate', {
      pmcPersonnel: 2,
      medical: 2,
      user: 1,
    }),
    reward('Black Herringbone', 'Hideout customization', 'BH', 'page-03-black-herringbone', {
      medical: 2,
      blueprintsTechnical: 2,
      test: 2,
      technical: 1,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-03-tarcoin', {
      project: 2,
      financial: 2,
      user: 1,
    }),
    reward('Heart', 'Mannequin pose', 'HT', 'page-03-heart', {
      medical: 2,
      pmcPersonnel: 1,
      financial: 1,
    }),
  ],
  [
    reward('Marked Dogtag', 'Dogtag', 'DT', 'page-04-dogtag', {
      project: 2,
      blueprintsTechnical: 2,
      user: 1,
    }),
    reward('Microtech Jagdkommando Knife', 'Melee weapon', 'MJK', 'page-04-knife', {
      user: 4,
      blueprintsTechnical: 3,
      financial: 2,
      pmcPersonnel: 1,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-04-tarcoin', {
      technical: 3,
      medical: 2,
    }),
    reward('Beware the Bear Poster', 'Poster', 'BB', 'page-04-bear-poster', {
      test: 2,
      medical: 2,
      user: 1,
    }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-04-gear-crate', {
      blueprintsTechnical: 2,
      medical: 2,
      pmcPersonnel: 1,
    }),
  ],
  [
    reward('Orange Hawaii', 'Tactical clothing', 'OH', 'page-05-orange-hawaii', {
      financial: 3,
      technical: 2,
      pmcPersonnel: 2,
      blueprintsTechnical: 2,
      test: 1,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-05-tarcoin', {
      blueprintsTechnical: 4,
      financial: 1,
      technical: 1,
      user: 1,
    }),
    reward('Black Division Target', 'Hideout customization', 'BD', 'page-05-division-target', {
      pmcPersonnel: 2,
      medical: 2,
      user: 1,
    }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-05-gear-crate', {
      test: 3,
      technical: 2,
      pmcPersonnel: 1,
    }),
    reward(
      'Ferro Concepts FCPC V5 Plate Carrier (Black Division)',
      'Trade offer',
      'FCPC',
      'page-05-plate-carrier',
      { project: 3, test: 2, user: 2 },
    ),
  ],
  [
    reward('Knyazev', 'PMC face', 'KNY', 'page-06-knyazev', {
      pmcPersonnel: 4,
      technical: 4,
      medical: 3,
      test: 2,
    }),
    reward("O'Connor", 'PMC face', 'OCO', 'page-06-oconnor', {
      user: 4,
      blueprintsTechnical: 3,
      pmcPersonnel: 3,
      technical: 2,
    }),
    reward('HOWA Type 20 5.56x45 Assault Rifle', 'Trade offer', 'H20', 'page-06-howa', {
      medical: 6,
      project: 2,
      pmcPersonnel: 2,
      user: 1,
    }),
  ],
  [
    reward('Marked Dogtag', 'Dogtag', 'DT', 'page-07-dogtag', {
      financial: 5,
      technical: 3,
      test: 2,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-07-tarcoin', {
      project: 4,
      test: 3,
      medical: 2,
    }),
    reward('Scorpion Upper', 'Tactical clothing', 'SU', 'page-07-scorpion-upper', {
      test: 5,
      financial: 3,
      blueprintsTechnical: 3,
      technical: 2,
    }),
    reward('Scorpion Lower', 'Tactical clothing', 'SL', 'page-07-scorpion-lower', {
      test: 5,
      pmcPersonnel: 3,
      user: 3,
      project: 2,
    }),
  ],
  [
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-08-gear-crate', {
      blueprintsTechnical: 2,
      test: 2,
      financial: 2,
    }),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-08-tarcoin', {
      technical: 5,
      financial: 4,
      project: 4,
      medical: 1,
    }),
    reward('White Accent Walls', 'Hideout customization', 'WA', 'page-08-white-walls', {
      financial: 6,
      pmcPersonnel: 3,
      technical: 2,
      user: 2,
    }),
    reward('Arch', 'Mannequin pose', 'AR', 'page-08-arch', {
      project: 3,
      medical: 2,
      test: 1,
    }),
    reward('Dome', 'Mannequin pose', 'DM', 'page-08-dome', {
      pmcPersonnel: 1,
      blueprintsTechnical: 2,
      project: 1,
    }),
  ],
  [
    reward(
      'Spiritus Systems LV-119 Plate Carrier (Black Division V2)',
      'Trade offer',
      'LV',
      'page-09-plate-carrier',
      { medical: 4, project: 4, blueprintsTechnical: 2, test: 2 },
    ),
    reward('TarCoins (50)', 'Currency', 'TC', 'page-09-tarcoin', {
      blueprintsTechnical: 3,
      pmcPersonnel: 2,
      technical: 1,
    }),
    reward(
      'Tasmanian Tiger Modular Pack 45 Plus (MultiCam Black)',
      'Trade offer',
      'TT',
      'page-09-modular-pack',
      { medical: 5, financial: 2, project: 2 },
    ),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-09-gear-crate', {
      pmcPersonnel: 2,
      financial: 2,
      blueprintsTechnical: 1,
    }),
    reward('Server Room', 'Main menu background', 'SR', 'page-09-server-room', {
      technical: 6,
      pmcPersonnel: 4,
      project: 4,
      user: 2,
      blueprintsTechnical: 2,
    }),
  ],
  [
    reward('Anton', 'PMC voice', 'ANT', 'page-10-anton', {
      pmcPersonnel: 6,
      technical: 5,
      user: 5,
      medical: 2,
      financial: 2,
    }),
    reward('Garrett', 'PMC voice', 'GAR', 'page-10-garrett', {
      technical: 6,
      blueprintsTechnical: 5,
      financial: 5,
      user: 2,
      project: 2,
    }),
    reward('Black Division Gear Crate', 'Reward loot container', 'GC', 'page-10-gear-crate', {
      test: 3,
      project: 3,
      technical: 1,
    }),
    reward('TarCoins (100)', 'Currency', 'TC', 'page-10-tarcoin', {
      technical: 5,
      pmcPersonnel: 4,
      financial: 2,
      test: 2,
    }),
  ],
  [
    reward('Marked Dogtag', 'Dogtag', 'DT', 'page-11-dogtag', {
      blueprintsTechnical: 4,
      technical: 3,
      project: 2,
      financial: 2,
    }),
    reward('TarCoins (150)', 'Currency', 'TC', 'page-11-tarcoin', {
      pmcPersonnel: 5,
      project: 5,
      blueprintsTechnical: 3,
      technical: 3,
    }),
    reward('Knyazev (After Battle)', 'PMC face', 'KNY', 'page-11-knyazev', {
      technical: 5,
      user: 5,
      pmcPersonnel: 3,
      project: 3,
      medical: 3,
    }),
    reward("O'Connor (After Battle)", 'PMC face', 'OCO', 'page-11-oconnor', {
      project: 5,
      technical: 5,
      test: 3,
      user: 3,
      medical: 3,
    }),
  ],
  [
    reward(
      'Norinco QBZ-191 5.8x42 Assault Rifle',
      'Trade offer',
      'QBZ',
      'page-12-norinco',
      { test: 7, medical: 6, financial: 6, user: 5, project: 5 },
    ),
    reward('Nocturnal Upper', 'Tactical clothing', 'NU', 'page-12-nocturnal-upper', {
      pmcPersonnel: 6,
      user: 5,
      medical: 5,
      financial: 4,
      technical: 3,
      blueprintsTechnical: 1,
      test: 1,
    }),
    reward('Nocturnal Lower', 'Tactical clothing', 'NL', 'page-12-nocturnal-lower', {
      user: 6,
      technical: 5,
      blueprintsTechnical: 5,
      pmcPersonnel: 4,
      medical: 3,
    }),
  ],
]

const pageRequirements = [0, 4, 4, 4, 4, 4, 2, 3, 4, 4, 3, 3]

export const battlepassPages: BattlepassPage[] = rewardPages.map((items, pageIndex) => ({
  number: pageIndex + 1,
  title: `Rewards ${pageIndex + 1}`,
  requiredPreviousClaims: pageRequirements[pageIndex],
  items: items.map((item, itemIndex) => ({
    ...item,
    id: `page-${pageIndex + 1}-reward-${itemIndex + 1}`,
    description: `${item.name} is a Season 1: KORD BREACH battlepass reward.`,
  })),
}))

export function createDocumentInventory(amount: number): DocumentInventory {
  return Object.fromEntries(documentTypes.map((document) => [document.id, amount])) as DocumentInventory
}
