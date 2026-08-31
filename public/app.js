// Colony Complaints Management System - Frontend JavaScript
const API_URL = '';
let currentComplaintId = null;
let currentReportData = null;
let currentLanguage = localStorage.getItem('language') || 'en';
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

// ============ PRIORITY FUNCTIONS (Must be defined early) ============
function getPriorityBadge(priority) {
    const priorityLower = (priority || 'Medium').toLowerCase();
    const icons = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    };
    return `<span class="priority-badge priority-${priorityLower}">
        ${icons[priorityLower] || icons.medium} ${priority || 'Medium'}
    </span>`;
}

// ============ WHATSAPP & COPY HELPERS ============
function getWhatsAppLink(number) {
    let digits = String(number).replace(/\D/g, '');
    // Pakistan format: 03001234567 -> 923001234567
    if (digits.startsWith('0')) digits = '92' + digits.substring(1);
    else if (digits.length === 10 && digits.startsWith('3')) digits = '92' + digits;
    return `https://wa.me/${digits}`;
}

function copyComplaintId(id) {
    const idText = '#' + String(id).padStart(4, '0');
    navigator.clipboard.writeText(idText).then(() => {
        showToast(`Complaint ID ${idText} copied!`, 'success');
    }).catch(() => {
        showToast('Failed to copy', 'error');
    });
}

function getPriorityColor(priority) {
    const colors = {
        high: '#dc2626',
        medium: '#d97706',
        low: '#059669'
    };
    return colors[(priority || 'Medium').toLowerCase()] || colors.medium;
}

// Translations
const translations = {
    en: {
        dashboard: 'Dashboard',
        complaints: 'Complaints',
        newComplaint: 'New Complaint',
        reports: 'Reports',
        pending: 'Pending',
        inProgress: 'Working',
        completed: 'Completed',
        today: 'Today',
        thisMonth: 'This Month',
        total: 'Total',
        recentComplaints: 'Recent Complaints',
        viewAll: 'View All',
        tradeSummary: 'Trade Summary (This Month)',
        date: 'Date',
        resident: 'Resident',
        trade: 'Trade',
        status: 'Status',
        allComplaints: 'All Complaints',
        search: 'Search...',
        allTrades: 'All Trades',
        allStatus: 'All Status',
        filter: 'Filter',
        reset: 'Reset',
        registerNewComplaint: 'Register New Complaint',
        residentName: 'Resident Name',
        flatNumber: 'Flat/Unit Number',
        contactNumber: 'Contact Number',
        assignTo: 'Assign To',
        complaintDescription: 'Complaint Description',
        remarks: 'Remarks',
        saveComplaint: 'Save Complaint',
        dailyReport: 'Daily Report',
        monthlyReport: 'Monthly Report',
        selectDate: 'Select Date',
        selectMonth: 'Select Month',
        generateDailyReport: 'Generate Daily Report',
        generateMonthlyReport: 'Generate Monthly Report',
        print: 'Print',
        exportCSV: 'Export CSV',
        updateComplaint: 'Update Complaint',
        cancel: 'Cancel',
        update: 'Update',
        footerText: 'Made for your colony',
        noComplaintsFound: 'No complaints found',
        deleteConfirm: 'Are you sure you want to delete this complaint?',
        success: 'Success',
        error: 'Error',
        warning: 'Warning'
    },
    ur: {
        dashboard: 'ڈیش بورڈ',
        complaints: 'شکایات',
        newComplaint: 'نئی شکایت',
        reports: 'رپورٹس',
        pending: 'زیر التوا',
        inProgress: 'جاری',
        completed: 'مکمل',
        today: 'آج',
        thisMonth: 'اس مہینے',
        total: 'کل',
        recentComplaints: 'حالیہ شکایات',
        viewAll: 'سب دیکھیں',
        tradeSummary: 'ٹریڈ کا خلاصہ (اس مہینے)',
        date: 'تاریخ',
        resident: 'رہائشی',
        trade: 'پیشہ',
        status: 'حالت',
        allComplaints: 'تمام شکایات',
        search: 'تلاش کریں...',
        allTrades: 'تمام پیشے',
        allStatus: 'تمام حالتیں',
        filter: 'فلٹر',
        reset: 'ری سیٹ',
        registerNewComplaint: 'نئی شکایت درج کریں',
        residentName: 'رہائشی کا نام',
        flatNumber: 'فلیٹ/یونٹ نمبر',
        contactNumber: 'رابطہ نمبر',
        assignTo: 'سونپیں',
        complaintDescription: 'شکایت کی تفصیل',
        remarks: 'ریمارکس',
        saveComplaint: 'شکایت محفوظ کریں',
        dailyReport: 'روزانہ رپورٹ',
        monthlyReport: 'ماہانہ رپورٹ',
        selectDate: 'تاریخ منتخب کریں',
        selectMonth: 'مہینہ منتخب کریں',
        generateDailyReport: 'روزانہ رپورٹ بنائیں',
        generateMonthlyReport: 'ماہانہ رپورٹ بنائیں',
        print: 'پرنٹ کریں',
        exportCSV: 'CSV ایکسپورٹ کریں',
        updateComplaint: 'شکایت اپ ڈیٹ کریں',
        cancel: 'منسوخ کریں',
        update: 'اپ ڈیٹ کریں',
        footerText: 'آپ کے کالونی کے لیے',
        noComplaintsFound: 'کوئی شکایت نہیں ملی',
        deleteConfirm: 'کیا آپ واقعی اس شکایت کو حذف کرنا چاہتے ہیں؟',
        success: 'کامیابی',
        error: 'خرابی',
        warning: 'انتباہ'
    }
};

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initTheme();
    initializeDateInputs();
    setupNavigation();
    applyLanguage();
});

// ============ AUTHENTICATION ============
function initAuth() {
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', handleLogin);

    // Check if already logged in
    checkAuthStatus();
}

async function checkAuthStatus() {
    try {
        // Check server session first
        const response = await fetch('/api/auth/me', {
            credentials: 'include'
        });
        const data = await response.json();

        if (data.authenticated) {
            localStorage.setItem('user', JSON.stringify(data.user));
            showMainApp(data.user);
        } else {
            // Session expired — clear stale localStorage and show login
            localStorage.removeItem('user');
            showLoginPage();
        }
    } catch (error) {
        // Network error — fallback to localStorage if available
        const localUser = localStorage.getItem('user');
        if (localUser) {
            showMainApp(JSON.parse(localUser));
        } else {
            showLoginPage();
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');

    console.log('Login attempt:', { username });

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username, password })
        });

        console.log('Login response status:', response.status);

        const data = await response.json();
        console.log('Login response data:', data);

        if (response.ok) {
            console.log('Login successful, storing user:', data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            showMainApp(data.user);
        } else {
            console.log('Login failed:', data.error);
            errorDiv.textContent = data.error || 'Login failed';
        }
    } catch (error) {
        console.error('Login error:', error);
        errorDiv.textContent = 'Network error. Please try again.';
    }
}

async function handleLogout() {
    try {
        // Sync data before logout
        if (firestoreDb && isOnline && !isSyncing) {
            showSyncToast('Syncing...', 'Saving data before logout', 'info');
            await manualSync();
        }

        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
    } catch (error) {
        console.error('Logout error:', error);
    }
    localStorage.removeItem('user');
    currentUser = null;
    showLoginPage();
}

function showLoginPage() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('main-app').style.display = 'none';
}

function showMainApp(user) {
    console.log('showMainApp called with user:', user);
    currentUser = user;
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    console.log('Main app displayed');

    // Show/hide users menu item based on role
    const usersNavItem = document.getElementById('users-nav-item');
    if (usersNavItem) {
        usersNavItem.style.display = user.role === 'admin' ? 'block' : 'none';
    }

    // Update header with user info
    updateHeaderWithUser(user);

    // Load initial data
    loadTrades();
    refreshDashboard();
}

function updateHeaderWithUser(user) {
    // Add user menu to header
    const headerActions = document.querySelector('.header-actions');
    let userMenu = document.getElementById('user-menu');

    if (!userMenu) {
        userMenu = document.createElement('div');
        userMenu.id = 'user-menu';
        userMenu.className = 'user-menu';
        headerActions.insertBefore(userMenu, headerActions.firstChild);
    }

    userMenu.innerHTML = `
        <div class="user-dropdown">
            <button class="btn btn-user" onclick="toggleUserDropdown()">
                <i class="fas fa-user-circle"></i>
                <span>${user.fullName}</span>
                <i class="fas fa-chevron-down"></i>
            </button>
            <div class="dropdown-menu" id="user-dropdown-menu">
                <div class="dropdown-header">
                    <strong>${user.fullName}</strong>
                    <small>${user.role === 'admin' ? 'Administrator' : 'Staff'}</small>
                </div>
                <div class="dropdown-divider"></div>
                ${user.role === 'admin' ? '<a href="#" class="dropdown-item" onclick="showUsersPage()"><i class="fas fa-users-cog"></i> Manage Users</a>' : ''}
                <a href="#" class="dropdown-item" onclick="showChangePasswordModal()"><i class="fas fa-key"></i> Change Password</a>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item text-danger" onclick="handleLogout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
            </div>
        </div>
    `;
}

function toggleUserDropdown() {
    const menu = document.getElementById('user-dropdown-menu');
    menu.classList.toggle('show');
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const userMenu = document.getElementById('user-menu');
    if (userMenu && !userMenu.contains(e.target)) {
        const menu = document.getElementById('user-dropdown-menu');
        if (menu) menu.classList.remove('show');
    }
});

// ============ DARK MODE ============
let currentTheme = localStorage.getItem('theme') || 'light';

function initTheme() {
    applyTheme();
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', currentTheme);
    applyTheme();
}

function applyTheme() {
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');

    if (currentTheme === 'dark') {
        body.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
        themeIcon.style.color = '#f59e0b';
    } else {
        body.removeAttribute('data-theme');
        themeIcon.className = 'fas fa-moon';
        themeIcon.style.color = '#fbbf24';
    }
}

// ============ LANGUAGE ============
function toggleLanguage() {
    currentLanguage = currentLanguage === 'en' ? 'ur' : 'en';
    localStorage.setItem('language', currentLanguage);
    applyLanguage();
}

function applyLanguage() {
    const t = translations[currentLanguage];

    // Update button text and icon
    const langIcon = document.getElementById('lang-icon');
    if (currentLanguage === 'en') {
        document.getElementById('lang-text').textContent = 'اردو';
        if (langIcon) langIcon.className = 'fas fa-moon';
    } else {
        document.getElementById('lang-text').textContent = 'English';
        if (langIcon) langIcon.className = 'fas fa-moon';
    }

    // Update all elements with data-key
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.getAttribute('data-key');
        if (t[key]) {
            el.textContent = t[key];
        }
    });

    // Update page title
    const pageTitle = document.getElementById('page-title');
    const currentPage = document.querySelector('.nav-item.active');
    if (currentPage) {
        const key = currentPage.querySelector('[data-key]')?.getAttribute('data-key');
        if (key && t[key]) {
            pageTitle.textContent = t[key];
        }
    }

    // Update placeholders
    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.placeholder = t.search;

    // Update document direction for Urdu
    document.documentElement.dir = currentLanguage === 'ur' ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', currentLanguage === 'ur');
}

function getText(key) {
    return translations[currentLanguage][key] || translations['en'][key] || key;
}

function initializeDateInputs() {
    const today = new Date().toISOString().split('T')[0];
    document.querySelector('input[name="date"]').value = today;
    document.getElementById('daily-report-date').value = today;
    document.getElementById('monthly-report-month').value = today.substring(0, 7);
}

function setupNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            showPage(page);
        });
    });
}

// ============ NAVIGATION ============
function showPage(pageName) {
    // Update nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === pageName);
    });

    // Update page title
    const titles = {
        'dashboard': getText('dashboard'),
        'complaints': getText('allComplaints'),
        'new-complaint': getText('registerNewComplaint'),
        'reports': getText('reports'),
        'users': 'Manage Users'
    };
    document.getElementById('page-title').textContent = titles[pageName] || getText('dashboard');

    // Show page
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}-page`).classList.add('active');

    // Refresh data based on page
    if (pageName === 'dashboard') {
        refreshDashboard();
    } else if (pageName === 'complaints') {
        loadComplaints();
    } else if (pageName === 'reports') {
        loadReportStats();
    } else if (pageName === 'users') {
        loadUsers();
    }
}

// ============ API CALLS ============
async function fetchAPI(endpoint, options = {}) {
    try {
        // Always include credentials for session cookies
        const response = await fetch(`${API_URL}/api${endpoint}`, {
            ...options,
            credentials: 'include'
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showToast('Error: ' + error.message, 'error');
        throw error;
    }
}

// ============ TRADES ============
async function loadTrades() {
    try {
        const trades = await fetchAPI('/trades');
        populateTradeSelects(trades);
    } catch (error) {
        console.error('Failed to load trades');
    }
}

function populateTradeSelects(trades) {
    // Form select
    const formSelect = document.querySelector('select[name="trade_type"]');
    const filterSelect = document.getElementById('filter-trade');

    formSelect.innerHTML = '<option value="">Select Trade</option>' +
        trades.map(t => `<option value="${t.name}">${t.name}</option>`).join('');

    filterSelect.innerHTML = '<option value="All">All Trades</option>' +
        trades.map(t => `<option value="${t.name}">${t.name}</option>`).join('');
}

// ============ DASHBOARD ============
let tradeChartInstance = null;
let monthlyChartInstance = null;
let statusChartInstance = null;
let weeklyChartInstance = null;

async function refreshDashboard() {
    try {
        // Add timestamp to prevent caching
        const stats = await fetchAPI(`/stats?_t=${Date.now()}`);
        const allComplaints = await fetchAPI(`/complaints?_t=${Date.now()}`);
        updateStats(stats);
        loadRecentComplaints();
        renderTradeSummary(stats.trade_breakdown);
        renderCharts(allComplaints);
        updateQuickStats(allComplaints);
        loadOverdueComplaints(allComplaints);
        updateNotificationBadge(stats.pending || 0);
    } catch (error) {
        console.error('Failed to refresh dashboard');
    }
}

function updateStats(stats) {
    document.getElementById('stat-pending').textContent = stats.pending || 0;
    document.getElementById('stat-inprogress').textContent = stats.in_progress || 0;
    document.getElementById('stat-completed').textContent = stats.completed || 0;
    document.getElementById('stat-today').textContent = stats.today_count || 0;
    document.getElementById('stat-month').textContent = stats.month_count || 0;
    document.getElementById('stat-total').textContent = stats.total_complaints || 0;
}

async function loadRecentComplaints() {
    try {
        // NOTE: limit param dene par server `{complaints, total, limit, offset}`
        // deta hai, plain array nahi — dono shakleein handle karo.
        const res = await fetchAPI('/complaints?limit=5');
        const complaints = Array.isArray(res) ? res : (res.complaints || []);
        const tbody = document.getElementById('recent-complaints');
        tbody.innerHTML = complaints.slice(0, 5).map(c => `
            <tr>
                <td>${formatDate(c.date)}</td>
                <td>${escapeHtml(c.resident_name)}</td>
                <td>${c.trade_type}</td>
                <td>${getStatusBadge(c.status)}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Failed to load recent complaints');
    }
}

function renderTradeSummary(tradeStats) {
    if (!tradeStats || tradeStats.length === 0) {
        document.getElementById('trade-summary').innerHTML = '<p class="no-results">No data this month</p>';
        return;
    }

    const tradeIcons = {
        'Plumber': 'fa-faucet',
        'Electrician': 'fa-bolt',
        'Carpenter': 'fa-hammer',
        'Painter': 'fa-paint-roller',
        'Sweeper': 'fa-broom',
        'Mason': 'fa-trowel',
        'Gardener': 'fa-leaf',
        'Sewerage': 'fa-water'
    };

    const colors = ['bg-blue', 'bg-green', 'bg-orange', 'bg-purple', 'bg-teal', 'bg-indigo'];

    document.getElementById('trade-summary').innerHTML = tradeStats.map((t, i) => `
        <div class="trade-item">
            <div class="trade-name">
                <div class="trade-icon ${colors[i % colors.length]}">
                    <i class="fas ${tradeIcons[t.trade_type] || 'fa-wrench'}"></i>
                </div>
                ${t.trade_type}
            </div>
            <div class="trade-stats">
                <span class="pending"><i class="fas fa-clock"></i> ${t.pending}</span>
                <span class="completed"><i class="fas fa-check"></i> ${t.completed}</span>
                <span><strong>${t.count}</strong> total</span>
            </div>
        </div>
    `).join('');
}

function renderCharts(complaints) {
    // Trade-wise Pie Chart
    const tradeCounts = {};
    complaints.forEach(c => {
        tradeCounts[c.trade_type] = (tradeCounts[c.trade_type] || 0) + 1;
    });

    const tradeLabels = Object.keys(tradeCounts);
    const tradeData = Object.values(tradeCounts);

    const tradeCtx = document.getElementById('tradeChart');
    if (tradeCtx) {
        if (tradeChartInstance) tradeChartInstance.destroy();
        tradeChartInstance = new Chart(tradeCtx, {
            type: 'pie',
            data: {
                labels: tradeLabels,
                datasets: [{
                    data: tradeData,
                    backgroundColor: [
                        '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
                        '#14b8a6', '#6366f1', '#ec4899', '#f97316'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    // Monthly Trend Bar Chart
    const monthCounts = {};
    complaints.forEach(c => {
        const month = c.date.substring(0, 7); // YYYY-MM
        monthCounts[month] = (monthCounts[month] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthCounts).sort();
    const last6Months = sortedMonths.slice(-6);
    const monthData = last6Months.map(m => monthCounts[m]);

    const monthCtx = document.getElementById('monthlyChart');
    if (monthCtx) {
        if (monthlyChartInstance) monthlyChartInstance.destroy();
        monthlyChartInstance = new Chart(monthCtx, {
            type: 'bar',
            data: {
                labels: last6Months.map(m => {
                    const [year, month] = m.split('-');
                    return new Date(year, month - 1).toLocaleDateString('en', { month: 'short', year: 'numeric' });
                }),
                datasets: [{
                    label: 'Complaints',
                    data: monthData,
                    backgroundColor: '#3b82f6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    }
}

function updateQuickStats(complaints) {
    // Average Resolution Time
    const completed = complaints.filter(c => c.status === 'Completed' && c.completed_date);
    if (completed.length > 0) {
        const totalDays = completed.reduce((sum, c) => {
            const start = new Date(c.date);
            const end = new Date(c.completed_date);
            const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
            return sum + days;
        }, 0);
        const avgDays = Math.round(totalDays / completed.length);
        document.getElementById('avg-resolution').textContent = avgDays;
    } else {
        document.getElementById('avg-resolution').textContent = '-';
    }

    // Busiest Trade
    const tradeCounts = {};
    complaints.forEach(c => {
        tradeCounts[c.trade_type] = (tradeCounts[c.trade_type] || 0) + 1;
    });
    const busiest = Object.entries(tradeCounts).sort((a, b) => b[1] - a[1])[0];
    document.getElementById('busiest-trade').textContent = busiest ? busiest[0] : '-';

    // Completion Rate
    const total = complaints.length;
    const completedCount = complaints.filter(c => c.status === 'Completed').length;
    const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;
    document.getElementById('completion-rate').textContent = completionRate + '%';

    // Overdue Count
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
    const overdueCount = complaints.filter(c => {
        if (c.status === 'Completed') return false;
        const complaintDate = new Date(c.date);
        return complaintDate < sevenDaysAgo;
    }).length;
    document.getElementById('overdue-stat').textContent = overdueCount;

    // Render additional charts
    renderStatusChart(complaints);
    renderWeeklyChart(complaints);
}

// Status Distribution Doughnut Chart
function renderStatusChart(complaints) {
    const statusCounts = {
        'Pending': complaints.filter(c => c.status === 'Pending').length,
        'In Progress': complaints.filter(c => c.status === 'In Progress').length,
        'Completed': complaints.filter(c => c.status === 'Completed').length
    };

    const statusCtx = document.getElementById('statusChart');
    if (statusCtx) {
        if (statusChartInstance) statusChartInstance.destroy();
        statusChartInstance = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Pending', 'In Progress', 'Completed'],
                datasets: [{
                    data: [statusCounts['Pending'], statusCounts['In Progress'], statusCounts['Completed']],
                    backgroundColor: ['#f59e0b', '#3b82f6', '#10b981'],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }
}

// Weekly Activity Line Chart
function renderWeeklyChart(complaints) {
    const today = new Date();
    const last7Days = [];
    const dayCounts = {};

    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        last7Days.push(dateStr);
        dayCounts[dateStr] = 0;
    }

    // Count complaints per day
    complaints.forEach(c => {
        if (dayCounts.hasOwnProperty(c.date)) {
            dayCounts[c.date]++;
        }
    });

    const weeklyCtx = document.getElementById('weeklyChart');
    if (weeklyCtx) {
        if (weeklyChartInstance) weeklyChartInstance.destroy();
        weeklyChartInstance = new Chart(weeklyCtx, {
            type: 'line',
            data: {
                labels: last7Days.map(d => {
                    const date = new Date(d);
                    return date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
                }),
                datasets: [{
                    label: 'Complaints',
                    data: last7Days.map(d => dayCounts[d]),
                    borderColor: '#8b5cf6',
                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointBackgroundColor: '#8b5cf6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    }
}

function loadOverdueComplaints(complaints) {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));

    const overdue = complaints.filter(c => {
        if (c.status === 'Completed') return false;
        const complaintDate = new Date(c.date);
        return complaintDate < sevenDaysAgo;
    });

    const tbody = document.getElementById('overdue-complaints');
    const countEl = document.getElementById('overdue-count');

    countEl.textContent = overdue.length;

    if (overdue.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #10b981; padding: 20px;"><i class="fas fa-check-circle"></i> No overdue complaints!</td></tr>';
        return;
    }

    tbody.innerHTML = overdue.map(c => {
        const complaintDate = new Date(c.date);
        const daysPending = Math.floor((now - complaintDate) / (1000 * 60 * 60 * 24));

        return `
            <tr style="background: #fef2f2; cursor: pointer;" onclick="editComplaint(${c.id})" class="overdue-row">
                <td style="color: #dc2626; font-weight: 600;">${formatDate(c.date)}</td>
                <td style="color: #dc2626; font-weight: 700;">${daysPending} days</td>
                <td style="color: #1e293b;">${escapeHtml(c.resident_name)}</td>
                <td style="color: #1e293b;">${c.flat_number}</td>
                <td style="color: #1e293b;">${c.trade_type}</td>
                <td style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #1e293b;">${escapeHtml(c.complaint_description)}</td>
                <td>${getStatusBadge(c.status)}</td>
            </tr>
        `;
    }).join('');
}

function updateNotificationBadge(pendingCount) {
    const badge = document.getElementById('pending-badge');
    if (pendingCount > 5) {
        badge.textContent = pendingCount;
        badge.style.display = 'block';
    } else {
        badge.style.display = 'none';
    }
}

// ============ REAL-TIME SEARCH ============
// Debounced: delegates to server-side search via applyFilters() so results
// come from the FULL dataset, not just the currently-loaded page (pagination-safe).
let searchDebounceTimer = null;
function realTimeSearch() {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
        applyFilters(1);
    }, 300);
}

// Store all complaints for search
let allComplaints = [];

// ============ COMPLAINTS LIST ============
let pendingFilterStatus = null;
let pendingDateFilter = null;

function filterByStatus(status) {
    pendingFilterStatus = status;
    pendingDateFilter = null;
    showPage('complaints');
}

function filterByDate(type) {
    pendingDateFilter = type;
    pendingFilterStatus = null;
    showPage('complaints');
}

async function loadComplaints() {
    try {
        // Apply pending status filter (from dashboard cards) to inputs first
        if (pendingFilterStatus) {
            document.getElementById('filter-status').value = pendingFilterStatus;
            document.getElementById('filter-start-date').value = '';
            document.getElementById('filter-end-date').value = '';
            pendingFilterStatus = null;
        }
        // Apply pending date filter if set
        else if (pendingDateFilter) {
            document.getElementById('filter-status').value = 'All';
            const today = new Date().toISOString().split('T')[0];

            if (pendingDateFilter === 'today') {
                document.getElementById('filter-start-date').value = today;
                document.getElementById('filter-end-date').value = today;
            } else if (pendingDateFilter === 'month') {
                const firstDay = today.substring(0, 7) + '-01';
                document.getElementById('filter-start-date').value = firstDay;
                document.getElementById('filter-end-date').value = today;
            } else if (pendingDateFilter === 'all') {
                document.getElementById('filter-start-date').value = '';
                document.getElementById('filter-end-date').value = '';
            }
            pendingDateFilter = null;
        }

        await applyFilters(1); // single paginated fetch handles everything
    } catch (error) {
        console.error('Failed to load complaints');
    }
}

function renderComplaintsTable(complaints, searchTerm = '') {
    const grid = document.getElementById('complaints-grid');
    const noResults = document.getElementById('no-results');

    if (complaints.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
        return;
    }

    noResults.classList.add('hidden');
    grid.innerHTML = complaints.map(c => {
        const daysPending = c.status === 'Pending' ? Math.floor((new Date() - new Date(c.date)) / (1000 * 60 * 60 * 24)) : 0;
        const isOverdue = daysPending >= 7;

        return `
        <div class="complaint-card ${isOverdue ? 'overdue-card' : ''}" onclick="event.target.tagName !== 'BUTTON' && event.target.tagName !== 'INPUT' && editComplaint(${c.id})">
            <input type="checkbox" class="complaint-checkbox" value="${c.id}" onclick="event.stopPropagation(); updateSelectedCount()">

            <div class="complaint-card-header">
                <div>
                    <div class="complaint-id" style="display:flex; align-items:center; gap:6px;">
                        #${String(c.id).padStart(4, '0')}
                        <button class="btn-copy-id" onclick="event.stopPropagation(); copyComplaintId(${c.id})" title="Copy ID"
                            style="background:none; border:none; cursor:pointer; color:var(--text-secondary,#888); font-size:12px; padding:2px;">
                            <i class="fas fa-copy"></i>
                        </button>
                    </div>
                    <div class="complaint-date">
                        <i class="fas fa-calendar"></i> ${formatDate(c.date)}
                        ${isOverdue ? `<span style="color: var(--danger); font-weight: 600; margin-left: 8px;">⚠ ${daysPending} days</span>` : ''}
                    </div>
                </div>
                <span class="complaint-trade-badge">
                    <i class="fas fa-tools"></i> ${c.trade_type}
                </span>
            </div>

            <div class="complaint-card-body">
                <div class="complaint-info-row">
                    <i class="fas fa-user-circle"></i>
                    <span class="complaint-info-label">Resident:</span>
                    <span class="complaint-info-value" style="font-weight:600;">${escapeHtml(c.resident_name || 'N/A')}</span>
                </div>
                <div class="complaint-info-row">
                    <i class="fas fa-home"></i>
                    <span class="complaint-info-label">House/Qtr:</span>
                    <span class="complaint-info-value">${escapeHtml(c.flat_number)}</span>
                </div>
                <div class="complaint-info-row">
                    <i class="fas fa-phone"></i>
                    <span class="complaint-info-label">Contact:</span>
                    <span class="complaint-info-value">${c.contact_number ? `
                        ${escapeHtml(c.contact_number)}
                        <a href="${getWhatsAppLink(c.contact_number)}" target="_blank" rel="noopener"
                           onclick="event.stopPropagation()" title="Open WhatsApp"
                           style="color:#25D366; margin-left:6px; font-size:15px;">
                            <i class="fab fa-whatsapp"></i>
                        </a>` : 'N/A'}</span>
                </div>
                <div class="complaint-info-row">
                    <i class="fas fa-user"></i>
                    <span class="complaint-info-label">Assigned:</span>
                    <span class="complaint-info-value">${escapeHtml(c.assigned_to || 'Not Assigned')}</span>
                </div>
                <div class="complaint-info-row">
                    <i class="fas fa-user-circle"></i>
                    <span class="complaint-info-label">Created by:</span>
                    <span class="complaint-info-value" style="color: var(--primary); font-weight: 500;">${c.created_by_name || 'System'}</span>
                </div>

                <div class="complaint-description">
                    <strong><i class="fas fa-file-alt"></i> Description:</strong><br>
                    ${escapeHtml(c.complaint_description)}
                </div>
            </div>

            <div class="complaint-card-footer">
                <div style="display: flex; gap: 8px;">
                    <span class="complaint-status-badge status-${c.status.toLowerCase().replace(/\s/g, '-')}">
                        ${c.status}
                    </span>
                    ${getPriorityBadge(c.priority)}
                </div>
                <div class="complaint-actions">
                    <button class="btn btn-info btn-sm" onclick="event.stopPropagation(); printSingleSlip(${c.id})" title="Print Slip">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); editComplaint(${c.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="event.stopPropagation(); deleteComplaint(${c.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `}).join('');

    updateSelectedCount();
}

// ============ PAGINATION STATE ============
let currentPage = 1;
const PAGE_SIZE = 50;
let totalComplaints = 0;

async function applyFilters(page = 1) {
    const search = document.getElementById('search-input').value;
    const trade = document.getElementById('filter-trade').value;
    const status = document.getElementById('filter-status').value;
    const priority = document.getElementById('filter-priority')?.value || 'All';
    const startDate = document.getElementById('filter-start-date').value;
    const endDate = document.getElementById('filter-end-date').value;

    currentPage = page;
    const offset = (page - 1) * PAGE_SIZE;

    let query = `/complaints?_t=${Date.now()}&limit=${PAGE_SIZE}&offset=${offset}&`;
    if (search) query += `search=${encodeURIComponent(search)}&`;
    if (trade !== 'All') query += `trade=${encodeURIComponent(trade)}&`;
    if (status !== 'All') query += `status=${encodeURIComponent(status)}&`;
    if (priority !== 'All') query += `priority=${encodeURIComponent(priority)}&`;
    if (startDate) query += `startDate=${startDate}&`;
    if (endDate) query += `endDate=${endDate}&`;

    try {
        const result = await fetchAPI(query);
        const complaints = result.complaints || result; // paginated or plain array
        totalComplaints = result.total !== undefined ? result.total : complaints.length;
        allComplaints = complaints;

        renderComplaintsTable(complaints);
        renderPagination();

        const countEl = document.getElementById('search-results-count');
        if (countEl && (trade !== 'All' || status !== 'All' || priority !== 'All' || startDate || endDate || search)) {
            countEl.textContent = `${totalComplaints} found`;
        } else if (countEl) {
            countEl.textContent = '';
        }
    } catch (error) {
        console.error('Failed to filter complaints');
    }
}

function renderPagination() {
    let container = document.getElementById('pagination-controls');
    if (!container) {
        container = document.createElement('div');
        container.id = 'pagination-controls';
        container.style.cssText = 'display:flex; justify-content:center; align-items:center; gap:10px; margin:20px 0; flex-wrap:wrap;';
        const grid = document.getElementById('complaints-grid');
        grid.parentNode.insertBefore(container, grid.nextSibling);
    }

    const totalPages = Math.ceil(totalComplaints / PAGE_SIZE);
    if (totalPages <= 1) {
        container.innerHTML = totalComplaints > 0
            ? `<span style="color:var(--text-secondary,#666); font-size:13px;">Total: ${totalComplaints} complaints</span>`
            : '';
        return;
    }

    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, totalComplaints);

    container.innerHTML = `
        <button class="btn btn-secondary btn-sm" onclick="applyFilters(1)" ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-angle-double-left"></i>
        </button>
        <button class="btn btn-secondary btn-sm" onclick="applyFilters(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-angle-left"></i> Prev
        </button>
        <span style="font-size:13px; color:var(--text-secondary,#666);">
            ${start}-${end} of ${totalComplaints} &nbsp;|&nbsp; Page ${currentPage}/${totalPages}
        </span>
        <button class="btn btn-secondary btn-sm" onclick="applyFilters(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
            Next <i class="fas fa-angle-right"></i>
        </button>
        <button class="btn btn-secondary btn-sm" onclick="applyFilters(${totalPages})" ${currentPage === totalPages ? 'disabled' : ''}>
            <i class="fas fa-angle-double-right"></i>
        </button>
    `;
}

function resetFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('filter-trade').value = 'All';
    document.getElementById('filter-status').value = 'All';
    if (document.getElementById('filter-priority')) document.getElementById('filter-priority').value = 'All';
    document.getElementById('filter-start-date').value = '';
    document.getElementById('filter-end-date').value = '';
    const countEl = document.getElementById('search-results-count');
    if (countEl) countEl.textContent = '';
    loadComplaints();
}

// ============ NEW COMPLAINT ============
async function submitComplaint(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));

    // Client-side validation (resident name is optional)
    if (!data.flat_number || data.flat_number.trim().length < 1) {
        showToast('Please enter house/quarter number', 'error');
        form.elements['flat_number'].focus();
        return;
    }
    if (!data.complaint_description || data.complaint_description.trim().length < 10) {
        showToast('Please describe the complaint in at least 10 characters', 'error');
        form.elements['complaint_description'].focus();
        return;
    }

    // Trim inputs
    data.resident_name = data.resident_name.trim();
    data.flat_number = data.flat_number.trim();
    data.complaint_description = data.complaint_description.trim();

    try {
        await fetchAPI('/complaints', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        showToast('Complaint registered successfully!', 'success');

        // Send notification for new complaint
        notifyNewComplaint(data);

        form.reset();
        document.querySelector('input[name="date"]').value = new Date().toISOString().split('T')[0];
        showPage('dashboard');
    } catch (error) {
        showToast('Failed to save complaint. Please try again.', 'error');
    }
}

// ============ EDIT COMPLAINT ============
async function editComplaint(id) {
    try {
        const complaint = await fetchAPI(`/complaints/${id}`);
        currentComplaintId = id;

        const form = document.getElementById('edit-form');
        form.elements['id'].value = id;
        form.elements['status'].value = complaint.status;
        form.elements['priority'].value = complaint.priority || 'Medium';
        form.elements['assigned_to'].value = complaint.assigned_to || '';
        form.elements['remarks'].value = complaint.remarks || '';

        // Show complaint info in modal header
        const modalHeader = document.querySelector('#edit-modal .modal-header h3');
        if (modalHeader) {
            modalHeader.textContent = `Update Complaint #${String(id).padStart(4,'0')} — ${complaint.resident_name || complaint.flat_number}`;
        }

        document.getElementById('edit-modal').classList.remove('hidden');

        // Load complaint history
        loadComplaintHistory(id);
    } catch (error) {
        showToast('Failed to load complaint details', 'error');
    }
}

async function loadComplaintHistory(id) {
    const historyList = document.getElementById('complaint-history-list');
    if (!historyList) return;

    historyList.innerHTML = '<p class="history-loading">Loading...</p>';

    try {
        const history = await fetchAPI(`/complaints/${id}/history`);

        if (history.length === 0) {
            historyList.innerHTML = '<p class="history-empty"><i class="fas fa-info-circle"></i> No changes recorded yet</p>';
            return;
        }

        const fieldLabels = {
            status: 'Status',
            priority: 'Priority',
            assigned_to: 'Assigned To',
            remarks: 'Remarks'
        };

        historyList.innerHTML = history.map(h => {
            const date = new Date(h.changed_at);
            const dateStr = date.toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
            const fieldLabel = fieldLabels[h.field_changed] || h.field_changed;

            return `
                <div class="history-item">
                    <div class="history-icon">
                        <i class="fas fa-circle"></i>
                    </div>
                    <div class="history-content">
                        <div class="history-meta">
                            <strong>${h.changed_by_name || 'Unknown'}</strong>
                            <span class="history-time">${dateStr}</span>
                        </div>
                        <div class="history-change">
                            Changed <em>${fieldLabel}</em> from
                            <span class="history-old">${escapeHtml(h.old_value || '—')}</span>
                            to
                            <span class="history-new">${escapeHtml(h.new_value || '—')}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        historyList.innerHTML = '<p class="history-empty">Could not load history</p>';
    }
}

async function updateComplaint(event) {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form));

    // Debug: Log the data being sent
    console.log('Updating complaint with data:', data);

    // Get old status for notification
    const oldComplaint = await fetchAPI(`/complaints/${currentComplaintId}`);
    const oldStatus = oldComplaint.status;

    try {
        await fetchAPI(`/complaints/${currentComplaintId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        showToast('Complaint updated successfully!', 'success');

        // Send notification if status changed
        if (data.status && data.status !== oldStatus) {
            notifyStatusUpdate({ id: currentComplaintId, flat_number: oldComplaint.flat_number }, oldStatus, data.status);
        }

        closeModal();
        loadComplaints();
        refreshDashboard();
    } catch (error) {
        showToast('Failed to update complaint', 'error');
        console.error('Update error:', error);
    }
}

function closeModal() {
    document.getElementById('edit-modal').classList.add('hidden');
    currentComplaintId = null;
}

// ============ DELETE COMPLAINT ============
async function deleteComplaint(id) {
    // Check if user is admin
    if (!currentUser || currentUser.role !== 'admin') {
        showToast('Only admin can delete complaints', 'error');
        return;
    }

    if (!confirm(getText('deleteConfirm'))) return;

    try {
        await fetchAPI(`/complaints/${id}`, { method: 'DELETE' });
        showToast('Complaint deleted successfully!', 'success');
        loadComplaints();
        refreshDashboard();
    } catch (error) {
        showToast('Failed to delete complaint', 'error');
    }
}

// ============ BATCH PRINT FUNCTIONS ============
function toggleSelectAll() {
    const selectAll = document.getElementById('select-all') || document.getElementById('select-all-header');
    const checkboxes = document.querySelectorAll('.complaint-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
    updateSelectedCount();
}

function updateSelectedCount() {
    const count = document.querySelectorAll('.complaint-checkbox:checked').length;
    const countEl = document.getElementById('selected-count');
    if (countEl) countEl.textContent = count;
}

// Update count when individual checkbox changes
document.addEventListener('change', function(e) {
    if (e.target.classList.contains('complaint-checkbox')) {
        updateSelectedCount();
    }
});

// ============ BULK STATUS UPDATE ============
async function bulkUpdateStatus() {
    const selectedIds = Array.from(document.querySelectorAll('.complaint-checkbox:checked'))
        .map(cb => parseInt(cb.value));
    const status = document.getElementById('bulk-status-select').value;

    if (selectedIds.length === 0) {
        showToast('Please select at least one complaint', 'warning');
        return;
    }
    if (!status) {
        showToast('Please choose a status first', 'warning');
        return;
    }

    if (!confirm(`Change status of ${selectedIds.length} complaint(s) to "${status}"?`)) return;

    try {
        const result = await fetchAPI('/complaints/bulk-status', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: selectedIds, status })
        });
        showToast(result.message || 'Updated successfully', 'success');
        document.getElementById('bulk-status-select').value = '';
        applyFilters(currentPage); // refresh current page
    } catch (error) {
        console.error('Bulk update failed');
    }
}

async function printSelectedComplaints() {
    const selectedIds = Array.from(document.querySelectorAll('.complaint-checkbox:checked'))
        .map(cb => parseInt(cb.value));

    if (selectedIds.length === 0) {
        showToast('Please select at least one complaint', 'warning');
        return;
    }

    try {
        // Fetch all selected complaints
        const complaints = await Promise.all(
            selectedIds.map(id => fetchAPI(`/complaints/${id}`))
        );

        // Generate batch print HTML
        const printHTML = generateBatchPrintHTML(complaints);

        const printWindow = window.open('', '_blank');
        printWindow.document.write(printHTML);
        printWindow.document.close();
    } catch (error) {
        showToast('Failed to load complaints for printing', 'error');
    }
}

function generateBatchPrintHTML(complaints) {
    const slipsHTML = complaints.map(c => `
        <div class="slip-item">
            <div class="slip-container-compact">
                <div class="slip-header-compact">
                    <div class="slip-id-compact">#${String(c.id).padStart(4, '0')}</div>
                    <h2>COMPLAINT RECEIPT</h2>
                </div>
                <div class="info-row-compact">
                    <span class="info-label-compact">Date:</span>
                    <span class="info-value-compact">${formatDate(c.date)}</span>
                </div>
                <div class="info-row-compact">
                    <span class="info-label-compact">Flat:</span>
                    <span class="info-value-compact">${escapeHtml(c.flat_number)}</span>
                </div>
                <div class="info-row-compact">
                    <span class="info-label-compact">Contact:</span>
                    <span class="info-value-compact">${escapeHtml(c.contact_number || 'N/A')}</span>
                </div>
                <div class="info-row-compact">
                    <span class="info-label-compact">Trade:</span>
                    <span class="info-value-compact">${c.trade_type}</span>
                </div>
                <div class="info-row-compact">
                    <span class="info-label-compact">Status:</span>
                    <span class="info-value-compact"><span class="status-badge-compact status-${c.status.toLowerCase().replace(/\\s/g, '-')}">${c.status}</span></span>
                </div>
                <div class="description-box-compact">
                    <p>${escapeHtml(c.complaint_description.substring(0, 60))}${c.complaint_description.length > 60 ? '...' : ''}</p>
                </div>
            </div>
        </div>
    `).join('');

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Batch Complaint Receipts</title>
    <style>
        @page {
            size: A4;
            margin: 10mm;
        }
        @media print {
            body { margin: 0; padding: 5mm; }
            .no-print { display: none; }
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background: white;
            padding: 10px;
        }
        .print-header {
            text-align: center;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 2px solid #333;
        }
        .print-header h1 {
            font-size: 18px;
            color: #333;
        }
        .print-header p {
            font-size: 12px;
            color: #666;
        }
        .receipts-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
        }
        .slip-item {
            break-inside: avoid;
        }
        .slip-container-compact {
            background: white;
            border: 1.5px solid #333;
            padding: 8px;
            border-radius: 4px;
            font-size: 9px;
            height: 95mm;
        }
        .slip-header-compact {
            text-align: center;
            border-bottom: 1px solid #C97F1B;
            padding-bottom: 5px;
            margin-bottom: 6px;
        }
        .slip-header-compact h2 {
            color: #C97F1B;
            font-size: 11px;
            margin-top: 3px;
        }
        .slip-id-compact {
            background: #C97F1B;
            color: white;
            display: inline-block;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 10px;
            font-weight: bold;
        }
        .info-row-compact {
            display: flex;
            justify-content: space-between;
            padding: 3px 0;
            border-bottom: 1px dashed #ddd;
        }
        .info-label-compact {
            font-weight: 600;
            color: #555;
            font-size: 9px;
        }
        .info-value-compact {
            color: #333;
            font-size: 9px;
            text-align: right;
            max-width: 55%;
        }
        .status-badge-compact {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 8px;
            font-size: 8px;
            font-weight: 600;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-in-progress { background: #dbeafe; color: #1e40af; }
        .status-completed { background: #d1fae5; color: #065f46; }
        .description-box-compact {
            background: #f8fafc;
            padding: 5px;
            border-radius: 3px;
            margin-top: 5px;
            border-left: 2px solid #C97F1B;
        }
        .description-box-compact p {
            font-size: 8px;
            color: #333;
            line-height: 1.3;
        }
        .print-btn {
            display: block;
            width: 200px;
            margin: 20px auto;
            padding: 10px;
            background: #C97F1B;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            cursor: pointer;
        }
        .print-btn:hover { background: #A8690F; }
    </style>
</head>
<body>
    <div class="no-print">
        <button class="print-btn" onclick="window.print()">Print All Receipts</button>
    </div>
    <div class="print-header">
        <h1>Colony Complaints - Batch Receipts</h1>
        <p>Total: ${complaints.length} complaints | Generated: ${new Date().toLocaleString()}</p>
    </div>
    <div class="receipts-grid">
        ${slipsHTML}
    </div>
    <script>
        window.onload = function() {
            setTimeout(() => window.print(), 500);
        };
    </script>
</body>
</html>`;
}

// ============ PDF EXPORT ============
async function exportSinglePDF(id) {
    try {
        showToast('Generating PDF...', 'info');
        const response = await fetch(`${API_URL}/api/export/pdf/${id}`);
        if (!response.ok) throw new Error('Failed to generate PDF');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `complaint-${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('PDF downloaded!', 'success');
    } catch (error) {
        showToast('Failed to export PDF: ' + error.message, 'error');
    }
}

async function exportBatchPDF() {
    const selectedIds = Array.from(document.querySelectorAll('.complaint-checkbox:checked'))
        .map(cb => parseInt(cb.value));

    if (selectedIds.length === 0) {
        showToast('Please select at least one complaint', 'warning');
        return;
    }

    try {
        showToast('Generating batch PDF...', 'info');
        const response = await fetch(`${API_URL}/api/export/pdf/batch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: selectedIds })
        });

        if (!response.ok) throw new Error('Failed to generate PDF');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `complaints-batch-${Date.now()}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('Batch PDF downloaded!', 'success');
    } catch (error) {
        showToast('Failed to export batch PDF: ' + error.message, 'error');
    }
}

async function exportReportPDF() {
    if (!currentReportData || !currentReportData.complaints.length) {
        showToast('No report data to export', 'warning');
        return;
    }

    try {
        showToast('Generating PDF report...', 'info');
        const title = document.getElementById('report-title').textContent;
        const response = await fetch(`${API_URL}/api/export/pdf/report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                complaints: currentReportData.complaints,
                summary: currentReportData.summary
            })
        });

        if (!response.ok) throw new Error('Failed to generate PDF');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        showToast('PDF report downloaded!', 'success');
    } catch (error) {
        showToast('Failed to export PDF report: ' + error.message, 'error');
    }
}

// ============ SINGLE PRINT COMPLAINT SLIP ============
async function printComplaintSlip(id) {
    try {
        console.log('Loading complaint for print:', id);
        const complaint = await fetchAPI(`/complaints/${id}`);
        console.log('Complaint loaded:', complaint);

        const slipHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Complaint Slip #${complaint.id}</title>
    <style>
        @media print {
            body { margin: 0; padding: 10mm; }
            .no-print { display: none; }
            .page-break { page-break-after: always; }
        }
        @page {
            size: A4;
            margin: 10mm;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Arial, sans-serif;
            background: white;
        }
        .receipts-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            width: 100%;
        }
        .slip-container {
            background: white;
            border: 1.5px solid #333;
            padding: 12px;
            border-radius: 6px;
            font-size: 11px;
            height: 120mm;
            overflow: hidden;
        }
        .slip-header {
            text-align: center;
            border-bottom: 1.5px solid #C97F1B;
            padding-bottom: 8px;
            margin-bottom: 10px;
        }
        .slip-header h2 {
            color: #C97F1B;
            font-size: 14px;
            margin-bottom: 3px;
        }
        .slip-header p {
            color: #666;
            font-size: 9px;
        }
        .slip-id {
            background: #C97F1B;
            color: white;
            display: inline-block;
            padding: 3px 10px;
            border-radius: 15px;
            font-size: 11px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
            border-bottom: 1px dashed #ddd;
        }
        .info-label {
            font-weight: 600;
            color: #555;
            font-size: 10px;
        }
        .info-value {
            color: #333;
            font-size: 10px;
            text-align: right;
            max-width: 60%;
        }
        .status-badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 10px;
            font-size: 9px;
            font-weight: 600;
        }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-in-progress { background: #dbeafe; color: #1e40af; }
        .status-completed { background: #d1fae5; color: #065f46; }
        .description-box {
            background: #f8fafc;
            padding: 8px;
            border-radius: 4px;
            margin-top: 8px;
            border-left: 2px solid #C97F1B;
        }
        .description-box h4 {
            font-size: 9px;
            color: #666;
            margin-bottom: 4px;
        }
        .description-box p {
            font-size: 10px;
            color: #333;
            line-height: 1.4;
            max-height: 40px;
            overflow: hidden;
        }
        .footer {
            margin-top: 10px;
            padding-top: 8px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            font-size: 8px;
            color: #999;
        }
        .print-btn {
            display: block;
            width: 200px;
            margin: 15px auto;
            padding: 10px;
            background: #C97F1B;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            cursor: pointer;
        }
        .print-btn:hover { background: #A8690F; }
    </style>
</head>
<body>
    <div class="no-print" style="text-align: center; margin-bottom: 15px;">
        <button class="print-btn" onclick="window.print()">Print Receipt</button>
        <p style="color: #666; font-size: 12px;">Receipt will be 6 per A4 page when printed</p>
    </div>
    <div class="receipts-grid">
    <div class="slip-container">
        <div class="slip-header">
            <div class="slip-id">#${String(complaint.id).padStart(4, '0')}</div>
            <h2>COMPLAINT RECEIPT</h2>
            <p>Colony Complaints System</p>
        </div>
        <div class="info-row">
            <span class="info-label">Date:</span>
            <span class="info-value">${formatDate(complaint.date)}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Flat/Unit:</span>
            <span class="info-value">${escapeHtml(complaint.flat_number)}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Contact:</span>
            <span class="info-value">${escapeHtml(complaint.contact_number || 'N/A')}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Trade Type:</span>
            <span class="info-value">${complaint.trade_type}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Status:</span>
            <span class="info-value">
                <span class="status-badge status-${complaint.status.toLowerCase().replace(/\\s/g, '-')}">${complaint.status}</span>
            </span>
        </div>
        <div class="info-row">
            <span class="info-label">Assigned To:</span>
            <span class="info-value">${escapeHtml(complaint.assigned_to || 'Not Assigned')}</span>
        </div>
        <div class="description-box">
            <h4>Complaint Details:</h4>
            <p>${escapeHtml(complaint.complaint_description)}</p>
        </div>
        ${complaint.remarks ? `
        <div class="description-box" style="border-left-color: #10b981; margin-top: 10px;">
            <h4>Remarks:</h4>
            <p>${escapeHtml(complaint.remarks)}</p>
        </div>
        ` : ''}
        <div class="footer">
            <p>Generated: ${new Date().toLocaleDateString()}</p>
        </div>
    </div>
    </div>
    <script>
        window.onload = function() {
            setTimeout(() => window.print(), 500);
        };
    </script>
</body>
</html>`;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            showToast('Please allow popups to print slips', 'warning');
            return;
        }
        printWindow.document.write(slipHTML);
        printWindow.document.close();
    } catch (error) {
        showToast('Failed to load complaint for printing', 'error');
    }
}

// ============ SINGLE PRINT COMPLAINT SLIP ============
async function printSingleSlip(id) {
    try {
        console.log('Loading complaint for print:', id);
        const complaint = await fetchAPI(`/complaints/${id}`);

        const slipHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Complaint Slip #${complaint.id}</title>
    <style>
        @page { size: A4; margin: 10mm; }
        @media print { body { margin: 0; padding: 5mm; } .no-print { display: none; } }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: white; padding: 20px; }
        .slip-wrapper { max-width: 400px; margin: 0 auto; }
        .slip-container { background: white; border: 2px solid #333; padding: 25px; border-radius: 8px; }
        .slip-header { text-align: center; border-bottom: 2px solid #C97F1B; padding-bottom: 15px; margin-bottom: 20px; }
        .slip-header h2 { color: #C97F1B; font-size: 20px; margin-bottom: 5px; }
        .slip-header p { color: #666; font-size: 12px; }
        .slip-id { background: #C97F1B; color: white; display: inline-block; padding: 5px 15px; border-radius: 20px; font-size: 14px; font-weight: bold; margin-bottom: 15px; }
        .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px dashed #ddd; }
        .info-label { font-weight: 600; color: #555; font-size: 13px; }
        .info-value { color: #333; font-size: 13px; text-align: right; max-width: 60%; }
        .status-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
        .status-pending { background: #fef3c7; color: #92400e; }
        .status-in-progress { background: #dbeafe; color: #1e40af; }
        .status-completed { background: #d1fae5; color: #065f46; }
        .description-box { background: #f8fafc; padding: 12px; border-radius: 6px; margin-top: 15px; border-left: 3px solid #C97F1B; }
        .description-box h4 { font-size: 12px; color: #666; margin-bottom: 8px; }
        .description-box p { font-size: 13px; color: #333; line-height: 1.5; }
        .footer { margin-top: 25px; padding-top: 15px; border-top: 2px solid #e5e7eb; text-align: center; font-size: 11px; color: #999; }
        .print-btn { display: block; width: 200px; margin: 20px auto; padding: 12px; background: #C97F1B; color: white; border: none; border-radius: 6px; font-size: 16px; cursor: pointer; }
        .print-btn:hover { background: #A8690F; }
    </style>
</head>
<body>
    <div class="no-print">
        <button class="print-btn" onclick="window.print()">Print Receipt</button>
    </div>
    <div class="slip-wrapper">
        <div class="slip-container">
            <div class="slip-header">
                <div class="slip-id">#${String(complaint.id).padStart(4, '0')}</div>
                <h2>COMPLAINT RECEIPT</h2>
                <p>Colony Complaints System</p>
            </div>
            <div class="info-row"><span class="info-label">Date:</span><span class="info-value">${formatDate(complaint.date)}</span></div>
            <div class="info-row"><span class="info-label">Flat/Unit:</span><span class="info-value">${escapeHtml(complaint.flat_number)}</span></div>
            <div class="info-row"><span class="info-label">Contact:</span><span class="info-value">${escapeHtml(complaint.contact_number || 'N/A')}</span></div>
            <div class="info-row"><span class="info-label">Trade Type:</span><span class="info-value">${complaint.trade_type}</span></div>
            <div class="info-row"><span class="info-label">Status:</span><span class="info-value"><span class="status-badge status-${complaint.status.toLowerCase().replace(/\\s/g, '-')}">${complaint.status}</span></span></div>
            <div class="info-row"><span class="info-label">Assigned To:</span><span class="info-value">${escapeHtml(complaint.assigned_to || 'Not Assigned')}</span></div>
            <div class="description-box"><h4>Complaint Details:</h4><p>${escapeHtml(complaint.complaint_description)}</p></div>
            ${complaint.remarks ? `<div class="description-box" style="border-left-color: #10b981; margin-top: 10px;"><h4>Remarks:</h4><p>${escapeHtml(complaint.remarks)}</p></div>` : ''}
            <div class="footer"><p>Generated: ${new Date().toLocaleDateString()}</p></div>
        </div>
    </div>
    <script>window.onload = function() { setTimeout(() => window.print(), 500); };</script>
</body>
</html>`;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            showToast('Please allow popups to print slips', 'warning');
            return;
        }
        printWindow.document.write(slipHTML);
        printWindow.document.close();
    } catch (error) {
        showToast('Failed to load complaint for printing', 'error');
    }
}

// ============ REPORTS ============
async function generateDailyReport() {
    const date = document.getElementById('daily-report-date').value;
    if (!date) {
        showToast('Please select a date', 'warning');
        return;
    }

    try {
        const data = await fetchAPI(`/reports/daily?date=${date}`);
        currentReportData = data;
        displayReportModern('Daily Report - ' + formatDate(date), data.complaints);
    } catch (error) {
        showToast('Failed to generate report', 'error');
    }
}

async function generateMonthlyReport() {
    const month = document.getElementById('monthly-report-month').value;
    if (!month) {
        showToast('Please select a month', 'warning');
        return;
    }

    try {
        const [year, monthNum] = month.split('-');
        const data = await fetchAPI(`/reports/monthly?year=${year}&month=${monthNum}`);
        currentReportData = data;
        const monthName = new Date(year, monthNum - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
        displayReportModern('Monthly Report - ' + monthName, data.complaints);
    } catch (error) {
        showToast('Failed to generate report', 'error');
    }
}

function renderReport(title, data) {
    document.getElementById('report-title').textContent = title;
    document.getElementById('report-output').classList.remove('hidden');

    // Summary
    const summaryHtml = `
        <div style="padding: 20px; background: #f8fafc; margin: 20px; border-radius: 8px;">
            <h4 style="margin-bottom: 16px;">Summary</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px;">
                ${data.summary.map(s => `
                    <div style="background: white; padding: 16px; border-radius: 8px; text-align: center;">
                        <div style="font-size: 12px; color: #64748b; text-transform: uppercase;">${s.trade_type}</div>
                        <div style="font-size: 24px; font-weight: 700; margin: 8px 0;">${s.count}</div>
                        <div style="font-size: 12px;">${getStatusBadge(s.status)}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    // Details table
    const detailsHtml = `
        <div class="table-responsive" style="padding: 0 20px 20px;">
            <h4 style="margin-bottom: 16px;">Complaint Details</h4>
            <table class="table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Date</th>
                        <th>House/Qtr No.</th>
                        <th>Trade</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Assigned To</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.complaints.map(c => `
                        <tr>
                            <td>#${c.id}</td>
                            <td>${formatDate(c.date)}</td>
                            <td>${escapeHtml(c.flat_number)}</td>
                            <td>${c.trade_type}</td>
                            <td>${escapeHtml(c.complaint_description)}</td>
                            <td>${getStatusBadge(c.status)}</td>
                            <td>${escapeHtml(c.assigned_to || '-')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    document.getElementById('report-content').innerHTML = summaryHtml + detailsHtml;
    document.getElementById('report-content').scrollIntoView({ behavior: 'smooth' });
}

function printReport() {
    window.print();
}

function exportCSV() {
    if (!currentReportData || !currentReportData.complaints.length) {
        showToast('No data to export', 'warning');
        return;
    }

    const headers = ['ID', 'Date', 'Resident Name', 'Flat Number', 'Contact', 'Trade', 'Description', 'Status', 'Assigned To', 'Remarks'];
    const rows = currentReportData.complaints.map(c => [
        c.id, c.date, c.resident_name, c.flat_number, c.contact_number,
        c.trade_type, c.complaint_description, c.status, c.assigned_to, c.remarks
    ]);

    const csv = [headers, ...rows].map(row =>
        row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `complaints-report-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    showToast('CSV exported successfully!', 'success');
}

function exportExcel() {
    if (!currentReportData || !currentReportData.complaints.length) {
        showToast('No data to export', 'warning');
        return;
    }

    if (typeof XLSX === 'undefined') {
        showToast('Excel library not loaded. Please refresh and try again.', 'error');
        return;
    }

    const complaints = currentReportData.complaints;
    const reportTitle = document.getElementById('report-title')?.textContent || 'Complaints Report';

    // Build worksheet data
    const wsData = [
        ['Colony Complaints Management System'],
        [reportTitle],
        [`Generated: ${new Date().toLocaleString('en-PK')}`],
        [], // blank row
        ['#', 'Date', 'Resident Name', 'House/Qtr No.', 'Contact', 'Trade', 'Description', 'Status', 'Priority', 'Assigned To', 'Completed Date', 'Remarks']
    ];

    complaints.forEach(c => {
        wsData.push([
            c.id,
            c.date,
            c.resident_name || '',
            c.flat_number || '',
            c.contact_number || '',
            c.trade_type || '',
            c.complaint_description || '',
            c.status || '',
            c.priority || 'Medium',
            c.assigned_to || '',
            c.completed_date || '',
            c.remarks || ''
        ]);
    });

    // Summary section
    if (currentReportData.summary && currentReportData.summary.length > 0) {
        wsData.push([], ['Summary by Trade & Status'], ['Trade', 'Status', 'Count']);
        currentReportData.summary.forEach(s => {
            wsData.push([s.trade_type, s.status, s.count]);
        });
    }

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws['!cols'] = [
        { wch: 6 }, { wch: 12 }, { wch: 20 }, { wch: 14 }, { wch: 14 },
        { wch: 14 }, { wch: 40 }, { wch: 12 }, { wch: 10 }, { wch: 18 },
        { wch: 14 }, { wch: 25 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Complaints');

    const filename = `complaints-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, filename);
    showToast(`Excel file exported: ${filename}`, 'success');
}

// ============ UTILITIES ============
function getStatusBadge(status) {
    const classes = {
        'Pending': 'badge badge-pending',
        'In Progress': 'badge badge-inprogress',
        'Completed': 'badge badge-completed'
    };
    return `<span class="${classes[status] || 'badge'}">${status}</span>`;
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message, type = 'info') {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;

    const colors = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6'
    };

    toast.style.background = colors[type] || colors.info;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);

// Sidebar Toggle Function
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        sidebar.classList.toggle('active');
        
        // Add overlay for mobile
        let overlay = document.querySelector('.sidebar-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'sidebar-overlay';
            overlay.onclick = toggleSidebar;
            document.body.appendChild(overlay);
        }
        overlay.classList.toggle('active');
    } else {
        sidebar.classList.toggle('collapsed');
    }
    
    // Save state to localStorage
    const isCollapsed = sidebar.classList.contains('collapsed') || !sidebar.classList.contains('active');
    localStorage.setItem('sidebarCollapsed', isCollapsed);
}

// Restore sidebar state on load
document.addEventListener('DOMContentLoaded', function() {
    const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    const sidebar = document.getElementById('sidebar');
    const isMobile = window.innerWidth <= 768;
    
    if (sidebarCollapsed && !isMobile) {
        sidebar.classList.add('collapsed');
    }
});

// Handle window resize
window.addEventListener('resize', function() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    if (window.innerWidth > 768) {
        sidebar.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
    } else {
        sidebar.classList.remove('collapsed');
    }
});

// Close Report Function
function closeReport() {
    document.getElementById('report-output').classList.add('hidden');
}

// Generate Custom Range Report
async function generateCustomReport() {
    const startDate = document.getElementById('custom-start-date').value;
    const endDate = document.getElementById('custom-end-date').value;

    if (!startDate || !endDate) {
        showToast('Please select both start and end dates', 'warning');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        showToast('Start date cannot be after end date', 'error');
        return;
    }

    try {
        const complaints = await fetchAPI('/complaints?startDate=' + startDate + '&endDate=' + endDate);
        console.log('Custom Report - Total complaints received:', complaints.length);
        console.log('Complaints data:', complaints);
        const title = 'Custom Report: ' + formatDate(startDate) + ' to ' + formatDate(endDate);
        displayReportModern(title, complaints);
    } catch (error) {
        showToast('Failed to generate custom report', 'error');
    }
}

// Load Quick Stats for Reports Page
async function loadReportStats() {
    try {
        const stats = await fetchAPI('/stats');
        document.getElementById('today-stat').textContent = stats.today_count || 0;
        document.getElementById('month-stat').textContent = stats.month_count || 0;

        const today = new Date();
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const weekStartStr = weekStart.toISOString().split('T')[0];

        const weekComplaints = await fetchAPI('/complaints?startDate=' + weekStartStr);
        document.getElementById('week-stat').textContent = weekComplaints.length;
    } catch (error) {
        console.error('Failed to load report stats');
    }
}

// Generate Today's Report
async function generateTodayReport() {
    const today = new Date().toISOString().split('T')[0];
    try {
        const complaints = await fetchAPI('/complaints?startDate=' + today + '&endDate=' + today);
        const title = "Today's Report - " + formatDate(today);
        displayReportModern(title, complaints);
    } catch (error) {
        showToast('Failed to generate today\'s report', 'error');
    }
}

// Generate This Week Report
async function generateWeekReport() {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekStartStr = weekStart.toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];

    try {
        const complaints = await fetchAPI('/complaints?startDate=' + weekStartStr + '&endDate=' + todayStr);
        const title = 'This Week Report - ' + formatDate(weekStartStr) + ' to ' + formatDate(todayStr);
        displayReportModern(title, complaints);
    } catch (error) {
        showToast('Failed to generate week report', 'error');
    }
}

// Generate This Month Report
async function generateMonthReport() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const firstDay = year + '-' + month + '-01';
    const todayStr = today.toISOString().split('T')[0];

    try {
        const complaints = await fetchAPI('/complaints?startDate=' + firstDay + '&endDate=' + todayStr);
        const title = 'This Month Report - ' + formatDate(firstDay) + ' to ' + formatDate(todayStr);
        displayReportModern(title, complaints);
    } catch (error) {
        showToast('Failed to generate month report', 'error');
    }
}

// Display Report Modern
function displayReportModern(title, complaints) {
    const reportOutput = document.getElementById('report-output');
    const reportTitle = document.getElementById('report-title');
    const reportDate = document.getElementById('report-date');
    const reportContent = document.getElementById('report-content');

    reportTitle.textContent = title;
    reportDate.textContent = new Date().toLocaleString();

    const summary = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === 'Pending').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        completed: complaints.filter(c => c.status === 'Completed').length
    };

    const tradeBreakdown = {};
    complaints.forEach(c => {
        if (!tradeBreakdown[c.trade_type]) {
            tradeBreakdown[c.trade_type] = { total: 0, pending: 0, completed: 0 };
        }
        tradeBreakdown[c.trade_type].total++;
        if (c.status === 'Pending') tradeBreakdown[c.trade_type].pending++;
        if (c.status === 'Completed') tradeBreakdown[c.trade_type].completed++;
    });

    // Screen view HTML
    let html = '<div class="no-print" style="background: var(--bg); padding: 20px; border-radius: 8px; margin-bottom: 20px;">';
    html += '<h4 style="margin-bottom: 15px; color: var(--text);">Summary</h4>';
    html += '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">';
    html += '<div style="text-align: center; padding: 15px; background: var(--card-bg); border-radius: 8px; border: 2px solid var(--border);">';
    html += '<div style="font-size: 28px; font-weight: 700; color: var(--primary);">' + summary.total + '</div>';
    html += '<div style="font-size: 13px; color: var(--text-light); margin-top: 5px;">Total</div></div>';
    html += '<div style="text-align: center; padding: 15px; background: var(--card-bg); border-radius: 8px; border: 2px solid #f59e0b;">';
    html += '<div style="font-size: 28px; font-weight: 700; color: #f59e0b;">' + summary.pending + '</div>';
    html += '<div style="font-size: 13px; color: var(--text-light); margin-top: 5px;">Pending</div></div>';
    html += '<div style="text-align: center; padding: 15px; background: var(--card-bg); border-radius: 8px; border: 2px solid #3b82f6;">';
    html += '<div style="font-size: 28px; font-weight: 700; color: #3b82f6;">' + summary.inProgress + '</div>';
    html += '<div style="font-size: 13px; color: var(--text-light); margin-top: 5px;">In Progress</div></div>';
    html += '<div style="text-align: center; padding: 15px; background: var(--card-bg); border-radius: 8px; border: 2px solid #10b981;">';
    html += '<div style="font-size: 28px; font-weight: 700; color: #10b981;">' + summary.completed + '</div>';
    html += '<div style="font-size: 13px; color: var(--text-light); margin-top: 5px;">Completed</div></div>';
    html += '</div></div>';

    // Screen view table
    if (complaints.length > 0) {
        html += '<div class="no-print" style="overflow-x: auto; max-height: 500px; margin-top: 20px;">';
        html += '<table style="width: 100%; border-collapse: collapse; background: var(--card-bg); border-radius: 8px; overflow: hidden;">';
        html += '<thead style="background: var(--primary); color: white;">';
        html += '<tr>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Sr#</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">ID</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Date</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Flat No.</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Contact</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Trade</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Description</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Status</th>';
        html += '<th style="padding: 12px 8px; text-align: left; font-size: 13px;">Assigned To</th>';
        html += '</tr></thead><tbody>';

        complaints.forEach((c, index) => {
            const bgColor = index % 2 === 0 ? 'var(--bg)' : 'var(--card-bg)';
            html += '<tr style="background: ' + bgColor + ';">';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px; font-weight: 600;">' + (index + 1) + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + c.id + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + formatDate(c.date) + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + escapeHtml(c.flat_number) + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + escapeHtml(c.contact_number || 'N/A') + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + c.trade_type + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 12px;">' + escapeHtml(c.complaint_description) + '</td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;"><span class="status-badge status-' + c.status.toLowerCase().replace(/\s/g, '-') + '">' + c.status + '</span></td>';
            html += '<td style="padding: 10px 8px; border-bottom: 1px solid var(--border); font-size: 13px;">' + escapeHtml(c.assigned_to || 'Unassigned') + '</td>';
            html += '</tr>';
        });

        html += '</tbody></table></div>';
    }

    // Print view HTML
    html += '<div class="print-report-header" style="display: none;">';
    html += '<h1>Colony Complaints System</h1>';
    html += '<div class="subtitle">' + title + '</div>';
    html += '<div class="date-info">Generated on: ' + new Date().toLocaleString() + '</div>';
    html += '</div>';

    html += '<div class="print-summary" style="display: none;">';
    html += '<div class="print-stat-box"><div class="label">Total</div><div class="value">' + summary.total + '</div></div>';
    html += '<div class="print-stat-box"><div class="label">Pending</div><div class="value">' + summary.pending + '</div></div>';
    html += '<div class="print-stat-box"><div class="label">In Progress</div><div class="value">' + summary.inProgress + '</div></div>';
    html += '<div class="print-stat-box"><div class="label">Completed</div><div class="value">' + summary.completed + '</div></div>';
    html += '</div>';

    // Complaints table for print
    if (complaints.length > 0) {
        html += '<table class="print-table" style="display: none;">';
        html += '<thead><tr>';
        html += '<th style="width: 4%;">Sr#</th>';
        html += '<th style="width: 4%;">ID</th>';
        html += '<th style="width: 9%;">Date</th>';
        html += '<th style="width: 7%;">Flat</th>';
        html += '<th style="width: 10%;">Contact</th>';
        html += '<th style="width: 10%;">Trade</th>';
        html += '<th style="width: 30%;">Description</th>';
        html += '<th style="width: 9%;">Status</th>';
        html += '<th style="width: 11%;">Assigned</th>';
        html += '</tr></thead><tbody>';

        complaints.forEach((c, index) => {
            html += '<tr>';
            html += '<td style="font-weight: 600;">' + (index + 1) + '</td>';
            html += '<td>' + c.id + '</td>';
            html += '<td>' + formatDate(c.date) + '</td>';
            html += '<td>' + escapeHtml(c.flat_number) + '</td>';
            html += '<td>' + escapeHtml(c.contact_number || 'N/A') + '</td>';
            html += '<td>' + c.trade_type + '</td>';
            html += '<td>' + escapeHtml(c.complaint_description) + '</td>';
            html += '<td><span class="status-badge status-' + c.status.toLowerCase().replace(/\s/g, '-') + '">' + c.status + '</span></td>';
            html += '<td>' + escapeHtml(c.assigned_to || 'N/A') + '</td>';
            html += '</tr>';
        });

        html += '</tbody></table>';
    }

    html += '<div class="print-footer" style="display: none;">';
    html += '<p>Colony Complaints Management System | Printed on ' + new Date().toLocaleDateString() + '</p>';
    html += '</div>';

    reportContent.innerHTML = html;
    reportOutput.classList.remove('hidden');
    reportOutput.scrollIntoView({ behavior: 'smooth' });
}

// ============ USER MANAGEMENT ============
async function loadUsers() {
    try {
        const users = await fetchAPI('/users');
        renderUsersTable(users);
    } catch (error) {
        showToast('Failed to load users', 'error');
    }
}

function renderUsersTable(users) {
    const tbody = document.getElementById('users-table-body');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => {
        const statusBadge = user.is_active ?
            '<span class="badge badge-completed">Active</span>' :
            '<span class="badge badge-pending">Inactive</span>';

        const roleBadge = user.role === 'admin' ?
            '<span class="badge badge-inprogress">Admin</span>' :
            '<span class="badge" style="background: #e0e7ff; color: #3730a3;">Staff</span>';

        return `
            <tr>
                <td>${user.id}</td>
                <td><strong>${escapeHtml(user.username)}</strong></td>
                <td>${escapeHtml(user.full_name)}</td>
                <td>${roleBadge}</td>
                <td>${statusBadge}</td>
                <td>${formatDate(user.created_at)}</td>
                <td>
                    <button class="btn btn-primary btn-sm" onclick="editUser(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${user.id !== currentUser.id ? `
                    <button class="btn btn-danger btn-sm" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    ` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

function showUsersPage() {
    showPage('users');
    loadUsers();
}

function showAddUserModal() {
    document.getElementById('user-modal-title').textContent = 'Add New User';
    document.getElementById('user-form').reset();
    document.getElementById('user-password').required = true;
    document.getElementById('user-modal').classList.remove('hidden');
}

async function editUser(userId) {
    try {
        const users = await fetchAPI('/users');
        const user = users.find(u => u.id === userId);

        if (!user) {
            showToast('User not found', 'error');
            return;
        }

        document.getElementById('user-modal-title').textContent = 'Edit User';
        const form = document.getElementById('user-form');
        form.elements['id'].value = user.id;
        form.elements['username'].value = user.username;
        form.elements['username'].readOnly = true; // Don't allow username change
        form.elements['full_name'].value = user.full_name;
        form.elements['role'].value = user.role;
        form.elements['is_active'].value = user.is_active;
        form.elements['password'].value = '';
        form.elements['password'].required = false;

        document.getElementById('user-modal').classList.remove('hidden');
    } catch (error) {
        showToast('Failed to load user details', 'error');
    }
}

async function saveUser(event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    const userId = data.id;

    try {
        if (userId) {
            // Update existing user
            if (!data.password) {
                delete data.password; // Don't send empty password
            }
            await fetchAPI(`/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            showToast('User updated successfully!', 'success');
        } else {
            // Create new user
            if (!data.password) {
                showToast('Password is required for new users', 'error');
                return;
            }
            await fetchAPI('/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            showToast('User created successfully!', 'success');
        }

        closeUserModal();
        loadUsers();
    } catch (error) {
        showToast('Failed to save user', 'error');
    }
}

async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
        await fetchAPI(`/users/${userId}`, { method: 'DELETE' });
        showToast('User deleted successfully!', 'success');
        loadUsers();
    } catch (error) {
        showToast('Failed to delete user', 'error');
    }
}

function closeUserModal() {
    document.getElementById('user-modal').classList.add('hidden');
    document.getElementById('user-form').reset();
    document.getElementById('user-form').elements['username'].readOnly = false;
}

// ============ CHANGE PASSWORD ============
function showChangePasswordModal() {
    document.getElementById('change-password-modal').classList.remove('hidden');
    document.getElementById('change-password-form').reset();
}

function closeChangePasswordModal() {
    document.getElementById('change-password-modal').classList.add('hidden');
    document.getElementById('change-password-form').reset();
}

async function changePassword(event) {
    event.preventDefault();
    const form = event.target;
    const currentPassword = form.elements['currentPassword'].value;
    const newPassword = form.elements['newPassword'].value;
    const confirmPassword = form.elements['confirmPassword'].value;

    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match', 'error');
        return;
    }

    if (newPassword.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }

    try {
        await fetchAPI('/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword })
        });

        showToast('Password changed successfully!', 'success');
        closeChangePasswordModal();
    } catch (error) {
        showToast('Failed to change password. Check your current password.', 'error');
    }
}


// ============ SYNC & OFFLINE/ONLINE FUNCTIONALITY ============

// Cloud sync (Firebase) is DISABLED by default for privacy/security reasons:
// resident data should not go to the cloud without proper Firebase Auth + rules.
// Local SQLite backups (server-side) already protect the data.
// To re-enable cloud sync in future: set this to true.
const CLOUD_SYNC_ENABLED = false;

let isOnline = navigator.onLine;
let isSyncing = false;
let syncToastTimeout = null;
let firebaseApp = null;
let firestoreDb = null;

// Initialize Firebase when modules are loaded
async function initializeFirebase() {
    if (!CLOUD_SYNC_ENABLED) {
        console.log('Cloud sync disabled — using local backups only.');
        return;
    }
    try {
        // Wait for Firebase modules to load
        if (!window.firebaseModules) {
            console.log('Waiting for Firebase modules...');
            setTimeout(initializeFirebase, 500);
            return;
        }

        // Check if Firebase config is available
        if (typeof firebaseConfig === 'undefined') {
            console.warn('Firebase config not found. Sync features disabled.');
            updateOnlineStatus();
            return;
        }

        // Initialize Firebase
        const { initializeApp, getFirestore } = window.firebaseModules;
        firebaseApp = initializeApp(firebaseConfig);
        firestoreDb = getFirestore(firebaseApp);

        console.log('Firebase initialized successfully');
        showSyncToast('Sync Ready', 'Connected to cloud storage', 'success');

    } catch (error) {
        console.error('Firebase initialization error:', error);
        showSyncToast('Sync Error', 'Could not connect to cloud', 'error');
    }

    updateOnlineStatus();
}

// Update online/offline status indicator
function updateOnlineStatus() {
    isOnline = navigator.onLine;
    const statusIndicator = document.getElementById('online-status');
    const statusIcon = document.getElementById('status-icon');
    const statusText = document.getElementById('status-text');
    const syncBtn = document.getElementById('sync-btn');

    if (!statusIndicator || !statusText || !syncBtn) {
        console.log('Status elements not found yet');
        return;
    }

    if (isOnline) {
        statusIndicator.classList.remove('offline');
        statusIndicator.classList.add('online');
        statusText.textContent = 'Online';
        syncBtn.disabled = false;
    } else {
        statusIndicator.classList.remove('online');
        statusIndicator.classList.add('offline');
        statusText.textContent = 'Offline';
        syncBtn.disabled = true;
    }
}

// Manual sync button handler
async function manualSync() {
    if (!CLOUD_SYNC_ENABLED) {
        return;
    }
    if (isSyncing || !isOnline) {
        return;
    }

    if (!firestoreDb) {
        showSyncToast('Sync Error', 'Firebase not initialized', 'error');
        return;
    }

    const syncBtn = document.getElementById('sync-btn');
    const syncIcon = document.getElementById('sync-icon');
    const syncText = document.getElementById('sync-text');

    try {
        isSyncing = true;
        syncBtn.classList.add('syncing');
        syncBtn.disabled = true;
        syncText.textContent = 'Syncing...';

        showSyncToast('Syncing...', 'Uploading data to cloud', 'info');

        // Get local data
        const complaintsResponse = await fetch('/api/complaints?_t=' + Date.now());
        const complaints = await complaintsResponse.json();

        // Sync to Firestore using setDoc (replaces existing, no duplicates)
        const { doc, setDoc, serverTimestamp } = window.firebaseModules;

        let syncedComplaints = 0;

        // Sync complaints - use complaint ID as document ID
        for (const complaint of complaints) {
            try {
                const docRef = doc(firestoreDb, 'complaints', complaint.id.toString());
                await setDoc(docRef, {
                    ...complaint,
                    syncedAt: serverTimestamp()
                });
                syncedComplaints++;
            } catch (err) {
                console.error('Error syncing complaint:', complaint.id, err);
            }
        }

        // Success
        syncBtn.classList.remove('syncing');
        syncBtn.classList.add('success');
        syncText.textContent = 'Synced!';

        showSyncToast(
            'Sync Complete!',
            `Synced ${syncedComplaints} complaints`,
            'success'
        );

        // Save last sync time
        localStorage.setItem('lastSyncTime', new Date().toISOString());

        // Reset button after 2 seconds
        setTimeout(() => {
            syncBtn.classList.remove('success');
            syncText.textContent = 'Sync';
        }, 2000);

        // Refresh data
        loadComplaints();

    } catch (error) {
        console.error('Sync error:', error);
        syncBtn.classList.remove('syncing');
        syncBtn.classList.add('error');
        syncText.textContent = 'Error';

        showSyncToast('Sync Failed', error.message || 'Could not sync data', 'error');

        setTimeout(() => {
            syncBtn.classList.remove('error');
            syncText.textContent = 'Sync';
        }, 3000);
    } finally {
        isSyncing = false;
        syncBtn.disabled = false;
    }
}

// Show sync toast notification
function showSyncToast(title, message, type = 'info') {
    const existingToast = document.querySelector('.sync-toast');
    if (existingToast) {
        existingToast.remove();
    }

    if (syncToastTimeout) {
        clearTimeout(syncToastTimeout);
    }

    const toast = document.createElement('div');
    toast.className = `sync-toast ${type}`;

    const icon = type === 'success' ? 'fa-check-circle' :
                 type === 'error' ? 'fa-exclamation-circle' :
                 'fa-info-circle';

    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <div class="sync-toast-content">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
        <button class="sync-toast-close" onclick="closeSyncToast()">&times;</button>
    `;

    document.body.appendChild(toast);

    syncToastTimeout = setTimeout(() => {
        closeSyncToast();
    }, 5000);
}

// Close sync toast
function closeSyncToast() {
    const toast = document.querySelector('.sync-toast');
    if (toast) {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }
    if (syncToastTimeout) {
        clearTimeout(syncToastTimeout);
    }
}

// Handle online event
function handleOnline() {
    console.log('Connection restored');
    updateOnlineStatus();
    showSyncToast('Back Online', 'Connection restored', 'success');

    // Removed automatic sync - user can manually sync using button
}

// Handle offline event
function handleOffline() {
    console.log('Connection lost');
    updateOnlineStatus();
    showSyncToast('Offline Mode', 'Working offline. Changes will sync when online.', 'info');
}

// Add event listeners for online/offline
window.addEventListener('online', handleOnline);
window.addEventListener('offline', handleOffline);

// Initialize when page loads
window.addEventListener('load', () => {
    if (CLOUD_SYNC_ENABLED) {
        updateOnlineStatus();
        // Initialize Firebase after a short delay
        setTimeout(() => {
            initializeFirebase();
        }, 2000);
    } else {
        // Cloud sync off — hide sync button and online/offline indicator
        const syncBtn = document.getElementById('sync-btn');
        const onlineStatus = document.getElementById('online-status');
        if (syncBtn) syncBtn.style.display = 'none';
        if (onlineStatus) onlineStatus.style.display = 'none';
    }
});

console.log('Sync functionality loaded');
// Firebase Data Read Functions
// Add these to app.js or use in browser console

// Read all complaints from Firebase
async function readComplaintsFromFirebase() {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const snapshot = await getDocs(complaintsRef);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log('Total complaints:', complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Read all users from Firebase
async function readUsersFromFirebase() {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, getDocs } = window.firebaseModules;
        const usersRef = collection(firestoreDb, 'users');
        const snapshot = await getDocs(usersRef);

        const users = [];
        snapshot.forEach(doc => {
            users.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log('Total users:', users.length);
        console.table(users);
        return users;
    } catch (error) {
        console.error('Error reading users:', error);
    }
}

// Read complaints by status
async function readComplaintsByStatus(status) {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, query, where, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const q = query(complaintsRef, where('status', '==', status));
        const snapshot = await getDocs(q);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log(`Complaints with status "${status}":`, complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Read complaints by trade
async function readComplaintsByTrade(trade) {
    if (!firestoreDb) {
        console.error('Firebase not initialized');
        return;
    }

    try {
        const { collection, query, where, getDocs } = window.firebaseModules;
        const complaintsRef = collection(firestoreDb, 'complaints');
        const q = query(complaintsRef, where('trade_type', '==', trade));
        const snapshot = await getDocs(q);

        const complaints = [];
        snapshot.forEach(doc => {
            complaints.push({
                firebaseId: doc.id,
                ...doc.data()
            });
        });

        console.log(`Complaints for trade "${trade}":`, complaints.length);
        console.table(complaints);
        return complaints;
    } catch (error) {
        console.error('Error reading complaints:', error);
    }
}

// Usage Examples:
// readComplaintsFromFirebase()
// readUsersFromFirebase()
// readComplaintsByStatus('Pending')
// readComplaintsByTrade('Plumber')

// ============ PWA FUNCTIONALITY ============

let deferredPrompt;
let isAppInstalled = false;

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    });
}

// Check if app is already installed
window.addEventListener('appinstalled', () => {
    console.log('PWA installed successfully');
    isAppInstalled = true;
    hidePWAInstallButton();
    showToast('App installed successfully!', 'success');
});

// Capture install prompt
window.addEventListener('beforeinstallprompt', (e) => {
    console.log('PWA install prompt available');
    e.preventDefault();
    deferredPrompt = e;
    showPWAInstallButton();
});

// Show PWA install button
function showPWAInstallButton() {
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn && !isAppInstalled) {
        installBtn.style.display = 'flex';
    }
}

// Hide PWA install button
function hidePWAInstallButton() {
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
        installBtn.style.display = 'none';
    }
}

// Install PWA
async function installPWA() {
    if (!deferredPrompt) {
        showToast('App already installed or not available', 'info');
        return;
    }

    // Show install prompt
    deferredPrompt.prompt();

    // Wait for user choice
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);

    if (outcome === 'accepted') {
        showToast('Installing app...', 'success');
        hidePWAInstallButton();
    } else {
        showToast('Installation cancelled', 'info');
    }

    // Clear the prompt
    deferredPrompt = null;
}

// Check if running as PWA
function isPWA() {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true;
}

// Show PWA status on load
window.addEventListener('load', () => {
    if (isPWA()) {
        console.log('Running as PWA');
        isAppInstalled = true;
    } else {
        console.log('Running in browser');
    }
});

console.log('PWA functionality loaded');

// ============ LOADING ANIMATIONS & SKELETONS ============

// Show loading overlay
function showLoadingOverlay(message = 'Loading...') {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loading-overlay';
    overlay.innerHTML = `
        <div class="loading-content scale-in">
            <div class="loading-spinner"></div>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(overlay);
}

// Hide loading overlay
function hideLoadingOverlay() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.animation = 'fadeIn 0.3s ease reverse';
        setTimeout(() => overlay.remove(), 300);
    }
}

// Show skeleton loaders for complaints
function showComplaintsSkeleton(count = 6) {
    const container = document.getElementById('complaints-container');
    if (!container) return;

    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-card fade-in';
        skeleton.innerHTML = `
            <div class="skeleton skeleton-title"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text short"></div>
            <div style="margin-top: 12px;">
                <div class="skeleton skeleton-badge"></div>
                <div class="skeleton skeleton-badge"></div>
            </div>
        `;
        container.appendChild(skeleton);
    }
}

// Add fade-in animation to elements
function addFadeInAnimation(element) {
    if (element) {
        element.classList.add('fade-in');
    }
}

// Add slide-in animation to elements
function addSlideInAnimation(element) {
    if (element) {
        element.classList.add('slide-in');
    }
}

// Enhance loadComplaints with skeleton loader
const originalLoadComplaints = loadComplaints;
loadComplaints = async function() {
    // Show skeleton while loading
    showComplaintsSkeleton();
    
    // Call original function
    await originalLoadComplaints();
    
    // Add animations to loaded cards
    const cards = document.querySelectorAll('.complaint-card');
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('fade-in');
        }, index * 50);
    });
};

// Add loading state to buttons
function setButtonLoading(button, loading = true) {
    if (!button) return;
    
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
        button.dataset.originalText = button.innerHTML;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
        if (button.dataset.originalText) {
            button.innerHTML = button.dataset.originalText;
        }
    }
}

// Smooth scroll to element
function smoothScrollTo(element) {
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Add hover lift effect to cards
function addHoverEffects() {
    const cards = document.querySelectorAll('.complaint-card, .stat-card, .report-card');
    cards.forEach(card => {
        card.classList.add('hover-lift');
    });
}

// Initialize animations on page load
window.addEventListener('load', () => {
    addHoverEffects();
    
    // Add smooth transitions to all interactive elements
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.classList.add('smooth-transition');
    });
});

console.log('Loading animations loaded');

// Priority functionality already defined at top of file

// ============ PUSH NOTIFICATIONS ============

let notificationPermission = 'default';

// Request notification permission
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support notifications');
        return false;
    }

    if (Notification.permission === 'granted') {
        notificationPermission = 'granted';
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        notificationPermission = permission;
        
        if (permission === 'granted') {
            showToast('Notifications enabled!', 'success');
            return true;
        } else {
            showToast('Notifications blocked', 'info');
            return false;
        }
    }

    return false;
}

// Show notification
function showNotification(title, options = {}) {
    if (Notification.permission === 'granted') {
        const notification = new Notification(title, {
            icon: '/icon-256.png',
            badge: '/icon-256.png',
            vibrate: [200, 100, 200],
            ...options
        });

        notification.onclick = function(event) {
            event.preventDefault();
            window.focus();
            if (options.url) {
                window.location.href = options.url;
            }
        };

        return notification;
    }
}

// Send notification for new complaint
function notifyNewComplaint(complaint) {
    const priorityEmoji = {
        'High': '🔴',
        'Medium': '🟡',
        'Low': '🟢'
    };

    showNotification('New Complaint Added', {
        body: `${priorityEmoji[complaint.priority || 'Medium']} ${complaint.trade_type} - ${complaint.flat_number}\n${complaint.complaint_description.substring(0, 100)}...`,
        tag: 'new-complaint',
        requireInteraction: complaint.priority === 'High'
    });
}

// Send notification for status update
function notifyStatusUpdate(complaint, oldStatus, newStatus) {
    const statusEmoji = {
        'Pending': '⏳',
        'In Progress': '🔧',
        'Completed': '✅'
    };

    showNotification('Complaint Status Updated', {
        body: `#${complaint.id} - ${complaint.flat_number}\n${statusEmoji[oldStatus]} ${oldStatus} → ${statusEmoji[newStatus]} ${newStatus}`,
        tag: `status-update-${complaint.id}`
    });
}

// Auto-request notification permission on first login
window.addEventListener('load', () => {
    setTimeout(() => {
        if (localStorage.getItem('notificationPromptShown') !== 'true') {
            requestNotificationPermission().then(granted => {
                if (granted) {
                    localStorage.setItem('notificationPromptShown', 'true');
                }
            });
        }
    }, 3000); // Wait 3 seconds after page load
});

console.log('Push notifications loaded');
// App version 1.3.0 — cloud sync disabled, backend hardened
