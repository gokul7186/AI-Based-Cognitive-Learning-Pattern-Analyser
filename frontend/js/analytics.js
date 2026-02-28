// Analytics JavaScript
const API_BASE_URL = 'http://127.0.0.1:8000/api';

let patternChart = null;

window.addEventListener('DOMContentLoaded', () => {
    loadAnalytics();
});

async function loadAnalytics() {
    try {
        // Fetch all learning patterns
        const patternsResponse = await fetch(`${API_BASE_URL}/behavioral/patterns/`);
        const patterns = await patternsResponse.json();
        
        // Fetch all behaviors
        const behaviorsResponse = await fetch(`${API_BASE_URL}/behavioral/behaviors/`);
        const behaviors = await behaviorsResponse.json();
        
        const patternsData = patterns.results || patterns;
        const behaviorsData = behaviors.results || behaviors;
        
        // Update stats
        const uniqueStudents = new Set(behaviorsData.map(b => b.student_name)).size;
        document.getElementById('totalStudents').textContent = uniqueStudents || 0;
        document.getElementById('totalAttempts').textContent = behaviorsData.length || 0;
        
        const correctCount = behaviorsData.filter(b => b.is_correct).length;
        const avgAccuracy = behaviorsData.length > 0 ? (correctCount / behaviorsData.length * 100) : 0;
        document.getElementById('systemAccuracy').textContent = `${avgAccuracy.toFixed(1)}%`;
        
        // Display all students
        displayAllStudents(patternsData);
        
        // Create pattern distribution chart
        createPatternChart(patternsData);
        
        // Create global stress heatmap
        createGlobalStressHeatmap(behaviorsData);
        
    } catch (error) {
        console.error('Error loading analytics:', error);
        document.getElementById('totalStudents').textContent = '0';
        document.getElementById('totalAttempts').textContent = '0';
        document.getElementById('systemAccuracy').textContent = '0%';
    }
}

function displayAllStudents(patterns) {
    const container = document.getElementById('allStudents');
    
    if (!patterns || patterns.length === 0) {
        container.innerHTML = '<p style="color: #6b7280;">No student data available yet.</p>';
        return;
    }
    
    const html = patterns.map(pattern => `
        <div class="stat-item" style="cursor: pointer; transition: background 0.2s;" onclick="window.location.href='/dashboard?student=${encodeURIComponent(pattern.student_name)}'" onmouseover="this.style.background='rgba(102, 126, 234, 0.1)'" onmouseout="this.style.background='transparent'">
            <span>
                <strong>${pattern.student_name}</strong> - ${pattern.pattern_type}
            </span>
            <span>${pattern.accuracy_rate?.toFixed(1) || 0}% accuracy</span>
        </div>
    `).join('');
    
    container.innerHTML = html;
}

function createPatternChart(patterns) {
    const ctx = document.getElementById('patternDistribution');
    
    if (!patterns || patterns.length === 0) {
        ctx.parentElement.innerHTML = '<p style="text-align: center; color: #6b7280; padding: 2rem;">No pattern data available</p>';
        return;
    }
    
    // Count patterns
    const patternCounts = {};
    patterns.forEach(p => {
        patternCounts[p.pattern_type] = (patternCounts[p.pattern_type] || 0) + 1;
    });
    
    const labels = Object.keys(patternCounts);
    const data = Object.values(patternCounts);
    
    if (patternChart) {
        patternChart.destroy();
    }
    
    const colors = [
        '#667eea',
        '#10b981',
        '#f59e0b',
        '#ef4444',
        '#8b5cf6',
        '#06b6d4'
    ];
    
    patternChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function exportReport() {
    alert('📄 Report export feature will generate a comprehensive PDF report with all analytics.\n\nThis feature is coming soon in the full version!');
    
    // In production, this would generate a PDF report
    console.log('Export report functionality - to be implemented');
}

function createGlobalStressHeatmap(behaviors) {
    const container = document.getElementById('globalStressHeatmap');
    if (!container) return;
    
    container.innerHTML = ''; // Clear existing
    
    if (!behaviors || behaviors.length === 0) {
        container.innerHTML = '<p style="color: var(--pure-black); font-weight: 600;">No data available for heatmap.</p>';
        return;
    }
    
    // Group behaviors by question ID
    const questionStats = {};
    
    behaviors.forEach(b => {
        const qId = b.question_id;
        if (!questionStats[qId]) {
            questionStats[qId] = {
                totalTime: 0,
                totalRetries: 0,
                incorrectCount: 0,
                attempts: 0
            };
        }
        
        questionStats[qId].totalTime += b.response_time;
        questionStats[qId].totalRetries += b.retry_count;
        if (!b.is_correct) {
            questionStats[qId].incorrectCount += 1;
        }
        questionStats[qId].attempts += 1;
    });
    
    // Sort by question ID
    const sortedQIds = Object.keys(questionStats).sort((a, b) => parseInt(a) - parseInt(b));
    
    sortedQIds.forEach(qId => {
        const stats = questionStats[qId];
        const avgTime = stats.totalTime / stats.attempts;
        const avgRetries = stats.totalRetries / stats.attempts;
        const errorRate = stats.incorrectCount / stats.attempts;
        
        // Calculate average stress score (0-100)
        let stressScore = 0;
        
        // Time factor (assume > 15s adds stress)
        let timeStress = (avgTime / 15) * 30;
        stressScore += Math.min(timeStress, 50);
        
        // Retry factor
        stressScore += (avgRetries * 15);
        
        // Accuracy factor
        stressScore += (errorRate * 30);
        
        stressScore = Math.min(Math.round(stressScore), 100);
        
        // Determine color class
        let colorClass = 'stress-low';
        if (stressScore > 75) colorClass = 'stress-critical';
        else if (stressScore > 50) colorClass = 'stress-high';
        else if (stressScore > 25) colorClass = 'stress-med';
        
        // Create cell
        const cell = document.createElement('div');
        cell.className = `heatmap-cell ${colorClass}`;
        cell.textContent = `Q${qId}`;
        
        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.innerHTML = `
            <strong>Question ${qId}</strong><br>
            Avg Stress: ${stressScore}%<br>
            Avg Time: ${avgTime.toFixed(1)}s<br>
            Avg Retries: ${avgRetries.toFixed(1)}<br>
            Error Rate: ${(errorRate * 100).toFixed(1)}%<br>
            Total Attempts: ${stats.attempts}
        `;
        
        cell.appendChild(tooltip);
        container.appendChild(cell);
    });
}

