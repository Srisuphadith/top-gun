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
export default function createThread(img_path: string, lat: number, long: number, size: string, obj_id: string, timestamp: string, type: string,objective:string ,side: string) {
    let contain
    const content = document.createElement('div')
    if (!content) return
    if (side == 'off') {
        contain = document.getElementById('off-thread')
        content!.id = "R"
    } else if (side == 'def') {
        contain = document.getElementById('deff-thread')
        content!.id = "L"
    }
    const hd = document.createElement('div')
    const imgCon = document.createElement('img')
    const ob1 = document.createElement('div')
    const ob2 = document.createElement('div')
    const ob3 = document.createElement('div')


    const date = new Date(timestamp);
    const newTime = format(date, 'dd/MM/yyyy HH:mm:ss');
    content!.className = "obj"
    content!.appendChild(hd)
    content!.appendChild(imgCon)
    content!.appendChild(ob1)
    content!.appendChild(ob2)
    content!.appendChild(ob3)

    hd!.innerHTML = `<span class="iconify" data-icon="mdi:target"></span>&nbsp${type} - ${size}`
    hd!.id = "card-head"
    imgCon!.src = `${'https://tesa-api.crma.dev'}${img_path}`
    imgCon!.id = "card-img"
    ob1!.innerHTML = `<span class="iconify" data-icon="mdi:clock-outline"></span>&nbsp${newTime}`
    ob1!.id = "card-ob1"
    ob2!.innerHTML = `<span class="iconify" data-icon="mdi:shield-account"></span>&nbspObjective:&nbsp${objective}`
    ob2!.id = "card-ob2"
    ob3!.innerHTML = `<span class="iconify" data-icon="mdi:map-marker"></span>&nbsp${parseFloat(lat).toFixed(4)} ,${parseFloat(long).toFixed(4)}`
    ob3!.id = "card-ob3"

    contain!.appendChild(content)
    return content
}