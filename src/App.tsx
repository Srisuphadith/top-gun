import { useState } from 'react'

import Deff from './pages/defensive'
import Offen from './pages/offensive'
import Home from './pages/home'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='defensive' element={<Deff />} />
          <Route path='offensive' element={<Offen />} />
        </Routes>
      </BrowserRouter >
    </>
  )
}

export default App
