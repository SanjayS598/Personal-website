import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist-mono/wght.css'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)

if (import.meta.env.PROD && window.location.hostname === 'sanjayshankar.dev') {
  const measurementId = 'G-FF2F8R5DB7'
  window.dataLayer ??= []
  function gtag() {
    window.dataLayer.push(arguments)
  }
  gtag('js', new Date())
  gtag('config', measurementId)
  const analytics = document.createElement('script')
  analytics.async = true
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId
  document.head.append(analytics)
}
