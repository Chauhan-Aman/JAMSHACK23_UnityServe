import React from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';
import { PlusIcon } from './Icons';

const Navbar = (props) => {
    const location = useLocation();
    const history = useHistory();
    const { isAuthenticated, user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        history.push('/login');
        if (props.showAlert) {
            props.showAlert('Logged out Successfully', 'success');
        }
    };

    const isHome = location.pathname === '/';
    const isMarketplace =
        location.pathname === '/marketplace' ||
        location.pathname === '/marketplace/all' ||
        location.pathname === '/marketplace/rent' ||
        location.pathname === '/marketplace/donate' ||
        location.pathname === '/marketplace/request';
    const isSell = location.pathname === '/marketplace/sell';
    const isMyProducts = location.pathname === '/myproducts';

    return (
        <nav className="navbar navbar-expand-lg navbar-dark us-navbar">
            <div className="container">
                <Link to="/" className="navbar-brand d-flex align-items-center gap-2 text-decoration-none">
                    <img src="/img/logo_nobg.png" alt="UnityServe" className="us-brand-logo" />
                    <h2 className="us-brand-name">
                        UNITY<span>SERVE</span>
                    </h2>
                </Link>

                <button
                    className="navbar-toggler border-secondary"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarNavDropdown"
                    aria-controls="navbarNavDropdown"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="navbarNavDropdown">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-1">
                        <li className="nav-item">
                            <Link className={`nav-link us-nav-link ${isHome ? 'active' : ''}`} to="/">
                                Home
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className={`nav-link us-nav-link ${isMarketplace ? 'active' : ''}`} to="/marketplace">
                                Marketplace
                            </Link>
                        </li>
                        {isAuthenticated && (
                            <li className="nav-item">
                                <Link className={`nav-link us-nav-link ${isMyProducts ? 'active' : ''}`} to="/myproducts">
                                    My Products
                                </Link>
                            </li>
                        )}
                    </ul>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/marketplace/sell"
                                    className={`us-btn-primary py-2 px-3 ${isSell ? 'opacity-75' : ''}`}
                                >
                                    <PlusIcon size={15} />
                                    <span>Post Item</span>
                                </Link>
                                {user && (
                                    <span className="us-user-chip" title={user.email}>
                                        <span className="us-user-dot" />
                                        <span>{user.name}</span>
                                        {user.college && <span className="text-secondary">· {user.college}</span>}
                                    </span>
                                )}
                                <button type="button" className="us-btn-outline py-2 px-3" onClick={handleLogout}>
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link className="us-btn-outline py-2 px-3" to="/login">
                                    Login
                                </Link>
                                <Link className="us-btn-primary py-2 px-3" to="/signup">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
