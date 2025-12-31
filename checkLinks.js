// Extract all links on the page
const links = document.querySelectorAll('a');
let brokenLinks = [];

// Function to check each link's status
function checkLinkStatus(link) {
  fetch(link.href).then(response => {
    if (response.status === 404) {
      brokenLinks.push(link.href);
    }
  }).catch(() => {
    // In case of an error (e.g., network issue), skip it
  });
}

// Check all links
links.forEach(link => {
  checkLinkStatus(link);
});

// Send the result back to the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getBrokenLinks') {
    sendResponse(brokenLinks);
  }
});
