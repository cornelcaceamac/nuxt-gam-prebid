export type GamSize = [number, number]

export type AdSlotConfig = {
  divId: string
  adUnitPath: string
  placementKey: string
  pageType: string
  sizes: GamSize[]
}

export const AD_SLOTS = {
  box1: {
    divId: 'div-gpt-ad-1647852561095-0',
    adUnitPath: '/7641437/Test_Cornel/box_1',
    placementKey: 'box_1',
    pageType: 'demo',
    sizes: [
      [300, 250],
      [728, 90],
      [970, 250],
      [300, 600]
    ]
  },

  box2: {
    divId: 'div-gpt-ad-1647852530704-0',
    adUnitPath: '/7641437/Test_Cornel/box_2',
    placementKey: 'box_2',
    pageType: 'demo',
    sizes: [
      [970, 250],
      [300, 600],
      [300, 250],
      [728, 90]
    ]
  }
} satisfies Record<string, AdSlotConfig>

export type AdSlotKey = keyof typeof AD_SLOTS