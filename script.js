class PhotoAlbumOrganizer {
    constructor() {
        this.albums = this.loadAlbumsFromStorage();
        this.currentAlbum = null;
        this.draggedElement = null;
        this.currentPhotoIndex = 0;
        this.initializeEventListeners();
        this.renderAlbums();
    }

    initializeEventListeners() {
        // Modal controls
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
        
        // Global keyboard navigation
        document.addEventListener('keydown', (e) => {
            // Photo viewer navigation
            if (photoViewerModal.style.display === 'block') {
                if (e.key === 'Escape') {
                    this.hidePhotoViewer();
                } else if (e.key === 'ArrowLeft') {
                    this.showPreviousPhoto();
                } else if (e.key === 'ArrowRight') {
                    this.showNextPhoto();
                }
                return;
            }
            
            // Modal escape key handling
            if (e.key === 'Escape') {
                if (createAlbumModal.style.display === 'block') {
                    this.hideCreateAlbumModal();
                } else if (albumViewModal.style.display === 'block') {
                    this.hideAlbumViewModal();
                }
            }
        });
    }

    showCreateAlbumModal() {
        const modal = document.getElementById('createAlbumModal');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Focus management for accessibility
        setTimeout(() => {
            document.getElementById('albumName').focus();
        }, 100);
        
        // Set default date to today
        document.getElementById('albumDate').value = new Date().toISOString().split('T')[0];
        
        // Trap focus within modal
        this.trapFocus(modal);
    }

    hideCreateAlbumModal() {
        const modal = document.getElementById('createAlbumModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        document.getElementById('createAlbumForm').reset();
        
        // Return focus to the create album button
        document.getElementById('createAlbumBtn').focus();
    }

    showAlbumViewModal(albumId) {
        const album = this.albums.find(a => a.id === albumId);
        if (!album) return;

        this.currentAlbum = album;
        const modal = document.getElementById('albumViewModal');
        document.getElementById('albumTitle').textContent = album.name;
        document.getElementById('albumDateDisplay').textContent = this.formatDate(album.date);
        
        this.renderPhotos();
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Focus management
        setTimeout(() => {
            const firstFocusableElement = modal.querySelector('button, [tabindex="0"]');
            if (firstFocusableElement) {
                firstFocusableElement.focus();
            }
        }, 100);
        
        this.trapFocus(modal);
    }

    hideAlbumViewModal() {
        const modal = document.getElementById('albumViewModal');
        const currentAlbumId = this.currentAlbum?.id;
        
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        document.getElementById('photosGrid').innerHTML = '';
        this.currentAlbum = null;
        
        // Return focus to the album that was opened
        if (currentAlbumId) {
            const albumCard = document.querySelector(`[data-album-id="${currentAlbumId}"]`);
            if (albumCard) {
                albumCard.focus();
            }
        }
    }

    handleCreateAlbum(e) {
        e.preventDefault();
        const name = document.getElementById('albumName').value.trim();
        const date = document.getElementById('albumDate').value;

        if (!name || !date) {
            alert('Please fill in all fields');
            return;
        }

        const newAlbum = {
            id: this.generateId(),
            name,
            date,
            photos: [],
            createdAt: new Date().toISOString()
        };

        this.albums.push(newAlbum);
        this.sortAlbumsByDate();
        this.saveAlbumsToStorage();
        this.renderAlbums();
        this.hideCreateAlbumModal();
    }

    handlePhotoUpload(e) {
        const files = Array.from(e.target.files);
        if (!files.length || !this.currentAlbum) return;

        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const photo = {
                        id: this.generateId(),
                        name: file.name,
                        src: event.target.result,
                        uploadedAt: new Date().toISOString()
                    };

                    this.currentAlbum.photos.push(photo);
                    this.saveAlbumsToStorage();
                    this.renderPhotos();
                    this.renderAlbums(); // Update album preview
                };
                reader.readAsDataURL(file);
            }
        });

        // Clear the file input
        e.target.value = '';
    }

    deletePhoto(photoId) {
        if (!this.currentAlbum) return;

        const photoIndex = this.currentAlbum.photos.findIndex(p => p.id === photoId);
        if (photoIndex > -1) {
            this.currentAlbum.photos.splice(photoIndex, 1);
            this.saveAlbumsToStorage();
            this.renderPhotos();
            this.renderAlbums(); // Update album preview
        }
    }

    deleteAlbum(albumId) {
        const album = this.albums.find(a => a.id === albumId);
        if (!album) return;

        const confirmMessage = `Are you sure you want to delete the album "${album.name}"? This will permanently delete all ${album.photos.length} photos in this album.`;
        
        if (confirm(confirmMessage)) {
            const albumIndex = this.albums.findIndex(a => a.id === albumId);
            if (albumIndex > -1) {
                this.albums.splice(albumIndex, 1);
                this.saveAlbumsToStorage();
                this.renderAlbums();
                
                // Close album view modal if this album was being viewed
                if (this.currentAlbum && this.currentAlbum.id === albumId) {
                    this.hideAlbumViewModal();
                }
            }
        }
    }

    showPhotoViewer(photoId) {
        if (!this.currentAlbum) return;
        
        const photoIndex = this.currentAlbum.photos.findIndex(p => p.id === photoId);
        if (photoIndex === -1) return;
        
        this.currentPhotoIndex = photoIndex;
        this.updatePhotoViewer();
        
        const modal = document.getElementById('photoViewerModal');
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Focus management
        setTimeout(() => {
            const closeBtn = document.getElementById('closePhotoViewerBtn');
            closeBtn.focus();
        }, 100);
        
        this.trapFocus(modal);
    }

    hidePhotoViewer() {
        const modal = document.getElementById('photoViewerModal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restore scrolling
    }

    showPreviousPhoto() {
        if (!this.currentAlbum || this.currentAlbum.photos.length === 0) return;
        
        this.currentPhotoIndex = (this.currentPhotoIndex - 1 + this.currentAlbum.photos.length) % this.currentAlbum.photos.length;
        this.updatePhotoViewer();
    }

    showNextPhoto() {
        if (!this.currentAlbum || this.currentAlbum.photos.length === 0) return;
        
        this.currentPhotoIndex = (this.currentPhotoIndex + 1) % this.currentAlbum.photos.length;
        this.updatePhotoViewer();
    }

    updatePhotoViewer() {
        if (!this.currentAlbum || this.currentAlbum.photos.length === 0) return;
        
        const photo = this.currentAlbum.photos[this.currentPhotoIndex];
        const fullscreenPhoto = document.getElementById('fullscreenPhoto');
        const photoName = document.getElementById('photoName');
        const photoIndex = document.getElementById('photoIndex');
        
        fullscreenPhoto.src = photo.src;
        fullscreenPhoto.alt = photo.name;
        photoName.textContent = photo.name;
        photoIndex.textContent = `${this.currentPhotoIndex + 1} of ${this.currentAlbum.photos.length}`;
        
        // Show/hide navigation buttons based on whether there are multiple photos
        const prevBtn = document.getElementById('prevPhotoBtn');
        const nextBtn = document.getElementById('nextPhotoBtn');
        const showNavButtons = this.currentAlbum.photos.length > 1;
        
        prevBtn.style.display = showNavButtons ? 'block' : 'none';
        nextBtn.style.display = showNavButtons ? 'block' : 'none';
    }

    renderAlbums() {
        const albumsGrid = document.getElementById('albumsGrid');
        albumsGrid.innerHTML = '';

        this.albums.forEach((album, index) => {
            const albumCard = this.createAlbumCard(album, index);
            albumsGrid.appendChild(albumCard);
        });
    }

    createAlbumCard(album, index) {
        const card = document.createElement('div');
        card.className = 'album-card';
        card.draggable = true;
        card.dataset.albumId = album.id;
        card.dataset.index = index;
        card.tabIndex = 0;
        card.role = 'gridcell';
        card.setAttribute('aria-label', `Album: ${album.name}, ${this.formatDate(album.date)}, ${album.photos.length} photos`);

        // Drag and drop event listeners
        card.addEventListener('dragstart', (e) => this.handleDragStart(e, card));
        card.addEventListener('dragend', (e) => this.handleDragEnd(e));
        card.addEventListener('dragover', (e) => this.handleDragOver(e));
        card.addEventListener('drop', (e) => this.handleDrop(e, index));
        card.addEventListener('dragenter', (e) => this.handleDragEnter(e));
        card.addEventListener('dragleave', (e) => this.handleDragLeave(e));

        // Click and keyboard interaction to view album
        const openAlbum = (e) => {
            if (!card.classList.contains('dragging')) {
                this.showAlbumViewModal(album.id);
            }
        };
        
        card.addEventListener('click', openAlbum);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openAlbum(e);
            }
        });

        const preview = this.createAlbumPreview(album);
        const info = document.createElement('div');
        info.className = 'album-info';
        
        info.innerHTML = `
            <h3>${this.escapeHtml(album.name)}</h3>
            <div class="album-date">${this.formatDate(album.date)}</div>
            <div class="photo-count">${album.photos.length} ${album.photos.length === 1 ? 'photo' : 'photos'}</div>
            <button class="delete-album-btn" onclick="event.stopPropagation(); albumOrganizer.deleteAlbum('${album.id}')" title="Delete Album">
                <span aria-hidden="true">&times;</span>
                <span class="sr-only">Delete album</span>
            </button>
        `;

        card.appendChild(preview);
        card.appendChild(info);

        return card;
    }

    createAlbumPreview(album) {
        const preview = document.createElement('div');
        preview.className = 'album-preview';

        if (album.photos.length === 0) {
            preview.innerHTML = '<div class="no-photos">No photos yet</div>';
        } else {
            preview.classList.add('has-photos');
            const maxPhotos = Math.min(4, album.photos.length);
            
            for (let i = 0; i < maxPhotos; i++) {
                const img = document.createElement('img');
                img.src = album.photos[i].src;
                img.alt = album.photos[i].name;
                preview.appendChild(img);
            }
        }

        return preview;
    }

    renderPhotos() {
        const photosGrid = document.getElementById('photosGrid');
        photosGrid.innerHTML = '';

        if (!this.currentAlbum || this.currentAlbum.photos.length === 0) {
            photosGrid.innerHTML = '<div class="no-photos" style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #6c757d;">No photos in this album yet. Click "Add Photos" to get started!</div>';
            return;
        }

        this.currentAlbum.photos.forEach(photo => {
            const photoTile = this.createPhotoTile(photo);
            photosGrid.appendChild(photoTile);
        });
    }

    createPhotoTile(photo) {
        const tile = document.createElement('div');
        tile.className = 'photo-tile';
        tile.tabIndex = 0;
        tile.role = 'gridcell';
        tile.setAttribute('aria-label', `Photo: ${photo.name}. Click to view fullscreen`);

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.name;
        img.role = 'presentation';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '&times;';
        deleteBtn.setAttribute('aria-label', `Delete photo: ${photo.name}`);
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this photo?')) {
                this.deletePhoto(photo.id);
            }
        });

        // Add click and keyboard handler to view photo in fullscreen
        const viewPhoto = () => {
            this.showPhotoViewer(photo.id);
        };
        
        tile.addEventListener('click', viewPhoto);
        tile.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                viewPhoto();
            }
        });

        tile.appendChild(img);
        tile.appendChild(deleteBtn);

        return tile;
    }

    // Drag and Drop functionality
    handleDragStart(e, card) {
        this.draggedElement = card;
        card.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', card.outerHTML);
    }

    handleDragEnd(e) {
        e.target.classList.remove('dragging');
        this.clearDragStyles();
        this.draggedElement = null;
    }

    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }

    handleDragEnter(e) {
        e.preventDefault();
        if (e.target.classList.contains('album-card') && e.target !== this.draggedElement) {
            e.target.classList.add('drag-over');
        }
    }

    handleDragLeave(e) {
        if (e.target.classList.contains('album-card')) {
            e.target.classList.remove('drag-over');
        }
    }

    handleDrop(e, targetIndex) {
        e.preventDefault();
        
        if (!this.draggedElement) return;

        const draggedIndex = parseInt(this.draggedElement.dataset.index);
        
        if (draggedIndex !== targetIndex) {
            // Reorder albums array
            const draggedAlbum = this.albums.splice(draggedIndex, 1)[0];
            this.albums.splice(targetIndex, 0, draggedAlbum);
            
            this.saveAlbumsToStorage();
            this.renderAlbums();
        }

        this.clearDragStyles();
    }

    clearDragStyles() {
        document.querySelectorAll('.album-card').forEach(card => {
            card.classList.remove('drag-over');
        });
    }

    sortAlbumsByDate() {
        this.albums.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Local Storage functionality
    saveAlbumsToStorage() {
        try {
            localStorage.setItem('photoAlbums', JSON.stringify(this.albums));
        } catch (error) {
            console.error('Failed to save albums to localStorage:', error);
        }
    }

    loadAlbumsFromStorage() {
        try {
            const stored = localStorage.getItem('photoAlbums');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Failed to load albums from localStorage:', error);
            return [];
        }
    }

    // Accessibility helper: trap focus within modal
    trapFocus(modal) {
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;
        
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        const trapFocusHandler = (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            }
        };

        modal.addEventListener('keydown', trapFocusHandler);
        
        // Store the handler so we can remove it later
        if (!modal.focusTrapHandler) {
            modal.focusTrapHandler = trapFocusHandler;
        }
    }
}

// Initialize the application when the DOM is loaded
let albumOrganizer;
document.addEventListener('DOMContentLoaded', () => {
    albumOrganizer = new PhotoAlbumOrganizer();
});