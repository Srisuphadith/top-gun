import requests

url = "https://tesa-api.crma.dev/api/object-detection/7ca153ed-70dc-4673-851e-f612330c5d04"

headers = {
    "accept": "application/json",
    "x-camera-token": "fc9198d2-33de-4a73-bef5-4ee3260069c1",
}

# ข้อมูล objects ต้องเป็น string (เพราะ multipart/form-data)
objects_json = """[
  {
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
  },
  {
    "obj_id": "obj_006",
    "type": "default",
    "lat": 16.397820,
    "lng": 100.166240,
    "objective": "unknown",
    "size": "medium",
    "details": {
      "color": "red",
      "speed": 15
    }
  }
]"""

files = {
    "image": ("DroneTA_GettyImages-599365398.webp", open("DroneTA_GettyImages-599365398.webp", "rb"), "image/jpeg"),
}

data = {
    "objects": objects_json,
    "timestamp": "2025-11-12T10:30:00.000Z",
}

response = requests.post(url, headers=headers, files=files, data=data)

print("Status:", response.status_code)
print("Response:", response.text)
