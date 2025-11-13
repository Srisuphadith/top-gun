import { useState, useEffect } from 'react'
import { io, Socket } from 'socket.io-client';
import { type DetectionEvent } from '../types/detection';

const SOCKET_URL = import.meta.env.VITE_API_BASE_URL || "";


export const useSocket = (camId1: string, camId2: string, enabled: boolean) => {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [realtimeData1, setRealtimeData1] = useState<DetectionEvent | null>(null);
    const [realtimeData2, setRealtimeData2] = useState<DetectionEvent | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // ถ้าไม่ enable หรือไม่มี camId1 ให้ตัดการเชื่อมต่อ
        if (!enabled || !camId1 || !camId2) {
            if (socket) {
                socket.disconnect();
                setSocket(null);
                setIsConnected(false);
            }
            return;
        }

        // สร้าง socket instance
        const socketInstance1 = io('https://tesa-api.crma.dev/');
        const socketInstance2 = io('https://tesa-api.crma.dev/');
        // Event: เชื่อมต่อสำเร็จ
        socketInstance1.on('connect', () => {
            console.log('Connected to socket server');
            setIsConnected(true);

            // Subscribe to camera
            socketInstance1.emit('subscribe_camera', { cam_id: camId1 });
        });
        socketInstance1.on('connect_error', (err) => {
            console.error('Connection Error:', err.message);
        });
        // Event: ตัดการเชื่อมต่อ
        socketInstance1.on('disconnect', () => {
            console.log('Disconnected from socket server');
            setIsConnected(false);
        });

        // Event: รับข้อมูล object detection
        socketInstance1.on('object_detection', (data: any) => {
            console.log('Received object detection:', data);

            // แปลง data structure ให้ตรงกับ interface
            setRealtimeData1({
                id: Date.now(), // Generate temporary ID
                cam_id: data.cam_id,
                camera: data.camera,
                timestamp: data.timestamp,
                image_path: data.image.path,
                objects: data.objects,
            });
        });



        socketInstance2.on('connect', () => {
            console.log('Connected to socket server');
            setIsConnected(true);

            // Subscribe to camera
            socketInstance2.emit('subscribe_camera', { cam_id: camId2 });
        });
        socketInstance2.on('connect_error', (err) => {
            console.error('Connection Error:', err.message);
        });
        // Event: ตัดการเชื่อมต่อ
        socketInstance2.on('disconnect', () => {
            console.log('Disconnected from socket server');
            setIsConnected(false);
        });

        // Event: รับข้อมูล object detection
        socketInstance2.on('object_detection', (data: any) => {
            console.log('Received object detection:', data);

            // แปลง data structure ให้ตรงกับ interface
            setRealtimeData2({
                id: Date.now(), // Generate temporary ID
                cam_id: data.cam_id,
                camera: data.camera,
                timestamp: data.timestamp,
                image_path: data.image.path,
                objects: data.objects,
            });
        });

        setSocket(socketInstance1);

        // Cleanup function
        return () => {
            if (socketInstance1) {
                // Unsubscribe camera
                socketInstance1.emit('unsubscribe_camera', { cam_id: camId1 });
                // Disconnect socket
                socketInstance1.disconnect();
            }
        };
    }, [camId1, enabled]);

    return { socket, realtimeData1, realtimeData2, isConnected };
};