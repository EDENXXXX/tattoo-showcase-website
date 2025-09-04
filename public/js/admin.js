// 后台管理系统主类
class AdminApp {
    constructor() {
        this.currentSection = 'tattoos';
        this.tattoos = [];
        this.comments = [];
        this.currentTattooId = null;
        this.isEditing = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTattoos();
        this.loadComments();
    }

    setupEventListeners() {
        // 导航切换
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.switchSection(section);
            });
        });

        // 添加刺青按钮
        document.getElementById('add-tattoo-btn').addEventListener('click', () => {
            this.openTattooModal();
        });

        // 模态框关闭
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        });

        // 点击模态框外部关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });

        // 刺青表单提交
        document.getElementById('tattoo-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTattoo();
        });

        // 取消按钮
        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // 图片预览
        document.getElementById('tattoo-image').addEventListener('change', (e) => {
            this.previewImage(e.target);
        });

        // 搜索功能
        document.getElementById('tattoo-search').addEventListener('input', (e) => {
            this.searchTattoos(e.target.value);
        });

        document.getElementById('comment-search').addEventListener('input', (e) => {
            this.searchComments(e.target.value);
        });

        // 分类筛选
        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.filterTattoos(e.target.value);
        });

        // 删除确认
        document.getElementById('confirm-delete').addEventListener('click', () => {
            this.confirmDelete();
        });

        document.getElementById('cancel-delete').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        // 设置保存
        document.getElementById('save-settings').addEventListener('click', () => {
            this.saveSettings();
        });

        // 抓取功能
        document.getElementById('start-scraping').addEventListener('click', () => {
            this.startScraping();
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
                this.closeDeleteModal();
            }
        });
    }

    switchSection(section) {
        // 更新导航状态
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // 更新内容区域
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(`${section}-section`).classList.add('active');

        // 更新页面标题
        const titles = {
            'tattoos': 'Manage Tattoos',
            'comments': 'Manage Comments',
            'scraping': 'Content Scraping',
            'settings': 'Settings'
        };
        document.getElementById('page-title').textContent = titles[section];

        // 加载抓取日志（如果切换到抓取页面）
        if (section === 'scraping') {
            this.loadScrapingLogs();
        }

        this.currentSection = section;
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
            this.showNotification('Failed to load tattoos', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async loadComments() {
        try {
            const response = await fetch('/api/admin/comments');
            if (!response.ok) {
                throw new Error('Failed to load comments');
            }
            
            this.comments = await response.json();
            this.renderComments();
        } catch (error) {
            console.error('Error loading comments:', error);
            this.showNotification('Failed to load comments', 'error');
        }
    }

    renderTattoos() {
        const grid = document.getElementById('tattoos-grid');
        if (!grid) return;

        if (this.tattoos.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <h3>No Tattoos Found</h3>
                    <p>Start by adding your first tattoo to the gallery.</p>
                    <button class="btn btn-primary" onclick="adminApp.openTattooModal()">Add First Tattoo</button>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.tattoos.map(tattoo => `
            <div class="tattoo-card" data-id="${tattoo.id}">
                <img src="${tattoo.image_url}" alt="${tattoo.title_en}" class="tattoo-image">
                <div class="tattoo-info">
                    <h3 class="tattoo-title">${tattoo.title_en}</h3>
                    <p class="tattoo-description">${tattoo.description_en || ''}</p>
                    <div class="tattoo-meta">
                        <span class="tattoo-category">${tattoo.category || 'Uncategorized'}</span>
                        <span class="tattoo-date">${this.formatDate(tattoo.created_at)}</span>
                    </div>
                    <div class="tattoo-actions">
                        <button class="btn btn-sm btn-secondary" onclick="adminApp.editTattoo(${tattoo.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="adminApp.deleteTattoo(${tattoo.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderComments() {
        const list = document.getElementById('comments-list');
        if (!list) return;

        if (this.comments.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <h3>No Comments Found</h3>
                    <p>Comments from visitors will appear here.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = this.comments.map(comment => `
            <div class="comment-item" data-id="${comment.id}">
                <div class="comment-header">
                    <span class="comment-name">${this.escapeHtml(comment.name)}</span>
                    <span class="comment-date">${this.formatDate(comment.created_at)}</span>
                </div>
                ${comment.tattoo_title ? `<div class="comment-tattoo">On: ${comment.tattoo_title}</div>` : ''}
                <div class="comment-text">${this.escapeHtml(comment.comment)}</div>
                ${comment.rating ? `<div class="comment-rating">${'★'.repeat(comment.rating)}</div>` : ''}
                <div class="comment-actions">
                    <button class="btn btn-sm btn-danger" onclick="adminApp.deleteComment(${comment.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    openTattooModal(tattooId = null) {
        this.isEditing = !!tattooId;
        this.currentTattooId = tattooId;
        
        const modal = document.getElementById('tattoo-modal');
        const form = document.getElementById('tattoo-form');
        const title = document.getElementById('modal-title');
        
        // 重置表单
        form.reset();
        document.getElementById('image-preview').innerHTML = '';
        
        if (this.isEditing) {
            title.textContent = 'Edit Tattoo';
            this.loadTattooData(tattooId);
        } else {
            title.textContent = 'Add New Tattoo';
        }
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    async loadTattooData(tattooId) {
        try {
            const response = await fetch(`/api/tattoos/${tattooId}`);
            if (!response.ok) {
                throw new Error('Failed to load tattoo data');
            }
            
            const tattoo = await response.json();
            
            // 填充表单
            document.getElementById('title-en').value = tattoo.title_en || '';
            document.getElementById('title-es').value = tattoo.title_es || '';
            document.getElementById('description-en').value = tattoo.description_en || '';
            document.getElementById('description-es').value = tattoo.description_es || '';
            document.getElementById('category').value = tattoo.category || '';
            
            // 显示当前图片
            if (tattoo.image_url) {
                const preview = document.getElementById('image-preview');
                preview.innerHTML = `
                    <img src="${tattoo.image_url}" alt="Current image" style="max-width: 200px; max-height: 200px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                    <p style="margin-top: 0.5rem; color: #666; font-size: 0.9rem;">Current image (upload new image to replace)</p>
                `;
            }
            
        } catch (error) {
            console.error('Error loading tattoo data:', error);
            this.showNotification('Failed to load tattoo data', 'error');
        }
    }

    previewImage(input) {
        const preview = document.getElementById('image-preview');
        const file = input.files[0];
        
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                preview.innerHTML = `
                    <img src="${e.target.result}" alt="Preview" style="max-width: 200px; max-height: 200px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                `;
            };
            reader.readAsDataURL(file);
        } else {
            preview.innerHTML = '';
        }
    }

    async saveTattoo() {
        const form = document.getElementById('tattoo-form');
        const formData = new FormData(form);
        
        const saveBtn = document.getElementById('save-btn');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;

        try {
            const url = this.isEditing 
                ? `/api/admin/tattoos/${this.currentTattooId}`
                : '/api/admin/tattoos';
            
            const method = this.isEditing ? 'PUT' : 'POST';
            
            const response = await fetch(url, {
                method: method,
                body: formData
            });

            if (!response.ok) {
                throw new Error('Failed to save tattoo');
            }

            this.showNotification(
                this.isEditing ? 'Tattoo updated successfully!' : 'Tattoo added successfully!',
                'success'
            );
            
            this.closeModal();
            this.loadTattoos();
            
        } catch (error) {
            console.error('Error saving tattoo:', error);
            this.showNotification('Failed to save tattoo', 'error');
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    }

    editTattoo(tattooId) {
        this.openTattooModal(tattooId);
    }

    deleteTattoo(tattooId) {
        this.currentTattooId = tattooId;
        this.deleteType = 'tattoo';
        
        const modal = document.getElementById('delete-modal');
        const message = document.getElementById('delete-message');
        message.textContent = 'Are you sure you want to delete this tattoo? This action cannot be undone.';
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    deleteComment(commentId) {
        this.currentTattooId = commentId;
        this.deleteType = 'comment';
        
        const modal = document.getElementById('delete-modal');
        const message = document.getElementById('delete-message');
        message.textContent = 'Are you sure you want to delete this comment? This action cannot be undone.';
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    async confirmDelete() {
        const saveBtn = document.getElementById('confirm-delete');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Deleting...';
        saveBtn.disabled = true;

        try {
            let url;
            if (this.deleteType === 'tattoo') {
                url = `/api/admin/tattoos/${this.currentTattooId}`;
            } else if (this.deleteType === 'comment') {
                url = `/api/admin/comments/${this.currentTattooId}`;
            }

            const response = await fetch(url, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete item');
            }

            this.showNotification('Item deleted successfully!', 'success');
            this.closeDeleteModal();
            
            if (this.deleteType === 'tattoo') {
                this.loadTattoos();
            } else if (this.deleteType === 'comment') {
                this.loadComments();
            }
            
        } catch (error) {
            console.error('Error deleting item:', error);
            this.showNotification('Failed to delete item', 'error');
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    }

    closeModal() {
        const modal = document.getElementById('tattoo-modal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // 重置表单
        document.getElementById('tattoo-form').reset();
        document.getElementById('image-preview').innerHTML = '';
        
        this.isEditing = false;
        this.currentTattooId = null;
    }

    closeDeleteModal() {
        const modal = document.getElementById('delete-modal');
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        this.currentTattooId = null;
        this.deleteType = null;
    }

    searchTattoos(query) {
        const filteredTattoos = this.tattoos.filter(tattoo => 
            tattoo.title_en.toLowerCase().includes(query.toLowerCase()) ||
            tattoo.title_es.toLowerCase().includes(query.toLowerCase()) ||
            (tattoo.description_en && tattoo.description_en.toLowerCase().includes(query.toLowerCase())) ||
            (tattoo.description_es && tattoo.description_es.toLowerCase().includes(query.toLowerCase()))
        );
        
        this.renderFilteredTattoos(filteredTattoos);
    }

    searchComments(query) {
        const filteredComments = this.comments.filter(comment => 
            comment.name.toLowerCase().includes(query.toLowerCase()) ||
            comment.comment.toLowerCase().includes(query.toLowerCase()) ||
            (comment.tattoo_title && comment.tattoo_title.toLowerCase().includes(query.toLowerCase()))
        );
        
        this.renderFilteredComments(filteredComments);
    }

    filterTattoos(category) {
        const filteredTattoos = category 
            ? this.tattoos.filter(tattoo => tattoo.category === category)
            : this.tattoos;
        
        this.renderFilteredTattoos(filteredTattoos);
    }

    renderFilteredTattoos(tattoos) {
        const grid = document.getElementById('tattoos-grid');
        if (!grid) return;

        if (tattoos.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <h3>No Tattoos Found</h3>
                    <p>Try adjusting your search or filter criteria.</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = tattoos.map(tattoo => `
            <div class="tattoo-card" data-id="${tattoo.id}">
                <img src="${tattoo.image_url}" alt="${tattoo.title_en}" class="tattoo-image">
                <div class="tattoo-info">
                    <h3 class="tattoo-title">${tattoo.title_en}</h3>
                    <p class="tattoo-description">${tattoo.description_en || ''}</p>
                    <div class="tattoo-meta">
                        <span class="tattoo-category">${tattoo.category || 'Uncategorized'}</span>
                        <span class="tattoo-date">${this.formatDate(tattoo.created_at)}</span>
                    </div>
                    <div class="tattoo-actions">
                        <button class="btn btn-sm btn-secondary" onclick="adminApp.editTattoo(${tattoo.id})">Edit</button>
                        <button class="btn btn-sm btn-danger" onclick="adminApp.deleteTattoo(${tattoo.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderFilteredComments(comments) {
        const list = document.getElementById('comments-list');
        if (!list) return;

        if (comments.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <h3>No Comments Found</h3>
                    <p>Try adjusting your search criteria.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = comments.map(comment => `
            <div class="comment-item" data-id="${comment.id}">
                <div class="comment-header">
                    <span class="comment-name">${this.escapeHtml(comment.name)}</span>
                    <span class="comment-date">${this.formatDate(comment.created_at)}</span>
                </div>
                ${comment.tattoo_title ? `<div class="comment-tattoo">On: ${comment.tattoo_title}</div>` : ''}
                <div class="comment-text">${this.escapeHtml(comment.comment)}</div>
                ${comment.rating ? `<div class="comment-rating">${'★'.repeat(comment.rating)}</div>` : ''}
                <div class="comment-actions">
                    <button class="btn btn-sm btn-danger" onclick="adminApp.deleteComment(${comment.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    saveSettings() {
        const settings = {
            siteTitle: document.getElementById('site-title').value,
            maxFileSize: document.getElementById('max-file-size').value,
            enableComments: document.getElementById('enable-comments').checked,
            moderateComments: document.getElementById('moderate-comments').checked
        };

        // 这里可以添加保存设置的API调用
        localStorage.setItem('adminSettings', JSON.stringify(settings));
        this.showNotification('Settings saved successfully!', 'success');
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('adminSettings') || '{}');
        
        if (settings.siteTitle) {
            document.getElementById('site-title').value = settings.siteTitle;
        }
        if (settings.maxFileSize) {
            document.getElementById('max-file-size').value = settings.maxFileSize;
        }
        if (settings.enableComments !== undefined) {
            document.getElementById('enable-comments').checked = settings.enableComments;
        }
        if (settings.moderateComments !== undefined) {
            document.getElementById('moderate-comments').checked = settings.moderateComments;
        }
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

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);

        // 显示动画
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // 自动隐藏
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 抓取相关方法
    async startScraping() {
        const platform = document.getElementById('scrape-platform').value;
        const hashtags = document.getElementById('scrape-hashtags').value.split(',').map(tag => tag.trim());
        
        const startBtn = document.getElementById('start-scraping');
        const originalText = startBtn.textContent;
        startBtn.textContent = 'Scraping...';
        startBtn.disabled = true;

        // 更新状态
        this.updateScrapingStatus('running', 'Scraping in progress...');

        try {
            const response = await fetch('/api/admin/scrape', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    platform: platform,
                    hashtags: hashtags
                })
            });

            if (!response.ok) {
                throw new Error('Failed to start scraping');
            }

            this.showNotification('Scraping completed successfully!', 'success');
            this.updateScrapingStatus('success', 'Scraping completed');
            
            // 重新加载数据
            this.loadTattoos();
            this.loadScrapingLogs();

        } catch (error) {
            console.error('Scraping error:', error);
            this.showNotification('Scraping failed: ' + error.message, 'error');
            this.updateScrapingStatus('error', 'Scraping failed');
        } finally {
            startBtn.textContent = originalText;
            startBtn.disabled = false;
        }
    }

    updateScrapingStatus(status, text) {
        const statusElement = document.getElementById('scraping-status');
        const statusDot = statusElement.querySelector('.status-dot');
        const statusText = statusElement.querySelector('.status-text');
        
        statusText.textContent = text;
        
        // 移除所有状态类
        statusDot.classList.remove('ready', 'running', 'success', 'error');
        
        // 添加新状态类
        statusDot.classList.add(status);
    }

    async loadScrapingLogs() {
        try {
            const response = await fetch('/api/admin/scraping-logs');
            if (!response.ok) {
                throw new Error('Failed to load scraping logs');
            }
            
            const logs = await response.json();
            this.renderScrapingLogs(logs);
        } catch (error) {
            console.error('Error loading scraping logs:', error);
            this.showNotification('Failed to load scraping logs', 'error');
        }
    }

    renderScrapingLogs(logs) {
        const logsList = document.getElementById('scraping-logs-list');
        if (!logsList) return;

        if (logs.length === 0) {
            logsList.innerHTML = `
                <div class="empty-state">
                    <h3>No Scraping Logs</h3>
                    <p>Scraping logs will appear here after running scraping tasks.</p>
                </div>
            `;
            return;
        }

        logsList.innerHTML = logs.map(log => `
            <div class="log-item">
                <div class="log-header">
                    <span class="log-platform">${log.platform}</span>
                    <span class="log-date">${this.formatDate(log.started_at)}</span>
                </div>
                <div class="log-details">
                    <div class="log-stats">
                        <span>Found: ${log.posts_found}</span>
                        <span>Added: ${log.posts_added}</span>
                        <span>Skipped: ${log.posts_skipped}</span>
                    </div>
                    ${log.error_message ? `<div class="log-error">Error: ${log.error_message}</div>` : ''}
                </div>
            </div>
        `).join('');
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.adminApp = new AdminApp();
    window.adminApp.loadSettings();
});
