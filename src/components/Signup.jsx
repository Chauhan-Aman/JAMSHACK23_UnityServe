import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useHistory } from 'react-router-dom/cjs/react-router-dom'

const Signup = (props) => {

    useEffect(() => {
        document.title = "UnityServe-SignUp" ;
        // eslint-disable-next-line
    }, [])

    const [credentials, setCredentials] = useState({ name: "", college: "", email: "", password: "" ,cpassword:""})
    const [submitting, setSubmitting] = useState(false)
    let history = useHistory()

    const host = process.env.REACT_APP_API_URL || "http://localhost:8000";

    const handleSubmit = async (e) => {
        e.preventDefault()
        const { name, college, email, password, cpassword } = credentials
        if (password !== cpassword) {
            props.showAlert("Passwords do not match", "danger")
            return
        }
        setSubmitting(true)
        try {
            const response = await fetch(`${host}/api/auth/createuser`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, college, email, password })
            })
            const json = await response.json();
            if (response.ok && json.success) {
                localStorage.setItem("userInfo", JSON.stringify(json.user));
                localStorage.setItem('token', json.authtoken)
                history.push('/')
                props.showAlert("Account Created Successfully", "success")
            }
            else {
                props.showAlert(json.error || json.errors?.[0]?.msg || "Invalid Credentials", "danger")
            }
        } catch (error) {
            props.showAlert("Unable to connect to server", "danger")
        } finally {
            setSubmitting(false)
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
                        <h1 className="display-5 loginbox_content_heading">SIGN UP</h1>
                        <p className="lead loginbox_content_text">Hey! Please use your College ID</p>
                    </div>
                    <div className="loginbox_form">
                        <form onSubmit={handleSubmit}>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Username</p>
                                <input type="text" name="name" id="name" placeholder="YOUR NAME" className="inputbox" onChange={onChange} value={credentials.name} minLength={3} required />
                            </div>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">College</p>
                                <input type="text" name="college" id="college" placeholder="COLLEGE NAME" className="inputbox" onChange={onChange} value={credentials.college} required />
                            </div>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Email ID</p>
                                <input type="email" name="email" id="email" placeholder="COLLEGE EMAIL ID" className="inputbox" onChange={onChange} value={credentials.email} required />
                            </div>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Password</p>
                                <input type="password" name="password" id="password" placeholder="PASSWORD" className="inputbox" onChange={onChange} value={credentials.password} minLength={5} required />
                            </div>
                            <div className="loginbox_form_username my-4">
                                <p className="loginbox_form_boxheading">Confirm Password</p>
                                <input type="password" name="cpassword" id="cpassword" placeholder="PASSWORD" className="inputbox" onChange={onChange} value={credentials.cpassword} minLength={5} required />
                            </div>
                            <button type="submit" className="btn btn-outline-info text-xs my-1" id="start_button_login" disabled={submitting}>
                                {submitting ? "CREATING ACCOUNT..." : "SIGN UP"}
                            </button>
                        </form>
                    </div>
                    <div className="signup_prompt my-1">
                        <p>Already have an account? <Link to="/login" className="signup_button">LOG IN</Link></p>
                    </div>

                </div>
            </div>
        </>
    )
}

export default Signup