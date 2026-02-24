document.addEventListener("DOMContentLoaded", () => {
    // Global settings based on your reference code
    Chart.defaults.color = 'rgba(255, 255, 255, 0.7)';
    Chart.defaults.borderColor = 'rgba(255, 255, 255, 0.1)';
    const maxDataPoints = 20;

    // Colors
    const colorPink = '#FE7693';
    const colorBlue = '#5A8DF8';

    // Store history for the dynamic X-axis
    let dataHistory = {
        labels: [],
        temp: [], ph: [],
        tds: [], ec: [],
        turbidity: [], tss: [],
        hardness: [], chlorides: [],
        salinity: [], metals: []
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

    // SIMULATION LOOP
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
});