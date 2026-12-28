import { renderToString } from 'react-dom/server'
import App from './App'
import { signs, type Sign } from './data'

const all = import.meta.glob<Sign>('./data/signs/*.json', { import: 'default', eager: true })
const byId = Object.fromEntries(Object.values(all).map((s) => [s.id, s]))
export const full = signs.map((s) => byId[s.id])
export const render = (id: string | null) => renderToString(<App first={id ? byId[id] : null} />)
