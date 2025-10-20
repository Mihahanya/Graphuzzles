// Translation system
const translations = {
    ru: {
        siteTitle: "Гразлы",
        home: "Главная",
        puzzles: "Головоломки",
        learn: "Обучение",
        community: "Сообщество",
        account: "Аккаунт",
        profile: "Профиль",
        myPuzzles: "Мои головоломки",
        settings: "Настройки",
        logout: "Выйти",
        heroTitle: "Исследуйте мир теории графов",
        heroSubtitle: "Создавайте, решайте и делитесь увлекательными головоломками на основе графов. Развивайте логическое мышление и изучайте математику через игру.",
        getStarted: "Начать сейчас",
        feature1Title: "Интерактивные головоломки",
        feature1Desc: "Решайте задачи на построение графов, раскраску, поиск путей и многое другое с помощью интуитивного визуального редактора.",
        feature2Title: "Образовательные материалы",
        feature2Desc: "Изучайте теорию графов через понятные объяснения, примеры и интерактивные демонстрации для любого уровня подготовки.",
        feature3Title: "Сообщество энтузиастов",
        feature3Desc: "Создавайте собственные головоломки, делитесь ими с другими участниками и обсуждайте решения в сообществе.",
        footerDesc: "Платформа для изучения теории графов через решение головоломок.",
        links: "Ссылки",
        support: "Поддержка",
        help: "Помощь",
        contact: "Контакты",
        privacy: "Конфиденциальность",
        terms: "Условия",
        rights: "Все права защищены."
    },
    en: {
        siteTitle: "Graphuzzles",
        home: "Home",
        puzzles: "Puzzles",
        learn: "Learn",
        community: "Community",
        account: "Account",
        profile: "Profile",
        myPuzzles: "My Puzzles",
        settings: "Settings",
        logout: "Logout",
        heroTitle: "Explore the World of Graph Theory",
        heroSubtitle: "Create, solve and share engaging graph-based puzzles. Develop logical thinking and learn mathematics through play.",
        getStarted: "Get Started",
        feature1Title: "Interactive Puzzles",
        feature1Desc: "Solve graph construction, coloring, pathfinding and more with an intuitive visual editor.",
        feature2Title: "Educational Resources",
        feature2Desc: "Learn graph theory through clear explanations, examples and interactive demonstrations for any skill level.",
        feature3Title: "Enthusiast Community",
        feature3Desc: "Create your own puzzles, share them with other members and discuss solutions in the community.",
        footerDesc: "A platform for learning graph theory through puzzle solving.",
        links: "Links",
        support: "Support",
        help: "Help",
        contact: "Contact",
        privacy: "Privacy",
        terms: "Terms",
        rights: "All rights reserved."
    }
};

// Current language
let currentLanguage = 'ru';

// Function to apply translations
function applyTranslations(lang) {
    currentLanguage = lang;
    
    // Update all elements with data-translate attribute
    document.querySelectorAll('[data-translate]').forEach(element => {
        const key = element.getAttribute('data-translate');
        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
    
    // Update language button
    document.getElementById('currentLang').textContent = 
        lang === 'ru' ? '🇷🇺 RU' : '🇺🇸 EN';
    
    // Update HTML lang attribute
    document.documentElement.lang = lang;
    
    // Save preference to localStorage
    localStorage.setItem('preferredLanguage', lang);
}

// Initialize language from localStorage or default to Russian
document.addEventListener('DOMContentLoaded', () => {
    const savedLanguage = localStorage.getItem('preferredLanguage') || 'ru';
    applyTranslations(savedLanguage);
    
    // Language switcher functionality
    document.getElementById('languageBtn').addEventListener('click', function(e) {
        e.stopPropagation();
        document.getElementById('languageDropdown').classList.toggle('show');
    });
    
    // User dropdown functionality
    document.getElementById('userBtn').addEventListener('click', function(e) {
        e.stopPropagation();
        document.getElementById('userDropdown').classList.toggle('show');
    });
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', function() {
        document.getElementById('languageDropdown').classList.remove('show');
        document.getElementById('userDropdown').classList.remove('show');
    });
    
    // Language selection
    document.querySelectorAll('.language-option').forEach(option => {
        option.addEventListener('click', function(e) {
            e.preventDefault();
            const lang = this.getAttribute('data-lang');
            applyTranslations(lang);
            document.getElementById('languageDropdown').classList.remove('show');
        });
    });
});