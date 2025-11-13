/**
 * Component สำหรับแสดงแผนที่ Mapbox พร้อม markers ของวัตถุที่ตรวจจับได้
 * คลิก marker เพื่อแสดงรายละเอียดใน popup
 */

import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import mapboxgl from 'mapbox-gl';
import { Box, IconButton, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { type DetectedObject } from '../types/detection';
//import DetectionPopup from './DetectionPopup';
import 'mapbox-gl/dist/mapbox-gl.css';

//โหลด Iconify สำหรับใช้ dynamic icons
if (typeof window !== 'undefined') {
  const script = document.createElement('script');
  script.src = 'https://code.iconify.design/3/3.1.0/iconify.min.js';
  if (!document.querySelector('script[src*="iconify"]')) {
    document.head.appendChild(script);
  }
}

// ตำแหน่งพื้นฐานของกล้อง 2 จุด
const LOCATIONS = {
  defence: { lng: 101.166279, lat: 14.297567 },
  offence: { lng: 101.171298, lat: 14.286451 },
};

interface MapComponentProps {
  objects: DetectedObject[];
  imagePath?: string;
  cameraLocation?: string;
}

export interface MapComponentRef {
  easeToObject: (objectId: string) => void;
  flyTo: (options: { center: [number, number]; zoom: number }) => void;
  simulateMarkerClick: (objectId: string) => void;
  moveToCoordinates: (lat: number, lng: number) => void;
}

const MapComponent = forwardRef<MapComponentRef, MapComponentProps>(({ objects, imagePath, cameraLocation }, ref) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const selectedMarkerRef = useRef<HTMLDivElement | null>(null);
  const originalMarkerColor = useRef<string>('');

  const [selectedObject, setSelectedObject] = useState<DetectedObject | null>(null);
  const [cardPosition, setCardPosition] = useState<{ x: number; y: number } | null>(null);

  mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

  // หาจุดกึ่งกลางแผนที่ตาม camera location
  const getMapCenter = () => {
    if (cameraLocation === 'defence') return [LOCATIONS.defence.lng, LOCATIONS.defence.lat];
    if (cameraLocation === 'offence') return [LOCATIONS.offence.lng, LOCATIONS.offence.lat];
    return [101.166279, 14.297567];
  };

  // หา icon name ตามประเภทวัตถุ
  const getIconName = (type: string): string => {
    const iconMap: Record<string, string> = {
      person: 'mdi:account',
      car: 'mdi:car',
      truck: 'mdi:truck',
      bike: 'mdi:bike',
      drone: 'healthicons:drone',
      default: 'mdi:map-marker',
    };
    return iconMap[type.toLowerCase()] || iconMap.default;
  };

  // สร้างสีจาก object ID (แต่ละ ID จะได้สีไม่ซ้ำกัน) - Military Colors
  const getColorForObjectId = (objectId: string): string => {
    const colors = [
      '#2E7D32', '#FF6B35', '#1976D2', '#FFA726', '#388E3C',
      '#D32F2F', '#0D47A1', '#F57C00', '#1B5E20', '#B71C1C',
      '#0F3460', '#E64A19', '#4CAF50', '#FF8A65', '#2196F3',
    ];

    let hash = 0;
    for (let i = 0; i < objectId.length; i++) {
      hash = objectId.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  // Expose functions to parent component
  useImperativeHandle(ref, () => ({
    easeToObject: (objectId: string) => {
      const targetObject = objects.find(obj => obj.obj_id === objectId);
      if (targetObject && map.current) {
        const lat = typeof targetObject.lat === 'number' ? targetObject.lat : parseFloat(targetObject.lat);
        const lng = typeof targetObject.lng === 'number' ? targetObject.lng : parseFloat(targetObject.lng);
        
        // Fly to the object first
        map.current.easeTo({
          center: [lng, lat],
          zoom: 8,
          duration: 1000
        });
        
        // Directly set selected object and marker color
        setSelectedObject(targetObject);
        
        // Find and highlight the marker
        const markerElements = document.querySelectorAll('.marker');
        for (let i = 0; i < markerElements.length; i++) {
          const markerElement = markerElements[i] as HTMLElement;
          if (markerElement.getAttribute('data-obj-id') === objectId) {
            // Reset previous marker if exists
            if (selectedMarkerRef.current && selectedMarkerRef.current !== markerElement) {
              const prevIconContainer = selectedMarkerRef.current.querySelector('.iconify-marker') as HTMLDivElement;
              const prevPulseCircle = selectedMarkerRef.current.querySelector('.pulse-circle') as HTMLDivElement;
              if (prevIconContainer && originalMarkerColor.current) {
                prevIconContainer.style.borderColor = originalMarkerColor.current;
                prevIconContainer.style.backgroundColor = originalMarkerColor.current;
              }
              if (prevPulseCircle && originalMarkerColor.current) {
                prevPulseCircle.style.backgroundColor = originalMarkerColor.current;
              }
            }
            
            // Set new selected marker
            const iconContainer = markerElement.querySelector('.iconify-marker') as HTMLDivElement;
            const pulseCircle = markerElement.querySelector('.pulse-circle') as HTMLDivElement;
            const color = getColorForObjectId(objectId);
            
            originalMarkerColor.current = color;
            const selectedColor = '#FF0000';
            
            if (iconContainer) {
              iconContainer.style.borderColor = selectedColor;
              iconContainer.style.backgroundColor = selectedColor;
            }
            if (pulseCircle) {
              pulseCircle.style.backgroundColor = selectedColor;
            }
            
            selectedMarkerRef.current = markerElement;
            break;
          }
        }
      }
    },
    flyTo: (options: { center: [number, number]; zoom: number }) => {
      if (map.current) {
        map.current.flyTo(options);
      }
    },
    simulateMarkerClick: (objectId: string) => {
      console.log('=== SIMULATE MARKER CLICK DEBUG ===');
      console.log('Looking for object ID:', objectId);
      console.log('All objects in map:', objects.map(obj => ({ obj_id: obj.obj_id, lat: obj.lat, lng: obj.lng })));
      
      const targetObject = objects.find(obj => obj.obj_id === objectId);
      console.log('Found target object:', targetObject);
      
      if (targetObject && map.current) {
        const lat = typeof targetObject.lat === 'number' ? targetObject.lat : parseFloat(targetObject.lat);
        const lng = typeof targetObject.lng === 'number' ? targetObject.lng : parseFloat(targetObject.lng);
        
        console.log('Moving to coordinates:', { lat, lng });
        
        // Fly to the object first
        map.current.easeTo({
          center: [lng, lat],
          zoom: 20,
          duration: 1000
        });
        
        // Then simulate the marker click after zoom completes
        setTimeout(() => {
          const markerElements = document.querySelectorAll('.marker');
          console.log('Available markers on map:', Array.from(markerElements).map(el => el.getAttribute('data-obj-id')));
          console.log('Searching for marker with ID:', objectId);
          
          let found = false;
          for (let i = 0; i < markerElements.length; i++) {
            const markerElement = markerElements[i] as HTMLElement;
            const markerObjId = markerElement.getAttribute('data-obj-id');
            console.log(`Checking marker ${i}: ${markerObjId} === ${objectId}?`, markerObjId === objectId);
            if (markerObjId === objectId) {
              console.log('✅ Found matching marker, clicking it');
              markerElement.click();
              found = true;
              break;
            }
          }
          if (!found) {
            console.log('❌ No matching marker found!');
          }
        }, 1100);
      } else {
        console.log('❌ Target object not found or map not ready');
      }
    },
    moveToCoordinates: (lat: number, lng: number) => {
      console.log('=== MOVE TO COORDINATES ===');
      console.log('Target coordinates:', { lat, lng });
      
      if (map.current) {
        // Fly to coordinates
        map.current.easeTo({
          center: [lng, lat],
          zoom: 20,
          duration: 1000
        });
        
        // Debug: Show where map actually moved to
        setTimeout(() => {
          const currentCenter = map.current?.getCenter();
          console.log('Map moved to center:', currentCenter ? { lat: currentCenter.lat, lng: currentCenter.lng } : 'unknown');
        }, 1200);
        
        // Find marker by coordinates (with tolerance)
        setTimeout(() => {
          const tolerance = 0.0001; // Increased tolerance for coordinate matching
          console.log('Looking for marker at coordinates:', { lat, lng });
          
          let closestMatch = null;
          let closestDistance = Infinity;
          
          // Find the closest marker by distance
          for (const obj of objects) {
            const objLat = typeof obj.lat === 'number' ? obj.lat : parseFloat(obj.lat);
            const objLng = typeof obj.lng === 'number' ? obj.lng : parseFloat(obj.lng);
            
            const latDiff = Math.abs(objLat - lat);
            const lngDiff = Math.abs(objLng - lng);
            const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
            
            console.log(`Distance to ${obj.obj_id}: ${distance} (lat diff: ${latDiff}, lng diff: ${lngDiff})`);
            
            if (distance < closestDistance) {
              closestDistance = distance;
              closestMatch = obj;
            }
          }
          
          if (closestMatch && closestDistance < tolerance) {
            console.log('✅ Found closest matching object:', closestMatch, 'distance:', closestDistance);
            
            // Find and click the marker
            const markerElements = document.querySelectorAll('.marker');
            for (let i = 0; i < markerElements.length; i++) {
              const markerElement = markerElements[i] as HTMLElement;
              if (markerElement.getAttribute('data-obj-id') === closestMatch.obj_id) {
                console.log('✅ Clicking closest marker for object:', closestMatch.obj_id);
                markerElement.click();
                return;
              }
            }
          } else {
            console.log('❌ No close marker found. Closest distance:', closestDistance, 'tolerance:', tolerance);
          }
        }, 1100);
      }
    }
  }), [objects]);

  const handleClose = () => {
    // Reset marker color to original
    if (selectedMarkerRef.current) {
      const iconContainer = selectedMarkerRef.current.querySelector('.iconify-marker') as HTMLDivElement;
      const pulseCircle = selectedMarkerRef.current.querySelector('.pulse-circle') as HTMLDivElement;
      const iconElement = selectedMarkerRef.current.querySelector('.iconify') as HTMLElement;
      
      if (iconContainer && originalMarkerColor.current) {
        iconContainer.style.borderColor = originalMarkerColor.current;
        iconContainer.style.backgroundColor = originalMarkerColor.current;
      }
      if (pulseCircle && originalMarkerColor.current) {
        pulseCircle.style.backgroundColor = originalMarkerColor.current;
      }
      if (iconElement && originalMarkerColor.current) {
        iconElement.style.color = 'white';
      }
    }
    
    setSelectedObject(null);
    setCardPosition(null);
    selectedMarkerRef.current = null;
    originalMarkerColor.current = '';
  };

  // สร้างแผนที่ (run ครั้งเดียวตอน mount)
  useEffect(() => {
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      //style: 'mapbox://styles/mapbox/dark-v11',
      center: getMapCenter() as [number, number],
      zoom: 15,
    });

    return () => {
      map.current?.remove();
    };
  }, []);

  // อัพเดทจุดกึ่งกลางแผนที่เมื่อ camera location เปลี่ยน
  useEffect(() => {
    if (map.current && cameraLocation) {
      map.current.flyTo({
        center: getMapCenter() as [number, number],
        zoom: 18,
        duration: 1000,
      });
    }
  }, [cameraLocation]);

  // สร้าง markers สำหรับวัตถุทั้งหมด
  useEffect(() => {
    if (!map.current) return;

    // เก็บ markers เก่าเพื่อเปรียบเทียบตำแหน่ง
    const previousMarkers = new Map();
    markers.current.forEach(marker => {
      const element = marker.getElement() as HTMLElement;
      const objId = element.getAttribute('data-obj-id');
      if (objId) {
        const lngLat = marker.getLngLat();
        previousMarkers.set(objId, { lat: lngLat.lat, lng: lngLat.lng });
      }
    });

    // ลบ markers เก่าทั้งหมด
    markers.current.forEach((marker) => marker.remove());
    markers.current = [];

    if (objects.length === 0) return;

    // หา marker ใหม่และ marker ที่เปลี่ยนตำแหน่ง
    const newObjects = objects.filter(obj => !previousMarkers.has(obj.obj_id));
    const movedObjects = objects.filter(obj => {
      if (!previousMarkers.has(obj.obj_id)) return false;
      const prev = previousMarkers.get(obj.obj_id);
      const currentLat = typeof obj.lat === 'number' ? obj.lat : parseFloat(obj.lat);
      const currentLng = typeof obj.lng === 'number' ? obj.lng : parseFloat(obj.lng);
      const threshold = 0.0001; // ระยะห่างขั้นต่ำที่ถือว่าเปลี่ยนตำแหน่ง
      return Math.abs(prev.lat - currentLat) > threshold || Math.abs(prev.lng - currentLng) > threshold;
    });

    objects.forEach((obj) => {
      const color = getColorForObjectId(obj.obj_id);
      const iconName = getIconName(obj.type);

      // สร้าง DOM element สำหรับ marker
      const el = document.createElement('div');
      el.className = 'marker';
      el.setAttribute('data-obj-id', obj.obj_id);
      el.style.cssText = `
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      `;

      // วงกลม pulse animation
      const pulseCircle = document.createElement('div');
      pulseCircle.className = 'pulse-circle';
      pulseCircle.style.cssText = `
        position: absolute;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background-color: ${color};
        opacity: 0.4;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation: pulse 2s ease-out infinite;
        pointer-events: none;
      `;

      // container สำหรับ icon
      const iconContainer = document.createElement('div');
      iconContainer.className = 'iconify-marker';
      iconContainer.style.cssText = `
        cursor: pointer;
        position: relative;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: ${color};
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        border: 3px solid ${color};
      `;

      // icon element
      const iconElement = document.createElement('span');
      iconElement.className = 'iconify';
      iconElement.setAttribute('data-icon', iconName);
      iconElement.style.cssText = `
        color: white;
        font-size: 24px;
      `;

      // ประกอบ DOM elements เข้าด้วยกัน
      iconContainer.appendChild(iconElement);
      el.appendChild(pulseCircle);
      el.appendChild(iconContainer);

      // เมื่อคลิก marker
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Reset previous marker if exists
        if (selectedMarkerRef.current && selectedMarkerRef.current !== el) {
          const prevIconContainer = selectedMarkerRef.current.querySelector('.iconify-marker') as HTMLDivElement;
          const prevPulseCircle = selectedMarkerRef.current.querySelector('.pulse-circle') as HTMLDivElement;
          const prevIconElement = selectedMarkerRef.current.querySelector('.iconify') as HTMLElement;
          
          if (prevIconContainer && originalMarkerColor.current) {
            prevIconContainer.style.borderColor = originalMarkerColor.current;
            prevIconContainer.style.backgroundColor = originalMarkerColor.current;
          }
          if (prevPulseCircle && originalMarkerColor.current) {
            prevPulseCircle.style.backgroundColor = originalMarkerColor.current;
          }
          if (prevIconElement && originalMarkerColor.current) {
            prevIconElement.style.color = 'white';
          }
        }
        
        // Store original color and change to selected color
        originalMarkerColor.current = color;
        const selectedColor = '#FF0000'; // Red color for selected marker
        
        iconContainer.style.borderColor = selectedColor;
        iconContainer.style.backgroundColor = selectedColor;
        pulseCircle.style.backgroundColor = selectedColor;
        iconElement.style.color = 'white';
        
        setSelectedObject(obj);
        selectedMarkerRef.current = el;

        const rect = el.getBoundingClientRect();
        setCardPosition({
          x: rect.left + rect.width / 2,
          y: rect.top,
        });
      });

      const lat = typeof obj.lat === 'number' ? obj.lat : parseFloat(obj.lat);
      const lng = typeof obj.lng === 'number' ? obj.lng : parseFloat(obj.lng);

      console.log(`Creating marker for ${obj.obj_id} at coordinates:`, { lat, lng });

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
        .addTo(map.current!);

      markers.current.push(marker);
    });

    // ถ้ามี marker ใหม่เข้ามา ให้ zoom ไปที่ marker แรก
    if (newObjects.length > 0) {
      const latestObject = newObjects[0];
      const lat = typeof latestObject.lat === 'number' ? latestObject.lat : parseFloat(latestObject.lat);
      const lng = typeof latestObject.lng === 'number' ? latestObject.lng : parseFloat(latestObject.lng);
      
      console.log('New marker detected, zooming to:', { lat, lng, obj_id: latestObject.obj_id });
      
      map.current.easeTo({
        center: [lng, lat],
        zoom: 17,
        duration: 1500
      });
    }
    // ถ้ามี marker เปลี่ยนตำแหน่ง ให้ติดตามไป
    else if (movedObjects.length > 0) {
      const movedObject = movedObjects[0]; // ติดตาม object แรกที่เปลี่ยนตำแหน่ง
      const lat = typeof movedObject.lat === 'number' ? movedObject.lat : parseFloat(movedObject.lat);
      const lng = typeof movedObject.lng === 'number' ? movedObject.lng : parseFloat(movedObject.lng);
      
      console.log('Marker moved, following to:', { lat, lng, obj_id: movedObject.obj_id });
      
      // ใช้ flyTo สำหรับการเคลื่อนไหวที่นุ่มนวลกว่า
      map.current.flyTo({
        center: [lng, lat],
        zoom: map.current.getZoom(), // รักษาระดับ zoom เดิม
        duration: 2000,
        essential: true
      });
    }
  }, [objects, imagePath]);

  // อัพเดทตำแหน่ง popup เมื่อแผนที่เลื่อนหรือ zoom
  useEffect(() => {
    if (!map.current || !selectedMarkerRef.current) return;

    const updateCardPosition = () => {
      if (selectedMarkerRef.current) {
        const rect = selectedMarkerRef.current.getBoundingClientRect();
        setCardPosition({
          x: rect.left + rect.width / 2,
          y: rect.top,
        });
      }
    };

    map.current.on('move', updateCardPosition);
    map.current.on('zoom', updateCardPosition);

    return () => {
      map.current?.off('move', updateCardPosition);
      map.current?.off('zoom', updateCardPosition);
    };
  }, [selectedObject]);

  return (
    <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
      {/* CSS Animation สำหรับ pulse effect */}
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

      {/* Container ของแผนที่ */}
      <Box
        ref={mapContainer}
        sx={{
          height: '100%',
          width: '100%',
          borderRadius: 1,
          overflow: 'hidden',
        }}
      />

      {/* Coordinates Display - Top Left */}
      {selectedObject && (
        <Box
          sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            backgroundColor: 'rgba(13, 27, 42, 0.95)',
            color: '#E0E1DD',
            border: '1px solid #2E7D32',
            p: 2,
            borderRadius: 1,
            zIndex: 1000,
          }}
        >
          <Typography variant="body2" fontWeight="bold">
            📍 Coordinates
          </Typography>
          <Typography variant="caption" display="block">
            Lat: {typeof selectedObject.lat === 'number' ? selectedObject.lat.toFixed(6) : selectedObject.lat}
          </Typography>
          <Typography variant="caption" display="block">
            Lng: {typeof selectedObject.lng === 'number' ? selectedObject.lng.toFixed(6) : selectedObject.lng}
          </Typography>
        </Box>
      )}

      {/* Attributes Display - Bottom Right */}
      {selectedObject && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 16,
            right: 16,
            backgroundColor: 'rgba(27, 38, 59, 0.95)',
            color: '#E0E1DD',
            border: '1px solid #2E7D32',
            p: 2,
            borderRadius: 1,
            zIndex: 1000,
            minWidth: 200,
            boxShadow: 2,
          }}
        >
          <IconButton
            onClick={handleClose}
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              p: 0.5,
            }}
          >
            <Icon icon="mdi:close" width={16} />
          </IconButton>
          
          <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
            🎯 Object Details
          </Typography>
          
          {/* <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>ID:</strong> {selectedObject.obj_id}
          </Typography> */}
          
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Type:</strong> {selectedObject.type}
          </Typography>
          
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Size:</strong> {selectedObject.size}
          </Typography>
          
          <Typography variant="body2">
            <strong>Objective:</strong> {selectedObject.objective}
          </Typography>
        </Box>
      )}
    </Box>
  );
});

MapComponent.displayName = 'MapComponent';

export default MapComponent;
