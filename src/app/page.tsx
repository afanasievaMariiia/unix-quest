import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-6 relative overflow-hidden">

      {/* Static star dots */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} className="absolute rounded-full bg-white animate-star-twinkle"
            style={{
              left: `${(i * 7 + 13) % 100}%`,
              top: `${(i * 11 + 7) % 100}%`,
              width: i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5,
              height: i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5,
              animationDelay: `${(i * 0.3) % 4}s`,
              animationDuration: `${2 + (i % 4)}s`,
            }} />
        ))}
      </div>

      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10 blur-3xl bg-indigo-500 pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-3 animate-bounce-slow">😺</div>
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight" style={{ fontFamily: 'var(--font-poppins)' }}>
            Prof. Whiskers Academy
          </h1>
          <p className="text-white/40">Learn developer tools through interactive challenges 🐾</p>
        </div>

        {/* Game cards */}
        <div className="space-y-4 mb-8">
          <Link href="/unix-quest"
            className="group block bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-sky-500/30 rounded-2xl p-5 transition-all hover:scale-[1.01] hover:shadow-lg hover:shadow-sky-900/20">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-sky-500/10 flex items-center justify-center text-3xl shrink-0">🧭</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-white font-bold text-lg" style={{ fontFamily: 'var(--font-poppins)' }}>Unix Quest</span>
                  <span className="text-sky-400 text-xs bg-sky-400/10 px-2 py-0.5 rounded-full">25 challenges</span>
                </div>
                <p className="text-white/40 text-sm">Master Unix CLI commands — navigation, files, searching, pipes & more</p>
              </div>
              <div className="text-white/20 group-hover:text-white/50 transition-colors text-xl shrink-0">→</div>
            </div>
            <div className="flex gap-2 mt-3 ml-[4.5rem]">
              {['🧭 Nav', '📁 Files', '👁️ View', '🔍 Search', '🔗 Pipes'].map(tag => (
                <span key={tag} className="text-white/20 text-xs bg-white/[0.04] px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          </Link>

          <Link href="/git-quest"
            className="group block bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-500/30 rounded-2xl p-5 transition-all hover:scale-[1.01] hover:shadow-lg hover:shadow-emerald-900/20">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-emerald-500/10 flex items-center justify-center text-3xl shrink-0">🌿</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-white font-bold text-lg" style={{ fontFamily: 'var(--font-poppins)' }}>Git Quest</span>
                  <span className="text-emerald-400 text-xs bg-emerald-400/10 px-2 py-0.5 rounded-full">25 challenges</span>
                </div>
                <p className="text-white/40 text-sm">Master git commands — commits, branches, remotes, history & more</p>
              </div>
              <div className="text-white/20 group-hover:text-white/50 transition-colors text-xl shrink-0">→</div>
            </div>
            <div className="flex gap-2 mt-3 ml-[4.5rem]">
              {['🐣 Basics', '📸 Commits', '🌿 Branches', '🌐 Remotes', '🔍 History'].map(tag => (
                <span key={tag} className="text-white/20 text-xs bg-white/[0.04] px-2 py-0.5 rounded-full">{tag}</span>
              ))}
            </div>
          </Link>
        </div>

        <p className="text-center text-white/20 text-xs">
          Purring sounds on correct answers 🐱 · Meows on wrong ones 🙀 · Toggle 🔊 in-game
        </p>
      </div>
    </div>
  );
}
