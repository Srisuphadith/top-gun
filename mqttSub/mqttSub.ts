import mqtt from "mqtt";

// Connect to a public MQTT broker
const brokerUrl = "mqtt://localhost:1883";
const topic = "api/offence/mat";
const data = {
    "lng": "16.3232",
    "lat": "100.3423",
    "velocity": "10"
}
// Create client
const client = mqtt.connect(brokerUrl);

client.on("connect", () => {
    console.log("✅ Connected to broker:", brokerUrl);

    // Subscribe to a topic
    client.subscribe(topic, (err) => {
        if (!err) {
            console.log(`📡 Subscribed to topic: ${topic}`);
            // Publish a message
            client.publish(topic, JSON.stringify(data));
        } else {
            console.error("❌ Subscribe error:", err);
        }
    });
});

// Listen for incoming messages
client.on("message", (topic, message) => {
    console.log(`📨 Received on ${topic}:`, message.toString());
});

// Handle connection errors
client.on("error", (err) => {
    console.error("❌ Connection error:", err);
    client.end();
});
