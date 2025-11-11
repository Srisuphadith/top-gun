import { useState, useEffect } from 'react'
import { io, Socket } from 'socket.io-client';
import { type DetectionEvent } from '../types/detection';

const SOCKET_URL = 'https://tesa-api.crma.dev/';


export const useSocket = (camId: string, enabled: boolean) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [realtimeData, setRealtimeData] = useState<DetectionEvent | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // ถ้าไม่ enable หรือไม่มี camId ให้ตัดการเชื่อมต่อ
        if (!enabled || !camId) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        // สร้าง socket instance
        const socketInstance = io(SOCKET_URL);

        // Event: เชื่อมต่อสำเร็จ
        socketInstance.on('connect', () => {
            console.log('Connected to socket server');
            setIsConnected(true);

            // Subscribe to camera
            socketInstance.emit('subscribe_camera', { cam_id: camId });
        });
        socketInstance.on('connect_error', (err) => {
            console.error('Connection Error:', err.message);
        });
        // Event: ตัดการเชื่อมต่อ
        socketInstance.on('disconnect', () => {
            console.log('Disconnected from socket server');
            setIsConnected(false);
        });

        // Event: รับข้อมูล object detection
        socketInstance.on('object_detection', (data: any) => {
            console.log('Received object detection:', data);

            // แปลง data structure ให้ตรงกับ interface
            setRealtimeData({
                id: Date.now(), // Generate temporary ID
                cam_id: data.cam_id,
                camera: data.camera,
                timestamp: data.timestamp,
                image_path: data.image.path,
                objects: data.objects,
            });
        });

        setSocket(socketInstance);

        // Cleanup function
        return () => {
            if (socketInstance) {
                // Unsubscribe camera
                socketInstance.emit('unsubscribe_camera', { cam_id: camId });
                // Disconnect socket
                socketInstance.disconnect();
            }
        };
    }, [camId, enabled]);

    return { socket, realtimeData, isConnected };
};