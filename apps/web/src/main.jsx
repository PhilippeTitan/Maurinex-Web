import React from 'react'
import ReactDOM from 'react-dom/client'
import { LangProvider } from '@mx/i18n'
import BlackScreensApp from './reset/BlackScreensApp.jsx'
import './reset/black-screens.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LangProvider>
      <BlackScreensApp />
    </LangProvider>
  </React.StrictMode>,
)
