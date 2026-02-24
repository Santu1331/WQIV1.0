document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 1. FIREBASE-READY UI RENDERER
    // ==========================================
    function updateAlertsUI(data) {
        // Update the Main Banner
        const mainAlertDisplay = document.getElementById("main-alert-display");
        
        if (data.activeAlert) {
            mainAlertDisplay.innerText = `{{${data.activeAlert}}}`;
            mainAlertDisplay.className = "main-alert-text text-danger"; // Makes it white or pink depending on your CSS preference
        } else {
            mainAlertDisplay.innerText = "System Normal";
            mainAlertDisplay.className = "main-alert-text text-safe"; 
        }

        // Build the Table Rows
        const tbody = document.getElementById("alerts-tbody");
        tbody.innerHTML = ""; // Clear existing rows
        
        let rowCount = 1;

        data.alertHistory.forEach(alert => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${rowCount}</td>
                <td>${alert.date}</td>
                <td>${alert.time}</td>
                <td>${alert.type}</td>
                <td>${alert.message}</td>
                <td>${alert.risk}</td>
            `;
            tbody.appendChild(tr);
            rowCount++;
        });

        // Add a few empty rows to match the screenshot's design structure
        const emptyRowsNeeded = 4 - data.alertHistory.length;
        for(let i = 0; i < emptyRowsNeeded; i++) {
            const emptyTr = document.createElement("tr");
            emptyTr.innerHTML = `
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
            `;
            tbody.appendChild(emptyTr);
        }
    }

    // ==========================================
    // 2. SIMULATED DATA (Replace with Firebase)
    // ==========================================
    // This perfectly matches your screenshot data
    const mockDatabase = {
        activeAlert: "High Acidic Water",
        alertHistory: [
            {
                date: "3/2/2026",
                time: "15:14",
                type: "System Alert",
                message: "Ph Sensor is drifting",
                risk: "High"
            },
            {
                date: "4/2/2026",
                time: "10:12",
                type: "Water Quality",
                message: "Acidic Water",
                risk: "High"
            },
                        {
                date: "4/2/2026",
                time: "10:12",
                type: "Water Quality",
                message: "Acidic Water",
                risk: "High"
            },
                        {
                date: "4/2/2026",
                time: "10:12",
                type: "Water Quality",
                message: "Acidic Water",
                risk: "High"
            },
                        {
                date: "4/2/2026",
                time: "10:12",
                type: "Water Quality",
                message: "Acidic Water",
                risk: "High"
            },
            
        ]
    };
    // ... your existing mockDatabase block is above this ...

    // ADD THIS LOOP TO GENERATE FAKE DATA FOR TESTING THE SCROLL
    for(let i = 0; i < 15; i++) {
        mockDatabase.alertHistory.push({
            date: "5/2/2026",
            time: "08:30",
            type: "System Notice",
            message: "Routine check logged",
            risk: "Low"
        });
    }

    // Run the function with our mock data
    updateAlertsUI(mockDatabase);
});