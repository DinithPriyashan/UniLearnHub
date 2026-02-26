import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster position="top-right" toastOptions={{
        style: { background: '#0f1c4d', color: '#e0e8ff', border: '1px solid #1a35af' },
        success: { iconTheme: { primary: '#10b981', secondary: '#080e28' } },
        error: { iconTheme: { primary: '#f43f5e', secondary: '#080e28' } },
      }} />
    </BrowserRouter>
  </React.StrictMode>
)
