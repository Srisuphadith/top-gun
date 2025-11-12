// import DetectionPopup from '../pages/DetectionPopup';
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
import { format } from 'date-fns';
// import { Icon } from '@iconify/react';
const getObjectIcon = (type: string): string => {
    const iconMap: Record<string, string> = {
        person: 'mdi:account',
        vehicle: 'mdi:car',
        car: 'mdi:car',
        truck: 'mdi:truck',
        bicycle: 'mdi:bike',
        bike: 'mdi:bike',
        motorcycle: 'mdi:motorbike',
        drone: 'mdi:drone',
        default: 'mdi:map-marker',
    };

    return iconMap[type.toLowerCase()] || iconMap.default;
};
export default function createThread(img_path: string, lat: number, long: number, size: string, obj_id: string, timestamp: string, type: string, side: string) {
    let contain
    if (side == 'off') {
        contain = document.getElementById('off-thread')
    } else if (side == 'def') {
        contain = document.getElementById('deff-thread')
    }
    const content = document.createElement('div')
    const leftObj = document.createElement('div')
    const RightObj = document.createElement('div')
    const imgCon = document.createElement('img')

    if (!contain) return
    if (!content) return
    if (!leftObj) return
    if (!RightObj) return
    if (!imgCon) return
    leftObj!.id = "left-obj"
    RightObj!.id = "right-obj"
    content!.className = "obj"

    const date = new Date(timestamp);
    const newTime = format(date, 'dd/MM/yyyy HH:mm:ss');

    imgCon!.src = `${BASE_URL}${img_path}`
    imgCon!.id = "thread-img"
    leftObj.appendChild(imgCon)
    content!.appendChild(leftObj)
    RightObj!.innerHTML = `<span class="iconify" data-icon="${getObjectIcon(type)}" width="20"></span> <span id="type-head">${type} </span>
    <br>  ID : ${obj_id} 
    <br> <span class="iconify" data-icon="mdi:clock" width="20"></span> ${newTime}
    <br> <span class="iconify" data-icon="mdi:tag" width="20"></span> size : ${size} 
    <hr id="spt">
     <span class="iconify" data-icon="mdi:map-marker" width="20"></span> latitude : ${lat} 
    <br> &nbsp&nbsp&nbsp&nbsp longitude : ${long}`
    content!.appendChild(RightObj)
    contain!.appendChild(content)
}