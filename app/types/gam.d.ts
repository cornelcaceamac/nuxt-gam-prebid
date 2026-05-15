import type { GamSize } from '~/config/adSlots'

export {}

declare global {
  interface Window {
    googletag: any
    pbjs: any

    __tcfapi?: (
      command: string,
      version: number,
      callback: (tcData: any, success: boolean) => void,
      parameter?: any
    ) => void

    __cmpConfig?: {
      customUI?: {
        language?: string | null
        websiteName?: string
        stylesLocation?: string
        title?: string
        logoLocation?: string
        titleLink?: string
        strings?: Record<string, any>
        footerMode?: boolean
      }
      publisherCountryCode?: string | null
      logging?: 'debug' | 'info' | 'log' | 'warn' | 'error' | 'none'
      gdprApplies?: boolean
      appliesGlobally?: boolean
      allowedVendors?: number[] | null
      allowedPurposes?: number[] | null
      allowedSpecialFeatures?: number[] | null
      cookiePerSubDomain?: boolean
      minRetryTime?: number
      forceUI?: boolean
    }

    __GAM_INITIALIZED__?: boolean
    __GAM_DEFINED_SLOTS__?: Record<string, any>

    __EXTERNAL_PREBID_WRAPPER_LOADING__?: Promise<void>

    ExternalPrebidWrapper?: {
      requestBidsForSlots: (
        slots: Array<{
          divId: string
          adUnitPath: string
          placementKey: string
          pageType: string
          sizes: GamSize[]
        }>,
        options?: {
          cmpTimeout?: number
          auctionTimeout?: number
        }
      ) => Promise<{
        nonPersonalizedAds: number
        slotIds: string[]
        error?: unknown
      }>

      removeSlots: (slotIds: string[]) => void
    }
  }
}