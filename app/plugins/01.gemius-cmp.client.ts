export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  console.log('[Gemius CMP] plugin executed')

  window.__cmpConfig = {
    customUI: {
      language: 'ro',
      websiteName: 'Nuxt Ads Demo',
      stylesLocation: '',
      title: '',
      logoLocation: '',
      titleLink: '',
      strings: {},
      footerMode: false
    },

    publisherCountryCode: 'RO',
    logging: 'info',

    gdprApplies: true,
    appliesGlobally: true,

    allowedVendors: null,
    allowedPurposes: null,
    allowedSpecialFeatures: null,

    cookiePerSubDomain: true,
    minRetryTime: 60 * 60 * 24 * 30,
    forceUI: false
  }

  const STUB_SCRIPT_ID = 'gemius-cmp-stub'
  const CMP_SCRIPT_ID = 'gemius-cmp-main'

  if (!document.getElementById(STUB_SCRIPT_ID)) {
    const stubScript = document.createElement('script')
    stubScript.id = STUB_SCRIPT_ID
    stubScript.src = 'https://cmp.gemius.com/cmp/v2/stub.js'
    stubScript.async = false

    document.head.appendChild(stubScript)

    console.log('[Gemius CMP] stub.js appended')
  }

  if (!document.getElementById(CMP_SCRIPT_ID)) {
    const cmpScript = document.createElement('script')
    cmpScript.id = CMP_SCRIPT_ID
    cmpScript.src = 'https://cmp.gemius.com/cmp/v2/cmp.js'
    cmpScript.async = true

    cmpScript.onload = () => {
      console.log('[Gemius CMP] cmp.js loaded')
    }

    cmpScript.onerror = () => {
      console.error('[Gemius CMP] failed to load cmp.js')
    }

    document.head.appendChild(cmpScript)

    console.log('[Gemius CMP] cmp.js appended')
  }
})