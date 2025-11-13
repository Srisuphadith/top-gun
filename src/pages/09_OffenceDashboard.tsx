/**
 * Offence Dashboard สำหรับแสดงข้อมูลการตรวจจับแบบ real-time
 * รวม: แผนที่, และ feed ของ detection cards สำหรับ Offence Camera
 */

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Stack,
  Chip,
  styled,
  AppBar,
  Toolbar,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useDetections } from '../hooks/useDetections';
import { useSocket } from '../hooks/useSocketAum';
import { type DetectionEvent } from '../types/detection';
//import DetectionCard from '../components/DetectionCard';
import ObjectCard from '../components/ObjectCard';
import MapComponent, { type MapComponentRef } from '../components/MapComponent';
async function checkAPI() {
  const res = await fetch('http://localhost:3000/api/check', {
    headers: { "Content-Type": "application/json" },
    method: "POST",
    credentials: "include",
  })
  return res
}
const OffenceDashboard = () => {
  const navigate = useNavigate();
  const mapRef = useRef<MapComponentRef>(null);

  // State สำหรับ form inputs
  const [camId, setCamId] = useState(import.meta.env.VITE_OFFENCE_CAMERA_ID || '');
  const [token, setToken] = useState(import.meta.env.VITE_OFFENCE_CAMERA_TOKEN || '');
  const [isStarted, setIsStarted] = useState(false);

  // State สำหรับเก็บข้อมูล detections ทั้งหมด
  const [allDetections, setAllDetections] = useState<DetectionEvent[]>([]);
  // State สำหรับเก็บข้อมูล real-time เฉพาะสำหรับแผนที่
  const [realtimeDetections, setRealtimeDetections] = useState<DetectionEvent[]>([]);

  // ดึงข้อมูลจาก API (history)
  const { data: apiData, isLoading, error } = useDetections(camId, token, isStarted);

  // เชื่อมต่อ Socket.IO (real-time)
  const { realtimeData, isConnected } = useSocket(camId, isStarted);
  const [user, setUser] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const res = await checkAPI()
        if (!res.ok) { navigate('/') }
        const data = await res.json()
        // console.log(data)
        if (!data.success) { navigate('/') }
        setUser(data.username)
      } catch (error) {
        navigate('/')
      }
    })();
  }, [user]);
  // เมื่อได้ข้อมูลจาก API ครั้งแรก
  useEffect(() => {
    if (apiData?.data) {
      console.log('API Data received:', apiData.data);
      console.log('First object objectives:', apiData.data[0]?.objects?.map(obj => obj.objective));
      setAllDetections(apiData.data);
    }
  }, [apiData]);

  // เมื่อได้ข้อมูล real-time ใหม่
  useEffect(() => {
    if (realtimeData) {
      console.log('Real-time data received:', realtimeData);
      console.log('Real-time objectives:', realtimeData.objects?.map(obj => obj.objective));
      // เพิ่มใน feed ทั้งหมด
      setAllDetections(prev => [realtimeData, ...prev]);
      // แทนที่ด้วยข้อมูลใหม่ล่าสุดเท่านั้น (marker เก่าออก)
      setRealtimeDetections([realtimeData]);
    }
  }, [realtimeData]);

  // ฟังก์ชันเริ่มต้นการตรวจสอบ
  const handleStart = () => {
    setIsStarted(true);
  };



  // ฟังก์ชันหยุดการตรวจสอบ
  const handleStop = () => {
    setIsStarted(false);
    setRealtimeDetections([]);
    // setAllDetections([]);
  };

  // รวบรวมวัตถุทั้งหมดจาก detections ล่าสุด (5 รายการ)
  const allObjects = allDetections
    .flatMap(detection => detection.objects);

  // รวบรวมวัตถุเฉพาะจาก real-time สำหรับแผนที่
  const realtimeObjects = realtimeDetections
    .flatMap(detection => detection.objects);

  // สร้าง array ของ objects พร้อมข้อมูล detection
  const objectsWithDetectionInfo = allDetections.flatMap(detection =>
    detection.objects.map(obj => ({
      ...obj,
      detectionId: detection.id,
      imagePath: detection.image_path,
      timestamp: detection.timestamp,
      camId: detection.cam_id
    }))
  );


  console.log('All detections:', allDetections);
  console.log('All objects for map:', allObjects);

  // หา camera location และ image path ล่าสุด
  const latestDetection = allDetections[0];
  const cameraLocation = latestDetection?.camera?.location;
  const latestImagePath = latestDetection?.image_path;




  const CustomButton = styled(Button)(({ theme }) => ({
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.secondary.contrastText,
    "&:hover": {
      backgroundColor: theme.palette.secondary.dark,
    },
  }));

  return (
    <Box sx={{ minHeight: '100vh', width: '100vw' }}>
      {/* Navbar */}
      <AppBar position="static" sx={{ mb: 2 }}>
        <Toolbar>
          {/* Left side - Title */}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            <div onClick={()=>{navigate('/integrate')}}>⚔️ TESA Offence - Our Forces</div>
            
          </Typography>

          {/* Right side - Controls */}
          <Stack direction="row" spacing={2} alignItems="center">

            {/* <CustomButton
              variant="contained"
              onClick={() => navigate('/multi-offence')}
              startIcon={<Icon icon="mdi:sword" />}
              sx={{ bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
            color:'white' , borderColor:'#000000'}}
            >
              MultiOffence DashBoard
            </CustomButton> */}


            <CustomButton
              variant="contained"
              onClick={() => navigate('/defence')}
              startIcon={<Icon icon="mdi:shield" />}
              sx={{
                bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                color: 'white', borderColor: '#000000'
              }}
            >
              Defence Monitor
            </CustomButton>

            <TextField
              size="small"
              label="Camera ID"
              value={camId}
              onChange={(e) => setCamId(e.target.value)}
              disabled={isStarted}
              sx={{
                '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.1)' },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                '& .MuiOutlinedInput-input': { color: 'white' }
              }}
            />

            <TextField
              size="small"
              label="Camera Token"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={isStarted}
              sx={{
                '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.1)' },
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                '& .MuiOutlinedInput-input': { color: 'white' }
              }}
            />

            {!isStarted ? (
              <Button
                variant="contained"
                onClick={handleStart}
                startIcon={<Icon icon="mdi:play" />}
                disabled={!camId || !token}
                sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
              >
                Start
              </Button>
            ) : (
              <Button
                variant="contained"
                color="error"
                onClick={handleStop}
                startIcon={<Icon icon="mdi:stop" />}
              >
                Stop
              </Button>
            )}
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 2 }}>
        {/* Status Indicators */}
        {isStarted && (
          <Paper sx={{ p: 2, mb: 2 }}>
            <Stack direction="row" spacing={2}>
              <Chip
                icon={<Icon icon="mdi:api" />}
                label={isLoading ? "Loading..." : error ? "API Error" : "API Connected"}
                color={isLoading ? "default" : error ? "error" : "success"}
                variant="outlined"
              />
              <Chip
                icon={<Icon icon="mdi:wifi" />}
                label={isConnected ? "Socket Connected" : "Socket Disconnected"}
                color={isConnected ? "success" : "error"}
                variant="outlined"
              />
              <Chip
                icon={<Icon icon="mdi:sword" />}
                label={`Active Offence Status`}
                color="success"
                variant="outlined"
              />
              <Chip
                icon={<Icon icon="mdi:database" />}
                label={`${allDetections.length} Detections`}
                color="info"
                variant="outlined"
              />





            </Stack>
          </Paper>
        )}

        {/* Error Display */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Failed to load data: {error.message}
          </Alert>
        )}

        {/* Main Content */}
        {isStarted && (
          <Box sx={{ display: 'flex', gap: 3, flex: 1 }}>
            {/* Analytics and Map Section - 75% */}
            <Box sx={{ width: '75%' }}>


              {/* Map Section */}
              <Paper sx={{ p: 2, height: 'calc(80vh - 50px)' }}>
                {/* <Typography variant="h6" gutterBottom>
                📍 Our Forces Detection Map ({allObjects.length} objects)
              </Typography>  */}

                {isLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 500 }}>
                    <CircularProgress />
                  </Box>
                ) : (
                  <Box sx={{ height: 'calc(80vh - 80px)' }}>
                    <MapComponent
                      ref={mapRef}
                      objects={realtimeObjects}
                      imagePath={latestImagePath}
                      cameraLocation={cameraLocation}
                    />
                  </Box>
                )}
              </Paper>
            </Box>

            {/* Detection Feed - 20% */}
            <Box sx={{ width: '25%' }}>
              <Paper sx={{ p: 2, height: 'calc(100vh - 200px)', overflow: 'hidden' }}>
                <Typography variant="h6" gutterBottom>
                  📡 Detection Feed ({objectsWithDetectionInfo.length})
                </Typography>

                <Box sx={{ height: 'calc(100vh - 280px)', overflowY: 'auto' }}>

                  {isLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                      <CircularProgress />
                    </Box>
                  ) : allDetections.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Icon icon="mdi:radar" width={48} color="#ccc" />
                      <Typography color="text.secondary" sx={{ mt: 2 }}>
                        No detections yet... (Count: {allDetections.length})
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Typography variant="caption" sx={{ mb: 1, display: 'block' }}>
                        Showing {objectsWithDetectionInfo.length} objects
                      </Typography>
                      {objectsWithDetectionInfo.map((obj) => (
                        <ObjectCard
                          key={`${obj.detectionId}-${obj.obj_id}`}
                          object={obj}
                          onClick={() => {
                            mapRef.current?.easeToObject(obj.obj_id);
                          }}
                        />
                      ))}
                    </>
                  )}


                </Box>
              </Paper>
            </Box>
          </Box>
        )}

        {/* Welcome Message */}
        {!isStarted && (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Icon icon="mdi:sword" width={64} />
            <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
              Welcome to TESA Offence Dashboard
            </Typography>
            <Typography color="text.secondary">
              Enter Camera ID and Token in the navbar above to monitor our forces and offensive operations in real-time
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default OffenceDashboard;
