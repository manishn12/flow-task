import { createRoot } from 'react-dom/client'
import GlobalLoader from '@components/GlobalLoader/GlobalLoader'
import App from './App.jsx'
import '@styles/_global.scss'
import '@store/themeStore'

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <GlobalLoader />
  </>
)
