// 艺术家页面功能
class ArtistsPage {
    constructor() {
        this.artists = [];
        this.currentArtistId = null;
        this.init();
    }

    init() {
        this.loadArtists();
        this.setupEventListeners();
        this.setupMobileMenu();
    }

    setupEventListeners() {
        // 模态框关闭
        const modal = document.getElementById('artist-modal');
        const closeBtn = document.querySelector('.close');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }

        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }

        // 查看作品集按钮
        const viewPortfolioBtn = document.getElementById('view-portfolio');
        if (viewPortfolioBtn) {
            viewPortfolioBtn.addEventListener('click', () => {
                this.viewPortfolio();
            });
        }

        // 预约咨询按钮
        const bookConsultationBtn = document.getElementById('book-consultation');
        if (bookConsultationBtn) {
            bookConsultationBtn.addEventListener('click', () => {
                this.bookConsultation();
            });
        }

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    setupMobileMenu() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('nav-menu');

        if (hamburger && navMenu) {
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
    }

    loadArtists() {
        // 模拟艺术家数据
        this.artists = [
            {
                id: 1,
                name: 'Sarah Chen',
                title: 'Master Tattoo Artist',
                bio: 'With over 8 years of experience in the tattoo industry, Sarah specializes in realistic portraits and nature-inspired designs. Her attention to detail and artistic vision have earned her recognition in international tattoo competitions.',
                image: '/images/artists/sarah-chen.jpg',
                specialties: ['Realistic', 'Portraits', 'Nature', 'Black & Grey'],
                experience: 8,
                tattoos: 500,
                portfolio: 'sarah-chen'
            },
            {
                id: 2,
                name: 'Marcus Rodriguez',
                title: 'Traditional Specialist',
                bio: 'Marcus is known for his bold traditional American style tattoos. He has been perfecting his craft for 12 years and is passionate about keeping the classic tattoo traditions alive while adding his own modern twist.',
                image: '/images/artists/marcus-rodriguez.jpg',
                specialties: ['Traditional', 'American', 'Bold', 'Classic'],
                experience: 12,
                tattoos: 800,
                portfolio: 'marcus-rodriguez'
            },
            {
                id: 3,
                name: 'Yuki Tanaka',
                title: 'Japanese Art Expert',
                bio: 'Yuki brings the ancient art of Japanese tattooing to life with modern techniques. Specializing in Irezumi and Japanese motifs, she creates stunning large-scale pieces that tell powerful stories.',
                image: '/images/artists/yuki-tanaka.jpg',
                specialties: ['Japanese', 'Irezumi', 'Large Scale', 'Mythology'],
                experience: 10,
                tattoos: 300,
                portfolio: 'yuki-tanaka'
            },
            {
                id: 4,
                name: 'Alex Thompson',
                title: 'Geometric & Minimalist',
                bio: 'Alex is a master of clean lines and geometric precision. His minimalist approach creates stunning, timeless pieces that focus on form and symmetry. Perfect for those who appreciate modern, clean aesthetics.',
                image: '/images/artists/alex-thompson.jpg',
                specialties: ['Geometric', 'Minimalist', 'Clean Lines', 'Modern'],
                experience: 6,
                tattoos: 400,
                portfolio: 'alex-thompson'
            },
            {
                id: 5,
                name: 'Luna Martinez',
                title: 'Watercolor Specialist',
                bio: 'Luna\'s watercolor tattoos are like paintings on skin. Her unique technique creates vibrant, flowing designs that capture the essence of watercolor art. Each piece is a one-of-a-kind masterpiece.',
                image: '/images/artists/luna-martinez.jpg',
                specialties: ['Watercolor', 'Color', 'Abstract', 'Artistic'],
                experience: 7,
                tattoos: 350,
                portfolio: 'luna-martinez'
            },
            {
                id: 6,
                name: 'David Kim',
                title: 'Blackwork & Dotwork',
                bio: 'David specializes in intricate blackwork and dotwork tattoos. His detailed designs often feature mandalas, geometric patterns, and spiritual symbols. Each piece is meticulously crafted with precision and patience.',
                image: '/images/artists/david-kim.jpg',
                specialties: ['Blackwork', 'Dotwork', 'Mandala', 'Spiritual'],
                experience: 9,
                tattoos: 450,
                portfolio: 'david-kim'
            }
        ];

        this.renderArtists();
    }

    renderArtists() {
        const grid = document.getElementById('artists-grid');
        if (!grid) return;

        grid.innerHTML = this.artists.map(artist => `
            <div class="artist-card" data-id="${artist.id}">
                <div class="artist-image">
                    <img src="${artist.image}" alt="${artist.name}" loading="lazy" onerror="this.src='/images/artists/default.jpg'">
                </div>
                <div class="artist-info">
                    <h2 class="artist-name">${artist.name}</h2>
                    <h3 class="artist-title">${artist.title}</h3>
                    <p class="artist-bio">${artist.bio}</p>
                    <div class="artist-specialties">
                        <h4>Specialties</h4>
                        <div class="specialties-list">
                            ${artist.specialties.map(specialty => 
                                `<span class="specialty-tag">${specialty}</span>`
                            ).join('')}
                        </div>
                    </div>
                    <div class="artist-stats">
                        <div class="stat">
                            <span class="stat-number">${artist.experience}</span>
                            <span class="stat-label">Years Experience</span>
                        </div>
                        <div class="stat">
                            <span class="stat-number">${artist.tattoos}+</span>
                            <span class="stat-label">Tattoos Created</span>
                        </div>
                    </div>
                    <div class="artist-actions">
                        <button class="btn btn-primary" data-action="view">View Portfolio</button>
                        <button class="btn btn-secondary" data-action="book">Book Consultation</button>
                    </div>
                </div>
            </div>
        `).join('');

        // 添加点击事件
        document.querySelectorAll('.artist-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // 如果点击的是按钮，不打开模态框
                if (e.target.closest('button')) {
                    const action = e.target.getAttribute('data-action');
                    const artistId = card.getAttribute('data-id');
                    if (action === 'view') {
                        this.openModal(artistId);
                    } else if (action === 'book') {
                        this.bookConsultation(artistId);
                    }
                    return;
                }
                const id = card.getAttribute('data-id');
                this.openModal(id);
            });
        });
    }

    openModal(artistId) {
        this.currentArtistId = artistId;
        const artist = this.artists.find(a => a.id == artistId);
        if (!artist) return;

        const modal = document.getElementById('artist-modal');
        if (!modal) return;

        // 更新模态框内容
        document.getElementById('artist-img').src = artist.image;
        document.getElementById('artist-img').alt = artist.name;
        document.getElementById('artist-name').textContent = artist.name;
        document.getElementById('artist-title').textContent = artist.title;
        document.getElementById('artist-bio').textContent = artist.bio;
        document.getElementById('artist-experience').textContent = artist.experience;
        document.getElementById('artist-tattoos').textContent = artist.tattoos + '+';

        // 更新专长列表
        const specialtiesList = document.getElementById('specialties-list');
        if (specialtiesList) {
            specialtiesList.innerHTML = artist.specialties.map(specialty => 
                `<span class="specialty-tag">${specialty}</span>`
            ).join('');
        }

        // 显示模态框
        modal.style.display = 'block';
        modal.classList.add('artist-modal');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.getElementById('artist-modal');
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('artist-modal');
            document.body.style.overflow = 'auto';
            this.currentArtistId = null;
        }
    }

    viewPortfolio() {
        if (!this.currentArtistId) return;
        
        const artist = this.artists.find(a => a.id == this.currentArtistId);
        if (!artist) return;

        // 跳转到作品集页面（这里可以链接到具体的艺术家作品页面）
        window.location.href = `index.html#gallery&artist=${artist.portfolio}`;
    }

    bookConsultation(artistId = null) {
        const id = artistId || this.currentArtistId;
        if (!id) return;

        const artist = this.artists.find(a => a.id == id);
        if (!artist) return;

        // 跳转到预约页面
        window.location.href = `booking.html?artist=${artist.portfolio}`;
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    window.artistsPage = new ArtistsPage();
});
