// import mqtt from "mqtt";
// const brokerUrl = "mqtt://localhost:1883";
// const topic = "api/offence/cmd";
// const client = mqtt.connect(brokerUrl);
// client.on("connect", () => {
//     console.log("✅ Connected to broker:", brokerUrl);

//     // Subscribe to a topic
//     client.subscribe(topic, (err) => {
//         if (!err) {
//             console.log(`📡 Subscribed to topic: ${topic}`);
//             // Publish a message
//             client.publish(topic, JSON.stringify("Hello from dashboard"));
//         } else {
//             console.error("❌ Subscribe error:", err);
//         }
//     });
// });
import { useRef, useEffect, useState, use } from 'react'
import { useSocket } from '../hooks/useSocket'
//mapbox
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css';
//material
import { Icon } from '@iconify/react';
import { Box, IconButton } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';
//type
import { type DetectedObject, type messagePayload } from '../types/detection';
//component
import createThread from '../component/createThread';
import setMarker from '../component/mapCom';
import DetectionPopup from './DetectionPopup';
//api
// import logoutAPI ,checkAPI,uav_detect from '../api/api';
//css
import '../integrate.css'
import { useNavigate } from 'react-router-dom';
//constant
const cameraId1 = import.meta.env.VITE_CAM_ID_OFFENSE || ""; //cam1
const cam1Token = import.meta.env.VITE_CAM_TOKEN_OFFENSE || "";

const cameraId2 = import.meta.env.VITE_CAM_ID_DEFENSE || ""; //cam2
const cam2Token = import.meta.env.VITE_CAM_TOKEN_DEFENSE || "";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
const ZOOM = 15
const LOCATIONS = {
    defence: { lng: 101.166279, lat: 14.297567 },
    offence: { lng: 101.171298, lat: 14.286451 },
};

if (typeof window !== 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://code.iconify.design/3/3.1.0/iconify.min.js';
    if (!document.querySelector('script[src*="iconify"]')) {
        document.head.appendChild(script);
    }
}
//util function
const cameraLocation = "offence"
const getMapCenter = (cameraLocation: string) => {
    if (cameraLocation === 'defence') return [LOCATIONS.defence.lng, LOCATIONS.defence.lat];
    if (cameraLocation === 'offence') return [LOCATIONS.offence.lng, LOCATIONS.offence.lat];
    return [101.166279, 14.297567];
};
async function uav_detect(cam_id: string, token: string) {
    const res = await fetch(`${BASE_URL}/api/object-detection/${cam_id}`, {
        method: "GET",
        headers: { "x-camera-token": token }
    })
    return res
}
async function checkAPI() {
    const res = await fetch('http://localhost:3000/api/check', {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        credentials: "include",
    })
    return res
}
async function logoutAPI() {
    const res = await fetch('http://localhost:3000/api/logout', {
        headers: { "Content-Type": "application/json" },
        method: "GET",
        credentials: "include",
    })
    return res
}


export default function Integrate() {
    const mapRef = useRef()
    const mapContainerRef = useRef()
    const selectedMarkerRef = useRef<HTMLDivElement | null>(null);
    const [selectedObject, setSelectedObject] = useState<DetectedObject | null>(null);
    const [cardPosition, setCardPosition] = useState<{ x: number; y: number } | null>(null);
    const markers = useRef<mapboxgl.Marker[]>([]);

    const markers1 = useRef<mapboxgl.Marker[]>([]);
    const [isEnabled, setIsEnabled] = useState(true);
    const [imagePath, setImg] = useState();
    const { socket, realtimeData1, realtimeData2, isConnected } = useSocket(cameraId1, cameraId2, isEnabled);
    const [message, setMess] = useState<messagePayload>(null);
    const [user, setUser] = useState("");
    const [bufLat, setlat] = useState("");
    const [bufLng, setlng] = useState("");
    const [isLid1, setL1] = useState(true);
    const [isLid2, setL2] = useState(true);
    //object
    const [person, setperson] = useState()
    //object
    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || ""
    const navigate = useNavigate()

    const handleMessage = () => {
        const text = document.getElementById('input-chat')
        if (!text) return
        if (text!.value == "") return
        const data = { timestamp: Date(), messageText: text!.value, author: user }
        setMess(data)
        try {
            fetch(import.meta.env.VITE_DB_URL || "", {
                method: "POST",
                body: JSON.stringify(data)
            })
        } catch (error) {
            console.log(error)
        }

    }

    const handleClose = () => {
        setSelectedObject(null);
        setCardPosition(null);
        selectedMarkerRef.current = null;
    };
    function goTo(pos: [number, number], zoom: number) {
        if (mapRef.current && cameraLocation) {
            mapRef.current.flyTo({
                center: pos as [number, number],
                zoom: zoom,
                duration: 200,
            });
        }
    }
    useEffect(() => {
        if (!message) return
        if (message.messageText == "") return
        const ins = document.createElement('div')
        ins!.className = "record-chat"
        ins!.innerHTML = `<span class="log">${message.timestamp}</span> <span class="author">${message.author}</span> &gt; ${message.messageText}`
        document.getElementById('insert-chat')!.appendChild(ins)
    }, [message])

    useEffect(() => {
        (async () => {
            try {
                const res = await checkAPI()
                if (!res.ok) { navigate('/') }
                const data = await res.json()
                // console.log(data)
                if (!data.success) { navigate('/') }
                setUser(data.username)
            } catch (error) {
                navigate('/')
            }

            const res = await fetch('http://localhost:2222/message')
            if (!res.ok) return
            const data = await res.json()
            data.forEach((u) => {
                if (typeof u == 'object') {
                    const ins = document.createElement('div')
                    ins!.className = "record-chat"
                    ins!.innerHTML = ins!.innerHTML = `<span class="log">${u.timestamp}</span> <span class="author">${u.author}</span> &gt; ${u.messageText}`
                    document.getElementById('insert-chat')!.appendChild(ins)
                }
            });

        })();


        mapRef.current = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: 'mapbox://styles/mapbox/satellite-streets-v12',
            center: getMapCenter(cameraLocation) as [number, number],
            zoom: 15,
        });
        mapRef.current.on('click', async (e) => {
            const clickedLngLat = e.lngLat;
            const longitude = clickedLngLat.lng;
            const latitude = clickedLngLat.lat;
            const el = document.createElement('div')
            el!.style.width = "20px"
            el!.style.height = "20px"
            el!.style.backgroundColor = "red"
            el!.style.borderRadius = "50%"
            const marker = new mapboxgl.Marker(el)
                .setLngLat([longitude, latitude])
                .addTo(mapRef.current!);
            markers1.current.push(marker);
            const res = await fetch("http://localhost:3000/api/matlab", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ lng: longitude, lat: latitude }),
            })
            if (!res.ok) return

            // client.publish(topic, JSON.stringify({"lng":longitude,"lat":latitude}));

            console.log(`Clicked Longitude: ${longitude}, Latitude: ${latitude}`);

            // You can also display these coordinates in an HTML element, for example:
            // document.getElementById('coordinates-display').innerHTML = `Lng: ${longitude}, Lat: ${latitude}`;
        });
        const ft1 = async () => {
            const res = await uav_detect(cameraId1, cam1Token)
            if (res.ok && !realtimeData1) {
                const data = await res.json()
                if (data.data.length != 0) {
                    const his = data.data
                    // get multiple image with multiple object 
                    for (let i in his) {
                        const d = his[i].objects
                        // get array object
                        for (let j in d) {
                            // loop array object
                            const cn = createThread(his[i].image_path, d[j].lat, d[j].lng, d[j].size, d[j].obj_id, his[i].timestamp, d[j].type, d[j].objective, 'def')
                            cn!.addEventListener('click', () => {
                                goTo([d[j].lng, d[j].lat], ZOOM)
                            })
                            const el = setMarker(d[j])
                            el.addEventListener('click', (e) => {
                                e.stopPropagation();
                                setSelectedObject(d[j]);
                                setImg(his[i].image_path)
                                selectedMarkerRef.current = el;
                                goTo([d[j].lng, d[j].lat], ZOOM)
                                const rect = el.getBoundingClientRect();
                                setCardPosition({
                                    x: rect.left + rect.width / 2,
                                    y: rect.top,
                                });
                            });
                            const lat = typeof d[j].lat === 'number' ? d[j].lat : parseFloat(d[j].lat);
                            const lng = typeof d[j].lng === 'number' ? d[j].lng : parseFloat(d[j].lng);

                            const marker = new mapboxgl.Marker(el)
                                .setLngLat([lng, lat])
                                .addTo(mapRef.current!);
                            markers.current.push(marker);
                        }
                    }
                }
            }
        }
        ft1()

        const ft2 = async () => {
            const res = await uav_detect(cameraId2, cam2Token)
            if (res.ok && !realtimeData2) {
                const data = await res.json()
                if (data.data.length != 0) {
                    const his = data.data
                    for (let i in his) {
                        const d = his[i].objects
                        for (let j in d) {
                            const cn = createThread(his[i].image_path, d[j].lat, d[j].lng, d[j].size, d[j].obj_id, his[i].timestamp, d[j].type, d[j].objective, 'off')
                            cn!.addEventListener('click', () => {
                                goTo([d[j].lng, d[j].lat], ZOOM)
                            })
                            const el = setMarker(d[j])
                            el.addEventListener('click', (e) => {
                                e.stopPropagation();
                                setSelectedObject(d[j]);
                                setImg(his[i].image_path)
                                selectedMarkerRef.current = el;
                                goTo([d[j].lng, d[j].lat], ZOOM)
                                const rect = el.getBoundingClientRect();
                                setCardPosition({
                                    x: rect.left + rect.width / 2,
                                    y: rect.top,
                                });
                            });
                            const lat = typeof d[j].lat === 'number' ? d[j].lat : parseFloat(d[j].lat);
                            const lng = typeof d[j].lng === 'number' ? d[j].lng : parseFloat(d[j].lng);

                            const marker = new mapboxgl.Marker(el)
                                .setLngLat([lng, lat])
                                .addTo(mapRef.current!);
                            markers.current.push(marker);
                        }
                    }
                }
            }
        }
        ft2()
        return () => {
            mapRef.current.remove()
        }
    }, [])

    useEffect(() => {
        markers.current.forEach((marker) => marker.remove());
        markers.current = [];
        if (realtimeData2) {
            const da = realtimeData2.objects
            // console.log(da)
            if (!mapRef.current) return;
            for (let i in da) {
                createThread(realtimeData2.image_path, da[i].lat, da[i].lng, da[i].size, da[i].obj_id, realtimeData2.timestamp, da[i].type, da[i].objective, 'off')
                // setMarker(da[i])
                const el = setMarker(da[i])
                el.addEventListener('click', (e) => {
                    e.stopPropagation();
                    setSelectedObject(da[i]);
                    setImg(realtimeData2.image_path)
                    selectedMarkerRef.current = el;

                    const rect = el.getBoundingClientRect();
                    setCardPosition({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                    });
                });
                const lat = typeof da[i].lat === 'number' ? da[i].lat : parseFloat(da[i].lat);
                const lng = typeof da[i].lng === 'number' ? da[i].lng : parseFloat(da[i].lng);

                const marker = new mapboxgl.Marker(el)
                    .setLngLat([lng, lat])
                    .addTo(mapRef.current!);
                markers.current.push(marker);
                goTo([lng, lat], ZOOM)
                if (bufLng != "" || bufLat != "") {
                    mapRef.current.addSource(`${lng}${lat}`, {
                        type: 'geojson',
                        data: {
                            type: 'Feature',
                            properties: {},
                            geometry: {
                                type: 'LineString',
                                coordinates: [
                                    [parseFloat(bufLng), parseFloat(bufLat)],
                                    [lng, lat]
                                ]
                            }
                        }
                    });
                    console.log("draw2")
                    mapRef.current.addLayer({
                        id: `${lng}${lat}`,
                        type: 'line',
                        source: `${lng}${lat}`,
                        layout: {
                            'line-join': 'round',
                            'line-cap': 'round'
                        },
                        paint: {
                            'line-color': '#33ffcc',
                            'line-width': 4
                        }
                    });
                    setlat(lat.toString())
                    setlng(lng.toString())
                }
                setlat(lat.toString())
                setlng(lng.toString())

            }
        }
    }, [realtimeData2])
    useEffect(() => {
        markers.current.forEach((marker) => marker.remove());
        markers.current = [];
        if (realtimeData1) {
            const da = realtimeData1.objects
            // console.log(da)
            for (let i in da) {
                createThread(realtimeData1.image_path, da[i].lat, da[i].lng, da[i].size, da[i].obj_id, realtimeData1.timestamp, da[i].type, da[i].objective, 'def')
                // setMarker(da[i])
                const el = setMarker(da[i])
                el.addEventListener('click', (e) => {
                    e.stopPropagation();
                    setSelectedObject(da[i]);
                    setImg(realtimeData1.image_path)
                    selectedMarkerRef.current = el;

                    const rect = el.getBoundingClientRect();
                    setCardPosition({
                        x: rect.left + rect.width / 2,
                        y: rect.top,
                    });
                });
                const lat = typeof da[i].lat === 'number' ? da[i].lat : parseFloat(da[i].lat);
                const lng = typeof da[i].lng === 'number' ? da[i].lng : parseFloat(da[i].lng);

                const marker = new mapboxgl.Marker(el)
                    .setLngLat([lng, lat])
                    .addTo(mapRef.current!);
                markers.current.push(marker);
                goTo([lng, lat], ZOOM)
                if (bufLng != "" || bufLat != "") {
                    mapRef.current.addSource(`${lng}${lat}`, {
                        type: 'geojson',
                        data: {
                            type: 'Feature',
                            properties: {},
                            geometry: {
                                type: 'LineString',
                                coordinates: [
                                    [parseFloat(bufLng), parseFloat(bufLat)],
                                    [lng, lat]
                                ]
                            }
                        }
                    });
                    console.log("draw1")
                    mapRef.current.addLayer({
                        id: `${lng}${lat}`,
                        type: 'line',
                        source: `${lng}${lat}`,
                        layout: {
                            'line-join': 'round',
                            'line-cap': 'round'
                        },
                        paint: {
                            'line-color': '#33ffcc',
                            'line-width': 4
                        }
                    });
                    setlat(lat.toString())
                    setlng(lng.toString())

                }
                setlat(lat.toString())
                setlng(lng.toString())
            }
        }
    }, [realtimeData1])



    useEffect(() => {
        if (!mapRef.current || !selectedMarkerRef.current) return;

        const updateCardPosition = () => {
            if (selectedMarkerRef.current) {
                const rect = selectedMarkerRef.current.getBoundingClientRect();
                setCardPosition({
                    x: rect.left + rect.width / 2,
                    y: rect.top,
                });
            }
        };

        mapRef.current.on('move', updateCardPosition);
        mapRef.current.on('zoom', updateCardPosition);

        return () => {
            mapRef.current?.off('move', updateCardPosition);
            mapRef.current?.off('zoom', updateCardPosition);
        };
    }, [selectedObject]);
    return (
        <>
            <style>
                {`
          @keyframes pulse {
            0% {
              transform: translate(-50%, -50%) scale(0.5);
              opacity: 0.8;
            }
            50% {
              transform: translate(-50%, -50%) scale(1.2);
              opacity: 0.4;
            }
            100% {
              transform: translate(-50%, -50%) scale(1.8);
              opacity: 0;
            }
          }
        `}
            </style>
            <div id="content-container">
                <div id="top-container">
                    <div id="left-def">
                        <div className='head-content' id="def-head">
                            <div id="def-text">Defensive</div>
                            <div id="lid-left" onClick={() => {
                                if (isLid1) {
                                    document.getElementById('left-def')!.id = "left-def-an"
                                    document.getElementById('lid-left')!.style.rotate = "180deg"
                                    document.getElementById('def-text')!.style.display = "none"
                                    document.getElementById('deff-thread')!.style.display = "none"
                                    setL1(false)
                                } else {
                                    document.getElementById('left-def-an')!.id = "left-def"
                                    document.getElementById('lid-left')!.style.rotate = "0deg"
                                    document.getElementById('def-text')!.style.display = "block"
                                    document.getElementById('deff-thread')!.style.display = "flex"
                                    setL1(true)
                                }
                            }}><svg xmlns="http://www.w3.org/2000/svg" height="100%" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m15 6l-6 6l6 6" /></svg></div>
                        </div>
                        <div className="thread-content" id="deff-thread">

                        </div>
                    </div>
                    <div id="inte-maps">
                        <div className="change-view">
                            {/* <button className='view1' onClick={() => { goTo(getMapCenter('defence'), ZOOM) }}>defence</button>
                            <button className='view2' onClick={() => { goTo(getMapCenter('offence'), ZOOM) }}>offence</button> */}
                            <button className='view1' onClick={() => { navigate('/defence') }}>defence</button>
                            <button className='view2' onClick={() => { navigate('/offence')}}>offence</button>
                        </div>
                        <div id='map-container' ref={mapContainerRef} />


                    </div>
                    <div id="right-off">
                        <div className='head-content' id="off-head">
                            <div id="lid-right" onClick={() => {
                                if (isLid2) {
                                    document.getElementById('right-off')!.id = "right-off-an"
                                    document.getElementById('lid-right')!.style.rotate = "180deg"
                                    document.getElementById('off-text')!.style.display = "none"
                                    document.getElementById('off-thread')!.style.display = "none"
                                    setL2(false)
                                } else {
                                    document.getElementById('right-off-an')!.id = "right-off"
                                    document.getElementById('lid-right')!.style.rotate = "0deg"
                                    document.getElementById('off-text')!.style.display = "block"
                                    document.getElementById('off-thread')!.style.display = "flex"
                                    setL2(true)
                                }
                            }}><svg xmlns="http://www.w3.org/2000/svg" height="100%" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 6l6 6l-6 6" /></svg></div>
                            <div id="off-text">Offensive</div>
                        </div>
                        <div className="thread-content" id="off-thread">

                        </div>
                    </div>
                </div>
                {selectedObject && cardPosition && (
                    <Box
                        sx={{
                            position: 'fixed',
                            left: cardPosition.x,
                            top: cardPosition.y,
                            transform: 'translate(-50%, -100%)',
                            zIndex: 0,
                            mb: 1,
                        }}
                    >
                        {/* ปุ่มปิด popup */}
                        <IconButton
                            onClick={handleClose}
                            sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                color: 'white',
                                zIndex: 1,
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                },
                            }}
                        >
                            <Icon icon="mdi:close" width={16} />
                        </IconButton>

                        <DetectionPopup object={selectedObject} imagePath={imagePath} />
                    </Box>
                )}
                <div id='bottom-container'>
                    <div className="top-chat">
                        <div id="left-tap">
                            <button className="bar-butt" id="bar-1" onClick={() => {
                                document.getElementById('bar-1')!.style.backgroundColor = "#848484"
                                document.getElementById('bar-1')!.style.height = "100%"
                                document.getElementById('bar-2')!.style.backgroundColor = "#363d4f"
                                document.getElementById('bar-2')!.style.height = "80%"

                                document.getElementById('chat-container')!.style.display = "flex"
                                document.getElementById('data-container')!.style.display = "none"
                            }}>Command</button>
                            <button className="bar-butt" id="bar-2" onClick={() => {
                                document.getElementById('bar-1')!.style.backgroundColor = "#363d4f"
                                document.getElementById('bar-1')!.style.height = "80%"
                                document.getElementById('bar-2')!.style.backgroundColor = "#848484"
                                document.getElementById('bar-2')!.style.height = "100%"

                                document.getElementById('chat-container')!.style.display = "none"
                                document.getElementById('data-container')!.style.display = "flex"
                            }}>Data Analysis</button>
                        </div>

                        <div id="name">
                            ʕっ•ᴥ•ʔっ Hello {user}
                        </div>
                        <button onClick={async () => {
                            const res = await logoutAPI()
                            if (!res.ok) return
                            const data = await res.json()
                            if (data.success) navigate('/')
                        }} id="logout">Logout</button>

                    </div>
                    <div className="content-chat" id="chat-container">
                        <div className="log-chat" id="insert-chat">

                        </div>
                        <div className="chat-input">
                            <textarea id="input-chat" placeholder='message' />
                            <button id="send-com" onClick={handleMessage}>send command</button>
                        </div>
                    </div>
                    <div className="content-chat" id="data-container">

                    </div>
                </div>
            </div>

        </>
    )
}