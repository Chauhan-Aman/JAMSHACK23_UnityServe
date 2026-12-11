import React, { useState, useEffect} from 'react'
import { Link } from 'react-router-dom'
import { useHistory } from 'react-router-dom/cjs/react-router-dom'

const Login = (props) => {

    useEffect(() => {
        document.title = "UnityServe-Login";
        // eslint-disable-next-line
    }, [])

    const [credentials, setCredentials] = useState({ email: "", password: "" })
    const [submitting, setSubmitting] = useState(false)
    let history = useHistory()

    const host = process.env.REACT_APP_API_URL || "http://localhost:8000";

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const response = await fetch(`${host}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email: credentials.email, password: credentials.password }),
            })
            const json = await response.json();
            if (response.ok && json.success) {
                localStorage.setItem("userInfo", JSON.stringify(json.user));
                localStorage.setItem('token', json.authtoken)
                history.push('/')
                props.showAlert("Logged in Successfully", "success")
            }
            else {
                props.showAlert(json.error || json.errors?.[0]?.msg || "Invalid Credentials", "danger")
            }
        } catch (error) {
            props.showAlert("Unable to connect to server", "danger")
        } finally {
            setSubmitting(false);
        }
    }

    const onChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value })
    }

    return (
        <>
            <div className="bgCover1 bg-fixed"></div>

            <div className="loginpage pb-5">
                <div className="container loginbox py-4">
                    <div className="loginbox_content">
                        <h1 className="display-5 loginbox_content_heading">LOGIN</h1>
                        <p className="lead loginbox_content_text">Login with your College ID</p>
                    </div>
                    <div className="loginbox_form">
                        <form onSubmit={handleSubmit}>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Email ID</p>
                                <input type="email" name="email" id="email" placeholder="COLLEGE EMAIL ID" className="inputbox" onChange={onChange} value={credentials.email} required />
                            </div>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Password</p>
                                <input type="password" name="password" id="password" placeholder="PASSWORD" className="inputbox" onChange={onChange} value={credentials.password} required />
                            </div>
                            <button type="submit" className="btn btn-outline-info text-xs my-1" id="start_button_login" disabled={submitting}>
                                {submitting ? "LOGGING IN..." : "LOGIN"}
                            </button>
                        </form>
                    </div>
                    <div className="signup_prompt my-1">
                        <p>New User? <Link to="/signup" className="signup_button">SIGN UP</Link></p>
                    </div>

                </div>
            </div>
        </>
    )
}

export default Login