import { AD_SLOTS, type AdSlotKey } from '~/config/adSlots'

function getGoogletag() {
  if (!import.meta.client) return null

  window.googletag = window.googletag || { cmd: [] }
  window.__GAM_DEFINED_SLOTS__ = window.__GAM_DEFINED_SLOTS__ || {}

  return window.googletag
}

export function useGam() {
  const { requestBidsForSlot, removeSlot } = useExternalPrebidWrapper()

  function defineAndDisplaySlot(slotKey: AdSlotKey) {
    const googletag = getGoogletag()

    if (!googletag) {
      return Promise.resolve(null)
    }

    const config = AD_SLOTS[slotKey]

    return new Promise<any | null>((resolve) => {
      googletag.cmd.push(() => {
        const existingSlot = window.__GAM_DEFINED_SLOTS__?.[config.divId]

        if (existingSlot) {
          requestBidsForSlot({
            divId: config.divId,
            adUnitPath: config.adUnitPath,
            placementKey: config.placementKey,
            pageType: config.pageType,
            sizes: config.sizes
          }).then(({ nonPersonalizedAds }) => {
            googletag.cmd.push(() => {
              googletag.pubads().setRequestNonPersonalizedAds(nonPersonalizedAds)
              googletag.pubads().refresh([existingSlot])

              resolve(existingSlot)
            })
          })

          return
        }

        const slot = googletag
          .defineSlot(config.adUnitPath, config.sizes, config.divId)
          ?.addService(googletag.pubads())

        if (!slot) {
          console.warn('[GAM] Could not define slot:', config.divId)
          resolve(null)
          return
        }

        window.__GAM_DEFINED_SLOTS__![config.divId] = slot

        googletag.display(config.divId)

        requestBidsForSlot({
          divId: config.divId,
          adUnitPath: config.adUnitPath,
          placementKey: config.placementKey,
          pageType: config.pageType,
          sizes: config.sizes
        }).then(({ nonPersonalizedAds }) => {
          googletag.cmd.push(() => {
            googletag.pubads().setRequestNonPersonalizedAds(nonPersonalizedAds)
            googletag.pubads().refresh([slot])

            resolve(slot)
          })
        })
      })
    })
  }

  function refreshSlot(slotKey: AdSlotKey) {
    const googletag = getGoogletag()
    if (!googletag) return

    const config = AD_SLOTS[slotKey]

    googletag.cmd.push(() => {
      const slot = window.__GAM_DEFINED_SLOTS__?.[config.divId]

      if (!slot) {
        console.warn('[GAM] Cannot refresh undefined slot:', config.divId)
        return
      }

      requestBidsForSlot({
        divId: config.divId,
        adUnitPath: config.adUnitPath,
        placementKey: config.placementKey,
        pageType: config.pageType,
        sizes: config.sizes
      }).then(({ nonPersonalizedAds }) => {
        googletag.cmd.push(() => {
          googletag.pubads().setRequestNonPersonalizedAds(nonPersonalizedAds)
          googletag.pubads().refresh([slot])

          console.log('[GAM] refreshed after Prebid:', config.divId)
        })
      })
    })
  }

  function destroySlot(slotKey: AdSlotKey) {
    const googletag = getGoogletag()
    if (!googletag) return

    const config = AD_SLOTS[slotKey]

    googletag.cmd.push(() => {
      const slot = window.__GAM_DEFINED_SLOTS__?.[config.divId]

      if (!slot) return

      googletag.destroySlots([slot])
      delete window.__GAM_DEFINED_SLOTS__![config.divId]

      removeSlot(config.divId)

      console.log('[GAM] destroyed slot:', config.divId)
    })
  }

  return {
    AD_SLOTS,
    defineAndDisplaySlot,
    refreshSlot,
    destroySlot
  }
}