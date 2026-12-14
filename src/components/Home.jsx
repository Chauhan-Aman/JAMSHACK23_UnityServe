import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';
import { MapPinIcon, ShieldIcon, TagIcon } from './Icons';

const CATEGORY_CARDS = [
    {
        title: 'Buy & Sell',
        badge: 'SELL',
        badgeClass: 'us-badge-sell',
        desc: 'Textbooks, calculators, electronics, and dorm essentials from seniors and peers.',
        to: '/marketplace'
    },
    {
        title: 'Rent Gear',
        badge: 'RENT',
        badgeClass: 'us-badge-rent',
        desc: 'Borrow lab coats, drafters, cameras, or cycles for a semester instead of buying new.',
        to: '/marketplace/rent'
    },
    {
        title: 'Free Donations',
        badge: 'DONATE',
        badgeClass: 'us-badge-donate',
        desc: 'Pass on notes, stationery, or hostel items for free to fellow students on campus.',
        to: '/marketplace/donate'
    },
    {
        title: 'Campus Requests',
        badge: 'REQUEST',
        badgeClass: 'us-badge-request',
        desc: 'Need something urgent before exams or labs? Post a request and let peers reply.',
        to: '/marketplace/request'
    }
];

const VISION_PILLARS = [
    {
        title: 'Campus Accessibility',
        text: 'Find essentials right inside your hostel or department without off-campus travel.'
    },
    {
        title: 'Student Cost Savings',
        text: 'Save significantly on engineering kits, books, and electronics across semesters.'
    },
    {
        title: 'Circular Sustainability',
        text: 'Extend the life of campus gear through peer-to-peer reuse, rentals, and donations.'
    },
    {
        title: 'Direct Peer Connection',
        text: 'Reach fellow students directly via WhatsApp, email, or Instagram with zero middlemen.'
    },
    {
        title: 'Smart Campus Discovery',
        text: 'Filter listings by category, college, price, and availability in seconds.'
    },
    {
        title: 'Lifecycle Tracking',
        text: 'Manage your active listings, edit prices anytime, and mark items completed in one click.'
    }
];

const Home = () => {
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        document.title = 'UnityServe — Campus Marketplace';
    }, []);

    return (
        <div>
            {/* Hero */}
            <section className="us-hero">
                <div className="container">
                    <div className="row align-items-center g-4">
                        <div className="col-lg-8">
                            <span className="us-hero-pill mb-3">
                                <ShieldIcon size={14} />
                                Campus-First Peer Marketplace
                            </span>
                            <h1 className="us-hero-title mb-3">
                                Seize Your Campus Market: <span>Buy, Rent, Donate &amp; Request</span> with Ease
                            </h1>
                            <p className="us-hero-sub mb-4">
                                Connect directly with students on your campus to trade textbooks, electronics, hostel essentials, and project gear — with zero platform fees and fast local pickup.
                            </p>
                            <div className="d-flex flex-wrap gap-3 mb-4">
                                <Link to="/marketplace/all" className="us-btn-primary px-4 py-2">
                                    Explore Marketplace
                                </Link>
                                {isAuthenticated ? (
                                    <Link to="/marketplace/sell" className="us-btn-outline px-4 py-2">
                                        Post an Item
                                    </Link>
                                ) : (
                                    <Link to="/signup" className="us-btn-outline px-4 py-2">
                                        Create Student Account
                                    </Link>
                                )}
                            </div>
                            <div className="d-flex flex-wrap gap-4 text-secondary small">
                                <span className="d-inline-flex align-items-center gap-1">
                                    <TagIcon size={14} /> Zero commission fees
                                </span>
                                <span className="d-inline-flex align-items-center gap-1">
                                    <MapPinIcon size={14} /> On-campus handover
                                </span>
                                <span className="d-inline-flex align-items-center gap-1">
                                    <ShieldIcon size={14} /> Direct WhatsApp &amp; Email contact
                                </span>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="us-card p-4">
                                <p className="text-uppercase small fw-bold text-secondary mb-3">Quick Launch</p>
                                <div className="d-flex flex-column gap-2">
                                    <Link to="/marketplace" className="us-btn-outline justify-content-between">
                                        <span>Browse Items for Sale</span>
                                        <span className="us-badge us-badge-sell">SELL</span>
                                    </Link>
                                    <Link to="/marketplace/rent" className="us-btn-outline justify-content-between">
                                        <span>Find Semester Rentals</span>
                                        <span className="us-badge us-badge-rent">RENT</span>
                                    </Link>
                                    <Link to="/marketplace/donate" className="us-btn-outline justify-content-between">
                                        <span>Claim Free Donations</span>
                                        <span className="us-badge us-badge-donate">DONATE</span>
                                    </Link>
                                    <Link to="/marketplace/request" className="us-btn-outline justify-content-between">
                                        <span>View Peer Requests</span>
                                        <span className="us-badge us-badge-request">REQUEST</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories */}
            <section className="py-5 border-top border-secondary border-opacity-25">
                <div className="container">
                    <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
                        <div>
                            <h2 className="fw-bold text-white mb-1">Four Ways to Exchange</h2>
                            <p className="text-secondary mb-0">Jump straight into the marketplace flow you need.</p>
                        </div>
                        <Link to="/marketplace/all" className="us-btn-outline py-2 px-3">
                            View All Listings
                        </Link>
                    </div>
                    <div className="row g-3">
                        {CATEGORY_CARDS.map((item) => (
                            <div className="col-sm-6 col-lg-3" key={item.title}>
                                <Link to={item.to} className="text-decoration-none">
                                    <div className="us-feature-card d-flex flex-column justify-content-between">
                                        <div>
                                            <span className={`us-badge ${item.badgeClass} mb-3`}>{item.badge}</span>
                                            <h5 className="text-white fw-bold mb-2">{item.title}</h5>
                                            <p className="text-secondary small mb-0">{item.desc}</p>
                                        </div>
                                        <span className="small fw-semibold mt-3" style={{ color: 'var(--us-brand)' }}>
                                            Open {item.title} →
                                        </span>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-5 border-top border-secondary border-opacity-25">
                <div className="container">
                    <div className="text-center mb-4">
                        <h2 className="fw-bold text-white mb-1">How UnityServe Works</h2>
                        <p className="text-secondary mb-0">Built for fast, safe campus handoffs in three steps.</p>
                    </div>
                    <div className="row g-3">
                        <div className="col-md-4">
                            <div className="us-feature-card">
                                <span className="us-icon-box mb-3 fw-bold">01</span>
                                <h5 className="text-white fw-bold">Browse or List in Seconds</h5>
                                <p className="text-secondary small mb-0">
                                    Explore campus listings openly or sign in to auto-fill your profile and publish a listing with live preview.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="us-feature-card">
                                <span className="us-icon-box mb-3 fw-bold">02</span>
                                <h5 className="text-white fw-bold">Filter by Campus &amp; Price</h5>
                                <p className="text-secondary small mb-0">
                                    Narrow down items by your college, category, search query, and price sort without noisy clutter.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="us-feature-card">
                                <span className="us-icon-box mb-3 fw-bold">03</span>
                                <h5 className="text-white fw-bold">Connect &amp; Meet on Campus</h5>
                                <p className="text-secondary small mb-0">
                                    Message the seller directly on WhatsApp, email, or Instagram and meet at a public campus spot.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Vision */}
            <section className="py-5 border-top border-secondary border-opacity-25" id="vision">
                <div className="container">
                    <div className="text-center mb-4">
                        <h2 className="fw-bold text-white mb-1">Our Vision</h2>
                        <p className="text-secondary mb-0">
                            Empowering college communities through affordability, sustainability, and peer trust.
                        </p>
                    </div>
                    <div className="row g-3">
                        {VISION_PILLARS.map((pillar) => (
                            <div className="col-md-6 col-lg-4" key={pillar.title}>
                                <div className="us-feature-card">
                                    <h5 className="fw-bold mb-2" style={{ color: 'var(--us-brand)' }}>{pillar.title}</h5>
                                    <p className="text-secondary small mb-0">{pillar.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <footer className="py-5 border-top border-secondary border-opacity-25" id="team">
                <div className="container">
                    <div className="row g-4 align-items-center">
                        <div className="col-lg-4">
                            <h3 className="fw-bold text-white mb-2">UNITYSERVE</h3>
                            <p className="text-secondary small mb-0">
                                Student-built campus marketplace connecting peers across colleges.
                            </p>
                        </div>
                        <div className="col-sm-6 col-lg-4">
                            <div className="us-card p-3 d-flex align-items-center gap-3">
                                <img src="/img/member1.png" alt="Aditya Gupta" width={54} height={54} className="rounded-circle object-fit-cover" />
                                <div className="flex-grow-1">
                                    <div className="fw-bold text-white">Aditya Gupta</div>
                                    <div className="small text-secondary">Frontend Developer</div>
                                </div>
                                <a href="https://adityagupta.site/" target="_blank" rel="noopener noreferrer" className="us-btn-outline py-1 px-2 small">
                                    Portfolio
                                </a>
                            </div>
                        </div>
                        <div className="col-sm-6 col-lg-4">
                            <div className="us-card p-3 d-flex align-items-center gap-3">
                                <img src="/img/member2.png" alt="Aman Chauhan" width={54} height={54} className="rounded-circle object-fit-cover" />
                                <div className="flex-grow-1">
                                    <div className="fw-bold text-white">Aman Chauhan</div>
                                    <div className="small text-secondary">Backend Developer</div>
                                </div>
                                <a href="https://chauhan-aman.netlify.app/" target="_blank" rel="noopener noreferrer" className="us-btn-outline py-1 px-2 small">
                                    Portfolio
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
