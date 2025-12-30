const ControlCenter = ({ onClose = () => {}, status = 'RUNNING', lastCommand = 'docker-compose ps libretranslate', commandOutput = 'LibreTranslate container is running and healthy', showClose = true }) => {
  // UI-only: buttons are non-functional (no state mutation)
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative bg-gradient-to-br from-zinc-900/98 to-black/98 backdrop-blur-xl border-2 border-orange-500/40 rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-yellow-500/5 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1/2 bg-orange-500/10 blur-3xl rounded-full pointer-events-none" />
        <div className="relative bg-gradient-to-r from-zinc-900 to-zinc-800 border-b border-orange-500/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50 animate-pulse" />
              </div>
              <div className="flex items-center gap-2 ml-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-yellow-600 shadow-lg">
                  <span>🖥️</span>
                </div>
                <div>
                  <h3 className="text-base font-bold bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent font-mono">
                    LibreTranslate Control Center
                  </h3>
                  <p className="text-xs text-zinc-500 font-mono">docker-compose • system management</p>
                </div>
              </div>
            </div>
            {showClose && (
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-all hover:rotate-90">
                <span className="text-2xl text-zinc-400 hover:text-orange-400">×</span>
              </button>
            )}
          </div>
        </div>

        <div className="relative p-6 space-y-6">
          <div className="grid grid-cols-4 gap-3">
            <div className="group relative bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/30 rounded-xl p-4 hover:scale-105 transition-all">
              <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Status</span>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
              </div>
              <p className="text-xl font-bold text-white">{status}</p>
              <p className="text-xs text-emerald-400/60 font-mono mt-1">200 OK</p>
            </div>
            <div className="group relative bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 rounded-xl p-4 hover:scale-105 transition-all">
              <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">Uptime</span>
                <span>⚡</span>
              </div>
              <p className="text-xl font-bold text-white">24h</p>
              <p className="text-xs text-blue-400/60 font-mono mt-1">99.8%</p>
            </div>
            <div className="group relative bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 rounded-xl p-4 hover:scale-105 transition-all">
              <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-purple-400 font-bold uppercase tracking-wider">Memory</span>
                <span>💾</span>
              </div>
              <p className="text-xl font-bold text-white">2.1GB</p>
              <p className="text-xs text-purple-400/60 font-mono mt-1">of 4GB</p>
            </div>
            <div className="group relative bg-gradient-to-br from-orange-500/10 to-yellow-600/5 border border-orange-500/30 rounded-xl p-4 hover:scale-105 transition-all">
              <div className="absolute inset-0 bg-orange-500/5 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity" />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-orange-400 font-bold uppercase tracking-wider">CPU</span>
                <span>🧠</span>
              </div>
              <p className="text-xl font-bold text-white">12%</p>
              <p className="text-xs text-orange-400/60 font-mono mt-1">4 cores</p>
            </div>
          </div>

          <div className="bg-black/60 border border-zinc-700/50 rounded-xl overflow-hidden shadow-inner font-mono">
            <div className="bg-zinc-900/80 border-b border-zinc-700/50 px-4 py-2 flex items-center gap-2">
              <span>💻</span>
              <span className="text-xs text-zinc-400">console output</span>
              <div className="ml-auto flex gap-1">
                <div className="w-6 h-0.5 bg-zinc-600 rounded" />
                <div className="w-6 h-0.5 bg-zinc-600 rounded" />
              </div>
            </div>
            <div className="p-4 space-y-2 max-h-32 overflow-y-auto">
              <div className="flex items-start gap-2">
                <span className="text-emerald-400 select-none">$</span>
                <span className="text-zinc-400 text-sm">{lastCommand}</span>
              </div>
              <div className="pl-4 text-sm text-emerald-400 leading-relaxed">
                {commandOutput}
              </div>
              <div className="flex items-center gap-2 pl-4">
                <span className="text-emerald-400 text-sm">✓</span>
                <span className="text-zinc-500 text-sm">Completed in 0.3s</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-yellow-500/5 to-orange-500/5 rounded-2xl blur-xl" />
            <div className="relative grid grid-cols-4 gap-3 p-1 bg-zinc-900/30 backdrop-blur-xl rounded-2xl border border-zinc-700/30">
              <PowerButton
                variant="emerald"
                icon="⏻"
                label="Start"
                sublabel="up -d"
                onClick={() => { /* UI-only: no action */ }}
              />
              <PowerButton
                variant="rose"
                icon="⏻"
                label="Stop"
                sublabel="down"
                onClick={() => { /* UI-only: no action */ }}
              />
              <button className="group relative p-5 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <span className="w-6 h-6 mb-2 text-white mx-auto block text-center drop-shadow-lg">🔁</span>
                  <span className="block text-sm font-bold text-white uppercase tracking-wide">Restart</span>
                  <span className="block text-xs text-blue-200/60 mt-1 font-mono">restart</span>
                </div>
              </button>
              <button className="group relative p-5 bg-gradient-to-br from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-orange-500/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <span className="w-6 h-6 mb-2 text-black mx-auto block text-center drop-shadow-lg">⚡</span>
                  <span className="block text-sm font-bold text-black uppercase tracking-wide">Status</span>
                  <span className="block text-xs text-black/60 mt-1 font-mono">ps</span>
                </div>
              </button>
            </div>
          </div>

          <details className="group">
            <summary className="cursor-pointer list-none">
              <div className="flex items-center justify-between p-4 bg-zinc-900/30 border border-zinc-700/30 rounded-xl hover:border-orange-500/30 transition-all">
                <div className="flex items-center gap-3">
                  <span>⚙️</span>
                  <span className="text-sm font-semibold text-zinc-300">Advanced Options</span>
                </div>
                <span className="text-zinc-500 group-open:rotate-180 transition-transform">▼</span>
              </div>
            </summary>
            <div className="mt-3 p-4 bg-zinc-900/20 border border-zinc-700/20 rounded-xl space-y-3">
              <button className="w-full p-3 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700 rounded-lg text-left transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-300 group-hover:text-orange-400 transition-colors">View Logs</p>
                    <p className="text-xs text-zinc-500 font-mono">docker-compose logs -f</p>
                  </div>
                  <span>💻</span>
                </div>
              </button>
              <button className="w-full p-3 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700 rounded-lg text-left transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-300 group-hover:text-orange-400 transition-colors">Pull Latest Image</p>
                    <p className="text-xs text-zinc-500 font-mono">docker-compose pull</p>
                  </div>
                  <span>⚡</span>
                </div>
              </button>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};
