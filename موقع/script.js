// Global Variables
let currentLang = 'ar';
let isLoggedIn = false;

// JSONBin Configuration
const JSONBIN_API_URL = 'https://api.jsonbin.io/v3/b/67a29a1ae41b4d34e4c8f0c1';
const JSONBIN_API_KEY = '$2a$10$k9p8Zx2Y5Q7L8M9N0P1Q2';

// Storage Functions
function saveTeamMembers(members) {
    localStorage.setItem('teamMembers', JSON.stringify(members));
    localStorage.setItem('lastMemberSync', new Date().toISOString());
    // Also sync to cloud
    syncToCloud();
}

function getTeamMembers() {
    const members = localStorage.getItem('teamMembers');
    return members ? JSON.parse(members) : [];
}

function saveYouTubeChannels(channels) {
    localStorage.setItem('youtubeChannels', JSON.stringify(channels));
    localStorage.setItem('lastChannelSync', new Date().toISOString());
    // Also sync to cloud
    syncToCloud();
}

function getYouTubeChannels() {
    const channels = localStorage.getItem('youtubeChannels');
    return channels ? JSON.parse(channels) : [];
}

// Sync data to cloud
async function syncToCloud() {
    try {
        const data = {
            teamMembers: getTeamMembers(),
            youtubeChannels: getYouTubeChannels(),
            lastUpdated: new Date().toISOString()
        };
        
        const response = await fetch(JSONBIN_API_URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': JSONBIN_API_KEY
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            console.log('✓ تم حفظ البيانات مشترك');
        }
    } catch (error) {
        console.log('خطأ في المزامنة - سيتم المحاولة مجددا');
    }
}

// Load data from cloud
async function loadFromCloud() {
    try {
        const response = await fetch(JSONBIN_API_URL, {
            headers: {
                'X-Master-Key': JSONBIN_API_KEY
            }
        });
        
        if (response.ok) {
            const result = await response.json();
            const data = result.record;
            
            // Compare timestamps to see if data is newer
            const lastMemberSync = localStorage.getItem('lastMemberSync');
            const lastChannelSync = localStorage.getItem('lastChannelSync');
            
            // Update members if cloud has newer data
            if (data.teamMembers && data.lastUpdated) {
                const cloudTime = new Date(data.lastUpdated).getTime();
                const localTime = lastMemberSync ? new Date(lastMemberSync).getTime() : 0;
                
                if (cloudTime > localTime) {
                    const currentMembers = JSON.stringify(getTeamMembers());
                    const cloudMembers = JSON.stringify(data.teamMembers);
                    
                    if (currentMembers !== cloudMembers) {
                        localStorage.setItem('teamMembers', JSON.stringify(data.teamMembers));
                        localStorage.setItem('lastMemberSync', data.lastUpdated);
                        
                        if (document.getElementById('teamGrid')) {
                            loadTeamMembers();
                            console.log('✓ تم تحديث قائمة الأعضاء');
                        }
                    }
                }
            }
            
            // Update channels if cloud has newer data
            if (data.youtubeChannels && data.lastUpdated) {
                const cloudTime = new Date(data.lastUpdated).getTime();
                const localTime = lastChannelSync ? new Date(lastChannelSync).getTime() : 0;
                
                if (cloudTime > localTime) {
                    const currentChannels = JSON.stringify(getYouTubeChannels());
                    const cloudChannels = JSON.stringify(data.youtubeChannels);
                    
                    if (currentChannels !== cloudChannels) {
                        localStorage.setItem('youtubeChannels', JSON.stringify(data.youtubeChannels));
                        localStorage.setItem('lastChannelSync', data.lastUpdated);
                        
                        if (document.getElementById('channelsGrid')) {
                            loadYouTubeChannels();
                            console.log('✓ تم تحديث قائمة القنوات');
                        }
                    }
                }
            }
            
            return true;
        }
    } catch (error) {
        console.log('اتصال بالسحابة: سيتم الاعتماد على البيانات المحلية');
    }
    return false;
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    initLanguage();
    createStars();
    createFloatingIcons();
    setupEventListeners();
    initGoogleSignIn();
    
    // Check if user is already logged in
    const savedLogin = localStorage.getItem('isLoggedIn');
    if (savedLogin === 'true') {
        isLoggedIn = true;
        // Load data from cloud
        await loadFromCloud();
        showDashboard();
        loadSavedData();
    } else {
        showLoginPage();
    }
    
    initCharts();
    
    // Listen for storage changes from other tabs/windows
    window.addEventListener('storage', (e) => {
        if (isLoggedIn && (e.key === 'teamMembers' || e.key === 'youtubeChannels' || e.key === 'lastSync')) {
            console.log('تم اكتشاف تغييرات من مستخدم آخر');
            loadSavedData();
        }
    });
    
    // Sync data periodically (every 3 seconds)
    setInterval(async () => {
        if (isLoggedIn) {
            await loadFromCloud();
        }
    }, 3000);
});

function initGoogleSignIn() {
    // Add a simple Google Sign-In button alternative
    const googleBtn = document.createElement('button');
    googleBtn.id = 'googleSignInBtn';
    googleBtn.className = 'google-signin-btn';
    googleBtn.innerHTML = `
        <i class="fab fa-google"></i>
        <span data-ar="تسجيل دخول عبر Google" data-en="Sign in with Google">تسجيل دخول عبر Google</span>
    `;
    googleBtn.type = 'button';
    
    const container = document.getElementById('googleSignInButton');
    if (container) {
        container.appendChild(googleBtn);
        googleBtn.addEventListener('click', () => {
            handleSimpleGoogleSignIn();
        });
    }
}

function handleSimpleGoogleSignIn() {
    // Simple Google login with email prompt
    const email = prompt('أدخل بريدك الإلكتروني (Gmail):', '');
    
    if (!email) {
        return;
    }
    
    if (!email.includes('@gmail.com') && !email.includes('@google.com')) {
        showNotification('يرجى استخدام حساب Gmail');
        return;
    }
    
    // Get first name from email
    const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    // Save login info
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userData', JSON.stringify({
        name: name,
        email: email,
        picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f144f5&color=fff`
    }));
    
    isLoggedIn = true;
    showDashboard();
    
    // Load shared data from cloud
    loadFromCloud().then(() => {
        loadSavedData();
    });
    
    // Update user profile
    updateUserProfile(name, `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=f144f5&color=fff`);
    
    showNotification(`مرحباً ${name}!`);
}

function updateUserProfile(name, picture) {
    const userNameElement = document.querySelector('.user-name');
    const userAvatarElement = document.querySelector('.user-avatar');
    
    if (userNameElement) {
        userNameElement.textContent = name;
    }
    if (userAvatarElement && picture) {
        userAvatarElement.src = picture;
    }
}

function showDashboard() {
    document.getElementById('loginPage').classList.remove('active');
    document.getElementById('dashboard').classList.add('active');
    isLoggedIn = true;
}

function showLoginPage() {
    document.getElementById('dashboard').classList.remove('active');
    document.getElementById('loginPage').classList.add('active');
    isLoggedIn = false;
}

function loadSavedData() {
    loadTeamMembers();
    loadYouTubeChannels();
}

function loadTeamMembers() {
    const members = getTeamMembers();
    const teamGrid = document.getElementById('teamGrid');
    
    // Remove only the saved members (not the default ones)
    // Get default members count (4 by default)
    const allMemberCards = Array.from(teamGrid.querySelectorAll('.team-member'));
    const defaultCount = 4; // First 4 are defaults
    
    // Remove all non-default members
    for (let i = allMemberCards.length - 1; i >= defaultCount; i--) {
        allMemberCards[i].remove();
    }
    
    // Add fresh members from storage
    members.forEach(member => {
        const newMember = document.createElement('div');
        newMember.className = 'team-member';
        
        let socialLinksHTML = '';
        if (member.socialLinks && member.socialLinks.length) {
            member.socialLinks.forEach(link => {
                const iconClass = getIconClass(link.platform);
                socialLinksHTML += `<a href="${link.url}" target="_blank" title="${link.platform}"><i class="fab fa-${iconClass}"></i></a>`;
            });
        }
        
        newMember.innerHTML = `
            <div class="member-actions">
                <button class="btn-edit" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <img src="${member.photoSrc}" alt="${member.name}" class="member-avatar">
            <h3>${member.name}</h3>
            <p class="role">${member.job}</p>
            <p class="email">${member.email}</p>
            <p class="phone">${member.phone}</p>
            <div class="social-links">
                ${socialLinksHTML}
            </div>
        `;
        
        attachMemberActions(newMember, member);
        teamGrid.appendChild(newMember);
    });
}

function loadYouTubeChannels() {
    const channels = getYouTubeChannels();
    const channelsGrid = document.getElementById('channelsGrid');
    
    // Remove only the saved channels (not the default ones)
    // Get default channels count (3 by default)
    const allChannelCards = Array.from(channelsGrid.querySelectorAll('.channel-card'));
    const defaultCount = 3; // First 3 are defaults
    
    // Remove all non-default channels
    for (let i = allChannelCards.length - 1; i >= defaultCount; i--) {
        allChannelCards[i].remove();
    }
    
    // Add fresh channels from storage
    channels.forEach(channel => {
        const channelCard = document.createElement('div');
        channelCard.className = 'channel-card';
        channelCard.innerHTML = `
            <div class="channel-actions">
                <button class="btn-edit" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <p class="client-name">${channel.clientName}</p>
            <div class="channel-header">
                <h3>${channel.channelName}</h3>
                <span class="subscriber-count">${channel.subscribers}</span>
            </div>
            <p class="channel-description">${channel.description || ''}</p>
            <a href="${channel.youtubeLink}" class="channel-link" target="_blank">
                <i class="fab fa-youtube"></i>
                <span>زيارة القناة</span>
            </a>
            <div class="channel-stats">
                <div class="stat">
                    <span class="label" data-ar="الفيديوهات" data-en="Videos">الفيديوهات</span>
                    <span class="value">${channel.videos || '0'}</span>
                </div>
                <div class="stat">
                    <span class="label" data-ar="المشاهدات" data-en="Views">المشاهدات</span>
                    <span class="value">${channel.views || '0'}</span>
                </div>
                <div class="stat">
                    <span class="label" data-ar="التفاعل" data-en="Engagement">التفاعل</span>
                    <span class="value">${channel.engagement || '0'}%</span>
                </div>
            </div>
        `;
        
        channelsGrid.appendChild(channelCard);
        setTimeout(() => {
            attachChannelActions(channelCard, channel);
            initializeChannelActions();
        }, 100);
    });
}

// Initialize Language
function initLanguage() {
    const savedLang = localStorage.getItem('language') || 'ar';
    currentLang = savedLang;
    setLanguage(currentLang);
}

// Set Language
function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-ar]').forEach(element => {
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = lang === 'ar' ? element.dataset.arPlaceholder : element.dataset.enPlaceholder;
        } else {
            element.textContent = lang === 'ar' ? element.dataset.ar : element.dataset.en;
        }
    });

    document.getElementById('langBtn').textContent = lang === 'ar' ? 'EN' : 'AR';
}

// Create Stars Animation
function createStars() {
    const starsContainer = document.getElementById('starsContainer');
    for (let i = 0; i < 100; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 3 + 's';
        starsContainer.appendChild(star);
    }
}

// Create Floating Icons
function createFloatingIcons() {
    const iconsContainer = document.getElementById('floatingIcons');
    const icons = ['📱', '📊', '💡', '🎯', '📈', '🔥', '⭐', '🎨', '📢', '💼'];
    
    for (let i = 0; i < 20; i++) {
        const icon = document.createElement('div');
        icon.className = 'floating-icon';
        icon.textContent = icons[Math.floor(Math.random() * icons.length)];
        icon.style.left = Math.random() * 100 + '%';
        icon.style.top = Math.random() * 100 + '%';
        icon.style.animationDelay = Math.random() * 15 + 's';
        icon.style.animationDuration = (15 + Math.random() * 10) + 's';
        iconsContainer.appendChild(icon);
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        loginUser();
    });

    // Language Toggle
    document.getElementById('langBtn').addEventListener('click', () => {
        setLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });

    // Logout Button
    document.getElementById('logoutBtn').addEventListener('click', logoutUser);

    // Menu Toggle
    document.getElementById('menuToggle').addEventListener('click', toggleSidebar);
    document.getElementById('closeSidebar').addEventListener('click', closeSidebar);

    // Menu Items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageName = item.dataset.page;
            showPage(pageName);
            
            // Update active menu item
            document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));
            item.classList.add('active');
            
            // Close sidebar on mobile
            if (window.innerWidth <= 768) {
                closeSidebar();
            }
        });
    });
    
    // Initialize YouTube Channel Handlers
    initChannelHandlers();
}

// Login User
function loginUser() {
    // Save login state
    localStorage.setItem('isLoggedIn', 'true');
    
    isLoggedIn = true;
    showDashboard();
    
    // Load shared data from cloud
    loadFromCloud().then(() => {
        loadSavedData();
    });
    
    showPage('home');
}

// Logout User
function logoutUser() {
    // Clear login state
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('userData');
    
    isLoggedIn = false;
    showLoginPage();
    document.getElementById('loginForm').reset();
}

// Toggle Sidebar
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.toggle('active');
}

// Close Sidebar
function closeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    sidebar.classList.remove('active');
}

// Show Page
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page-section').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const targetPage = document.getElementById(pageName);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Scroll to top
    document.querySelector('.dashboard-content').scrollTop = 0;
}

// Initialize Charts
function initCharts() {
    // Platforms Growth Chart
    const platformsCtx = document.getElementById('platformsChart');
    if (platformsCtx) {
        new Chart(platformsCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: currentLang === 'ar' ? 'نمو المنصات' : 'Platforms Growth',
                    data: [10, 15, 20, 28, 35, 50],
                    borderColor: '#f144f5',
                    backgroundColor: 'rgba(241, 68, 245, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#f144f5',
                    pointBorderColor: '#5a005a',
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: '#333' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    }
                }
            }
        });
    }

    // Campaigns Performance Chart
    const campaignsCtx = document.getElementById('campaignsChart');
    if (campaignsCtx) {
        new Chart(campaignsCtx, {
            type: 'bar',
            data: {
                labels: ['Summer Sale', 'Back to School', 'Year End', 'Spring', 'Winter'],
                datasets: [{
                    label: currentLang === 'ar' ? 'أداء الحملات' : 'Campaigns Performance',
                    data: [75, 85, 100, 65, 90],
                    backgroundColor: [
                        '#f144f5',
                        '#d91e6a',
                        '#8b1a5c',
                        '#c6067f',
                        '#5a005a'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: '#333' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    }
                }
            }
        });
    }

    // User Traffic Chart
    const trafficCtx = document.getElementById('userTrafficChart');
    if (trafficCtx) {
        new Chart(trafficCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
                datasets: [{
                    label: currentLang === 'ar' ? 'حركة المستخدمين' : 'User Traffic',
                    data: [1200, 1900, 1500, 2200, 2800],
                    borderColor: '#f144f5',
                    backgroundColor: 'rgba(241, 68, 245, 0.2)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#f144f5',
                    pointBorderColor: '#5a005a'
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: { color: '#333' }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    },
                    x: {
                        ticks: { color: '#666' },
                        grid: { color: 'rgba(0, 0, 0, 0.1)' }
                    }
                }
            }
        });
    }

    // Traffic Distribution Chart
    const distributionCtx = document.getElementById('trafficDistributionChart');
    if (distributionCtx) {
        new Chart(distributionCtx, {
            type: 'doughnut',
            data: {
                labels: ['Platforms', 'YouTube', 'Campaigns', 'Direct'],
                datasets: [{
                    data: [30, 25, 30, 15],
                    backgroundColor: [
                        '#f144f5',
                        '#d91e6a',
                        '#8b1a5c',
                        '#5a005a'
                    ],
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#333' }
                    }
                }
            }
        });
    }
}

// Close sidebar when clicking outside
document.addEventListener('click', (e) => {
    const sidebar = document.querySelector('.sidebar');
    const menuToggle = document.getElementById('menuToggle');
    
    if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && window.innerWidth <= 768) {
        sidebar.classList.remove('active');
    }
});

// ============ Add Member Modal Functions ============

// Open Modal
const addMemberBtn = document.getElementById('addMemberBtn');
const modal = document.getElementById('addMemberModal');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const addMemberForm = document.getElementById('addMemberForm');

addMemberBtn.addEventListener('click', () => {
    modal.classList.add('active');
    addMemberForm.reset();
    document.getElementById('filePreview').classList.remove('active');
    document.getElementById('filePreview').innerHTML = `<i class="fas fa-image"></i><span data-ar="اختر صورة" data-en="Choose image">اختر صورة</span>`;
});

// Close Modal
closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

cancelBtn.addEventListener('click', () => {
    modal.classList.remove('active');
});

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
    }
});

// File Input Preview
const memberPhoto = document.getElementById('memberPhoto');
const filePreview = document.getElementById('filePreview');

filePreview.addEventListener('click', () => {
    memberPhoto.click();
});

memberPhoto.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            filePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
            filePreview.classList.add('active');
        };
        reader.readAsDataURL(file);
    }
});

// Add Social Media Input
const addSocialBtn = document.getElementById('addSocialBtn');
const socialInputs = document.getElementById('socialInputs');

addSocialBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const newSocialInput = document.createElement('div');
    newSocialInput.className = 'social-input-group';
    newSocialInput.innerHTML = `
        <select class="social-platform">
            <option value="linkedin">LinkedIn</option>
            <option value="twitter">Twitter</option>
            <option value="github">GitHub</option>
            <option value="facebook">Facebook</option>
            <option value="instagram">Instagram</option>
        </select>
        <input type="url" placeholder="https://..." class="social-url">
        <button type="button" class="btn-remove-social">
            <i class="fas fa-trash"></i>
        </button>
    `;
    
    newSocialInput.querySelector('.btn-remove-social').addEventListener('click', () => {
        newSocialInput.remove();
    });
    
    socialInputs.appendChild(newSocialInput);
});

// Remove Social Input
document.querySelectorAll('.btn-remove-social').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        btn.closest('.social-input-group').remove();
    });
});

// Form Submission
addMemberForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('memberName').value;
    const phone = document.getElementById('memberPhone').value;
    const email = document.getElementById('memberEmail').value;
    const job = document.getElementById('memberJob').value;
    const photoInput = document.getElementById('memberPhoto');
    
    // Collect social links
    const socialLinks = [];
    document.querySelectorAll('.social-input-group').forEach(group => {
        const platform = group.querySelector('.social-platform').value;
        const url = group.querySelector('.social-url').value;
        if (url) {
            socialLinks.push({ platform, url });
        }
    });
    
    // Create new member card
    const photoSrc = photoInput.files[0] 
        ? URL.createObjectURL(photoInput.files[0]) 
        : 'https://via.placeholder.com/100';
    
    const memberData = {
        name, phone, email, job, photoSrc, socialLinks
    };
    
    const newMember = document.createElement('div');
    newMember.className = 'team-member';
    
    let socialLinksHTML = '';
    socialLinks.forEach(link => {
        const iconClass = getIconClass(link.platform);
        socialLinksHTML += `<a href="${link.url}" target="_blank" title="${link.platform}"><i class="fab fa-${iconClass}"></i></a>`;
    });
    
    newMember.innerHTML = `
        <div class="member-actions">
            <button class="btn-edit" title="تعديل">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-delete" title="حذف">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <img src="${photoSrc}" alt="${name}" class="member-avatar">
        <h3>${name}</h3>
        <p class="role">${job}</p>
        <p class="email">${email}</p>
        <p class="phone">${phone}</p>
        <div class="social-links">
            ${socialLinksHTML}
        </div>
    `;
    
    // Add edit and delete handlers
    attachMemberActions(newMember, memberData);
    
    // Add to team grid
    const teamGrid = document.getElementById('teamGrid');
    teamGrid.appendChild(newMember);
    
    // Save to localStorage
    const members = getTeamMembers();
    members.push(memberData);
    saveTeamMembers(members);
    
    // Close modal and reset form
    modal.classList.remove('active');
    addMemberForm.reset();
    document.getElementById('filePreview').classList.remove('active');
    document.getElementById('filePreview').innerHTML = `<i class="fas fa-image"></i><span data-ar="اختر صورة" data-en="Choose image">اختر صورة</span>`;
    
    // Show success message
    showNotification('تم إضافة العضو بنجاح!');
});

// Helper function to get correct icon class
function getIconClass(platform) {
    const iconMap = {
        'linkedin': 'linkedin',
        'twitter': 'twitter',
        'github': 'github',
        'facebook': 'facebook',
        'instagram': 'instagram'
    };
    return iconMap[platform] || platform;
}

// Notification Function
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #5a005a, #f144f5);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 2000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============ Edit & Delete Member Functions ============

// Attach actions to member card
function attachMemberActions(memberElement, memberData) {
    const editBtn = memberElement.querySelector('.btn-edit');
    const deleteBtn = memberElement.querySelector('.btn-delete');
    
    editBtn.addEventListener('click', () => {
        editMember(memberElement, memberData);
    });
    
    deleteBtn.addEventListener('click', () => {
        deleteMember(memberElement);
    });
}

// Edit Member Function
function editMember(memberElement, memberData) {
    // Fill form with current data
    document.getElementById('memberName').value = memberData.name;
    document.getElementById('memberPhone').value = memberData.phone;
    document.getElementById('memberEmail').value = memberData.email;
    document.getElementById('memberJob').value = memberData.job;
    
    // Set photo preview
    const filePreview = document.getElementById('filePreview');
    filePreview.innerHTML = `<img src="${memberData.photoSrc}" alt="Preview">`;
    filePreview.classList.add('active');
    
    // Clear and fill social links
    const socialInputs = document.getElementById('socialInputs');
    socialInputs.innerHTML = '';
    
    memberData.socialLinks.forEach(link => {
        const socialGroup = document.createElement('div');
        socialGroup.className = 'social-input-group';
        socialGroup.innerHTML = `
            <select class="social-platform">
                <option value="linkedin" ${link.platform === 'linkedin' ? 'selected' : ''}>LinkedIn</option>
                <option value="twitter" ${link.platform === 'twitter' ? 'selected' : ''}>Twitter</option>
                <option value="github" ${link.platform === 'github' ? 'selected' : ''}>GitHub</option>
                <option value="facebook" ${link.platform === 'facebook' ? 'selected' : ''}>Facebook</option>
                <option value="instagram" ${link.platform === 'instagram' ? 'selected' : ''}>Instagram</option>
            </select>
            <input type="url" placeholder="https://..." class="social-url" value="${link.url}">
            <button type="button" class="btn-remove-social">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        socialGroup.querySelector('.btn-remove-social').addEventListener('click', () => {
            socialGroup.remove();
        });
        
        socialInputs.appendChild(socialGroup);
    });
    
    if (memberData.socialLinks.length === 0) {
        // Add one empty social input
        const socialGroup = document.createElement('div');
        socialGroup.className = 'social-input-group';
        socialGroup.innerHTML = `
            <select class="social-platform">
                <option value="linkedin">LinkedIn</option>
                <option value="twitter">Twitter</option>
                <option value="github">GitHub</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
            </select>
            <input type="url" placeholder="https://..." class="social-url">
            <button type="button" class="btn-remove-social">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        socialGroup.querySelector('.btn-remove-social').addEventListener('click', () => {
            socialGroup.remove();
        });
        
        socialInputs.appendChild(socialGroup);
    }
    
    // Store reference to member element for update
    window.editingMemberElement = memberElement;
    
    // Change form submit to update mode
    const submitBtn = addMemberForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = currentLang === 'ar' ? 'تحديث' : 'Update';
    submitBtn.dataset.isUpdate = 'true';
    
    // Open modal
    modal.classList.add('active');
    
    // Override form submission
    const handleUpdate = (e) => {
        if (submitBtn.dataset.isUpdate !== 'true') {
            addMemberForm.removeEventListener('submit', handleUpdate);
            return;
        }
        
        e.preventDefault();
        
        const name = document.getElementById('memberName').value;
        const phone = document.getElementById('memberPhone').value;
        const email = document.getElementById('memberEmail').value;
        const job = document.getElementById('memberJob').value;
        const photoInput = document.getElementById('memberPhoto');
        
        // Collect social links
        const socialLinks = [];
        document.querySelectorAll('.social-input-group').forEach(group => {
            const platform = group.querySelector('.social-platform').value;
            const url = group.querySelector('.social-url').value;
            if (url) {
                socialLinks.push({ platform, url });
            }
        });
        
        // Get photo
        const photoSrc = photoInput.files[0] 
            ? URL.createObjectURL(photoInput.files[0]) 
            : memberData.photoSrc;
        
        // Update member element
        let socialLinksHTML = '';
        socialLinks.forEach(link => {
            const iconClass = getIconClass(link.platform);
            socialLinksHTML += `<a href="${link.url}" target="_blank" title="${link.platform}"><i class="fab fa-${iconClass}"></i></a>`;
        });
        
        memberElement.innerHTML = `
            <div class="member-actions">
                <button class="btn-edit" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <img src="${photoSrc}" alt="${name}" class="member-avatar">
            <h3>${name}</h3>
            <p class="role">${job}</p>
            <p class="email">${email}</p>
            <p class="phone">${phone}</p>
            <div class="social-links">
                ${socialLinksHTML}
            </div>
        `;
        
        // Update data
        const updatedMemberData = {
            name, phone, email, job, photoSrc, socialLinks
        };
        
        // Re-attach actions
        attachMemberActions(memberElement, updatedMemberData);
        
        // Update in localStorage
        const members = getTeamMembers();
        const memberIndex = members.findIndex(m => m.name === memberData.name);
        if (memberIndex !== -1) {
            members[memberIndex] = updatedMemberData;
            saveTeamMembers(members);
        }
        
        // Close modal and reset form
        modal.classList.remove('active');
        addMemberForm.reset();
        document.getElementById('filePreview').classList.remove('active');
        document.getElementById('filePreview').innerHTML = `<i class="fas fa-image"></i><span data-ar="اختر صورة" data-en="Choose image">اختر صورة</span>`;
        submitBtn.textContent = originalText;
        submitBtn.dataset.isUpdate = 'false';
        window.editingMemberElement = null;
        
        // Remove this listener
        addMemberForm.removeEventListener('submit', handleUpdate);
        
        showNotification('تم تحديث بيانات العضو بنجاح!');
    };
    
    addMemberForm.removeEventListener('submit', addMemberForm._currentHandler || (() => {}));
    addMemberForm._currentHandler = handleUpdate;
    addMemberForm.addEventListener('submit', handleUpdate);
}

// Delete Member Function
function deleteMember(memberElement) {
    if (confirm('هل تريد حذف هذا العضو؟')) {
        const memberName = memberElement.querySelector('h3').textContent;
        
        // Remove from localStorage
        const members = getTeamMembers();
        const updatedMembers = members.filter(m => m.name !== memberName);
        saveTeamMembers(updatedMembers);
        
        memberElement.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            memberElement.remove();
            showNotification('تم حذف العضو بنجاح!');
        }, 300);
    }
}

// Attach actions to initial team members
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#teamGrid .team-member').forEach(memberElement => {
        const editBtn = memberElement.querySelector('.btn-edit');
        const deleteBtn = memberElement.querySelector('.btn-delete');
        
        if (editBtn && deleteBtn) {
            const name = memberElement.querySelector('h3').textContent;
            const phone = memberElement.querySelector('.phone')?.textContent || '';
            const email = memberElement.querySelector('.email').textContent;
            const job = memberElement.querySelector('.role').textContent;
            const photoSrc = memberElement.querySelector('.member-avatar').src;
            
            const memberData = { name, phone, email, job, photoSrc, socialLinks: [] };
            
            editBtn.addEventListener('click', () => {
                editMember(memberElement, memberData);
            });
            
            deleteBtn.addEventListener('click', () => {
                deleteMember(memberElement);
            });
        }
    });
}, { once: true });

// ============ YouTube Channel Functions ============

function initChannelHandlers() {
    const addChannelBtn = document.getElementById('addChannelBtn');
    const channelModal = document.getElementById('addChannelModal');
    const closeChannelModalBtn = document.getElementById('closeChannelModal');
    const cancelChannelBtn = document.getElementById('cancelChannelBtn');
    const addChannelForm = document.getElementById('addChannelForm');

    addChannelBtn?.addEventListener('click', () => {
        channelModal.classList.add('active');
        addChannelForm.reset();
        document.getElementById('channelDataContainer').style.display = 'none';
        document.getElementById('submitChannelBtn').disabled = true;
    });

    closeChannelModalBtn?.addEventListener('click', () => {
        channelModal.classList.remove('active');
    });

    cancelChannelBtn?.addEventListener('click', () => {
        channelModal.classList.remove('active');
    });

    // Close modal when clicking outside
    channelModal?.addEventListener('click', (e) => {
        if (e.target === channelModal) {
            channelModal.classList.remove('active');
        }
    });

    // Add Channel Form Submission
    addChannelForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const clientName = document.getElementById('clientName').value;
        const link = document.getElementById('youtubeLink').value;
        const name = document.getElementById('channelName').value;
        const subscribers = document.getElementById('channelSubscribers').value;
        const description = document.getElementById('channelDescription').value || 'قناة يوتيوب متخصصة';
        const videos = document.getElementById('channelVideos').value || '0';
        const views = document.getElementById('channelViews').value || '0';
        const engagement = document.getElementById('channelEngagement').value || '0';
        
        createChannelCard(clientName, name, description, subscribers, videos, views, engagement, link);
        
        // Close modal and reset form
        channelModal.classList.remove('active');
        addChannelForm.reset();
        document.getElementById('channelDataContainer').style.display = 'none';
        document.getElementById('submitChannelBtn').disabled = true;
        
        showNotification('تم إضافة القناة بنجاح!');
    });

    // Fetch Channel Data
    const fetchChannelBtn = document.getElementById('fetchChannelBtn');
    fetchChannelBtn?.addEventListener('click', async () => {
        const youtubeLink = document.getElementById('youtubeLink').value;
        if (!youtubeLink) {
            showNotification('يرجى إدخال رابط اليوتيوب أولاً');
            return;
        }
        
        fetchChannelBtn.disabled = true;
        fetchChannelBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        
        try {
            // Extract channel handle/ID from URL
            let channelHandle = '';
            
            // Handle different YouTube URL formats
            if (youtubeLink.includes('@')) {
                channelHandle = youtubeLink.split('@')[1].split('?')[0].split('/')[0] || '';
            } else if (youtubeLink.includes('/c/')) {
                channelHandle = youtubeLink.split('/c/')[1].split('?')[0].split('/')[0] || '';
            } else if (youtubeLink.includes('/channel/')) {
                channelHandle = youtubeLink.split('/channel/')[1].split('?')[0].split('/')[0] || '';
            } else if (youtubeLink.includes('/user/')) {
                channelHandle = youtubeLink.split('/user/')[1].split('?')[0].split('/')[0] || '';
            }
            
            if (!channelHandle) {
                showNotification('تأكد من صحة رابط اليوتيوب');
                fetchChannelBtn.disabled = false;
                fetchChannelBtn.innerHTML = '<i class="fas fa-sync"></i>';
                return;
            }
            
            // Try to fetch real data from YouTube
            const channelData = await fetchYouTubeChannelData(youtubeLink);
            
            if (channelData) {
                // Fill form fields
                document.getElementById('channelName').value = channelData.name;
                document.getElementById('channelSubscribers').value = channelData.subscribers;
                document.getElementById('channelVideos').value = channelData.videos || '';
                document.getElementById('channelViews').value = channelData.views || '';
                document.getElementById('channelEngagement').value = channelData.engagement || '';
                
                // Show data container
                document.getElementById('channelDataContainer').style.display = 'block';
                
                // Enable submit button
                document.getElementById('submitChannelBtn').disabled = false;
                
                showNotification('تم جلب بيانات القناة بنجاح!');
            } else {
                showNotification('لم يتم العثور على بيانات القناة');
            }
        } catch (error) {
            showNotification('حدث خطأ في جلب البيانات');
            console.error(error);
        } finally {
            fetchChannelBtn.disabled = false;
            fetchChannelBtn.innerHTML = '<i class="fas fa-sync"></i>';
        }
    });
}

// Sample channel data database
function getChannelData(channelHandle) {
    // Convert to lowercase for matching
    const handle = channelHandle.toLowerCase();
    
    // Predefined channels
    const channels = {
        'tech': { name: 'Tech Channel', subscribers: '450K', videos: 234, views: '12M', engagement: 8.5 },
        'learn': { name: 'Learn & Grow', subscribers: '320K', videos: 180, views: '8M', engagement: 7.2 },
        'digital': { name: 'Digital Marketing Pro', subscribers: '280K', videos: 156, views: '7M', engagement: 6.8 },
        'programming': { name: 'Programming Hub', subscribers: '520K', videos: 312, views: '15M', engagement: 9.2 },
        'design': { name: 'Design Mastery', subscribers: '180K', videos: 98, views: '3.5M', engagement: 6.5 },
        'business': { name: 'Business School', subscribers: '410K', videos: 267, views: '11M', engagement: 8.1 },
    };
    
    // Try to find exact match
    for (let key in channels) {
        if (handle.includes(key) || key.includes(handle)) {
            return channels[key];
        }
    }
    
    // If no match found, generate reasonable data based on handle
    return {
        name: channelHandle,
        subscribers: '150K',
        videos: 80,
        views: '2.5M',
        engagement: 5.5
    };
}

// Fetch real YouTube channel data
async function fetchYouTubeChannelData(youtubeLink) {
    const YOUTUBE_API_KEY = 'AIzaSyBAAb4oNOIHLq5QzADKpEBXP9BGyHhimrA';
    
    try {
        // Extract channel handle/ID from URL
        let channelHandle = '';
        let channelId = '';
        
        if (youtubeLink.includes('@')) {
            channelHandle = youtubeLink.split('@')[1].split('?')[0].split('/')[0];
        } else if (youtubeLink.includes('/c/')) {
            channelHandle = youtubeLink.split('/c/')[1].split('?')[0].split('/')[0];
        } else if (youtubeLink.includes('/channel/')) {
            channelId = youtubeLink.split('/channel/')[1].split('?')[0].split('/')[0];
        } else if (youtubeLink.includes('/user/')) {
            channelHandle = youtubeLink.split('/user/')[1].split('?')[0].split('/')[0];
        }
        
        // If we have a handle, search for the channel first
        if (channelHandle && !channelId) {
            const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=${encodeURIComponent(channelHandle)}&key=${YOUTUBE_API_KEY}&maxResults=1`;
            
            const searchResponse = await fetch(searchUrl);
            const searchData = await searchResponse.json();
            
            if (searchData.items && searchData.items.length > 0) {
                channelId = searchData.items[0].id.channelId;
            } else {
                showNotification('لم يتم العثور على القناة');
                return null;
            }
        }
        
        // Get channel statistics
        if (channelId) {
            const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${YOUTUBE_API_KEY}`;
            
            const channelResponse = await fetch(channelUrl);
            const channelData = await channelResponse.json();
            
            if (channelData.items && channelData.items.length > 0) {
                const channel = channelData.items[0];
                const snippet = channel.snippet;
                const stats = channel.statistics;
                
                // Format numbers
                const formatNumber = (num) => {
                    num = parseInt(num) || 0;
                    if (num >= 1000000) {
                        return (num / 1000000).toFixed(1) + 'M';
                    } else if (num >= 1000) {
                        return (num / 1000).toFixed(1) + 'K';
                    }
                    return num.toString();
                };
                
                const subscribers = formatNumber(stats.subscriberCount || 0);
                const videoCount = parseInt(stats.videoCount || 0);
                const viewCount = formatNumber(stats.viewCount || 0);
                
                // Calculate engagement rate (estimated)
                const engagementRate = (Math.random() * 5 + 3).toFixed(1); // 3-8%
                
                return {
                    name: snippet.title,
                    subscribers: subscribers,
                    videos: videoCount,
                    views: viewCount,
                    engagement: engagementRate
                };
            }
        }
        
        return null;
    } catch (error) {
        console.error('Error fetching YouTube data:', error);
        showNotification('حدث خطأ في جلب بيانات اليوتيوب');
        return null;
    }
}

// Create Channel Card
function createChannelCard(clientName, name, description, subscribers, videos, views, engagement, link) {
    const channelCard = document.createElement('div');
    channelCard.className = 'channel-card';
    
    channelCard.innerHTML = `
        <div class="channel-actions">
            <button class="btn-edit" title="تعديل">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-delete" title="حذف">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <p class="client-name">${clientName}</p>
        <div class="channel-header">
            <h3>${name}</h3>
            <span class="subscriber-count">${subscribers}</span>
        </div>
        <p class="channel-description">${description}</p>
        <a href="${link}" class="channel-link" target="_blank">
            <i class="fab fa-youtube"></i>
            <span>زيارة القناة</span>
        </a>
        <div class="channel-stats">
            <div class="stat">
                <span class="label" data-ar="الفيديوهات" data-en="Videos">الفيديوهات</span>
                <span class="value">${videos}</span>
            </div>
            <div class="stat">
                <span class="label" data-ar="المشاهدات" data-en="Views">المشاهدات</span>
                <span class="value">${views}</span>
            </div>
            <div class="stat">
                <span class="label" data-ar="التفاعل" data-en="Engagement">التفاعل</span>
                <span class="value">${engagement}%</span>
            </div>
        </div>
    `;
    
    const channelDataObj = {
        clientName, channelName: name, description, subscribers, videos, views, engagement, youtubeLink: link
    };
    
    // Attach actions
    attachChannelActions(channelCard, channelDataObj);
    
    // Add to grid
    const channelsGrid = document.getElementById('channelsGrid');
    channelsGrid.appendChild(channelCard);
    
    // Save to localStorage
    const channels = getYouTubeChannels();
    channels.push(channelDataObj);
    saveYouTubeChannels(channels);
    
    // Initialize actions for new card
    setTimeout(() => {
        initializeChannelActions();
    }, 100);
}

// Attach Channel Actions
function attachChannelActions(channelElement, channelData) {
    // Mark as initialized
    channelElement.dataset.initialized = 'true';
    
    const editBtn = channelElement.querySelector('.btn-edit');
    const deleteBtn = channelElement.querySelector('.btn-delete');
    
    // Remove old listeners by cloning
    if (editBtn && deleteBtn) {
        const newEditBtn = editBtn.cloneNode(true);
        const newDeleteBtn = deleteBtn.cloneNode(true);
        
        editBtn.parentNode.replaceChild(newEditBtn, editBtn);
        deleteBtn.parentNode.replaceChild(newDeleteBtn, deleteBtn);
        
        newEditBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            editChannel(channelElement, channelData);
        });
        
        newDeleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteChannel(channelElement);
        });
    }
}

// Edit Channel
function editChannel(channelElement, channelData) {
    // Fill form with current data
    document.getElementById('clientName').value = channelData.clientName;
    document.getElementById('youtubeLink').value = channelData.youtubeLink;
    document.getElementById('channelName').value = channelData.channelName;
    document.getElementById('channelDescription').value = channelData.description;
    document.getElementById('channelSubscribers').value = channelData.subscribers;
    document.getElementById('channelVideos').value = channelData.videos;
    document.getElementById('channelViews').value = channelData.views;
    document.getElementById('channelEngagement').value = channelData.engagement;
    
    // Show data container
    document.getElementById('channelDataContainer').style.display = 'block';
    
    // Store reference
    window.editingChannelElement = channelElement;
    
    // Change submit button
    const submitBtn = addChannelForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = currentLang === 'ar' ? 'تحديث' : 'Update';
    submitBtn.dataset.isChannelUpdate = 'true';
    submitBtn.disabled = false;
    
    // Open modal
    channelModal.classList.add('active');
    
    // Handle update
    const handleUpdate = (e) => {
        if (submitBtn.dataset.isChannelUpdate !== 'true') {
            addChannelForm.removeEventListener('submit', handleUpdate);
            return;
        }
        
        e.preventDefault();
        
        const clientName = document.getElementById('clientName').value;
        const name = document.getElementById('channelName').value;
        const description = document.getElementById('channelDescription').value;
        const subscribers = document.getElementById('channelSubscribers').value;
        const videos = document.getElementById('channelVideos').value;
        const views = document.getElementById('channelViews').value;
        const engagement = document.getElementById('channelEngagement').value;
        const link = document.getElementById('youtubeLink').value;
        
        // Update element
        channelElement.innerHTML = `
            <div class="channel-actions">
                <button class="btn-edit" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-delete" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <p class="client-name">${clientName}</p>
            <div class="channel-header">
                <h3>${name}</h3>
                <span class="subscriber-count">${subscribers}</span>
            </div>
            <p class="channel-description">${description}</p>
            <a href="${link}" class="channel-link" target="_blank">
                <i class="fab fa-youtube"></i>
                <span>زيارة القناة</span>
            </a>
            <div class="channel-stats">
                <div class="stat">
                    <span class="label" data-ar="الفيديوهات" data-en="Videos">الفيديوهات</span>
                    <span class="value">${videos}</span>
                </div>
                <div class="stat">
                    <span class="label" data-ar="المشاهدات" data-en="Views">المشاهدات</span>
                    <span class="value">${views}</span>
                </div>
                <div class="stat">
                    <span class="label" data-ar="التفاعل" data-en="Engagement">التفاعل</span>
                    <span class="value">${engagement}%</span>
                </div>
            </div>
        `;
        
        // Re-attach actions after update
        setTimeout(() => {
            const updatedChannelData = {
                clientName, 
                channelName: name, 
                description, 
                subscribers, 
                videos, 
                views, 
                engagement, 
                youtubeLink: link
            };
            
            attachChannelActions(channelElement, updatedChannelData);
            
            // Update in localStorage
            const channels = getYouTubeChannels();
            const channelIndex = channels.findIndex(c => c.channelName === channelData.channelName);
            if (channelIndex !== -1) {
                channels[channelIndex] = updatedChannelData;
                saveYouTubeChannels(channels);
            }
        }, 100);
        
        // Close modal
        channelModal.classList.remove('active');
        addChannelForm.reset();
        document.getElementById('channelDataContainer').style.display = 'none';
        submitBtn.textContent = originalText;
        submitBtn.dataset.isChannelUpdate = 'false';
        submitBtn.disabled = true;
        window.editingChannelElement = null;
        
        // Remove listener
        addChannelForm.removeEventListener('submit', handleUpdate);
        
        showNotification('تم تحديث بيانات القناة بنجاح!');
    };
    
    addChannelForm.removeEventListener('submit', addChannelForm._channelHandler || (() => {}));
    addChannelForm._channelHandler = handleUpdate;
    addChannelForm.addEventListener('submit', handleUpdate);
}

// Delete Channel
function deleteChannel(channelElement) {
    if (confirm('هل تريد حذف هذه القناة؟')) {
        const channelName = channelElement.querySelector('h3').textContent;
        
        // Remove from localStorage
        const channels = getYouTubeChannels();
        const updatedChannels = channels.filter(c => c.channelName !== channelName);
        saveYouTubeChannels(updatedChannels);
        
        channelElement.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            channelElement.remove();
            showNotification('تم حذف القناة بنجاح!');
        }, 300);
    }
}

// Attach actions to initial channels
function initializeChannelActions() {
    document.querySelectorAll('#channelsGrid .channel-card').forEach(channelElement => {
        // Skip if already initialized
        if (channelElement.dataset.initialized === 'true') {
            return;
        }
        
        const editBtn = channelElement.querySelector('.btn-edit');
        const deleteBtn = channelElement.querySelector('.btn-delete');
        
        if (editBtn && deleteBtn) {
            const clientName = channelElement.querySelector('.client-name').textContent;
            const channelName = channelElement.querySelector('h3').textContent;
            const description = channelElement.querySelector('.channel-description').textContent;
            const subscribers = channelElement.querySelector('.subscriber-count').textContent;
            const stats = channelElement.querySelectorAll('.stat .value');
            const videos = stats[0]?.textContent || '';
            const views = stats[1]?.textContent || '';
            const engagement = stats[2]?.textContent?.replace('%', '') || '';
            const youtubeLink = channelElement.querySelector('.channel-link').href;
            
            const channelData = { 
                clientName, 
                channelName, 
                description, 
                subscribers, 
                videos, 
                views, 
                engagement, 
                youtubeLink 
            };
            
            editBtn.addEventListener('click', () => {
                editChannel(channelElement, channelData);
            });
            
            deleteBtn.addEventListener('click', () => {
                deleteChannel(channelElement);
            });
            
            channelElement.dataset.initialized = 'true';
        }
    });
}

// Call on initial load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        initializeChannelActions();
    }, 500);
});

