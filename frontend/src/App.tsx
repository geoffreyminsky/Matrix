function App() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-900">
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight">Matrix</h1>
        <p className="mt-3 text-slate-600">
          Tailwind CSS is now configured for this frontend. Start building UI with utility
          classes directly in your components.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
            Tailwind Ready
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
            Vite Plugin Enabled
          </span>
        </div>
      </section>
    </main>
  )
}

export default App
