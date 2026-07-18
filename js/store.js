// Đổi tên Key để ép trình duyệt nhận dữ liệu mới (Cache Busting)
const PLANNER_STORAGE_KEY = '2026_Planner_Advanced_DB_V3';

const initialPlannerData = {
    currentMonth: 1,
    
    yearlyGoals: {
        priority: [
            { id: 101, text: "Xây dựng thói quen sống kín đáo", done: false },
            { id: 102, text: "Giữ vững kỷ luật bản thân tối đa", done: false }
        ],
        regular: [
            { id: 103, text: "Chăm lo việc cá nhân, hạn chế bao đồng", done: false },
            { id: 104, text: "Yêu thương nâng niu cơ thể", done: false }
        ]
    },
    quarters: {
        1: { 
            goals: { priority: [], regular: [] },
            reflection: { good: "", lesson: "", focus: "" }
        },
        2: { 
            goals: { priority: [], regular: [] },
            reflection: { good: "", lesson: "", focus: "" }
        },
        3: { 
            goals: { priority: [], regular: [] },
            reflection: { good: "", lesson: "", focus: "" }
        },
        4: { 
            goals: { priority: [], regular: [] },
            reflection: { good: "", lesson: "", focus: "" }
        }
    },

    months: {
        // ================= THÁNG 1 =================
        1: { 
            goals: {
                priority: [
                    { id: 201, text: "Nghiên cứu và thực hành lỗ hổng SQL Injection & CSRF", done: false },
                    { id: 202, text: "Tập Calisthenics đều đặn (Mục tiêu Slim Fit)", done: false }
                ],
                medium: [
                    { id: 203, text: "Đọc và phân tích lá số Tử Vi đầu năm", done: false },
                    { id: 204, text: "Lên danh sách chuẩn bị đồ đi học quân sự", done: false },
                    { id: 205, text: "Cập nhật bài viết Write-up lên blog Li9Ht7 của Quang Linh", done: false }
                ],
                regular: [
                    { id: 206, text: "Leo rank chuỗi thắng FC Mobile / Total Football", done: false },
                    { id: 207, text: "Theo dõi tin tức chuyển nhượng Man City & PSG", done: false },
                    { id: 208, text: "Dành thời gian chơi với em trai", done: false },
                    { id: 209, text: "Uống đủ 2 lít nước mỗi ngày", done: false },
                    { id: 210, text: "Ngủ sớm trước 12h đêm", done: false }
                ]
            },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: [
                { id: 301, name: "Dậy lúc 5H sáng", days: new Array(31).fill(false) },
                { id: 302, name: "1H đọc sách", days: new Array(31).fill(false) },
                { id: 303, name: "Workout (Slim Fit)", days: new Array(31).fill(false) }
            ]
        },

        // ================= THÁNG 2 =================
        2: { 
            goals: { priority: [], medium: [], regular: [] }, // Để trống để bạn tự nhập mới trên web
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },

        // ================= THÁNG 3 =================
        3: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },
        // ================= THÁNG 4 =================
        4: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },
        // ================= THÁNG 5 =================
        5: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },
        // ================= THÁNG 6 =================
        6: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },
        // ================= THÁNG 7 =================
    7: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },
        // ================= THÁNG 8 =================
        8: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },// ================= THÁNG 9 =================
        9: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },// ================= THÁNG 10 =================
        10: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },// ================= THÁNG 11 =================
        11: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        },// ================= THÁNG 12 =================
        12: { 
            goals: { priority: [], medium: [], regular: [] },
            reflection: { good: "", lesson: "", grateful: "", focus: "" },
            habits: []
        }
        // Bạn có thể copy khối số 3, dán xuống dưới và sửa thành 4, 5, 6... đến 12 nhé!
    },

    dailyData: {}
};

function getPlannerData() {
    const data = localStorage.getItem(PLANNER_STORAGE_KEY);
    return data ? JSON.parse(data) : initialPlannerData;
}

function savePlannerData(data) {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(data));
}