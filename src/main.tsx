import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import MapView from './Maps/Map'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    
    {/* <App /> */}
    <MapView />
    
  </StrictMode>,
)
