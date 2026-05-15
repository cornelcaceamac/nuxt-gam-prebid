import type { AdSlotKey } from '~/config/adSlots'

type WinningSource = 'prebid' | 'adx' | 'direct' | null

type RefreshSlotData = {
  slotKey: AdSlotKey
  divId: string
  slot: any
  element: HTMLElement
  winningSource: WinningSource
  timer: number | null
  lastRefreshTime: number | null
}

const REFRESH_INTERVAL = 30_000
const VIEWABILITY_THRESHOLD = 0.3
const ADX_ORDER_ID = 206916831

const slots = new Map<string, RefreshSlotData>()

let observer: IntersectionObserver | null = null
let listenersInitialized = false

function getWinningSource(event: any): WinningSource {
  const slot = event.slot

  const hbBidder = slot.getTargeting('hb_bidder')
  const hbPb = slot.getTargeting('hb_pb')
  const hbAdid = slot.getTargeting('hb_adid')

  const hasPrebidTargeting =
    hbBidder?.length > 0 || hbPb?.length > 0 || hbAdid?.length > 0

  if (hasPrebidTargeting) {
    return 'prebid'
  }

  const campaignId = Number(event.campaignId)

  if (campaignId === ADX_ORDER_ID) {
    return 'adx'
  }

  return 'direct'
}

function ensureObserver() {
  if (observer || !import.meta.client) return

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const divId = entry.target.id
        const slotData = slots.get(divId)

        if (!slotData) return

        if (entry.isIntersecting) {
          startTimer(divId)
        } else {
          clearTimer(divId)
        }
      })
    },
    {
      threshold: VIEWABILITY_THRESHOLD
    }
  )
}

function startTimer(divId: string) {
  const slotData = slots.get(divId)

  if (!slotData || slotData.timer) return

  slotData.timer = window.setTimeout(() => {
    handleRefresh(divId)
  }, REFRESH_INTERVAL)
}

function clearTimer(divId: string) {
  const slotData = slots.get(divId)

  if (!slotData || !slotData.timer) return

  window.clearTimeout(slotData.timer)
  slotData.timer = null
}

function isElementInViewport(element: HTMLElement) {
  const rect = element.getBoundingClientRect()

  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight

  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth

  const visibleHeight =
    Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0)

  const visibleWidth =
    Math.min(rect.right, viewportWidth) - Math.max(rect.left, 0)

  if (visibleHeight <= 0 || visibleWidth <= 0) return false

  const elementArea = rect.width * rect.height
  const visibleArea = visibleHeight * visibleWidth

  return visibleArea / elementArea >= VIEWABILITY_THRESHOLD
}

function handleRefresh(divId: string) {
  const slotData = slots.get(divId)

  if (!slotData) return

  slotData.timer = null

  if (
    slotData.winningSource !== 'prebid' &&
    slotData.winningSource !== 'adx'
  ) {
    console.log(
      '[AdRefresh] skip refresh:',
      divId,
      'winning source:',
      slotData.winningSource
    )

    return
  }

  console.log(
    '[AdRefresh] refreshing:',
    divId,
    'winning source:',
    slotData.winningSource
  )

  slotData.lastRefreshTime = Date.now()
  slotData.winningSource = null

  const { refreshSlot } = useGam()

  refreshSlot(slotData.slotKey)

  if (isElementInViewport(slotData.element)) {
    startTimer(divId)
  }
}

function ensureGamListeners() {
  if (listenersInitialized || !import.meta.client) return

  window.googletag = window.googletag || { cmd: [] }

  window.googletag.cmd.push(() => {
    window.googletag.pubads().addEventListener('slotRenderEnded', (event: any) => {
      const divId = event.slot.getSlotElementId()
      const slotData = slots.get(divId)

      if (!slotData) return

      slotData.winningSource = getWinningSource(event)

      console.log('[AdRefresh] slot rendered:', {
        divId,
        winningSource: slotData.winningSource,
        campaignId: event.campaignId,
        lineItemId: event.lineItemId
      })
    })
  })

  listenersInitialized = true
}

export function useAdRefreshController() {
  function registerSlot(params: {
    slotKey: AdSlotKey
    divId: string
    slot: any
    element: HTMLElement
  }) {
    ensureObserver()
    ensureGamListeners()

    slots.set(params.divId, {
      slotKey: params.slotKey,
      divId: params.divId,
      slot: params.slot,
      element: params.element,
      winningSource: null,
      timer: null,
      lastRefreshTime: null
    })

    observer?.observe(params.element)

    console.log('[AdRefresh] registered slot:', params.divId)
  }

  function unregisterSlot(divId: string) {
    const slotData = slots.get(divId)

    if (!slotData) return

    clearTimer(divId)

    observer?.unobserve(slotData.element)

    slots.delete(divId)

    console.log('[AdRefresh] unregistered slot:', divId)
  }

  return {
    registerSlot,
    unregisterSlot
  }
}