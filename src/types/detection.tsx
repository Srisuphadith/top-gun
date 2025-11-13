export interface DetectionEvent {
    id: number;
    cam_id: string;
    camera: {
        id: string;
        name: string;
        location: string;
    };
    timestamp: string;
    image_path: string;
    objects: Array<{
        obj_id: string;
        type: string;
        lat: number;
        lng: number;
        objective: string;
        size: string;
    }>;
}
export interface makerObj {

    obj_id: string;
    type: string;
    lat: number;
    lng: number;
    objective: string;
    size: string;

}
export interface DetectedObject {
  obj_id: string;      // รหัสประจำตัววัตถุ เช่น "obj_001"
  type: string;        // ประเภทวัตถุ เช่น "drone", "person", "car"
  lat: number;         // พิกัด Latitude
  lng: number;         // พิกัด Longitude
  objective: string;   // วัตถุประสงค์ เช่น "unknown", "our", "enemy"
  size: string;        // ขนาดวัตถุ เช่น "small", "medium", "large"
}
export interface messagePayload{
    timestamp:Date;
    messageText: string;
    author: string
}
export interface Camera {
  id: string;          // UUID ของกล้อง
  name: string;        // ชื่อกล้อง เช่น "Team Alpha"
  location: string;    // ตำแหน่งกล้อง "defence" หรือ "offence"
}
export interface DetectionResponse {
  success: boolean;              // สถานะความสำเร็จ
  data: DetectionEvent[];        // รายการ detection events
}