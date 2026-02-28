// Dashboard JavaScript
const API_BASE_URL = 'http://127.0.0.1:8000/api';

let performanceChart = null;
let timeChart = null;

// Check for student name in URL
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const studentName = urlParams.get('student');
    
    if (studentName) {
        document.getElementById('dashboardStudentName').value = studentName;
        loadDashboard();
    }
});

async function loadDashboard() {
    const studentName = document.getElementById('dashboardStudentName').value.trim();
    
    if (!studentName) {
        alert('Please enter a student name');
        return;
    }
    
    try {
        // Fetch behavioral analysis
        const analysisResponse = await fetch(`${API_BASE_URL}/behavioral/behaviors/analyze_student/?student_name=${studentName}`);
        const analysisData = await analysisResponse.json();
        
        if (analysisData.error) {
            alert(analysisData.error);
            return;
        }
        
        // Fetch all behaviors
        const behaviorsResponse = await fetch(`${API_BASE_URL}/behavioral/behaviors/?student_name=${studentName}`);
        const behaviorsData = await behaviorsResponse.json();
        
        // Fetch distraction analysis
        const distractionResponse = await fetch(`${API_BASE_URL}/behavioral/distractions/analyze_distractions/?student_name=${studentName}`);
        const distractionData = await distractionResponse.json();
        
        // Update stats
        document.getElementById('totalAttempts').textContent = analysisData.total_attempts || 0;
        document.getElementById('accuracyRate').textContent = `${analysisData.accuracy_rate?.toFixed(1) || 0}%`;
        document.getElementById('avgResponseTime').textContent = `${analysisData.avg_response_time?.toFixed(1) || 0}s`;
        
        const patternMap = {
            'QUICK': '⚡ Quick Learner',
            'METHODICAL': '🎯 Methodical',
            'STRUGGLING': '📚 Needs Support',
            'VISUAL': '👁️ Visual'
        };
        document.getElementById('learningPattern').textContent = patternMap[analysisData.pattern_type] || analysisData.pattern_type;
        
        // Update distraction stats
        document.getElementById('focusScore').textContent = `${distractionData.focus_score || 100}/100`;
        document.getElementById('totalDistractions').textContent = distractionData.total_distractions || 0;
        
        // Show dashboard content
        document.getElementById('dashboard-content').style.display = 'block';
        
        // Create charts
        createPerformanceChart(behaviorsData.results || behaviorsData);
        createTimeChart(behaviorsData.results || behaviorsData);
        createStressHeatmap(behaviorsData.results || behaviorsData);
        createDistractionBreakdown(distractionData);
        
        // Load recommendations
        await loadRecommendations(studentName);
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        alert('Error loading dashboard data. Please try again.');
    }
}

function createPerformanceChart(behaviors) {
    const ctx = document.getElementById('performanceChart');
    
    if (!behaviors || behaviors.length === 0) {
        return;
    }
    
    const labels = behaviors.slice(-10).map((b, i) => `Q${i + 1}`);
    const accuracy = behaviors.slice(-10).map(b => b.is_correct ? 100 : 0);
    
    if (performanceChart) {
        performanceChart.destroy();
    }
    
    performanceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Accuracy (%)',
                data: accuracy,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

function createTimeChart(behaviors) {
    const ctx = document.getElementById('timeChart');
    
    if (!behaviors || behaviors.length === 0) {
        return;
    }
    
    const labels = behaviors.slice(-10).map((b, i) => `Q${i + 1}`);
    const times = behaviors.slice(-10).map(b => b.response_time);
    
    if (timeChart) {
        timeChart.destroy();
    }
    
    timeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Response Time (seconds)',
                data: times,
                backgroundColor: '#10b981',
                borderColor: '#059669',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

async function loadRecommendations(studentName) {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/recommendations/student_recommendations/?student_name=${studentName}`);
        const recommendations = await response.json();
        
        const container = document.getElementById('recommendations-list');
        
        if (!recommendations || recommendations.length === 0) {
            container.innerHTML = '<p style="color: #6b7280;">No recommendations yet. Click "Generate New Recommendations" below.</p>';
            return;
        }
        
        container.innerHTML = recommendations.map(rec => `
            <div class="recommendation-item">
                <strong>${rec.category}</strong>
                <p>${rec.recommendation_text}</p>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading recommendations:', error);
    }
}

async function generateRecommendations() {
    const studentName = document.getElementById('dashboardStudentName').value.trim();
    
    if (!studentName) {
        alert('Please enter a student name');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/recommendations/generate_recommendations/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ student_name: studentName })
        });
        
        const data = await response.json();
        
        if (data.error) {
            alert(data.error);
            return;
        }
        
        alert('✅ Recommendations generated successfully!');
        await loadRecommendations(studentName);
        
    } catch (error) {
        console.error('Error generating recommendations:', error);
        alert('Error generating recommendations. Please ensure you have completed some activities first.');
    }
}

function createStressHeatmap(behaviors) {
    const container = document.getElementById('stressHeatmap');
    if (!container) return;
    
    container.innerHTML = ''; // Clear existing
    
    if (!behaviors || behaviors.length === 0) {
        container.innerHTML = '<p style="color: var(--pure-black); font-weight: 600;">No data available for heatmap.</p>';
        return;
    }
    
    // Take the last 15 questions (or all if less)
    const recentBehaviors = behaviors.slice(-15);
    
    recentBehaviors.forEach((b, index) => {
        // Calculate stress score (0-100)
        let stressScore = 0;
        
        // Time factor (assume > 15s adds stress)
        let timeStress = (b.response_time / 15) * 30;
        stressScore += Math.min(timeStress, 50);
        
        // Retry factor
        stressScore += (b.retry_count * 15);
        
        // Accuracy factor
        if (!b.is_correct) {
            stressScore += 30;
        }
        
        stressScore = Math.min(Math.round(stressScore), 100);
        
        // Determine color class
        let colorClass = 'stress-low';
        if (stressScore > 75) colorClass = 'stress-critical';
        else if (stressScore > 50) colorClass = 'stress-high';
        else if (stressScore > 25) colorClass = 'stress-med';
        
        // Create cell
        const cell = document.createElement('div');
        cell.className = `heatmap-cell ${colorClass}`;
        cell.textContent = `Q${index + 1}`;
        
        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.innerHTML = `
            <strong>Question ${index + 1}</strong><br>
            Stress Score: ${stressScore}%<br>
            Time: ${b.response_time.toFixed(1)}s<br>
            Retries: ${b.retry_count}<br>
            Correct: ${b.is_correct ? 'Yes' : 'No'}
        `;
        
        cell.appendChild(tooltip);
        container.appendChild(cell);
    });
}

function createDistractionBreakdown(distractionData) {
    const container = document.getElementById('distractionBreakdown');
    if (!container) return;
    
    container.innerHTML = ''; // Clear existing
    
    if (!distractionData || distractionData.total_distractions === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--pure-black);">
                <div style="font-size: 4rem; margin-bottom: 1rem;">🎯</div>
                <h3 style="color: var(--success-color); margin-bottom: 0.5rem;">Perfect Focus!</h3>
                <p style="font-weight: 600;">No distractions detected during this session.</p>
            </div>
        `;
        return;
    }
    
    // Create breakdown HTML
    let breakdownHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
            <div style="text-align: center; padding: 1.5rem; background: linear-gradient(135deg, rgba(255, 141, 161, 0.1), rgba(255, 193, 7, 0.1)); border-radius: 15px; border: 2px solid rgba(255, 141, 161, 0.3);">
                <div style="font-size: 2.5rem; font-weight: 800; color: var(--primary-color); margin-bottom: 0.5rem;">
                    ${distractionData.total_distractions}
                </div>
                <div style="color: var(--pure-black); font-weight: 600;">Total Distractions</div>
            </div>
            <div style="text-align: center; padding: 1.5rem; background: linear-gradient(135deg, rgba(150, 230, 161, 0.1), rgba(143, 211, 244, 0.1)); border-radius: 15px; border: 2px solid rgba(150, 230, 161, 0.3);">
                <div style="font-size: 2.5rem; font-weight: 800; color: var(--success-color); margin-bottom: 0.5rem;">
                    ${distractionData.focus_score}
                </div>
                <div style="color: var(--pure-black); font-weight: 600;">Focus Score / 100</div>
            </div>
            <div style="text-align: center; padding: 1.5rem; background: linear-gradient(135deg, rgba(181, 151, 246, 0.1), rgba(255, 141, 161, 0.1)); border-radius: 15px; border: 2px solid rgba(181, 151, 246, 0.3);">
                <div style="font-size: 2.5rem; font-weight: 800; color: var(--secondary-color); margin-bottom: 0.5rem;">
                    ${distractionData.total_distraction_time ? distractionData.total_distraction_time.toFixed(1) : 0}s
                </div>
                <div style="color: var(--pure-black); font-weight: 600;">Total Time Lost</div>
            </div>
        </div>
    `;
    
    // Add breakdown by type
    if (distractionData.distractions_by_type && Object.keys(distractionData.distractions_by_type).length > 0) {
        breakdownHTML += '<h4 style="color: var(--pure-black); margin-bottom: 1rem; font-weight: 700;">Distraction Types:</h4>';
        breakdownHTML += '<div style="display: grid; gap: 1rem;">';
        
        const typeIcons = {
            'TAB_SWITCH': '🔄',
            'WINDOW_BLUR': '⚠️',
            'INACTIVITY': '😴',
            'EXCESSIVE_TIME': '⏰'
        };
        
        for (const [type, data] of Object.entries(distractionData.distractions_by_type)) {
            const icon = typeIcons[type] || '⚠️';
            breakdownHTML += `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: var(--gradient-card); border-radius: 12px; border: 1px solid rgba(255, 141, 161, 0.2);">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span style="font-size: 2rem;">${icon}</span>
                        <div>
                            <div style="font-weight: 700; color: var(--pure-black);">${data.label}</div>
                            <div style="color: var(--gray-500); font-size: 0.9rem;">${data.count} occurrence${data.count > 1 ? 's' : ''}</div>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 700; color: var(--primary-color); font-size: 1.2rem;">
                            ${data.total_duration ? data.total_duration.toFixed(1) : 0}s
                        </div>
                        <div style="color: var(--gray-500); font-size: 0.85rem;">time lost</div>
                    </div>
                </div>
            `;
        }
        
        breakdownHTML += '</div>';
    }
    
    container.innerHTML = breakdownHTML;
}

