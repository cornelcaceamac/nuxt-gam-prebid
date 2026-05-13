type GamSize = [number, number]

type GamSlotConfig = {
  divId: string
  adUnitPath: string
  sizes: GamSize[]
}

const GAM_SLOTS = {
  box1: {
    divId: 'div-gpt-ad-0dd789f4-f6be-4f6c-9d0c-940501eed8f7-0',
    adUnitPath: '/32628511/Realitatea.netV2_home/300x250_ia_1',
    sizes: [
      [300, 250],
      [336, 280],
      [320, 100],
      [300, 100]
    ]
  },

  box2: {
    divId: 'div-gpt-ad-7fe15407-409a-4c9f-9742-17a06d54dc46-0',
    adUnitPath: '/32628511/Realitatea.netV2_home/300x250_ia_2',
    sizes: [
      [300, 250]
    ]
  }
} satisfies Record<string, GamSlotConfig>

type GamSlotKey = keyof typeof GAM_SLOTS

function getGoogletag() {
  if (!import.meta.client) return null

  window.googletag = window.googletag || { cmd: [] }
  window.__GAM_DEFINED_SLOTS__ = window.__GAM_DEFINED_SLOTS__ || {}

  return window.googletag
}

export function useGam() {
  const { requestBidsForSlot, removeSlot } = useExternalPrebidWrapper()

  function defineAndDisplaySlot(slotKey: GamSlotKey) {
    const googletag = getGoogletag()

    if (!googletag) {
      return Promise.resolve(null)
    }

    const config = GAM_SLOTS[slotKey]

    return new Promise<any | null>((resolve) => {
      googletag.cmd.push(() => {
        const existingSlot = window.__GAM_DEFINED_SLOTS__?.[config.divId]

        if (existingSlot) {
          requestBidsForSlot({
            divId: config.divId,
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

  function refreshSlot(slotKey: GamSlotKey) {
    const googletag = getGoogletag()
    if (!googletag) return

    const config = GAM_SLOTS[slotKey]

    googletag.cmd.push(() => {
      const slot = window.__GAM_DEFINED_SLOTS__?.[config.divId]

      if (!slot) {
        console.warn('[GAM] Cannot refresh undefined slot:', config.divId)
        return
      }

      requestBidsForSlot({
        divId: config.divId,
        sizes: config.sizes
      }).then(({ nonPersonalizedAds }) => {
        googletag.cmd.push(() => {
          googletag.pubads().setRequestNonPersonalizedAds(nonPersonalizedAds)
          googletag.pubads().refresh([slot])

          console.log('[GAM] manual refresh after Prebid:', config.divId)
        })
      })
    })
  }

  function destroySlot(slotKey: GamSlotKey) {
    const googletag = getGoogletag()
    if (!googletag) return

    const config = GAM_SLOTS[slotKey]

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
    GAM_SLOTS,
    defineAndDisplaySlot,
    refreshSlot,
    destroySlot
  }
}