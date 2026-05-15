(function () {
  window.pbjs = window.pbjs || {};
  window.pbjs.que = window.pbjs.que || [];

  const PREBID_SCRIPT_ID = 'external-prebid-lib';
  const PREBID_SCRIPT_SRC =
    'https://ro.adocean.pl/files/x/ydj/kiqkidg/zdfmdrlmdt/prebid10.25.0.js';

  const PREBID_TIMEOUT = 2000;

  let prebidScriptLoadingPromise = null;
  let configured = false;

  const BID_PROFILES = {
    box_1: [
      {
        bidder: 'criteo',
        params: {
          networkId: 9012,
          pubid: '105804'
        }
      },
      {
        bidder: 'rtbhouse',
        params: {
          bidfloor: 0.12,
          region: 'prebid-eu',
          publisherId: 'XF4kvnVggHxHCg2lALtz'
        }
      },
      {
        bidder: 'adocean',
        params: {
          slaveId: 'adoceanroscngpmlphk',
          masterId: 'uy4xu3cRXKQEgqJxhydOrqmP35bAai8KNQ2hXz5OvRL.l7',
          emitter: 'ro.adocean.pl'
        }
      }
    ],

    box_2: [
      {
        bidder: 'criteo',
        params: {
          networkId: 9012,
          pubid: '105804'
        }
      },
      {
        bidder: 'rtbhouse',
        params: {
          bidfloor: 0.12,
          region: 'prebid-eu',
          publisherId: 'XF4kvnVggHxHCg2lALtz'
        }
      },
      {
        bidder: 'adocean',
        params: {
          slaveId: 'adoceanroscngpmlphk',
          masterId: 'uy4xu3cRXKQEgqJxhydOrqmP35bAai8KNQ2hXz5OvRL.l7',
          emitter: 'ro.adocean.pl'
        }
      }
    ],

    default: [
      {
        bidder: 'adocean',
        params: {
          slaveId: 'adoceanroscngpmlphk',
          masterId: 'uy4xu3cRXKQEgqJxhydOrqmP35bAai8KNQ2hXz5OvRL.l7',
          emitter: 'ro.adocean.pl'
        }
      }
    ]
  };

  function getBidsForSlot(slot) {
    return BID_PROFILES[slot.placementKey] || BID_PROFILES.default;
  }

  function loadPrebidLibrary() {
    if (window.pbjs && typeof window.pbjs.requestBids === 'function') {
      return Promise.resolve();
    }

    if (prebidScriptLoadingPromise) {
      return prebidScriptLoadingPromise;
    }

    prebidScriptLoadingPromise = new Promise(function (resolve, reject) {
      if (document.getElementById(PREBID_SCRIPT_ID)) {
        const interval = setInterval(function () {
          if (window.pbjs && typeof window.pbjs.requestBids === 'function') {
            clearInterval(interval);
            resolve();
          }
        }, 50);

        setTimeout(function () {
          clearInterval(interval);
          reject(new Error('[ExternalPrebidWrapper] Prebid library timeout'));
        }, 5000);

        return;
      }

      const script = document.createElement('script');
      script.id = PREBID_SCRIPT_ID;
      script.async = true;
      script.src = PREBID_SCRIPT_SRC;

      script.onload = function () {
        resolve();
      };

      script.onerror = function () {
        reject(new Error('[ExternalPrebidWrapper] Failed to load Prebid library'));
      };

      document.head.appendChild(script);
    });

    return prebidScriptLoadingPromise;
  }

  function configurePrebidOnce() {
    if (configured) return;

    window.pbjs.que.push(function () {
      if (configured) return;

      window.pbjs.bidderSettings = {
        criteo: {
          bidCpmAdjustment: function (bidCpm) {
            return bidCpm * 0.85;
          },
          storageAllowed: true
        },
        rtbhouse: {
          bidCpmAdjustment: function (bidCpm) {
            return bidCpm * 0.85;
          },
          storageAllowed: true
        }
      };

      window.pbjs.setConfig({
        priceGranularity: 'high',

        gptPreAuction: {
          enabled: true,
          useDefaultPreAuction: true
        },

        consentManagement: {
          gdpr: {
            cmpApi: 'iab',
            defaultGdprScope: true,
            timeout: 5000
          }
        },

        userSync: {
          userIds: [
            {
              name: 'id5Id',
              params: {
                partner: 446,
                externalModuleUrl:
                  'https://cdn.id5-sync.com/api/1.0/id5PrebidModule.js'
              },
              storage: {
                type: 'html5',
                name: 'id5id',
                expires: 90,
                refreshInSeconds: 8 * 3600
              }
            }
          ],
          auctionDelay: 250,
          filterSettings: {
            iframe: {
              bidders: '*',
              filter: 'include'
            }
          }
        },

        currency: {
          adServerCurrency: 'EUR',
          granularityMultiplier: 1,
          defaultRates: {
            USD: {
              EUR: 0.85
            }
          }
        },

        useBidCache: true,

        schain: {
          validation: 'strict',
          config: {
            ver: '1.0',
            complete: 1,
            nodes: [
              {
                asi: 'gemius.com',
                sid: '80953',
                hp: 1
              }
            ]
          }
        },

        paapi: {
          enabled: true,
          bidders: ['rtbhouse', 'criteo'],
          defaultForSlots: 1,
          gpt: {
            configWithTargeting: false
          }
        }
      });

      configured = true;

      console.log('[ExternalPrebidWrapper] Prebid configured');
    });
  }

  function waitForCmp(timeoutMs) {
    return new Promise(function (resolve) {
      if (!window.__tcfapi) {
        setTimeout(function () {
          resolve(null);
        }, timeoutMs);

        return;
      }

      let resolved = false;

      const fallbackTimer = setTimeout(function () {
        if (resolved) return;

        resolved = true;
        resolve(null);
      }, timeoutMs);

      window.__tcfapi('addEventListener', 2, function (tcData, success) {
        if (!success || resolved) return;

        if (
          tcData.eventStatus === 'tcloaded' ||
          tcData.eventStatus === 'useractioncomplete'
        ) {
          resolved = true;
          clearTimeout(fallbackTimer);
          resolve(tcData);
        }
      });
    });
  }

  function getNonPersonalizedAds(tcData) {
    if (!tcData) return 1;

    if (tcData.gdprApplies === false) return 0;

    const hasPurpose1 = Boolean(
      tcData.purpose &&
        tcData.purpose.consents &&
        tcData.purpose.consents[1]
    );

    const hasVendor755 = Boolean(
      tcData.vendor &&
        tcData.vendor.consents &&
        tcData.vendor.consents[755]
    );

    return hasPurpose1 && hasVendor755 ? 0 : 1;
  }

  function buildAdUnit(slot) {
    return {
      code: slot.divId,
      mediaTypes: {
        banner: {
          sizes: slot.sizes
        }
      },
      bids: getBidsForSlot(slot)
    };
  }

  function requestBidsForSlots(slots, options) {
    options = options || {};

    const cmpTimeout = options.cmpTimeout || 3500;
    const auctionTimeout = options.auctionTimeout || PREBID_TIMEOUT;

    return loadPrebidLibrary()
      .then(function () {
        configurePrebidOnce();
        return waitForCmp(cmpTimeout);
      })
      .then(function (tcData) {
        const nonPersonalizedAds = getNonPersonalizedAds(tcData);
        const adUnits = slots.map(buildAdUnit);
        const slotIds = slots.map(function (slot) {
          return slot.divId;
        });

        return new Promise(function (resolve) {
          window.pbjs.que.push(function () {
            slotIds.forEach(function (slotId) {
              if (typeof window.pbjs.removeAdUnit === 'function') {
                window.pbjs.removeAdUnit(slotId);
              }
            });

            window.pbjs.addAdUnits(adUnits);

            console.log('[ExternalPrebidWrapper] requestBids for:', adUnits);

            window.pbjs.requestBids({
              adUnits: adUnits,
              timeout: auctionTimeout,
              bidsBackHandler: function () {
                if (typeof window.pbjs.setTargetingForGPTAsync === 'function') {
                  window.pbjs.setTargetingForGPTAsync(slotIds);
                }

                resolve({
                  nonPersonalizedAds: nonPersonalizedAds,
                  slotIds: slotIds
                });
              }
            });
          });
        });
      })
      .catch(function (error) {
        console.warn('[ExternalPrebidWrapper] fallback GAM-only', error);

        return {
          nonPersonalizedAds: 1,
          slotIds: slots.map(function (slot) {
            return slot.divId;
          }),
          error: error
        };
      });
  }

  function removeSlots(slotIds) {
    if (!window.pbjs || !window.pbjs.que) return;

    window.pbjs.que.push(function () {
      slotIds.forEach(function (slotId) {
        if (typeof window.pbjs.removeAdUnit === 'function') {
          window.pbjs.removeAdUnit(slotId);
        }
      });
    });
  }

  window.ExternalPrebidWrapper = {
    requestBidsForSlots: requestBidsForSlots,
    removeSlots: removeSlots
  };

  console.log('[ExternalPrebidWrapper] API ready');
})();