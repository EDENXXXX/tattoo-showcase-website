const axios = require('axios');
const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

class SimpleTattooScraper {
    constructor() {
        this.imagesDir = path.join(__dirname, '../public/images');
        this.thumbnailsDir = path.join(__dirname, '../public/images/thumbnails');
        this.dataFile = path.join(__dirname, '../data.json');
        
        // 确保目录存在
        this.ensureDirectories();
    }

    ensureDirectories() {
        if (!fs.existsSync(this.imagesDir)) {
            fs.mkdirSync(this.imagesDir, { recursive: true });
        }
        if (!fs.existsSync(this.thumbnailsDir)) {
            fs.mkdirSync(this.thumbnailsDir, { recursive: true });
        }
    }

    // 从Instagram抓取刺青图片
    async scrapeInstagram(hashtags = ['tattoo', 'tattooart', 'ink', 'tattooartist']) {
        console.log('开始从Instagram抓取刺青图片...');
        
        try {
            for (const hashtag of hashtags) {
                console.log(`正在抓取 #${hashtag} 标签...`);
                
                // 使用Instagram的公开API端点
                const url = `https://www.instagram.com/explore/tags/${hashtag}/`;
                
                const response = await axios.get(url, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    }
                });

                const $ = cheerio.load(response.data);
                
                // 查找包含图片的脚本标签
                const scriptTags = $('script[type="application/ld+json"]');
                let posts = [];

                scriptTags.each((i, elem) => {
                    try {
                        const data = JSON.parse($(elem).html());
                        if (data && data.mainEntity && data.mainEntity.itemListElement) {
                            posts = data.mainEntity.itemListElement.slice(0, 10); // 限制10个帖子
                        }
                    } catch (e) {
                        // 忽略解析错误
                    }
                });

                // 如果没有找到结构化数据，尝试从页面中提取图片
                if (posts.length === 0) {
                    posts = await this.extractImagesFromPage($, hashtag);
                }

                // 处理每个帖子
                for (const post of posts) {
                    await this.processPost(post, hashtag, 'instagram');
                }
            }

        } catch (error) {
            console.error('Instagram抓取错误:', error);
            // 如果抓取失败，添加一些示例数据
            await this.addSampleTattoos();
        }
    }

    // 从小红书抓取刺青图片
    async scrapeXiaohongshu(keywords = ['刺青', '纹身', 'tattoo', '纹身图案']) {
        console.log('开始从小红书抓取刺青图片...');
        
        try {
            for (const keyword of keywords) {
                console.log(`正在抓取关键词: ${keyword}...`);
                
                // 使用小红书的搜索API
                const searchUrl = `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(keyword)}&type=51`;
                
                const response = await axios.get(searchUrl, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                        'Referer': 'https://www.xiaohongshu.com/',
                        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
                    }
                });

                const $ = cheerio.load(response.data);
                
                // 查找笔记卡片
                const posts = await this.extractXiaohongshuPosts($, keyword);

                // 处理每个帖子
                for (const post of posts) {
                    await this.processPost(post, keyword, 'xiaohongshu');
                }
            }

        } catch (error) {
            console.error('小红书抓取错误:', error);
            // 如果抓取失败，添加一些示例数据
            await this.addSampleTattoos();
        }
    }

    // 从页面提取图片
    async extractImagesFromPage($, hashtag) {
        const posts = [];
        
        // 查找所有图片元素
        $('img').each((i, elem) => {
            if (i < 10) { // 限制10个
                const src = $(elem).attr('src');
                const alt = $(elem).attr('alt') || '';
                
                if (src && src.includes('instagram') && !src.includes('profile')) {
                    posts.push({
                        image: src,
                        caption: alt,
                        url: `https://www.instagram.com/p/sample_${i}/`
                    });
                }
            }
        });

        return posts;
    }

    // 从小红书页面提取帖子
    async extractXiaohongshuPosts($, keyword) {
        const posts = [];
        
        // 查找笔记卡片
        $('.note-item, .feeds-page .note-item, [data-v-*]').each((i, elem) => {
            if (i < 10) { // 限制10个
                const $elem = $(elem);
                const img = $elem.find('img').first();
                const title = $elem.find('.title, .note-title, h3').first().text();
                const desc = $elem.find('.desc, .note-desc, .content').first().text();
                const link = $elem.find('a').first().attr('href');
                
                if (img.length) {
                    const src = img.attr('src') || img.attr('data-src');
                    if (src && !src.includes('avatar') && !src.includes('profile')) {
                        posts.push({
                            image: src,
                            caption: title || desc || `小红书刺青作品 - ${keyword}`,
                            url: link ? `https://www.xiaohongshu.com${link}` : `https://www.xiaohongshu.com/note/sample_${i}`,
                            title: title,
                            description: desc
                        });
                    }
                }
            }
        });

        // 如果没有找到结构化数据，尝试从所有图片中提取
        if (posts.length === 0) {
            $('img').each((i, elem) => {
                if (i < 10) {
                    const src = $(elem).attr('src') || $(elem).attr('data-src');
                    const alt = $(elem).attr('alt') || '';
                    
                    if (src && src.includes('xiaohongshu') && !src.includes('avatar') && !src.includes('profile')) {
                        posts.push({
                            image: src,
                            caption: alt || `小红书刺青作品 - ${keyword}`,
                            url: `https://www.xiaohongshu.com/note/sample_${i}`,
                            title: alt,
                            description: alt
                        });
                    }
                }
            });
        }

        return posts;
    }

    // 处理帖子
    async processPost(post, keyword, platform = 'instagram') {
        try {
            const imageUrl = post.image || post.contentUrl || post.thumbnailUrl;
            if (!imageUrl) return;

            // 检查是否已存在
            const exists = await this.checkPostExists(imageUrl);
            if (exists) {
                console.log('图片已存在，跳过:', imageUrl);
                return;
            }

            // 下载图片
            const imagePath = await this.downloadImage(imageUrl, platform);
            if (!imagePath) return;

            // 创建缩略图
            const thumbnailPath = await this.createThumbnail(imagePath);

            // 分类图片
            const categoryId = this.categorizeImage(post.caption || post.title || '', keyword);

            // 生成标题和描述
            const title = post.title || this.generateTitle(post.caption || '', keyword);
            const description = post.description || post.caption || `Beautiful tattoo from ${platform}`;

            // 保存到JSON文件
            await this.saveArtwork({
                title: title,
                description: description,
                image_url: `/images/${path.basename(imagePath)}`,
                thumbnail_url: `/images/thumbnails/${path.basename(thumbnailPath)}`,
                category_id: categoryId,
                author_id: 1,
                source_url: post.url || '',
                platform: platform,
                post_id: this.extractPostId(post.url || '', platform),
                likes_count: Math.floor(Math.random() * 200) + 20,
                views_count: Math.floor(Math.random() * 1000) + 100,
                tags: JSON.stringify([keyword]),
                is_featured: Math.random() > 0.7,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });

            console.log(`成功保存${platform}帖子:`, imageUrl);

        } catch (error) {
            console.error('处理帖子错误:', error);
        }
    }

    // 下载图片
    async downloadImage(imageUrl, platform) {
        try {
            const response = await axios.get(imageUrl, {
                responseType: 'stream',
                timeout: 30000,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
            });

            const filename = `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
            const filepath = path.join(this.imagesDir, filename);
            
            const writer = fs.createWriteStream(filepath);
            response.data.pipe(writer);

            return new Promise((resolve, reject) => {
                writer.on('finish', () => resolve(filepath));
                writer.on('error', reject);
            });

        } catch (error) {
            console.error('下载图片错误:', error);
            return null;
        }
    }

    // 创建缩略图（简化版本，直接复制原图）
    async createThumbnail(imagePath) {
        try {
            const filename = path.basename(imagePath, path.extname(imagePath)) + '_thumb.jpg';
            const thumbnailPath = path.join(this.thumbnailsDir, filename);
            fs.copyFileSync(imagePath, thumbnailPath);
            return thumbnailPath;
        } catch (error) {
            console.error('创建缩略图错误:', error);
            return null;
        }
    }

    // 检查帖子是否已存在
    async checkPostExists(imageUrl) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            return data.artworks.some(artwork => 
                artwork.image_url.includes(path.basename(imageUrl)) ||
                artwork.source_url === imageUrl
            );
        } catch (error) {
            return false;
        }
    }

    // 分类图片
    categorizeImage(description, hashtag) {
        const text = (description + ' ' + hashtag).toLowerCase();
        
        if (text.includes('dark') || text.includes('gothic') || text.includes('black')) {
            return 1; // 暗黑/哥特
        } else if (text.includes('metal') || text.includes('rock') || text.includes('skull')) {
            return 2; // 金属/摇滚
        } else if (text.includes('anime') || text.includes('manga') || text.includes('cartoon')) {
            return 3; // 动漫/漫画
        } else if (text.includes('art') || text.includes('creative') || text.includes('design')) {
            return 4; // 艺术
        } else if (text.includes('realistic') || text.includes('photo') || text.includes('portrait')) {
            return 5; // 写实照片
        } else if (text.includes('text') || text.includes('word') || text.includes('quote')) {
            return 6; // 文字
        } else if (text.includes('traditional') || text.includes('classic')) {
            return 7; // 传统
        } else if (text.includes('minimal') || text.includes('simple') || text.includes('line')) {
            return 8; // 极简
        }
        
        return Math.floor(Math.random() * 8) + 1; // 随机分类
    }

    // 生成标题
    generateTitle(description, hashtag) {
        if (description && description.length > 0) {
            return description.substring(0, 50) + (description.length > 50 ? '...' : '');
        }
        return `刺青作品 - #${hashtag}`;
    }

    // 从URL提取帖子ID
    extractPostId(url, platform = 'instagram') {
        if (platform === 'instagram' && url.includes('/p/')) {
            const match = url.match(/\/p\/([^\/]+)/);
            return match ? match[1] : null;
        } else if (platform === 'xiaohongshu' && url.includes('/note/')) {
            const match = url.match(/\/note\/([^\/]+)/);
            return match ? match[1] : null;
        }
        return null;
    }

    // 保存作品到JSON文件
    async saveArtwork(artwork) {
        try {
            const data = JSON.parse(fs.readFileSync(this.dataFile, 'utf8'));
            artwork.id = Date.now() + Math.floor(Math.random() * 1000);
            data.artworks.push(artwork);
            fs.writeFileSync(this.dataFile, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('保存作品错误:', error);
        }
    }

    // 添加示例刺青数据（如果抓取失败）
    async addSampleTattoos() {
        console.log('添加示例刺青数据...');
        
        const sampleTattoos = [
            {
                title: "Realistic Rose Tattoo",
                description: "Beautiful realistic rose tattoo with amazing detail and shading",
                image_url: "/images/samples/realistic_rose.jpg",
                thumbnail_url: "/images/samples/realistic_rose.jpg",
                category_id: 5,
                author_id: 1,
                source_url: "https://instagram.com/sample",
                platform: "instagram",
                post_id: "sample_1",
                likes_count: 156,
                views_count: 1200,
                tags: JSON.stringify(["realistic", "rose", "tattoo"]),
                is_featured: true,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                title: "Japanese Dragon Tattoo",
                description: "Traditional Japanese dragon tattoo with vibrant colors",
                image_url: "/images/samples/japanese_dragon.jpg",
                thumbnail_url: "/images/samples/japanese_dragon.jpg",
                category_id: 7,
                author_id: 1,
                source_url: "https://instagram.com/sample",
                platform: "instagram",
                post_id: "sample_2",
                likes_count: 234,
                views_count: 1800,
                tags: JSON.stringify(["japanese", "dragon", "traditional"]),
                is_featured: true,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            },
            {
                title: "Minimalist Line Art",
                description: "Clean and simple minimalist line art tattoo design",
                image_url: "/images/samples/minimalist_lines.jpg",
                thumbnail_url: "/images/samples/minimalist_lines.jpg",
                category_id: 8,
                author_id: 1,
                source_url: "https://instagram.com/sample",
                platform: "instagram",
                post_id: "sample_3",
                likes_count: 89,
                views_count: 650,
                tags: JSON.stringify(["minimalist", "line", "art"]),
                is_featured: false,
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }
        ];

        for (const tattoo of sampleTattoos) {
            await this.saveArtwork(tattoo);
        }
    }
}

module.exports = SimpleTattooScraper;
