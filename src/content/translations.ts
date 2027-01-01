import { Language } from '../types/models';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatNum(value: number | string, lang: Language): string {
  const formatted =
    typeof value === 'number' ? value.toLocaleString('en-US') : String(value);
  return lang === 'fa' ? toPersianDigits(formatted) : formatted;
}

export const TRANSLATIONS = {
  en: {
    // Public Header & Sidebar
    nav_home: 'Home',
    nav_explore: 'Explore',
    nav_search: 'Search',
    nav_library: 'Library',
    nav_playlists: 'Playlists',
    nav_profile: 'Kian',
    side_library: 'Your Library',
    side_liked: 'Liked Songs',
    side_artists: 'Artists',
    demo_mode: 'Demo Mode',
    demo_engine_desc: 'LORD MUSIC Audio Engine (Frontend Prototype)',
    change_language: 'Change Language',
    admin_portal: 'Admin Panel',

    // Home sections
    view_all: 'View all',
    sec_made: 'Made For You',
    sec_trending: 'Trending Now',
    sec_new: 'New Releases',
    sec_artists: 'Popular Artists',
    sec_featured: 'Featured Albums • Persian & International',
    sec_recent: 'Recently Played & Recommended Playlists',

    // Explore & Search
    explore_title: 'Explore & Search',
    search_placeholder: 'Search Persian or international songs, artists, albums...',
    filter_all: 'All',
    filter_songs: 'Songs',
    filter_artists: 'Artists',
    filter_albums: 'Albums',
    filter_playlists: 'Playlists',
    trending_searches: 'Trending Searches:',
    music_categories: 'Music Categories',
    popular_tracks: 'Popular Tracks',
    popular_artists: 'Popular Artists',
    popular_albums: 'Popular Albums',

    // Library
    library_title: 'Your Library',
    sort_recent_added: 'Recently Added',
    sort_alpha: 'Alphabetical',
    sort_recent_played: 'Recently Played',
    sort_most_played: 'Most Played',
    downloaded_music: 'Downloaded Music',
    demo_archive: 'Demo Archive',
    download_status: 'Download Status',
    downloaded_demo: 'Downloaded (Demo)',

    // Admin Common
    admin_badge: 'SUPER ADMIN • /admin',
    admin_demo_badge: 'Super Admin • Demo',
    nav_dashboard: 'Dashboard',
    nav_music: 'Music Management',
    nav_add_track: 'Add New Track',
    nav_albums: 'Albums',
    nav_admin_artists: 'Artists',
    nav_admin_playlists: 'Playlists',
    nav_categories: 'Categories',
    nav_users: 'Users',
    nav_homepage: 'Homepage Management',
    nav_analytics: 'Analytics',
    nav_settings: 'Settings',
    nav_seo: 'SEO',
    nav_view_site: 'View Website',
    nav_logout: 'Logout',

    // Admin Page Titles
    admin_dash_title: 'Dashboard',
    admin_dash_sub: 'Welcome back to LORD MUSIC Admin.',
    admin_music_title: 'Music Library Management',
    admin_music_sub: 'Search, filter, preview, feature, and bulk-manage all tracks.',
    admin_albums_title: 'Album Management',
    admin_albums_sub: 'Create, edit, publish, and organize album tracklists.',
    admin_ac_title: 'Artists & Categories',
    admin_ac_sub: 'Manage artist profiles, bios, and the 10 platform music categories.',
    admin_users_title: 'User Management',
    admin_users_sub: 'Manage regular listener accounts, activity, and account status.',
    admin_home_title: 'Homepage Management',
    admin_home_sub: 'Edit Persian & English homepage content, hero banner, featured music, and section order without touching code.',
    admin_settings_title: 'Analytics, Settings & SEO',
    admin_settings_sub: 'Manage platform metadata, default language preferences, and global SEO settings.',
    save_changes: 'Save Changes',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    play: 'Play',
    pause: 'Pause',
    shuffle: 'Shuffle',
    follow: 'Follow',
    following: 'Following',
    queue: 'Queue',
  },
  fa: {
    // Public Header & Sidebar
    nav_home: 'خانه',
    nav_explore: 'کاوش',
    nav_search: 'جستجو',
    nav_library: 'آرشیو',
    nav_playlists: 'پلی‌لیست‌ها',
    nav_profile: 'کیان',
    side_library: 'آرشیو من',
    side_liked: 'آهنگ‌های موردعلاقه',
    side_artists: 'هنرمندان',
    demo_mode: 'حالت دمو',
    demo_engine_desc: 'موتور صوتی LORD MUSIC (نسخه نمایشی)',
    change_language: 'تغییر زبان',
    admin_portal: 'پنل مدیریت',

    // Home sections
    view_all: 'مشاهده همه',
    sec_made: 'پیشنهاد برای شما',
    sec_trending: 'داغ‌ترین‌های امروز',
    sec_new: 'تازه‌های موسیقی',
    sec_artists: 'هنرمندان محبوب',
    sec_featured: 'آلبوم‌های برگزیده • ایرانی و بین‌المللی',
    sec_recent: 'پخش‌شده‌های اخیر و پلی‌لیست‌ها',

    // Explore & Search
    explore_title: 'کاوش و جستجو',
    search_placeholder: 'جستجوی آهنگ، هنرمند یا آلبوم ایرانی و بین‌المللی...',
    filter_all: 'همه',
    filter_songs: 'آهنگ‌ها',
    filter_artists: 'هنرمندان',
    filter_albums: 'آلبوم‌ها',
    filter_playlists: 'پلی‌لیست‌ها',
    trending_searches: 'جستجوهای پرطرفدار:',
    music_categories: 'دسته‌بندی‌های موسیقی',
    popular_tracks: 'آهنگ‌های محبوب',
    popular_artists: 'هنرمندان محبوب',
    popular_albums: 'آلبوم‌های محبوب',

    // Library
    library_title: 'آرشیو من',
    sort_recent_added: 'جدیدترین‌ها',
    sort_alpha: 'حروف الفبا',
    sort_recent_played: 'اخیراً پخش‌شده',
    sort_most_played: 'بیشترین پخش',
    downloaded_music: 'موسیقی‌های دانلودشده',
    demo_archive: 'آرشیو دمو',
    download_status: 'وضعیت دانلود',
    downloaded_demo: 'دانلود شده (دمو)',

    // Admin Common
    admin_badge: 'مدیر ارشد • /admin',
    admin_demo_badge: 'مدیر ارشد • دمو',
    nav_dashboard: 'داشبورد',
    nav_music: 'مدیریت آهنگ‌ها',
    nav_add_track: 'افزودن آهنگ جدید',
    nav_albums: 'آلبوم‌ها',
    nav_admin_artists: 'هنرمندان',
    nav_admin_playlists: 'پلی‌لیست‌ها',
    nav_categories: 'دسته‌بندی‌ها',
    nav_users: 'کاربران',
    nav_homepage: 'مدیریت صفحه اصلی',
    nav_analytics: 'آمار و تحلیل',
    nav_settings: 'تنظیمات',
    nav_seo: 'سئو (SEO)',
    nav_view_site: 'مشاهده سایت',
    nav_logout: 'خروج',

    // Admin Page Titles
    admin_dash_title: 'داشبورد مدیریت',
    admin_dash_sub: 'به پنل مدیریت LORD MUSIC خوش آمدید.',
    admin_music_title: 'مدیریت آهنگ‌ها',
    admin_music_sub: 'جستجو، فیلتر، پیش‌نمایش و مدیریت گروهی تمام آهنگ‌ها.',
    admin_albums_title: 'مدیریت آلبوم‌ها',
    admin_albums_sub: 'ساخت، ویرایش، انتشار و مرتب‌سازی ترک‌های آلبوم.',
    admin_ac_title: 'مدیریت هنرمندان و دسته‌بندی‌ها',
    admin_ac_sub: 'مدیریت پروفایل هنرمندان و ۱۰ دسته‌بندی اصلی موسیقی.',
    admin_users_title: 'مدیریت کاربران',
    admin_users_sub: 'مدیریت حساب کاربری شنوندگان عادی و وضعیت فعالیت‌ها.',
    admin_home_title: 'مدیریت محتوای صفحه اصلی',
    admin_home_sub: 'ویرایش محتوای فارسی و انگلیسی، بنر اصلی و بخش‌های صفحه نخست بدون نیاز به تغییر کد.',
    admin_settings_title: 'آمار، تنظیمات و سئو',
    admin_settings_sub: 'مدیریت تنظیمات عمومی پلتفرم، زبان پیش‌فرض و اطلاعات سئو.',
    save_changes: 'ذخیره تغییرات',
    cancel: 'انصراف',
    delete: 'حذف',
    edit: 'ویرایش',
    close: 'بستن',
    play: 'پخش',
    pause: 'توقف',
    shuffle: 'تصادفی',
    follow: 'دنبال کردن',
    following: 'دنبال شده',
    queue: 'صف پخش',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;
