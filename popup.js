document.getElementById('toggleButton').addEventListener('click', function() {
  // Toggle the link checker on and off
  chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
    chrome.tabs.executeScript(tabs[0].id, { file: 'checkLinks.js' });
  });
});
