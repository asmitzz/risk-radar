export default function Loading() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin text-6xl mb-4">⚙️</div>
        <p className="text-xl text-zinc-600 dark:text-zinc-400">
          Loading Recording Gap Radar...
        </p>
      </div>
    </div>
  );
}

