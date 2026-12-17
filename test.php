<?php
/**
 * Header - Faraz Tosseh Atin (Tecom Style - Light)
 */
?>

<style>
/* =========================================
   Vazirmatn Fonts
========================================= */
@font-face {
    font-family: 'Vazirmatn';
    src: url('https://ftatin.com/wp-content/uploads/fonts/Vazirmatn-Regular.woff2') format('woff2');
    font-weight: 400;
    font-style: normal;
    font-display: swap;
}

@font-face {
    font-family: 'Vazirmatn';
    src: url('https://ftatin.com/wp-content/uploads/fonts/Vazirmatn-Medium.woff2') format('woff2');
    font-weight: 500;
    font-style: normal;
    font-display: swap;
}

@font-face {
    font-family: 'Vazirmatn';
    src: url('https://ftatin.com/wp-content/uploads/fonts/Vazirmatn-SemiBold.woff2') format('woff2');
    font-weight: 600;
    font-style: normal;
    font-display: swap;
}

@font-face {
    font-family: 'Vazirmatn';
    src: url('https://ftatin.com/wp-content/uploads/fonts/Vazirmatn-Bold.woff2') format('woff2');
    font-weight: 700;
    font-style: normal;
    font-display: swap;
}

/* =========================================
   TEcom-style Color System (Light Theme)
========================================= */
.fta-header,
.fta-header * {
    box-sizing: border-box;
}

.fta-header {
    --fta-bg: #ffffff;
    /* White background */
    --fta-text-main: #333333;
    /* Dark gray for text */
    --fta-text-muted: #666666;
    --fta-accent: #D32F2F;
    /* Corporate red */

    position: sticky;
    top: 0;
    z-index: 99999;
    width: 100%;
    margin: 0;
    padding: 0;

    background: var(--fta-bg);
    border-bottom: 1px solid #eaeaea;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);

    font-family: 'Vazirmatn', sans-serif !important;
    direction: rtl;
    /* راست‌چین برای فارسی */
}

.fta-header * {
    font-family: inherit;
}

.fta-header a {
    text-decoration: none !important;
}

/* =========================================
   HEADER CONTAINER
========================================= */
.fta-header-container {
    width: 100%;
    max-width: 1400px;
    min-height: 100px;
    margin: 0 auto;
    padding: 0 40px;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 30px;
}

/* =========================================
   LOGO
========================================= */
.fta-logo-area {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: 14px;
    color: var(--fta-text-main) !important;
}

.fta-logo-image {
    display: block;
    width: 72px;
    height: 72px;
    object-fit: contain;
    flex-shrink: 0;
}

.fta-site-title {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.fta-company-name {
    color: var(--fta-text-main);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.4;
    white-space: nowrap;
    letter-spacing: 0.5px;
}

.fta-company-subtitle {
    color: var(--fta-text-muted);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 3px;
    text-transform: uppercase;
}

/* =========================================
   NAVIGATION (Centered)
========================================= */
.fta-nav-area {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    gap: 35px;
}

.fta-main-navigation {
    display: flex;
    align-items: center;
}

.fta-nav-menu {
    display: flex;
    align-items: center;
    gap: 40px;
    list-style: none !important;
    margin: 0 !important;
    padding: 0 !important;
}

.fta-nav-menu li {
    position: relative;
    margin: 0 !important;
    padding: 0 !important;
    list-style: none !important;
}

.fta-nav-menu li a {
    display: inline-flex;
    align-items: center;
    padding: 10px 0;
    color: var(--fta-text-muted) !important;
    font-size: 15px;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.25s ease;
}

.fta-nav-menu li a:hover {
    color: var(--fta-text-main) !important;
}

/* =========================================
   RIGHT SIDE ACTIONS (Search & Contact Button)
========================================= */
.fta-actions-area {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-shrink: 0;
}

/* Search Box (Minimal) */
.fta-search-box {
    display: flex;
    align-items: center;
}

.fta-search-form {
    display: flex;
    align-items: center;
    width: 40px;
    height: 40px;
    padding: 0 10px;
    background: transparent;
    border: 1px solid #eaeaea;
    border-radius: 50px;
    transition: width 0.3s ease, border-color 0.3s ease;
    overflow: hidden;
}

.fta-search-form:focus-within,
.fta-search-form:hover {
    width: 180px;
    border-color: #ccc;
}

.fta-search-field {
    width: 100%;
    min-width: 0;
    height: 32px;
    padding: 0;
    border: 0 !important;
    outline: none !important;
    background: transparent !important;
    color: var(--fta-text-main) !important;
    font-size: 13px;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.fta-search-form:hover .fta-search-field,
.fta-search-form:focus-within .fta-search-field {
    opacity: 1;
}

.fta-search-submit {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    padding: 0;
    margin-left: auto;
    border: 0 !important;
    background: transparent !important;
    color: var(--fta-text-muted);
    cursor: pointer;
    transition: color 0.2s ease;
}

.fta-search-submit:hover {
    color: var(--fta-accent);
}

.fta-search-submit svg {
    display: block;
    width: 18px;
    height: 18px;
}

/* Contact Us Button (Pill-shaped outline) */
.fta-contact-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 12px 28px;
    border: 2px solid var(--fta-accent);
    border-radius: 50px;
    color: var(--fta-accent);
    font-size: 14px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    transition: all 0.3s ease;
    white-space: nowrap;
}

.fta-contact-btn:hover {
    background: var(--fta-accent);
    color: #ffffff !important;
}

/* =========================================
   MOBILE BUTTON
========================================= */
.fta-mobile-toggle {
    display: none;
    width: 42px;
    height: 42px;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: var(--fta-text-main);
    background: transparent;
    border: 1px solid #eaeaea;
    border-radius: 8px;
    cursor: pointer;
    transition: border-color 0.25s ease, color 0.25s ease;
}

.fta-mobile-toggle:hover {
    color: var(--fta-accent);
    border-color: var(--fta-accent);
}

.fta-mobile-toggle svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
}

.fta-icon-close {
    display: none;
}

.fta-mobile-toggle[aria-expanded="true"] .fta-icon-menu {
    display: none;
}

.fta-mobile-toggle[aria-expanded="true"] .fta-icon-close {
    display: block;
}

/* =========================================
   TABLET & MOBILE
========================================= */
@media (max-width: 1100px) {
    .fta-header-container {
        min-height: 85px;
        padding: 0 20px;
        gap: 15px;
    }

    .fta-mobile-toggle {
        display: inline-flex;
        flex-shrink: 0;
        order: 3;
    }

    .fta-actions-area {
        order: 2;
        margin-left: auto;
        margin-right: 15px;
    }

    .fta-contact-btn {
        display: none;
    }

    .fta-nav-area {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        width: 100%;
        max-height: calc(100vh - 85px);
        overflow-y: auto;
        padding: 20px;
        flex-direction: column;
        align-items: stretch;
        justify-content: flex-start;
        gap: 20px;
        background: var(--fta-bg);
        border-top: 1px solid #eaeaea;
        box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
    }

    .fta-nav-area.active {
        display: flex;
    }

    .fta-main-navigation {
        width: 100%;
    }

    .fta-nav-menu {
        width: 100%;
        flex-direction: column;
        align-items: stretch;
        gap: 0;
    }

    .fta-nav-menu li {
        width: 100%;
        border-bottom: 1px solid #f0f0f0;
    }

    .fta-nav-menu li:last-child {
        border-bottom: none;
    }

    .fta-nav-menu li a {
        display: flex;
        width: 100%;
        padding: 15px 5px;
        font-size: 16px;
        color: var(--fta-text-main) !important;
    }

    .fta-search-box {
        width: 100%;
        margin-top: 10px;
    }

    .fta-search-form {
        width: 100%;
        border-radius: 8px;
        border-color: #eaeaea;
    }

    .fta-search-form:hover,
    .fta-search-form:focus-within {
        width: 100%;
    }

    .fta-search-field {
        opacity: 1;
        height: 40px;
    }
}

/* =========================================
   SMALL MOBILE
========================================= */
@media (max-width: 480px) {
    .fta-header-container {
        min-height: 72px;
        padding: 0 15px;
    }

    .fta-logo-area {
        gap: 10px;
    }

    .fta-logo-image {
        width: 52px;
        height: 52px;
    }

    .fta-company-name {
        font-size: 16px;
    }

    .fta-company-subtitle {
        font-size: 9px;
    }

    .fta-mobile-toggle {
        width: 38px;
        height: 38px;
    }
}
</style>

<meta name="viewport" content="width=device-width, initial-scale=1.0">

<header class="fta-header">
    <div class="fta-header-container">

        <!-- 1. LOGO (Left) -->
        <a href="<?php echo esc_url(home_url('/')); ?>" class="fta-logo-area"
            aria-label="<?php esc_attr_e('فراز توسعه آتین - صفحه اصلی', 'fta'); ?>">
            <img src="https://ftatin.com/wp-content/uploads/2026/12/cropped-image_2026-11-29_08-20-14-removebg-preview.png"
                alt="<?php esc_attr_e('لوگوی فراز توسعه آتین', 'fta'); ?>" class="fta-logo-image" width="72"
                height="72">
            <div class="fta-site-title">
                <span class="fta-company-name"><?php esc_html_e('فراز توسعه آتین', 'fta'); ?></span>
                <span class="fta-company-subtitle"><?php esc_html_e('شرکت مهندسی فراز توسعه', 'fta'); ?></span>
            </div>
        </a>

        <!-- 2. MAIN NAVIGATION (Center) -->
        <div class="fta-nav-area" id="fta-nav-area">
            <nav class="fta-main-navigation" aria-label="<?php esc_attr_e('منوی اصلی', 'fta'); ?>">
                <ul class="fta-nav-menu">
                    <li><a href="<?php echo esc_url(home_url('/')); ?>"><?php esc_html_e('صفحه اصلی', 'fta'); ?></a>
                    </li>
                    <li><a
                            href="<?php echo esc_url(home_url('about-us')); ?>"><?php esc_html_e('درباره ما', 'fta'); ?></a>
                    </li>
                    <li><a
                            href="<?php echo esc_url(home_url('products')); ?>"><?php esc_html_e('محصولات و خدمات', 'fta'); ?></a>
                    </li>
                    <li><a
                            href="<?php echo esc_url(home_url('news')); ?>"><?php esc_html_e('اخبار و رویدادها', 'fta'); ?></a>
                    </li>
                    <li><a
                            href="<?php echo esc_url(home_url('contacts')); ?>"><?php esc_html_e('تماس با ما', 'fta'); ?></a>
                    </li>
                </ul>
            </nav>

            <!-- Search Box (Moved inside Nav area for mobile) -->
            <div class="fta-search-box">
                <form role="search" method="get" class="fta-search-form" action="<?php echo esc_url(home_url('/')); ?>">
                    <input type="search" class="fta-search-field" placeholder="<?php esc_attr_e('جستجو...', 'fta'); ?>"
                        value="<?php echo esc_attr(get_search_query()); ?>" name="s"
                        aria-label="<?php esc_attr_e('جستجو در سایت', 'fta'); ?>">
                    <button type="submit" class="fta-search-submit" aria-label="<?php esc_attr_e('جستجو', 'fta'); ?>">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="11" cy="11" r="7" />
                            <path d="m20 20-4-4" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>

        <!-- 3. ACTIONS (Right) -->
        <div class="fta-actions-area">
            <!-- Contact Us Button -->
            <a href="<?php echo esc_url(home_url('/#contacts')); ?>" class="fta-contact-btn">
                <?php esc_html_e('تماس با ما', 'fta'); ?>
            </a>

            <!-- Mobile Menu Button -->
            <button type="button" class="fta-mobile-toggle" id="fta-mobile-btn"
                aria-label="<?php esc_attr_e('باز کردن منو', 'fta'); ?>" aria-expanded="false"
                aria-controls="fta-nav-area">
                <svg class="fta-icon-menu" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <svg class="fta-icon-close" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </div>

    </div>
</header>

<script>
document.addEventListener('DOMContentLoaded', function() {

    const mobileBtn = document.getElementById('fta-mobile-btn');
    const navArea = document.getElementById('fta-nav-area');

    if (!mobileBtn || !navArea) return;

    function closeMenu() {
        navArea.classList.remove('active');
        mobileBtn.setAttribute('aria-expanded', 'false');
        mobileBtn.setAttribute('aria-label', '<?php esc_attr_e('باز کردن منو', 'fta'); ?>');
    }

    mobileBtn.addEventListener('click', function() {
        const isOpen = mobileBtn.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
            closeMenu();
        } else {
            navArea.classList.add('active');
            mobileBtn.setAttribute('aria-expanded', 'true');
            mobileBtn.setAttribute('aria-label', '<?php esc_attr_e('بستن منو', 'fta'); ?>');
        }
    });

    navArea.querySelectorAll('.fta-nav-menu a').forEach(function(link) {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', function(event) {
        if (!navArea.contains(event.target) && !mobileBtn.contains(event.target)) {
            closeMenu();
        }
    });

    window.addEventListener('resize', function() {
        if (window.innerWidth > 1100) closeMenu();
    });

});
</script>