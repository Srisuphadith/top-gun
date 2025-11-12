// import { Icon } from '@iconify/react';
import { type makerObj } from '../types/detection';

const getIconName = (type: string): string => {
    const iconMap: Record<string, string> = {
        person: 'mdi:account',
        car: 'mdi:car',
        truck: 'mdi:truck',
        bike: 'mdi:bike',
        drone: 'healthicons:drone',
        default: 'mdi:map-marker',
    };
    return iconMap[type.toLowerCase()] || iconMap.default;
};

const getColorForObjectId = (objectId: string): string => {
    const colors = [
        '#FF5722', '#2196F3', '#4CAF50', '#FFC107', '#9C27B0',
        '#00BCD4', '#E91E63', '#FF9800', '#009688', '#F44336',
        '#3F51B5', '#8BC34A', '#FFEB3B', '#673AB7', '#00E676',
    ];

    let hash = 0;
    for (let i = 0; i < objectId.length; i++) {
        hash = objectId.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
};
export default function setMarker(d: makerObj) {
    const color = getColorForObjectId(d.obj_id);
    const iconName = getIconName(d.type);
    const el = document.createElement('div');
    el.className = 'marker';
    el.style.cssText = `
        position: relative;
        width: 40px;
        height: 35px;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
    const pulseCircle = document.createElement('div');
    pulseCircle.className = 'pulse-circle';
    pulseCircle.style.cssText = `
        position: absolute;
        width: 40px;
        height: 35px;
        border-radius: 50%;
        background-color: ${color};
        opacity: 0.4;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation: pulse 2s ease-out infinite;
        pointer-events: none;
      `;
    const iconContainer = document.createElement('div');
    iconContainer.className = 'iconify-marker';
    iconContainer.style.cssText = `
        cursor: pointer;
        position: relative;
        width: 40px;
        height: 35px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        border: 3px solid ${color};
      `;
    const iconElement = document.createElement('span');
    iconElement.className = 'iconify';
    iconElement.setAttribute('data-icon', iconName);
    iconElement.style.cssText = `
        color: ${color};
        font-size: 24px;
      `;
    iconContainer.appendChild(iconElement);
    el.appendChild(pulseCircle);
    el.appendChild(iconContainer);

    return el
}