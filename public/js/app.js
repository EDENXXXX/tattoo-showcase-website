// 主应用类
class TattooApp {
    constructor() {
        this.tattoos = [];
        this.filteredTattoos = [];
        this.currentCategory = 'all';
        this.currentTattooId = null;
        this.isLoading = false;
        this.searchQuery = '';
        this.sortBy = 'newest';
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTattoos();
        this.setupSmoothScrolling();
        this.setupMobileMenu();
        this.setupIntersectionObserver();
    }

    setupEventListeners() {
        // 筛选按钮
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const category = btn.getAttribute('data-category');
                this.filterTattoos(category);
                
                // 更新按钮状态
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        // 模态框关闭
        const modal = document.getElementById('tattoo-modal');
        const closeBtn = document.querySelector('.close');
        
        closeBtn.addEventListener('click', () => {
            this.closeModal();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // 评论表单
        const commentForm = document.getElementById('comment-form');
        if (commentForm) {
            commentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitComment();
            });
        }

        // 分享按钮
        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                this.shareTattoo();
            });
        }

        // 星级评分
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('star')) {
                this.setRating(e.target);
            }
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });

        // 搜索功能
        const searchInput = document.getElementById('search-input');
        const searchBtn = document.getElementById('search-btn');
        const clearBtn = document.getElementById('clear-search');
        const sortSelect = document.getElementById('sort-select');

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.filterAndRenderTattoos();
            });

            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }

        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.performSearch();
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearSearch();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.filterAndRenderTattoos();
            });
        }

        // 收藏功能
        const clearFavoritesBtn = document.getElementById('clear-favorites');
        if (clearFavoritesBtn) {
            clearFavoritesBtn.addEventListener('click', () => {
                this.clearAllFavorites();
            });
        }
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    setupMobileMenu() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('nav-menu');

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // 点击菜单项时关闭移动菜单
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    async loadTattoos() {
        this.showLoading();
        
        try {
            const response = await fetch('/api/tattoos');
            if (!response.ok) {
                throw new Error('Failed to load tattoos');
            }
            
            this.tattoos = await response.json();
            this.renderTattoos();
        } catch (error) {
            console.error('Error loading tattoos:', error);
            this.showError(window.i18n.t('error.network'));
        } finally {
            this.hideLoading();
        }
    }

    renderTattoos() {
        this.filterAndRenderTattoos();
    }

    filterAndRenderTattoos() {
        const grid = document.getElementById('gallery-grid');
        if (!grid) return;

        // 应用分类筛选
        let filteredTattoos = this.currentCategory === 'all' 
            ? [...this.tattoos] 
            : this.tattoos.filter(tattoo => tattoo.category_id == this.currentCategory);

        // 应用搜索筛选
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filteredTattoos = filteredTattoos.filter(tattoo => {
                const data = window.i18n.getTattooData(tattoo);
                return data.title.toLowerCase().includes(query) || 
                       data.description.toLowerCase().includes(query);
            });
        }

        // 应用排序
        filteredTattoos = this.sortTattoos(filteredTattoos);

        this.filteredTattoos = filteredTattoos;

        if (filteredTattoos.length === 0) {
            grid.innerHTML = `
                <div class="no-results">
                    <p>${window.i18n.t('gallery.no_results')}</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = filteredTattoos.map(tattoo => {
            const data = window.i18n.getTattooData(tattoo);
            const isFavorited = this.isFavorited(tattoo.id);
            return `
                <div class="gallery-item" data-id="${tattoo.id}">
                    <div class="gallery-item-image">
                        <img src="${tattoo.image_url}" alt="${data.title}" loading="lazy">
                        <button class="favorite-btn ${isFavorited ? 'favorited' : ''}" data-id="${tattoo.id}" title="Add to favorites">
                            <span class="heart">♡</span>
                        </button>
                    </div>
                    <div class="gallery-item-info">
                        <h3>${data.title}</h3>
                        <p>${data.description || ''}</p>
                    </div>
                </div>
            `;
        }).join('');

        // 添加点击事件
        document.querySelectorAll('.gallery-item').forEach(item => {
            item.addEventListener('click', (e) => {
                // 如果点击的是收藏按钮，不打开模态框
                if (e.target.closest('.favorite-btn')) {
                    e.stopPropagation();
                    return;
                }
                const id = item.getAttribute('data-id');
                this.openModal(id);
            });
        });

        // 添加收藏按钮事件
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                this.toggleFavorite(id);
            });
        });

        // 优化图片加载
        this.optimizeImageLoading();
    }

    sortTattoos(tattoos) {
        return [...tattoos].sort((a, b) => {
            switch (this.sortBy) {
                case 'oldest':
                    return new Date(a.created_at) - new Date(b.created_at);
                case 'title':
                    const dataA = window.i18n.getTattooData(a);
                    const dataB = window.i18n.getTattooData(b);
                    return dataA.title.localeCompare(dataB.title);
                case 'newest':
                default:
                    return new Date(b.created_at) - new Date(a.created_at);
            }
        });
    }

    performSearch() {
        this.filterAndRenderTattoos();
        this.updateSearchUI();
    }

    clearSearch() {
        this.searchQuery = '';
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.value = '';
        }
        this.filterAndRenderTattoos();
        this.updateSearchUI();
    }

    updateSearchUI() {
        const clearBtn = document.getElementById('clear-search');
        if (clearBtn) {
            clearBtn.style.display = this.searchQuery ? 'block' : 'none';
        }
    }

    // 收藏功能
    isFavorited(tattooId) {
        const favorites = this.getFavorites();
        return favorites.includes(parseInt(tattooId));
    }

    getFavorites() {
        const favorites = localStorage.getItem('tattoo_favorites');
        return favorites ? JSON.parse(favorites) : [];
    }

    setFavorites(favorites) {
        localStorage.setItem('tattoo_favorites', JSON.stringify(favorites));
    }

    toggleFavorite(tattooId) {
        const favorites = this.getFavorites();
        const id = parseInt(tattooId);
        
        if (favorites.includes(id)) {
            // 移除收藏
            const newFavorites = favorites.filter(favId => favId !== id);
            this.setFavorites(newFavorites);
            this.showSuccess('Removed from favorites');
        } else {
            // 添加收藏
            favorites.push(id);
            this.setFavorites(favorites);
            this.showSuccess('Added to favorites');
        }
        
        // 更新UI
        this.updateFavoriteButtons();
    }

    updateFavoriteButtons() {
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            const id = parseInt(btn.getAttribute('data-id'));
            const isFavorited = this.isFavorited(id);
            
            if (isFavorited) {
                btn.classList.add('favorited');
                btn.querySelector('.heart').textContent = '♥';
            } else {
                btn.classList.remove('favorited');
                btn.querySelector('.heart').textContent = '♡';
            }
        });
    }

    // 渲染收藏页面
    renderFavorites() {
        const favoritesGrid = document.getElementById('favorites-grid');
        const noFavorites = document.getElementById('no-favorites');
        const favoritesCount = document.getElementById('favorites-count');
        
        if (!favoritesGrid || !noFavorites || !favoritesCount) return;

        const favorites = this.getFavorites();
        const favoriteTattoos = this.tattoos.filter(tattoo => favorites.includes(tattoo.id));

        // 更新收藏数量
        favoritesCount.textContent = favorites.length;

        if (favoriteTattoos.length === 0) {
            favoritesGrid.style.display = 'none';
            noFavorites.style.display = 'block';
            return;
        }

        favoritesGrid.style.display = 'grid';
        noFavorites.style.display = 'none';

        favoritesGrid.innerHTML = favoriteTattoos.map(tattoo => {
            const data = window.i18n.getTattooData(tattoo);
            return `
                <div class="gallery-item" data-id="${tattoo.id}">
                    <div class="gallery-item-image">
                        <img src="${tattoo.image_url}" alt="${data.title}" loading="lazy">
                        <button class="favorite-btn favorited" data-id="${tattoo.id}" title="Remove from favorites">
                            <span class="heart">♥</span>
                        </button>
                    </div>
                    <div class="gallery-item-info">
                        <h3>${data.title}</h3>
                        <p>${data.description || ''}</p>
                    </div>
                </div>
            `;
        }).join('');

        // 添加点击事件
        document.querySelectorAll('#favorites-grid .gallery-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.favorite-btn')) {
                    e.stopPropagation();
                    return;
                }
                const id = item.getAttribute('data-id');
                this.openModal(id);
            });
        });

        // 添加收藏按钮事件
        document.querySelectorAll('#favorites-grid .favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                this.toggleFavorite(id);
                // 重新渲染收藏页面
                this.renderFavorites();
            });
        });
    }

    clearAllFavorites() {
        if (confirm('Are you sure you want to clear all favorites?')) {
            this.setFavorites([]);
            this.renderFavorites();
            this.updateFavoriteButtons();
            this.showSuccess('All favorites cleared');
        }
    }

    // 设置Intersection Observer用于图片懒加载
    setupIntersectionObserver() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                            img.classList.remove('lazy');
                            this.imageObserver.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.01
            });
        }
    }

    // 优化图片加载
    optimizeImageLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            if (this.imageObserver) {
                this.imageObserver.observe(img);
            }
        });
    }

    // 分享功能
    shareTattoo() {
        if (!this.currentTattooId) return;

        const tattoo = this.tattoos.find(t => t.id == this.currentTattooId);
        if (!tattoo) return;

        const data = window.i18n.getTattooData(tattoo);
        const shareData = {
            title: data.title,
            text: data.description || 'Check out this amazing tattoo!',
            url: window.location.href
        };

        if (navigator.share) {
            // 使用原生分享API
            navigator.share(shareData).then(() => {
                this.showSuccess('Shared successfully!');
            }).catch((error) => {
                console.log('Error sharing:', error);
                this.fallbackShare(shareData);
            });
        } else {
            // 降级到复制链接
            this.fallbackShare(shareData);
        }
    }

    fallbackShare(shareData) {
        const shareText = `${shareData.title}\n\n${shareData.text}\n\n${shareData.url}`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).then(() => {
                this.showSuccess('Link copied to clipboard!');
            }).catch(() => {
                this.showShareModal(shareText);
            });
        } else {
            this.showShareModal(shareText);
        }
    }

    showShareModal(shareText) {
        const modal = document.createElement('div');
        modal.className = 'share-modal';
        modal.innerHTML = `
            <div class="share-modal-content">
                <h3>Share this tattoo</h3>
                <textarea readonly>${shareText}</textarea>
                <div class="share-modal-actions">
                    <button class="btn btn-primary" onclick="navigator.clipboard.writeText(this.previousElementSibling.value).then(() => this.parentElement.parentElement.parentElement.remove())">Copy</button>
                    <button class="btn btn-secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
                </div>
            </div>
        `;
        
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 5000;
        `;
        
        modal.querySelector('.share-modal-content').style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 12px;
            max-width: 500px;
            width: 90%;
        `;
        
        modal.querySelector('textarea').style.cssText = `
            width: 100%;
            height: 100px;
            margin: 1rem 0;
            padding: 0.5rem;
            border: 1px solid #ddd;
            border-radius: 6px;
            resize: vertical;
        `;
        
        modal.querySelector('.share-modal-actions').style.cssText = `
            display: flex;
            gap: 1rem;
            justify-content: flex-end;
        `;
        
        document.body.appendChild(modal);
    }

    filterTattoos(category) {
        this.currentCategory = category;
        this.renderTattoos();
    }

    async openModal(tattooId) {
        this.currentTattooId = tattooId;
        const modal = document.getElementById('tattoo-modal');
        
        try {
            // 获取刺青详情
            const response = await fetch(`/api/tattoos/${tattooId}`);
            if (!response.ok) {
                throw new Error('Failed to load tattoo details');
            }
            
            const tattoo = await response.json();
            const data = window.i18n.getTattooData(tattoo);
            
            // 更新模态框内容
            document.getElementById('modal-img').src = tattoo.image_url;
            document.getElementById('modal-img').alt = data.title;
            document.getElementById('modal-title').textContent = data.title;
            document.getElementById('modal-description').textContent = data.description || '';
            
            // 加载评论
            await this.loadComments(tattooId);
            
            // 显示模态框
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
        } catch (error) {
            console.error('Error opening modal:', error);
            this.showError(window.i18n.t('error.network'));
        }
    }

    closeModal() {
        const modal = document.getElementById('tattoo-modal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentTattooId = null;
        
        // 重置评论表单
        const form = document.getElementById('comment-form');
        if (form) {
            form.reset();
            this.resetRating();
        }
    }

    async loadComments(tattooId) {
        const commentsList = document.getElementById('comments-list');
        if (!commentsList) return;

        commentsList.innerHTML = `<p>${window.i18n.t('modal.loading')}</p>`;

        try {
            const response = await fetch(`/api/tattoos/${tattooId}/comments`);
            if (!response.ok) {
                throw new Error('Failed to load comments');
            }
            
            const comments = await response.json();
            this.renderComments(comments);
            
        } catch (error) {
            console.error('Error loading comments:', error);
            commentsList.innerHTML = `<p>${window.i18n.t('error.network')}</p>`;
        }
    }

    renderComments(comments) {
        const commentsList = document.getElementById('comments-list');
        if (!commentsList) return;

        if (comments.length === 0) {
            commentsList.innerHTML = `<p>${window.i18n.t('modal.no_comments')}</p>`;
            return;
        }

        commentsList.innerHTML = comments.map(comment => `
            <div class="comment">
                <div class="comment-header">
                    <span class="comment-name">${this.escapeHtml(comment.username)}</span>
                    <span class="comment-date">${window.i18n.formatDate(comment.created_at)}</span>
                </div>
                <div class="comment-text">${this.escapeHtml(comment.content)}</div>
                ${comment.rating ? `<div class="comment-rating">${'★'.repeat(comment.rating)}</div>` : ''}
            </div>
        `).join('');
    }

    async submitComment() {
        if (!this.currentTattooId) return;

        const form = document.getElementById('comment-form');
        const formData = new FormData(form);
        
        const name = document.getElementById('comment-name').value.trim();
        const email = document.getElementById('comment-email').value.trim();
        const comment = document.getElementById('comment-text').value.trim();
        const rating = document.querySelector('.star.active')?.getAttribute('data-rating') || 5;

        // 验证表单
        if (!name || !comment) {
            this.showError(window.i18n.t('form.required'));
            return;
        }

        if (email && !this.isValidEmail(email)) {
            this.showError(window.i18n.t('form.invalid_email'));
            return;
        }

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = window.i18n.t('form.submitting');
        submitBtn.disabled = true;

        try {
            const response = await fetch(`/api/tattoos/${this.currentTattooId}/comments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    email,
                    comment,
                    rating: parseInt(rating)
                })
            });

            if (!response.ok) {
                throw new Error('Failed to submit comment');
            }

            // 成功提交
            this.showSuccess(window.i18n.t('modal.comment_success'));
            form.reset();
            this.resetRating();
            
            // 重新加载评论
            await this.loadComments(this.currentTattooId);
            
        } catch (error) {
            console.error('Error submitting comment:', error);
            this.showError(window.i18n.t('modal.comment_error'));
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    setRating(star) {
        const rating = parseInt(star.getAttribute('data-rating'));
        const stars = document.querySelectorAll('.star');
        
        stars.forEach((s, index) => {
            if (index < rating) {
                s.classList.add('active');
            } else {
                s.classList.remove('active');
            }
        });
    }

    resetRating() {
        const stars = document.querySelectorAll('.star');
        stars.forEach((s, index) => {
            if (index < 5) {
                s.classList.add('active');
            } else {
                s.classList.remove('active');
            }
        });
    }

    showLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = 'flex';
        }
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = 'none';
        }
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '1rem 1.5rem',
            borderRadius: '6px',
            color: 'white',
            fontWeight: '500',
            zIndex: '4000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });

        // 设置背景颜色
        if (type === 'error') {
            notification.style.background = '#e74c3c';
        } else if (type === 'success') {
            notification.style.background = '#27ae60';
        } else {
            notification.style.background = '#3498db';
        }

        document.body.appendChild(notification);

        // 显示动画
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // 自动隐藏
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TattooApp();
});

// 处理页面可见性变化
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.app) {
        // 页面重新可见时，可以刷新数据
        window.app.loadTattoos();
    }
});

// 处理网络状态变化
window.addEventListener('online', () => {
    if (window.app) {
        window.app.showSuccess('Connection restored');
        window.app.loadTattoos();
    }
});

window.addEventListener('offline', () => {
    if (window.app) {
        window.app.showError('Connection lost');
    }
});
