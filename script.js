// 数据存储键名
const STORAGE_KEY = 'flame-habits';
const BADGES_KEY = 'flame-badges';
const TODOS_KEY = 'flame-todos';
const TODO_BADGES_KEY = 'flame-todo-badges';

// 成就徽章配置
const BADGE_CONFIG = [
    { id: 'first', name: '初次尝试', emoji: '🌱', condition: '完成第一次打卡' },
    { id: 'week1', name: '坚持一周', emoji: '📅', condition: '连续打卡7天' },
    { id: 'week2', name: '两周达人', emoji: '🏃', condition: '连续打卡14天' },
    { id: 'month1', name: '月度冠军', emoji: '👑', condition: '连续打卡30天' },
    { id: 'month3', name: '季度王者', emoji: '🏆', condition: '连续打卡90天' },
    { id: 'habit5', name: '习惯收集者', emoji: '🎯', condition: '添加5个习惯' },
    { id: 'habit10', name: '习惯大师', emoji: '🌟', condition: '添加10个习惯' },
    { id: 'perfect7', name: '完美一周', emoji: '💯', condition: '一周内全部打卡完成' },
];

// 火焰等级配置
const FLAME_LEVELS = [
    { level: 1, minStreak: 0, name: '小火苗' },
    { level: 2, minStreak: 3, name: '火焰' },
    { level: 3, minStreak: 7, name: '烈焰' },
    { level: 4, minStreak: 14, name: '烈火' },
    { level: 5, minStreak: 30, name: '熊熊烈火' },
    { level: 6, minStreak: 60, name: '炎龙' },
    { level: 7, minStreak: 90, name: '炎龙之王' },
    { level: 8, minStreak: 180, name: '涅槃凤凰' },
    { level: 9, minStreak: 365, name: '不朽炎神' },
    { level: 10, minStreak: 1000, name: '永恒圣火' },
];

// 待办成就配置
const TODO_BADGE_CONFIG = [
    { id: 'todo-first', name: '初次尝试', emoji: '🌱', condition: '完成第一个待办任务' },
    { id: 'todo-5', name: '小试牛刀', emoji: '⚡', condition: '完成5个待办任务' },
    { id: 'todo-10', name: '渐入佳境', emoji: '🎯', condition: '完成10个待办任务' },
    { id: 'todo-25', name: '效率达人', emoji: '🚀', condition: '完成25个待办任务' },
    { id: 'todo-50', name: '任务终结者', emoji: '💪', condition: '完成50个待办任务' },
    { id: 'todo-100', name: '超级英雄', emoji: '🦸', condition: '完成100个待办任务' },
    { id: 'todo-perfect-day', name: '完美一天', emoji: '🌟', condition: '一天内完成所有任务' },
    { id: 'todo-urgent', name: '紧急救援', emoji: '🚨', condition: '完成一个高优先级任务' },
];

// 激励语句配置
const MOTIVATIONAL_MESSAGES = [
    '太棒了！继续保持！',
    '你真厉害！',
    '做得好！',
    '完美！',
    '太优秀了！',
    '你是最棒的！',
    '继续加油！',
    '胜利在望！',
];

// 全局状态
let habits = [];
let badges = [];
let currentMonth = new Date();
let todos = [];
let todoBadges = [];
let currentFilter = 'all';

// 初始化
function init() {
    loadData();
    loadTodos();
    renderHabits();
    renderHeatmap();
    renderCalendar();
    renderBadges();
    updateStats();
    renderTodos();
    updateTodoStats();
    renderTodoBadges();
}

function isLocalStorageAvailable() {
    try {
        const key = '__storage_test__';
        localStorage.setItem(key, key);
        localStorage.removeItem(key);
        return true;
    } catch (e) {
        return false;
    }
}

const STORAGE_AVAILABLE = isLocalStorageAvailable();

function safeParse(jsonString, defaultValue) {
    if (!jsonString) return defaultValue;
    try {
        return JSON.parse(jsonString);
    } catch (e) {
        console.warn('数据解析失败，使用默认值:', e);
        return defaultValue;
    }
}

function safeSave(key, data) {
    if (!STORAGE_AVAILABLE) return;
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
        console.warn('保存数据失败:', e);
    }
}

function safeGet(key, defaultValue) {
    if (!STORAGE_AVAILABLE) return defaultValue;
    try {
        const value = localStorage.getItem(key);
        return safeParse(value, defaultValue);
    } catch (e) {
        console.warn('获取数据失败:', e);
        return defaultValue;
    }
}

function loadData() {
    const saved = safeGet(STORAGE_KEY, null);
    const savedBadges = safeGet(BADGES_KEY, null);
    
    if (saved && Array.isArray(saved)) {
        habits = saved;
    } else {
        habits = [
            {
                id: '1',
                name: '早起跑步',
                icon: '🏃',
                frequency: 'daily',
                createdAt: new Date().toISOString(),
                records: generateMockRecords(30)
            },
            {
                id: '2',
                name: '阅读学习',
                icon: '📚',
                frequency: 'daily',
                createdAt: new Date().toISOString(),
                records: generateMockRecords(20)
            },
            {
                id: '3',
                name: '健身锻炼',
                icon: '💪',
                frequency: 'weekdays',
                createdAt: new Date().toISOString(),
                records: generateMockRecords(15)
            },
            {
                id: '4',
                name: '喝水八杯',
                icon: '💧',
                frequency: 'daily',
                createdAt: new Date().toISOString(),
                records: generateMockRecords(25)
            },
        ];
        saveData();
    }
    
    if (savedBadges && Array.isArray(savedBadges)) {
        badges = savedBadges;
    } else {
        badges = BADGE_CONFIG.map(b => ({ ...b, unlocked: false }));
        saveBadges();
    }
    
    if (!STORAGE_AVAILABLE) {
        alert('注意：浏览器存储功能不可用，数据将不会保存。');
    }
}

// 生成模拟记录数据
function generateMockRecords(days) {
    const records = [];
    const today = new Date();
    for (let i = days; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        // 随机生成打卡记录（约70%概率打卡）
        if (Math.random() > 0.3) {
            records.push({
                date: formatDate(date),
                completed: true
            });
        }
    }
    return records;
}

function saveData() {
    safeSave(STORAGE_KEY, habits);
}

function saveBadges() {
    safeSave(BADGES_KEY, badges);
}

// 格式化日期
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

// 获取今日日期字符串
function getToday() {
    return formatDate(new Date());
}

// 渲染习惯列表
function renderHabits() {
    const container = document.getElementById('habit-list');
    if (habits.length === 0) {
        container.innerHTML = '<div class="text-center py-12 text-white/50">还没有习惯，点击上方按钮添加吧！</div>';
        return;
    }
    
    container.innerHTML = habits.map(habit => {
        const today = getToday();
        const todayRecord = habit.records.find(r => r.date === today);
        const isCompleted = todayRecord?.completed || false;
        const streak = calculateStreak(habit);
        
        return `
            <div class="habit-card ${isCompleted ? 'completed' : ''}" data-id="${habit.id}">
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-4">
                        <button 
                            class="check-btn ${isCompleted ? 'completed' : ''}" 
                            onclick="toggleCheck('${habit.id}')"
                            title="${isCompleted ? '取消打卡' : '点击打卡'}"
                        >
                            ${isCompleted ? '✓' : ''}
                        </button>
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="text-2xl">${habit.icon}</span>
                                <span class="text-white font-semibold">${habit.name}</span>
                            </div>
                            <div class="text-sm text-orange-300 flex items-center gap-2">
                                <span>🔥 ${streak}天</span>
                                <span class="text-white/50">·</span>
                                <span>${getFrequencyText(habit.frequency)}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button 
                            onclick="openEditModal('${habit.id}')" 
                            class="text-white/70 hover:text-white p-2"
                            title="编辑"
                        >
                            <i class="fas fa-edit"></i>
                        </button>
                        <button 
                            onclick="deleteHabit('${habit.id}')" 
                            class="text-white/70 hover:text-red-400 p-2"
                            title="删除"
                        >
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 获取频率文本
function getFrequencyText(frequency) {
    const map = {
        daily: '每天',
        weekdays: '工作日',
        weekend: '周末',
        custom: '自定义'
    };
    return map[frequency] || frequency;
}

function calculateStreak(habit) {
    if (!habit.records || habit.records.length === 0) return 0;
    
    const today = new Date();
    const todayStr = formatDate(today);
    
    const todayRecord = habit.records.find(r => r.date === todayStr);
    const hasTodayCompleted = todayRecord?.completed;
    
    let streak = 0;
    let startOffset = hasTodayCompleted ? 0 : 1;
    
    for (let i = startOffset; i <= 365; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = formatDate(checkDate);
        
        const record = habit.records.find(r => r.date === dateStr);
        if (record?.completed) {
            streak++;
        } else {
            break;
        }
    }
    
    return hasTodayCompleted ? streak + 1 : streak;
}

let lastCheckTime = 0;

function toggleCheck(habitId) {
    const now = Date.now();
    if (now - lastCheckTime < 500) {
        return;
    }
    lastCheckTime = now;
    
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    const today = getToday();
    const existingIndex = habit.records.findIndex(r => r.date === today);
    const wasCompleted = existingIndex >= 0 && habit.records[existingIndex].completed;
    
    if (existingIndex >= 0) {
        habit.records[existingIndex].completed = !habit.records[existingIndex].completed;
    } else {
        habit.records.push({
            date: today,
            completed: true
        });
    }
    
    saveData();
    renderHabits();
    renderHeatmap();
    renderCalendar();
    updateStats();
    checkBadges();
    
    if (!wasCompleted && habit.records.find(r => r.date === today)?.completed) {
        showSuccessAnimation();
    }
}

// 显示成功动画
function showSuccessAnimation() {
    const animation = document.getElementById('success-animation');
    animation.classList.remove('hidden');
    setTimeout(() => {
        animation.classList.add('hidden');
    }, 1000);
}

// 添加习惯
function openAddModal() {
    document.getElementById('add-modal').classList.remove('hidden');
    document.getElementById('habit-name').value = '';
    document.getElementById('habit-icon').value = '🎯';
    document.getElementById('habit-frequency').value = 'daily';
    
    // 清除图标选中状态
    document.querySelectorAll('.modal-content .icon-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
}

function closeAddModal() {
    document.getElementById('add-modal').classList.add('hidden');
}

function selectIcon(icon) {
    document.getElementById('habit-icon').value = icon;
    document.querySelectorAll('.modal-content .icon-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

document.getElementById('habit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('habit-name').value.trim();
    const icon = document.getElementById('habit-icon').value;
    const frequency = document.getElementById('habit-frequency').value;
    
    if (!name) {
        alert('请输入习惯名称');
        return;
    }
    
    if (name.length > 20) {
        alert('习惯名称不能超过20个字符');
        return;
    }
    
    const newHabit = {
        id: Date.now().toString(),
        name,
        icon,
        frequency,
        createdAt: new Date().toISOString(),
        records: []
    };
    
    habits.push(newHabit);
    saveData();
    closeAddModal();
    renderHabits();
    updateStats();
    checkBadges();
});

// 编辑习惯
function openEditModal(habitId) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    document.getElementById('edit-id').value = habit.id;
    document.getElementById('edit-name').value = habit.name;
    document.getElementById('edit-icon').value = habit.icon;
    document.getElementById('edit-frequency').value = habit.frequency;
    
    // 设置图标选中状态
    document.querySelectorAll('#edit-modal .icon-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.textContent === habit.icon);
    });
    
    document.getElementById('edit-modal').classList.remove('hidden');
}

function closeEditModal() {
    document.getElementById('edit-modal').classList.add('hidden');
}

function selectEditIcon(icon) {
    document.getElementById('edit-icon').value = icon;
    document.querySelectorAll('#edit-modal .icon-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

document.getElementById('edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('edit-id').value;
    const name = document.getElementById('edit-name').value.trim();
    const icon = document.getElementById('edit-icon').value;
    const frequency = document.getElementById('edit-frequency').value;
    
    if (!name) {
        alert('请输入习惯名称');
        return;
    }
    
    if (name.length > 20) {
        alert('习惯名称不能超过20个字符');
        return;
    }
    
    const habit = habits.find(h => h.id === id);
    if (habit) {
        habit.name = name;
        habit.icon = icon;
        habit.frequency = frequency;
        saveData();
        closeEditModal();
        renderHabits();
    }
});

// 删除习惯
function deleteHabit(habitId) {
    if (!confirm('确定要删除这个习惯吗？所有打卡记录也会被删除。')) {
        return;
    }
    
    habits = habits.filter(h => h.id !== habitId);
    saveData();
    renderHabits();
    renderHeatmap();
    renderCalendar();
    updateStats();
}

// 渲染热力图
function renderHeatmap() {
    const container = document.getElementById('heatmap');
    const today = new Date();
    const weeks = [];
    
    // 获取过去52周的数据
    for (let weekOffset = 51; weekOffset >= 0; weekOffset--) {
        const week = [];
        for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
            const date = new Date(today);
            date.setDate(date.getDate() - (weekOffset * 7 + (6 - dayOffset)));
            week.push({
                date: formatDate(date),
                count: getDayCompletionCount(date)
            });
        }
        weeks.push(week);
    }
    
    // 获取星期标题
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    let html = '<div class="flex gap-1 mb-2 text-xs text-white/50">';
    weekDays.forEach(day => {
        html += `<div style="width: 14px; text-align: center;">${day}</div>`;
    });
    html += '</div>';
    
    // 渲染热力图格子
    weeks.forEach((week, weekIndex) => {
        html += '<div class="flex gap-1">';
        week.forEach((day) => {
            const level = getHeatLevel(day.count);
            html += `<div 
                class="heatmap-cell heatmap-level-${level}" 
                title="${day.date}: ${day.count}个习惯完成"
            ></div>`;
        });
        html += '</div>';
    });
    
    html += '<div class="flex justify-between mt-2 text-xs text-white/50">';
    const monthLabels = [];
    for (let i = 12; i >= 0; i--) {
        const date = new Date(today);
        date.setMonth(date.getMonth() - i);
        monthLabels.push(`<span>${date.getMonth() + 1}月</span>`);
    }
    html += monthLabels.join('');
    html += '</div>';
    
    container.innerHTML = html;
}

// 获取某天完成的习惯数
function getDayCompletionCount(date) {
    const dateStr = formatDate(date);
    return habits.filter(h => 
        h.records.some(r => r.date === dateStr && r.completed)
    ).length;
}

// 获取热力等级
function getHeatLevel(count) {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count <= 4) return 3;
    return 4;
}

// 渲染日历
function renderCalendar() {
    const container = document.getElementById('calendar');
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    // 更新月份标题
    document.getElementById('current-month').textContent = `${year}年${month + 1}月`;
    
    // 获取当月第一天和最后一天
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // 获取第一天是星期几
    const startDay = firstDay.getDay();
    
    // 获取上月最后几天
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    
    // 构建日历数据
    const calendarDays = [];
    
    // 上月末尾
    for (let i = startDay - 1; i >= 0; i--) {
        const date = new Date(year, month - 1, prevMonthLastDay - i);
        calendarDays.push({
            date: formatDate(date),
            day: prevMonthLastDay - i,
            isCurrentMonth: false,
            isToday: false,
            completed: isDayCompleted(date)
        });
    }
    
    // 当月
    for (let i = 1; i <= lastDay.getDate(); i++) {
        const date = new Date(year, month, i);
        calendarDays.push({
            date: formatDate(date),
            day: i,
            isCurrentMonth: true,
            isToday: isToday(date),
            completed: isDayCompleted(date)
        });
    }
    
    // 下月开头（补满6行）
    const remaining = 42 - calendarDays.length;
    for (let i = 1; i <= remaining; i++) {
        const date = new Date(year, month + 1, i);
        calendarDays.push({
            date: formatDate(date),
            day: i,
            isCurrentMonth: false,
            isToday: false,
            completed: isDayCompleted(date)
        });
    }
    
    // 渲染日历
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    let html = '<div class="grid grid-cols-7 gap-1 mb-2 text-xs text-white/50">';
    weekDays.forEach(day => {
        html += `<div class="text-center py-1">${day}</div>`;
    });
    html += '</div>';
    
    html += '<div class="calendar-grid">';
    calendarDays.forEach(day => {
        let classes = 'calendar-day';
        if (!day.isCurrentMonth) classes += ' other-month';
        if (day.isToday) classes += ' today';
        if (day.completed) classes += ' completed';
        
        html += `<div class="${classes}" title="${day.date}">${day.day}</div>`;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

// 判断是否是今天
function isToday(date) {
    return formatDate(date) === getToday();
}

// 判断某天是否有打卡完成
function isDayCompleted(date) {
    const dateStr = formatDate(date);
    return habits.some(h => h.records.some(r => r.date === dateStr && r.completed));
}

// 切换月份
function changeMonth(delta) {
    currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1);
    renderCalendar();
}

// 更新统计数据
function updateStats() {
    const today = getToday();
    
    // 今日打卡数
    const todayCount = habits.filter(h => 
        h.records.some(r => r.date === today && r.completed)
    ).length;
    document.getElementById('today-count').textContent = todayCount;
    
    // 本周完成数
    const weekCount = getWeekCompletionCount();
    document.getElementById('week-count').textContent = weekCount;
    
    // 徽章数
    const badgeCount = badges.filter(b => b.unlocked).length;
    document.getElementById('badge-count').textContent = badgeCount;
    
    // 最长连续天数
    const maxStreak = getMaxStreak();
    document.getElementById('max-streak').textContent = maxStreak;
    document.getElementById('total-streak').textContent = `${maxStreak}天`;
    
    // 火焰等级
    const flameLevel = getFlameLevel(maxStreak);
    document.getElementById('flame-level').textContent = `Lv.${flameLevel.level}`;
}

// 获取本周完成数
function getWeekCompletionCount() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    let count = 0;
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + i);
        count += getDayCompletionCount(date);
    }
    return count;
}

// 获取最长连续天数
function getMaxStreak() {
    if (habits.length === 0) return 0;
    
    // 获取所有打卡日期
    const allDates = new Set();
    habits.forEach(h => {
        h.records.forEach(r => {
            if (r.completed) {
                allDates.add(r.date);
            }
        });
    });
    
    if (allDates.size === 0) return 0;
    
    // 转换为排序后的数组
    const sortedDates = Array.from(allDates).sort();
    
    // 计算最长连续天数
    let maxStreak = 1;
    let currentStreak = 1;
    
    for (let i = 1; i < sortedDates.length; i++) {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            currentStreak++;
            maxStreak = Math.max(maxStreak, currentStreak);
        } else {
            currentStreak = 1;
        }
    }
    
    return maxStreak;
}

// 获取火焰等级
function getFlameLevel(streak) {
    for (let i = FLAME_LEVELS.length - 1; i >= 0; i--) {
        if (streak >= FLAME_LEVELS[i].minStreak) {
            return FLAME_LEVELS[i];
        }
    }
    return FLAME_LEVELS[0];
}

// 渲染徽章
function renderBadges() {
    const container = document.getElementById('badges');
    container.innerHTML = badges.map(badge => `
        <div 
            class="badge-item ${badge.unlocked ? 'unlocked' : ''}"
            title="${badge.name}: ${badge.condition}"
        >
            <span>${badge.emoji}</span>
            <span class="text-xs text-white/70 mt-1">${badge.name}</span>
        </div>
    `).join('');
}

function hasCompletedAnyCheckin() {
    return habits.some(h => h.records.some(r => r.completed));
}

function checkBadges() {
    const today = getToday();
    const todayCompleted = habits.filter(h => 
        h.records.some(r => r.date === today && r.completed)
    ).length;
    const totalHabits = habits.length;
    const maxStreak = getMaxStreak();
    const hasAnyCheckin = hasCompletedAnyCheckin();
    
    badges.forEach(badge => {
        if (badge.unlocked) return;
        
        switch (badge.id) {
            case 'first':
                if (hasAnyCheckin) {
                    unlockBadge(badge.id);
                }
                break;
            case 'week1':
                if (maxStreak >= 7) {
                    unlockBadge(badge.id);
                }
                break;
            case 'week2':
                if (maxStreak >= 14) {
                    unlockBadge(badge.id);
                }
                break;
            case 'month1':
                if (maxStreak >= 30) {
                    unlockBadge(badge.id);
                }
                break;
            case 'month3':
                if (maxStreak >= 90) {
                    unlockBadge(badge.id);
                }
                break;
            case 'habit5':
                if (totalHabits >= 5) {
                    unlockBadge(badge.id);
                }
                break;
            case 'habit10':
                if (totalHabits >= 10) {
                    unlockBadge(badge.id);
                }
                break;
            case 'perfect7':
                if (isPerfectWeek()) {
                    unlockBadge(badge.id);
                }
                break;
        }
    });
}

// 判断是否完美一周
function isPerfectWeek() {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(date.getDate() + i);
        const dateStr = formatDate(date);
        
        // 检查是否所有习惯都完成了
        const allCompleted = habits.every(h => 
            h.records.some(r => r.date === dateStr && r.completed)
        );
        
        if (!allCompleted) return false;
    }
    
    return true;
}

// 解锁徽章
function unlockBadge(badgeId) {
    const badge = badges.find(b => b.id === badgeId);
    if (badge && !badge.unlocked) {
        badge.unlocked = true;
        saveBadges();
        renderBadges();
        updateStats();
        
        // 显示解锁提示
        alert(`🎉 恭喜解锁成就：${badge.name}！`);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);

// ==================== 待办清单功能 ====================

// 标签页切换
function switchTab(tab) {
    const habitsSection = document.getElementById('habits-section');
    const todosSection = document.getElementById('todos-section');
    const tabHabits = document.getElementById('tab-habits');
    const tabTodos = document.getElementById('tab-todos');
    
    if (tab === 'habits') {
        habitsSection.classList.remove('hidden');
        todosSection.classList.add('hidden');
        tabHabits.classList.add('active');
        tabTodos.classList.remove('active');
    } else {
        habitsSection.classList.add('hidden');
        todosSection.classList.remove('hidden');
        tabHabits.classList.remove('active');
        tabTodos.classList.add('active');
    }
}

// 加载待办事项
function loadTodos() {
    const savedTodos = safeGet(TODOS_KEY, null);
    const savedTodoBadges = safeGet(TODO_BADGES_KEY, null);
    
    if (savedTodos && Array.isArray(savedTodos)) {
        todos = savedTodos;
    } else {
        todos = [];
    }
    
    if (savedTodoBadges && Array.isArray(savedTodoBadges)) {
        todoBadges = savedTodoBadges;
    } else {
        todoBadges = TODO_BADGE_CONFIG.map(b => ({ ...b, unlocked: false }));
        saveTodoBadges();
    }
}

// 保存待办事项
function saveTodos() {
    safeSave(TODOS_KEY, todos);
}

// 保存待办徽章
function saveTodoBadges() {
    safeSave(TODO_BADGES_KEY, todoBadges);
}

// 渲染待办列表
function renderTodos() {
    const container = document.getElementById('todo-list');
    
    let filteredTodos = [];
    if (currentFilter === 'all') {
        filteredTodos = todos;
    } else if (currentFilter === 'pending') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }
    
    // 按优先级和截止时间排序
    filteredTodos.sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (a.deadline && b.deadline) {
            return new Date(a.deadline) - new Date(b.deadline);
        }
        return a.deadline ? -1 : 1;
    });
    
    if (filteredTodos.length === 0) {
        container.innerHTML = '<div class="text-center py-12 text-white/50">暂无待办事项</div>';
        return;
    }
    
    container.innerHTML = filteredTodos.map(todo => {
        const priorityEmoji = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };
        
        const deadlineText = todo.deadline 
            ? formatDeadline(todo.deadline) 
            : '';
        
        const isOverdue = todo.deadline && !todo.completed && new Date(todo.deadline) < new Date();
        
        return `
            <div class="todo-card ${todo.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}" data-id="${todo.id}">
                <div class="flex items-start gap-3">
                    <button 
                        class="todo-check-btn ${todo.completed ? 'completed' : ''}" 
                        onclick="toggleTodo('${todo.id}')"
                        title="${todo.completed ? '标记为未完成' : '标记为已完成'}"
                    >
                        ${todo.completed ? '✓' : ''}
                    </button>
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-1">
                            <span>${priorityEmoji[todo.priority]}</span>
                            <span class="text-white font-semibold ${todo.completed ? 'line-through opacity-60' : ''}">${escapeHtml(todo.text)}</span>
                        </div>
                        ${deadlineText ? `
                            <div class="text-sm ${isOverdue ? 'text-red-400' : 'text-orange-300'} flex items-center gap-1">
                                <i class="fas fa-clock"></i>
                                <span>${deadlineText}</span>
                                ${isOverdue ? '<span class="text-red-400 font-semibold">(已过期)</span>' : ''}
                            </div>
                        ` : ''}
                    </div>
                    <div class="flex items-center gap-2">
                        <button 
                            onclick="openEditTodoModal('${todo.id}')" 
                            class="text-white/70 hover:text-white p-2"
                            title="编辑"
                        >
                            <i class="fas fa-edit"></i>
                        </button>
                        <button 
                            onclick="deleteTodo('${todo.id}')" 
                            class="text-white/70 hover:text-red-400 p-2"
                            title="删除"
                        >
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 格式化截止时间
function formatDeadline(deadline) {
    const date = new Date(deadline);
    const now = new Date();
    const diff = date - now;
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    if (Math.abs(diff) < 86400000) { // 24小时内
        if (diff < 0) {
            return `已过期 ${hours}:${minutes}`;
        } else if (diff < 3600000) { // 1小时内
            return `即将到期 ${Math.floor(diff / 60000)}分钟后`;
        }
        return `今天 ${hours}:${minutes}`;
    }
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// HTML转义
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 添加待办事项
document.getElementById('todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const text = document.getElementById('todo-input').value.trim();
    const deadline = document.getElementById('todo-deadline').value;
    const priority = document.getElementById('todo-priority').value;
    
    if (!text) {
        alert('请输入任务内容');
        return;
    }
    
    if (text.length > 100) {
        alert('任务内容不能超过100个字符');
        return;
    }
    
    const newTodo = {
        id: Date.now().toString(),
        text,
        deadline: deadline || null,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    saveTodos();
    
    // 清空表单
    document.getElementById('todo-input').value = '';
    document.getElementById('todo-deadline').value = '';
    document.getElementById('todo-priority').value = 'medium';
    
    renderTodos();
    updateTodoStats();
    checkTodoBadges();
});

// 切换待办完成状态
function toggleTodo(todoId) {
    const todo = todos.find(t => t.id === todoId);
    if (!todo) return;
    
    const wasCompleted = todo.completed;
    todo.completed = !todo.completed;
    
    if (todo.completed) {
        todo.completedAt = new Date().toISOString();
    } else {
        delete todo.completedAt;
    }
    
    saveTodos();
    renderTodos();
    updateTodoStats();
    
    // 显示激励动画
    if (!wasCompleted && todo.completed) {
        showTodoSuccessAnimation();
        checkTodoBadges();
    }
}

// 显示待办完成动画
function showTodoSuccessAnimation() {
    const animation = document.getElementById('todo-success-animation');
    const message = document.getElementById('todo-success-message');
    message.textContent = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
    
    animation.classList.remove('hidden');
    setTimeout(() => {
        animation.classList.add('hidden');
    }, 1500);
}

// 删除待办事项
function deleteTodo(todoId) {
    if (!confirm('确定要删除这个待办事项吗？')) {
        return;
    }
    
    todos = todos.filter(t => t.id !== todoId);
    saveTodos();
    renderTodos();
    updateTodoStats();
}

// 打开编辑待办弹窗
function openEditTodoModal(todoId) {
    const todo = todos.find(t => t.id === todoId);
    if (!todo) return;
    
    document.getElementById('edit-todo-id').value = todo.id;
    document.getElementById('edit-todo-text').value = todo.text;
    document.getElementById('edit-todo-deadline').value = todo.deadline || '';
    document.getElementById('edit-todo-priority').value = todo.priority;
    
    document.getElementById('edit-todo-modal').classList.remove('hidden');
}

// 关闭编辑待办弹窗
function closeEditTodoModal() {
    document.getElementById('edit-todo-modal').classList.add('hidden');
}

// 编辑待办表单提交
document.getElementById('edit-todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('edit-todo-id').value;
    const text = document.getElementById('edit-todo-text').value.trim();
    const deadline = document.getElementById('edit-todo-deadline').value;
    const priority = document.getElementById('edit-todo-priority').value;
    
    if (!text) {
        alert('请输入任务内容');
        return;
    }
    
    if (text.length > 100) {
        alert('任务内容不能超过100个字符');
        return;
    }
    
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.text = text;
        todo.deadline = deadline || null;
        todo.priority = priority;
        saveTodos();
        closeEditTodoModal();
        renderTodos();
        updateTodoStats();
    }
});

// 筛选待办事项
function filterTodos(filter) {
    currentFilter = filter;
    
    // 更新筛选按钮状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`filter-${filter}`).classList.add('active');
    
    renderTodos();
}

// 更新待办统计
function updateTodoStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;
    const trophies = todoBadges.filter(b => b.unlocked).length;
    
    document.getElementById('todo-total').textContent = total;
    document.getElementById('todo-pending').textContent = pending;
    document.getElementById('todo-completed').textContent = completed;
    document.getElementById('todo-trophies').textContent = trophies;
    
    // 更新进度条
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('todo-progress-text').textContent = `${progress}%`;
    document.getElementById('todo-progress-bar').style.width = `${progress}%`;
}

// 渲染待办徽章
function renderTodoBadges() {
    const container = document.getElementById('todo-badges');
    container.innerHTML = todoBadges.map(badge => `
        <div 
            class="badge-item ${badge.unlocked ? 'unlocked' : ''}"
            title="${badge.name}: ${badge.condition}"
        >
            <span>${badge.emoji}</span>
            <span class="text-xs text-white/70 mt-1">${badge.name}</span>
        </div>
    `).join('');
}

// 检查待办成就
function checkTodoBadges() {
    const completedCount = todos.filter(t => t.completed).length;
    const hasHighPriorityCompleted = todos.some(t => t.completed && t.priority === 'high');
    
    // 检查完美一天（今天所有任务都完成了）
    const today = new Date().toISOString().split('T')[0];
    const todayTodos = todos.filter(t => t.createdAt.startsWith(today));
    const todayCompleted = todayTodos.filter(t => t.completed);
    const isPerfectDay = todayTodos.length > 0 && todayTodos.length === todayCompleted.length;
    
    todoBadges.forEach(badge => {
        if (badge.unlocked) return;
        
        switch (badge.id) {
            case 'todo-first':
                if (completedCount >= 1) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-5':
                if (completedCount >= 5) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-10':
                if (completedCount >= 10) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-25':
                if (completedCount >= 25) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-50':
                if (completedCount >= 50) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-100':
                if (completedCount >= 100) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-perfect-day':
                if (isPerfectDay) {
                    unlockTodoBadge(badge.id);
                }
                break;
            case 'todo-urgent':
                if (hasHighPriorityCompleted) {
                    unlockTodoBadge(badge.id);
                }
                break;
        }
    });
}

// 解锁待办徽章
function unlockTodoBadge(badgeId) {
    const badge = todoBadges.find(b => b.id === badgeId);
    if (badge && !badge.unlocked) {
        badge.unlocked = true;
        saveTodoBadges();
        renderTodoBadges();
        updateTodoStats();
        
        // 显示解锁提示
        setTimeout(() => {
            alert(`🎉 恭喜解锁成就：${badge.name}！`);
        }, 500);
    }
}