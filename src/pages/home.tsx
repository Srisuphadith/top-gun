// import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { useEffect, useState } from 'react';
import { useSocket } from '../hooks/useSocket'
// import { MarkerClusterer } from '@googlemaps/markerclusterer';
// import type { Marker } from '@googlemaps/markerclusterer';
// import { useState } from 'react';
import '../index.css'
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function tesa_api(cam_id: string = "9d8a612c-5d14-4743-b028-f25dbd130566") {
    const res = await fetch(`${BASE_URL}/api/object-detection/info/${cam_id}`, {
        method: "GET",
        headers: { "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e" }
    })
    return res
}
async function uav_detect(cam_id: string = "9d8a612c-5d14-4743-b028-f25dbd130566") {
    const res = await fetch(`${BASE_URL}/api/object-detection/${cam_id}`, {
        method: "GET",
        headers: { "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e" }
    })
    return res
}
export default function Home() {

    const apik = import.meta.env.VITE_GOOGLE_API_KEY || ""

    const cameraId = '9d8a612c-5d14-4743-b028-f25dbd130566'; //cam1
    const [isEnabled, setIsEnabled] = useState(true);
    const { socket, realtimeData, isConnected } = useSocket(cameraId, isEnabled);
    const [uav_log, setLog] = useState();

    useEffect(() => {
        const ft = async () => {
            const res = await uav_detect()
            if (res.ok && !realtimeData) {
                const data = await res.json()
                if (data.data.length != 0) {
                    console.log(`${BASE_URL}${data.data.at(-1).image_path}`)
                    document.getElementById("imm")!.src = `${BASE_URL}${data.data.at(-1).image_path}`
                }
            }
        }
        ft()
        if (realtimeData) {
            console.log('New detection received:', realtimeData);
            document.getElementById("imm")!.src = `${BASE_URL}${realtimeData.image_path}`
            // Process the new detection data
            // เช่น เพิ่มเข้า state array, แสดงบนแผนที่, etc.
        }
    }, [realtimeData])
    return (
        <>
            <div className="container">
                <div className="left">
                    <div>Defensive</div>
                </div>
                <div className="center">

                </div>
                <div className="right">
                    <div>Offensive</div>
                    <img width={"100%"} id="imm" alt='Offense img' src="src/pages/20251110_140032.jpg"></img>
                </div>
            </div>

        </>
    )
}
