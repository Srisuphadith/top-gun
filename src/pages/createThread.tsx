
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
import { format } from 'date-fns';

export default function createThread(img_path: string, lat: number, long: number, size: string, obj_id: string, timestamp: string, side: string) {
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
    RightObj!.innerHTML = `${newTime} <br> object_Id : ${obj_id} <br> size: ${size} <br> lat : ${lat} <br> long : ${long} <br> `
    content!.appendChild(RightObj)
    contain!.appendChild(content)
}