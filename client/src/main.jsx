import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@contexts/ThemeContext.jsx'
import GlobalLoader from '@components/GlobalLoader/GlobalLoader'
import App from './App.jsx'
import '@styles/_global.scss'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
      <GlobalLoader />
    </ThemeProvider>
  </StrictMode>,
)
