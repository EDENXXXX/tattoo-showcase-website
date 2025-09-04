const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const fs = require('fs');
const cron = require('node-cron');
const TattooScraper = require('./services/scraper');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 创建上传目录
const uploadDir = 'public/uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// 文件上传配置
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// 数据库初始化
const db = new sqlite3.Database('database/tattoo_website.db');

// 初始化数据库（如果不存在）
if (!fs.existsSync('database/tattoo_website.db')) {
    console.log('初始化数据库...');
    require('./database/init.js');
}

// 创建图片目录
const imagesDir = 'public/images';
const thumbnailsDir = 'public/images/thumbnails';
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}
if (!fs.existsSync(thumbnailsDir)) {
    fs.mkdirSync(thumbnailsDir, { recursive: true });
}

// API 路由

// 获取所有刺青作品
app.get('/api/tattoos', (req, res) => {
    const { category, lang = 'en' } = req.query;
    let query = `
        SELECT a.*, c.name_en as category_name_en, c.name_es as category_name_es, 
               au.username, au.platform, au.display_name
        FROM artworks a 
        LEFT JOIN categories c ON a.category_id = c.id 
        LEFT JOIN authors au ON a.author_id = au.id
        WHERE a.is_active = 1
    `;
    let params = [];

    if (category && category !== 'all') {
        query += ' AND a.category_id = ?';
        params.push(category);
    }

    query += ' ORDER BY a.created_at DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 获取单个刺青作品
app.get('/api/tattoos/:id', (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT a.*, c.name_en as category_name_en, c.name_es as category_name_es,
               au.username, au.platform, au.display_name, au.profile_url
        FROM artworks a 
        LEFT JOIN categories c ON a.category_id = c.id 
        LEFT JOIN authors au ON a.author_id = au.id
        WHERE a.id = ? AND a.is_active = 1
    `;
    
    db.get(query, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Tattoo not found' });
            return;
        }
        res.json(row);
    });
});

// 获取评论
app.get('/api/tattoos/:id/comments', (req, res) => {
    const { id } = req.params;
    db.all('SELECT * FROM comments WHERE artwork_id = ? AND is_approved = 1 ORDER BY created_at DESC', [id], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 添加评论
app.post('/api/tattoos/:id/comments', (req, res) => {
    const { id } = req.params;
    const { name, email, comment, rating } = req.body;

    if (!name || !comment) {
        res.status(400).json({ error: 'Name and comment are required' });
        return;
    }

    db.run(
        'INSERT INTO comments (artwork_id, username, email, content, rating) VALUES (?, ?, ?, ?, ?)',
        [id, name, email, comment, rating || 5],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Comment added successfully' });
        }
    );
});

// 管理员路由 - 添加刺青作品
app.post('/api/admin/tattoos', upload.single('image'), (req, res) => {
    const { title_en, title_es, description_en, description_es, category } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!title_en || !title_es || !image_url) {
        res.status(400).json({ error: 'Title (both languages) and image are required' });
        return;
    }

    db.run(
        'INSERT INTO tattoos (title_en, title_es, description_en, description_es, image_url, category) VALUES (?, ?, ?, ?, ?, ?)',
        [title_en, title_es, description_en, description_es, image_url, category],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ id: this.lastID, message: 'Tattoo added successfully' });
        }
    );
});

// 管理员路由 - 更新刺青作品
app.put('/api/admin/tattoos/:id', upload.single('image'), (req, res) => {
    const { id } = req.params;
    const { title_en, title_es, description_en, description_es, category } = req.body;
    
    let query = 'UPDATE tattoos SET title_en = ?, title_es = ?, description_en = ?, description_es = ?, category = ?, updated_at = CURRENT_TIMESTAMP';
    let params = [title_en, title_es, description_en, description_es, category];

    if (req.file) {
        query += ', image_url = ?';
        params.push(`/uploads/${req.file.filename}`);
    }

    query += ' WHERE id = ?';
    params.push(id);

    db.run(query, params, function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Tattoo not found' });
            return;
        }
        res.json({ message: 'Tattoo updated successfully' });
    });
});

// 管理员路由 - 删除刺青作品
app.delete('/api/admin/tattoos/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM tattoos WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Tattoo not found' });
            return;
        }
        res.json({ message: 'Tattoo deleted successfully' });
    });
});

// 管理员路由 - 删除评论
app.delete('/api/admin/comments/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM comments WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Comment not found' });
            return;
        }
        res.json({ message: 'Comment deleted successfully' });
    });
});

// 获取所有评论（管理员用）
app.get('/api/admin/comments', (req, res) => {
    db.all('SELECT c.*, a.title as artwork_title FROM comments c LEFT JOIN artworks a ON c.artwork_id = a.id ORDER BY c.created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 抓取相关API
// 手动触发抓取
app.post('/api/admin/scrape', async (req, res) => {
    try {
        const { platform, hashtags } = req.body;
        const scraper = new TattooScraper();
        
        if (platform === 'instagram') {
            await scraper.scrapeInstagram(hashtags || ['tattoo', 'tattooart', 'ink']);
        } else if (platform === 'twitter') {
            await scraper.scrapeTwitter(hashtags || ['tattoo', 'tattooart', 'ink']);
        } else {
            // 抓取两个平台
            await scraper.scrapeInstagram(hashtags || ['tattoo', 'tattooart', 'ink']);
            await scraper.scrapeTwitter(hashtags || ['tattoo', 'tattooart', 'ink']);
        }
        
        scraper.close();
        res.json({ message: 'Scraping completed successfully' });
    } catch (error) {
        console.error('Scraping error:', error);
        res.status(500).json({ error: error.message });
    }
});

// 获取抓取日志
app.get('/api/admin/scraping-logs', (req, res) => {
    db.all('SELECT * FROM scraping_logs ORDER BY started_at DESC LIMIT 50', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 获取分类列表
app.get('/api/categories', (req, res) => {
    const { lang = 'en' } = req.query;
    db.all('SELECT * FROM categories ORDER BY id', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// 服务静态文件
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 错误处理中间件
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large' });
        }
    }
    res.status(500).json({ error: error.message });
});

// 定时抓取任务（每天凌晨2点执行）
cron.schedule('0 2 * * *', async () => {
    console.log('开始定时抓取任务...');
    try {
        const scraper = new TattooScraper();
        await scraper.scrapeInstagram(['tattoo', 'tattooart', 'ink', 'tattooartist']);
        await scraper.scrapeTwitter(['tattoo', 'tattooart', 'ink']);
        scraper.close();
        console.log('定时抓取任务完成');
    } catch (error) {
        console.error('定时抓取任务失败:', error);
    }
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`刺青展示网站服务器运行在端口 ${PORT}`);
    console.log(`访问地址: http://localhost:${PORT}`);
    console.log(`管理后台: http://localhost:${PORT}/admin`);
    console.log('定时抓取任务已启动（每天凌晨2点）');
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('数据库连接已关闭');
        process.exit(0);
    });
});
