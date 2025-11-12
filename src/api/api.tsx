const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function uav_detect(cam_id: string, token: string) {
    const res = await fetch(`${BASE_URL}/api/object-detection/${cam_id}`, {
        method: "GET",
        headers: { "x-camera-token": token }
    })
    return res
}
export async function checkAPI() {
    const res = await fetch('http://localhost:3000/api/check', {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        credentials: "include",
    })
    return res
}
export async function logoutAPI() {
    const res = await fetch('http://localhost:3000/api/logout', {
        headers: { "Content-Type": "application/json" },
        method: "GET",
        credentials: "include",
    })
    return res
}