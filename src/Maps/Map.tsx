import * as React from 'react';
import Map , { GeolocateControl , Marker} from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import './Map.css'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
//import { faUser } from "@fortawesome/free-solid-svg-icons";
import  {byPrefixAndName} from '../icon.ts' ;


function MapView() {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <aside style={{ ...styles.sidebar, width: isOpen ? 280 : 56 }}>
        <div style={styles.sidebarHeader}>
          <button style={styles.toggleBtn} onClick={() => setIsOpen((v) => !v)}>
            {isOpen ? '◀' : '▶'}
          </button>

          {isOpen && <h3 style={{ margin: 0 }}>Layers / Filters</h3>}
        </div>

        {isOpen && (
          <div style={styles.sidebarBody}>
            <button style={styles.filterBtn}>All</button>
            <button style={styles.filterBtn}>Food</button>
            <button style={styles.filterBtn}>Drink</button>
            <button style={styles.filterBtn}>Dessert</button>
            <button style={styles.filterBtn}>Cafe</button>
          </div>
        )}
      </aside>

      {/* Map area */}
      <div style={styles.mapWrap}>
        <Map
          mapboxAccessToken="pk.eyJ1Ijoic2FtdWlpNzIiLCJhIjoiY2xwa2o5bDM2MDB0ejJpanYwempqdG1wciJ9.4H7rt3IlNqycyNxfqNwrSw"
          initialViewState={{
            latitude: 14.281465175241584,
            longitude: 101.16343507069769,
            zoom: 15,
          }}
          style={{ width: '1250px', height: '800px' }}
          mapStyle="mapbox://styles/mapbox/streets-v12"  
        >
          {/* วาง Control ต้องอยู่ “ภายใน” Map */}
          <GeolocateControl position="top-left" />
        <Marker longitude={101.16343507069765} latitude={14.281465175241510} anchor="bottom" >
        <FontAwesomeIcon icon={byPrefixAndName.fas['eye']} />
        </Marker> 
        </Map>

      </div>
    </div>



  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: 'flex',
    width: '100%',
    height: '100vh',
    overflow: 'hidden',
    background: '#f6f7f9',
  },
  sidebar: {
    height: '100%',
    background: '#ffffff',
    borderRight: '1px solid #e5e7eb',
    transition: 'width 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
  },
  sidebarHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 12px',
    borderBottom: '1px solid #e5e7eb',
  },
  toggleBtn: {
    border: '1px solid #d1d5db',
    background: '#fff',
    borderRadius: 8,
    padding: '6px 10px',
    cursor: 'pointer',
  },
  sidebarBody: {
    padding: 12,
    display: 'grid',
    gap: 8,
  },
  filterBtn: {
    padding: '8px 10px',
    background: '#f3f4f6',
    border: '1px solid #e5e7eb',
    borderRadius: 8,
    cursor: 'pointer',
    textAlign: 'left' as const,
  },
  mapWrap: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    position: 'relative',
  },
};

export default MapView;
