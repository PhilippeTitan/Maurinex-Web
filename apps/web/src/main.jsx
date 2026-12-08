import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './mobile.css'

// Skeleton loading (Youtube-style): keep layout stable while fonts/assets are still loading
document.documentElement.classList.add('mxLoading');
const clearLoading = () => document.documentElement.classList.remove('mxLoading');

const fontsReady = document.fonts?.ready?.catch?.(() => {}) ?? Promise.resolve();
const fontWaitMs = window.matchMedia?.('(max-width: 768px)').matches ? 350 : 1200;
Promise.race([
  fontsReady,
  new Promise((r) => setTimeout(r, fontWaitMs)),
]).then(() => {
  requestAnimationFrame(() => requestAnimationFrame(clearLoading));
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
