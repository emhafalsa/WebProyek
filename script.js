/* ═══════════════════════════════════════════════════════════════
   KONSTRUKSI PRO - SISTEM MANAJEMEN PROYEK KONSTRUKSI
   Script utama untuk semua fungsi aplikasi
   
   STRUKTUR FILE:
   1. Data & State Management
   2. Initialization  
   3. Authentication (Login/Logout)
   4. Navigation
   5. Dashboard
   6. Projects CRUD
   7. Tasks Management
   8. Documentation
   9. Timeline
   10. Utilities
═══════════════════════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════════════════════
   1. DATA STRUCTURES & STATE MANAGEMENT
   Simulasi database menggunakan array JavaScript
═══════════════════════════════════════════════════════════════ */

/**
 * USERS - Data user untuk login
 * Role: owner, manager, admin, teknisi
 */
const USERS = [
    { id: 1, username: 'owner', password: 'owner123', role: 'owner', name: 'John Owner' },
    { id: 2, username: 'manager', password: 'manager123', role: 'manager', name: 'Jane Manager' },
    { id: 3, username: 'admin', password: 'admin123', role: 'admin', name: 'Bob Admin' },
    { id: 4, username: 'teknisi', password: 'teknisi123', role: 'teknisi', name: 'Alice Teknisi' }
];

/**
 * STATE - Global state aplikasi
 * Menyimpan state yang sedang aktif
 */
let state = {
    currentUser: null,
    currentSection: 'dashboard',
    projects: [],
    tasks: [],
    documentations: [],
    charts: {}
};

// Contoh data awal untuk demo
const INITIAL_DATA = {
    projects: [
        {
            id: 1,
            name: 'Pembangunan Gedung Perkantoran',
            location: 'Jakarta Pusat',
            client: 'PT. Maju Jaya',
            startDate: '2024-01-15',
            deadline: '2024-06-30',
            status: 'on-progress',
            description: 'Pembangunan gedung perkantoran 10 lantai dengan fasilitas lengkap',
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Renovasi Mall ABC',
            location: 'Bandung',
            client: 'ABC Group',
            startDate: '2024-02-01',
            deadline: '2024-05-15',
            status: 'planning',
            description: 'Renovasi total mall seluas 5000m2',
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            name: 'Pembangunan Perumahan Elite',
            location: 'Surabaya',
            client: 'Property Prima',
            startDate: '2023-10-01',
            deadline: '2024-03-31',
            status: 'completed',
            description: 'Pembangunan 50 unit rumah mewah',
            createdAt: new Date().toISOString()
        }
    ],
    tasks: [
        { id: 1, projectId: 1, name: 'Penggalian Pondasi', startDate: '2024-01-15', endDate: '2024-01-30', status: 'done' },
        { id: 2, projectId: 1, name: 'Pemasangan Struktur Besi', startDate: '2024-02-01', endDate: '2024-02-28', status: 'done' },
        { id: 3, projectId: 1, name: 'Pengecoran Lantai 1-3', startDate: '2024-03-01', endDate: '2024-03-30', status: 'pending' },
        { id: 4, projectId: 2, name: 'Pembongkaran Interior Lama', startDate: '2024-02-01', endDate: '2024-02-15', status: 'pending' },
        { id: 5, projectId: 3, name: 'Finishing Akhir', startDate: '2024-03-15', endDate: '2024-03-31', status: 'done' }
    ],
    documentations: []
};

/* ═══════════════════════════════════════════════════════════════
   2. INITIALIZATION
   Fungsi yang dijalankan saat aplikasi pertama kali dimuat
═══════════════════════════════════════════════════════════════ */

/**
 * Init App - Dijalankan saat DOM sudah siap
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Aplikasi dimulai...');
    
    // Cek apakah di halaman login atau dashboard
    if (document.body.classList.contains('login-page')) {
        // Halaman login - tidak perlu cek auth
        console.log('📄 Halaman Login');
    } else if (document.body.classList.contains('app-page')) {
        // Halaman dashboard - cek auth
        console.log('📄 Halaman Dashboard');
        checkAuth();
        loadDataFromStorage();
        initApp();
    }
});

/**
 * Cek Authentication
 * Redirect ke login jika user belum login
 */
function checkAuth() {
    const userData = localStorage.getItem('currentUser');
    
    if (!userData) {
        console.log('❌ User belum login, redirect ke login page');
        window.location.href = 'index.html';
        return false;
    }
    
    try {
        state.currentUser = JSON.parse(userData);
        console.log('✅ User authenticated:', state.currentUser.name);
        return true;
    } catch (error) {
        console.error('Error parsing user data:', error);
        window.location.href = 'index.html';
        return false;
    }
}

/**
 * Load Data from LocalStorage
 * Memuat data projects, tasks, docs dari localStorage
 */
function loadDataFromStorage() {
    try {
        // Load projects
        const projectsData = localStorage.getItem('projects');
        if (projectsData) {
            state.projects = JSON.parse(projectsData);
            console.log('✅ Projects loaded:', state.projects.length);
        } else {
            // Jika tidak ada data, gunakan data awal
            state.projects = INITIAL_DATA.projects;
            saveToStorage('projects', state.projects);
        }
        
        // Load tasks
        const tasksData = localStorage.getItem('tasks');
        if (tasksData) {
            state.tasks = JSON.parse(tasksData);
            console.log('✅ Tasks loaded:', state.tasks.length);
        } else {
            state.tasks = INITIAL_DATA.tasks;
            saveToStorage('tasks', state.tasks);
        }
        
        // Load documentations
        const docsData = localStorage.getItem('documentations');
        if (docsData) {
            state.documentations = JSON.parse(docsData);
            console.log('✅ Documentations loaded:', state.documentations.length);
        } else {
            state.documentations = INITIAL_DATA.documentations;
            saveToStorage('documentations', state.documentations);
        }
    } catch (error) {
        console.error('❌ Error loading data:', error);
        showToast('Gagal memuat data', 'error');
    }
}

/**
 * Save to LocalStorage
 * Menyimpan data ke localStorage
 */
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        console.log(`💾 ${key} disimpan ke localStorage`);
    } catch (error) {
        console.error(`❌ Error saving ${key}:`, error);
        showToast('Gagal menyimpan data', 'error');
    }
}

/**
 * Initialize App
 * Setup initial state dan render UI
 */
function initApp() {
    // Update UI dengan data user
    updateUserInfo();
    updateCurrentDate();
    
    // Apply role-based access
    applyRoleBasedAccess();
    
    // Render dashboard
    renderDashboard();
    
    // Setup navigation
    setupNavigation();
    
    console.log('✅ Aplikasi berhasil diinisialisasi');
}

/**
 * Update User Info di Sidebar
 */
function updateUserInfo() {
    const userNameEl = document.querySelector('.user-name');
    const userRoleEl = document.querySelector('.user-role');
    const roleBadgeEl = document.getElementById('roleBadge');
    
    if (userNameEl) userNameEl.textContent = state.currentUser.name;
    if (userRoleEl) userRoleEl.textContent = state.currentUser.role.toUpperCase();
    if (roleBadgeEl) roleBadgeEl.textContent = state.currentUser.role.toUpperCase();
}

/**
 * Update Current Date di Header
 */
function updateCurrentDate() {
    const dateEl = document.getElementById('currentDate');
    if (dateEl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('id-ID', options);
    }
}

/**
 * Apply Role-Based Access Control
 * Menyembunyikan elemen yang tidak sesuai dengan role user
 */
function applyRoleBasedAccess() {
    const role = state.currentUser.role;
    const elementsWithRole = document.querySelectorAll('[data-role]');
    
    elementsWithRole.forEach(el => {
        const allowedRoles = el.dataset.role.split(',');
        if (!allowedRoles.includes(role)) {
            el.style.display = 'none';
            console.log(`🔒 Hidden element for role: ${role}`);
        }
    });
}

/* ═══════════════════════════════════════════════════════════════
   3. AUTHENTICATION
   Fungsi untuk login dan logout
═══════════════════════════════════════════════════════════════ */

/**
 * Handle Login
 * Memproses form login
 */
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Validasi input
    if (!username || !password || !role) {
        showToast('Mohon lengkapi semua field', 'error');
        return;
    }
    
    // Cari user
    const user = USERS.find(u => 
        u.username === username && 
        u.password === password && 
        u.role === role
    );
    
    if (user) {
        // Login berhasil
        const userData = {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        showToast('Login berhasil! Redirect...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        // Login gagal
        showToast('Username, password, atau role salah!', 'error');
        
        // Shake animation untuk form
        const form = document.getElementById('loginForm');
        form.style.animation = 'shake 0.5s';
        setTimeout(() => {
            form.style.animation = '';
        }, 500);
    }
}

/**
 * Handle Logout
 * Menghapus session dan redirect ke login
 */
function handleLogout() {
    if (confirm('Apakah Anda yakin ingin logout?')) {
        localStorage.removeItem('currentUser');
        showToast('Logout berhasil', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

/* ═══════════════════════════════════════════════════════════════
   4. NAVIGATION
   Fungsi untuk navigasi antar section
═══════════════════════════════════════════════════════════════ */

/**
 * Setup Navigation
 * Menambahkan event listener untuk nav items
 */
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section) {
                showSection(section);
            }
        });
    });
}

/**
 * Show Section
 * Menampilkan section tertentu dan update UI
 */
function showSection(sectionName) {
    console.log(`📂 Switching to section: ${sectionName}`);
    
    // Hide semua section
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show section yang dipilih
    const targetSection = document.getElementById(`section-${sectionName}`);
    if (targetSection) {
        targetSection.classList.add('active');
        state.currentSection = sectionName;
    }
    
    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === sectionName) {
            item.classList.add('active');
        }
    });
    
    // Update page title
    const pageTitles = {
        'dashboard': 'Dashboard',
        'projects': 'Manajemen Proyek',
        'timeline': 'Timeline Pekerjaan',
        'documentation': 'Dokumentasi'
    };
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) {
        pageTitle.textContent = pageTitles[sectionName] || 'Dashboard';
    }
    
    // Render content sesuai section
    switch(sectionName) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'projects':
            renderProjects();
            break;
        case 'timeline':
            renderTimeline();
            populateTimelineFilter();
            break;
        case 'documentation':
            renderDocumentation();
            populateDocProjectFilter();
            break;
    }
}

/**
 * Toggle Sidebar
 * Membuka/tutup sidebar (untuk mobile dan collapse)
 */
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (window.innerWidth <= 1024) {
        // Mobile: toggle slide
        sidebar.classList.toggle('mobile-open');
    } else {
        // Desktop: toggle collapse
        sidebar.classList.toggle('collapsed');
    }
}

// Close sidebar saat klik di luar (mobile)
document.addEventListener('click', function(e) {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    
    if (window.innerWidth <= 1024 && 
        sidebar && 
        sidebar.classList.contains('mobile-open') &&
        !sidebar.contains(e.target) &&
        toggleBtn &&
        !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
    }
});

/* ═══════════════════════════════════════════════════════════════
   5. DASHBOARD
   Fungsi untuk render dashboard dan statistik
═══════════════════════════════════════════════════════════════ */

/**
 * Render Dashboard
 * Menampilkan statistik dan chart
 */
function renderDashboard() {
    console.log('📊 Rendering dashboard...');
    
    // Update stats cards
    updateStats();
    
    // Render charts
    renderCharts();
    
    // Render recent projects
    renderRecentProjects();
}

/**
 * Update Statistics Cards
 */
function updateStats() {
    const total = state.projects.length;
    const active = state.projects.filter(p => p.status === 'on-progress').length;
    const completed = state.projects.filter(p => p.status === 'completed').length;
    const pendingTasks = state.tasks.filter(t => t.status === 'pending').length;
    
    document.getElementById('totalProjects').textContent = total;
    document.getElementById('activeProjects').textContent = active;
    document.getElementById('completedProjects').textContent = completed;
    document.getElementById('pendingTasks').textContent = pendingTasks;
}

/**
 * Render Charts menggunakan Chart.js
 */
function renderCharts() {
    // Destroy existing charts
    if (state.charts.projectStatus) state.charts.projectStatus.destroy();
    if (state.charts.timeline) state.charts.timeline.destroy();
    
    // Chart 1: Project Status (Doughnut)
    const statusCtx = document.getElementById('projectStatusChart');
    if (statusCtx) {
        const planning = state.projects.filter(p => p.status === 'planning').length;
        const onProgress = state.projects.filter(p => p.status === 'on-progress').length;
        const completed = state.projects.filter(p => p.status === 'completed').length;
        
        state.charts.projectStatus = new Chart(statusCtx, {
            type: 'doughnut',
            data: {
                labels: ['Planning', 'On Progress', 'Completed'],
                datasets: [{
                    data: [planning, onProgress, completed],
                    backgroundColor: ['#3498db', '#f39c12', '#27ae60'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    // Chart 2: Timeline (Bar)
    const timelineCtx = document.getElementById('timelineChart');
    if (timelineCtx) {
        // Simulasi data per bulan
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];
        const data = [2, 3, 4, 5, 3, 2]; // Dummy data
        
        state.charts.timeline = new Chart(timelineCtx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [{
                    label: 'Proyek Aktif',
                    data: data,
                    backgroundColor: '#ff6b35',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
}

/**
 * Render Recent Projects
 */
function renderRecentProjects() {
    const container = document.getElementById('recentProjectsList');
    if (!container) return;
    
    // Ambil 5 proyek terbaru
    const recentProjects = [...state.projects]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    if (recentProjects.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Belum ada proyek</p></div>';
        return;
    }
    
    container.innerHTML = recentProjects.map(project => {
        const progress = calculateProjectProgress(project.id);
        return `
            <div class="project-item-simple" onclick="viewProjectDetail(${project.id})">
                <div class="project-item-simple-header">
                    <div class="project-item-simple-title">${project.name}</div>
                    <span class="project-status-badge ${project.status}">${getStatusLabel(project.status)}</span>
                </div>
                <div class="project-item-simple-meta">
                    ${project.location} • ${project.client}
                </div>
                <div class="progress-container" style="margin-top: 0.5rem;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/* ═══════════════════════════════════════════════════════════════
   6. PROJECTS CRUD
   Fungsi untuk mengelola data proyek
═══════════════════════════════════════════════════════════════ */

/**
 * Render Projects Grid
 */
function renderProjects() {
    const container = document.getElementById('projectsGrid');
    if (!container) return;
    
    const filterStatus = document.getElementById('filterStatus').value;
    
    let filteredProjects = state.projects;
    if (filterStatus !== 'all') {
        filteredProjects = state.projects.filter(p => p.status === filterStatus);
    }
    
    if (filteredProjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-icon">📁</div>
                <h3>Belum Ada Proyek</h3>
                <p>Klik tombol "Tambah Proyek" untuk membuat proyek baru</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredProjects.map(project => {
        const progress = calculateProjectProgress(project.id);
        const tasks = state.tasks.filter(t => t.projectId === project.id);
        const completedTasks = tasks.filter(t => t.status === 'done').length;
        
        return `
            <div class="project-card" onclick="viewProjectDetail(${project.id})">
                <div class="project-card-header">
                    <span class="project-status-badge ${project.status}">
                        ${getStatusLabel(project.status)}
                    </span>
                    <div class="project-card-title">${project.name}</div>
                    <div class="project-card-meta">
                        📍 ${project.location} • 👤 ${project.client}
                    </div>
                </div>
                <div class="project-card-body">
                    <div class="project-info-grid">
                        <div class="info-item">
                            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                            <div class="info-content">
                                <div class="info-label">Timeline</div>
                                <div class="info-value">${formatDate(project.startDate)} - ${formatDate(project.deadline)}</div>
                            </div>
                        </div>
                        <div class="info-item">
                            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 11l3 3L22 4"/>
                                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                            </svg>
                            <div class="info-content">
                                <div class="info-label">Tasks</div>
                                <div class="info-value">${completedTasks} / ${tasks.length} Selesai</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="progress-container">
                        <div class="progress-label">
                            <span class="progress-text">Progress</span>
                            <span class="progress-value">${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                    
                    <div class="project-card-actions">
                        <button class="btn-icon" onclick="event.stopPropagation(); editProject(${project.id})" title="Edit" ${state.currentUser.role === 'teknisi' ? 'style="display:none"' : ''}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                        </button>
                        <button class="btn-icon" onclick="event.stopPropagation(); deleteProject(${project.id})" title="Hapus" ${state.currentUser.role !== 'owner' ? 'style="display:none"' : ''}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"/>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Calculate Project Progress
 * Menghitung progress berdasarkan jumlah task yang selesai
 */
function calculateProjectProgress(projectId) {
    const tasks = state.tasks.filter(t => t.projectId === projectId);
    if (tasks.length === 0) return 0;
    
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    return Math.round((completedTasks / tasks.length) * 100);
}

/**
 * Filter Projects
 */
function filterProjects() {
    renderProjects();
}

/**
 * Open Project Modal (untuk tambah/edit)
 */
function openProjectModal(projectId = null) {
    const modal = document.getElementById('projectModal');
    const form = document.getElementById('projectForm');
    const title = document.getElementById('projectModalTitle');
    
    form.reset();
    
    if (projectId) {
        // Edit mode
        const project = state.projects.find(p => p.id === projectId);
        if (project) {
            title.textContent = 'Edit Proyek';
            document.getElementById('projectId').value = project.id;
            document.getElementById('projectName').value = project.name;
            document.getElementById('projectLocation').value = project.location;
            document.getElementById('projectClient').value = project.client;
            document.getElementById('projectStatus').value = project.status;
            document.getElementById('projectStartDate').value = project.startDate;
            document.getElementById('projectDeadline').value = project.deadline;
            document.getElementById('projectDescription').value = project.description || '';
        }
    } else {
        // Add mode
        title.textContent = 'Tambah Proyek Baru';
        document.getElementById('projectId').value = '';
    }
    
    modal.classList.add('active');
}

/**
 * Close Project Modal
 */
function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    modal.classList.remove('active');
}

/**
 * Handle Project Submit
 */
function handleProjectSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const projectId = formData.get('projectId');
    
    const projectData = {
        name: formData.get('projectName'),
        location: formData.get('projectLocation'),
        client: formData.get('projectClient'),
        status: formData.get('projectStatus'),
        startDate: formData.get('projectStartDate'),
        deadline: formData.get('projectDeadline'),
        description: formData.get('projectDescription')
    };
    
    if (projectId) {
        // Update existing project
        const index = state.projects.findIndex(p => p.id == projectId);
        if (index !== -1) {
            state.projects[index] = {
                ...state.projects[index],
                ...projectData
            };
            showToast('Proyek berhasil diupdate', 'success');
        }
    } else {
        // Add new project
        const newProject = {
            id: Date.now(),
            ...projectData,
            createdAt: new Date().toISOString()
        };
        state.projects.push(newProject);
        showToast('Proyek berhasil ditambahkan', 'success');
    }
    
    saveToStorage('projects', state.projects);
    closeProjectModal();
    renderProjects();
    renderDashboard();
}

/**
 * Edit Project
 */
function editProject(projectId) {
    openProjectModal(projectId);
}

/**
 * Delete Project
 */
function deleteProject(projectId) {
    if (!confirm('Apakah Anda yakin ingin menghapus proyek ini?\nSemua task dan dokumentasi terkait juga akan dihapus.')) {
        return;
    }
    
    // Hapus project
    state.projects = state.projects.filter(p => p.id !== projectId);
    
    // Hapus tasks terkait
    state.tasks = state.tasks.filter(t => t.projectId !== projectId);
    
    // Hapus docs terkait
    state.documentations = state.documentations.filter(d => d.projectId !== projectId);
    
    saveToStorage('projects', state.projects);
    saveToStorage('tasks', state.tasks);
    saveToStorage('documentations', state.documentations);
    
    showToast('Proyek berhasil dihapus', 'success');
    renderProjects();
    renderDashboard();
}

/**
 * View Project Detail
 */
let currentProjectDetail = null;

function viewProjectDetail(projectId) {
    const project = state.projects.find(p => p.id === projectId);
    if (!project) return;
    
    currentProjectDetail = project;
    
    const modal = document.getElementById('projectDetailModal');
    const titleEl = document.getElementById('detailProjectName');
    const infoGrid = document.getElementById('projectInfoGrid');
    const tasksList = document.getElementById('projectTasksList');
    
    titleEl.textContent = project.name;
    
    // Render project info
    const progress = calculateProjectProgress(projectId);
    infoGrid.innerHTML = `
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Lokasi</div>
                <div class="info-value">${project.location}</div>
            </div>
        </div>
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Klien</div>
                <div class="info-value">${project.client}</div>
            </div>
        </div>
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Tanggal Mulai</div>
                <div class="info-value">${formatDate(project.startDate)}</div>
            </div>
        </div>
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Deadline</div>
                <div class="info-value">${formatDate(project.deadline)}</div>
            </div>
        </div>
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Status</div>
                <div class="info-value">
                    <span class="project-status-badge ${project.status}">${getStatusLabel(project.status)}</span>
                </div>
            </div>
        </div>
        <div class="info-item">
            <svg class="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 6v6l4 2"/>
            </svg>
            <div class="info-content">
                <div class="info-label">Progress</div>
                <div class="info-value">${progress}%</div>
            </div>
        </div>
    `;
    
    // Render tasks
    const tasks = state.tasks.filter(t => t.projectId === projectId);
    if (tasks.length === 0) {
        tasksList.innerHTML = '<div class="empty-state"><p>Belum ada task</p></div>';
    } else {
        tasksList.innerHTML = tasks.map(task => `
            <div class="task-item">
                <div class="task-item-header">
                    <div class="task-name">${task.name}</div>
                    <span class="timeline-status ${task.status}">${task.status === 'done' ? 'Selesai' : 'Pending'}</span>
                </div>
                <div class="task-dates">
                    📅 ${formatDate(task.startDate)} - ${formatDate(task.endDate)}
                </div>
            </div>
        `).join('');
    }
    
    modal.classList.add('active');
}

/**
 * Close Project Detail Modal
 */
function closeProjectDetailModal() {
    const modal = document.getElementById('projectDetailModal');
    modal.classList.remove('active');
    currentProjectDetail = null;
}

/* ═══════════════════════════════════════════════════════════════
   7. TASKS MANAGEMENT
   Fungsi untuk mengelola task
═══════════════════════════════════════════════════════════════ */

/**
 * Open Task Modal
 */
function openTaskModal(projectId) {
    const modal = document.getElementById('taskModal');
    const form = document.getElementById('taskForm');
    
    form.reset();
    document.getElementById('taskProjectId').value = projectId;
    
    modal.classList.add('active');
}

/**
 * Close Task Modal
 */
function closeTaskModal() {
    const modal = document.getElementById('taskModal');
    modal.classList.remove('active');
}

/**
 * Handle Task Submit
 */
function handleTaskSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    
    const taskData = {
        id: Date.now(),
        projectId: parseInt(formData.get('taskProjectId')),
        name: formData.get('taskName'),
        startDate: formData.get('taskStartDate'),
        endDate: formData.get('taskEndDate'),
        status: formData.get('taskStatus')
    };
    
    state.tasks.push(taskData);
    saveToStorage('tasks', state.tasks);
    
    closeTaskModal();
    viewProjectDetail(taskData.projectId); // Refresh detail modal
    renderDashboard();
    
    showToast('Task berhasil ditambahkan', 'success');
}

/* ═══════════════════════════════════════════════════════════════
   8. DOCUMENTATION
   Fungsi untuk upload dan kelola dokumentasi
═══════════════════════════════════════════════════════════════ */

/**
 * Render Documentation Grid
 */
function renderDocumentation() {
    const container = document.getElementById('docsGrid');
    if (!container) return;
    
    const filterProject = document.getElementById('docProjectFilter').value;
    
    let filteredDocs = state.documentations;
    if (filterProject !== 'all') {
        filteredDocs = state.documentations.filter(d => d.projectId == filterProject);
    }
    
    if (filteredDocs.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-icon">📁</div>
                <h3>Belum Ada Dokumentasi</h3>
                <p>Klik tombol "Upload Dokumentasi" untuk menambahkan foto atau dokumen</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredDocs.map(doc => {
        const project = state.projects.find(p => p.id === doc.projectId);
        const projectName = project ? project.name : 'Unknown Project';
        
        const isPDF = doc.type === 'pdf';
        const thumbnail = isPDF 
            ? '<div class="doc-pdf-icon">📄</div>'
            : `<img src="${doc.fileData}" alt="${doc.title}">`;
        
        return `
            <div class="doc-card">
                <div class="doc-thumbnail">
                    ${thumbnail}
                    <div class="doc-type-badge">${doc.type.toUpperCase()}</div>
                </div>
                <div class="doc-body">
                    <div class="doc-title">${doc.title}</div>
                    <div class="doc-project">📁 ${projectName}</div>
                    <div class="doc-description">${doc.description || '-'}</div>
                    <div class="doc-meta">
                        <span>${formatDate(doc.uploadedAt)}</span>
                        <div class="doc-actions">
                            <button onclick="viewDoc(${doc.id})" title="Lihat">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                            </button>
                            <button onclick="downloadDoc(${doc.id})" title="Download">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                                    <polyline points="7 10 12 15 17 10"/>
                                    <line x1="12" y1="15" x2="12" y2="3"/>
                                </svg>
                            </button>
                            <button onclick="deleteDoc(${doc.id})" title="Hapus" ${state.currentUser.role === 'teknisi' ? 'style="display:none"' : ''}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Populate Doc Project Filter
 */
function populateDocProjectFilter() {
    const select = document.getElementById('docProjectFilter');
    const selectForm = document.getElementById('docProjectId');
    
    if (select) {
        select.innerHTML = '<option value="all">Semua Proyek</option>' +
            state.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    }
    
    if (selectForm) {
        selectForm.innerHTML = '<option value="">-- Pilih Proyek --</option>' +
            state.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    }
}

/**
 * Open Doc Modal
 */
function openDocModal() {
    const modal = document.getElementById('docModal');
    const form = document.getElementById('docForm');
    
    form.reset();
    document.getElementById('docPreview').innerHTML = '';
    
    populateDocProjectFilter();
    
    modal.classList.add('active');
}

/**
 * Close Doc Modal
 */
function closeDocModal() {
    const modal = document.getElementById('docModal');
    modal.classList.remove('active');
}

/**
 * Handle Doc File Change (Preview)
 */
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('docFile');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            // Validasi ukuran (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                showToast('Ukuran file maksimal 2MB', 'error');
                e.target.value = '';
                return;
            }
            
            const preview = document.getElementById('docPreview');
            
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    preview.innerHTML = `<img src="${e.target.result}" style="max-width:100%; border-radius:8px;">`;
                };
                reader.readAsDataURL(file);
            } else if (file.type === 'application/pdf') {
                preview.innerHTML = '<div style="text-align:center; padding:1rem; font-size:3rem;">📄</div><p style="text-align:center;">PDF Preview</p>';
            }
        });
    }
});

/**
 * Handle Doc Submit
 */
function handleDocSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const fileInput = document.getElementById('docFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('Mohon pilih file', 'error');
        return;
    }
    
    // Read file as base64
    const reader = new FileReader();
    reader.onload = function(e) {
        const docData = {
            id: Date.now(),
            projectId: parseInt(formData.get('docProjectId')),
            title: formData.get('docTitle'),
            description: formData.get('docDescription'),
            type: file.type.startsWith('image/') ? 'image' : 'pdf',
            fileData: e.target.result,
            uploadedAt: new Date().toISOString(),
            uploadedBy: state.currentUser.name
        };
        
        state.documentations.push(docData);
        saveToStorage('documentations', state.documentations);
        
        closeDocModal();
        renderDocumentation();
        
        showToast('Dokumentasi berhasil diupload', 'success');
    };
    
    reader.readAsDataURL(file);
}

/**
 * View Document
 */
function viewDoc(docId) {
    const doc = state.documentations.find(d => d.id === docId);
    if (!doc) return;
    
    // Open in new window
    const win = window.open('', '_blank');
    if (doc.type === 'image') {
        win.document.write(`
            <html>
            <head><title>${doc.title}</title></head>
            <body style="margin:0; display:flex; align-items:center; justify-content:center; min-height:100vh; background:#000;">
                <img src="${doc.fileData}" style="max-width:100%; max-height:100vh;">
            </body>
            </html>
        `);
    } else {
        win.document.write(`
            <html>
            <head><title>${doc.title}</title></head>
            <body style="margin:0;">
                <embed src="${doc.fileData}" type="application/pdf" width="100%" height="100%" style="min-height:100vh;">
            </body>
            </html>
        `);
    }
}

/**
 * Download Document
 */
function downloadDoc(docId) {
    const doc = state.documentations.find(d => d.id === docId);
    if (!doc) return;
    
    const link = document.createElement('a');
    link.href = doc.fileData;
    link.download = doc.title + (doc.type === 'pdf' ? '.pdf' : '.jpg');
    link.click();
    
    showToast('File berhasil didownload', 'success');
}

/**
 * Delete Document
 */
function deleteDoc(docId) {
    if (!confirm('Apakah Anda yakin ingin menghapus dokumentasi ini?')) {
        return;
    }
    
    state.documentations = state.documentations.filter(d => d.id !== docId);
    saveToStorage('documentations', state.documentations);
    
    renderDocumentation();
    showToast('Dokumentasi berhasil dihapus', 'success');
}

/* ═══════════════════════════════════════════════════════════════
   9. TIMELINE
   Fungsi untuk menampilkan timeline task
═══════════════════════════════════════════════════════════════ */

/**
 * Render Timeline
 */
function renderTimeline() {
    const container = document.getElementById('timelineContainer');
    if (!container) return;
    
    const filterProject = document.getElementById('timelineProjectFilter').value;
    
    let filteredTasks = state.tasks;
    if (filterProject !== 'all') {
        filteredTasks = state.tasks.filter(t => t.projectId == filterProject);
    }
    
    // Sort by startDate
    filteredTasks.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
    
    if (filteredTasks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📅</div>
                <h3>Belum Ada Task</h3>
                <p>Task akan muncul di sini</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredTasks.map(task => {
        const project = state.projects.find(p => p.id === task.projectId);
        const projectName = project ? project.name : 'Unknown Project';
        
        return `
            <div class="timeline-item ${task.status}">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <div>
                            <div class="timeline-project">${projectName}</div>
                            <div class="timeline-title">${task.name}</div>
                        </div>
                        <span class="timeline-status ${task.status}">
                            ${task.status === 'done' ? 'Selesai' : 'Pending'}
                        </span>
                    </div>
                    <div class="timeline-dates">
                        📅 ${formatDate(task.startDate)} → ${formatDate(task.endDate)}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Populate Timeline Filter
 */
function populateTimelineFilter() {
    const select = document.getElementById('timelineProjectFilter');
    if (select) {
        select.innerHTML = '<option value="all">Semua Proyek</option>' +
            state.projects.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
    }
}

/* ═══════════════════════════════════════════════════════════════
   10. UTILITIES
   Fungsi-fungsi helper
═══════════════════════════════════════════════════════════════ */

/**
 * Show Toast Notification
 * @param {string} message - Pesan yang ditampilkan
 * @param {string} type - Tipe: success, error, warning
 */
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Format Date
 * @param {string} dateString - Date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

/**
 * Get Status Label
 * @param {string} status - Status code
 * @returns {string} Status label
 */
function getStatusLabel(status) {
    const labels = {
        'planning': 'Planning',
        'on-progress': 'On Progress',
        'completed': 'Completed'
    };
    return labels[status] || status;
}

// Add shake animation for form errors
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        50% { transform: translateX(10px); }
        75% { transform: translateX(-10px); }
    }
`;
document.head.appendChild(shakeStyle);

console.log('✅ Script loaded successfully');