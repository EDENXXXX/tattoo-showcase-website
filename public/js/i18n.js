// 多语言支持系统
class I18n {
    constructor() {
        this.currentLanguage = localStorage.getItem('language') || 'en';
        this.translations = {
            en: {
                'site.title': 'Tattoo Showcase',
                'nav.logo': 'Tattoo Studio',
                'nav.home': 'Home',
                'nav.gallery': 'Gallery',
                'nav.favorites': 'Favorites',
                'nav.artists': 'Artists',
                'nav.styles': 'Styles',
                'nav.booking': 'Booking',
                'nav.contact': 'Contact',
                'hero.title': 'Professional Tattoo Art',
                'hero.subtitle': 'Discover our collection of unique tattoo designs and get inspired for your next piece',
                'hero.cta': 'View Gallery',
                'gallery.title': 'Our Work',
                'gallery.all': 'All',
                'gallery.dark': 'Dark/Gothic',
                'gallery.metal': 'Metal/Rock',
                'gallery.anime': 'Anime/Manga',
                'gallery.artistic': 'Artistic',
                'gallery.realistic': 'Realistic',
                'gallery.typography': 'Typography',
                'gallery.traditional': 'Traditional',
                'gallery.minimalist': 'Minimalist',
                'gallery.loading': 'Loading...',
                'gallery.no_results': 'No tattoos found in this category',
                'gallery.search_placeholder': 'Search tattoos...',
                'gallery.sort_newest': 'Newest First',
                'gallery.sort_oldest': 'Oldest First',
                'gallery.sort_title': 'By Title',
                'favorites.title': 'My Favorites',
                'favorites.count': 'You have <span id="favorites-count">0</span> favorite tattoos',
                'favorites.clear_all': 'Clear All',
                'favorites.empty_title': 'No Favorites Yet',
                'favorites.empty_message': 'Start exploring our gallery and add your favorite tattoos to this collection!',
                'favorites.browse_gallery': 'Browse Gallery',
                'artists.title': 'Our Artists',
                'artists.subtitle': 'Meet the talented artists behind our amazing tattoos',
                'artists.specialties': 'Specialties',
                'artists.experience': 'Years Experience',
                'artists.tattoos': 'Tattoos Created',
                'artists.view_portfolio': 'View Portfolio',
                'artists.book_consultation': 'Book Consultation',
                'styles.title': 'Tattoo Styles',
                'styles.subtitle': 'Discover different tattoo styles and find the perfect design for you',
                'styles.all': 'All Styles',
                'styles.traditional': 'Traditional',
                'styles.realistic': 'Realistic',
                'styles.geometric': 'Geometric',
                'styles.watercolor': 'Watercolor',
                'styles.japanese': 'Japanese',
                'styles.characteristics': 'Key Characteristics',
                'styles.placement': 'Common Placements',
                'styles.view_gallery': 'View Gallery',
                'styles.book_consultation': 'Book Consultation',
                'booking.title': 'Book a Consultation',
                'booking.subtitle': 'Schedule a consultation with our talented artists',
                'booking.form_title': 'Book Your Consultation',
                'booking.artist': 'Preferred Artist',
                'booking.select_artist': 'Select an Artist',
                'booking.consultation_type': 'Consultation Type',
                'booking.select_type': 'Select Type',
                'booking.initial': 'Initial Consultation',
                'booking.design': 'Design Discussion',
                'booking.touch_up': 'Touch-up Session',
                'booking.cover_up': 'Cover-up Consultation',
                'booking.preferred_date': 'Preferred Date',
                'booking.preferred_time': 'Preferred Time',
                'booking.select_time': 'Select Time',
                'booking.first_name': 'First Name',
                'booking.last_name': 'Last Name',
                'booking.email': 'Email',
                'booking.phone': 'Phone',
                'booking.tattoo_description': 'Tattoo Description',
                'booking.budget': 'Budget Range',
                'booking.select_budget': 'Select Budget Range',
                'booking.special_requirements': 'Special Requirements',
                'booking.submit': 'Submit Booking Request',
                'booking.info_title': 'Booking Information',
                'booking.consultation_fee': 'Consultation Fee',
                'booking.consultation_fee_text': 'Initial consultations are $50, which will be applied to your tattoo if you proceed.',
                'booking.duration': 'Duration',
                'booking.duration_text': 'Consultations typically last 30-60 minutes depending on complexity.',
                'booking.preparation': 'Preparation',
                'booking.preparation_text': 'Please bring reference images and be ready to discuss your ideas in detail.',
                'booking.cancellation': 'Cancellation Policy',
                'booking.cancellation_text': 'Please provide 24 hours notice for cancellations to avoid fees.',
                'booking.contact': 'Need Help?',
                'booking.contact_text': 'Call us at +1 (555) 123-4567 or email info@tattoostudio.com',
                'contact.title': 'Get In Touch',
                'contact.phone': 'Phone',
                'contact.email': 'Email',
                'modal.comments': 'Comments',
                'modal.add_comment': 'Add a Comment',
                'modal.rating': 'Rating:',
                'modal.submit': 'Submit Comment',
                'modal.close': 'Close',
                'modal.loading': 'Loading comments...',
                'modal.no_comments': 'No comments yet. Be the first to comment!',
                'modal.comment_success': 'Comment added successfully!',
                'modal.comment_error': 'Error adding comment. Please try again.',
                'footer.studio': 'Tattoo Studio',
                'footer.description': 'Creating unique tattoos that tell your story.',
                'footer.quick_links': 'Quick Links',
                'footer.follow': 'Follow Us',
                'footer.rights': 'All rights reserved.',
                'form.name': 'Your Name',
                'form.email': 'Your Email',
                'form.comment': 'Your Comment',
                'form.required': 'This field is required',
                'form.invalid_email': 'Please enter a valid email address',
                'form.submitting': 'Submitting...',
                'error.network': 'Network error. Please check your connection.',
                'error.server': 'Server error. Please try again later.',
                'error.not_found': 'Content not found.',
                'success.comment_added': 'Comment added successfully!',
                'loading': 'Loading...'
            },
            es: {
                'site.title': 'Galería de Tatuajes',
                'nav.logo': 'Estudio de Tatuajes',
                'nav.home': 'Inicio',
                'nav.gallery': 'Galería',
                'nav.favorites': 'Favoritos',
                'nav.artists': 'Artistas',
                'nav.styles': 'Estilos',
                'nav.booking': 'Reservas',
                'nav.contact': 'Contacto',
                'hero.title': 'Arte Profesional de Tatuajes',
                'hero.subtitle': 'Descubre nuestra colección de diseños únicos de tatuajes e inspírate para tu próxima pieza',
                'hero.cta': 'Ver Galería',
                'gallery.title': 'Nuestro Trabajo',
                'gallery.all': 'Todos',
                'gallery.dark': 'Oscuro/Gótico',
                'gallery.metal': 'Metal/Rock',
                'gallery.anime': 'Anime/Manga',
                'gallery.artistic': 'Artístico',
                'gallery.realistic': 'Realista',
                'gallery.typography': 'Tipografía',
                'gallery.traditional': 'Tradicional',
                'gallery.minimalist': 'Minimalista',
                'gallery.loading': 'Cargando...',
                'gallery.no_results': 'No se encontraron tatuajes en esta categoría',
                'gallery.search_placeholder': 'Buscar tatuajes...',
                'gallery.sort_newest': 'Más Recientes',
                'gallery.sort_oldest': 'Más Antiguos',
                'gallery.sort_title': 'Por Título',
                'favorites.title': 'Mis Favoritos',
                'favorites.count': 'Tienes <span id="favorites-count">0</span> tatuajes favoritos',
                'favorites.clear_all': 'Limpiar Todo',
                'favorites.empty_title': 'Aún No Tienes Favoritos',
                'favorites.empty_message': '¡Comienza a explorar nuestra galería y agrega tus tatuajes favoritos a esta colección!',
                'favorites.browse_gallery': 'Explorar Galería',
                'artists.title': 'Nuestros Artistas',
                'artists.subtitle': 'Conoce a los talentosos artistas detrás de nuestros increíbles tatuajes',
                'artists.specialties': 'Especialidades',
                'artists.experience': 'Años de Experiencia',
                'artists.tattoos': 'Tatuajes Creados',
                'artists.view_portfolio': 'Ver Portafolio',
                'artists.book_consultation': 'Reservar Consulta',
                'styles.title': 'Estilos de Tatuajes',
                'styles.subtitle': 'Descubre diferentes estilos de tatuajes y encuentra el diseño perfecto para ti',
                'styles.all': 'Todos los Estilos',
                'styles.traditional': 'Tradicional',
                'styles.realistic': 'Realista',
                'styles.geometric': 'Geométrico',
                'styles.watercolor': 'Acuarela',
                'styles.japanese': 'Japonés',
                'styles.characteristics': 'Características Clave',
                'styles.placement': 'Ubicaciones Comunes',
                'styles.view_gallery': 'Ver Galería',
                'styles.book_consultation': 'Reservar Consulta',
                'booking.title': 'Reservar una Consulta',
                'booking.subtitle': 'Programa una consulta con nuestros talentosos artistas',
                'booking.form_title': 'Reserva tu Consulta',
                'booking.artist': 'Artista Preferido',
                'booking.select_artist': 'Selecciona un Artista',
                'booking.consultation_type': 'Tipo de Consulta',
                'booking.select_type': 'Selecciona Tipo',
                'booking.initial': 'Consulta Inicial',
                'booking.design': 'Discusión de Diseño',
                'booking.touch_up': 'Sesión de Retoque',
                'booking.cover_up': 'Consulta de Cobertura',
                'booking.preferred_date': 'Fecha Preferida',
                'booking.preferred_time': 'Hora Preferida',
                'booking.select_time': 'Selecciona Hora',
                'booking.first_name': 'Nombre',
                'booking.last_name': 'Apellido',
                'booking.email': 'Correo Electrónico',
                'booking.phone': 'Teléfono',
                'booking.tattoo_description': 'Descripción del Tatuaje',
                'booking.budget': 'Rango de Presupuesto',
                'booking.select_budget': 'Selecciona Rango de Presupuesto',
                'booking.special_requirements': 'Requisitos Especiales',
                'booking.submit': 'Enviar Solicitud de Reserva',
                'booking.info_title': 'Información de Reserva',
                'booking.consultation_fee': 'Tarifa de Consulta',
                'booking.consultation_fee_text': 'Las consultas iniciales cuestan $50, que se aplicarán a tu tatuaje si procedes.',
                'booking.duration': 'Duración',
                'booking.duration_text': 'Las consultas típicamente duran 30-60 minutos dependiendo de la complejidad.',
                'booking.preparation': 'Preparación',
                'booking.preparation_text': 'Por favor trae imágenes de referencia y prepárate para discutir tus ideas en detalle.',
                'booking.cancellation': 'Política de Cancelación',
                'booking.cancellation_text': 'Por favor proporciona aviso de 24 horas para cancelaciones para evitar tarifas.',
                'booking.contact': '¿Necesitas Ayuda?',
                'booking.contact_text': 'Llámanos al +1 (555) 123-4567 o envía un email a info@tattoostudio.com',
                'contact.title': 'Ponte en Contacto',
                'contact.phone': 'Teléfono',
                'contact.email': 'Correo Electrónico',
                'modal.comments': 'Comentarios',
                'modal.add_comment': 'Agregar un Comentario',
                'modal.rating': 'Calificación:',
                'modal.submit': 'Enviar Comentario',
                'modal.close': 'Cerrar',
                'modal.loading': 'Cargando comentarios...',
                'modal.no_comments': 'Aún no hay comentarios. ¡Sé el primero en comentar!',
                'modal.comment_success': '¡Comentario agregado exitosamente!',
                'modal.comment_error': 'Error al agregar comentario. Por favor, inténtalo de nuevo.',
                'footer.studio': 'Estudio de Tatuajes',
                'footer.description': 'Creando tatuajes únicos que cuentan tu historia.',
                'footer.quick_links': 'Enlaces Rápidos',
                'footer.follow': 'Síguenos',
                'footer.rights': 'Todos los derechos reservados.',
                'form.name': 'Tu Nombre',
                'form.email': 'Tu Correo Electrónico',
                'form.comment': 'Tu Comentario',
                'form.required': 'Este campo es obligatorio',
                'form.invalid_email': 'Por favor, ingresa una dirección de correo electrónico válida',
                'form.submitting': 'Enviando...',
                'error.network': 'Error de red. Por favor, verifica tu conexión.',
                'error.server': 'Error del servidor. Por favor, inténtalo más tarde.',
                'error.not_found': 'Contenido no encontrado.',
                'success.comment_added': '¡Comentario agregado exitosamente!',
                'loading': 'Cargando...'
            }
        };
        
        this.init();
    }

    init() {
        this.updateLanguage();
        this.setupLanguageSwitcher();
    }

    updateLanguage() {
        // 更新所有带有 data-i18n 属性的元素
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.translations[this.currentLanguage][key];
            if (translation) {
                if (element.tagName === 'INPUT' && element.type === 'text') {
                    element.placeholder = translation;
                } else if (element.tagName === 'INPUT' && element.type === 'email') {
                    element.placeholder = translation;
                } else if (element.tagName === 'TEXTAREA') {
                    element.placeholder = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // 更新所有带有 data-i18n-placeholder 属性的元素
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.translations[this.currentLanguage][key];
            if (translation) {
                element.placeholder = translation;
            }
        });

        // 更新页面标题
        const titleKey = 'site.title';
        if (this.translations[this.currentLanguage][titleKey]) {
            document.title = this.translations[this.currentLanguage][titleKey];
        }

        // 更新语言按钮状态
        const currentLangSpan = document.querySelector('.current-lang');
        if (currentLangSpan) {
            currentLangSpan.textContent = this.currentLanguage.toUpperCase();
        }
        
        // 更新下拉选项状态
        document.querySelectorAll('.lang-option').forEach(option => {
            option.classList.remove('active');
            if (option.getAttribute('data-lang') === this.currentLanguage) {
                option.classList.add('active');
            }
        });

        // 保存语言选择
        localStorage.setItem('language', this.currentLanguage);
    }

    setupLanguageSwitcher() {
        const dropdownBtn = document.getElementById('lang-dropdown');
        const dropdownMenu = document.getElementById('lang-dropdown-menu');
        const currentLangSpan = document.querySelector('.current-lang');
        
        if (dropdownBtn && dropdownMenu) {
            // 点击下拉按钮切换菜单显示
            dropdownBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdownMenu.classList.toggle('show');
                dropdownBtn.classList.toggle('active');
            });
            
            // 点击语言选项
            document.querySelectorAll('.lang-option').forEach(option => {
                option.addEventListener('click', (e) => {
                    e.preventDefault();
                    const lang = option.getAttribute('data-lang');
                    if (lang && this.translations[lang]) {
                        this.currentLanguage = lang;
                        this.updateLanguage();
                        
                        // 更新下拉按钮显示
                        if (currentLangSpan) {
                            currentLangSpan.textContent = lang.toUpperCase();
                        }
                        
                        // 更新选项状态
                        document.querySelectorAll('.lang-option').forEach(opt => {
                            opt.classList.remove('active');
                        });
                        option.classList.add('active');
                        
                        // 关闭下拉菜单
                        dropdownMenu.classList.remove('show');
                        dropdownBtn.classList.remove('active');
                        
                        // 重新加载内容（如果需要）
                        if (window.app && window.app.loadTattoos) {
                            window.app.loadTattoos();
                        }
                    }
                });
            });
            
            // 点击页面其他地方关闭下拉菜单
            document.addEventListener('click', (e) => {
                if (!dropdownBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
                    dropdownMenu.classList.remove('show');
                    dropdownBtn.classList.remove('active');
                }
            });
        }
    }

    t(key) {
        return this.translations[this.currentLanguage][key] || key;
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // 格式化日期
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        if (this.currentLanguage === 'es') {
            return date.toLocaleDateString('es-ES', options);
        } else {
            return date.toLocaleDateString('en-US', options);
        }
    }

    // 获取当前语言的刺青数据
    getTattooData(tattoo) {
        const lang = this.currentLanguage;
        return {
            id: tattoo.id,
            title: lang === 'es' ? (tattoo.title_es || tattoo.title_en || 'Sin título') : (tattoo.title_en || 'Untitled'),
            description: lang === 'es' ? (tattoo.description_es || tattoo.description_en || '') : (tattoo.description_en || ''),
            image_url: tattoo.image_url,
            category: tattoo.category_id,
            created_at: tattoo.created_at
        };
    }
}

// 创建全局实例
window.i18n = new I18n();
