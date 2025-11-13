import aedes from "aedes";
import net from "net";
import { readFile } from "fs/promises";


const imageBuffer = await readFile("./drone1.jpg");
const imageBlob = new Blob([imageBuffer], { type: "image/jpeg" });

// เพิ่มไฟล์เข้า form


interface dataFormat {
    lng: string;
    lat: string;
    velocity: string
}
interface coor{
    lng:string;
    lat:string;
}
async function obtainData(data: dataFormat, topic: string) {

    console.log(`ʕっ•ᴥ•ʔっ ${topic} -> `, data)
    const formData = new FormData();
    formData.append("image", imageBlob, "drone1.jpg");
    formData.append("objects", JSON.stringify([{
        obj_id: "obj_001",
        type: "drone",
        lat: data.lat,
        lng: data.lng,
        objective: "our",
        size: "medium",
        details: { color: "blue", speed: data.velocity }
    }]));
    const date = new Date();
    formData.append("timestamp", date.toISOString());
    const response = await fetch("https://tesa-api.crma.dev/api/object-detection/9d8a612c-5d14-4743-b028-f25dbd130566", {
        method: "POST",
        headers: {
            "accept": "application/json",
            "x-camera-token": "daa769ab-26a3-4bf8-865d-80d031e7817e",
            // ❌ อย่าใส่ Content-Type เอง
        },
        body: formData,
    });
    if (!response.ok) {
        console.error("Upload failed:", response.status, await response.text());
    } else {
        const data = await response.json();
        console.log("✅ Upload success:", data.objects);
    }
}
function sendToMat(data:coor, topic: string) {
    console.log(data)

}

const broker = new aedes();
const port = 1883;
// Create a TCP server for MQTT
const server = net.createServer(broker.handle);

// Start the broker
server.listen(port, () => {
    console.log(`MQTT broker started on port ${port}`);
});

// Event: when a client connects
broker.on("client", (client) => {
    console.log(`Client connected: ${client?.id}`);
});

// Event: when a message is published
broker.on("publish", async (packet, client) => {
    if (client) {
        // console.log(`📨 ${client.id} published to ${packet.topic}: ${packet.payload.toString()}`);
        const data = JSON.parse(packet.payload.toString())
        if (packet.topic == "api/offence/web") {
            await obtainData(data, packet.topic)
        }
        else if (packet.topic == "api/offence/cmd") {
            sendToMat(data, packet.topic)
        }


    }
});

// Event: when a client subscribes to a topic
broker.on("subscribe", (subs, client) => {
    console.log(`${client?.id} subscribed to:`, subs.map(s => s.topic).join(", "));
});

// Event: when a client disconnects
broker.on("clientDisconnect", (client) => {
    console.log(`Client disconnected: ${client?.id}`);
});
