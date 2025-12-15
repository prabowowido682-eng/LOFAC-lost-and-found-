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

    // Handle logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            StorageManager.logout();
            window.location.href = 'index.html';
        });
    }

    // Get item ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const itemId = urlParams.get('id');
    
    if (!itemId) {
        window.location.href = 'dashboard.html';
        return;
    }

    loadItemDetail(itemId);
    setupContactModal();
    setupAdminActions(currentUser);
});

function loadItemDetail(itemId) {
    const item = StorageManager.getItemById(itemId);
    
    if (!item) {
        alert('Item tidak ditemukan');
        window.location.href = 'dashboard.html';
        return;
    }

    // Set main image
    const mainImage = document.getElementById('mainImage');
    if (item.photos && item.photos.length > 0) {
        mainImage.src = item.photos[0];
    } else {
        mainImage.src = './public/assets/found-items-collection.jpg';
    }

    // Set thumbnails
    const thumbnailsContainer = document.getElementById('thumbnails');
    if (item.photos && item.photos.length > 1) {
        thumbnailsContainer.innerHTML = item.photos.map((photo, index) => 
            `<img src="${photo}" alt="Photo ${index + 1}" onclick="changeMainImage('${photo}')" ${index === 0 ? 'class="active"' : ''}>`
        ).join('');
    }

    // Set status badge
    const statusBadge = document.getElementById('statusBadge');
    const badgeClass = item.type === 'lost' ? 'badge-lost' : 'badge-found';
    const badgeText = item.type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan';
    statusBadge.className = `item-status-badge ${badgeClass}`;
    statusBadge.textContent = badgeText;

    // Set item details
    document.getElementById('itemTitle').textContent = item.title;
    document.getElementById('itemDate').textContent = formatDate(item.date);
    document.getElementById('itemLocation').textContent = formatLocation(item.location);
    document.getElementById('itemCategory').textContent = formatCategory(item.category);
    document.getElementById('itemDescription').textContent = item.description;
    document.getElementById('reporterName').textContent = item.userName;
    document.getElementById('contactInfo').textContent = item.contactInfo;

    // Show storage location if found item
    if (item.type === 'found' && item.storageLocation) {
        const storageInfo = document.getElementById('storageInfo');
        storageInfo.style.display = 'flex';
        document.getElementById('storageLocation').textContent = item.storageLocation;
    }

    // Contact button
    const contactBtn = document.getElementById('contactBtn');
    contactBtn.addEventListener('click', function() {
        showContactModal(item);
    });

    // Share button
    const shareBtn = document.getElementById('shareBtn');
    shareBtn.addEventListener('click', function() {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert('Link berhasil disalin!');
    });

    // Load similar items
    loadSimilarItems(item);

    // Store current item for admin actions
    window.currentItem = item;
}

function changeMainImage(src) {
    document.getElementById('mainImage').src = src;
    
    // Update active thumbnail
    const thumbnails = document.querySelectorAll('.thumbnail-images img');
    thumbnails.forEach(thumb => {
        thumb.classList.remove('active');
        if (thumb.src === src) {
            thumb.classList.add('active');
        }
    });
}

// Make it globally accessible
window.changeMainImage = changeMainImage;

function setupContactModal() {
    const modal = document.getElementById('contactModal');
    const closeBtn = modal.querySelector('.close');
    
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function showContactModal(item) {
    const modal = document.getElementById('contactModal');
    document.getElementById('modalContact').textContent = item.contactInfo;
    modal.style.display = 'block';
}

function setupAdminActions(currentUser) {
    if (currentUser.role !== 'admin') return;
    
    const adminActions = document.getElementById('adminActions');
    adminActions.style.display = 'block';
    
    const verifyBtn = document.getElementById('verifyBtn');
    const markReturnedBtn = document.getElementById('markReturnedBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    
    verifyBtn.addEventListener('click', function() {
        const item = window.currentItem;
        StorageManager.updateItem(item.id, { status: 'verified' }, item.type);
        alert('Laporan berhasil diverifikasi!');
        location.reload();
    });
    
    markReturnedBtn.addEventListener('click', function() {
        const item = window.currentItem;
        StorageManager.updateItem(item.id, { status: 'returned' }, item.type);
        
        // Add reputation to reporter
        StorageManager.updateUserReputation(item.userId, 20);
        
        alert('Barang berhasil ditandai sebagai dikembalikan!');
        location.reload();
    });
    
    deleteBtn.addEventListener('click', function() {
        if (confirm('Yakin ingin menghapus laporan ini?')) {
            const item = window.currentItem;
            StorageManager.deleteItem(item.id, item.type);
            alert('Laporan berhasil dihapus!');
            window.location.href = 'dashboard.html';
        }
    });
}

function loadSimilarItems(currentItem) {
    const allItems = StorageManager.getAllItems();
    const similarItems = allItems.filter(item => 
        item.id !== currentItem.id && 
        (item.category === currentItem.category || item.location === currentItem.location)
    ).slice(0, 3);
    
    const container = document.getElementById('similarItems');
    
    if (similarItems.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #64748b;">Tidak ada barang serupa</p>';
        return;
    }
    
    container.innerHTML = similarItems.map(item => createItemCard(item)).join('');
}

function createItemCard(item) {
    const badgeClass = item.type === 'lost' ? 'badge-lost' : 'badge-found';
    const badgeText = item.type === 'lost' ? 'Barang Hilang' : 'Barang Ditemukan';
    const imageUrl = item.photos && item.photos.length > 0 ? item.photos[0] : './public/assets/found-items-collection.jpg';
    
    return `
        <div class="item-card" onclick="window.location.href='item-detail.html?id=${item.id}'">
            <img src="${imageUrl}" alt="${item.title}" class="item-image" onerror="this.src='./public/assets/found-items-collection.jpg'">
            <div class="item-content">
                <span class="item-badge ${badgeClass}">${badgeText}</span>
                <h3>${item.title}</h3>
                <p>${item.description.substring(0, 80)}...</p>
                <div class="item-meta">
                    <span>📍 ${formatLocation(item.location)}</span>
                    <span>📅 ${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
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