document.addEventListener('DOMContentLoaded', function() {
  const toggle = document.getElementById('toggle-detection');
  const statusText = document.getElementById('status-text');

  // Check if chrome.storage is available and then proceed
  if (chrome.storage && chrome.storage.local) {
    // Check if the extension was previously enabled
    chrome.storage.local.get(['isEnabled'], function(result) {
      if (result.isEnabled === true) {
        toggle.checked = true;
        statusText.textContent = "Active";
      } else {
        toggle.checked = false;
        statusText.textContent = "Inactive";
      }
    });

    // Event listener to toggle the detection status
    toggle.addEventListener('change', function() {
      const isEnabled = toggle.checked;
      statusText.textContent = isEnabled ? "Active" : "Inactive";

      // Save the status in local storage
      chrome.storage.local.set({ 'isEnabled': isEnabled });

      // Send message to background script to enable/disable detection
      chrome.runtime.sendMessage({ action: isEnabled ? "enable" : "disable" });
    });
  } else {
    console.error("chrome.storage.local is not available.");
  }
});
