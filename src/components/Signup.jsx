import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';

const Signup = (props) => {
    const [credentials, setCredentials] = useState({
        name: '',
        college: '',
        email: '',
        password: '',
        cpassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const history = useHistory();
    const { signup } = useAuth();
    const host = process.env.REACT_APP_API_URL || 'http://localhost:8000';

    useEffect(() => {
        document.title = 'UnityServe — Sign Up';
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { name, college, email, password, cpassword } = credentials;
        if (password !== cpassword) {
            if (props.showAlert) {
                props.showAlert('Passwords do not match', 'danger');
            }
            return;
        }
        setSubmitting(true);
        try {
            let result;
            if (signup) {
                result = await signup({ name, college, email, password });
            } else {
                const response = await fetch(`${host}/api/auth/createuser`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, college, email, password })
                });
                const json = await response.json();
                if (response.ok && json.success) {
                    localStorage.setItem('userInfo', JSON.stringify(json.user));
                    localStorage.setItem('token', json.authtoken);
                    result = { success: true };
                } else {
                    result = { success: false, error: json.error || json.errors?.[0]?.msg || 'Invalid Credentials' };
                }
            }

            if (result.success) {
                history.push('/marketplace');
                if (props.showAlert) {
                    props.showAlert('Account Created Successfully', 'success');
                }
            } else if (props.showAlert) {
                props.showAlert(result.error || 'Invalid Credentials', 'danger');
            }
        } catch {
            if (props.showAlert) {
                props.showAlert('Unable to connect to server', 'danger');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const onChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    return (
        <div className="us-auth-shell">
            <div className="us-auth-card">
                <div className="text-center mb-4">
                    <h1 className="h3 fw-bold text-white mb-1">Create Account</h1>
                    <p className="text-secondary small mb-0">Join your campus community with your college ID</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label htmlFor="name" className="form-label small fw-semibold text-secondary">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            placeholder="YOUR NAME"
                            className="us-input"
                            onChange={onChange}
                            value={credentials.name}
                            minLength={3}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="college" className="form-label small fw-semibold text-secondary">College / Campus</label>
                        <input
                            type="text"
                            name="college"
                            id="college"
                            placeholder="COLLEGE NAME"
                            className="us-input"
                            onChange={onChange}
                            value={credentials.college}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="email" className="form-label small fw-semibold text-secondary">College Email ID</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            placeholder="COLLEGE EMAIL ID"
                            className="us-input"
                            onChange={onChange}
                            value={credentials.email}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <label htmlFor="password" className="form-label small fw-semibold text-secondary mb-0">Password</label>
                            <button
                                type="button"
                                className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                                onClick={() => setShowPassword((prev) => !prev)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            id="password"
                            placeholder="PASSWORD"
                            className="us-input"
                            onChange={onChange}
                            value={credentials.password}
                            minLength={5}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="cpassword" className="form-label small fw-semibold text-secondary">Confirm Password</label>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="cpassword"
                            id="cpassword"
                            placeholder="PASSWORD"
                            className="us-input"
                            onChange={onChange}
                            value={credentials.cpassword}
                            minLength={5}
                            required
                        />
                    </div>

                    <button type="submit" className="us-btn-primary w-100 py-2" disabled={submitting}>
                        {submitting ? 'CREATING ACCOUNT...' : 'SIGN UP'}
                    </button>
                </form>

                <p className="text-center text-secondary small mt-4 mb-0">
                    Already have an account?{' '}
                    <Link to="/login" className="fw-semibold text-decoration-none" style={{ color: 'var(--us-brand)' }}>
                        LOG IN
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
