const ControlCenter = ({ 
  onClose,
  status,
  metrics,
  lastCommand,
  commandOutput,
  isLoading,
  showClose,
  onStart,
  onStop,
  onRestart,
  onStatus,
  onLogs,
  onPull
}) => {

  const statusIndicator = {
    RUNNING: 'bg-emerald-500 animate-pulse',
    STOPPED: 'bg-rose-500',
    UNKNOWN: 'bg-yellow-500',
    ERROR: 'bg-red-600',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
       {isLoading && (
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10 bg-blue-500/80 text-white px-4 py-2 rounded-lg shadow-lg animate-pulse">
            Executing command...
        </div>
      )}
      <div className="relative bg-gradient-to-br from-zinc-900/98 to-black/98 backdrop-blur-xl border-2 border-orange-500/40 rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden">
        <div className="relative bg-gradient-to-r from-zinc-900 to-zinc-800 border-b border-orange-500/30 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"/>
                <div className="w-3 h-3 rounded-full bg-yellow-500"/>
                <div className={`w-3 h-3 rounded-full ${statusIndicator[status] || 'bg-gray-500'}`} />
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
            <div className="group relative bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/30 rounded-xl p-4">
              <div className={`absolute top-4 right-4 w-2 h-2 rounded-full shadow-lg ${statusIndicator[status] || 'bg-gray-500'}`} />
              <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Status</span>
              <p className="text-xl font-bold text-white">{status}</p>
            </div>
            <div className="group relative bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/30 rounded-xl p-4">
              <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">Uptime</span>
              <p className="text-xl font-bold text-white">--</p>
            </div>
            <div className="group relative bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/30 rounded-xl p-4">
              <span className="text-xs text-purple-400 font-bold uppercase tracking-wider">Memory</span>
               <p className="text-xl font-bold text-white truncate">{metrics.memory}</p>
            </div>
            <div className="group relative bg-gradient-to-br from-orange-500/10 to-yellow-600/5 border border-orange-500/30 rounded-xl p-4">
              <span className="text-xs text-orange-400 font-bold uppercase tracking-wider">CPU</span>
              <p className="text-xl font-bold text-white">{metrics.cpu}</p>
            </div>
          </div>

          <div className="bg-black/60 border border-zinc-700/50 rounded-xl overflow-hidden shadow-inner font-mono">
            <div className="bg-zinc-900/80 border-b border-zinc-700/50 px-4 py-2 flex items-center gap-2">
              <span>💻</span>
              <span className="text-xs text-zinc-400">console output</span>
            </div>
            <div className="p-4 space-y-2 max-h-48 overflow-y-auto text-sm text-zinc-400 whitespace-pre-wrap">
              <p className="text-emerald-400 select-none">$ {lastCommand}</p>
              <div className="leading-relaxed">{commandOutput}</div>
            </div>
          </div>

          <div className="relative">
            <div className="relative grid grid-cols-4 gap-3 p-1 bg-zinc-900/30 backdrop-blur-xl rounded-2xl border border-zinc-700/30">
              <PowerButton variant="emerald" icon="⏻" label="Start" sublabel="up -d" onClick={onStart} />
              <PowerButton variant="rose" icon="⏻" label="Stop" sublabel="down" onClick={onStop} />
              <button onClick={onRestart} className="group relative p-5 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/30 overflow-hidden">
                 <div className="relative">
                  <span className="w-6 h-6 mb-2 text-white mx-auto block text-center drop-shadow-lg">🔁</span>
                  <span className="block text-sm font-bold text-white uppercase tracking-wide">Restart</span>
                  <span className="block text-xs text-blue-200/60 mt-1 font-mono">restart</span>
                </div>
              </button>
              <div className="group relative p-5 bg-gradient-to-br from-orange-600 to-yellow-600 rounded-xl transition-all duration-300 overflow-hidden">
                <div className="relative">
                  <span className="w-6 h-6 mb-2 text-black mx-auto block text-center drop-shadow-lg">🔁</span>
                  <span className="block text-sm font-bold text-black uppercase tracking-wide">Auto</span>
                  <span className="block text-xs text-black/60 mt-1 font-mono">every 4s</span>
                </div>
              </div>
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
              <button onClick={onLogs} className="w-full p-3 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700 rounded-lg text-left transition-all group">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-zinc-300 group-hover:text-orange-400 transition-colors">View Logs</p>
                    <p className="text-xs text-zinc-500 font-mono">docker-compose logs -f</p>
                  </div>
                  <span>💻</span>
                </div>
              </button>
              <button onClick={onPull} className="w-full p-3 bg-zinc-800/50 hover:bg-zinc-700/50 border border-zinc-700 rounded-lg text-left transition-all group">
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