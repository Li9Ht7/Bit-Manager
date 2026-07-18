// js/week-renderer.js

// Lấy số tháng hiện tại từ HTML (nếu không có thì mặc định là 1)
const CURRENT_MONTH = parseInt(document.body.getAttribute('data-month')) || 1;

const daysOfWeek = ['🍏 Monday', '🍎 Tuesday', '🍐 Wednesday', '🍊 Thursday', '🍋 Friday', '🍉 Saturday', '🍇 Sunday'];
let weekCharts = {}; 

function formatDateString(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// ==========================================
// 1. HÀM VẼ GIAO DIỆN CHÍNH
// ==========================================
function renderDynamicCalendar(year, monthIndex) {
    const container = document.getElementById('weeks-container');
    let allWeeksHTML = '';
    
    let firstDayOfMonth = new Date(year, monthIndex, 1);
    let startDayOfWeek = firstDayOfMonth.getDay();
    let shiftToMonday = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1; 
    let currentDate = new Date(year, monthIndex, 1 - shiftToMonday);
    
    let currentWeekNumber = 1;
    let isMonthFinished = false;
    let renderedDates = []; // Mảng lưu các ngày đã vẽ để gọi dữ liệu sau

    while (!isMonthFinished) {
        let daysHTML = '';

        // --- VÒNG LẶP 7 NGÀY ---
        for (let i = 0; i < 7; i++) {
            let dateStr = formatDateString(currentDate);
            let displayDay = currentDate.getDate();
            let displayMonth = currentDate.getMonth() + 1;
            let isOtherMonth = currentDate.getMonth() !== monthIndex ? 'opacity: 0.5;' : '';
            
            renderedDates.push(dateStr);

            daysHTML += `
                <div class="day-column" data-date="${dateStr}" style="${isOtherMonth}">
                    <div class="day-title">${daysOfWeek[i]} <br> <span style="font-weight:normal; font-size:0.8rem;">${displayDay}/${displayMonth}</span></div>
                    
                    <div class="day-chart-mockup"><div class="day-bar" id="day-bar-${dateStr}" style="height: 0%;"></div></div>
                    <div class="day-percent-text" id="day-pct-${dateStr}">0%</div>
                    
                    <div class="day-task-area" id="day-goals-${dateStr}"></div>
                    
                    <div class="day-note">
                        <div style="font-size:0.75rem; font-weight:bold; text-align:center;">Note</div>
                        <textarea id="day-note-${dateStr}" oninput="saveDayNote('${dateStr}')" placeholder="Ghi chú..."></textarea>
                    </div>
                </div>
            `;
            currentDate.setDate(currentDate.getDate() + 1);
        }

        // --- ĐÓNG GÓI KHỐI TUẦN ---
        allWeeksHTML += `
            <div class="week-block">
                <div class="week-top-section">
                    <div class="week-title-box">
                        <h2>Week ${currentWeekNumber}</h2>
                        <table class="stats-table" style="font-size: 0.8rem;">
                            <tr><th>Completed</th><th>In Progress</th><th>Total</th></tr>
                            <tr><td id="w-comp-${currentWeekNumber}">0</td><td id="w-prog-${currentWeekNumber}">0</td><td id="w-tot-${currentWeekNumber}">0</td></tr>
                        </table>
                    </div>
                    <div>
                        <div class="week-chart-container">
                            <canvas id="weekDonut-${currentWeekNumber}"></canvas>
                            <div class="week-chart-text" id="w-pct-${currentWeekNumber}">0%</div>
                        </div>
                    </div>
                    <div id="w-goals-${currentWeekNumber}"></div>
                    <div class="week-reflection-col">
                        <h3 style="text-align: center; margin-top:0; margin-bottom:5px; color:#333; font-size: 1rem;">Reflection</h3>
                        <textarea id="w-ref-${currentWeekNumber}-good" class="week-reflection-textarea" placeholder="1. Điều gì tôi đã làm tốt...?" oninput="saveWeekRef(${currentWeekNumber}, 'good')"></textarea>
                        <textarea id="w-ref-${currentWeekNumber}-lesson" class="week-reflection-textarea" placeholder="2. Bài học quan trọng nhất...?" oninput="saveWeekRef(${currentWeekNumber}, 'lesson')"></textarea>
                        <textarea id="w-ref-${currentWeekNumber}-grateful" class="week-reflection-textarea" placeholder="3. Tôi biết ơn về..." oninput="saveWeekRef(${currentWeekNumber}, 'grateful')"></textarea>
                        <textarea id="w-ref-${currentWeekNumber}-focus" class="week-reflection-textarea" placeholder="4. 3 mục tiêu cần tập trung tuần tới?" oninput="saveWeekRef(${currentWeekNumber}, 'focus')"></textarea>
                    </div>
                </div>
                <div class="daily-grid">${daysHTML}</div>
            </div>
        `;
        currentWeekNumber++;
        if (currentDate.getMonth() !== monthIndex) isMonthFinished = true;
    }

    container.innerHTML = allWeeksHTML;

    // --- KHỞI TẠO DỮ LIỆU SAU KHI VẼ HTML ---
    for (let w = 1; w < currentWeekNumber; w++) {
        renderWeekGoalsAndStats(w);
        loadWeekReflections(w);
    }
    
    // Khởi tạo dữ liệu cho tất cả các Ngày
    renderedDates.forEach(dateStr => {
        renderDayGoalsAndStats(dateStr);
        loadDayNote(dateStr);
    });

    // --- KHỞI TẠO DỮ LIỆU SAU KHI VẼ HTML ---
    for (let w = 1; w < currentWeekNumber; w++) {
        renderWeekGoalsAndStats(w);
        loadWeekReflections(w);
    }
    
    renderedDates.forEach(dateStr => {
        renderDayGoalsAndStats(dateStr);
        loadDayNote(dateStr);
    });

    // [THÊM MỚI] Đồng bộ biểu đồ tổng ở phần đầu trang
    if (typeof updateWeeklyBarChart === 'function') {
        updateWeeklyBarChart();
    }
}


// ==========================================
// 2. LOGIC CỦA TUẦN (Giữ nguyên bài trước)
// ==========================================
function initWeekData(w) {
    if (!appData.months[CURRENT_MONTH].weeks) appData.months[CURRENT_MONTH].weeks = {};
    if (!appData.months[CURRENT_MONTH].weeks[w]) {
        appData.months[CURRENT_MONTH].weeks[w] = { goals: { priority: [], regular: [] }, reflection: { good: "", lesson: "", grateful: "", focus: "" } };
    }
}

window.renderWeekGoalsAndStats = function(w) {
    initWeekData(w);
    const weekData = appData.months[CURRENT_MONTH].weeks[w];
    const goalsContainer = document.getElementById(`w-goals-${w}`);
    
    let html = '';
    ['priority', 'regular'].forEach(type => {
        let badge = type === 'priority' ? 'Prio' : 'Reg';
        let badgeClass = type === 'priority' ? 'priority-badge' : 'regular-badge';

        html += `
        <div class="task-grid ${type === 'regular' ? 'mt-10' : ''}">
            <div class="vertical-badge ${badgeClass}">${badge}</div>
            <div style="display: flex; flex-direction: column; width: 100%;">
                <div class="task-items">`;
        
        weekData.goals[type].forEach(task => {
            html += `
                <div class="task-item ${task.done ? 'completed' : ''}" style="padding: 2px;">
                    <div class="task-item-inner">
                        <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleWeekGoal(${w}, '${type}', ${task.id})">
                        <span>${task.text}</span>
                        <button class="delete-btn" onclick="deleteWeekGoal(${w}, '${type}', ${task.id})">×</button>
                    </div>
                </div>`;
        });
        
        html += `</div>
                <div class="add-task-box" style="padding: 2px;">
                    <input type="text" id="add-w${w}-${type}" placeholder="Thêm..." style="font-size: 0.8rem; padding: 2px;">
                    <button onclick="addWeekGoal(${w}, '${type}')" style="font-size: 0.8rem; padding: 2px 8px;">+</button>
                </div>
            </div>
        </div>`;
    });
    goalsContainer.innerHTML = html;

    const allTasks = [...weekData.goals.priority, ...weekData.goals.regular];
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.done).length;
    const progress = total - completed;

    document.getElementById(`w-comp-${w}`).innerText = completed;
    document.getElementById(`w-prog-${w}`).innerText = progress;
    document.getElementById(`w-tot-${w}`).innerText = total;

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    document.getElementById(`w-pct-${w}`).innerText = `${percent}%`;

    const canvas = document.getElementById(`weekDonut-${w}`);
    if (canvas) {
        if (!weekCharts[w]) {
            const ctx = canvas.getContext('2d');
            weekCharts[w] = new Chart(ctx, {
                type: 'doughnut',
                data: { datasets: [{ data: [completed, progress], backgroundColor: ['#cba18d', '#e0e0e0'], borderWidth: 0 }] },
                options: { cutout: '75%', responsive: true, maintainAspectRatio: false, plugins: { tooltip: { enabled: false } } }
            });
        } else {
            weekCharts[w].data.datasets[0].data = [completed, progress];
            weekCharts[w].update();
        }
    }
}

window.addWeekGoal = function(w, type) {
    const input = document.getElementById(`add-w${w}-${type}`);
    if (input.value.trim() !== "") {
        appData.months[CURRENT_MONTH].weeks[w].goals[type].push({ id: Date.now(), text: input.value.trim(), done: false });
        savePlannerData(appData); 
        renderWeekGoalsAndStats(w);
        
        // Cập nhật biểu đồ tổng
        if (window.updateWeeklyBarChart) updateWeeklyBarChart();
    }
}

window.deleteWeekGoal = function(w, type, taskId) {
    if(confirm("Xóa mục tiêu tuần này?")) {
        appData.months[CURRENT_MONTH].weeks[w].goals[type] = appData.months[CURRENT_MONTH].weeks[w].goals[type].filter(t => t.id !== taskId);
        savePlannerData(appData); 
        renderWeekGoalsAndStats(w);
        
        // Cập nhật biểu đồ tổng
        if (window.updateWeeklyBarChart) updateWeeklyBarChart();
    }
}

window.toggleWeekGoal = function(w, type, taskId) {
    const task = appData.months[CURRENT_MONTH].weeks[w].goals[type].find(t => t.id === taskId);
    if (task) { 
        task.done = !task.done; 
        savePlannerData(appData); 
        renderWeekGoalsAndStats(w); 
        
        // Cập nhật biểu đồ tổng
        if (window.updateWeeklyBarChart) updateWeeklyBarChart();
    }
}
window.saveWeekRef = function(w, field) {
    const val = document.getElementById(`w-ref-${w}-${field}`).value;
    appData.months[CURRENT_MONTH].weeks[w].reflection[field] = val; savePlannerData(appData);
}
function loadWeekReflections(w) {
    initWeekData(w);
    ['good', 'lesson', 'grateful', 'focus'].forEach(field => {
        const el = document.getElementById(`w-ref-${w}-${field}`);
        if (el) el.value = appData.months[CURRENT_MONTH].weeks[w].reflection[field] || "";
    });
}

// ==========================================
// 3. LOGIC CỦA NGÀY (TÍNH NĂNG MỚI)
// ==========================================
function initDayData(dateStr) {
    if (!appData.dailyData) appData.dailyData = {};
    if (!appData.dailyData[dateStr]) {
        appData.dailyData[dateStr] = { goals: { priority: [], regular: [] }, note: "" };
    }
}

window.renderDayGoalsAndStats = function(dateStr) {
    initDayData(dateStr);
    const dayData = appData.dailyData[dateStr];
    const goalsContainer = document.getElementById(`day-goals-${dateStr}`);
    if (!goalsContainer) return;
    
    let html = '';
    ['priority', 'regular'].forEach(type => {
        let badge = type === 'priority' ? 'Prio' : 'Reg';
        let badgeClass = type === 'priority' ? 'priority-badge' : 'regular-badge';

        html += `
        <div class="task-grid ${type === 'regular' ? 'mt-10' : ''}">
            <div class="vertical-badge ${badgeClass}">${badge}</div>
            <div style="display: flex; flex-direction: column; width: 100%;">
                <div class="task-items">`;
        
        dayData.goals[type].forEach(task => {
            html += `
                <div class="task-item ${task.done ? 'completed' : ''}">
                    <div class="task-item-inner">
                        <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleDayGoal('${dateStr}', '${type}', ${task.id})">
                        <span>${task.text}</span>
                        <button class="delete-btn" onclick="deleteDayGoal('${dateStr}', '${type}', ${task.id})">×</button>
                    </div>
                </div>`;
        });
        
        html += `</div>
                <div class="add-task-box">
                    <input type="text" id="add-d-${dateStr}-${type}" placeholder="Thêm...">
                    <button onclick="addDayGoal('${dateStr}', '${type}')">+</button>
                </div>
            </div>
        </div>`;
    });
    goalsContainer.innerHTML = html;

    // Tính toán % và điều chỉnh Cột
    const allTasks = [...dayData.goals.priority, ...dayData.goals.regular];
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.done).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    const bar = document.getElementById(`day-bar-${dateStr}`);
    const pctText = document.getElementById(`day-pct-${dateStr}`);
    
    if (bar) bar.style.height = `${percent}%`;
    if (pctText) pctText.innerText = `${percent}%`;
}

window.addDayGoal = function(dateStr, type) {
    const input = document.getElementById(`add-d-${dateStr}-${type}`);
    if (input.value.trim() !== "") {
        appData.dailyData[dateStr].goals[type].push({ id: Date.now(), text: input.value.trim(), done: false });
        savePlannerData(appData); renderDayGoalsAndStats(dateStr);
    }
}
window.deleteDayGoal = function(dateStr, type, taskId) {
    appData.dailyData[dateStr].goals[type] = appData.dailyData[dateStr].goals[type].filter(t => t.id !== taskId);
    savePlannerData(appData); renderDayGoalsAndStats(dateStr);
}
window.toggleDayGoal = function(dateStr, type, taskId) {
    const task = appData.dailyData[dateStr].goals[type].find(t => t.id === taskId);
    if (task) { task.done = !task.done; savePlannerData(appData); renderDayGoalsAndStats(dateStr); }
}

window.saveDayNote = function(dateStr) {
    const val = document.getElementById(`day-note-${dateStr}`).value;
    appData.dailyData[dateStr].note = val; savePlannerData(appData);
}
function loadDayNote(dateStr) {
    initDayData(dateStr);
    const el = document.getElementById(`day-note-${dateStr}`);
    if (el) el.value = appData.dailyData[dateStr].note || "";
}

// Chạy hàm
window.onload = function() { 
    // Trừ 1 vì trong JavaScript, Tháng 1 là index 0, Tháng 2 là index 1...
    renderDynamicCalendar(2026, CURRENT_MONTH - 1); 
};