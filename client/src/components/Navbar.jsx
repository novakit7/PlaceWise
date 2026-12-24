function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-3 sm:px-8"
        aria-label="Main navigation"
      >
        <a
          href="#home"
          className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900"
          aria-label="PlaceWise home"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-blue-600 text-lg text-white">
            P
          </span>
          <span className="text-lg">PlaceWise</span>
        </a>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a
            className="text-xs font-medium text-slate-600 hover:text-blue-700 sm:text-sm"
            href="#api-info"
          >
            API status
          </a>
          <a
            className="text-xs font-medium text-slate-600 hover:text-blue-700 sm:text-sm"
            href="#single-prediction"
          >
            Individual
          </a>
          <a
            className="text-xs font-medium text-slate-600 hover:text-blue-700 sm:text-sm"
            href="#bulk-prediction"
          >
            Bulk CSV
          </a>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
