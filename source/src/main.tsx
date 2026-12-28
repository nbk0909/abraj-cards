import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import './page.css'
import App, { idOf } from './App'
import { loadSign } from './data'

async function start() {
  const root = document.getElementById('root')!
  const id = idOf(location.pathname)
  const first = id ? await loadSign(id) : null
  if (root.firstElementChild) hydrateRoot(root, <App first={first} />)
  else createRoot(root).render(<App first={first} />)
}
start()
