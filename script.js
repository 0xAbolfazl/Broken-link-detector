
// UI Selectors
const targetDomainEl = document.getElementById('targetDomain');
const rescanBtn = document.getElementById('rescanBtn');
const copyBtn = document.getElementById('copyBtn');
const linksList = document.getElementById('linksList');
const brokenCountEl = document.getElementById('brokenCount');
const safeCountEl = document.getElementById('safeCount');
const enableToggle = document.getElementById('enableToggle');

let activeTabId = null;
let currentOrigin = '';

/**
 * Initialize Popup
 */
async function init() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    activeTabId = tab.id;
    currentOrigin = new URL(tab.url).origin;
    targetDomainEl.textContent = new URL(tab.url).hostname;

    // Ask background for existing data for this tab
    chrome.runtime.sendMessage({ action: 'GET_STATUS', tabId: activeTabId }, (response) => {
        if (response && response.origin === currentOrigin) {
            // Data exists for this page, just render it
            renderData(response);
        } else {
            // No data or origin changed, start fresh if toggle is on
            if (enableToggle.checked) {
                requestNewScan();
            }
        }
    });
}

/**
 * Request background to start a new scan
 */
function requestNewScan() {
    chrome.runtime.sendMessage({ 
        action: 'START_SCAN', 
        tabId: activeTabId, 
        origin: currentOrigin 
    });
}

/**
 * Listen for live updates from background
 */
chrome.runtime.onMessage.addListener((message) => {
    if (message.action === 'UPDATE_UI' && message.tabId === activeTabId) {
        renderData(message.data);
    }
});

/**
 * Render data to the UI
 */
function renderData(data) {
    const links = data.links || [];
    
    // Update button state
    rescanBtn.disabled = data.isScanning;
    rescanBtn.innerHTML = data.isScanning ? 
        '<svg class="spinning" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Scanning...' : 
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg> Rescan Page';

    if (links.length === 0) {
        linksList.innerHTML = '<div class="empty-state"><p>No links found.</p></div>';
        return;
    }

    const sorted = [...links].sort((a, b) => b.isBroken - a.isBroken);
    
    linksList.innerHTML = sorted.map(link => `
        <div class="link-item ${link.isBroken ? 'broken' : ''}">
            <div class="link-info">
                ${link.isLoading ? 
                    '<svg class="spinning" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>' : 
                    (link.isBroken ? 
                        '<svg color="#dc2626" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' : 
                        '<svg color="#16a34a" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>'
                    )
                }
                <span class="url-text" title="${link.url}">${link.url}</span>
            </div>
            <span class="status-tag ${link.isBroken ? 'red' : 'green'}">${link.status}</span>
        </div>
    `).join('');

    const broken = links.filter(l => l.isBroken).length;
    const safe = links.filter(l => !l.isBroken && !l.isLoading).length;
    
    brokenCountEl.textContent = `${broken} Broken`;
    safeCountEl.textContent = `${safe} Healthy`;
    copyBtn.disabled = broken === 0;
}

// Events
rescanBtn.addEventListener('click', requestNewScan);

copyBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'GET_STATUS', tabId: activeTabId }, (data) => {
        const broken = data.links.filter(l => l.isBroken).map(l => l.url).join('\n');
        navigator.clipboard.writeText(broken);
        alert('Broken links copied!');
    });
});

init();
