let isDetectionEnabled = false;

chrome.runtime.onInstalled.addListener(() => {
  console.log("Broken Link Hijacking Detector Installed");
});

// Listen for the enable/disable toggle
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'enable') {
    isDetectionEnabled = true;
  } else if (message.action === 'disable') {
    isDetectionEnabled = false;
  }
});

// Listen for the activeTab to check links on the page
chrome.action.onClicked.addListener((tab) => {
  if (isDetectionEnabled) {
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        func: detectBrokenLinks,
      },
      (result) => {
        console.log(result);
      }
    );
  }
});

// Function to extract and check broken links on the webpage
function detectBrokenLinks() {
  const links = document.querySelectorAll('a');
  let brokenLinks = [];

  links.forEach((link) => {
    const url = link.href;
    fetch(url, { method: 'HEAD' })
      .then((response) => {
        if (response.status === 404) {
          brokenLinks.push(url);
        }
      })
      .catch(() => {
        brokenLinks.push(url);
      });
  });

  if (brokenLinks.length > 0) {
    console.log("Broken Links Detected: ", brokenLinks);
    alert("Broken links found: " + brokenLinks.join('\n'));
  } else {
    console.log("No broken links detected");
    alert("No broken links found.");
  }
}
