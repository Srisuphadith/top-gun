import { useState, useEffect } from 'react'
import Deff from './pages/defensive'
import Offen from './pages/offensive'
import Home from './pages/home'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useSocket } from './hooks/useSocket'


const base_url = "https://tesa-api.crma.dev/api"
async function tesa_api(cam_id: string = "9d8a612c-5d14-4743-b028-f25dbd130566") {
  const res = await fetch(`${base_url}/object-detection/info/${cam_id}`, {
    method: "GET",
    headers: { "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e" }
  })
  return res
}
async function uav_detect(cam_id: string = "9d8a612c-5d14-4743-b028-f25dbd130566") {
  const res = await fetch(`${base_url}/object-detection/${cam_id}`, {
    method: "GET",
    headers: { "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e" }
  })
  return res
}





function App() {
  const cameraId = '9d8a612c-5d14-4743-b028-f25dbd130566';
  const [isEnabled, setIsEnabled] = useState(true);
  const { socket, realtimeData, isConnected } = useSocket(cameraId, isEnabled);
  useEffect(() => {
    // const ft = async () => {
    //   const res = await uav_detect()
    //   if (res.ok) {
    //     const data = await res.json()
    //     console.log(data)
    //   }
    // }
    // ft()
    if (realtimeData) {
      console.log('New detection received:', realtimeData);
      // Process the new detection data
      // เช่น เพิ่มเข้า state array, แสดงบนแผนที่, etc.
    }
  }, [realtimeData])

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
