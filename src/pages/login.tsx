import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom";
import '../index.css'
async function loginAPI(user: string, pass: string) {
    const res = await fetch('http://localhost:3000/api/login', {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ username: user, password: pass })
    })
    return res
}
async function checkAPI() {
    const res = await fetch('http://localhost:3000/api/check', {
        headers: { "Content-Type": "application/json" },
        method: "POST",
        credentials: "include",
    })
    return res
}
export default function Login() {
    const [isCommit, setCommit] = useState(false);
    const navigate = useNavigate()
    useEffect(() => {
        (async () => {
            const res = await checkAPI()
            if (!res.ok) { return }
            const data = await res.json()
            // console.log(data)
            if (!data.success) { return }
            navigate('/integrate')
        })();
    }, [])
    useEffect(() => {
        if (!isCommit) { return }
        const username = document.getElementById('username')
        const password = document.getElementById('password')
        if (!username) return
        if (!password) return
        (async () => {
            const res = await loginAPI(username.value, password.value)
            if (!res.ok) return
            const data = await res.json()
            if (!data.success) {
                setCommit(false);
                return
            }
            // console.log(data)
            navigate('/integrate')

        })();

        setCommit(false);
    }, [isCommit])
    return (
        <>
            <div id="login-box">
                <h1>HTOP</h1>
                <p>username</p>
                <input type="text" id="username"></input>
                <p>password</p>
                <input type="password" id="password"></input>
                <br />
                <button id="submit-butt" onClick={() => { setCommit(true) }}> Login</button>
            </div>
        </>

    )
}