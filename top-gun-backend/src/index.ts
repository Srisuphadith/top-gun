import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors"
import { cookie } from "@elysiajs/cookie"
import { jwt } from "@elysiajs/jwt"
import { openapi } from '@elysiajs/openapi'
import mqtt from "mqtt";
import { sucrose } from "elysia/dist/sucrose";


// Connect to a public MQTT broker
const brokerUrl = "mqtt://localhost:1883";
const topic = "api/offence/cmd";
const client = mqtt.connect(brokerUrl);
client.on("connect", () => {
    console.log("✅ Connected to broker:", brokerUrl);

    // Subscribe to a topic
    client.subscribe(topic, (err) => {
        if (!err) {
            console.log(`📡 Subscribed to topic: ${topic}`);
        } else {
            console.error("❌ Subscribe error:", err);
        }
    });
});
// import { password } from "bun";
const user = [{ username: "htop", password: "1234" }, { username: "admin", password: "admin" }]
const app = new Elysia({ prefix: "/api" })
app.use(openapi())
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposeHeaders: ["Set-Cookie"]
}))
app.use(cookie())
app.use(jwt({
  name: "jwt",
  secret: "top-gun-HTOP"
}))
app.post('/login', async ({ body, jwt, cookie, set }) => {
  if (!body.username || !body.password) return { success: false, error: "Missing fields" };
  let st = false
  user.forEach((u) => {
    if (u.username == body.username && u.password == body.password) {
      st = true
    }
  })
  if (st == false) return { success: false, error: "missing match" }
  const token = await jwt.sign({
    username: body.username
  });
  cookie.auth.set({
    value: token,
    httpOnly: true,
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
  });
  return { success: true, username: body.username, message: "success" }
}, { body: t.Object({ username: t.String(), password: t.String() }) })
app.post('/check', async ({ jwt, cookie, set }) => {
  const token = cookie.auth.value
  if (!token) return { success: false, message: "authentication faild" }
  const authToken = await jwt.verify(token)
  if (!authToken || typeof authToken !== "object" || !("username" in authToken)) {
    set.status = 401;
    return {
      success: false,
      error: "Invalid token",
    };
  }
  return { success: true, username: authToken.username, message: "authentication success" }
})
app.get('/logout', ({ cookie }) => {
  cookie.auth.remove()
  return { success: true, message: "logout successfully" }
})
app.listen(3000);
app.post('/matlab',({body})=>{
  client.publish(topic,JSON.stringify(body));
  return {success:"true"}
})
console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
