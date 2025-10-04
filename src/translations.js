export const translations = {
    en: {
        // Header
        appTitle: "Photo Album Organizer",
        createAlbumBtn: "Create New Album",
        
        // Album grid
        noAlbums: "No albums yet. Create your first album to get started!",
        photos: "photos",
        photo: "photo",
        
        // Create album modal
        createAlbumModalTitle: "Create New Album",
        albumNameLabel: "Album Name:",
        albumNameHelp: "Enter a descriptive name for your photo album",
        albumDateLabel: "Date:",
        albumDateHelp: "Choose the date this album represents",
        createAlbumSubmit: "Create Album",
        createAlbumSubmitHelp: "Creates the album and closes this dialog",
        cancel: "Cancel",
        
        // Album view modal
        addPhotosBtn: "Add Photos",
        photoUploadHelp: "Select one or more image files to add to this album",
        noPhotos: "No photos in this album yet. Click \"Add Photos\" to upload some!",
        
        // Photo viewer
        previousPhoto: "Previous photo",
        nextPhoto: "Next photo",
        closePhotoViewer: "Close photo viewer",
        
        // Delete confirmations
        deleteAlbumConfirm: "Are you sure you want to delete \"{name}\"?",
        deleteAlbumWithPhotosConfirm: "Are you sure you want to delete \"{name}\" and its {count} {photos}? This action cannot be undone.",
        deletePhotoConfirm: "Are you sure you want to delete \"{name}\"?",
        deleteAlbum: "Delete album {name}",
        deletePhoto: "Delete photo {name}",
        
        // Error messages
        fillAllFields: "Please fill in all fields",
        albumNotFound: "Album not found",
        noAlbumSelected: "No album selected",
        errorCreatingAlbum: "Error creating album. Please try again.",
        errorUploadingPhotos: "Error uploading photos. Please try again.",
        errorDeletingPhoto: "Error deleting photo. Please try again.",
        errorDeletingAlbum: "Error deleting album. Please try again.",
        
        // ARIA labels
        closeCreateAlbumDialog: "Close create album dialog",
        cancelAlbumCreation: "Cancel album creation",
        closeAlbumView: "Close album view",
        selectPhotosToUpload: "Select photos to upload",
        photoAlbums: "Photo albums",
        photosInAlbum: "Photos in album",
        fullscreenPhotoView: "Fullscreen photo view",
        
        // Language toggle
        switchToRussian: "Русский",
        switchToEnglish: "English"
    },
    ru: {
        // Header
        appTitle: "Организатор Фотоальбомов",
        createAlbumBtn: "Создать Новый Альбом",
        
        // Album grid
        noAlbums: "Альбомов пока нет. Создайте свой первый альбом для начала работы!",
        photos: "фото",
        photo: "фото",
        
        // Create album modal
        createAlbumModalTitle: "Создать Новый Альбом",
        albumNameLabel: "Название альбома:",
        albumNameHelp: "Введите описательное название для вашего фотоальбома",
        albumDateLabel: "Дата:",
        albumDateHelp: "Выберите дату, которую представляет этот альбом",
        createAlbumSubmit: "Создать Альбом",
        createAlbumSubmitHelp: "Создаёт альбом и закрывает это окно",
        cancel: "Отмена",
        
        // Album view modal
        addPhotosBtn: "Добавить Фото",
        photoUploadHelp: "Выберите один или несколько файлов изображений для добавления в этот альбом",
        noPhotos: "В этом альбоме пока нет фото. Нажмите \"Добавить Фото\" чтобы загрузить!",
        
        // Photo viewer
        previousPhoto: "Предыдущее фото",
        nextPhoto: "Следующее фото",
        closePhotoViewer: "Закрыть просмотр фото",
        
        // Delete confirmations
        deleteAlbumConfirm: "Вы уверены, что хотите удалить \"{name}\"?",
        deleteAlbumWithPhotosConfirm: "Вы уверены, что хотите удалить \"{name}\" и его {count} {photos}? Это действие нельзя отменить.",
        deletePhotoConfirm: "Вы уверены, что хотите удалить \"{name}\"?",
        deleteAlbum: "Удалить альбом {name}",
        deletePhoto: "Удалить фото {name}",
        
        // Error messages
        fillAllFields: "Пожалуйста, заполните все поля",
        albumNotFound: "Альбом не найден",
        noAlbumSelected: "Альбом не выбран",
        errorCreatingAlbum: "Ошибка создания альбома. Попробуйте снова.",
        errorUploadingPhotos: "Ошибка загрузки фото. Попробуйте снова.",
        errorDeletingPhoto: "Ошибка удаления фото. Попробуйте снова.",
        errorDeletingAlbum: "Ошибка удаления альбома. Попробуйте снова.",
        
        // ARIA labels
        closeCreateAlbumDialog: "Закрыть диалог создания альбома",
        cancelAlbumCreation: "Отменить создание альбома",
        closeAlbumView: "Закрыть просмотр альбома",
        selectPhotosToUpload: "Выбрать фото для загрузки",
        photoAlbums: "Фотоальбомы",
        photosInAlbum: "Фото в альбоме",
        fullscreenPhotoView: "Полноэкранный просмотр фото",
        
        // Language toggle
        switchToRussian: "Русский",
        switchToEnglish: "English"
    }
};

export class TranslationManager {
    constructor() {
        this.currentLanguage = this.loadLanguageFromStorage() || 'en';
    }
    
    loadLanguageFromStorage() {
        try {
            return localStorage.getItem('photoAlbumLanguage');
        } catch (error) {
            console.error('Error loading language from storage:', error);
            return null;
        }
    }
    
    saveLanguageToStorage(language) {
        try {
            localStorage.setItem('photoAlbumLanguage', language);
        } catch (error) {
            console.error('Error saving language to storage:', error);
        }
    }
    
    setLanguage(language) {
        if (translations[language]) {
            this.currentLanguage = language;
            this.saveLanguageToStorage(language);
            this.updatePageLanguage();
        }
    }
    
    t(key, params = {}) {
        let text = translations[this.currentLanguage][key] || translations['en'][key] || key;
        
        // Replace parameters in the text
        Object.keys(params).forEach(param => {
            text = text.replace(new RegExp(`\\{${param}\\}`, 'g'), params[param]);
        });
        
        return text;
    }
    
    updatePageLanguage() {
        // Update static text elements
        const elementsToTranslate = [
            { id: 'appTitle', key: 'appTitle' },
            { id: 'createAlbumBtn', key: 'createAlbumBtn' },
            { id: 'createAlbumModalTitle', key: 'createAlbumModalTitle' },
            { id: 'albumNameLabel', key: 'albumNameLabel' },
            { id: 'albumDateLabel', key: 'albumDateLabel' },
            { id: 'createAlbumSubmit', key: 'createAlbumSubmit' },
            { id: 'cancelBtn', key: 'cancel' },
            { id: 'uploadBtn', key: 'addPhotosBtn' }
        ];
        
        elementsToTranslate.forEach(({ id, key }) => {
            const element = document.getElementById(id);
            if (element) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = this.t(key);
                } else {
                    element.textContent = this.t(key);
                }
            }
        });
        
        // Update aria-labels
        this.updateAriaLabels();
        
        // Update language toggle button
        const langToggle = document.getElementById('languageToggle');
        if (langToggle) {
            langToggle.textContent = this.currentLanguage === 'en' ? this.t('switchToRussian') : this.t('switchToEnglish');
        }
    }
    
    updateAriaLabels() {
        const ariaUpdates = [
            { id: 'createAlbumBtn', attr: 'aria-label', key: 'createAlbumBtn' },
            { id: 'closeModalBtn', attr: 'aria-label', key: 'closeCreateAlbumDialog' },
            { id: 'cancelBtn', attr: 'aria-label', key: 'cancelAlbumCreation' },
            { id: 'closeAlbumViewBtn', attr: 'aria-label', key: 'closeAlbumView' },
            { id: 'uploadBtn', attr: 'aria-label', key: 'selectPhotosToUpload' },
            { id: 'albumsGrid', attr: 'aria-label', key: 'photoAlbums' },
            { id: 'photosGrid', attr: 'aria-label', key: 'photosInAlbum' },
            { id: 'closePhotoViewerBtn', attr: 'aria-label', key: 'closePhotoViewer' },
            { id: 'prevPhotoBtn', attr: 'aria-label', key: 'previousPhoto' },
            { id: 'nextPhotoBtn', attr: 'aria-label', key: 'nextPhoto' },
            { id: 'fullscreenPhoto', attr: 'alt', key: 'fullscreenPhotoView' }
        ];
        
        ariaUpdates.forEach(({ id, attr, key }) => {
            const element = document.getElementById(id);
            if (element) {
                element.setAttribute(attr, this.t(key));
            }
        });
        
        // Update help text
        const helpUpdates = [
            { id: 'albumNameHelp', key: 'albumNameHelp' },
            { id: 'albumDateHelp', key: 'albumDateHelp' },
            { id: 'createAlbumSubmitHelp', key: 'createAlbumSubmitHelp' },
            { id: 'photoUploadHelp', key: 'photoUploadHelp' }
        ];
        
        helpUpdates.forEach(({ id, key }) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = this.t(key);
            }
        });
    }
    
    getPhotoCountText(count) {
        if (this.currentLanguage === 'ru') {
            if (count === 1) return '1 фото';
            if (count >= 2 && count <= 4) return `${count} фото`;
            return `${count} фото`;
        } else {
            return count === 1 ? '1 photo' : `${count} photos`;
        }
    }
    
    getDeleteAlbumMessage(albumName, photoCount) {
        if (photoCount > 0) {
            const photosWord = this.currentLanguage === 'ru' ? 'фото' : (photoCount === 1 ? 'photo' : 'photos');
            return this.t('deleteAlbumWithPhotosConfirm', {
                name: albumName,
                count: photoCount,
                photos: photosWord
            });
        } else {
            return this.t('deleteAlbumConfirm', { name: albumName });
        }
    }
}