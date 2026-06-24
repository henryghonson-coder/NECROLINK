export const HOME = {
    emergentLink: 'home-emergent-link',
};
export const NAV = {
    container: 'navbar',
    home: 'nav-home-link',
    events: 'nav-events-link',
    tournaments: 'nav-tournaments-link',
    news: 'nav-news-link',
    leaderboard: 'nav-leaderboard-link',
    members: 'nav-members-link',
    topup: 'nav-topup-link',
    gallery: 'nav-gallery-link',
    staff: 'nav-staff-link',
    recruitment: 'nav-recruitment-link',
    contact: 'nav-contact-link',
    notif: 'navbar-notifications-button',
    userMenu: 'navbar-user-menu-button',
    logout: 'navbar-logout',
    login: 'nav-login-button',
    signup: 'nav-signup-button',
    profile: 'navbar-profile-link',
    settings: 'navbar-settings-link',
    admin: 'navbar-admin-link',
};
export const AUTH = {
    loginEmail: 'login-email-input',
    loginPassword: 'login-password-input',
    loginSubmit: 'login-submit-button',
    registerEmail: 'register-email-input',
    registerUsername: 'register-username-input',
    registerPassword: 'register-password-input',
    registerSubmit: 'register-submit-button',
    googleSignin: 'google-signin-button',
};
export const NEWS = {
    list: 'news-list',
    item: (id) => `news-item-${id}`,
    filter: (slug) => `news-category-filter-${slug}`,
    detail: 'news-detail',
};
export const EVENTS = {
    list: 'events-list',
    item: (id) => `event-item-${id}`,
    registerBtn: 'event-register-button',
    detail: 'event-detail',
};
export const ADMIN = {
    tab: (id) => `admin-tab-${id}`,
    permSwitch: 'admin-permission-switch',
    permRow: (uid) => `admin-perm-row-${uid}`,
    scrapeMoonton: 'admin-scrape-moonton-button',
    scrapeYouTube: 'admin-scrape-youtube-button',
    createNewsBtn: 'admin-create-news-button',
    createEventBtn: 'admin-create-event-button',
    saveBtn: 'admin-save-button',
};
