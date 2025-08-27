// public/js/app.js
// Global state
let currentUser = null;
let currentPage = 'dashboard';
let rooms = [];
let bookings = [];

// API Base URL
const API_BASE = '/api';

// DOM Elements
const elements = {
    loading: document.getElementById('loading'),
    loginModal: document.getElementById('loginModal'),
    app: document.getElementById('app'),
    loginForm: document.getElementById('loginForm'),
    logoutBtn: document.getElementById('logoutBtn'),
    userName: document.getElementById('userName'),
    userRole: document.getElementById('userRole'),
    navItems: document.querySelectorAll('.nav-item'),
    pages: document.querySelectorAll('.page'),
    bookingModal: document.getElementById('bookingModal'),
    bookingForm: document.getElementById('bookingForm'),
    newBookingBtn: document.getElementById('newBookingBtn'),
    newRoomBtn: document.getElementById('newRoomBtn'),
    toastContainer: document.getElementById('toastContainer')
};

// Utility Functions
function showLoading() {
    elements.loading.style.display = 'flex';
}

function hideLoading() {
    elements.loading.style.display = 'none';
}

function showModal(modal) {
    modal.classList.add('show');
}

function hideModal(modal) {
    modal.classList.remove('show');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 
                 type === 'error' ? 'exclamation-circle' : 
                 type === 'warning' ? 'exclamation-triangle' : 'info-circle';
    
    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;
    
    elements.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        },
        ...options
    };
    
    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Erro na requisição');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Authentication
async function login(email, password) {
    try {
        showLoading();
        const response = await apiRequest('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
        
        localStorage.setItem('token', response.data.token);
        currentUser = response.data.user;
        
        hideModal(elements.loginModal);
        showApp();
        showToast('Login realizado com sucesso!', 'success');
        
        await loadDashboard();
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function logout() {
    try {
        await apiRequest('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        localStorage.removeItem('token');
        currentUser = null;
        showLogin();
        showToast('Logout realizado com sucesso!', 'success');
    }
}

async function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        showLogin();
        return;
    }
    
    try {
        showLoading();
        const response = await apiRequest('/auth/me');
        currentUser = response.data;
        showApp();
        await loadDashboard();
    } catch (error) {
        localStorage.removeItem('token');
        showLogin();
    } finally {
        hideLoading();
    }
}

function showLogin() {
    elements.app.style.display = 'none';
    showModal(elements.loginModal);
}

function showApp() {
    hideModal(elements.loginModal);
    elements.app.style.display = 'flex';
    
    // Update user info
    elements.userName.textContent = currentUser.name;
    elements.userRole.textContent = currentUser.role;
    elements.userRole.className = `user-role role-${currentUser.role}`;
    
    // Show/hide admin features
    if (currentUser.role === 'admin') {
        elements.newRoomBtn.style.display = 'inline-flex';
    } else {
        elements.newRoomBtn.style.display = 'none';
    }
}

// Navigation
function showPage(pageId) {
    // Update nav
    elements.navItems.forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageId) {
            item.classList.add('active');
        }
    });
    
    // Update pages
    elements.pages.forEach(page => {
        page.classList.remove('active');
        if (page.id === `${pageId}Page`) {
            page.classList.add('active');
        }
    });
    
    currentPage = pageId;
    
    // Load page data
    switch (pageId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'bookings':
            loadBookings();
            break;
        case 'rooms':
            loadRooms();
            break;
    }
}

// Dashboard
async function loadDashboard() {
    try {
        showLoading();
        
        // Load stats
        const [bookingsResponse, roomsResponse] = await Promise.all([
            apiRequest('/bookings'),
            apiRequest('/rooms')
        ]);
        
        bookings = bookingsResponse.data;
        rooms = roomsResponse.data;
        
        // Update stats
        const today = new Date().toDateString();
        const todayBookings = bookings.filter(booking => 
            new Date(booking.startTime).toDateString() === today
        );
        
        const upcomingBookings = bookings.filter(booking => 
            new Date(booking.startTime) > new Date() && 
            booking.status === 'confirmed'
        );
        
        document.getElementById('totalBookings').textContent = todayBookings.length;
        document.getElementById('totalRooms').textContent = rooms.length;
        document.getElementById('upcomingBookings').textContent = upcomingBookings.length;
        
        // Load today's bookings
        renderTodayBookings(todayBookings);
        
    } catch (error) {
        showToast('Erro ao carregar dashboard', 'error');
    } finally {
        hideLoading();
    }
}

function renderTodayBookings(todayBookings) {
    const container = document.getElementById('todayBookings');
    
    if (todayBookings.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-alt"></i>
                <h3>Nenhum agendamento hoje</h3>
                <p>Não há agendamentos para hoje.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = todayBookings.map(booking => `
        <div class="booking-item">
            <div class="booking-header">
                <div>
                    <div class="booking-title">${booking.title}</div>
                    <div class="booking-time">
                        ${formatDateTime(booking.startTime)} - ${formatDateTime(booking.endTime)}
                    </div>
                    <div class="booking-room">${booking.room.name}</div>
                </div>
                <span class="booking-status status-${booking.status}">${getStatusText(booking.status)}</span>
            </div>
        </div>
    `).join('');
}

// Bookings
async function loadBookings() {
    try {
        showLoading();
        const response = await apiRequest('/bookings');
        bookings = response.data;
        renderBookings(bookings);
    } catch (error) {
        showToast('Erro ao carregar agendamentos', 'error');
    } finally {
        hideLoading();
    }
}

function renderBookings(bookingsList) {
    const container = document.getElementById('bookingsList');
    
    if (bookingsList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <h3>Nenhum agendamento encontrado</h3>
                <p>Não há agendamentos para exibir.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = bookingsList.map(booking => `
        <div class="booking-item">
            <div class="booking-header">
                <div>
                    <div class="booking-title">${booking.title}</div>
                    <div class="booking-time">
                        ${formatDateTime(booking.startTime)} - ${formatDateTime(booking.endTime)}
                    </div>
                    <div class="booking-room">${booking.room.name} - ${booking.room.location.name}</div>
                    ${booking.description ? `<div class="booking-description">${booking.description}</div>` : ''}
                </div>
                <span class="booking-status status-${booking.status}">${getStatusText(booking.status)}</span>
            </div>
            <div class="booking-actions">
                <button class="btn btn-outline" onclick="editBooking('${booking.id}')">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-error" onclick="deleteBooking('${booking.id}')">
                    <i class="fas fa-trash"></i> Cancelar
                </button>
            </div>
        </div>
    `).join('');
}

// Rooms
async function loadRooms() {
    try {
        showLoading();
        const response = await apiRequest('/rooms');
        rooms = response.data;
        renderRooms(rooms);
    } catch (error) {
        showToast('Erro ao carregar salas', 'error');
    } finally {
        hideLoading();
    }
}

function renderRooms(roomsList) {
    const container = document.getElementById('roomsList');
    
    if (roomsList.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-door-open"></i>
                <h3>Nenhuma sala encontrada</h3>
                <p>Não há salas para exibir.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = roomsList.map(room => `
        <div class="room-card">
            <div class="room-header">
                <div class="room-name">${room.name}</div>
                <div class="room-location">${room.location.name}</div>
            </div>
            <div class="room-content">
                <div class="room-info">
                    <div class="room-capacity">
                        <i class="fas fa-users"></i>
                        <span>${room.capacity} pessoas</span>
                    </div>
                    <div class="room-type" style="background-color: ${room.roomType.color}">
                        ${room.roomType.name}
                    </div>
                </div>
                ${room.description ? `<p class="room-description">${room.description}</p>` : ''}
                ${room.equipment && room.equipment.length > 0 ? `
                    <div class="room-equipment">
                        <h4>Equipamentos:</h4>
                        <div class="equipment-list">
                            ${room.equipment.map(eq => `<span class="equipment-tag">${eq}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                <div class="room-actions">
                    <button class="btn btn-primary" onclick="bookRoom('${room.id}')">
                        <i class="fas fa-calendar-plus"></i> Agendar
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Booking Modal
function showBookingModal(booking = null) {
    const modal = elements.bookingModal;
    const form = elements.bookingForm;
    const title = document.getElementById('bookingModalTitle');
    
    if (booking) {
        title.innerHTML = '<i class="fas fa-edit"></i> Editar Agendamento';
        populateBookingForm(booking);
    } else {
        title.innerHTML = '<i class="fas fa-calendar-plus"></i> Novo Agendamento';
        form.reset();
        document.getElementById('bookingId').value = '';
        
        // Set default times
        const now = new Date();
        const start = new Date(now.getTime() + 60 * 60 * 1000); // +1 hour
        const end = new Date(start.getTime() + 60 * 60 * 1000); // +1 hour
        
        document.getElementById('bookingStartTime').value = start.toISOString().slice(0, 16);
        document.getElementById('bookingEndTime').value = end.toISOString().slice(0, 16);
    }
    
    loadRoomsForSelect();
    showModal(modal);
}

function populateBookingForm(booking) {
    document.getElementById('bookingId').value = booking.id;
    document.getElementById('bookingTitle').value = booking.title;
    document.getElementById('bookingDescription').value = booking.description || '';
    document.getElementById('bookingStartTime').value = new Date(booking.startTime).toISOString().slice(0, 16);
    document.getElementById('bookingEndTime').value = new Date(booking.endTime).toISOString().slice(0, 16);
    document.getElementById('bookingRoom').value = booking.room.id;
    document.getElementById('bookingAttendees').value = booking.attendees || '';
    document.getElementById('bookingNotes').value = booking.notes || '';
    document.getElementById('bookingStatus').value = booking.status;
}

async function loadRoomsForSelect() {
    const select = document.getElementById('bookingRoom');
    
    if (rooms.length === 0) {
        try {
            const response = await apiRequest('/rooms');
            rooms = response.data;
        } catch (error) {
            showToast('Erro ao carregar salas', 'error');
            return;
        }
    }
    
    select.innerHTML = '<option value="">Selecione uma sala</option>' +
        rooms.map(room => `
            <option value="${room.id}">${room.name} - ${room.location.name} (${room.capacity} pessoas)</option>
        `).join('');
}

async function saveBooking(formData) {
    try {
        showLoading();
        
        const bookingId = formData.get('bookingId');
        const data = {
            title: formData.get('title'),
            description: formData.get('description'),
            startTime: formData.get('startTime'),
            endTime: formData.get('endTime'),
            roomId: formData.get('roomId'),
            attendees: formData.get('attendees') ? parseInt(formData.get('attendees')) : null,
            notes: formData.get('notes'),
            status: formData.get('status')
        };
        
        if (bookingId) {
            await apiRequest(`/bookings/${bookingId}`, {
                method: 'PUT',
                body: data
            });
            showToast('Agendamento atualizado com sucesso!', 'success');
        } else {
            await apiRequest('/bookings', {
                method: 'POST',
                body: data
            });
            showToast('Agendamento criado com sucesso!', 'success');
        }
        
        hideModal(elements.bookingModal);
        
        if (currentPage === 'bookings') {
            await loadBookings();
        } else if (currentPage === 'dashboard') {
            await loadDashboard();
        }
        
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Helper Functions
function getStatusText(status) {
    const statusMap = {
        confirmed: 'Confirmado',
        pending: 'Pendente',
        cancelled: 'Cancelado',
        completed: 'Concluído'
    };
    return statusMap[status] || status;
}

function bookRoom(roomId) {
    showBookingModal();
    document.getElementById('bookingRoom').value = roomId;
}

async function editBooking(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
        showBookingModal(booking);
    }
}

async function deleteBooking(bookingId) {
    if (!confirm('Tem certeza que deseja cancelar este agendamento?')) {
        return;
    }
    
    try {
        showLoading();
        await apiRequest(`/bookings/${bookingId}`, { method: 'DELETE' });
        showToast('Agendamento cancelado com sucesso!', 'success');
        
        if (currentPage === 'bookings') {
            await loadBookings();
        } else if (currentPage === 'dashboard') {
            await loadDashboard();
        }
    } catch (error) {
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Login form
    elements.loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await login(formData.get('email'), formData.get('password'));
    });
    
    // Logout button
    elements.logoutBtn.addEventListener('click', logout);
    
    // Navigation
    elements.navItems.forEach(item => {
        item.addEventListener('click', () => {
            showPage(item.dataset.page);
        });
    });
    
    // New booking button
    elements.newBookingBtn.addEventListener('click', () => {
        showBookingModal();
    });
    
    // Booking form
    elements.bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        await saveBooking(formData);
    });
    
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            hideModal(modal);
        });
    });
    
    // Close modal on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal(modal);
            }
        });
    });
    
    // Filters
    const applyFiltersBtn = document.getElementById('applyFilters');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', async () => {
            const startDate = document.getElementById('startDateFilter').value;
            const endDate = document.getElementById('endDateFilter').value;
            
            let url = '/bookings?';
            if (startDate) url += `startDate=${startDate}T00:00:00.000Z&`;
            if (endDate) url += `endDate=${endDate}T23:59:59.999Z&`;
            
            try {
                showLoading();
                const response = await apiRequest(url);
                renderBookings(response.data);
            } catch (error) {
                showToast('Erro ao filtrar agendamentos', 'error');
            } finally {
                hideLoading();
            }
        });
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            document.getElementById('startDateFilter').value = '';
            document.getElementById('endDateFilter').value = '';
            loadBookings();
        });
    }
    
    // Check authentication on load
    checkAuth();
});

