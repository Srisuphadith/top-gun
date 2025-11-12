curl -X 'POST' \
  'https://tesa-api.crma.dev/api/object-detection/7ca153ed-70dc-4673-851e-f612330c5d04' \
  -H 'accept: application/json' \
  -H 'x-camera-token: fc9198d2-33de-4a73-bef5-4ee3260069c1' \
  -H 'Content-Type: multipart/form-data' \
  -F 'image=@drone1.jpg;type=image/jpeg' \
  -F 'objects={
  "obj_id": "obj_005",
  "type": "drone",
  "lat": 16.297020,
  "lng": 100.166240,
  "objective": "unknown",
  "size": "medium",
  "details": {
    "color": "red",
    "speed": 15
  }
},{
  "obj_id": "obj_006",
  "type": "default",
  "lat": 16.297720,
  "lng": 100.166240,
  "objective": "unknown",
  "size": "medium",
  "details": {
    "color": "red",
    "speed": 15
  }
}' \
  -F 'timestamp=2025-11-12T10:30:00.000Z'