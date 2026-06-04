# 🚀 Opportunity Alerts Chrome Extension

**Never miss an open-source application deadline again.**

Keeping track of deadlines for programs like Google Summer of Code, Outreachy, LFX, and MLH is overwhelming. Dates shift, deadlines get extended, and timezones cause confusion.

The Opportunity Alerts Chrome Extension solves this. It acts as an automated, invisible assistant that syncs with our club's master database and sends you native desktop notifications before deadlines close or if a timeline changes.

---

## ✨ Features

* **🔔 Smart Countdowns:** Get alerted exactly 21, 7, 3, and 1 day before an application closes.
* **🚨 Live Updates:** If a program extends (or prepones) its deadline in our master database, you get notified instantly.
* **🎵 Custom Audio:** Features a custom "Launchpad" notification sound.
* **📴 Offline-First:** No internet? No problem. The UI instantly loads your saved preferences and dates from local storage.
* **🛡️ Typo-Proof & Crash-Proof:** Built to ensure human errors in the database don't crash your browser.

---

## 🛠️ How to Install (Beta Version)

Because this extension is currently in Beta and not yet on the Chrome Web Store, you will need to install it in "Developer Mode". It only takes 60 seconds:

1.  **Download the Code:** Click the green **Code** button at the top of this GitHub page and select **Download ZIP**.
2.  **Extract the Folder:** Unzip the downloaded file somewhere on your computer (like your Documents folder).
3.  **Open Chrome Extensions:** Open Chrome and type `chrome://extensions/` into the URL bar.
4.  **Enable God Mode:** Turn on the **Developer mode** switch in the top right corner.
5.  **Load the Extension:** Click the **Load unpacked** button in the top left corner, and select the folder you just unzipped.
6.  **Pin It:** Click the puzzle piece icon in your Chrome toolbar, find the Rocket icon, and pin it!

---

## 🧠 How it Works (Under the Hood)

This extension is built using the modern **Manifest V3** architecture. If you are a developer looking to contribute, here is how the pieces fit together:

### 1. The Database (Google Sheets)
All dates are managed by humans in a Google Sheet. We use a public, read-only Google Apps Script to turn that spreadsheet into a JSON API.

### 2. The Invisible Brain (`background.js`)
This is a Chrome Service Worker. It sleeps quietly in the background and wakes up every 24 hours (or when you start Chrome) to check the Google Sheet.
* It compares the new dates to the old dates.
* If a date changed, it fires a Chrome Notification.
* It saves the fresh data into the "Chrome Safe" (`chrome.storage.local`).

### 3. The User Interface (`popup.html`, `popup.css`, `popup.js`)
When you click the Rocket icon in your toolbar, the popup does not talk to the internet. It instantly reads from the local Chrome Safe. This makes the UI lightning fast and allows it to work offline. It also saves your toggle preferences (which programs you want to mute) back to the safe.