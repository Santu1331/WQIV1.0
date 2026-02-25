document.addEventListener("DOMContentLoaded", () => {
    // Global settings
    Chart.defaults.color = 'rgba(255, 255, 255, 0.7)';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';
    const maxDataPoints = 20;

    // Colors
    const colorPink = '#FE7693';
    const colorBlue = '#5A8DF8';

    // Firebase configuration - UPDATE THIS WITH YOUR FIREBASE CONFIG
    // const firebaseConfig = {
    //     apiKey: "YOUR_API_KEY",
    //     authDomain: "YOUR_PROJECT.firebaseapp.com",
    //     databaseURL: "https://YOUR_PROJECT.firebaseio.com",
    //     projectId: "YOUR_PROJECT_ID",
    //     storageBucket: "YOUR_PROJECT.appspot.com",
    //     messagingSenderId: "YOUR_SENDER_ID",
    //     appId: "YOUR_APP_ID"
    // };

    // Store history for the dynamic X-axis
    let dataHistory = {
        labels: [],
        temp: [], ph: [],
        tds: [], ec: [],
        turbidity: [], tss: [],
        hardness: [], chlorides: [],
        salinity: [], metals: []
    };

    // Water quality thresholds
    const thresholds = {
        ph: { min: 6.5, max: 8.5 },
        tds: { max: 500 },
        turbidity: { max: 1 },
        ec: { max: 2.5 },
        temp: { min: 15, max: 30 },
        hardness: { max: 120 },
        chlorides: { max: 250 },
        tss: { max: 30 },
        salinity: { max: 1000 },
        metals: { max: 0.01 }
    };

    // Helper to create dual-axis combined charts
    function createCombinedChart(canvasId, label1, label2, unit1, unit2) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: dataHistory.labels,
                datasets: [
                    {
                        label: label1 + ' ' + unit1,
                        data: [],
                        borderColor: colorPink,
                        backgroundColor: 'rgba(254, 118, 147, 0.1)',
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: label2 + ' ' + unit2,
                        data: [],
                        borderColor: colorBlue,
                        borderDash: [5, 5], 
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 0 }, 
                plugins: { legend: { position: 'top' } },
                scales: {
                    x: {
                        title: { display: true, text: 'Time' },
                        ticks: { maxRotation: 45, minRotation: 45 } 
                    },
                    y: {
                        type: 'linear', display: true, position: 'left',
                        title: { display: true, text: label1 }
                    },
                    y1: {
                        type: 'linear', display: true, position: 'right',
                        title: { display: true, text: label2 },
                        grid: { drawOnChartArea: false } 
                    }
                }
            }
        });
    }

    // Initialize the 5 Combined Charts
    const phTempChart = createCombinedChart('phTempChart', 'pH', 'Temperature', '(0-14)', '(°C)');
    const tdsEcChart = createCombinedChart('tdsEcChart', 'TDS', 'EC', '(PPM)', '(S/M)');
    const turbTssChart = createCombinedChart('turbTssChart', 'Turbidity', 'TSS', '(NTU)', '(PPM)');
    const hardChlorChart = createCombinedChart('hardChlorChart', 'Hardness', 'Chlorides', '(N/mm²)', '(Mmol/L)');
    const salMetalsChart = createCombinedChart('salMetalsChart', 'Salinity', 'Heavy Metals', '(PPM)', '(g/cm³)');

    // Function to analyze parameter and return status
    function analyzeParameter(param, value) {
        const val = parseFloat(value);
        const threshold = thresholds[param];
        
        if (!threshold) return 'good';
        
        switch(param) {
            case 'ph':
                if (val < threshold.min || val > threshold.max) return 'danger';
                return 'good';
            case 'tds':
            case 'tss':
            case 'chlorides':
            case 'salinity':
                if (val > threshold.max) return 'danger';
                return 'good';
            case 'turbidity':
                if (val > threshold.max) return 'danger';
                if (val > 0.5) return 'warning';
                return 'good';
            case 'ec':
                if (val > threshold.max) return 'warning';
                return 'good';
            case 'temp':
                if (val < threshold.min || val > threshold.max) return 'warning';
                return 'good';
            case 'hardness':
                if (val > threshold.max) return 'warning';
                return 'good';
            case 'metals':
                if (val > threshold.max) return 'danger';
                if (val > 0.005) return 'warning';
                return 'good';
            default:
                return 'good';
        }
    }

    // Update status indicator
    function updateStatus(param, status) {
        const statusEl = document.getElementById(`status-${param}`);
        const cardEl = document.getElementById(`val-${param}`)?.closest('.sensor-card');
        
        if (statusEl) {
            statusEl.className = 'sensor-status ' + status;
            statusEl.innerText = status.charAt(0).toUpperCase() + status.slice(1);
        }
        
        if (cardEl) {
            cardEl.classList.remove('status-good', 'status-warning', 'status-danger');
            cardEl.classList.add('status-' + status);
        }
    }

    // Calculate overall quality
    function calculateOverallQuality(data) {
        const params = ['ph', 'tds', 'turbidity', 'ec', 'temp', 'hardness', 'chlorides', 'tss', 'salinity', 'metals'];
        let hasDanger = false;
        let hasWarning = false;
        
        params.forEach(param => {
            const status = analyzeParameter(param, data[param]);
            if (status === 'danger') hasDanger = true;
            if (status === 'warning') hasWarning = true;
        });
        
        if (hasDanger) return { status: 'danger', text: 'Unsafe' };
        if (hasWarning) return { status: 'warning', text: 'Caution' };
        return { status: 'good', text: 'Drinkable' };
    }

    // Update function
    function updateDashboardUI(data) {
        if(document.getElementById("val-temp")) document.getElementById("val-temp").innerText = data.temp + " °C";
        if(document.getElementById("val-ph")) document.getElementById("val-ph").innerText = data.ph;
        if(document.getElementById("val-tds")) document.getElementById("val-tds").innerText = data.tds + " PPM";
        if(document.getElementById("val-ec")) document.getElementById("val-ec").innerText = data.ec + " S/M";
        if(document.getElementById("val-turbidity")) document.getElementById("val-turbidity").innerText = data.turbidity + " NTU";
        if(document.getElementById("val-tss")) document.getElementById("val-tss").innerText = data.tss + " PPM";
        if(document.getElementById("val-hardness")) document.getElementById("val-hardness").innerText = data.hardness + " N/mm²";
        if(document.getElementById("val-chlorides")) document.getElementById("val-chlorides").innerText = data.chlorides + " Mmol/L";
        if(document.getElementById("val-salinity")) document.getElementById("val-salinity").innerText = data.salinity + " PPM";
        if(document.getElementById("val-metals")) document.getElementById("val-metals").innerText = data.metals + " g/cm3";

        // Update status indicators
        updateStatus('ph', analyzeParameter('ph', data.ph));
        updateStatus('tds', analyzeParameter('tds', data.tds));
        updateStatus('turbidity', analyzeParameter('turbidity', data.turbidity));
        updateStatus('ec', analyzeParameter('ec', data.ec));
        updateStatus('temp', analyzeParameter('temp', data.temp));
        updateStatus('hardness', analyzeParameter('hardness', data.hardness));
        updateStatus('chlorides', analyzeParameter('chlorides', data.chlorides));
        updateStatus('tss', analyzeParameter('tss', data.tss));
        updateStatus('salinity', analyzeParameter('salinity', data.salinity));
        updateStatus('metals', analyzeParameter('metals', data.metals));

        // Update overall quality
        const overall = calculateOverallQuality(data);
        if(document.getElementById("val-quality")) document.getElementById("val-quality").innerText = overall.text;
        updateStatus('quality', overall.status);

        const now = new Date();
        const timeStr = now.getHours().toString().padStart(2, '0') + ":" + 
                        now.getMinutes().toString().padStart(2, '0') + ":" + 
                        now.getSeconds().toString().padStart(2, '0');

        dataHistory.labels.push(timeStr);
        dataHistory.temp.push(data.temp); dataHistory.ph.push(data.ph);
        dataHistory.tds.push(data.tds); dataHistory.ec.push(data.ec);
        dataHistory.turbidity.push(data.turbidity); dataHistory.tss.push(data.tss);
        dataHistory.hardness.push(data.hardness); dataHistory.chlorides.push(data.chlorides);
        dataHistory.salinity.push(data.salinity); dataHistory.metals.push(data.metals);

        if (dataHistory.labels.length > maxDataPoints) {
            for (let key in dataHistory) {
                dataHistory[key].shift();
            }
        }

        phTempChart.data.datasets[0].data = dataHistory.ph;
        phTempChart.data.datasets[1].data = dataHistory.temp;
        phTempChart.update();

        tdsEcChart.data.datasets[0].data = dataHistory.tds;
        tdsEcChart.data.datasets[1].data = dataHistory.ec;
        tdsEcChart.update();

        turbTssChart.data.datasets[0].data = dataHistory.turbidity;
        turbTssChart.data.datasets[1].data = dataHistory.tss;
        turbTssChart.update();

        hardChlorChart.data.datasets[0].data = dataHistory.hardness;
        hardChlorChart.data.datasets[1].data = dataHistory.chlorides;
        hardChlorChart.update();

        salMetalsChart.data.datasets[0].data = dataHistory.salinity;
        salMetalsChart.data.datasets[1].data = dataHistory.metals;
        salMetalsChart.update();
    }

    // ============================================
    // FIREBASE INTEGRATION - READY FOR IOT DATA
    // ============================================
    
    // TO ENABLE FIREBASE:
    // 1. Uncomment the firebase import in your HTML
    // 2. Add your firebase config above
    // 3. Uncomment the initializeApp and enable the real-time listener
    
    // Example Firebase data structure expected from IoT:
    // {
    //   temp: 25.0,
    //   ph: 7.0,
    //   tds: 340,
    //   ec: 1.5,
    //   turbidity: 0.5,
    //   tss: 15,
    //   hardness: 60,
    //   chlorides: 50,
    //   salinity: 200,
    //   metals: 0.001,
    //   timestamp: "2024-01-01T12:00:00Z"
    // }

    // Function to fetch data from Firebase (call this instead of simulation)
    // async function fetchFromFirebase() {
    //     const database = firebase.database();
    //     const sensorRef = database.ref('sensors/water-quality');
    //     
    //     sensorRef.on('value', (snapshot) => {
    //         const data = snapshot.val();
    //         if (data) {
    //             updateDashboardUI(data);
    //         }
    //     });
    // }

    // SIMULATION LOOP - FOR TESTING ONLY
    // Replace this with fetchFromFirebase() when connected to Firebase
    setInterval(() => {
        const simulatedData = {
            temp: (25 + (Math.random() - 0.5)).toFixed(1),
            ph: (7.0 + (Math.random() - 0.5) * 0.2).toFixed(2),
            tds: Math.floor(340 + Math.random() * 10),
            ec: (5.0 + (Math.random() - 0.5) * 0.2).toFixed(1),
            turbidity: Math.floor(4 + Math.random() * 2),
            tss: Math.floor(14 + Math.random() * 3),
            hardness: Math.floor(20 + Math.random() * 2),
            chlorides: (10.0 + (Math.random() - 0.5)).toFixed(1),
            salinity: Math.floor(55 + Math.random() * 4),
            metals: (1.00 + (Math.random() - 0.5) * 0.05).toFixed(2)
        };
        updateDashboardUI(simulatedData);
    }, 2000);

    // TO CONNECT TO FIREBASE, uncomment below:
    // fetchFromFirebase();
});
