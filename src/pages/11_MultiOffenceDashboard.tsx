/**
 * Multi Offence Dashboard สำหรับแสดงข้อมูลการตรวจจับจากหลายกล้องพร้อมกัน
 * สามารถเพิ่ม/ลบกล้องได้ตามต้องการ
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
  IconButton,
  Card,
  CardContent
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useDetections } from '../hooks/useDetections';
import { useSocket } from '../hooks/useSocketAum';
import { type DetectionEvent } from '../types/detection';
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
interface CameraConfig {
  id: string;
  camId: string;
  token: string;
  isStarted: boolean;
}

const MultiOffenceDashboard = () => {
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

  // State สำหรับจัดการกล้องหลายตัว
  const [cameras, setCameras] = useState<CameraConfig[]>([
    { id: '1', camId: '', token: '', isStarted: false }
  ]);

  // State สำหรับเก็บข้อมูล detections ของแต่ละกล้อง
  const [allCameraDetections, setAllCameraDetections] = useState<Record<string, DetectionEvent[]>>({});
  // State สำหรับเก็บข้อมูล real-time เฉพาะสำหรับแผนที่
  const [realtimeCameraDetections, setRealtimeCameraDetections] = useState<Record<string, DetectionEvent[]>>({});

  // State สำหรับ collapse/expand camera sections
  const [collapsedCameras, setCollapsedCameras] = useState<Set<string>>(new Set());

  const CustomButton = styled(Button)(({ theme }) => ({
    backgroundColor: theme.palette.secondary.main,
    color: theme.palette.secondary.contrastText,
    "&:hover": {
      backgroundColor: theme.palette.secondary.dark,
    },
  }));

  // ฟังก์ชันเพิ่มกล้องใหม่
  const addCamera = () => {
    const newId = (cameras.length + 1).toString();
    setCameras(prev => [...prev, { id: newId, camId: '', token: '', isStarted: false }]);
  };

  // ฟังก์ชันลบกล้อง
  const removeCamera = (id: string) => {
    setCameras(prev => prev.filter(cam => cam.id !== id));
    setAllCameraDetections(prev => {
      const newDetections = { ...prev };
      delete newDetections[id];
      return newDetections;
    });
  };

  // ฟังก์ชันอัพเดทข้อมูลกล้อง
  const updateCamera = (id: string, field: keyof CameraConfig, value: string | boolean) => {
    setCameras(prev => prev.map(cam =>
      cam.id === id ? { ...cam, [field]: value } : cam
    ));
  };

  // ฟังก์ชันเริ่ม/หยุดกล้อง
  const toggleCamera = (id: string) => {
    setCameras(prev => prev.map(cam =>
      cam.id === id ? { ...cam, isStarted: !cam.isStarted } : cam
    ));
  };

  // รวบรวมวัตถุทั้งหมดจากกล้องทั้งหมด (สำหรับ feed)
  const allObjects = Object.values(allCameraDetections)
    .flat()
    .flatMap(detection => detection.objects);

  // รวบรวมวัตถุ real-time เฉพาะสำหรับแผนที่
  const realtimeObjects = Object.values(realtimeCameraDetections)
    .flat()
    .flatMap(detection => detection.objects);

  // รวบรวม objects พร้อมข้อมูล detection และ camera info
  const allObjectsWithInfo = Object.entries(allCameraDetections)
    .flatMap(([cameraId, detections]) =>
      detections.flatMap(detection =>
        detection.objects.map(obj => ({
          ...obj,
          detectionId: detection.id,
          imagePath: detection.image_path,
          timestamp: detection.timestamp,
          camId: detection.cam_id,
          cameraNumber: cameraId // เพิ่มหมายเลขกล้อง
        }))
      )
    );

  return (
    <Box sx={{ minHeight: '100vh', width: '100vw' }}>
      {/* Navbar */}
      <AppBar position="static" sx={{ mb: 2 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ⚔️ TESA Multi Offence - Multiple Forces Monitor
          </Typography>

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

            <Button
              variant="contained"
              onClick={addCamera}
              startIcon={<Icon icon="mdi:plus" />}
              sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
            >
              Add Camera
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 2 }}>
        {/* Camera Controls */}
        <Paper sx={{ p: 1, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            📹 Camera Configuration ({cameras.length} cameras)
          </Typography>

          <Grid container spacing={2}>
            {cameras.map((camera) => (
              <Grid item xs={12} md={6} lg={4} key={camera.id}>
                <CameraControlCard
                  camera={camera}
                  onUpdate={updateCamera}
                  onToggle={toggleCamera}
                  onRemove={removeCamera}
                  canRemove={cameras.length > 1}
                  setAllCameraDetections={setAllCameraDetections}
                />
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Main Content */}
        <Box sx={{ display: 'flex', gap: 3, flex: 1 }}>
          {/* Analytics and Map Section - 75% */}
          <Box sx={{ width: '80%' }}>
            {/* Analytics Dashboard */}
            <Paper sx={{ p: 2, height: 'calc(40vh - 50px)', mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                📊 Multi Offence Analytics
              </Typography>

              <Grid container spacing={2} sx={{ height: 'calc(40vh - 140px)' }}>
                {/* Detection Stats */}
                <Grid item xs={6}>
                  <Card sx={{ height: '100%', bgcolor: '#251B30', color: 'white' }}>
                    <CardContent sx={{ textAlign: 'center', py: 3 }}>
                      <Icon icon="mdi:target" width={40} />
                      <Typography variant="h4" fontWeight="bold">
                        {allObjectsWithInfo.length}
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
                        const typeCounts = allObjectsWithInfo.reduce((acc, obj) => {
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

                        // Create pie chart using CSS
                        let cumulativePercentage = 0;
                        const segments = Object.entries(typeCounts).map(([type, count]) => {
                          const percentage = (count / total) * 100;
                          const startAngle = cumulativePercentage * 3.6; // Convert to degrees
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
                            {/* Pie Chart - Left */}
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

                            {/* Details - Right */}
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
                        🚁 Multi-Drone Timeline
                      </Typography>
                      {(() => {
                        const droneDetections = Object.values(allCameraDetections)
                          .flat()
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
                                All cameras: {droneDetections.length} detections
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
                        const objectiveCounts = allObjectsWithInfo.reduce((acc, obj) => {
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
                📍 Combined Forces Detection Map ({realtimeObjects.length} objects)
              </Typography> */}

              <Box sx={{ height: 'calc(80vh - 80px)' }}>
                <MapComponent
                  ref={mapRef}
                  objects={realtimeObjects}
                  cameraLocation="offence"
                />
              </Box>
            </Paper>
          </Box>

          {/* Detection Feed - 25% */}
          <Box sx={{ width: '25%' }}>
            <Paper sx={{ p: 2, height: 'calc(136vh - 200px)', overflow: 'hidden' }}>
              <Typography variant="h6" gutterBottom>
                📡 Objects by Camera ({allObjectsWithInfo.length} total)
              </Typography>

              <Box sx={{ height: 'calc(136vh - 280px)', overflowY: 'auto' }}>
                {cameras.filter(c => c.isStarted).length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Icon icon="mdi:radar" width={48} color="#ccc" />
                    <Typography color="text.secondary" sx={{ mt: 2 }}>
                      No active cameras...
                    </Typography>
                  </Box>
                ) : (
                  cameras.filter(c => c.isStarted).map((camera) => {
                    const cameraObjects = allObjectsWithInfo.filter(obj => obj.cameraNumber === camera.id);
                    return (
                      <Box key={camera.id} sx={{ mb: 3 }}>
                        {/* Camera Section Header */}
                        <Box
                          sx={{
                            bgcolor: 'primary.main',
                            color: 'white',
                            p: 1,
                            borderRadius: 1,
                            mb: 1,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                          onClick={() => {
                            setCollapsedCameras(prev => {
                              const newSet = new Set(prev);
                              if (newSet.has(camera.id)) {
                                newSet.delete(camera.id);
                              } else {
                                newSet.add(camera.id);
                              }
                              return newSet;
                            });
                          }}
                        >
                          <Typography variant="subtitle2" fontWeight="bold">
                            📹 Camera {camera.id} ({cameraObjects.length} objects)
                          </Typography>
                          <Icon
                            icon={collapsedCameras.has(camera.id) ? "mdi:chevron-down" : "mdi:chevron-up"}
                            width={20}
                          />
                        </Box>

                        {/* Camera Objects */}
                        {!collapsedCameras.has(camera.id) && (
                          cameraObjects.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                              <Typography variant="caption" color="text.secondary">
                                No objects detected
                              </Typography>
                            </Box>
                          ) : (
                            cameraObjects.map((obj) => (
                              <Box key={`${obj.detectionId}-${obj.obj_id}`} sx={{ mb: 1 }}>
                                <ObjectCard
                                  object={obj}
                                  onClick={() => {
                                    console.log('Card clicked, object data:', obj);
                                    const lat = typeof obj.lat === 'number' ? obj.lat : parseFloat(obj.lat);
                                    const lng = typeof obj.lng === 'number' ? obj.lng : parseFloat(obj.lng);
                                    console.log('Sending coordinates from card:', { lat, lng });
                                    mapRef.current?.moveToCoordinates(lat, lng);
                                  }}
                                />
                              </Box>
                            ))
                          )
                        )}
                      </Box>
                    );
                  })
                )}
              </Box>
            </Paper>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

// Component สำหรับควบคุมกล้องแต่ละตัว
interface CameraControlCardProps {
  camera: CameraConfig;
  onUpdate: (id: string, field: keyof CameraConfig, value: string | boolean) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
  setAllCameraDetections: React.Dispatch<React.SetStateAction<Record<string, DetectionEvent[]>>>;
}

const CameraControlCard = ({
  camera,
  onUpdate,
  onToggle,
  onRemove,
  canRemove,
  setAllCameraDetections
}: CameraControlCardProps) => {
  // Access to setRealtimeCameraDetections from parent

  const { data: apiData, isLoading, error } = useDetections(
    camera.camId,
    camera.token,
    camera.isStarted,
    camera.id // Add camera.id as dependency to force new query
  );
  const { realtimeData, isConnected } = useSocket(camera.camId, camera.isStarted);

  // อัพเดทข้อมูลจาก API
  useEffect(() => {
    if (apiData?.data) {
      setAllCameraDetections(prev => ({
        ...prev,
        [camera.id]: apiData.data
      }));
    }
  }, [apiData, camera.id, setAllCameraDetections]);

  // อัพเดทข้อมูล real-time
  useEffect(() => {
    if (realtimeData) {
      // เพิ่มใน feed ทั้งหมด
      setAllCameraDetections(prev => ({
        ...prev,
        [camera.id]: [realtimeData, ...(prev[camera.id] || [])]
      }));

    }
  }, [realtimeData, camera.id, setAllCameraDetections]);

  // ล้างข้อมูลเมื่อหยุดกล้อง
  useEffect(() => {
    if (!camera.isStarted) {
      setAllCameraDetections(prev => ({
        ...prev,
        [camera.id]: []
      }));
      // Real-time detections will be cleared by parent component
    }
  }, [camera.isStarted, camera.id, setAllCameraDetections]);



  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight="bold">
            Camera {camera.id}
          </Typography>
          {canRemove && (
            <IconButton
              onClick={() => onRemove(camera.id)}
              color="error"
              size="small"
            >
              <Icon icon="mdi:delete" />
            </IconButton>
          )}
        </Stack>

        <Stack spacing={2}>
          <TextField
            size="small"
            label="Camera ID"
            value={camera.camId}
            onChange={(e) => onUpdate(camera.id, 'camId', e.target.value)}
            disabled={camera.isStarted}
            fullWidth
          />

          <TextField
            size="small"
            label="Camera Token"
            type="password"
            value={camera.token}
            onChange={(e) => onUpdate(camera.id, 'token', e.target.value)}
            disabled={camera.isStarted}
            fullWidth
          />

          <Button
            variant="contained"
            onClick={() => onToggle(camera.id)}
            startIcon={<Icon icon={camera.isStarted ? "mdi:stop" : "mdi:play"} />}
            disabled={!camera.camId || !camera.token}
            color={camera.isStarted ? "error" : "success"}
            fullWidth
          >
            {camera.isStarted ? 'Stop' : 'Start'}
          </Button>

          {/* Status */}
          {camera.isStarted && (
            <Stack spacing={1}>
              <Chip
                icon={<Icon icon="mdi:api" />}
                label={isLoading ? "Loading..." : error ? "API Error" : "API Connected"}
                color={isLoading ? "default" : error ? "error" : "success"}
                size="small"
              />
              <Chip
                icon={<Icon icon="mdi:wifi" />}
                label={isConnected ? "Socket Connected" : "Socket Disconnected"}
                color={isConnected ? "success" : "error"}
                size="small"
              />
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default MultiOffenceDashboard;