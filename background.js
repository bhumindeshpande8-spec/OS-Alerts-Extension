
const DATA_URL = "https://script.google.com/macros/s/AKfycbyXTR77htXIOUgONiqb8P2c8syDl3kP0GM-nLA5vy40PDMMlIZwZOY5NqCJ4UnyJKGF/exec";

//1. fetch data from google sheet and store it in chrome storage
async function fetchLatestPrograms(isInstall = false) {

    // THE WI-FI SHIELD: If there is no internet, silently cancel the fetch!
    if (!navigator.onLine) return;

    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) throw new Error("Network error: " + response.status);

        const latestPrograms = await response.json();

        // 1. open the safe to get the old data first
        chrome.storage.local.get(['programs', 'userPreferences'], (data) => {
            const oldPrograms = data.programs || [];
            const prefs = data.userPreferences || {};

            // 2. secure the data immediately (Prevents the "Empty Safe" )
            chrome.storage.local.set({ programs: latestPrograms });
            console.log("Database synced and saved to storage.");

            // 3. the comparison engine (Skip if it's a brand new install)
            if (!isInstall && oldPrograms.length > 0) {
                // Wrap in try/catch so a bad date in the sheet doesn't crash the script
                try {
                    // Loop through the fresh data from Google Sheets
                    latestPrograms.forEach(newProg => {
                        // Find the exact same program in our old saved list
                        const oldProg = oldPrograms.find(p => p.id === newProg.id);

                        // If it existed before, let's compare the dates
                        if (oldProg) {
                            const newDate = new Date(newProg.deadline).getTime();
                            const oldDate = new Date(oldProg.deadline).getTime();

                            if (isNaN(newDate)) return;

                            // Did the deadline change? (Using strict inequality)
                            if (newDate !== oldDate) {
                                
                                // Check: Did the user subscribe to this?
                                if (prefs[newProg.id] !== false) {
                                    
                                    // Figure out the direction of the change
                                    const isExtended = newDate > oldDate;
                                    const titleMsg = isExtended ? "🎉 Deadline Extended!" : "⚠️ Deadline Preponed!";
                                    
                                    // Send the Update Alert with a unique License Plate
                                    chrome.notifications.create(`changed-${newProg.id}-${Date.now()}`, {
                                        type: "basic",
                                        iconUrl: "icon.png",
                                        title: titleMsg,
                                        message: `${newProg.name} has changed their deadline to ${new Date(newProg.deadline).toLocaleDateString()}.`,
                                        priority: 2
                                    });
                                }
                            }
                        }
                    });
                } catch (comparisonError) {
                    console.error("Skipped comparison due to bad data format: ", comparisonError);
                }
            }

            // 4. Run the normal daily countdown checks
            checkDeadlinesAndNotify(latestPrograms, isInstall);
        });

    } catch (error) {
        console.error("Failed to fetch latest programs: ", error);
    }
}


//2. check deadlines and send notifications if needed
function checkDeadlinesAndNotify(programs, isInstall) {
    //1. find preferred from local storage
    chrome.storage.local.get(['userPreferences'], (data) => {
        const prefs = data.userPreferences || {};
        const today = new Date();

        // Trick to ensure accurate day math: reset today's time to exactly midnight
        today.setHours(0, 0, 0, 0);

        //2. alert filter system
        programs.forEach(program => {
            if (prefs[program.id] === false) return; // skip if user has disabled notifications for this program

            // Convert sheet dates to real dates and set to midnight
            const startDate = new Date(program.start_date);
            startDate.setHours(0, 0, 0, 0);

            const deadline = new Date(program.deadline);
            deadline.setHours(0, 0, 0, 0);

            const daysUntilStart = Math.round((startDate - today) / (1000 * 60 * 60 * 24));
            const daysUntilDeadline = Math.round((deadline - today) / (1000 * 60 * 60 * 24));

            // Is the program currently accepting applications?
            const isProgramOpen = (daysUntilStart <= 0 && daysUntilDeadline >= 0);

            // SCENARIO A: The user just downloaded the extension and the program is active right now
            if (isInstall && isProgramOpen) {
                chrome.notifications.create(`install-${program.id}`, {
                    type: "basic",
                    iconUrl: "icon.png",
                    title: `Program is Open: ${program.name}`,
                    message: `Applications are currently open! Closes in ${daysUntilDeadline} days.`,
                    priority: 2
                });
            }

            // SCENARIO B: Today is the exact day the program starts
            else if (daysUntilStart === 0) {
                chrome.notifications.create(`start-${program.id}`, {
                    type: "basic",
                    iconUrl: "icon.png",
                    title: `Applications Open Today!`,
                    message: `${program.name} is now accepting applications.`,
                    priority: 2
                });
            }

            // SCENARIO C: Deadline Countdowns (ONLY if the program has already started!)
            if (isProgramOpen) {
                const targetDays = [21, 7, 3, 1];

                if (targetDays.includes(daysUntilDeadline)) {
                    chrome.notifications.create(`deadline-${program.id}-${daysUntilDeadline}`, {
                        type: "basic",
                        iconUrl: "icon.png",
                        title: `Deadline Alert: ${program.name}`,
                        message: `Applications close in ${daysUntilDeadline} ${daysUntilDeadline === 1 ? 'day' : 'days'}!`,
                        priority: 2
                    });
                }
            }
        });
    });
}

//3. set alarms
chrome.runtime.onInstalled.addListener(() => {
    fetchLatestPrograms(true); // Sync immediately when installed
});

// Wake up every 12 hours (720 minutes) to check for updates
chrome.alarms.create("dailySync", { periodInMinutes: 720 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "dailySync") {
        fetchLatestPrograms(false);
    }
});