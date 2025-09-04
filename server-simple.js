const express = require('express');
const multer = require('multer');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
const fs = require('fs');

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

// 数据文件路径
const dataFile = 'data.json';

// 初始化数据文件
function initDataFile() {
    if (!fs.existsSync(dataFile)) {
        const initialData = {
            tattoos: [],
            comments: [],
            categories: [
                { id: 1, name_en: 'Dark/Gothic', name_es: 'Oscuro/Gótico', name_zh: '暗黑/哥特' },
                { id: 2, name_en: 'Metal/Rock', name_es: 'Metal/Rock', name_zh: '金属/摇滚' },
                { id: 3, name_en: 'Anime/Manga', name_es: 'Anime/Manga', name_zh: '动漫/漫画' },
                { id: 4, name_en: 'Artistic', name_es: 'Artístico', name_zh: '艺术' },
                { id: 5, name_en: 'Realistic', name_es: 'Realista', name_zh: '写实照片' },
                { id: 6, name_en: 'Typography', name_es: 'Tipografía', name_zh: '文字' },
                { id: 7, name_en: 'Traditional', name_es: 'Tradicional', name_zh: '传统' },
                { id: 8, name_en: 'Minimalist', name_es: 'Minimalista', name_zh: '极简' }
            ],
            nextId: 1
        };
        fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
    }
}

// 读取数据
function readData() {
    try {
        const data = fs.readFileSync(dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading data file:', error);
        return { tattoos: [], comments: [], categories: [], nextId: 1 };
    }
}

// 写入数据
function writeData(data) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing data file:', error);
        return false;
    }
}

// 初始化数据文件
initDataFile();

// API 路由

// 获取所有刺青作品
app.get('/api/tattoos', (req, res) => {
    const { category, lang = 'en' } = req.query;
    const data = readData();
    
    let tattoos = data.tattoos.filter(tattoo => tattoo.is_active !== false);
    
    if (category && category !== 'all') {
        tattoos = tattoos.filter(tattoo => tattoo.category_id == category);
    }
    
    // 按创建时间倒序排列
    tattoos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    res.json(tattoos);
});

// 获取单个刺青作品
app.get('/api/tattoos/:id', (req, res) => {
    const { id } = req.params;
    const data = readData();
    
    const tattoo = data.tattoos.find(t => t.id == id && t.is_active !== false);
    
    if (!tattoo) {
        res.status(404).json({ error: 'Tattoo not found' });
        return;
    }
    
    res.json(tattoo);
});

// 获取评论
app.get('/api/tattoos/:id/comments', (req, res) => {
    const { id } = req.params;
    const data = readData();
    
    const comments = data.comments.filter(comment => 
        comment.artwork_id == id && comment.is_approved !== false
    );
    
    // 按创建时间倒序排列
    comments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    res.json(comments);
});

// 添加评论
app.post('/api/tattoos/:id/comments', (req, res) => {
    const { id } = req.params;
    const { name, email, comment, rating } = req.body;
    
    if (!name || !comment) {
        res.status(400).json({ error: 'Name and comment are required' });
        return;
    }
    
    const data = readData();
    
    const newComment = {
        id: data.nextId++,
        artwork_id: parseInt(id),
        username: name,
        email: email || '',
        content: comment,
        rating: rating || 5,
        is_approved: true,
        created_at: new Date().toISOString()
    };
    
    data.comments.push(newComment);
    
    if (writeData(data)) {
        res.json({ id: newComment.id, message: 'Comment added successfully' });
    } else {
        res.status(500).json({ error: 'Failed to save comment' });
    }
});

// 获取分类列表
app.get('/api/categories', (req, res) => {
    const data = readData();
    res.json(data.categories);
});

// 管理员路由 - 添加刺青作品
app.post('/api/admin/tattoos', upload.single('image'), (req, res) => {
    const { title_en, title_es, description_en, description_es, category } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    
    if (!title_en || !title_es || !image_url) {
        res.status(400).json({ error: 'Title (both languages) and image are required' });
        return;
    }
    
    const data = readData();
    
    const newTattoo = {
        id: data.nextId++,
        title_en,
        title_es,
        description_en: description_en || '',
        description_es: description_es || '',
        image_url,
        category_id: parseInt(category) || 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    
    data.tattoos.push(newTattoo);
    
    if (writeData(data)) {
        res.json({ id: newTattoo.id, message: 'Tattoo added successfully' });
    } else {
        res.status(500).json({ error: 'Failed to save tattoo' });
    }
});

// 管理员路由 - 更新刺青作品
app.put('/api/admin/tattoos/:id', upload.single('image'), (req, res) => {
    const { id } = req.params;
    const { title_en, title_es, description_en, description_es, category } = req.body;
    
    const data = readData();
    const tattooIndex = data.tattoos.findIndex(t => t.id == id);
    
    if (tattooIndex === -1) {
        res.status(404).json({ error: 'Tattoo not found' });
        return;
    }
    
    const tattoo = data.tattoos[tattooIndex];
    tattoo.title_en = title_en;
    tattoo.title_es = title_es;
    tattoo.description_en = description_en || '';
    tattoo.description_es = description_es || '';
    tattoo.category_id = parseInt(category) || tattoo.category_id;
    tattoo.updated_at = new Date().toISOString();
    
    if (req.file) {
        tattoo.image_url = `/uploads/${req.file.filename}`;
    }
    
    if (writeData(data)) {
        res.json({ message: 'Tattoo updated successfully' });
    } else {
        res.status(500).json({ error: 'Failed to update tattoo' });
    }
});

// 管理员路由 - 删除刺青作品
app.delete('/api/admin/tattoos/:id', (req, res) => {
    const { id } = req.params;
    const data = readData();
    
    const tattooIndex = data.tattoos.findIndex(t => t.id == id);
    
    if (tattooIndex === -1) {
        res.status(404).json({ error: 'Tattoo not found' });
        return;
    }
    
    data.tattoos.splice(tattooIndex, 1);
    
    if (writeData(data)) {
        res.json({ message: 'Tattoo deleted successfully' });
    } else {
        res.status(500).json({ error: 'Failed to delete tattoo' });
    }
});

// 管理员路由 - 删除评论
app.delete('/api/admin/comments/:id', (req, res) => {
    const { id } = req.params;
    const data = readData();
    
    const commentIndex = data.comments.findIndex(c => c.id == id);
    
    if (commentIndex === -1) {
        res.status(404).json({ error: 'Comment not found' });
        return;
    }
    
    data.comments.splice(commentIndex, 1);
    
    if (writeData(data)) {
        res.json({ message: 'Comment deleted successfully' });
    } else {
        res.status(500).json({ error: 'Failed to delete comment' });
    }
});

// 获取所有评论（管理员用）
app.get('/api/admin/comments', (req, res) => {
    const data = readData();
    
    const commentsWithTattoo = data.comments.map(comment => {
        const tattoo = data.tattoos.find(t => t.id === comment.artwork_id);
        return {
            ...comment,
            artwork_title: tattoo ? tattoo.title_en : 'Unknown'
        };
    });
    
    // 按创建时间倒序排列
    commentsWithTattoo.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    res.json(commentsWithTattoo);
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

// 启动服务器
app.listen(PORT, () => {
    console.log(`刺青展示网站服务器运行在端口 ${PORT}`);
    console.log(`访问地址: http://localhost:${PORT}`);
    console.log(`管理后台: http://localhost:${PORT}/admin`);
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    process.exit(0);
});