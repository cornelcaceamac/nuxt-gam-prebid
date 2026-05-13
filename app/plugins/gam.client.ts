export default defineNuxtPlugin(() => {
  if (!import.meta.client) return

  console.log('[GAM plugin] executed')

  window.googletag = window.googletag || { cmd: [] }

  const GPT_SCRIPT_ID = 'gpt-script'
  const GPT_SCRIPT_SRC = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js'

  if (!document.getElementById(GPT_SCRIPT_ID)) {
    const script = document.createElement('script')
    script.id = GPT_SCRIPT_ID
    script.async = true
    script.src = GPT_SCRIPT_SRC

    script.onload = () => {
      console.log('[GAM plugin] gpt.js loaded')
    }

    script.onerror = () => {
      console.error('[GAM plugin] failed to load gpt.js')
    }

    document.head.appendChild(script)
  }

  window.googletag.cmd.push(() => {
    if (window.__GAM_INITIALIZED__) {
      return
    }

    window.googletag.setConfig?.({
      disableInitialLoad: true
    })

    const pubads = window.googletag.pubads()

    pubads.enableSingleRequest()

    if (typeof pubads.disableInitialLoad === 'function') {
      pubads.disableInitialLoad()
    }

    window.googletag.enableServices()

    window.__GAM_INITIALIZED__ = true

    console.log('[GAM plugin] initialized')
  })
})