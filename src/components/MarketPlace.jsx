import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';
import ProductContext from '../context/products/ProductContext';
import Buyitem from './Buyitem';
import Spinner from './Spinner';
import { PlusIcon, SearchIcon } from './Icons';

const ROUTE_OPTION_MAP = {
    '/marketplace/all': 'ALL',
    '/marketplace': 'SELL',
    '/marketplace/donate': 'DONATE',
    '/marketplace/request': 'REQUEST',
    '/marketplace/rent': 'RENT'
};

const CATEGORY_TABS = [
    { key: 'ALL', label: 'All', to: '/marketplace/all' },
    { key: 'SELL', label: 'Buy', to: '/marketplace' },
    { key: 'RENT', label: 'Rent', to: '/marketplace/rent' },
    { key: 'DONATE', label: 'Donations', to: '/marketplace/donate' },
    { key: 'REQUEST', label: 'Requests', to: '/marketplace/request' }
];

const MarketPlace = () => {
    const { products, getProducts } = useContext(ProductContext);
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedCollege, setSelectedCollege] = useState('ALL');
    const [sortBy, setSortBy] = useState('newest');
    const [hideCompleted, setHideCompleted] = useState(true);

    useEffect(() => {
        document.title = 'UnityServe-MarketPlace';
        let active = true;
        const fetchAll = async () => {
            setLoading(true);
            await getProducts();
            if (active) {
                setLoading(false);
            }
        };
        fetchAll();
        return () => {
            active = false;
        };
    }, [getProducts]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim().toLowerCase());
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const activeOption = ROUTE_OPTION_MAP[location.pathname] || 'SELL';
    const allProducts = useMemo(() => (Array.isArray(products) ? products : []), [products]);

    const colleges = useMemo(() => {
        const set = new Set();
        allProducts.forEach((p) => {
            if (p.College && p.College.trim()) {
                set.add(p.College.trim());
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [allProducts]);

    const categoryCounts = useMemo(() => {
        const counts = { ALL: 0, SELL: 0, RENT: 0, DONATE: 0, REQUEST: 0 };
        allProducts.forEach((p) => {
            if (hideCompleted && p.status === 'COMPLETED') return;
            counts.ALL += 1;
            if (counts[p.Options] !== undefined) {
                counts[p.Options] += 1;
            }
        });
        return counts;
    }, [allProducts, hideCompleted]);

    const filteredProducts = useMemo(() => {
        const list = allProducts.filter((product) => {
            if (activeOption !== 'ALL' && product.Options !== activeOption) return false;
            if (hideCompleted && product.status === 'COMPLETED') return false;
            if (selectedCollege !== 'ALL' && (product.College || '').trim().toLowerCase() !== selectedCollege.toLowerCase()) {
                return false;
            }
            if (debouncedSearch) {
                const hay = `${product.Product_Name || ''} ${product.Description || ''} ${product.College || ''}`.toLowerCase();
                if (!hay.includes(debouncedSearch)) return false;
            }
            return true;
        });

        const sorted = [...list];
        if (sortBy === 'price_asc') {
            sorted.sort((a, b) => (parseFloat(a.Amount) || 0) - (parseFloat(b.Amount) || 0));
        } else if (sortBy === 'price_desc') {
            sorted.sort((a, b) => (parseFloat(b.Amount) || 0) - (parseFloat(a.Amount) || 0));
        } else {
            sorted.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        }
        return sorted;
    }, [allProducts, activeOption, hideCompleted, selectedCollege, debouncedSearch, sortBy]);

    return (
        <div className="container py-4">
            {/* Guest Conversion Banner */}
            {!isAuthenticated && (
                <div className="us-card p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3 border-success border-opacity-50">
                    <div>
                        <strong className="text-white d-block">Browsing as a guest</strong>
                        <span className="small text-secondary">
                            Sign in with your college email to list items, manage posts, and auto-filter by campus.
                        </span>
                    </div>
                    <div className="d-flex gap-2">
                        <Link to="/login" className="us-btn-outline py-2 px-3">Login</Link>
                        <Link to="/signup" className="us-btn-primary py-2 px-3">Sign Up</Link>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-white mb-1">Campus Marketplace</h1>
                    <p className="text-secondary small mb-0">
                        {filteredProducts.length} {filteredProducts.length === 1 ? 'listing' : 'listings'} available
                    </p>
                </div>
                <Link to={isAuthenticated ? '/marketplace/sell' : '/login'} className="us-btn-primary">
                    <PlusIcon size={16} />
                    <span>Sell or Post Item</span>
                </Link>
            </div>

            {/* Category Tabs & Filters */}
            <div className="us-card p-3 mb-4">
                <div className="d-flex flex-wrap gap-2 mb-3">
                    {CATEGORY_TABS.map((tab) => (
                        <Link
                            key={tab.key}
                            to={tab.to}
                            className={`us-pill-tab ${activeOption === tab.key ? 'active' : ''}`}
                        >
                            <span>{tab.label}</span>
                            <span className="us-pill-count">{categoryCounts[tab.key]}</span>
                        </Link>
                    ))}
                </div>

                <div className="row g-2 align-items-center">
                    <div className="col-md-5">
                        <div className="position-relative">
                            <span
                                className="position-absolute top-50 translate-middle-y text-secondary"
                                style={{ left: '12px', pointerEvents: 'none' }}
                            >
                                <SearchIcon size={15} />
                            </span>
                            <input
                                className="us-input ps-5"
                                name="search"
                                type="search"
                                placeholder="Search books, gear, campus..."
                                aria-label="Search"
                                onChange={(e) => setSearch(e.target.value)}
                                value={search}
                            />
                        </div>
                    </div>

                    <div className="col-sm-6 col-md-3">
                        <select
                            className="us-select"
                            aria-label="Filter by college"
                            value={selectedCollege}
                            onChange={(e) => setSelectedCollege(e.target.value)}
                        >
                            <option value="ALL">All Campuses</option>
                            {colleges.map((college) => (
                                <option key={college} value={college}>
                                    {college}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-sm-6 col-md-2">
                        <select
                            className="us-select"
                            aria-label="Sort listings"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>

                    <div className="col-md-2 d-flex align-items-center justify-content-md-end gap-2">
                        {user?.college && (
                            <button
                                type="button"
                                className={`us-pill-tab py-1 px-2 ${selectedCollege.toLowerCase() === user.college.toLowerCase() ? 'active' : ''}`}
                                onClick={() =>
                                    setSelectedCollege((prev) =>
                                        prev.toLowerCase() === user.college.toLowerCase() ? 'ALL' : user.college
                                    )
                                }
                            >
                                My Campus
                            </button>
                        )}
                        <label className="form-check-label small text-secondary d-flex align-items-center gap-1" style={{ cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={hideCompleted}
                                onChange={(e) => setHideCompleted(e.target.checked)}
                            />
                            Active only
                        </label>
                    </div>
                </div>
            </div>

            {/* Listing Grid / Empty State */}
            {loading && allProducts.length === 0 ? (
                <Spinner />
            ) : filteredProducts.length === 0 ? (
                <div className="us-card text-center p-5">
                    <h4 className="text-white fw-bold mb-2">
                        {debouncedSearch ? `No products matching "${search.trim()}"` : 'No Available Products'}
                    </h4>
                    <p className="text-secondary small mb-3">
                        {debouncedSearch || selectedCollege !== 'ALL'
                            ? 'Try clearing your filters or browsing all categories.'
                            : 'Be the first student to list an item in this category!'}
                    </p>
                    <div className="d-flex justify-content-center gap-2 flex-wrap">
                        {(debouncedSearch || selectedCollege !== 'ALL') && (
                            <button
                                type="button"
                                className="us-btn-outline"
                                onClick={() => {
                                    setSearch('');
                                    setSelectedCollege('ALL');
                                }}
                            >
                                Clear Filters
                            </button>
                        )}
                        <Link to={isAuthenticated ? '/marketplace/sell' : '/login'} className="us-btn-primary">
                            Post a Listing
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="row g-3">
                    {filteredProducts.map((product) => (
                        <Buyitem key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MarketPlace;
