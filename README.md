# 刺青展示网站 (Tattoo Showcase Website)

一个现代化的刺青作品展示网站，支持多语言、响应式设计和内容抓取功能。

## 功能特性

- 🎨 **作品展示**: 展示各种风格的刺青作品
- 🌍 **多语言支持**: 支持英语、西班牙语和中文
- 📱 **响应式设计**: 完美适配手机和桌面设备
- 🕷️ **内容抓取**: 从Instagram和小红书自动抓取刺青内容
- 💬 **评论系统**: 用户可以对作品进行评论和评分
- 🏷️ **分类筛选**: 按风格分类浏览作品
- ⚙️ **管理后台**: 完整的内容管理系统

## 技术栈

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **后端**: Node.js, Express.js
- **数据存储**: JSON文件 (简化版)
- **抓取工具**: Axios, Cheerio
- **样式**: 自定义CSS，简约设计

## 安装和运行

### 1. 克隆项目
```bash
git clone https://github.com/yourusername/tattoo-showcase-website.git
cd tattoo-showcase-website
```

### 2. 安装依赖
```bash
npm install
```

### 3. 启动服务器
```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

### 4. 访问网站
- 前端网站: http://localhost:3000
- 管理后台: http://localhost:3000/admin

## 项目结构

```
tattoo-showcase-website/
├── public/                 # 静态文件
│   ├── css/               # 样式文件
│   ├── js/                # 前端JavaScript
│   ├── images/            # 图片资源
│   └── admin.html         # 管理后台页面
├── services/              # 服务层
│   └── simple-scraper.js  # 内容抓取器
├── server-simple.js       # 简化版服务器
├── data.json             # 数据存储
├── package.json          # 项目配置
└── README.md             # 项目说明
```

## 使用说明

### 内容抓取
1. 访问管理后台: http://localhost:3000/admin
2. 点击左侧导航的"Content Scraping"
3. 选择抓取平台（Instagram/小红书）
4. 输入关键词
5. 点击"Start Scraping"开始抓取

### 管理内容
- **Manage Tattoos**: 添加、编辑、删除刺青作品
- **Manage Comments**: 管理用户评论
- **Settings**: 系统设置

## 分类系统

网站支持以下刺青风格分类：
- 暗黑/哥特 (Dark/Gothic)
- 金属/摇滚 (Metal/Rock)
- 动漫/漫画 (Anime/Manga)
- 艺术 (Artistic)
- 写实照片 (Realistic)
- 文字 (Typography)
- 传统 (Traditional)
- 极简 (Minimalist)

## 多语言支持

- 🇺🇸 English
- 🇪🇸 Español
- 🇨🇳 中文

## 贡献

欢迎提交Issue和Pull Request来改进这个项目！

## 许可证

MIT License

## 联系方式

如有问题，请通过GitHub Issues联系。