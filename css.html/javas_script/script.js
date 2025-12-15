// Main JavaScript file
import { StorageManager } from './js/storage.js';

document.addEventListener('DOMContentLoaded', function() {
    console.log('LOFAC System Initialized');
    
    // Initialize storage
    StorageManager.init();
    
    // Load statistics
    loadStatistics();
    
    // Load recent items
    loadRecentItems();
});

function loadStatistics() {
    const stats = StorageManager.getStatistics();
    
    document.getElementById('totalLost').textContent = stats.totalLost;
    document.getElementById('totalFound').textContent = stats.totalFound;
    document.getElementById('totalReturned').textContent = stats.totalReturned;
    document.getElementById('totalUsers').textContent = stats.totalUsers;
}

function loadRecentItems() {
    const allItems = StorageManager.getAllItems();
    const recentItems = allItems.slice(0, 6); // Get 6 most recent items
    
    const grid = document.getElementById('recentItemsGrid');
    if (!grid) return;
    
    if (recentItems.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #64748b;">Belum ada laporan terbaru</p>';
        return;
    }
    
    grid.innerHTML = recentItems.map(item => createItemCard(item)).join('');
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
                    <span>📍 ${item.location}</span>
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