import { useState, useCallback, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3001/api/libretranslate';
// This token must match the one in `backend/server.js`
const SECRET_TOKEN = 'a3b6d9f8-8c1e-4b7f-9d3c-6a2b8e1d4f7c';

function useDocker() {
  const [status, setStatus] = useState('UNKNOWN');
  const [metrics, setMetrics] = useState({ cpu: '--', memory: '--' });
  const [commandOutput, setCommandOutput] = useState('Awaiting command...');
  const [lastCommand, setLastCommand] = useState('none');
  const [isLoading, setIsLoading] = useState(false);

  const makeApiCall = useCallback(async (endpoint, method = 'POST', commandName = '') => {
    setIsLoading(true);
    const fullCommandName = `docker-compose ${commandName || endpoint}`;
    setLastCommand(fullCommandName);
    setCommandOutput(`Executing: ${fullCommandName}...`);

    try {
      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method,
        headers: {
          'Authorization': `Bearer ${SECRET_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();

      if (!result.success) {
        setCommandOutput(result.message || result.error || 'An unknown error occurred.');
        setStatus('ERROR');
      } else {
        setCommandOutput(result.output || result.message);
        // For status calls, the new status and metrics are in the payload
        if (result.status) setStatus(result.status);
        if (result.metrics) setMetrics(result.metrics);
      }
      
      // If this was an action, refresh the full status afterwards
      if (method === 'POST') {
        // Use a slight delay to allow docker to update its state
        setTimeout(() => getFullStatus(), 1000);
      }

    } catch (err) {
      setCommandOutput(`Failed to connect to backend: ${err.message}`);
      setStatus('ERROR');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getFullStatus = useCallback(async () => {
    try {
      // Do not set `isLoading` or change `lastCommand` for periodic status checks
      const response = await fetch(`${API_BASE_URL}/full-status`, {
         method: 'GET',
         headers: { 'Authorization': `Bearer ${SECRET_TOKEN}` }
      });
      const result = await response.json();
      if (result.success) {
        setStatus(result.status);
        setMetrics(result.metrics);
        // Update the console output only when there is meaningful output
        if (result.output) setCommandOutput(result.output);
      } else {
        setStatus('ERROR');
        setCommandOutput(result.message || 'Failed to get status.');
      }
    } catch (err) {
      setStatus('ERROR');
      setCommandOutput(`Failed to connect to backend for status check: ${err.message}`);
    }
  }, []);

  // Fetch initial status on mount
  useEffect(() => {
    // Run once immediately and then poll every 4 seconds
    getFullStatus();
    const intervalId = setInterval(() => {
      getFullStatus();
    }, 4000);
    return () => clearInterval(intervalId);
  }, [getFullStatus]);


  return {
    status,
    metrics,
    commandOutput,
    lastCommand,
    isLoading,
    // Map actions to the API call helper
    // `start` now calls `ensure-start` which will bring Docker up if needed
    // and then start the libretranslate container.
    start: () => makeApiCall('ensure-start', 'POST'),
    stop: () => makeApiCall('stop', 'POST'),
    restart: () => makeApiCall('restart', 'POST'),
    pull: () => makeApiCall('pull', 'POST'),
    getLogs: () => makeApiCall('logs', 'GET'),
    getStatus: getFullStatus, // getStatus now points to the full status refresh
  };
}
export default useDocker;