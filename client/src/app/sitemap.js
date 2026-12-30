const SITE_URL = 'https://quizer-project-iota.vercel.app';

export default function sitemap() {
    return [
        {
            url: `${SITE_URL}/`,
            lastModified: '2026-12-30',
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${SITE_URL}/register`,
            lastModified: '2026-12-30',
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${SITE_URL}/login`,
            lastModified: '2026-12-30',
            changeFrequency: 'monthly',
            priority: 0.5,
        },
    ];
}
