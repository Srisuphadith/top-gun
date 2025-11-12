// /**
//  * Dashboard หลักสำหรับแสดงข้อมูลการตรวจจับแบบ real-time
//  * รวม: การกรอก Camera ID/Token, แผนที่, และ feed ของ detection cards
//  */

// import { useState, useEffect } from 'react';
// import {
//   Container,
//   Grid,
//   Paper,
//   TextField,
//   Button,
//   Typography,
//   Box,
//   Alert,
//   CircularProgress,
//   Stack,
//   Chip,
// } from '@mui/material';
// import { Icon } from '@iconify/react';
// import { useDetections } from '../hooks/useDetections';
// import { useSocket } from '../hooks/useSocket';
// import { type DetectionEvent } from '../types/detection';
// import DetectionCard from '../components/DetectionCard';
// import MapComponent from '../components/MapComponent';


// const Dashboard = () => {
//   // State สำหรับ form inputs
//   const [camId, setCamId] = useState(import.meta.env.VITE_OFFENCE_CAMERA_ID || '');
//   const [token, setToken] = useState(import.meta.env.VITE_OFFENCE_CAMERA_TOKEN || '');
//   const [isStarted, setIsStarted] = useState(false);

//   // State สำหรับเก็บข้อมูล detections ทั้งหมด
//   const [allDetections, setAllDetections] = useState<DetectionEvent[]>([]);

//   // ดึงข้อมูลจาก API (history)
//   const { data: apiData, isLoading, error } = useDetections(camId, token, isStarted);

//   // เชื่อมต่อ Socket.IO (real-time)
//   const { realtimeData, isConnected } = useSocket(camId, isStarted);

//   // เมื่อได้ข้อมูลจาก API ครั้งแรก
//   useEffect(() => {
//     if (apiData?.data) {
//       console.log('API Data received:', apiData.data);
//       setAllDetections(apiData.data);
//     }
//   }, [apiData]);

//   // เมื่อได้ข้อมูล real-time ใหม่
//   useEffect(() => {
//     if (realtimeData) {
//       console.log('Real-time data received:', realtimeData);
//       setAllDetections(prev => [realtimeData, ...prev]);
//     }
//   }, [realtimeData]);

//   // ฟังก์ชันเริ่มต้นการตรวจสอบ
//   const handleStart = () => {
//     setIsStarted(true);
//   };

  

//   // ฟังก์ชันหยุดการตรวจสอบ
//   const handleStop = () => {
//     setIsStarted(false);
//     // setAllDetections([]);
//   };

//   // รวบรวมวัตถุทั้งหมดจาก detections ล่าสุด (5 รายการ)
//   const allObjects = allDetections
//     .flatMap(detection => detection.objects);
  
//   console.log('All detections:', allDetections);
//   console.log('All objects for map:', allObjects);

//   // หา camera location และ image path ล่าสุด
//   const latestDetection = allDetections[0];
//   const cameraLocation = latestDetection?.camera?.location;
//   const latestImagePath = latestDetection?.image_path;

//   return (
//     <Box sx={{ 
//       minHeight: '100vh', 
//       width: '100vw', 
//       display: 'flex', 
//       flexDirection: 'column',
//       p: 2
//     }}>
//       {/* Header */}
//       <Typography variant="h4" gutterBottom align="center">
//         🎯 TESA Offence Dashboard
//       </Typography>

//       {/* Control Panel */}
//       <Paper sx={{ p: 3, mb: 3 }}>
//         <Typography variant="h6" gutterBottom>
//           Camera Control
//         </Typography>
        
//         <Stack direction="row" spacing={2}>
//           {!isStarted ? (
//             <Button
//               variant="contained"
//               onClick={handleStart}
//               startIcon={<Icon icon="mdi:play" />}
//             >
//               Start Monitoring
//             </Button>
//           ) : (
//             <Button
//               variant="outlined"
//               color="error"
//               onClick={handleStop}
//               startIcon={<Icon icon="mdi:stop" />}
//             >
//               Stop
//             </Button>
//           )}
//         </Stack>

//         {/* Status Indicators */}
//         {isStarted && (
//           <Box sx={{ mt: 2 }}>
//             <Stack direction="row" spacing={2}>
//               <Chip
//                 icon={<Icon icon="mdi:api" />}
//                 label={isLoading ? "Loading..." : error ? "API Error" : "API Connected"}
//                 color={isLoading ? "default" : error ? "error" : "success"}
//                 variant="outlined"
//               />
//               <Chip
//                 icon={<Icon icon="mdi:wifi" />}
//                 label={isConnected ? "Socket Connected" : "Socket Disconnected"}
//                 color={isConnected ? "success" : "error"}
//                 variant="outlined"
//               />
//               <Chip
//                 icon={<Icon icon="mdi:database" />}
//                 label={`${allDetections.length} Detections`}
//                 color="info"
//                 variant="outlined"
//               />
//             </Stack>
//           </Box>
//         )}
//       </Paper>

//       {/* Error Display */}
//       {error && (
//         <Alert severity="error" sx={{ mb: 3 }}>
//           Failed to load data: {error.message}
//         </Alert>
//       )}

//       {/* Main Content */}
//       {isStarted && (
//         <Box sx={{ display: 'flex', gap: 3, flex: 1 }}>
//           {/* Map Section - 80% */}
//           <Box sx={{ width: '75%' }}>
//             <Paper sx={{ p: 2, height: 'calc(100vh-100)' }}>
//               <Typography variant="h6" gutterBottom>
//                 📍 Detection Map
//               </Typography> 
              
//               {isLoading ? (
//                 <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 500 }}>
//                   <CircularProgress />
//                 </Box>
//               ) : (
//                 <Box sx={{ height: 'calc(100vh)' }}>
//                   <MapComponent
//                     objects={allObjects}
//                     imagePath={latestImagePath}
//                     cameraLocation={cameraLocation}
//                   />
//                 </Box>
//               )}
//             </Paper>
//           </Box>

//           {/* Detection Feed - 20% */}
//           <Box sx={{ width: '25%' }}>
//             <Paper sx={{ p: 2, height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
//               <Typography variant="h6" gutterBottom>
//                 📡 Detection Feed
//               </Typography>
              
//               <Box sx={{ height: 'calc(100vh - 280px)', overflowY: 'auto' }}>

//                 {isLoading  ? (
//                   <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
//                     <CircularProgress />
//                   </Box>
//                 ) : allDetections.length === 0 ? (
//                   <Box sx={{ textAlign: 'center', py: 4 }}>
//                     <Icon icon="mdi:radar" width={48} color="#ccc" />
//                     <Typography color="text.secondary" sx={{ mt: 2 }}>
//                       No detections yet... (Count: {allDetections.length})
//                     </Typography>
//                   </Box>
//                 ) : (
//                   <>
//                     <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
//                       Showing {allDetections.length} detections
//                     </Typography>
//                     {allDetections.map((detection) => (
//                       <DetectionCard key={detection.id} detection={detection} />
//                     ))}
//                   </>
//                 )}

                
//               </Box>
//             </Paper>
//           </Box>
//         </Box>
//       )}

//       {/* Welcome Message */}
//       {!isStarted && (
//         <Paper sx={{ p: 4, textAlign: 'center' }}>
//           <Icon icon="mdi:radar" width={64} color="#1976d2" />
//           <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
//             Welcome to TESA Dashboard
//           </Typography>
//           <Typography color="text.secondary">
//             Enter Camera ID and Token to start monitoring object detections in real-time
//           </Typography>
//         </Paper>
//       )}
//     </Box>
//   );
// };

// export default Dashboard;