// 全局变量
let uploadedImage = null;
let faceDetection = null;
let selectedHair = null;
let currentPage = 'home';

// 发型数据
const hairStyles = [
    { id: 1, name: '短发波波头', category: 'short', icon: '💇‍♀️', color: '#8B4513' },
    { id: 2, name: '齐肩中发', category: 'medium', icon: '💇‍♀️', color: '#A0522D' },
    { id: 3, name: '长直发', category: 'long', icon: '💇‍♀️', color: '#654321' },
    { id: 4, name: '大波浪卷', category: 'curly', icon: '💇‍♀️', color: '#8B4513' },
    { id: 5, name: '短发碎发', category: 'short', icon: '💇‍♀️', color: '#A0522D' },
    { id: 6, name: '中长卷发', category: 'medium', icon: '💇‍♀️', color: '#654321' },
    { id: 7, name: '长发卷发', category: 'long', icon: '💇‍♀️', color: '#8B4513' },
    { id: 8, name: '小卷发', category: 'curly', icon: '💇‍♀️', color: '#A0522D' },
    { id: 9, name: '超短发', category: 'short', icon: '💇‍♀️', color: '#654321' },
    { id: 10, name: '中分直发', category: 'medium', icon: '💇‍♀️', color: '#8B4513' },
    { id: 11, name: '侧分长发', category: 'long', icon: '💇‍♀️', color: '#A0522D' },
    { id: 12, name: '螺旋卷发', category: 'curly', icon: '💇‍♀️', color: '#654321' }
];

// DOM 元素
const elements = {
    uploadArea: document.getElementById('uploadArea'),
    fileInput: document.getElementById('fileInput'),
    uploadBtn: document.getElementById('uploadBtn'),
    previewContainer: document.getElementById('previewContainer'),
    previewCanvas: document.getElementById('previewCanvas'),
    faceOverlay: document.getElementById('faceOverlay'),
    resetBtn: document.getElementById('resetBtn'),
    tryHairBtn: document.getElementById('tryHairBtn'),
    hairSelection: document.getElementById('hairSelection'),
    hairGrid: document.getElementById('hairGrid'),
    resultSection: document.getElementById('resultSection'),
    resultCanvas: document.getElementById('resultCanvas'),
    downloadBtn: document.getElementById('downloadBtn'),
    tryAnotherBtn: document.getElementById('tryAnotherBtn'),
    shareBtn: document.getElementById('shareBtn'),
    gallerySection: document.getElementById('gallery'),
    galleryGrid: document.getElementById('galleryGrid'),
    aboutSection: document.getElementById('about'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    toast: document.getElementById('toast'),
    navLinks: document.querySelectorAll('.nav-link')
};

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    generateHairGrid();
    generateGalleryGrid();
});

// 初始化应用
function initializeApp() {
    showToast('欢迎使用发型试戴应用！', 'success');
}

// 设置事件监听器
function setupEventListeners() {
    // 文件上传相关
    elements.uploadArea.addEventListener('click', () => elements.fileInput.click());
    elements.uploadBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileUpload);
    
    // 拖拽上传
    elements.uploadArea.addEventListener('dragover', handleDragOver);
    elements.uploadArea.addEventListener('dragleave', handleDragLeave);
    elements.uploadArea.addEventListener('drop', handleDrop);
    
    // 控制按钮
    elements.resetBtn.addEventListener('click', resetUpload);
    elements.tryHairBtn.addEventListener('click', showHairSelection);
    elements.downloadBtn.addEventListener('click', downloadResult);
    elements.tryAnotherBtn.addEventListener('click', tryAnotherHair);
    elements.shareBtn.addEventListener('click', shareResult);
    
    // 导航
    elements.navLinks.forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // 发型分类
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', handleCategoryChange);
    });
}

// 处理文件上传
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processImage(file);
    }
}

// 处理拖拽悬停
function handleDragOver(event) {
    event.preventDefault();
    elements.uploadArea.classList.add('dragover');
}

// 处理拖拽离开
function handleDragLeave(event) {
    event.preventDefault();
    elements.uploadArea.classList.remove('dragover');
}

// 处理文件拖拽
function handleDrop(event) {
    event.preventDefault();
    elements.uploadArea.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        processImage(files[0]);
    }
}

// 处理图片
function processImage(file) {
    if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件', 'error');
        return;
    }
    
    showLoading(true);
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            uploadedImage = img;
            displayImagePreview(img);
            detectFace(img);
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 显示图片预览
function displayImagePreview(img) {
    const canvas = elements.previewCanvas;
    const ctx = canvas.getContext('2d');
    
    // 设置画布尺寸
    const maxWidth = 400;
    const maxHeight = 500;
    let { width, height } = img;
    
    if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
    }
    if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
    }
    
    canvas.width = width;
    canvas.height = height;
    
    // 绘制图片
    ctx.drawImage(img, 0, 0, width, height);
    
    // 显示预览区域
    elements.uploadArea.style.display = 'none';
    elements.previewContainer.style.display = 'block';
    
    showLoading(false);
}

// 人脸检测（模拟）
function detectFace(img) {
    showLoading(true);
    
    // 模拟人脸检测延迟
    setTimeout(() => {
        // 这里应该使用真实的人脸检测API
        // 目前使用模拟数据
        faceDetection = {
            x: img.width * 0.2,
            y: img.height * 0.1,
            width: img.width * 0.6,
            height: img.height * 0.4
        };
        
        drawFaceOverlay();
        showLoading(false);
        showToast('人脸检测完成！', 'success');
    }, 1500);
}

// 绘制人脸覆盖层
function drawFaceOverlay() {
    if (!faceDetection) return;
    
    const canvas = elements.previewCanvas;
    const ctx = canvas.getContext('2d');
    
    // 绘制人脸检测框（可选，用于调试）
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(faceDetection.x, faceDetection.y, faceDetection.width, faceDetection.height);
}

// 显示发型选择
function showHairSelection() {
    elements.hairSelection.style.display = 'block';
    elements.hairSelection.scrollIntoView({ behavior: 'smooth' });
}

// 生成发型网格
function generateHairGrid() {
    elements.hairGrid.innerHTML = '';
    
    hairStyles.forEach(hair => {
        const hairItem = document.createElement('div');
        hairItem.className = 'hair-item';
        hairItem.dataset.hairId = hair.id;
        hairItem.dataset.category = hair.category;
        
        hairItem.innerHTML = `
            <div class="hair-preview" style="background: ${hair.color}20; color: ${hair.color}">
                ${hair.icon}
            </div>
            <div class="hair-name">${hair.name}</div>
        `;
        
        hairItem.addEventListener('click', () => selectHair(hair));
        elements.hairGrid.appendChild(hairItem);
    });
}

// 选择发型
function selectHair(hair) {
    selectedHair = hair;
    
    // 更新选中状态
    document.querySelectorAll('.hair-item').forEach(item => {
        item.classList.remove('selected');
    });
    document.querySelector(`[data-hair-id="${hair.id}"]`).classList.add('selected');
    
    // 生成结果
    generateResult();
}

// 生成结果
function generateResult() {
    if (!uploadedImage || !selectedHair) return;
    
    showLoading(true);
    
    setTimeout(() => {
        const canvas = elements.resultCanvas;
        const ctx = canvas.getContext('2d');
        
        // 设置画布尺寸
        canvas.width = uploadedImage.width;
        canvas.height = uploadedImage.height;
        
        // 绘制原图
        ctx.drawImage(uploadedImage, 0, 0);
        
        // 绘制发型（模拟）
        drawHairStyle(ctx, selectedHair);
        
        // 显示结果
        elements.resultSection.style.display = 'block';
        elements.resultSection.scrollIntoView({ behavior: 'smooth' });
        
        showLoading(false);
        showToast('发型试戴完成！', 'success');
    }, 2000);
}

// 绘制发型样式（模拟）
function drawHairStyle(ctx, hair) {
    if (!faceDetection) return;
    
    const { x, y, width, height } = faceDetection;
    
    // 根据发型类型绘制不同的形状
    ctx.fillStyle = hair.color;
    ctx.globalAlpha = 0.8;
    
    switch (hair.category) {
        case 'short':
            // 短发 - 绘制较短的头发形状
            ctx.beginPath();
            ctx.ellipse(x + width/2, y + height/3, width/2.5, height/4, 0, 0, 2 * Math.PI);
            ctx.fill();
            break;
        case 'medium':
            // 中发 - 绘制中等长度的头发
            ctx.beginPath();
            ctx.ellipse(x + width/2, y + height/2.5, width/2.2, height/3, 0, 0, 2 * Math.PI);
            ctx.fill();
            break;
        case 'long':
            // 长发 - 绘制较长的头发
            ctx.beginPath();
            ctx.ellipse(x + width/2, y + height/2, width/2, height/2.5, 0, 0, 2 * Math.PI);
            ctx.fill();
            break;
        case 'curly':
            // 卷发 - 绘制波浪形状
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const waveX = x + (width * i) / 4;
                const waveY = y + height/3 + Math.sin(i) * 10;
                ctx.arc(waveX, waveY, width/8, 0, 2 * Math.PI);
            }
            ctx.fill();
            break;
    }
    
    ctx.globalAlpha = 1;
}

// 处理分类变化
function handleCategoryChange(event) {
    const category = event.target.dataset.category;
    
    // 更新按钮状态
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // 过滤发型
    const hairItems = document.querySelectorAll('.hair-item');
    hairItems.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// 生成发型库网格
function generateGalleryGrid() {
    elements.galleryGrid.innerHTML = '';
    
    hairStyles.forEach(hair => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'hair-item';
        
        galleryItem.innerHTML = `
            <div class="hair-preview" style="background: ${hair.color}20; color: ${hair.color}">
                ${hair.icon}
            </div>
            <div class="hair-name">${hair.name}</div>
        `;
        
        elements.galleryGrid.appendChild(galleryItem);
    });
}

// 处理导航
function handleNavigation(event) {
    event.preventDefault();
    const target = event.target.getAttribute('href').substring(1);
    
    // 更新导航状态
    elements.navLinks.forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // 显示对应页面
    showPage(target);
}

// 显示页面
function showPage(page) {
    // 隐藏所有页面
    document.querySelectorAll('section').forEach(section => {
        if (section.id && section.id !== 'home') {
            section.style.display = 'none';
        }
    });
    
    // 显示目标页面
    if (page === 'home') {
        elements.uploadArea.style.display = 'block';
        elements.previewContainer.style.display = 'none';
        elements.hairSelection.style.display = 'none';
        elements.resultSection.style.display = 'none';
    } else if (page === 'gallery') {
        elements.gallerySection.style.display = 'block';
    } else if (page === 'about') {
        elements.aboutSection.style.display = 'block';
    }
    
    currentPage = page;
}

// 重置上传
function resetUpload() {
    uploadedImage = null;
    faceDetection = null;
    selectedHair = null;
    
    elements.fileInput.value = '';
    elements.uploadArea.style.display = 'block';
    elements.previewContainer.style.display = 'none';
    elements.hairSelection.style.display = 'none';
    elements.resultSection.style.display = 'none';
    
    // 清除选中状态
    document.querySelectorAll('.hair-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    showToast('已重置，请重新上传照片', 'success');
}

// 下载结果
function downloadResult() {
    const canvas = elements.resultCanvas;
    const link = document.createElement('a');
    link.download = `发型试戴_${selectedHair.name}_${new Date().getTime()}.png`;
    link.href = canvas.toDataURL();
    link.click();
    
    showToast('图片下载成功！', 'success');
}

// 试戴其他发型
function tryAnotherHair() {
    elements.resultSection.style.display = 'none';
    elements.hairSelection.style.display = 'block';
    elements.hairSelection.scrollIntoView({ behavior: 'smooth' });
}

// 分享结果
function shareResult() {
    if (navigator.share) {
        const canvas = elements.resultCanvas;
        canvas.toBlob(blob => {
            const file = new File([blob], '发型试戴.png', { type: 'image/png' });
            navigator.share({
                title: '我的发型试戴效果',
                text: '看看我的新发型！',
                files: [file]
            });
        });
    } else {
        // 复制链接到剪贴板
        const canvas = elements.resultCanvas;
        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            navigator.clipboard.writeText(url).then(() => {
                showToast('图片链接已复制到剪贴板', 'success');
            });
        });
    }
}

// 显示加载状态
function showLoading(show) {
    elements.loadingOverlay.style.display = show ? 'flex' : 'none';
}

// 显示提示消息
function showToast(message, type = 'info') {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type}`;
    elements.toast.classList.add('show');
    
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// 工具函数：防抖
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 工具函数：节流
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

