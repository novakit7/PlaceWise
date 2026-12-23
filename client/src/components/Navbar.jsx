function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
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
        <a
          className="text-sm font-medium text-slate-600 hover:text-blue-700"
          href="#prediction"
        >
          Prediction tool
        </a>
      </nav>
    </header>
  )
}

export default Navbar
