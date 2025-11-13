/**
 * Defence Dashboard สำหรับแสดงข้อมูลการตรวจจับแบบ real-time
 * รวม: แผนที่, และ feed ของ detection cards สำหรับ Defence Camera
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
async function logoutAPI() {
  const res = await fetch('http://localhost:3000/api/logout', {
    headers: { "Content-Type": "application/json" },
    method: "GET",
    credentials: "include",
  })
  return res
}
const DefenceDashboard = () => {
  const navigate = useNavigate();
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
  }, []);
  
  const mapRef = useRef<MapComponentRef>(null);

  // State สำหรับ form inputs
  const [camId, setCamId] = useState(import.meta.env.VITE_DEFENCE_CAMERA_ID || '');
  const [token, setToken] = useState(import.meta.env.VITE_DEFENCE_CAMERA_TOKEN || '');

  console.log('Defence Camera ID:', camId);
  console.log('Defence Camera Token:', token ? 'Token exists' : 'No token');
  const [isStarted, setIsStarted] = useState(false);

  // State สำหรับเก็บข้อมูล detections ทั้งหมด
  const [allDetections, setAllDetections] = useState<DetectionEvent[]>([]);
  // State สำหรับเก็บข้อมูล real-time เฉพาะสำหรับแผนที่
  const [realtimeDetections, setRealtimeDetections] = useState<DetectionEvent[]>([]);

  // ดึงข้อมูลจาก API (history)
  const { data: apiData, isLoading, error } = useDetections(camId, token, isStarted);

  // เชื่อมต่อ Socket.IO (real-time)
  const { realtimeData, isConnected } = useSocket(camId, isStarted);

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

  // รวบรวมวัตถุทั้งหมดจาก detections ล่าสุด (10 รายการ)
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
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    "&:hover": {
      backgroundColor: theme.palette.primary.dark,
    },
  }));

  return (
    <Box sx={{ minHeight: '100vh', width: '100vw' }}>
      {/* Navbar */}
      <AppBar position="static" sx={{ mb: 2 }}>
        <Toolbar>
          {/* Left side - Title */}
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            <div onClick={()=>{navigate('/integrate')}}>🛡️ TESA Defence - Enemy Surveillance</div>
            
          </Typography>

          {/* Right side - Controls */}
          <Stack direction="row" spacing={2} alignItems="center">
            <CustomButton
              variant="contained"
              onClick={() => navigate('/offence')}
              startIcon={<Icon icon="mdi:sword" />}
              sx={{
                bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                color: 'white', borderColor: '#000000'
              }}
            >
              Offence Monitor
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
                label={`Active Defence Status`}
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
              {/* Analytics Dashboard */}
              <Paper sx={{ p: 2, height: 'calc(40vh - 50px)', mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  📊 Defence Analytics
                </Typography>

                <Grid container spacing={2} sx={{ height: 'calc(40vh - 140px)' }}>
                  {/* Detection Stats */}
                  <Grid item xs={6}>
                    <Card sx={{ height: '100%', bgcolor: '#251B30', color: 'white' }}>
                      <CardContent sx={{ textAlign: 'center', py: 3 }}>
                        <Icon icon="mdi:target" width={40} />
                        <Typography variant="h4" fontWeight="bold">
                          {objectsWithDetectionInfo.length}
                        </Typography>
                        <Typography variant="body2">
                          Total Objects Detected
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Object Types Pie Chart */}
                  <Grid item xs={6}>
                    <Card sx={{ height: '100%', bgcolor: '#251B30' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: 'white' }}>
                          🎯 Object Types Distribution
                        </Typography>
                        {(() => {
                          const typeCounts = objectsWithDetectionInfo.reduce((acc, obj) => {
                            acc[obj.type] = (acc[obj.type] || 0) + 1;
                            return acc;
                          }, {} as Record<string, number>);

                          const colors = {
                            person: '#2196F3',
                            car: '#4CAF50',
                            truck: '#FF9800',
                            bike: '#9C27B0',
                            drone: '#F44336',
                            default: '#757575'
                          };

                          const total = Object.values(typeCounts).reduce((sum, count) => sum + count, 0);

                          if (total === 0) {
                            return (
                              <Box sx={{ textAlign: 'center', py: 2 }}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                  No data
                                </Typography>
                              </Box>
                            );
                          }

                          let cumulativePercentage = 0;
                          const segments = Object.entries(typeCounts).map(([type, count]) => {
                            const percentage = (count / total) * 100;
                            const startAngle = cumulativePercentage * 3.6;
                            cumulativePercentage += percentage;
                            const endAngle = cumulativePercentage * 3.6;

                            return {
                              type,
                              count,
                              percentage,
                              color: colors[type as keyof typeof colors] || colors.default,
                              startAngle,
                              endAngle
                            };
                          });

                          return (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Box sx={{
                                width: 80,
                                height: 80,
                                borderRadius: '50%',
                                background: `conic-gradient(${segments.map(seg =>
                                  `${seg.color} ${seg.startAngle}deg ${seg.endAngle}deg`
                                ).join(', ')
                                  })`,
                                flexShrink: 0
                              }} />

                              <Box sx={{ flex: 1, maxHeight: 100, overflowY: 'auto' }}>
                                {segments.map(({ type, count, percentage, color }) => (
                                  <Box key={type} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                    <Box sx={{
                                      width: 8,
                                      height: 8,
                                      bgcolor: color,
                                      borderRadius: '50%',
                                      mr: 1,
                                      flexShrink: 0
                                    }} />
                                    <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'white' }}>
                                      {type}: {count} ({percentage.toFixed(1)}%)
                                    </Typography>
                                  </Box>
                                ))}
                              </Box>
                            </Box>
                          );
                        })()}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Drone Detection Timeline */}
                  <Grid item xs={6}>
                    <Card sx={{ height: '100%', bgcolor: '#251B30' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: 'white' }}>
                          🚁 Drone Detection Timeline
                        </Typography>
                        {(() => {
                          const droneDetections = allDetections
                            .map(detection => ({
                              timestamp: new Date(detection.timestamp).getTime(),
                              droneCount: detection.objects.filter(obj => obj.type === 'drone').length
                            }))
                            .sort((a, b) => a.timestamp - b.timestamp)
                            .slice(-10);

                          if (droneDetections.length === 0) {
                            return (
                              <Box sx={{ textAlign: 'center', py: 2 }}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                                  No drone data
                                </Typography>
                              </Box>
                            );
                          }

                          const maxCount = Math.max(...droneDetections.map(d => d.droneCount), 1);
                          const width = 200;
                          const height = 80;
                          const padding = 10;

                          return (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                              <svg width={width} height={height} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                                {[0, 1, 2, 3, 4].map(i => (
                                  <line
                                    key={i}
                                    x1={padding}
                                    y1={padding + (i * (height - 2 * padding) / 4)}
                                    x2={width - padding}
                                    y2={padding + (i * (height - 2 * padding) / 4)}
                                    stroke="rgba(255,255,255,0.2)"
                                    strokeWidth="0.5"
                                  />
                                ))}

                                <polyline
                                  points={droneDetections.map((d, i) => {
                                    const x = padding + (i * (width - 2 * padding) / Math.max(droneDetections.length - 1, 1));
                                    const y = height - padding - (d.droneCount * (height - 2 * padding) / maxCount);
                                    return `${x},${y}`;
                                  }).join(' ')}
                                  fill="none"
                                  stroke="#F44336"
                                  strokeWidth="2"
                                />

                                {droneDetections.map((d, i) => {
                                  const x = padding + (i * (width - 2 * padding) / Math.max(droneDetections.length - 1, 1));
                                  const y = height - padding - (d.droneCount * (height - 2 * padding) / maxCount);
                                  return (
                                    <circle
                                      key={i}
                                      cx={x}
                                      cy={y}
                                      r="3"
                                      fill="#F44336"
                                    />
                                  );
                                })}
                              </svg>

                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.6rem' }}>
                                  Last {droneDetections.length} detections
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#F44336', fontSize: '0.6rem' }}>
                                  Max: {maxCount} drones
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })()}
                      </CardContent>
                    </Card>
                  </Grid>

                  {/* Objective Status */}
                  <Grid item xs={6}>
                    <Card sx={{ height: '100%', bgcolor: '#251B30' }}>
                      <CardContent>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: 'white' }}>
                          ⚡ Objective Status
                        </Typography>
                        {(() => {
                          const objectiveCounts = objectsWithDetectionInfo.reduce((acc, obj) => {
                            acc[obj.objective] = (acc[obj.objective] || 0) + 1;
                            return acc;
                          }, {} as Record<string, number>);

                          return Object.entries(objectiveCounts).map(([objective, count]) => (
                            <Chip
                              key={objective}
                              label={`${objective}: ${count}`}
                              size="small"
                              color={objective === 'enemy' ? 'error' : objective === 'our' ? 'success' : 'default'}
                              sx={{ mr: 1, mb: 1 }}
                            />
                          ));
                        })()}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Paper>

              {/* Map Section */}
              <Paper sx={{ p: 2, height: 'calc(80vh - 50px)' }}>
                {/* <Typography variant="h6" gutterBottom>
                📍 Enemy Detection Map ({allObjects.length} objects)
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
              <Paper sx={{ p: 2, height: 'calc(136vh - 200px)', overflow: 'hidden' }}>
                <Typography variant="h6" gutterBottom>
                  📡 Detection Feed ({objectsWithDetectionInfo.length})
                </Typography>

                <Box sx={{ height: 'calc(136vh - 280px)', overflowY: 'auto' }}>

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
                          imagePath={obj.imagePath}
                          timestamp={obj.timestamp}
                          camId={obj.camId}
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
            <Icon icon="mdi:shield" width={64} />
            <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
              Welcome to TESA Defence Dashboard
            </Typography>
            <Typography color="text.secondary">
              Enter Camera ID and Token in the navbar above to monitor enemy surveillance and incoming threats in real-time
            </Typography>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default DefenceDashboard;