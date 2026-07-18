let appData = getPlannerData();
let yearlyChartInstance = null;
let quarterBarChartInstance = null; // Biến quản lý biểu đồ 4 Quý

// =========================================
// 1. KHỞI TẠO DỮ LIỆU CHUẨN
// =========================================
function initYearlyData() {
    if (!appData.yearlyGoals) appData.yearlyGoals = { priority: [], medium: [], regular: [], reflection: {} };
    if (!appData.yearlyGoals.medium) appData.yearlyGoals.medium = [];
    if (!appData.yearlyGoals.reflection) {
        appData.yearlyGoals.reflection = { good: "", lesson: "", grateful: "", focus: "" };
    }
}

// =========================================
// 2. VẼ DANH SÁCH MỤC TIÊU NĂM
// =========================================
function renderYearlyGoals() {
    initYearlyData();
    const container = document.getElementById('yearly-goals-container');
    if (!container) return;

    let html = '';
    const types = [
        { key: 'priority', name: 'Priority', badgeClass: 'priority-badge', color: '#ffb3b3' },
        { key: 'medium', name: 'Medium', badgeClass: 'medium-badge', color: '#ffe6b3' }, 
        { key: 'regular', name: 'Regular', badgeClass: 'regular-badge', color: '#b3d9ff' }
    ];

    types.forEach((typeObj, index) => {
        let mtClass = index > 0 ? 'mt-10' : '';
        let styleMedium = typeObj.key === 'medium' ? 'background-color: #ffe6b3;' : ''; 

        html += `
        <div class="task-grid ${mtClass}">
            <div class="vertical-badge ${typeObj.badgeClass}" style="${styleMedium}">${typeObj.name}</div>
            <div style="display: flex; flex-direction: column; width: 100%;">
                <div class="task-items">`;

        appData.yearlyGoals[typeObj.key].forEach(task => {
            html += `
                <div class="task-item ${task.done ? 'completed' : ''}" style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center;">
                        <input type="checkbox" ${task.done ? 'checked' : ''} onchange="toggleYearlyGoal('${typeObj.key}', ${task.id})">
                        <span>${task.text}</span>
                    </div>
                    <button class="delete-btn" onclick="deleteYearlyGoal('${typeObj.key}', ${task.id})" style="border:none; background:transparent; color:#999; font-size: 1.2rem; cursor:pointer; padding: 0 5px;">×</button>
                </div>`;
        });

        html += `
                </div>
                <div style="padding: 5px; display: flex; border-top: 1px dashed #ccc; background: rgba(255,255,255,0.5);">
                    <input type="text" id="add-y-${typeObj.key}" placeholder="Thêm mục tiêu ${typeObj.name}..." style="flex: 1; padding: 4px; border: 1px solid #ccc; border-radius: 4px; font-family: inherit;">
                    <button onclick="addYearlyGoal('${typeObj.key}')" style="margin-left: 5px; padding: 4px 10px; background: #666; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight:bold;">+</button>
                </div>
            </div>
        </div>`;
    });

    container.innerHTML = html;
    updateYearlyStats(); 
}

// =========================================
// 3. THAO TÁC CRUD MỤC TIÊU NĂM
// =========================================
window.addYearlyGoal = function(type) {
    const input = document.getElementById(`add-y-${type}`);
    if (input && input.value.trim() !== "") {
        appData.yearlyGoals[type].push({ id: Date.now(), text: input.value.trim(), done: false });
        savePlannerData(appData);
        renderYearlyGoals();
    }
}

window.deleteYearlyGoal = function(type, id) {
    if(confirm("Bạn có chắc chắn muốn xóa mục tiêu năm này?")) {
        appData.yearlyGoals[type] = appData.yearlyGoals[type].filter(t => t.id !== id);
        savePlannerData(appData);
        renderYearlyGoals();
    }
}

window.toggleYearlyGoal = function(type, id) {
    const task = appData.yearlyGoals[type].find(t => t.id === id);
    if (task) {
        task.done = !task.done;
        savePlannerData(appData);
        renderYearlyGoals();
    }
}

// =========================================
// 4. VẼ BIỂU ĐỒ TRÒN (MỤC TIÊU NĂM)
// =========================================
function updateYearlyStats() {
    const allTasks = [
        ...(appData.yearlyGoals.priority || []),
        ...(appData.yearlyGoals.medium || []),
        ...(appData.yearlyGoals.regular || [])
    ];
    
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.done).length;
    const progress = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('y-comp').innerText = completed;
    document.getElementById('y-prog').innerText = progress;
    document.getElementById('y-tot').innerText = total;
    
    const pctEl = document.getElementById('y-pct');
    if(pctEl) pctEl.innerText = `${percent}%`;

    const canvas = document.getElementById('yearlyDonutChart');
    if (canvas) {
        if (!yearlyChartInstance) {
            const ctx = canvas.getContext('2d');
            yearlyChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: { datasets: [{ data: [completed, progress], backgroundColor: ['#ffffff', '#828a79'], borderWidth: 0 }] },
                options: { cutout: '75%', responsive: true, maintainAspectRatio: false, plugins: { tooltip: { enabled: false } } }
            });
        } else {
            yearlyChartInstance.data.datasets[0].data = [completed, progress];
            yearlyChartInstance.update();
        }
    }
}

// =========================================
// 5. LƯU & TẢI REFLECTION
// =========================================
window.saveYearlyRef = function(field) {
    const val = document.getElementById(`y-ref-${field}`).value;
    appData.yearlyGoals.reflection[field] = val;
    savePlannerData(appData);
}

function loadYearlyReflections() {
    initYearlyData();
    ['good', 'lesson', 'grateful', 'focus'].forEach(field => {
        const el = document.getElementById(`y-ref-${field}`);
        if (el) el.value = appData.yearlyGoals.reflection[field] || "";
    });
}

// =========================================
// 6. VẼ BIỂU ĐỒ CỘT 4 QUÝ (LẤY DỮ LIỆU THẬT)
// =========================================
function initQuarterBarChart() {
    const canvas = document.getElementById('quarterBarChart');
    if (!canvas) return;

    // --- THUẬT TOÁN: Tính % thật của 4 Quý ---
    let dynamicQData = [];
    for(let q = 1; q <= 4; q++) {
        // Kiểm tra xem ổ cứng đã có dữ liệu Quý chưa
        if(appData.quarters && appData.quarters[q] && appData.quarters[q].goals) {
            let allTasks = [...appData.quarters[q].goals.priority, ...appData.quarters[q].goals.regular];
            let total = allTasks.length;
            let comp = allTasks.filter(t => t.done).length;
            let pct = total === 0 ? 0 : Math.round((comp/total)*100);
            dynamicQData.push(pct);
        } else {
            dynamicQData.push(0);
        }
    }

    const ctx = canvas.getContext('2d');
    
    // Hủy biểu đồ cũ (nếu có) để vẽ lại biểu đồ mới tránh bị lỗi đè layer
    if (quarterBarChartInstance) {
        quarterBarChartInstance.destroy();
    }

    quarterBarChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            datasets: [{
                data: dynamicQData, // <--- Bơm dữ liệu thuật toán vào đây
                backgroundColor: '#cba18d',
                borderRadius: 4,
                barThickness: 45
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { min: 0, max: 100, ticks: { callback: value => value + '%' } } },
            plugins: { legend: { display: false } },
            animation: { duration: 500 }
        }
    });
}
// =========================================
// 7. BIỂU ĐỒ XU HƯỚNG 12 THÁNG (LẤY DỮ LIỆU THẬT)
// =========================================
let trendChartInstance = null;
let currentChartType = 'bar'; // Mặc định hiển thị biểu đồ Cột trước

// Thuật toán quét kho dữ liệu để tính % hoàn thành của 12 tháng
function getDynamicMonthlyData() {
    let monthlyRates = [];
    
    // Vòng lặp chạy từ Tháng 1 đến Tháng 12
    for (let i = 1; i <= 12; i++) {
        let monthData = appData.months[i];
        
        // Nếu tháng đó chưa có dữ liệu hoặc trống, mặc định là 0%
        if (!monthData || !monthData.goals) {
            monthlyRates.push(0);
            continue;
        }

        // Gom tất cả công việc của tháng đó lại thành 1 mảng
        let allTasks = [
            ...(monthData.goals.priority || []),
            ...(monthData.goals.medium || []),
            ...(monthData.goals.regular || [])
        ];
        
        let total = allTasks.length;
        let completed = allTasks.filter(t => t.done).length;
        let percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        // Đẩy con số % vào biểu đồ
        monthlyRates.push(percent);
    }
    
    return monthlyRates;
}

function initTrendChart() {
    const canvas = document.getElementById('yearlyTrendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (trendChartInstance) {
        trendChartInstance.destroy(); 
    }

    const isBar = currentChartType === 'bar';
    
    // Gọi hàm tính toán dữ liệu thật
    const realData = getDynamicMonthlyData();
    
    trendChartInstance = new Chart(ctx, {
        type: currentChartType,
        data: {
            labels: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
            datasets: [{
                data: realData, // <--- Bơm dữ liệu thật vào đây
                backgroundColor: isBar ? '#cba18d' : 'rgba(85, 91, 77, 0.1)', 
                borderColor: isBar ? 'transparent' : '#555b4d', 
                borderWidth: isBar ? 0 : 2.5,
                borderRadius: isBar ? 4 : 0,
                barThickness: 40,
                tension: 0.4, 
                fill: !isBar 
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { 
                y: { min: 0, max: 100, ticks: { callback: value => value + '%' } },
                x: { grid: { display: false } }
            },
            plugins: { legend: { display: false } },
            animation: { duration: 500 }
        }
    });
}

// Nút Bấm Chuyển Đổi
window.toggleTrendChart = function() {
    currentChartType = currentChartType === 'bar' ? 'line' : 'bar';
    
    const bgSection = document.getElementById('trend-section-bg');
    if (bgSection) {
        bgSection.style.backgroundColor = currentChartType === 'bar' ? '#fceade' : '#a4a99b';
    }

    initTrendChart();
}
// =========================================
// 8. HỆ THỐNG QUẢN LÝ 4 QUÝ (GIAO DIỆN CHUYÊN NGHIỆP MỚI)
// =========================================
let qChartInstances = {};

// Khởi tạo dữ liệu Quý nếu chưa có trong ổ cứng
function initQuarterData() {
    if(!appData.quarters) appData.quarters = {};
    for(let q=1; q<=4; q++) {
        if(!appData.quarters[q]) appData.quarters[q] = {};
        if(!appData.quarters[q].goals) appData.quarters[q].goals = { priority: [], regular: [] };
        if(!appData.quarters[q].reflection) appData.quarters[q].reflection = { good: "", lesson: "", grateful: "", focus: "" };
    }
}

// HÀM CHÍNH: Thợ xây tự động vẽ 4 Quý
function renderDynamicQuarters() {
    initQuarterData();
    const container = document.getElementById('dynamic-quarters-container');
    if (!container) return;

    let html = '';
    for (let q = 1; q <= 4; q++) {
        let m1 = (q - 1) * 3 + 1;
        let m2 = m1 + 1;
        let m3 = m2 + 1;
        
        // Màu sắc xen kẽ (Nâu kem cho Q1, Q3 / Xanh rêu cho Q2, Q4)
        let isKem = (q % 2 !== 0);
        let bgColor = isKem ? '#fceade' : '#a4b09b';
        let titleBg = isKem ? '#d1a88f' : '#828a79';

        html += `
        <div class="quarter-card q${q}" style="background-color: ${bgColor}; border: 2px solid #666; border-radius: 8px;">
            
            <!-- TIÊU ĐỀ QUÝ -->
            <h2 style="text-align: center; font-size: 3rem; color: #4a4a4a; padding: 15px 0; border-bottom: 2px solid #666; background-color: ${titleBg}; margin: 0;">Q${q}</h2>
            
            <!-- PHẦN 1: THỐNG KÊ QUÝ (Bảng số + Biểu đồ + Task Quý) -->
            <div style="display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 20px; padding: 20px; border-bottom: 2px solid #666; background: rgba(255,255,255,0.4);">
                
                <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <table class="stats-table" style="width:100%; font-size:0.9rem;">
                        <tr><th>Completed</th><th>In Progress</th><th>Total</th></tr>
                        <tr><td id="q${q}-comp">0</td><td id="q${q}-prog">0</td><td id="q${q}-tot">0</td></tr>
                    </table>
                </div>
                
                <div style="height: 150px; position: relative; display:flex; justify-content:center; align-items:center;">
                    <canvas id="q${q}DonutChart"></canvas>
                    <div class="chart-center-text" id="q${q}-pct" style="position:absolute; font-size:1.5rem; font-weight:bold; color:#333;">0%</div>
                </div>
                
                <div class="q-tasks-container">
                    ${renderQuarterTaskHTML(q, 'priority', '#ffb3b3')}
                    ${renderQuarterTaskHTML(q, 'regular', '#b3d9ff')}
                </div>
                
            </div>

            <!-- PHẦN 2: LƯỚI 3 THÁNG KÈM CHI TIẾT -->
            <div class="months-grid" style="display: grid; grid-template-columns: 1fr 1fr 1fr;">
                ${renderMonthHTML(m1)}
                ${renderMonthHTML(m2)}
                ${renderMonthHTML(m3)}
            </div>

            <!-- PHẦN 3: REFLECTION BẢNG NGANG NHƯ HÌNH -->
            <div style="padding: 20px; border-top: 2px solid #666; background-color: ${titleBg};">
                <h3 style="text-align: center; color: #333; margin-top: 0; margin-bottom: 15px; font-size: 1.5rem;">Reflection Q${q}</h3>
                <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 10px; align-items: center; background: rgba(255,255,255,0.5); padding: 15px; border-radius: 4px; border: 1px solid #666;">
                    <span style="font-weight:bold; color:#333;">Điều gì tôi đã làm tốt và muốn tiếp tục phát huy?</span>
                    <textarea id="q${q}-ref-good" oninput="saveQRef(${q}, 'good')" style="height:50px; resize:none; padding:5px; font-family:inherit; border: 1px solid #ccc;"></textarea>
                    
                    <span style="font-weight:bold; color:#333; border-top:1px dashed #666; padding-top:10px;">Bài học quan trọng nhất tôi rút ra được là gì?</span>
                    <textarea id="q${q}-ref-lesson" oninput="saveQRef(${q}, 'lesson')" style="height:50px; resize:none; padding:5px; font-family:inherit; border: 1px solid #ccc;"></textarea>
                    
                    <span style="font-weight:bold; color:#333; border-top:1px dashed #666; padding-top:10px;">Tôi biết ơn về việc ...</span>
                    <textarea id="q${q}-ref-grateful" oninput="saveQRef(${q}, 'grateful')" style="height:50px; resize:none; padding:5px; font-family:inherit; border: 1px solid #ccc;"></textarea>
                    
                    <span style="font-weight:bold; color:#333; border-top:1px dashed #666; padding-top:10px;">Ba mục tiêu tôi cần tập trung trong quý tiếp theo là?</span>
                    <textarea id="q${q}-ref-focus" oninput="saveQRef(${q}, 'focus')" style="height:50px; resize:none; padding:5px; font-family:inherit; border: 1px solid #ccc;"></textarea>
                </div>
            </div>
            
        </div>`;
    }
    container.innerHTML = html;

    // Nạp dữ liệu và vẽ chart cho cả 4 Quý
    for(let q=1; q<=4; q++){
        updateQuarterStatsAndChart(q);
        loadQuarterReflectionData(q);
    }
    initQuarterBarChart();
}

// ================= CÁC HÀM PHỤ TRỢ (TRỢ LÝ) =================

// Trợ lý 1: Vẽ danh sách Mục tiêu Quý (Có nút Thêm/Xóa)
function renderQuarterTaskHTML(q, type, color) {
    let tasks = appData.quarters[q].goals[type];
    let typeName = type.charAt(0).toUpperCase() + type.slice(1);
    let html = `
    <div class="task-grid" style="margin-bottom:10px; background: rgba(255,255,255,0.7); border:1px solid #666; display:flex;">
        <div style="writing-mode: vertical-rl; transform: rotate(180deg); background: ${color}; padding: 10px 5px; font-weight: bold; font-size: 0.85rem; text-align: center; border-right:1px solid #666;">${typeName}</div>
        <div style="flex:1; display:flex; flex-direction:column;">
            <div style="max-height:80px; overflow-y:auto; padding:5px;">`;
    tasks.forEach(t => {
        html += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:2px 0; border-bottom:1px dashed #ccc; ${t.done ? 'opacity:0.5; text-decoration:line-through;' : ''}">
                <div><input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleQGoal(${q}, '${type}', ${t.id})"> <span style="font-size:0.85rem;">${t.text}</span></div>
                <button onclick="deleteQGoal(${q}, '${type}', ${t.id})" style="border:none; background:transparent; color:red; cursor:pointer; font-weight:bold;">×</button>
            </div>`;
    });
    html += `</div>
            <div style="display:flex; border-top:1px solid #ccc;">
                <input type="text" id="add-q${q}-${type}" placeholder="Thêm mục tiêu..." style="flex:1; border:none; padding:5px; font-family:inherit; font-size:0.8rem; outline:none; background:transparent;">
                <button onclick="addQGoal(${q}, '${type}')" style="background:#666; color:white; border:none; padding:0 10px; cursor:pointer;">+</button>
            </div>
        </div>
    </div>`;
    return html;
}

// Trợ lý 2: Vẽ Chi tiết từng Tháng (Lấy dữ liệu từ file store tháng)
// Trợ lý 2: Vẽ Chi tiết từng Tháng (Bản tối giản - Minimalist)
function renderMonthHTML(m) {
    // 1. Mở kho lấy dữ liệu của tháng tương ứng
    if (!appData.months[m]) appData.months[m] = { goals: { priority: [], medium: [], regular: [] }, note: "" };
    let mData = appData.months[m];
    
    // 2. Thuật toán gom và tính % mục tiêu của tháng đó
    let allTasks = [...(mData.goals.priority||[]), ...(mData.goals.medium||[]), ...(mData.goals.regular||[])];
    let total = allTasks.length;
    let comp = allTasks.filter(t => t.done).length; // Đếm số mục tiêu ĐÃ TICK
    let pct = total === 0 ? 0 : Math.round((comp / total) * 100); // Công thức chia %
    
    let icons = ['🍏', '🍎', '🍏', '🍋', '🍒', '🍉', '🍍', '🥝', '🥥', '🍊', '🥑', '🍓'];
    let rightBorder = m % 3 === 0 ? 'none' : '2px solid #666'; // Xóa viền thừa ở cột cuối cùng

    // 3. Render giao diện HTML (Đã cắt bỏ phần danh sách text)
    return `
    <div class="month-column" style="display:flex; flex-direction:column; border-right: ${rightBorder};">
        <!-- Tên tháng -->
        <a href="thang${m}.html" class="month-link" style="text-align:center; font-size:1.5rem; font-weight:bold; color:#333; text-decoration:none; padding:15px; border-bottom:2px dashed #666; display:block;">${icons[m-1]} Tháng ${m}</a>
        
        <!-- Cột biểu đồ % (Đã thêm min-height để cột có không gian mọc lên) -->
        <div style="flex:1; min-height: 180px; display:flex; flex-direction:column; justify-content:flex-end; align-items:center; padding:20px 10px;">
            <div style="width:120px; background-color:#cba18d; height:${pct}%; transition: 0.5s; border-radius: 6px 6px 0 0;"></div>
            <p style="font-weight:bold; margin-top:10px; font-size:1.2rem;">${pct}%</p>
        </div>
        
        <!-- Ô Note -->
        <div style="border-top:2px dashed #666; display:flex; flex-direction:column;">
            <div style="text-align:center; font-size:0.8rem; font-weight:bold; background:rgba(0,0,0,0.1); padding:4px;">Note</div>
            <textarea oninput="saveMonthNote(${m}, this.value)" style="width:100%; height:70px; resize:none; border:none; background:rgba(255,255,255,0.5); padding:5px; font-family:inherit; font-size:0.85rem;">${mData.note || ''}</textarea>
        </div>
    </div>`;
}

// ================= CÁC HÀM CRUD (LƯU TRỮ VÀ TƯƠNG TÁC) =================

window.addQGoal = function(q, type) {
    const input = document.getElementById(`add-q${q}-${type}`);
    if(input && input.value.trim() !== "") {
        appData.quarters[q].goals[type].push({ id: Date.now(), text: input.value.trim(), done: false });
        savePlannerData(appData); renderDynamicQuarters();
    }
}

window.deleteQGoal = function(q, type, id) {
    if(confirm("Xóa mục tiêu Quý này?")) {
        appData.quarters[q].goals[type] = appData.quarters[q].goals[type].filter(t => t.id !== id);
        savePlannerData(appData); renderDynamicQuarters();
    }
}

window.toggleQGoal = function(q, type, id) {
    let task = appData.quarters[q].goals[type].find(t => t.id === id);
    if(task) { task.done = !task.done; savePlannerData(appData); renderDynamicQuarters(); }
}

window.saveQRef = function(q, field) {
    let val = document.getElementById(`q${q}-ref-${field}`).value;
    appData.quarters[q].reflection[field] = val; savePlannerData(appData);
}

window.saveMonthNote = function(m, val) {
    if(!appData.months[m]) appData.months[m] = {};
    appData.months[m].note = val; savePlannerData(appData);
}

function loadQuarterReflectionData(q) {
    ['good', 'lesson', 'grateful', 'focus'].forEach(field => {
        let el = document.getElementById(`q${q}-ref-${field}`);
        if(el) el.value = appData.quarters[q].reflection[field] || "";
    });
}

function updateQuarterStatsAndChart(q) {
    let allTasks = [...appData.quarters[q].goals.priority, ...appData.quarters[q].goals.regular];
    let total = allTasks.length;
    let comp = allTasks.filter(t=>t.done).length;
    let prog = total - comp;
    let pct = total === 0 ? 0 : Math.round((comp/total)*100);

    document.getElementById(`q${q}-comp`).innerText = comp;
    document.getElementById(`q${q}-prog`).innerText = prog;
    document.getElementById(`q${q}-tot`).innerText = total;
    document.getElementById(`q${q}-pct`).innerText = `${pct}%`;

    let canvas = document.getElementById(`q${q}DonutChart`);
    if(canvas) {
        let ctx = canvas.getContext('2d');
        let isKem = (q % 2 !== 0);
        let mainColor = isKem ? '#cba18d' : '#6b7561';
        
        if(qChartInstances[q]) qChartInstances[q].destroy();
        
        qChartInstances[q] = new Chart(ctx, {
            type: 'doughnut',
            data: { datasets: [{ data: [comp, prog], backgroundColor: [mainColor, 'rgba(0,0,0,0.1)'], borderWidth:0 }] },
            options: { cutout: '70%', responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}, tooltip:{enabled:false}} }
        });
    }
}
// =========================================
// 🚀 KÍCH HOẠT KHI TẢI TRANG
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    renderYearlyGoals();
    loadYearlyReflections();
    initQuarterBarChart();
    initTrendChart();
    renderDynamicQuarters();
});