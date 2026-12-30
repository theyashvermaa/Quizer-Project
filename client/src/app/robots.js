const SITE_URL = 'https://quizer-project-iota.vercel.app';

export default function robots() {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin/', '/student/', '/profile'],
            },
        ],
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}
