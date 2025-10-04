import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

class FileManager {
  constructor(photosDir = 'photos') {
    this.photosDir = photosDir;
    this.ensurePhotosDirectory();
  }

  ensurePhotosDirectory() {
    if (!fs.existsSync(this.photosDir)) {
      fs.mkdirSync(this.photosDir, { recursive: true });
    }
  }

  async savePhoto(file, albumId) {
    // Generate unique filename
    const fileExtension = path.extname(file.name);
    const uniqueFilename = `${uuidv4()}${fileExtension}`;
    const albumDir = path.join(this.photosDir, `album_${albumId}`);
    
    // Create album directory if it doesn't exist
    if (!fs.existsSync(albumDir)) {
      fs.mkdirSync(albumDir, { recursive: true });
    }

    const filePath = path.join(albumDir, uniqueFilename);
    
    // Save file
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    return {
      filename: uniqueFilename,
      originalName: file.name,
      filePath: filePath,
      fileSize: file.size,
      mimeType: file.type
    };
  }

  deletePhoto(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting photo:', error);
      return false;
    }
  }

  deleteAlbumDirectory(albumId) {
    const albumDir = path.join(this.photosDir, `album_${albumId}`);
    try {
      if (fs.existsSync(albumDir)) {
        fs.rmSync(albumDir, { recursive: true, force: true });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting album directory:', error);
      return false;
    }
  }

  getPhotoUrl(filePath) {
    // For development, we'll serve files directly
    // In production, you might want to use a proper file serving solution
    return `file://${path.resolve(filePath)}`;
  }

  photoExists(filePath) {
    return fs.existsSync(filePath);
  }
}

export default FileManager;