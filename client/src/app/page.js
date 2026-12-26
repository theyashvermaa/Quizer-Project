
import InteractiveBackground from '@/components/InteractiveBackground';
import ThemeToggle from '@/components/ThemeToggle';

export default function Home() {
    return (
        <main className="relative min-h-screen flex items-center justify-center text-fg">

            <InteractiveBackground />

            <div className="absolute top-6 right-6 z-10">
                <ThemeToggle />
            </div>

            <h1 className="relative z-10 text-6xl font-bold tracking-tight">
                Quizer
            </h1>

        </main>
    );
}
