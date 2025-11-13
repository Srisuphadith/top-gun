import aedes from "aedes";
import net from "net";

interface dataFormat {
    lng: string;
    lat: string;
    velocity: string
}
function obtainData(data,topic:string) {

    console.log(`ʕっ•ᴥ•ʔっ ${topic} -> `,data)
}


const broker = aedes();
const port = 1883;
// Create a TCP server for MQTT
const server = net.createServer(broker.handle);

// Start the broker
server.listen(port, () => {
    console.log(`MQTT broker started on port ${port}`);
});

// Event: when a client connects
broker.on("client", (client: object) => {
    console.log(`Client connected: ${client?.id}`);
});

// Event: when a message is published
broker.on("publish", (packet: object, client: object) => {
    if (client) {
        // console.log(`📨 ${client.id} published to ${packet.topic}: ${packet.payload.toString()}`);
        const data = JSON.parse(packet.payload.toString())
        obtainData(data,packet.topic)


    }
});

// Event: when a client subscribes to a topic
broker.on("subscribe", (subs: object, client: object) => {
    console.log(`${client?.id} subscribed to:`, subs.map(s => s.topic).join(", "));
});

// Event: when a client disconnects
broker.on("clientDisconnect", (client: object) => {
    console.log(`Client disconnected: ${client?.id}`);
});
