import HomeSPA from '@/components/HomeSPA';

const SITE_URL = 'https://quizer-project-iota.vercel.app';

const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Quizer',
    url: SITE_URL,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    description:
        'Free online quiz maker for schools, teachers, and teams with classroom groups, server-synced timers, live WebRTC proctoring, tab-switch detection, and instant auto-grading.',
    offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
    },
    image: `${SITE_URL}/hero-student.jpg`,
    creator: {
        '@type': 'Person',
        name: 'Yash Verma',
    },
};

export default function Home() {
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
                }}
            />
            <HomeSPA />
        </>
    );
}
