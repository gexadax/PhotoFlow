import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

class PhotoAlbumDatabase {
  constructor(dbPath = 'photo_albums.db') {
    this.db = new Database(dbPath);
    this.initializeDatabase();
  }

  initializeDatabase() {
    // Create albums table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS albums (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // Create photos table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        album_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size INTEGER,
        mime_type TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (album_id) REFERENCES albums (id) ON DELETE CASCADE
      )
    `);

    // Create indexes for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_photos_album_id ON photos (album_id);
      CREATE INDEX IF NOT EXISTS idx_albums_date ON albums (date);
      CREATE INDEX IF NOT EXISTS idx_albums_sort_order ON albums (sort_order);
    `);
  }

  // Album operations
  createAlbum(name, date) {
    const stmt = this.db.prepare('INSERT INTO albums (name, date) VALUES (?, ?)');
    const result = stmt.run(name, date);
    return result.lastInsertRowid;
  }

  getAllAlbums() {
    const stmt = this.db.prepare('SELECT * FROM albums ORDER BY date DESC, sort_order ASC');
    return stmt.all();
  }

  getAlbumById(id) {
    const stmt = this.db.prepare('SELECT * FROM albums WHERE id = ?');
    return stmt.get(id);
  }

  updateAlbumSortOrder(albumId, sortOrder) {
    const stmt = this.db.prepare('UPDATE albums SET sort_order = ? WHERE id = ?');
    return stmt.run(sortOrder, albumId);
  }

  deleteAlbum(id) {
    const stmt = this.db.prepare('DELETE FROM albums WHERE id = ?');
    return stmt.run(id);
  }

  // Photo operations
  addPhoto(albumId, filename, originalName, filePath, fileSize, mimeType) {
    const stmt = this.db.prepare(`
      INSERT INTO photos (album_id, filename, original_name, file_path, file_size, mime_type)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(albumId, filename, originalName, filePath, fileSize, mimeType);
    return result.lastInsertRowid;
  }

  getPhotosByAlbum(albumId) {
    const stmt = this.db.prepare('SELECT * FROM photos WHERE album_id = ? ORDER BY created_at ASC');
    return stmt.all(albumId);
  }

  getPhotoById(id) {
    const stmt = this.db.prepare('SELECT * FROM photos WHERE id = ?');
    return stmt.get(id);
  }

  deletePhoto(id) {
    const stmt = this.db.prepare('DELETE FROM photos WHERE id = ?');
    return stmt.run(id);
  }

  getAlbumWithPhotos(albumId) {
    const album = this.getAlbumById(albumId);
    if (album) {
      album.photos = this.getPhotosByAlbum(albumId);
    }
    return album;
  }

  // Get album preview photos (first 4 photos for thumbnail display)
  getAlbumPreviewPhotos(albumId, limit = 4) {
    const stmt = this.db.prepare(`
      SELECT * FROM photos 
      WHERE album_id = ? 
      ORDER BY created_at ASC 
      LIMIT ?
    `);
    return stmt.all(albumId, limit);
  }

  // Close database connection
  close() {
    this.db.close();
  }
}

export default PhotoAlbumDatabase;