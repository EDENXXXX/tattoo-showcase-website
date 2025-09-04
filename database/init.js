const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// 确保数据库目录存在
const dbDir = path.join(__dirname);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// 创建数据库连接
const db = new sqlite3.Database(path.join(__dirname, 'tattoo_website.db'));

// 读取SQL模式文件
const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

// 执行SQL模式
db.exec(schema, (err) => {
    if (err) {
        console.error('数据库初始化错误:', err.message);
    } else {
        console.log('数据库初始化成功！');
        console.log('已创建以下表:');
        console.log('- categories (分类表)');
        console.log('- authors (作者表)');
        console.log('- artworks (作品表)');
        console.log('- comments (评论表)');
        console.log('- scraping_logs (抓取日志表)');
        console.log('- 已插入默认分类数据');
    }
});

// 关闭数据库连接
db.close((err) => {
    if (err) {
        console.error('关闭数据库连接时出错:', err.message);
    } else {
        console.log('数据库连接已关闭');
    }
});

module.exports = { db };

