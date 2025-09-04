-- 刺青网站数据库结构
-- 支持分类、作者信息和图片抓取

-- 创建分类表
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_en TEXT NOT NULL,
    name_es TEXT NOT NULL,
    name_zh TEXT NOT NULL,
    description_en TEXT,
    description_es TEXT,
    description_zh TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建作者表
CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL,
    platform TEXT NOT NULL, -- 'instagram' 或 'twitter'
    profile_url TEXT,
    display_name TEXT,
    bio TEXT,
    follower_count INTEGER DEFAULT 0,
    verified BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 创建刺青作品表
CREATE TABLE IF NOT EXISTS artworks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    thumbnail_url TEXT,
    category_id INTEGER,
    author_id INTEGER,
    source_url TEXT, -- 原始帖子链接
    platform TEXT NOT NULL, -- 'instagram' 或 'twitter'
    post_id TEXT, -- 平台上的帖子ID
    likes_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0,
    tags TEXT, -- JSON格式存储标签
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories (id),
    FOREIGN KEY (author_id) REFERENCES authors (id)
);

-- 创建评论表
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    artwork_id INTEGER NOT NULL,
    username TEXT NOT NULL,
    email TEXT,
    content TEXT NOT NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    is_approved BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (artwork_id) REFERENCES artworks (id)
);

-- 创建抓取日志表
CREATE TABLE IF NOT EXISTS scraping_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    hashtag TEXT,
    username TEXT,
    posts_found INTEGER DEFAULT 0,
    posts_added INTEGER DEFAULT 0,
    posts_skipped INTEGER DEFAULT 0,
    error_message TEXT,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
);

-- 插入默认分类
INSERT OR IGNORE INTO categories (name_en, name_es, name_zh, description_en, description_es, description_zh) VALUES
('Dark/Gothic', 'Oscuro/Gótico', '暗黑/哥特', 'Dark and gothic style tattoos with mysterious themes', 'Tatuajes de estilo oscuro y gótico con temas misteriosos', '暗黑和哥特风格的刺青，带有神秘主题'),
('Metal/Rock', 'Metal/Rock', '金属/摇滚', 'Heavy metal and rock inspired tattoo designs', 'Diseños de tatuajes inspirados en heavy metal y rock', '重金属和摇滚风格的刺青设计'),
('Anime/Manga', 'Anime/Manga', '动漫/漫画', 'Anime and manga character tattoos', 'Tatuajes de personajes de anime y manga', '动漫和漫画角色刺青'),
('Artistic', 'Artístico', '艺术', 'Artistic and creative tattoo designs', 'Diseños de tatuajes artísticos y creativos', '艺术性和创意性的刺青设计'),
('Realistic', 'Realista', '写实照片', 'Photorealistic and realistic tattoo styles', 'Estilos de tatuajes fotorrealistas y realistas', '照片写实和现实主义刺青风格'),
('Typography', 'Tipografía', '文字', 'Text and typography based tattoos', 'Tatuajes basados en texto y tipografía', '基于文字和字体的刺青'),
('Traditional', 'Tradicional', '传统', 'Traditional tattoo styles and designs', 'Estilos y diseños de tatuajes tradicionales', '传统刺青风格和设计'),
('Minimalist', 'Minimalista', '极简', 'Simple and minimalist tattoo designs', 'Diseños de tatuajes simples y minimalistas', '简单和极简的刺青设计');

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_artworks_category ON artworks(category_id);
CREATE INDEX IF NOT EXISTS idx_artworks_author ON artworks(author_id);
CREATE INDEX IF NOT EXISTS idx_artworks_platform ON artworks(platform);
CREATE INDEX IF NOT EXISTS idx_artworks_featured ON artworks(is_featured);
CREATE INDEX IF NOT EXISTS idx_comments_artwork ON comments(artwork_id);
CREATE INDEX IF NOT EXISTS idx_authors_platform ON authors(platform);

