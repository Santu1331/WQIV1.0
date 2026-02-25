document.addEventListener("DOMContentLoaded", () => {
    // Water quality thresholds for analysis
    const thresholds = {
        ph: { min: 6.5, max: 8.5, ideal: 7.0 },
        tds: { max: 500, ideal: 250 },
        turbidity: { max: 1, ideal: 0.3 },
        ec: { max: 2.5, ideal: 1.0 },
        temp: { min: 15, max: 30, ideal: 25 },
        hardness: { max: 120, ideal: 60 },
        chlorides: { max: 250, ideal: 50 },
        tss: { max: 30, ideal: 10 },
        salinity: { max: 1000, ideal: 300 },
        metals: { max: 0.01, ideal: 0.001 }
    };

    // Store current water quality data
    let currentData = null;

    // Function to analyze a parameter and return status
    function analyzeParameter(name, value, unit) {
        const threshold = thresholds[name];
        if (!threshold) return { status: 'good', message: 'Normal' };

        const numValue = parseFloat(value);

        // Check for danger levels first
        if (name === 'ph') {
            if (numValue < 6.0 || numValue > 9.0) {
                return { status: 'danger', message: 'Extremely acidic or alkaline - unsafe for consumption' };
            } else if (numValue < threshold.min) {
                return { status: 'warning', message: 'Slightly acidic - may affect taste' };
            } else if (numValue > threshold.max) {
                return { status: 'warning', message: 'Slightly alkaline - may affect taste' };
            }
        } else if (name === 'tds') {
            if (numValue > 1000) {
                return { status: 'danger', message: 'High TDS - water is not potable' };
            } else if (numValue > threshold.max) {
                return { status: 'warning', message: 'Elevated TDS - may affect taste' };
            }
        } else if (name === 'turbidity') {
            if (numValue > 5) {
                return { status: 'danger', message: 'High turbidity - water may contain pathogens' };
            } else if (numValue > threshold.max) {
                return { status: 'warning', message: 'Elevated turbidity - filtration recommended' };
            }
        } else if (name === 'metals') {
            if (numValue > 0.05) {
                return { status: 'danger', message: 'Dangerous heavy metal levels detected!' };
            } else if (numValue > threshold.max) {
                return { status: 'warning', message: 'Elevated heavy metals - long term health risk' };
            }
        } else if (name === 'hardness') {
            if (numValue > 180) {
                return { status: 'warning', message: 'Very hard water - may cause scaling' };
            }
        } else if (name === 'chlorides') {
            if (numValue > 400) {
                return { status: 'danger', message: 'High chloride levels - corrosion risk' };
            } else if (numValue > threshold.max) {
                return { status: 'warning', message: 'Elevated chlorides - taste affected' };
            }
        }

        return { status: 'good', message: 'Within normal range' };
    }

    // Function to generate prescriptive recommendations
    function generateRecommendations(data) {
        const recommendations = [];
        
        // pH Analysis
        const ph = parseFloat(data.ph);
        if (ph < 6.5) {
            recommendations.push({
                type: 'warning',
                icon: '🧪',
                title: 'pH Correction Needed',
                description: `Your water pH (${ph}) is below the recommended range (6.5-8.5). Consider using a pH neutralizer or lime injection system to bring pH to optimal levels.`
            });
        } else if (ph > 8.5) {
            recommendations.push({
                type: 'warning',
                icon: '🧪',
                title: 'pH Correction Needed',
                description: `Your water pH (${ph}) is above the recommended range. Consider using acid injection (citric or muriatic acid) to lower pH levels.`
            });
        }

        // TDS Analysis
        const tds = parseFloat(data.tds);
        if (tds > 500) {
            recommendations.push({
                type: 'danger',
                icon: '⚠️',
                title: 'High TDS - Action Required',
                description: `TDS levels (${tds} ppm) exceed safe limits. Recommended actions: Install RO system, consider water softener, or investigate contamination source.`
            });
        } else if (tds > 300) {
            recommendations.push({
                type: 'warning',
                icon: '💧',
                title: 'Moderate TDS Levels',
                description: `TDS is moderately elevated (${tds} ppm). Consider regular monitoring and basic filtration to maintain water quality.`
            });
        }

        // Turbidity Analysis
        const turbidity = parseFloat(data.turbidity);
        if (turbidity > 1) {
            recommendations.push({
                type: 'warning',
                icon: '🌊',
                title: 'Filtration Recommended',
                description: `Turbidity (${turbidity} NTU) indicates particles in water. Install sediment filter and consider coagulation/flocculation treatment.`
            });
        }

        // Heavy Metals Analysis
        const metals = parseFloat(data.metals);
        if (metals > 0.01) {
            recommendations.push({
                type: 'danger',
                icon: '🚨',
                title: 'Heavy Metal Alert!',
                description: `Heavy metal levels (${metals} g/cm³) are dangerous! Immediate action required: Do not consume water, install specialized filtration, test for specific metals.`
            });
        } else if (metals > 0.005) {
            recommendations.push({
                type: 'warning',
                icon: '⚠️',
                title: 'Elevated Heavy Metals',
                description: `Heavy metals detected at ${metals} g/cm³. Consider testing for specific metals (Lead, Mercury, Arsenic) and install activated carbon filter.`
            });
        }

        // Hardness Analysis
        const hardness = parseFloat(data.hardness);
        if (hardness > 120) {
            recommendations.push({
                type: 'warning',
                icon: '🪨',
                title: 'Water Softening Recommended',
                description: `Water hardness (${hardness} N/mm²) is high. Consider installing a water softener to prevent scale buildup and improve appliance longevity.`
            });
        }

        // Chlorides Analysis
        const chlorides = parseFloat(data.chlorides);
        if (chlorides > 250) {
            recommendations.push({
                type: 'warning',
                icon: '🧂',
                title: 'High Chloride Levels',
                description: `Chlorides (${chlorides} Mmol/L) are elevated. This may cause corrosion and affect taste. Consider RO filtration or blending with lower chloride water.`
            });
        }

        // EC Analysis
        const ec = parseFloat(data.ec);
        if (ec > 2.5) {
            recommendations.push({
                type: 'warning',
                icon: '🔌',
                title: 'High Electrical Conductivity',
                description: `EC (${ec} S/M) indicates high ion concentration. This correlates with TDS levels - consider same remediation strategies.`
            });
        }

        // Temperature Analysis
        const temp = parseFloat(data.temp);
        if (temp > 35) {
            recommendations.push({
                type: 'warning',
                icon: '🌡️',
                title: 'High Water Temperature',
                description: `Temperature (${temp}°C) promotes bacterial growth. Consider insulating pipes or checking for stagnant water sources.`
            });
        } else if (temp < 10) {
            recommendations.push({
                type: 'info',
                icon: '❄️',
                title: 'Low Water Temperature',
                description: `Temperature (${temp}°C) is below ideal. Ensure pipes are protected from freezing if outdoor conditions warrant.`
            });
        }

        // If everything is good
        if (recommendations.length === 0) {
            recommendations.push({
                type: 'good',
                icon: '✅',
                title: 'Excellent Water Quality',
                description: 'All measured parameters are within optimal ranges. Your water quality is excellent and safe for consumption. Continue regular monitoring.'
            });
        }

        return recommendations;
    }

    // Function to update UI with water quality data
    function updateDashboardUI(data) {
        currentData = data;
        
        // Generate and display recommendations
        const recommendations = generateRecommendations(data);
        const container = document.getElementById('recommendations-container');
        
        if (container) {
            container.innerHTML = '';
            recommendations.forEach(rec => {
                const card = document.createElement('div');
                card.className = `recommendation-card ${rec.type}`;
                card.innerHTML = `
                    <div class="rec-icon">${rec.icon}</div>
                    <div class="rec-content">
                        <h3>${rec.title}</h3>
                        <p>${rec.description}</p>
                    </div>
                `;
                container.appendChild(card);
            });
        }

        // Update overall assessment
        updateOverallAssessment(recommendations);
    }

    // Function to update overall assessment
    function updateOverallAssessment(recommendations) {
        const assessmentCard = document.getElementById('assessment-card');
        const ratingEl = document.getElementById('overall-rating');
        const descEl = document.getElementById('overall-description');
        
        if (!assessmentCard || !ratingEl || !descEl) return;

        // Determine overall status based on recommendations
        const hasDanger = recommendations.some(r => r.type === 'danger');
        const hasWarning = recommendations.some(r => r.type === 'warning');
        
        let overallStatus, description;
        
        if (hasDanger) {
            overallStatus = 'danger';
            description = 'Your water quality has critical issues that require immediate attention. Some parameters are at dangerous levels. Please follow the recommendations above and consider testing your water professionally.';
        } else if (hasWarning) {
            overallStatus = 'warning';
            description = 'Your water quality has some concerns that should be addressed. Several parameters are outside optimal ranges. Review the recommendations and consider appropriate treatment.';
        } else {
            overallStatus = 'good';
            description = 'Excellent! Your water quality is within all safe parameters. The water is safe for consumption and meets all recommended standards. Continue regular monitoring.';
        }

        assessmentCard.className = `assessment-card ${overallStatus}`;
        ratingEl.className = `assessment-rating ${overallStatus}`;
        ratingEl.textContent = overallStatus === 'good' ? 'EXCELLENT' : 
                              overallStatus === 'warning' ? 'FAIR' : 'POOR';
        descEl.textContent = description;
    }

    // Simulation loop - same as dashboard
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
