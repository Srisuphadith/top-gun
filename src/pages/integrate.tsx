import '../integrate.css'
import { useRef, useEffect, useState } from 'react'
import mapboxgl, { Marker } from 'mapbox-gl'
import { useSocket } from '../hooks/useSocket'
import 'mapbox-gl/dist/mapbox-gl.css';
import createThread from './createThread';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";



async function uav_detect(cam_id: string) {
    const res = await fetch(`${BASE_URL}/api/object-detection/${cam_id}`, {
        method: "GET",
        headers: { "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e" }
    })
    return res
}

export default function Integrate() {
    const mapRef = useRef()
    const mapContainerRef = useRef()
    const cameraId1 = import.meta.env.VITE_CAM_ID_OFFENSE || ""; //cam1
    const cameraId2 = import.meta.env.VITE_CAM_ID_DEFENSE || ""; //cam2

    const [isEnabled, setIsEnabled] = useState(true);
    const { socket, realtimeData1, realtimeData2, isConnected } = useSocket(cameraId1,cameraId2, isEnabled);

    useEffect(() => {
        //Web socket real-time data
        if (realtimeData1) {
            const da = realtimeData1.objects
            console.log(da)
            for (let i in da) {
                createThread(realtimeData1.image_path, da[i].lat, da[i].lng, da[i].size, da[i].obj_id, realtimeData1.timestamp, 'def')
            }
        }
        if (realtimeData2) {
            const da = realtimeData2.objects
            console.log(da)
            for (let i in da) {
                createThread(realtimeData2.image_path, da[i].lat, da[i].lng, da[i].size, da[i].obj_id, realtimeData2.timestamp, 'off')
            }
        }
        //Old data
        const ft1 = async () => {
            const res = await uav_detect(cameraId1)
            if (res.ok && !realtimeData1) {
                const data = await res.json()
                if (data.data.length != 0) {
                    const his = data.data
                    // console.log(his)
                    for (let i in his) {
                        const d = his[i].objects
                        // console.log(his[i])
                        for (let j in d) {
                            // console.log(d[j])
                            createThread(his[i].image_path, d[j].lat, d[j].lng, d[j].size, d[j].obj_id, his[i].timestamp, 'def')
                        }
                    }
                }
            }
        }
        ft1()

        const ft2 = async () => {
            const res = await uav_detect(cameraId2)
            if (res.ok && !realtimeData2) {
                const data = await res.json()
                if (data.data.length != 0) {
                    const his = data.data
                    // console.log(his)
                    for (let i in his) {
                        const d = his[i].objects
                        // console.log(his[i])
                        for (let j in d) {
                            // console.log(d[j])
                            createThread(his[i].image_path, d[j].lat, d[j].lng, d[j].size, d[j].obj_id, his[i].timestamp, 'off')
                        }
                    }
                }
            }
        }
        ft2()
        mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ""
        mapRef.current = new mapboxgl.Map({
            container: mapContainerRef.current,
            center: [101.1644, 14.3014],
            zoom: 15
        });
        return () => {
            mapRef.current.remove()
        }
    }, [realtimeData1, realtimeData2])


    return (
        <>
            <div id="content-container">
                <div id="top-container">
                    <div id="left-def">
                        <div className='head-content' id="def-head">Defensive</div>
                        <div className="thread-content" id="deff-thread">
                            {/* <div className="obj">
                                <div id="left-obj"></div>
                            </div> */}
                        </div>
                    </div>
                    <div id="inte-maps">
                        <div id='map-container' ref={mapContainerRef} />
                    </div>
                    <div id="right-off">
                        <div className='head-content' id="off-head">Offensive</div>
                        <div className="thread-content" id="off-thread">

                        </div>
                    </div>
                </div>
                <div id='bottom-container'>

                </div>
            </div>

        </>
    )
}