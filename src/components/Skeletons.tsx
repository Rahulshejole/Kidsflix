// Movie Details Skeleton
export const MovieDetailsSkeleton = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Navbar Skeleton */}
      <div className="sticky top-0 z-50 bg-slate-800/50 backdrop-blur-lg h-16"></div>

      {/* Backdrop Skeleton */}
      <div className="relative h-96 overflow-hidden bg-gradient-to-b from-slate-800 to-slate-900 animate-pulse"></div>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-4 -mt-32 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Poster Skeleton */}
          <div className="md:col-span-1">
            <div className="rounded-2xl overflow-hidden shadow-2xl bg-slate-800 h-96 animate-pulse"></div>
          </div>

          {/* Details Skeleton */}
          <div className="md:col-span-3 space-y-6">
            {/* Title Skeleton */}
            <div>
              <div className="h-12 bg-slate-800 rounded-lg animate-pulse mb-3"></div>
              <div className="h-6 bg-slate-800 rounded-lg animate-pulse w-2/3"></div>
            </div>

            {/* Info Cards Skeleton */}
            <div className="flex flex-wrap gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-slate-800 rounded animate-pulse"></div>
                  <div>
                    <div className="h-4 bg-slate-800 rounded w-16 animate-pulse mb-2"></div>
                    <div className="h-6 bg-slate-800 rounded w-24 animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Genres Skeleton */}
            <div>
              <div className="h-4 bg-slate-800 rounded w-20 animate-pulse mb-3"></div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-6 bg-slate-800 rounded-full w-20 animate-pulse"></div>
                ))}
              </div>
            </div>

            {/* Overview Skeleton */}
            <div>
              <div className="h-4 bg-slate-800 rounded w-20 animate-pulse mb-2"></div>
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-4 bg-slate-800 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Trailer Skeleton */}
        <div className="mt-16">
          <div className="h-8 bg-slate-800 rounded w-32 animate-pulse mb-6"></div>
          <div className="rounded-2xl overflow-hidden bg-slate-800 aspect-video animate-pulse shadow-2xl"></div>
        </div>

        {/* Reviews Skeleton */}
        <div className="mt-16 mb-12">
          <div className="h-8 bg-slate-800 rounded w-32 animate-pulse mb-6"></div>
          <div className="grid gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-800/50 rounded-xl p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-5 bg-slate-700 rounded w-32 animate-pulse"></div>
                  <div className="h-6 bg-slate-700 rounded w-16 animate-pulse"></div>
                </div>
                <div className="space-y-2">
                  {[1, 2].map((j) => (
                    <div key={j} className="h-4 bg-slate-700 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Shimmer effect for skeleton
export const SkeletonShimmer = () => (
  <style>{`
    @keyframes shimmer {
      0% { opacity: 0.5; }
      50% { opacity: 1; }
      100% { opacity: 0.5; }
    }
    .animate-pulse {
      animation: shimmer 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
  `}</style>
);
