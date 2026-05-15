import type { AdSlotConfig } from '~/config/adSlots'

type ExternalPrebidSlot = Pick<
  AdSlotConfig,
  'divId' | 'adUnitPath' | 'placementKey' | 'pageType' | 'sizes'
>

function waitForExternalPrebidWrapper(timeoutMs = 5000): Promise<void> {
  if (!import.meta.client) {
    return Promise.reject(new Error('External Prebid wrapper is client-only'))
  }

  if (window.ExternalPrebidWrapper) {
    return Promise.resolve()
  }

  if (window.__EXTERNAL_PREBID_WRAPPER_LOADING__) {
    return window.__EXTERNAL_PREBID_WRAPPER_LOADING__
  }

  return new Promise((resolve, reject) => {
    const startedAt = Date.now()

    const interval = window.setInterval(() => {
      if (window.ExternalPrebidWrapper) {
        window.clearInterval(interval)
        resolve()
        return
      }

      if (Date.now() - startedAt > timeoutMs) {
        window.clearInterval(interval)
        reject(new Error('[ExternalPrebidWrapper] timeout'))
      }
    }, 50)
  })
}

export function useExternalPrebidWrapper() {
  async function requestBidsForSlots(slots: ExternalPrebidSlot[]) {
    try {
      await waitForExternalPrebidWrapper()

      if (!window.ExternalPrebidWrapper) {
        throw new Error('[ExternalPrebidWrapper] API unavailable')
      }

      return await window.ExternalPrebidWrapper.requestBidsForSlots(slots, {
        cmpTimeout: 3500,
        auctionTimeout: 2000
      })
    } catch (error) {
      console.warn('[ExternalPrebidWrapper] fallback GAM-only', error)

      return {
        nonPersonalizedAds: 1,
        slotIds: slots.map((slot) => slot.divId),
        error
      }
    }
  }

  async function requestBidsForSlot(slot: ExternalPrebidSlot) {
    return requestBidsForSlots([slot])
  }

  function removeSlots(slotIds: string[]) {
    if (!import.meta.client) return
    window.ExternalPrebidWrapper?.removeSlots(slotIds)
  }

  function removeSlot(slotId: string) {
    removeSlots([slotId])
  }

  return {
    requestBidsForSlots,
    requestBidsForSlot,
    removeSlots,
    removeSlot
  }
}