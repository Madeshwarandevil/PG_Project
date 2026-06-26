function TopNav({ user, onLogout }) {
  return (
    <nav className="flex items-center justify-between rounded-[28px] border border-white/60 bg-white/70 px-5 py-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)] backdrop-blur-xl max-sm:flex-col max-sm:items-start max-sm:gap-3">
      <div className="flex items-center gap-3">
        <span className="h-3 w-3 rounded-full bg-gradient-to-br from-cyan-500 to-sky-500 shadow-[0_0_0_8px_rgba(34,211,238,0.16)]" />
        <div>
          <p className="m-0 text-lg font-extrabold text-slate-900">Interview Vision</p>
          <p className="m-0 text-xs font-medium text-slate-500">AI Interview Preparation System</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-900">
          {user.name}
        </span>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-800 transition hover:bg-sky-50"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}

export default TopNav
