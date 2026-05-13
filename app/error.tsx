'use client';
export default function ErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-slate-50">
      <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong!</h1>
      <pre className="text-sm text-slate-500 mb-6">{error.message}</pre>
      <button onClick={() => reset()} className="px-4 py-2 bg-slate-900 text-white rounded-md">Try again</button>
    </div>
  );
}
