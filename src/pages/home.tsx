import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { io } from 'socket.io-client';
// import { MarkerClusterer } from '@googlemaps/markerclusterer';
// import type { Marker } from '@googlemaps/markerclusterer';
// import { useState } from 'react';
import '../index.css'
export default function Home() {

    const apik = import.meta.env.VITE_API_KEY || ""
    return (
        <>
            <div className="container">
                <div className="left">
                    <div>Defensive</div>
                </div>
                <div className="center">
                    {/* google map? */}
                    <div style={{ width: '100%', height: '100%' }}>
                        <APIProvider apiKey={apik} onLoad={() => console.log('Maps API has loaded.')}>
                            <Map
                                defaultZoom={13}
                                defaultCenter={{ lat: 13.6500112, lng: 100.4919175 }}
                                onCameraChanged={(ev) =>
                                    console.log('camera changed:', ev.detail.center, 'zoom:', ev.detail.zoom)
                                }>
                                {/* <AdvancedMarker position={{ lat: 13.6500112, lng: 100.4919175 }} /> */}
                            </Map>
                        </APIProvider>
                    </div>
                </div>
                <div className="right">
                    <div>Offensive</div>
                </div>
            </div>

        </>
    )
}
