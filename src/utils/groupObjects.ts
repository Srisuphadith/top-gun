/**
 * Utility functions for grouping objects by proximity
 */

import { DetectedObject } from '../types/detection';

// Calculate distance between two coordinates in meters
export const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lng2-lng1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
};

// Group objects by proximity
export interface ObjectGroup {
  id: string;
  objects: (DetectedObject & { detectionId: number; imagePath: string; timestamp: string; camId: string })[];
  centerLat: number;
  centerLng: number;
  radius: number;
}

export const groupObjectsByProximity = (
  objects: (DetectedObject & { detectionId: number; imagePath: string; timestamp: string; camId: string })[],
  maxDistance: number = 100 // meters
): ObjectGroup[] => {
  const groups: ObjectGroup[] = [];
  const processed = new Set<string>();

  objects.forEach(obj => {
    if (processed.has(obj.obj_id)) return;

    const group: ObjectGroup = {
      id: `group_${groups.length}`,
      objects: [obj],
      centerLat: obj.lat,
      centerLng: obj.lng,
      radius: 0
    };

    processed.add(obj.obj_id);

    // Find nearby objects
    objects.forEach(otherObj => {
      if (processed.has(otherObj.obj_id)) return;

      const distance = calculateDistance(obj.lat, obj.lng, otherObj.lat, otherObj.lng);
      if (distance <= maxDistance) {
        group.objects.push(otherObj);
        processed.add(otherObj.obj_id);
      }
    });

    // Calculate center and radius
    if (group.objects.length > 1) {
      const lats = group.objects.map(o => o.lat);
      const lngs = group.objects.map(o => o.lng);
      
      group.centerLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      group.centerLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
      
      group.radius = Math.max(...group.objects.map(o => 
        calculateDistance(group.centerLat, group.centerLng, o.lat, o.lng)
      ));
    }

    groups.push(group);
  });

  return groups;
};