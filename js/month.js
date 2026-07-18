// js/month.js



let appData = getPlannerData();
let monthDonutChartInstance = null;

// Khai báo biến toàn cục để lưu trữ biểu đồ cột
let weeklyBarChartInstance = null;

// 1. Hàm tính toán % của 6 tuần dựa trên dữ liệu thật
function getWeeklyPercentages() {
    let percentages = [0, 0, 0, 0, 0, 0]; // Mặc định 6 tuần là 0%
    
    // Nếu dữ liệu chưa sẵn sàng, trả về 0
    if (!appData || !appData.months[CURRENT_MONTH] || !appData.months[CURRENT_MONTH].weeks) {
        return percentages;
    }

    // Quét qua 6 tuần để đếm số mục tiêu hoàn thành
    for (let i = 1; i <= 6; i++) {
        let weekData = appData.months[CURRENT_MONTH].weeks[i];
        if (weekData && weekData.goals) {
            let prio = weekData.goals.priority || [];
            let reg = weekData.goals.regular || [];
            let allTasks = [...prio, ...reg];
            
            let total = allTasks.length;
            let completed = allTasks.filter(t => t.done).length;
            
            // Tính phần trăm và gán vào mảng
            percentages[i - 1] = total === 0 ? 0 : Math.round((completed / total) * 100);
        }
    }
    return percentages;
}

// 2. Hàm vẽ biểu đồ (Sử dụng dữ liệu từ hàm trên)
function initWeeklyChart() {
    const canvas = document.getElementById('weeklyBarChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let realWeeklyData = getWeeklyPercentages(); // Lấy số liệu thật

    weeklyBarChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
            datasets: [{
                data: realWeeklyData,
                backgroundColor: '#cba18d',
                borderRadius: 4,
                barThickness: 45
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { min: 0, max: 100, ticks: { callback: value => value + '%' } } },
            plugins: { legend: { display: false } }
        }
    });
}

// 3. Hàm kích hoạt cập nhật biểu đồ (Gọi khi có thay đổi)
window.updateWeeklyBarChart = function() {
    if (weeklyBarChartInstance) {
        weeklyBarChartInstance.data.datasets[0].data = getWeeklyPercentages();
        weeklyBarChartInstance.update(); // Yêu cầu Chart.js vẽ lại
    }
};

// Thay thế hàm renderMonthTasks CŨ bằng hàm MỚI này
function renderMonthTasks() {
    const categories = ['priority', 'medium', 'regular'];
    
    categories.forEach(type => {
        const list = document.getElementById(`jan-${type}-list`);
        if (!list) return;
        
        list.innerHTML = ''; 
        
        if (appData && appData.months && appData.months[CURRENT_MONTH] && appData.months[CURRENT_MONTH].goals[type]) {
            appData.months[CURRENT_MONTH].goals[type].forEach(task => {
                const div = document.createElement('div');
                div.className = `task-item ${task.done ? 'completed' : ''}`;
                
                // Bọc HTML mới chứa nút Xóa
                div.innerHTML = `
                    <div class="task-item-inner">
                        <input type="checkbox" ${task.done ? 'checked' : ''}>
                        <span>${task.text}</span>
                        <button class="delete-btn" onclick="deleteMonthTask('${type}', ${task.id})">×</button>
                    </div>
                `;
                
                // Sự kiện tick hoàn thành
                div.querySelector('input').addEventListener('change', (e) => {
                    task.done = e.target.checked;
                    savePlannerData(appData); 
                    renderMonthTasks();       
                    updateMonthStats();       
                });
                
                list.appendChild(div);
            });
        }
    });
    updateMonthStats();
}

// ---------------------------------------------
// [TÍNH NĂNG MỚI] Hàm XÓA mục tiêu
// ---------------------------------------------
window.deleteMonthTask = function(type, taskId) {
    // Hỏi lại cho chắc chắn trước khi xóa
    if(confirm("Bạn có chắc chắn muốn xóa mục tiêu này?")) {
        // Lọc bỏ task có ID trùng với ID cần xóa
        appData.months[CURRENT_MONTH].goals[type] = appData.months[CURRENT_MONTH].goals[type].filter(t => t.id !== taskId);
        
        savePlannerData(appData); // Lưu vào ổ cứng
        renderMonthTasks();       // Vẽ lại danh sách
    }
};

// ---------------------------------------------
// [TÍNH NĂNG MỚI] Hàm THÊM mục tiêu
// ---------------------------------------------
window.addMonthTask = function(type) {
    const inputField = document.getElementById(`add-${type}`);
    const newText = inputField.value.trim(); // Lấy chữ người dùng nhập
    
    if (newText !== "") {
        // Tạo một object mục tiêu mới với ID là thời gian hiện tại (đảm bảo không bị trùng)
        const newTask = {
            id: Date.now(), 
            text: newText,
            done: false
        };
        
        // Nhét vào danh sách
        appData.months[CURRENT_MONTH].goals[type].push(newTask);
        
        savePlannerData(appData); // Lưu vào ổ cứng
        inputField.value = '';    // Xóa chữ trong ô nhập đi cho gọn
        renderMonthTasks();       // Vẽ lại danh sách
    }
};

// Hàm 3: Tính toán % và vẽ biểu đồ tròn (Phần Rêu)
function updateMonthStats() {
    if (!appData || !appData.months || !appData.months[CURRENT_MONTH]) return;

    const goals = appData.months[CURRENT_MONTH].goals;
    const allTasks = [...(goals.priority || []), ...(goals.medium || []), ...(goals.regular || [])];
    
    const total = allTasks.length; 
    const completed = allTasks.filter(t => t.done).length;
    const progress = total - completed;

    // Cập nhật số liệu chữ
    const countComp = document.getElementById('m-count-completed');
    const countProg = document.getElementById('m-count-progress');
    const countTot = document.getElementById('m-count-total');
    const donutPct = document.getElementById('m-donut-percentage');

    if (countComp) countComp.innerText = completed;
    if (countProg) countProg.innerText = progress;
    if (countTot) countTot.innerText = total;

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    if (donutPct) donutPct.innerText = `${percent}%`;

    // Vẽ biểu đồ tròn
    const canvas = document.getElementById('monthDonutChart');
    if (!canvas) return;

    if (!monthDonutChartInstance) {
        const ctx = canvas.getContext('2d');
        monthDonutChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [completed, progress],
                    backgroundColor: ['#595e53', '#e0e0e0'], 
                    borderWidth: 0
                }]
            },
            options: { cutout: '80%', responsive: true, maintainAspectRatio: false, plugins: { tooltip: { enabled: false } } }
        });
    } else {
        monthDonutChartInstance.data.datasets[0].data = [completed, progress];
        monthDonutChartInstance.update(); 
    }
}

// Hàm 4: Tự động lưu Reflection
function loadReflections() {
    if (!appData || !appData.months || !appData.months[CURRENT_MONTH]) return;
    
    const refs = appData.months[CURRENT_MONTH].reflection;
    const fields = ['good', 'lesson', 'grateful', 'focus'];
    
    fields.forEach(field => {
        const textarea = document.getElementById(`ref-${field}`);
        if (!textarea) return;
        
        textarea.value = refs[field] || "";
        
        textarea.addEventListener('input', (e) => {
            appData.months[CURRENT_MONTH].reflection[field] = e.target.value;
            savePlannerData(appData);
        });
    });
}

// Điểm kích hoạt toàn bộ hệ thống
document.addEventListener('DOMContentLoaded', () => {
    initWeeklyChart();
    renderMonthTasks();
    loadReflections();
    renderHabitUI();
});

// ==========================================
// MODULE: HABIT TRACKER
// ==========================================

function renderHabitUI() {
    const grid = document.getElementById('habit-grid');
    if (!grid || !appData || !appData.months[CURRENT_MONTH] || !appData.months[CURRENT_MONTH].habits) return;
    
    const habits = appData.months[CURRENT_MONTH].habits;
    let html = '';

    // Hàng 1: Ngày 1->31 & Biểu đồ cột mini
    html += `<div class="habit-row" style="border-bottom: 2px solid #666; background: #e5cdb4;">
                <div class="habit-cell" style="border:none;"></div>
                <div class="habit-cell" style="border:none; font-weight:bold;">%</div>`;
    
    for (let d = 0; d < 31; d++) {
        let totalHabits = habits.length;
        let completedToday = habits.filter(h => h.days[d] === true).length;
        let dayPercent = totalHabits === 0 ? 0 : Math.round((completedToday / totalHabits) * 100);

        html += `<div class="habit-cell">
                    <div class="mini-chart-container" title="${dayPercent}% hoàn thành">
                        <div class="mini-chart-bar" style="height: ${dayPercent}%;"></div>
                    </div>
                    <div class="day-number">${d + 1}</div>
                 </div>`;
    }
    html += `</div>`;

    // Hàng 2 trở đi: In danh sách thói quen
    habits.forEach((habit) => {
        let daysCompleted = habit.days.filter(Boolean).length;
        let habitPercent = Math.round((daysCompleted / 31) * 100);
        let bgCol = habitPercent >= 80 ? '#769784' : habitPercent >= 50 ? '#d1a88f' : '#e8b4b8';

        html += `<div class="habit-row">
                    <div class="habit-cell habit-name-wrap">
                        <span>${habit.name}</span>
                        <button class="habit-del-btn" onclick="deleteMonthHabit(${habit.id})">×</button>
                    </div>
                    <div class="habit-cell habit-percent" style="background: ${bgCol};">${habitPercent}%</div>`;
        
        // In ra 31 ô checkbox cho từng ngày
        for (let d = 0; d < 31; d++) {
            let isChecked = habit.days[d] ? 'checked' : '';
            html += `<div class="habit-cell">
                        <input type="checkbox" ${isChecked} onchange="toggleHabitDay(${habit.id}, ${d})" style="transform: scale(1.3); cursor: pointer;">
                     </div>`;
        }
        html += `</div>`;
    });

    grid.innerHTML = html;
}

window.toggleHabitDay = function(habitId, dayIndex) {
    const habit = appData.months[CURRENT_MONTH].habits.find(h => h.id === habitId);
    if (habit) {
        habit.days[dayIndex] = !habit.days[dayIndex];
        savePlannerData(appData);
        renderHabitUI(); 
    }
};

window.deleteMonthHabit = function(habitId) {
    if(confirm("Xóa thói quen này? (Lịch sử đánh dấu sẽ bị mất)")) {
        appData.months[CURRENT_MONTH].habits = appData.months[CURRENT_MONTH].habits.filter(h => h.id !== habitId);
        savePlannerData(appData);
        renderHabitUI();
    }
};

window.addMonthHabit = function() {
    const input = document.getElementById('new-habit-input');
    const name = input.value.trim();
    if (name !== "") {
        const newHabit = {
            id: Date.now(),
            name: name,
            days: new Array(31).fill(false)
        };
        appData.months[CURRENT_MONTH].habits.push(newHabit);
        savePlannerData(appData);
        input.value = '';
        renderHabitUI();
    }
};