export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Heritage is Live!</h1>
        <p className="mt-4">The root page works.</p>
        <a href="/dashboard" className="mt-6 inline-block bg-blue-600 px-4 py-2 rounded">
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}