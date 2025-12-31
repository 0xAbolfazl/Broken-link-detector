
# 🛡️ BLH Detector Pro
**Professional Broken Link Hijacking (BLH) Defense Tool**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Platform](https://img.shields.io/badge/platform-Chrome-orange.svg)

BLH Detector Pro is a specialized Chrome Extension designed for security researchers and web administrators to identify **Broken Link Hijacking** vulnerabilities. It scans the current page for external links and verifies their HTTP status in the background to find "ghost" profiles and expired domains.

---

## ✨ Key Features

- 🔄 **Persistent Background Scanning**: Unlike simple scanners, BLH Detector Pro runs in a Service Worker. You can close the popup, and the scan continues.
- 💾 **Session Persistence**: Remembers scan results per tab. It won't restart from zero if you switch tabs and come back.
- 📋 **Bulk Export**: One-click button to copy all identified broken links to your clipboard.


---

## 📸 Preview

> ![App Screenshot Placeholder](screenshot/src.png)

---

## 🛠️ Installation Guide

Follow these steps to install the extension manually:

1.  **Download/Clone**: Download all project files into a folder on your computer.
2.  **Open Extensions**: Open Google Chrome and navigate to `chrome://extensions/`.
3.  **Developer Mode**: Enable **"Developer mode"** using the toggle in the top-right corner.
4.  **Load Unpacked**: Click the **"Load unpacked"** button.
5.  **Select Folder**: Select the folder containing the extension files (the folder with `manifest.json`).
6.  **Pin Extension**: Click the puzzle icon in the Chrome toolbar and pin **BLH Detector Pro** for quick access.

---

## 🚀 How to Use

1.  Navigate to the target website you wish to scan.
2.  Click the **BLH Detector Pro** icon in your toolbar.
3.  The extension automatically detects the domain and begins scanning all `<a>` tags.
4.  **Red Items** represent broken links (404/Failed), which are potential targets for hijacking.
5.  **Green Items** are healthy (200 OK).
6.  Click the **Clipboard Icon** to copy all broken links for your report.
7.  Click **Rescan Page** if the website content has changed or updated via AJAX.

---
