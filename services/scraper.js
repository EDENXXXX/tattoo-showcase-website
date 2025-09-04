const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

class TattooScraper {
    constructor() {
        this.db = new sqlite3.Database(path.join(__dirname, '../database/tattoo_website.db'));
        this.imagesDir = path.join(__dirname, '../public/images');
        this.thumbnailsDir = path.join(__dirname, '../public/images/thumbnails');
        
        // 确保图片目录存在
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
        
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        try {
            const page = await browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

            for (const hashtag of hashtags) {
                console.log(`正在抓取 #${hashtag} 标签...`);
                
                const url = `https://www.instagram.com/explore/tags/${hashtag}/`;
                await page.goto(url, { waitUntil: 'networkidle2' });

                // 等待页面加载
                await page.waitForTimeout(3000);

                // 获取帖子数据
                const posts = await page.evaluate(() => {
                    const postElements = document.querySelectorAll('article a[href*="/p/"]');
                    const posts = [];
                    
                    postElements.forEach((element, index) => {
                        if (index < 10) { // 限制每次抓取10个帖子
                            const href = element.getAttribute('href');
                            const img = element.querySelector('img');
                            
                            if (img) {
                                posts.push({
                                    url: `https://www.instagram.com${href}`,
                                    imageUrl: img.src,
                                    alt: img.alt || ''
                                });
                            }
                        }
                    });
                    
                    return posts;
                });

                // 处理每个帖子
                for (const post of posts) {
                    await this.processInstagramPost(post, hashtag);
                }
            }

        } catch (error) {
            console.error('Instagram抓取错误:', error);
        } finally {
            await browser.close();
        }
    }

    // 从Twitter/X抓取刺青图片
    async scrapeTwitter(hashtags = ['tattoo', 'tattooart', 'ink']) {
        console.log('开始从Twitter抓取刺青图片...');
        
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        try {
            const page = await browser.newPage();
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

            for (const hashtag of hashtags) {
                console.log(`正在抓取 #${hashtag} 标签...`);
                
                const url = `https://twitter.com/search?q=%23${hashtag}&src=hashtag_click&f=image`;
                await page.goto(url, { waitUntil: 'networkidle2' });

                // 等待页面加载
                await page.waitForTimeout(3000);

                // 获取推文数据
                const tweets = await page.evaluate(() => {
                    const tweetElements = document.querySelectorAll('[data-testid="tweet"]');
                    const tweets = [];
                    
                    tweetElements.forEach((element, index) => {
                        if (index < 10) { // 限制每次抓取10个推文
                            const link = element.querySelector('a[href*="/status/"]');
                            const img = element.querySelector('img[alt*="Image"]');
                            
                            if (link && img) {
                                tweets.push({
                                    url: `https://twitter.com${link.getAttribute('href')}`,
                                    imageUrl: img.src,
                                    alt: img.alt || ''
                                });
                            }
                        }
                    });
                    
                    return tweets;
                });

                // 处理每个推文
                for (const tweet of tweets) {
                    await this.processTwitterPost(tweet, hashtag);
                }
            }

        } catch (error) {
            console.error('Twitter抓取错误:', error);
        } finally {
            await browser.close();
        }
    }

    // 处理Instagram帖子
    async processInstagramPost(post, hashtag) {
        try {
            // 检查是否已存在
            const exists = await this.checkPostExists(post.url);
            if (exists) {
                console.log('帖子已存在，跳过:', post.url);
                return;
            }

            // 下载图片
            const imagePath = await this.downloadImage(post.imageUrl, 'instagram');
            if (!imagePath) return;

            // 创建缩略图
            const thumbnailPath = await this.createThumbnail(imagePath);

            // 获取作者信息
            const authorInfo = await this.extractAuthorInfo(post.url, 'instagram');

            // 分类图片
            const categoryId = await this.categorizeImage(post.alt, hashtag);

            // 保存到数据库
            await this.saveArtwork({
                title: this.generateTitle(post.alt, hashtag),
                description: post.alt,
                image_url: `/images/${path.basename(imagePath)}`,
                thumbnail_url: `/images/thumbnails/${path.basename(thumbnailPath)}`,
                category_id: categoryId,
                author_id: authorInfo.id,
                source_url: post.url,
                platform: 'instagram',
                post_id: this.extractPostId(post.url),
                tags: JSON.stringify([hashtag])
            });

            console.log('成功保存Instagram帖子:', post.url);

        } catch (error) {
            console.error('处理Instagram帖子错误:', error);
        }
    }

    // 处理Twitter帖子
    async processTwitterPost(tweet, hashtag) {
        try {
            // 检查是否已存在
            const exists = await this.checkPostExists(tweet.url);
            if (exists) {
                console.log('推文已存在，跳过:', tweet.url);
                return;
            }

            // 下载图片
            const imagePath = await this.downloadImage(tweet.imageUrl, 'twitter');
            if (!imagePath) return;

            // 创建缩略图
            const thumbnailPath = await this.createThumbnail(imagePath);

            // 获取作者信息
            const authorInfo = await this.extractAuthorInfo(tweet.url, 'twitter');

            // 分类图片
            const categoryId = await this.categorizeImage(tweet.alt, hashtag);

            // 保存到数据库
            await this.saveArtwork({
                title: this.generateTitle(tweet.alt, hashtag),
                description: tweet.alt,
                image_url: `/images/${path.basename(imagePath)}`,
                thumbnail_url: `/images/thumbnails/${path.basename(thumbnailPath)}`,
                category_id: categoryId,
                author_id: authorInfo.id,
                source_url: tweet.url,
                platform: 'twitter',
                post_id: this.extractPostId(tweet.url),
                tags: JSON.stringify([hashtag])
            });

            console.log('成功保存Twitter推文:', tweet.url);

        } catch (error) {
            console.error('处理Twitter推文错误:', error);
        }
    }

    // 下载图片
    async downloadImage(imageUrl, platform) {
        try {
            const response = await axios.get(imageUrl, {
                responseType: 'stream',
                timeout: 30000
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

            // 简化版本：直接复制原图作为缩略图
            fs.copyFileSync(imagePath, thumbnailPath);
            return thumbnailPath;
        } catch (error) {
            console.error('创建缩略图错误:', error);
            return null;
        }
    }

    // 检查帖子是否已存在
    checkPostExists(url) {
        return new Promise((resolve) => {
            this.db.get(
                'SELECT id FROM artworks WHERE source_url = ?',
                [url],
                (err, row) => {
                    resolve(!!row);
                }
            );
        });
    }

    // 提取作者信息
    async extractAuthorInfo(url, platform) {
        // 从URL中提取用户名
        const username = this.extractUsername(url, platform);
        
        return new Promise((resolve) => {
            this.db.get(
                'SELECT id FROM authors WHERE username = ? AND platform = ?',
                [username, platform],
                (err, row) => {
                    if (row) {
                        resolve(row);
                    } else {
                        // 创建新作者
                        this.db.run(
                            'INSERT INTO authors (username, platform, profile_url) VALUES (?, ?, ?)',
                            [username, platform, url],
                            function(err) {
                                resolve({ id: this.lastID });
                            }
                        );
                    }
                }
            );
        });
    }

    // 从URL提取用户名
    extractUsername(url, platform) {
        if (platform === 'instagram') {
            const match = url.match(/instagram\.com\/([^\/]+)/);
            return match ? match[1] : 'unknown';
        } else if (platform === 'twitter') {
            const match = url.match(/twitter\.com\/([^\/]+)/);
            return match ? match[1] : 'unknown';
        }
        return 'unknown';
    }

    // 从URL提取帖子ID
    extractPostId(url) {
        if (url.includes('instagram.com/p/')) {
            const match = url.match(/\/p\/([^\/]+)/);
            return match ? match[1] : null;
        } else if (url.includes('twitter.com') && url.includes('/status/')) {
            const match = url.match(/\/status\/(\d+)/);
            return match ? match[1] : null;
        }
        return null;
    }

    // 分类图片
    async categorizeImage(description, hashtag) {
        const text = (description + ' ' + hashtag).toLowerCase();
        
        // 简单的关键词匹配分类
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
        
        return 1; // 默认分类
    }

    // 生成标题
    generateTitle(description, hashtag) {
        if (description && description.length > 0) {
            return description.substring(0, 50) + (description.length > 50 ? '...' : '');
        }
        return `刺青作品 - #${hashtag}`;
    }

    // 保存作品到数据库
    saveArtwork(artwork) {
        return new Promise((resolve, reject) => {
            this.db.run(
                `INSERT INTO artworks (title, description, image_url, thumbnail_url, category_id, author_id, source_url, platform, post_id, tags) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    artwork.title,
                    artwork.description,
                    artwork.image_url,
                    artwork.thumbnail_url,
                    artwork.category_id,
                    artwork.author_id,
                    artwork.source_url,
                    artwork.platform,
                    artwork.post_id,
                    artwork.tags
                ],
                function(err) {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(this.lastID);
                    }
                }
            );
        });
    }

    // 记录抓取日志
    logScraping(platform, hashtag, postsFound, postsAdded, postsSkipped, errorMessage = null) {
        this.db.run(
            `INSERT INTO scraping_logs (platform, hashtag, posts_found, posts_added, posts_skipped, error_message, completed_at) 
             VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
            [platform, hashtag, postsFound, postsAdded, postsSkipped, errorMessage]
        );
    }

    // 关闭数据库连接
    close() {
        this.db.close();
    }
}

module.exports = TattooScraper;
