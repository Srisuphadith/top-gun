/**
 * Component สำหรับแสดงข้อมูลการตรวจจับวัตถุในรูปแบบ Card
 * ประกอบด้วย รูปภาพ, วันเวลา, ข้อมูลกล้อง, และรายการวัตถุที่ตรวจพบ
 */

import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Stack,
} from '@mui/material';
import { Icon } from '@iconify/react';
import { type DetectionEvent } from '../types/detection';
import { formatThaiDateTime } from '../utils/dateFormat';

interface DetectionCardProps {
  detection: DetectionEvent;
  onClick?: () => void;
}

const DetectionCard = ({ detection, onClick }: DetectionCardProps) => {
  // สร้าง URL ของรูปภาพ
  const imageUrl = detection.image_path.startsWith('/images/') 
    ? detection.image_path // Local images in public folder
    : `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${detection.image_path}`; // API images

  return (
    <Card sx={{ mb: 2, cursor: onClick ? 'pointer' : 'default' }} onClick={onClick}>
      {/* รูปภาพด้านบน */}
      <Box sx={{ width: '100%', height: 150 }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Detection"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </Box>

      {/* เนื้อหาด้านล่าง */}
      <CardContent sx={{ p: 2 }}>
          {/* แสดงเวลา */}
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Icon icon="mdi:clock-outline" width={20} />
            <Typography variant="body2" color="text.secondary">
              {formatThaiDateTime(detection.timestamp)}
            </Typography>
          </Stack>

          {/* แสดงข้อมูลกล้อง */}
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
            <Icon icon="mdi:camera" width={20} />
            <Typography variant="body2" color="text.secondary">
              Camera: {detection.cam_id.slice(0, 8)}...
            </Typography>
          </Stack>

          {/* หัวข้อ Detected Objects */}
          <Typography variant="subtitle2" gutterBottom>
            Detected Objects ({detection.objects.length})
          </Typography>

          {/* แสดง Chips ของวัตถุทั้งหมด */}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {detection.objects.map((obj) => (
              <Chip
                key={obj.obj_id}
                label={`${obj.type} - ${obj.size}`}
                size="small"
                color="primary"
                variant="outlined"
                icon={<Icon icon="mdi:target" />}
              />
            ))}
          </Box>

          {/* แสดงพิกัดของวัตถุ (3 ตัวแรก) */}
          <Box>
            {detection.objects.slice(0, 3).map((obj) => (
              <Box key={obj.obj_id} sx={{ mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                  📍 {typeof obj.lat === 'number' ? obj.lat.toFixed(6) : obj.lat},{' '}
                  {typeof obj.lng === 'number' ? obj.lng.toFixed(6) : obj.lng} • {obj.objective}
                </Typography>
              </Box>
            ))}
          </Box>
        </CardContent>
    </Card>
  );
};

export default DetectionCard;
