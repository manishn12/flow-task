import { createRoot } from 'react-dom/client'
import GlobalLoader from '@components/GlobalLoader/GlobalLoader'
import App from './App.jsx'
import '@styles/_global.scss'
import '@store/themeStore';
import { Toaster } from 'sonner'

createRoot(document.getElementById('root')).render(
  <>
    <App />
    <GlobalLoader />
    <Toaster position='top-center' richColors />
  </>
)
