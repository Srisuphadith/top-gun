/**
 * Component สำหรับแสดงข้อมูลวัตถุแต่ละตัวในรูปแบบ Card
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
import { type DetectedObject } from '../types/detection';
import { formatThaiDateTime } from '../utils/dateFormat';

interface ObjectCardProps {
  object: DetectedObject & {
    detectionId: number;
    imagePath: string;
    timestamp: string;
    camId: string;
  };
  onClick?: () => void;
}

const ObjectCard = ({ object, onClick }: ObjectCardProps) => {
  // สร้าง URL ของรูปภาพ
  const imageUrl = object.imagePath.startsWith('/images/') 
    ? object.imagePath
    : `${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}${object.imagePath}`;

  return (






    
    <Card sx={{ 
      mb: 2, 
      cursor: onClick ? 'pointer' : 'default',
      borderRadius: 2,
      boxShadow: 3,
      '&:hover': {
        boxShadow: 6,
        transform: 'translateY(-2px)',
        transition: 'all 0.3s ease'
      }
    }} onClick={onClick}>
      {/* Header with object type */}
      <Stack direction="row" spacing={1} alignItems="center" sx={{ 
        bgcolor: '#251B30', 
        p: 1.5
      }}>
        <Icon icon="mdi:target" width={18} />
        <Typography variant="subtitle2" fontWeight="bold" color="primary.contrastText">
          {object.type} - {object.size}
        </Typography>
      </Stack>

      {/* รูปภาพ */}
      <Box sx={{ width: '100%', height: 180, position: 'relative' }}>
        <Box
          component="img"
          src={imageUrl}
          alt="Object Detection"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        {/* Gradient overlay */}
        <Box sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '30%',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.3))',
        }} />
      </Box>
        
      <CardContent sx={{ p: 2 }}>
        
  

      {/* เนื้อหาด้านล่าง */}
        {/* แสดงเวลา */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ 
          mb: 1.5, 
          p: 1, 
          bgcolor: 'background.paper', 
          borderRadius: 1,
          border: '1px solid',
          borderColor: '#2C2038'
        }}>
          <Icon icon="mdi:clock-outline" width={16} />
          <Typography variant="caption" color="text.secondary" fontWeight="medium">
            {formatThaiDateTime(object.timestamp)}
          </Typography>
        </Stack>

        {/* แสดง Objective */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ 
          mb: 1.5,
          p: 1,
          bgcolor: 'background.paper',
          borderRadius: 1,
          border: '1px solid',
          borderColor: '#2C2038'
        }}>
          <Icon icon="mdi:shield-account" width={16} />
          <Typography variant="caption" fontWeight="medium">Objective:</Typography>
          <Chip
            label={object.objective}
            size="small"
            color={object.objective === 'enemy' ? 'error' : object.objective === 'our' ? 'success' : 'default'}
            variant="filled"
            sx={{ fontWeight: 'bold' }}
          />
        </Stack>

        {/* แสดงพิกัด */}
        <Box sx={{ 
          p: 1, 
          bgcolor: 'background.paper', 
          borderRadius: 1,
          border: '1px solid',
          borderColor: '#2C2038'
        }}>
          <Stack direction="row" spacing={1} alignItems="center"> 
            <Icon icon="mdi:map-marker" width={16} />
            <Typography variant="caption" color="text.secondary" fontWeight="medium">
              {typeof object.lat === 'number' ? object.lat.toFixed(6) : object.lat},{' '}
              {typeof object.lng === 'number' ? object.lng.toFixed(6) : object.lng}
            </Typography>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ObjectCard;