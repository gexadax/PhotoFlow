import { TranslationManager } from './translations.js';

class PhotoAlbumOrganizer {
    constructor() {
        this.translator = new TranslationManager();
        this.currentAlbum = null;
        this.draggedElement = null;
        this.currentPhotoIndex = 0;
        this.currentAlbumPhotos = [];
        this.initializeEventListeners();
        this.translator.updatePageLanguage();
        this.renderAlbums();
    }

    initializeEventListeners() {
        const createAlbumBtn = document.getElementById('createAlbumBtn');
        const createAlbumModal = document.getElementById('createAlbumModal');
        const albumViewModal = document.getElementById('albumViewModal');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const closeAlbumViewBtn = document.getElementById('closeAlbumViewBtn');
        const cancelBtn = document.getElementById('cancelBtn');
        const createAlbumForm = document.getElementById('createAlbumForm');
        const uploadBtn = document.getElementById('uploadBtn');
        const photoUpload = document.getElementById('photoUpload');
        const photoViewerModal = document.getElementById('photoViewerModal');
        const closePhotoViewerBtn = document.getElementById('closePhotoViewerBtn');
        const prevPhotoBtn = document.getElementById('prevPhotoBtn');
        const nextPhotoBtn = document.getElementById('nextPhotoBtn');
        const languageToggle = document.getElementById('languageToggle');

        // Language toggle
        languageToggle.addEventListener('click', () => this.toggleLanguage());

        // Create album modal
        createAlbumBtn.addEventListener('click', () => this.showCreateAlbumModal());
        closeModalBtn.addEventListener('click', () => this.hideCreateAlbumModal());
        cancelBtn.addEventListener('click', () => this.hideCreateAlbumModal());
        createAlbumForm.addEventListener('submit', (e) => this.handleCreateAlbum(e));

        // Album view modal
        closeAlbumViewBtn.addEventListener('click', () => this.hideAlbumViewModal());
        uploadBtn.addEventListener('click', () => photoUpload.click());
        photoUpload.addEventListener('change', (e) => this.handlePhotoUpload(e));
        
        // Photo viewer modal
        closePhotoViewerBtn.addEventListener('click', () => this.hidePhotoViewer());
        prevPhotoBtn.addEventListener('click', () => this.showPreviousPhoto());
        nextPhotoBtn.addEventListener('click', () => this.showNextPhoto());

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === createAlbumModal) {
                this.hideCreateAlbumModal();
            }
            if (e.target === albumViewModal) {
                this.hideAlbumViewModal();
            }
            if (e.target === photoViewerModal) {
                this.hidePhotoViewer();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboardNavigation(e));
    }

    toggleLanguage() {
        const newLanguage = this.translator.currentLanguage === 'en' ? 'ru' : 'en';
        this.translator.setLanguage(newLanguage);
        this.renderAlbums();
        
        // Re-render current album if viewing one
        if (this.currentAlbum) {
            this.currentAlbum = this.getAlbumById(this.currentAlbum.id);
            if (this.currentAlbum) {
                this.renderPhotos(this.currentAlbum.photos);
            }
        }
    }

    // LocalStorage methods
    loadAlbumsFromStorage() {
        try {
            const albums = localStorage.getItem('photoAlbums');
            return albums ? JSON.parse(albums) : [];
        } catch (error) {
            console.error('Error loading albums from storage:', error);
            return [];
        }
    }

    saveAlbumsToStorage(albums) {
        try {
            localStorage.setItem('photoAlbums', JSON.stringify(albums));
        } catch (error) {
            console.error('Error saving albums to storage:', error);
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    createAlbum(name, date) {
        const albums = this.loadAlbumsFromStorage();
        const newAlbum = {
            id: this.generateId(),
            name: name,
            date: date,
            photos: [],
            created_at: new Date().toISOString(),
            sort_order: albums.length
        };
        
        albums.push(newAlbum);
        albums.sort((a, b) => new Date(b.date) - new Date(a.date));
        this.saveAlbumsToStorage(albums);
        return newAlbum.id;
    }

    getAllAlbums() {
        const albums = this.loadAlbumsFromStorage();
        return albums.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    getAlbumById(id) {
        const albums = this.loadAlbumsFromStorage();
        return albums.find(album => album.id === id);
    }

    deleteAlbum(id) {
        const albums = this.loadAlbumsFromStorage();
        const filteredAlbums = albums.filter(album => album.id !== id);
        this.saveAlbumsToStorage(filteredAlbums);
    }

    addPhotoToAlbum(albumId, photoData) {
        const albums = this.loadAlbumsFromStorage();
        const album = albums.find(a => a.id === albumId);
        if (album) {
            const photoId = this.generateId();
            const photo = {
                id: photoId,
                ...photoData,
                created_at: new Date().toISOString()
            };
            album.photos.push(photo);
            this.saveAlbumsToStorage(albums);
            return photoId;
        }
        return null;
    }

    deletePhoto(albumId, photoId) {
        const albums = this.loadAlbumsFromStorage();
        const album = albums.find(a => a.id === albumId);
        if (album) {
            album.photos = album.photos.filter(photo => photo.id !== photoId);
            this.saveAlbumsToStorage(albums);
        }
    }

    async renderAlbums() {
        const albumsGrid = document.getElementById('albumsGrid');
        const albums = this.getAllAlbums();
        
        albumsGrid.innerHTML = '';
        
        if (albums.length === 0) {
            albumsGrid.innerHTML = `<p class="no-albums">${this.translator.t('noAlbums')}</p>`;
            return;
        }
        
        for (const album of albums) {
            const photoCount = album.photos.length;
            
            const albumElement = document.createElement('div');
            albumElement.className = 'album-card';
            albumElement.draggable = true;
            albumElement.dataset.albumId = album.id;
            albumElement.setAttribute('role', 'gridcell');
            albumElement.setAttribute('tabindex', '0');
            albumElement.setAttribute('aria-label', `Album: ${album.name}, ${photoCount} photos, created on ${album.date}`);
            
            // Create preview images HTML
            let previewHTML = '';
            for (let i = 0; i < 4; i++) {
                if (i < album.photos.length) {
                    const photo = album.photos[i];
                    previewHTML += `<img src="${photo.dataUrl}" alt="Preview photo ${i + 1}" class="preview-img" loading="lazy">`;
                } else {
                    previewHTML += `<div class="empty-preview"></div>`;
                }
            }
            
            albumElement.innerHTML = `
                <div class="album-preview">
                    ${previewHTML}
                </div>
                <div class="album-info">
                    <h3>${this.escapeHtml(album.name)}</h3>
                    <p class="album-date">${album.date}</p>
                    <p class="photo-count">${this.translator.getPhotoCountText(photoCount)}</p>
                    <button class="delete-album-btn" data-album-id="${album.id}" aria-label="${this.translator.t('deleteAlbum', { name: album.name })}">Delete</button>
                </div>
            `;
            
            // Add event listeners
            albumElement.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-album-btn')) {
                    this.openAlbum(album.id);
                }
            });
            
            albumElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openAlbum(album.id);
                }
            });
            
            // Delete button
            const deleteBtn = albumElement.querySelector('.delete-album-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteAlbumConfirm(album.id, album.name, photoCount);
            });
            
            // Drag and drop
            albumElement.addEventListener('dragstart', (e) => this.handleDragStart(e));
            albumElement.addEventListener('dragover', (e) => this.handleDragOver(e));
            albumElement.addEventListener('drop', (e) => this.handleDrop(e));
            albumElement.addEventListener('dragend', (e) => this.handleDragEnd(e));
            
            albumsGrid.appendChild(albumElement);
        }
    }

    showCreateAlbumModal() {
        const modal = document.getElementById('createAlbumModal');
        const albumNameInput = document.getElementById('albumName');
        const albumDateInput = document.getElementById('albumDate');
        
        albumNameInput.value = '';
        albumDateInput.value = new Date().toISOString().split('T')[0];
        
        modal.style.display = 'block';
        modal.setAttribute('aria-hidden', 'false');
        albumNameInput.focus();
    }

    hideCreateAlbumModal() {
        const modal = document.getElementById('createAlbumModal');
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        document.getElementById('createAlbumBtn').focus();
    }

    async handleCreateAlbum(e) {
        e.preventDefault();
        
        const name = document.getElementById('albumName').value.trim();
        const date = document.getElementById('albumDate').value;
        
        if (!name || !date) {
            alert(this.translator.t('fillAllFields'));
            return;
        }
        
        try {
            this.createAlbum(name, date);
            this.hideCreateAlbumModal();
            await this.renderAlbums();
        } catch (error) {
            console.error('Error creating album:', error);
            alert(this.translator.t('errorCreatingAlbum'));
        }
    }

    async openAlbum(albumId) {
        this.currentAlbum = this.getAlbumById(albumId);
        
        if (!this.currentAlbum) {
            alert(this.translator.t('albumNotFound'));
            return;
        }
        
        document.getElementById('albumTitle').textContent = this.currentAlbum.name;
        document.getElementById('albumDateDisplay').textContent = this.currentAlbum.date;
        
        this.renderPhotos(this.currentAlbum.photos);
        
        const modal = document.getElementById('albumViewModal');
        modal.style.display = 'block';
        modal.setAttribute('aria-hidden', 'false');
        document.getElementById('closeAlbumViewBtn').focus();
    }

    hideAlbumViewModal() {
        const modal = document.getElementById('albumViewModal');
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
        this.currentAlbum = null;
    }

    renderPhotos(photos) {
        const photosGrid = document.getElementById('photosGrid');
        this.currentAlbumPhotos = photos;
        
        photosGrid.innerHTML = '';
        
        if (photos.length === 0) {
            photosGrid.innerHTML = `<p class="no-photos">${this.translator.t('noPhotos')}</p>`;
            return;
        }
        
        photos.forEach((photo, index) => {
            const photoElement = document.createElement('div');
            photoElement.className = 'photo-tile';
            photoElement.setAttribute('role', 'gridcell');
            photoElement.setAttribute('tabindex', '0');
            photoElement.setAttribute('aria-label', `Photo: ${photo.name}`);
            
            photoElement.innerHTML = `
                <img src="${photo.dataUrl}" alt="${this.escapeHtml(photo.name)}" loading="lazy">
                <button class="delete-photo-btn" data-photo-id="${photo.id}" aria-label="${this.translator.t('deletePhoto', { name: photo.name })}">×</button>
            `;
            
            photoElement.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-photo-btn')) {
                    this.showPhoto(index);
                }
            });
            
            photoElement.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.showPhoto(index);
                }
            });
            
            const deleteBtn = photoElement.querySelector('.delete-photo-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deletePhotoConfirm(photo.id, photo.name);
            });
            
            photosGrid.appendChild(photoElement);
        });
    }

    async handlePhotoUpload(e) {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;
        
        if (!this.currentAlbum) {
            alert(this.translator.t('noAlbumSelected'));
            return;
        }
        
        try {
            for (const file of files) {
                if (!file.type.startsWith('image/')) {
                    console.warn(`Skipping non-image file: ${file.name}`);
                    continue;
                }
                
                const dataUrl = await this.fileToDataUrl(file);
                const photoData = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    dataUrl: dataUrl
                };
                
                this.addPhotoToAlbum(this.currentAlbum.id, photoData);
            }
            
            // Refresh the album view
            this.currentAlbum = this.getAlbumById(this.currentAlbum.id);
            this.renderPhotos(this.currentAlbum.photos);
            
            // Also refresh the main albums view to update photo counts
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error uploading photos:', error);
            alert(this.translator.t('errorUploadingPhotos'));
        }
        
        e.target.value = '';
    }

    fileToDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async deletePhotoConfirm(photoId, photoName) {
        if (!confirm(this.translator.t('deletePhotoConfirm', { name: photoName }))) {
            return;
        }
        
        try {
            this.deletePhoto(this.currentAlbum.id, photoId);
            
            // Refresh the album view
            if (this.currentAlbum) {
                this.currentAlbum = this.getAlbumById(this.currentAlbum.id);
                this.renderPhotos(this.currentAlbum.photos);
            }
            
            // Also refresh the main albums view
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error deleting photo:', error);
            alert(this.translator.t('errorDeletingPhoto'));
        }
    }

    async deleteAlbumConfirm(albumId, albumName, photoCount) {
        const confirmMessage = this.translator.getDeleteAlbumMessage(albumName, photoCount);
            
        if (!confirm(confirmMessage)) {
            return;
        }
        
        try {
            this.deleteAlbum(albumId);
            
            // Close album view if this album was being viewed
            if (this.currentAlbum && this.currentAlbum.id === albumId) {
                this.hideAlbumViewModal();
            }
            
            // Refresh albums view
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error deleting album:', error);
            alert(this.translator.t('errorDeletingAlbum'));
        }
    }

    showPhoto(index) {
        if (!this.currentAlbumPhotos || this.currentAlbumPhotos.length === 0) return;
        
        this.currentPhotoIndex = index;
        const photo = this.currentAlbumPhotos[index];
        
        const modal = document.getElementById('photoViewerModal');
        const img = document.getElementById('fullscreenPhoto');
        const photoName = document.getElementById('photoName');
        const photoIndex = document.getElementById('photoIndex');
        
        img.src = photo.dataUrl;
        img.alt = photo.name;
        photoName.textContent = photo.name;
        photoIndex.textContent = `${index + 1} of ${this.currentAlbumPhotos.length}`;
        
        modal.style.display = 'block';
        modal.setAttribute('aria-hidden', 'false');
        document.getElementById('closePhotoViewerBtn').focus();
    }

    showPreviousPhoto() {
        if (this.currentPhotoIndex > 0) {
            this.showPhoto(this.currentPhotoIndex - 1);
        }
    }

    showNextPhoto() {
        if (this.currentPhotoIndex < this.currentAlbumPhotos.length - 1) {
            this.showPhoto(this.currentPhotoIndex + 1);
        }
    }

    hidePhotoViewer() {
        const modal = document.getElementById('photoViewerModal');
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
    }

    // Drag and drop functionality
    handleDragStart(e) {
        this.draggedElement = e.target;
        e.target.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', e.target.outerHTML);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const albumsGrid = document.getElementById('albumsGrid');
        const afterElement = this.getDragAfterElement(albumsGrid, e.clientY);
        
        if (afterElement == null) {
            albumsGrid.appendChild(this.draggedElement);
        } else {
            albumsGrid.insertBefore(this.draggedElement, afterElement);
        }
    }

    handleDrop(e) {
        e.preventDefault();
        this.updateAlbumOrder();
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        this.draggedElement = null;
    }

    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.album-card:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    updateAlbumOrder() {
        const albumElements = document.querySelectorAll('.album-card');
        const albums = this.loadAlbumsFromStorage();
        
        albumElements.forEach((element, index) => {
            const albumId = element.dataset.albumId;
            const album = albums.find(a => a.id === albumId);
            if (album) {
                album.sort_order = index;
            }
        });
        
        this.saveAlbumsToStorage(albums);
    }

    handleKeyboardNavigation(e) {
        const photoViewerModal = document.getElementById('photoViewerModal');
        
        if (photoViewerModal.style.display === 'block') {
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.showPreviousPhoto();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.showNextPhoto();
                    break;
                case 'Escape':
                    e.preventDefault();
                    this.hidePhotoViewer();
                    break;
            }
        } else if (e.key === 'Escape') {
            // Close any open modals
            const modals = document.querySelectorAll('.modal');
            modals.forEach(modal => {
                if (modal.style.display === 'block') {
                    modal.style.display = 'none';
                    modal.setAttribute('aria-hidden', 'true');
                }
            });
        }
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PhotoAlbumOrganizer();
});