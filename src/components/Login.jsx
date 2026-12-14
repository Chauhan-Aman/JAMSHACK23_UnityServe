import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';

const Login = (props) => {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const history = useHistory();
    const { login } = useAuth();
    const host = process.env.REACT_APP_API_URL || 'http://localhost:8000';

    useEffect(() => {
        document.title = 'UnityServe — Login';
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            let result;
            if (login) {
                result = await login(credentials.email, credentials.password);
            } else {
                const response = await fetch(`${host}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: credentials.email, password: credentials.password })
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
                    props.showAlert('Logged in Successfully', 'success');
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
                    <h1 className="h3 fw-bold text-white mb-1">Welcome Back</h1>
                    <p className="text-secondary small mb-0">Sign in with your college email to post and manage listings</p>
                </div>

                <form onSubmit={handleSubmit}>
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

                    <div className="mb-4">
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
                            required
                        />
                    </div>

                    <button type="submit" className="us-btn-primary w-100 py-2" disabled={submitting}>
                        {submitting ? 'LOGGING IN...' : 'LOGIN'}
                    </button>
                </form>

                <p className="text-center text-secondary small mt-4 mb-0">
                    New to UnityServe?{' '}
                    <Link to="/signup" className="fw-semibold text-decoration-none" style={{ color: 'var(--us-brand)' }}>
                        SIGN UP
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
