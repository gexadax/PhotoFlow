import PhotoAlbumDatabase from './database.js';
import FileManager from './fileManager.js';

class PhotoAlbumOrganizer {
    constructor() {
        this.db = new PhotoAlbumDatabase();
        this.fileManager = new FileManager();
        this.currentAlbum = null;
        this.draggedElement = null;
        this.currentPhotoIndex = 0;
        this.currentAlbumPhotos = [];
        this.initializeEventListeners();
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

    async renderAlbums() {
        const albumsGrid = document.getElementById('albumsGrid');
        const albums = this.db.getAllAlbums();
        
        albumsGrid.innerHTML = '';
        
        if (albums.length === 0) {
            albumsGrid.innerHTML = '<p class="no-albums">No albums yet. Create your first album to get started!</p>';
            return;
        }
        
        for (const album of albums) {
            const previewPhotos = this.db.getAlbumPreviewPhotos(album.id);
            const photoCount = this.db.getPhotosByAlbum(album.id).length;
            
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
                if (i < previewPhotos.length) {
                    const photo = previewPhotos[i];
                    previewHTML += `<img src="${this.fileManager.getPhotoUrl(photo.file_path)}" alt="Preview photo ${i + 1}" class="preview-img" loading="lazy">`;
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
                    <p class="photo-count">${photoCount} photo${photoCount !== 1 ? 's' : ''}</p>
                    <button class="delete-album-btn" data-album-id="${album.id}" aria-label="Delete album ${album.name}">Delete</button>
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
                this.deleteAlbum(album.id, album.name, photoCount);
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
            alert('Please fill in all fields');
            return;
        }
        
        try {
            this.db.createAlbum(name, date);
            this.hideCreateAlbumModal();
            await this.renderAlbums();
        } catch (error) {
            console.error('Error creating album:', error);
            alert('Error creating album. Please try again.');
        }
    }

    async openAlbum(albumId) {
        this.currentAlbum = this.db.getAlbumWithPhotos(albumId);
        
        if (!this.currentAlbum) {
            alert('Album not found');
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
            photosGrid.innerHTML = '<p class="no-photos">No photos in this album yet. Click "Add Photos" to upload some!</p>';
            return;
        }
        
        photos.forEach((photo, index) => {
            const photoElement = document.createElement('div');
            photoElement.className = 'photo-tile';
            photoElement.setAttribute('role', 'gridcell');
            photoElement.setAttribute('tabindex', '0');
            photoElement.setAttribute('aria-label', `Photo: ${photo.original_name}`);
            
            photoElement.innerHTML = `
                <img src="${this.fileManager.getPhotoUrl(photo.file_path)}" alt="${this.escapeHtml(photo.original_name)}" loading="lazy">
                <button class="delete-photo-btn" data-photo-id="${photo.id}" aria-label="Delete photo ${photo.original_name}">×</button>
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
                this.deletePhoto(photo.id, photo.file_path, photo.original_name);
            });
            
            photosGrid.appendChild(photoElement);
        });
    }

    async handlePhotoUpload(e) {
        const files = Array.from(e.target.files);
        
        if (files.length === 0) return;
        
        if (!this.currentAlbum) {
            alert('No album selected');
            return;
        }
        
        try {
            for (const file of files) {
                if (!file.type.startsWith('image/')) {
                    console.warn(`Skipping non-image file: ${file.name}`);
                    continue;
                }
                
                const photoData = await this.fileManager.savePhoto(file, this.currentAlbum.id);
                this.db.addPhoto(
                    this.currentAlbum.id,
                    photoData.filename,
                    photoData.originalName,
                    photoData.filePath,
                    photoData.fileSize,
                    photoData.mimeType
                );
            }
            
            // Refresh the album view
            this.currentAlbum = this.db.getAlbumWithPhotos(this.currentAlbum.id);
            this.renderPhotos(this.currentAlbum.photos);
            
            // Also refresh the main albums view to update photo counts
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error uploading photos:', error);
            alert('Error uploading photos. Please try again.');
        }
        
        e.target.value = '';
    }

    async deletePhoto(photoId, filePath, photoName) {
        if (!confirm(`Are you sure you want to delete "${photoName}"?`)) {
            return;
        }
        
        try {
            this.db.deletePhoto(photoId);
            this.fileManager.deletePhoto(filePath);
            
            // Refresh the album view
            if (this.currentAlbum) {
                this.currentAlbum = this.db.getAlbumWithPhotos(this.currentAlbum.id);
                this.renderPhotos(this.currentAlbum.photos);
            }
            
            // Also refresh the main albums view
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error deleting photo:', error);
            alert('Error deleting photo. Please try again.');
        }
    }

    async deleteAlbum(albumId, albumName, photoCount) {
        const confirmMessage = photoCount > 0 
            ? `Are you sure you want to delete "${albumName}" and its ${photoCount} photo${photoCount !== 1 ? 's' : ''}? This action cannot be undone.`
            : `Are you sure you want to delete "${albumName}"?`;
            
        if (!confirm(confirmMessage)) {
            return;
        }
        
        try {
            // Get all photos to delete their files
            const photos = this.db.getPhotosByAlbum(albumId);
            
            // Delete album from database (photos will be deleted via CASCADE)
            this.db.deleteAlbum(albumId);
            
            // Delete all photo files
            photos.forEach(photo => {
                this.fileManager.deletePhoto(photo.file_path);
            });
            
            // Delete album directory
            this.fileManager.deleteAlbumDirectory(albumId);
            
            // Close album view if this album was being viewed
            if (this.currentAlbum && this.currentAlbum.id === albumId) {
                this.hideAlbumViewModal();
            }
            
            // Refresh albums view
            await this.renderAlbums();
            
        } catch (error) {
            console.error('Error deleting album:', error);
            alert('Error deleting album. Please try again.');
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
        
        img.src = this.fileManager.getPhotoUrl(photo.file_path);
        img.alt = photo.original_name;
        photoName.textContent = photo.original_name;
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
        albumElements.forEach((element, index) => {
            const albumId = parseInt(element.dataset.albumId);
            this.db.updateAlbumSortOrder(albumId, index);
        });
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