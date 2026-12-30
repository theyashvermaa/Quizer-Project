import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';
import { LoadingProvider } from '@/context/LoadingContext';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

const SITE_URL = 'https://quizer-project-iota.vercel.app';

export const metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: 'Quizer — Free Online Quiz Maker For Schools, Teachers & Teams',
        template: '%s | Quizer',
    },
    description:
        'Create timed quizzes, manage classroom groups with invite codes, track tab switches, proctor live with camera and mic, and auto-grade MCQ or numeric answers on Quizer.',
    keywords: [
        'Quizer',
        'online quiz maker',
        'quiz maker for schools',
        'quiz maker for teachers',
        'free quiz platform',
        'classroom quiz app',
        'timed online test creator',
        'MCQ quiz maker',
        'numeric quiz auto grading',
        'online exam proctoring',
        'tab switch detection quiz',
        'assessment management platform',
    ],
    authors: [{ name: 'Yash Verma' }],
    creator: 'Yash Verma',
    alternates: {
        canonical: '/',
    },
    openGraph: {
        type: 'website',
        url: SITE_URL,
        siteName: 'Quizer',
        title: 'Quizer — Free Online Quiz Maker For Schools, Teachers & Teams',
        description:
            'Create. Assign. Evaluate. Multi-group timed quizzes with live WebRTC proctoring, tab-switch tracking, instant auto-grading, and classroom analytics.',
        images: [
            {
                url: '/hero-student.jpg',
                alt: 'Quizer — Online Quiz Maker For Schools, Teachers And Teams',
            },
        ],
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Quizer — Free Online Quiz Maker For Schools, Teachers & Teams',
        description:
            'Create timed quizzes, manage classroom groups, proctor live, and evaluate student performance automatically with Quizer.',
        images: ['/hero-student.jpg'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    verification: {
        google: 'KA0KHLb9Ux8aL3nJrgLkXMQlgEPEdUsJcvG2kdxqj1U',
    },
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <ThemeProvider>
                    <LoadingProvider>
                        <AuthProvider>
                            <NotificationProvider>
                                {children}
                            </NotificationProvider>
                        </AuthProvider>
                    </LoadingProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
