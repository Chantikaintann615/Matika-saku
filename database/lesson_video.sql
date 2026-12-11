-- Run this statement in phpMyAdmin after selecting the matika_saku database.
-- It adds video-upload storage without dropping or changing existing data.
CREATE TABLE IF NOT EXISTS lesson_video (
  lesson_id VARCHAR(100) NOT NULL PRIMARY KEY,
  mime_type VARCHAR(80) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  video_data LONGBLOB NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
