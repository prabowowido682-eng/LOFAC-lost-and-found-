import { StorageManager } from './storage.js';

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    const currentUser = StorageManager.getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // Display user name
    const userNameElements = document.querySelectorAll('#userName');
    userNameElements.forEach(el => {
        el.textContent = currentUser.name;
    });

    // Load notifications count
    loadNotifications();

    // Handle logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            StorageManager.logout();
            window.location.href = 'index.html';
        });
    }

    // Load items
    loadItems();

    // Filter functionality
    setupFilters();
});

function loadNotifications() {
    const currentUser = StorageManager.getCurrentUser();
    const notifications = StorageManager.getNotifications(currentUser.id);
    const unreadCount = notifications.filter(n => !n.read).length;
    
    const notifCountEl = document.getElementById('notifCount');
    if (notifCountEl) {
        notifCountEl.textContent = unreadCount;
        notifCountEl.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
}

let currentFilter = 'all';
let currentCategory = '';
let currentLocation = '';
let currentSort = 'newest';

function loadItems() {
    let items = StorageManager.getAllItems();
    
    // Apply filters
    if (currentFilter !== 'all') {
        if (currentFilter === 'returned') {
            items = items.filter(item => item.status === 'returned');
        } else {
            items = items.filter(item => item.type === currentFilter);
        }
    }
    
    if (currentCategory) {
        items = items.filter(item => item.category === currentCategory);
    }
    
    if (currentLocation) {
        items = items.filter(item => item.location === currentLocation);
    }
    
    // Apply sorting
    if (currentSort === 'newest') {
        items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
        items.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }
    
    displayItems(items);
}

function displayItems(items) {
    const feedEl = document.getElementById('itemsFeed');
    const noItemsEl = document.getElementById('noItems');
    
    if (!feedEl) return;
    
    if (items.length === 0) {
        feedEl.innerHTML = '';
        if (noItemsEl) noItemsEl.style.display = 'block';
        return;
    }
    
    if (noItemsEl) noItemsEl.style.display = 'none';
    
    feedEl.innerHTML = items.map(item => createItemCard(item)).join('');
}

function createItemCard(item) {
    const badgeClass = item.type === 'lost' ? 'badge-lost' : 'badge-found';
    const badgeText = item.type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan';
    const imageUrl = item.photos && item.photos.length > 0 ? item.photos[0] : './public/assets/found-items-collection.jpg';
    
    const statusBadge = item.status === 'verified' ? '<span style="background: #d1fae5; color: #10b981; padding: 4px 8px; border-radius: 12px; font-size: 12px; margin-left: 8px;">✓ Terverifikasi</span>' : '';
    
    return `
        <div class="item-card" onclick="window.location.href='item-detail.html?id=${item.id}'">
            <img src="${imageUrl}" alt="${item.title}" class="item-image" onerror="this.src='./public/assets/found-items-collection.jpg'">
            <div class="item-content">
                <span class="item-badge ${badgeClass}">${badgeText}</span>
                ${statusBadge}
                <h3>${item.title}</h3>
                <p>${item.description.substring(0, 100)}...</p>
                <div class="item-meta">
                    <span>📍 ${formatLocation(item.location)}</span>
                    <span>🏷️ ${formatCategory(item.category)}</span>
                    <span>📅 ${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
}

function setupFilters() {
    // Tab filters
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            loadItems();
        });
    });
    
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            currentCategory = this.value;
            loadItems();
        });
    }
    
    // Location filter
    const locationFilter = document.getElementById('locationFilter');
    if (locationFilter) {
        locationFilter.addEventListener('change', function() {
            currentLocation = this.value;
            loadItems();
        });
    }
    
    // Sort filter
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', function() {
            currentSort = this.value;
            loadItems();
        });
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}

function formatLocation(location) {
    const locationMap = {
        'gedung-a': 'Gedung A',
        'gedung-b': 'Gedung B',
        'gedung-c': 'Gedung C',
        'perpustakaan': 'Perpustakaan',
        'kantin': 'Kantin',
        'lapangan': 'Lapangan',
        'parkiran': 'Parkiran'
    };
    return locationMap[location] || location;
}

function formatCategory(category) {
    const categoryMap = {
        'elektronik': 'Elektronik',
        'dokumen': 'Dokumen',
        'pakaian': 'Pakaian',
        'aksesoris': 'Aksesoris',
        'tas': 'Tas',
        'lainnya': 'Lainnya'
    };
    return categoryMap[category] || category;
}