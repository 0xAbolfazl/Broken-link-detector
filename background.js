
/**
 * Background Service Worker for BLH Detector
 * Handles persistent state and accurate 404 detection
 */

// Listener for messages from the Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'START_SCAN') {
    startScan(request.tabId, request.origin);
  }
  if (request.action === 'GET_STATUS') {
    getStatus(request.tabId).then(sendResponse);
    return true; // Keep channel open for async response
  }
});

/**
 * Perform the scan in the background
 */
async function startScan(tabId, origin) {
  // 1. Reset state for this tab
  let scanData = {
    origin: origin,
    links: [],
    isScanning: true,
    lastUpdated: Date.now()
  };
  await saveTabState(tabId, scanData);

  try {
    // 2. Extract links from the page
    const results = await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: () => {
        return Array.from(document.querySelectorAll('a'))
          .map(a => a.href)
          .filter(href => href.startsWith('http'));
      }
    });

    const uniqueUrls = [...new Set(results[0].result)];
    scanData.links = uniqueUrls.map(url => ({
      url,
      status: '...',
      isBroken: false,
      isLoading: true
    }));
    await saveTabState(tabId, scanData);

    // 3. Verify each link sequentially (to avoid rate limiting)
    for (let i = 0; i < scanData.links.length; i++) {
      // Check if scan was aborted or origin changed in the meantime
      const currentState = await getTabState(tabId);
      if (!currentState || !currentState.isScanning || currentState.origin !== origin) break;

      const url = scanData.links[i].url;
      const result = await checkUrlAccurate(url);
      
      scanData.links[i].status = result.status;
      scanData.links[i].isBroken = result.isBroken;
      scanData.links[i].isLoading = false;
      
      await saveTabState(tabId, scanData);
      
      // Notify popup if it's open
      chrome.runtime.sendMessage({ action: 'UPDATE_UI', tabId, data: scanData }).catch(() => {});
    }

    scanData.isScanning = false;
    await saveTabState(tabId, scanData);
    chrome.runtime.sendMessage({ action: 'UPDATE_UI', tabId, data: scanData }).catch(() => {});

  } catch (error) {
    console.error("Scan failed:", error);
    scanData.isScanning = false;
    await saveTabState(tabId, scanData);
  }
}

/**
 * Accurate 404 detection using real fetch (enabled by host_permissions)
 */
async function checkUrlAccurate(url) {
  try {
    // We use a real GET request to handle sites that redirect or have complex 404s
    // Unlike 'no-cors', this allows us to see the real response.status
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const response = await fetch(url, { 
      method: 'GET', 
      signal: controller.signal,
      cache: 'no-cache'
    });
    
    clearTimeout(timeoutId);

    // GitHub returns 404 for missing users. We can see this now!
    return { 
      status: response.status, 
      isBroken: response.status === 404 || response.status === 410 
    };
  } catch (error) {
    // Connection refused, DNS failure, or Timeout usually implies a broken link for BLH
    return { status: 'Failed', isBroken: true };
  }
}

// Storage Helpers
async function saveTabState(tabId, data) {
  const key = `tab_${tabId}`;
  await chrome.storage.session.set({ [key]: data });
}

async function getTabState(tabId) {
  const key = `tab_${tabId}`;
  const result = await chrome.storage.session.get([key]);
  return result[key];
}

async function getStatus(tabId) {
  return await getTabState(tabId);
}
