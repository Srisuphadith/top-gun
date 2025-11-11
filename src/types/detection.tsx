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