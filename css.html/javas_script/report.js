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

    // Handle photo upload preview
    const photoInput = document.getElementById('photos');
    if (photoInput) {
        photoInput.addEventListener('change', handlePhotoUpload);
    }

    // Handle form submission
    const reportLostForm = document.getElementById('reportLostForm');
    const reportFoundForm = document.getElementById('reportFoundForm');

    if (reportLostForm) {
        reportLostForm.addEventListener('submit', handleLostReport);
    }

    if (reportFoundForm) {
        reportFoundForm.addEventListener('submit', handleFoundReport);
    }

    // Set max date to today
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    dateInputs.forEach(input => {
        input.max = today;
    });
});

let uploadedPhotos = [];

function handlePhotoUpload(e) {
    const files = Array.from(e.target.files);
    const previewContainer = document.getElementById('photoPreview');
    
    if (files.length > 3) {
        alert('Maksimal 3 foto');
        e.target.value = '';
        return;
    }
    
    previewContainer.innerHTML = '';
    uploadedPhotos = [];
    
    files.forEach(file => {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = document.createElement('img');
                img.src = event.target.result;
                previewContainer.appendChild(img);
                uploadedPhotos.push(event.target.result);
            };
            reader.readAsDataURL(file);
        }
    });
}

function handleLostReport(e) {
    e.preventDefault();
    
    const currentUser = StorageManager.getCurrentUser();
    
    const itemData = {
        id: StorageManager.generateId(),
        userId: currentUser.id,
        userName: currentUser.name,
        title: document.getElementById('itemName').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        location: document.getElementById('location').value,
        date: document.getElementById('lostDate').value,
        contactInfo: document.getElementById('contactInfo').value,
        photos: uploadedPhotos,
        status: 'active',
        createdAt: new Date().toISOString()
    };
    
    StorageManager.addItem(itemData, 'lost');
    
    alert('Laporan barang hilang berhasil dikirim!');
    window.location.href = 'dashboard.html';
}

function handleFoundReport(e) {
    e.preventDefault();
    
    const currentUser = StorageManager.getCurrentUser();
    
    if (uploadedPhotos.length === 0) {
        alert('Harap upload minimal 1 foto barang!');
        return;
    }
    
    const itemData = {
        id: StorageManager.generateId(),
        userId: currentUser.id,
        userName: currentUser.name,
        title: document.getElementById('itemName').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        location: document.getElementById('location').value,
        date: document.getElementById('foundDate').value,
        contactInfo: document.getElementById('contactInfo').value,
        storageLocation: document.getElementById('storageLocation').value,
        photos: uploadedPhotos,
        status: 'active',
        createdAt: new Date().toISOString()
    };
    
    StorageManager.addItem(itemData, 'found');
    
    // Add reputation points
    StorageManager.updateUserReputation(currentUser.id, 10);
    
    alert('Laporan barang ditemukan berhasil dikirim! +10 poin reputasi');
    window.location.href = 'dashboard.html';
}