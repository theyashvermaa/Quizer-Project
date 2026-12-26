export const SkeletonBlock = ({ className = '' }) => (
    <div className={`skeleton-shimmer rounded-lg ${className}`} aria-hidden="true" />
);

export const CardGridSkeleton = ({ count = 3 }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
        {Array.from({ length: count }).map((_, index) => (
            <div
                key={index}
                className="bg-surface/80 border border-border rounded-2xl p-6 shadow-md space-y-4"
            >
                <div className="flex items-start justify-between gap-3">
                    <SkeletonBlock className="h-6 w-2/3" />
                    <SkeletonBlock className="h-5 w-16 rounded-full" />
                </div>
                <SkeletonBlock className="h-4 w-full" />
                <SkeletonBlock className="h-4 w-4/5" />
                <SkeletonBlock className="h-14 w-full rounded-xl" />
                <SkeletonBlock className="h-10 w-full rounded-lg" />
            </div>
        ))}
    </div>
);

export const ListSkeleton = ({ count = 3 }) => (
    <div className="space-y-4" aria-busy="true">
        {Array.from({ length: count }).map((_, index) => (
            <div
                key={index}
                className="bg-surface/80 border border-border rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
                <div className="space-y-2.5 flex-1">
                    <div className="flex items-center gap-2">
                        <SkeletonBlock className="h-5 w-48" />
                        <SkeletonBlock className="h-5 w-20 rounded-full" />
                    </div>
                    <SkeletonBlock className="h-3.5 w-64 max-w-full" />
                </div>
                <SkeletonBlock className="h-8 w-24 rounded-lg" />
            </div>
        ))}
    </div>
);

export const DetailSkeleton = () => (
    <div className="space-y-6" aria-busy="true">
        <div className="bg-surface/80 border border-border rounded-2xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row justify-between gap-6">
            <div className="space-y-3 flex-1">
                <SkeletonBlock className="h-4 w-28" />
                <SkeletonBlock className="h-8 w-2/3" />
                <SkeletonBlock className="h-4 w-1/2" />
            </div>
            <SkeletonBlock className="h-16 w-48 rounded-xl shrink-0" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className="bg-surface/80 border border-border rounded-2xl p-5 shadow-md space-y-2"
                >
                    <SkeletonBlock className="h-3.5 w-24" />
                    <SkeletonBlock className="h-8 w-16" />
                </div>
            ))}
        </div>

        <ListSkeleton count={3} />
    </div>
);

export const PageSkeleton = () => (
    <div className="min-h-screen bg-bg text-fg">
        {/* Skeleton Navbar */}
        <div className="w-full h-[86px] bg-surface/80 border-b border-border px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <SkeletonBlock className="w-[62px] h-[62px] rounded-xl" />
                <SkeletonBlock className="h-8 w-28" />
            </div>
            <div className="hidden lg:flex items-center gap-2">
                {[0, 1, 2, 3, 4].map((i) => (
                    <SkeletonBlock key={i} className="h-8 w-20 rounded-full" />
                ))}
            </div>
            <SkeletonBlock className="h-9 w-24 rounded-lg" />
        </div>

        <div className="max-w-7xl mx-auto px-6 py-10 space-y-8">
            <div className="bg-surface/80 border border-border rounded-2xl p-8 space-y-3">
                <SkeletonBlock className="h-3.5 w-28" />
                <SkeletonBlock className="h-9 w-64 max-w-full" />
                <SkeletonBlock className="h-4 w-96 max-w-full" />
            </div>
            <CardGridSkeleton count={3} />
        </div>
    </div>
);
