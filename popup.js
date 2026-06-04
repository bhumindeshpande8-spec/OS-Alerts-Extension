const container = document.getElementById('programs-container');

// 1. Read the safe for programs (from Google Sheets) and user preferences
chrome.storage.local.get(['programs', 'userPreferences'], (data) => {
    const programs = data.programs || [];
    const prefs = data.userPreferences || {};

    // If the safe is empty, the background script hasn't fetched data yet
    if (programs.length === 0) {
        container.innerHTML = "<p style='font-size: 13px; color: #666;'>No programs found. Please wait a moment or check your internet connection.</p>";
        return;
    }

    container.innerHTML = ""; // Clear syncing db message

    // 2. Dynamically build the UI for every program in the Sheet
    programs.forEach(prog => {
        // create main card container
        const div = document.createElement('div');
        div.className = 'program-item';

        //setup checkbox
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        // Default to true if the user hasn't explicitly set it to false
        checkbox.checked = prefs[prog.id] !== false;

        // Listen for the user clicking the checkbox
        checkbox.addEventListener('change', () => {
            //update the safe with the new preference
            prefs[prog.id] = checkbox.checked;
            //save updated back to chrome safe
            chrome.storage.local.set({ userPreferences: prefs });
        });

        
        // 3. Format dates nicely (with a safety net for empty/bad dates)
        function formatSafeDate(dateString) {
            // If the cell is completely empty in Google Sheets
            if (!dateString) return "TBA"; 
            
            const dateObj = new Date(dateString);
            // If the cell has text like "Late 2026" that JS can't read as a date
            if (isNaN(dateObj.getTime())) return "TBA"; 
            
            return dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        }

        const cleanStart = formatSafeDate(prog.start_date);
        const cleanDeadline = formatSafeDate(prog.deadline); 
        
        // 4. Build the text and links inside the card
        const infoDiv = document.createElement('div');
        infoDiv.className = 'program-info';

        // Inject the HTML layout using Template Literals
        infoDiv.innerHTML = `
      <div class="name-row">
        <span class="name">${prog.name.trim()}</span>
        <span class="status-badge status-${prog.status.trim().toLowerCase()}">${prog.status.trim()}</span>
      </div>
      <span class="dates">${cleanStart} - ${cleanDeadline}</span>
      <a href="${prog.official_link.trim()}" class="link" target="_blank">Apply Here ↗</a>
    `;

        // 6. Glue it all together and put it on the screen
        div.appendChild(checkbox);
        div.appendChild(infoDiv);
        container.appendChild(div);
    })


})