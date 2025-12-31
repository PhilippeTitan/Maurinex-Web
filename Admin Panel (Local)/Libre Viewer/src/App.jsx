import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider } from './AuthContext'; // Import AuthProvider
import useDocker from './useDocker'; // Import useDocker
import ControlCenter from './ControlCenter'; // Import ControlCenter
import Carousel from './Carousel'; // Import Carousel

function App() {
  const [showCarousel, setShowCarousel] = useState(false);

  // Correctly destructure ALL the values from the hook, including getStatus
  const {
    status,
    metrics,
    commandOutput,
    lastCommand,
    isLoading,
    start,
    stop,
    restart,
    getStatus, // <-- Added this
    getLogs,
    pull
  }
  = useDocker();

  // Fetch initial status when the component mounts
  useEffect(() => {
    getStatus();
  }, [getStatus]);

  const adminView = (
     <ControlCenter
        status={status}
        metrics={metrics}
        lastCommand={lastCommand}
        commandOutput={commandOutput}
        isLoading={isLoading}
        // Pass the correct functions from the hook
        onStart={start}
        onStop={stop}
        onRestart={restart}
        onStatus={getStatus} // <-- Correctly passing getStatus
        onLogs={getLogs}
        onPull={pull}
        onClose={() => { /* no-op */ }}
        showClose={false}
      />
  );

  return (
    <div className="flex h-screen bg-zinc-950 text-gray-200">
      <aside className="w-24 bg-gradient-to-b from-gray-900 to-black flex-shrink-0 flex items-start justify-center p-4 shadow-lg relative z-[60]"> {/* Added relative z-[60] here */}
        <button
          id="adminToggle"
          aria-pressed={showCarousel}
          onClick={() => setShowCarousel(!showCarousel)}
          className="bg-gray-800 text-yellow-200 font-bold py-3 px-4 rounded-lg cursor-pointer hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
          {showCarousel ? 'SHOW ADMIN' : 'SHOW CAROUSEL'}
        </button>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        <div className="w-full h-full max-w-5xl mx-auto">
          <Carousel />
        </div>
      </main>

      {/* Render adminView (ControlCenter) as an overlay when showCarousel is false */}
      {!showCarousel && adminView}
    </div>
  );
}

export default App;
