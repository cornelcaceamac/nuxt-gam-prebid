export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  const WRAPPER_SCRIPT_ID = 'external-prebid-wrapper-script'

  /**
   * Demo local:
   * public/external-prebid-wrapper.js
   *
   * Productie:
   * inlocuieste cu URL-ul final Adocean/Gemius.
   */
  const WRAPPER_SCRIPT_SRC = '/external-prebid-wrapper.js'

  if (window.ExternalPrebidWrapper) {
    console.log('[ExternalPrebidWrapper plugin] API already available')
    return
  }

  if (window.__EXTERNAL_PREBID_WRAPPER_LOADING__) {
    return
  }

  window.__EXTERNAL_PREBID_WRAPPER_LOADING__ = new Promise<void>((resolve, reject) => {
    if (document.getElementById(WRAPPER_SCRIPT_ID)) {
      const checkApi = window.setInterval(() => {
        if (window.ExternalPrebidWrapper) {
          window.clearInterval(checkApi)
          resolve()
        }
      }, 50)

      window.setTimeout(() => {
        window.clearInterval(checkApi)
        reject(new Error('[ExternalPrebidWrapper plugin] API timeout'))
      }, 5000)

      return
    }

    const script = document.createElement('script')
    script.id = WRAPPER_SCRIPT_ID
    script.async = true
    script.src = WRAPPER_SCRIPT_SRC

    script.onload = () => {
      console.log('[ExternalPrebidWrapper plugin] script loaded')

      const checkApi = window.setInterval(() => {
        if (window.ExternalPrebidWrapper) {
          window.clearInterval(checkApi)
          resolve()
        }
      }, 50)

      window.setTimeout(() => {
        window.clearInterval(checkApi)
        reject(new Error('[ExternalPrebidWrapper plugin] API not exposed'))
      }, 5000)
    }

    script.onerror = () => {
      reject(new Error('[ExternalPrebidWrapper plugin] failed to load script'))
    }

    document.head.appendChild(script)
  })
})