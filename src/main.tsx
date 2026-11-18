import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import '@fontsource-variable/nunito/wght.css'
import './index.css'
import App from './App'
import { upgradeOldLink } from './lib/route'
import { loadServer } from './lib/server'
import { upgradeOldSaves } from './lib/shop'

// hash urls so the one-file build works from file://
upgradeOldLink()
upgradeOldSaves()

loadServer().finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      {/* go() needs sync page changes for the view transition */}
      <HashRouter useTransitions={false}>
        <App />
      </HashRouter>
    </StrictMode>,
  ),
)
