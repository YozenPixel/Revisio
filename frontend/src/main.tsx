import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './app/App'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Hors ligne : le service worker est écrit au build par scripts/postbuild.mjs,
// avec la liste exacte des fichiers produits. On ne l'enregistre qu'en
// production, sinon il intercepterait les requêtes du serveur de développement
// et casserait le rechargement à chaud de Vite.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sans service worker l'application marche toujours, mais seulement en ligne.
    })
  })
}
