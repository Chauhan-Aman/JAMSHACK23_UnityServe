import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, formatRelativeDate, OPTION_META } from '../utils/formatters';
import { ArrowLeftIcon, CopyIcon, MapPinIcon, ShieldIcon } from './Icons';

const Product = ({ product, isPreview = false }) => {
    const [copiedField, setCopiedField] = useState('');
    const meta = OPTION_META[product.Options] || OPTION_META.SELL;
    const isCompleted = product.status === 'COMPLETED';
    const hasImage = Boolean(product.image);

    useEffect(() => {
        if (!isPreview && product?.Product_Name) {
            document.title = `${product.Product_Name} — UnityServe`;
        }
    }, [isPreview, product]);

    const handleCopy = async (label, value) => {
        if (!value || !navigator.clipboard) return;
        try {
            await navigator.clipboard.writeText(String(value));
            setCopiedField(label);
            setTimeout(() => setCopiedField(''), 1800);
        } catch {
            // Clipboard permission ignored
        }
    };

    const whatsappHref = product.Phone
        ? `https://api.whatsapp.com/send?phone=91${product.Phone}`
        : `mailto:${product.Email}`;

    return (
        <div className={isPreview ? '' : 'container py-4'}>
            {!isPreview && (
                <div className="mb-3">
                    <Link to="/marketplace/all" className="us-btn-outline py-1 px-3 small">
                        <ArrowLeftIcon size={15} />
                        <span>Back to Marketplace</span>
                    </Link>
                </div>
            )}

            <div className="us-detail-grid">
                {/* Left: Product Showcase */}
                <div className="us-card p-3 p-md-4">
                    <div className="position-relative mb-3">
                        <img
                            src={product.image || '/img/logo_nobg.png'}
                            alt={product.Product_Name}
                            className={`us-detail-image ${hasImage ? '' : 'is-fallback'}`}
                        />
                        <div className="us-badge-row">
                            <span className={`us-badge ${meta.badgeClass}`}>{meta.label}</span>
                            <span className={`us-badge ${isCompleted ? 'us-badge-completed' : 'us-badge-available'}`}>
                                {isCompleted ? 'Completed' : 'Available'}
                            </span>
                        </div>
                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                        <h1 className="h2 fw-bold text-white mb-0">{product.Product_Name}</h1>
                        <span className="h3 fw-bold mb-0" style={{ color: 'var(--us-brand)' }}>
                            {formatPrice(product.Amount, product.Options)}
                        </span>
                    </div>

                    <div className="small text-secondary mb-3">
                        Listed {formatRelativeDate(product.date)}
                    </div>

                    <p className="text-light opacity-75 mb-0" style={{ lineHeight: 1.65 }}>
                        {product.Description}
                    </p>
                </div>

                {/* Right: Seller & Meetup Safety */}
                <div className="d-flex flex-column gap-3">
                    <div className="us-card p-4">
                        <span className="text-uppercase small fw-bold text-secondary d-block mb-2">
                            Seller &amp; Pickup Details
                        </span>
                        <h2 className="h4 fw-bold text-white mb-3">Seller Name : {product.Owner_Name}</h2>

                        <div className="d-flex flex-column gap-2 mb-4">
                            <div className="p-2 px-3 rounded bg-black bg-opacity-25 border border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
                                <span className="small text-secondary">College</span>
                                <span className="fw-semibold text-white">{product.College}</span>
                            </div>

                            {product.Address && (
                                <div className="p-2 px-3 rounded bg-black bg-opacity-25 border border-secondary border-opacity-25 d-flex align-items-center justify-content-between gap-2">
                                    <span className="small text-secondary d-inline-flex align-items-center gap-1">
                                        <MapPinIcon size={14} /> Location
                                    </span>
                                    <span className="fw-semibold text-white text-end">{product.Address}</span>
                                </div>
                            )}

                            <div className="p-2 px-3 rounded bg-black bg-opacity-25 border border-secondary border-opacity-25 d-flex align-items-center justify-content-between gap-2">
                                <span className="small text-secondary">Phone</span>
                                <div className="d-flex align-items-center gap-2">
                                    <span className="fw-semibold text-white">{product.Phone}</span>
                                    <button
                                        type="button"
                                        className="us-btn-outline py-1 px-2 small"
                                        onClick={() => handleCopy('phone', product.Phone)}
                                        aria-label="Copy phone number"
                                    >
                                        <CopyIcon size={13} />
                                        <span>{copiedField === 'phone' ? 'Copied' : 'Copy'}</span>
                                    </button>
                                </div>
                            </div>

                            <div className="p-2 px-3 rounded bg-black bg-opacity-25 border border-secondary border-opacity-25 d-flex align-items-center justify-content-between gap-2">
                                <span className="small text-secondary">Email</span>
                                <div className="d-flex align-items-center gap-2 text-truncate">
                                    <a href={`mailto:${product.Email}`} className="fw-semibold text-decoration-none text-white text-truncate">
                                        {product.Email}
                                    </a>
                                    <button
                                        type="button"
                                        className="us-btn-outline py-1 px-2 small flex-shrink-0"
                                        onClick={() => handleCopy('email', product.Email)}
                                        aria-label="Copy email address"
                                    >
                                        <CopyIcon size={13} />
                                        <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
                                    </button>
                                </div>
                            </div>

                            {product.Instagram && (
                                <div className="p-2 px-3 rounded bg-black bg-opacity-25 border border-secondary border-opacity-25 d-flex align-items-center justify-content-between gap-2">
                                    <span className="small text-secondary">Instagram</span>
                                    <a
                                        href={`https://www.instagram.com/${product.Instagram}/`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="fw-semibold text-decoration-none"
                                        style={{ color: 'var(--us-brand)' }}
                                    >
                                        @{product.Instagram}
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                            <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="us-btn-primary flex-grow-1 py-2"
                            >
                                {meta.cta}
                            </a>
                            <a href={`mailto:${product.Email}`} className="us-btn-outline py-2 px-3">
                                Send Email
                            </a>
                        </div>
                    </div>

                    <div className="us-card p-3 p-md-4">
                        <div className="d-flex align-items-center gap-2 mb-2">
                            <span style={{ color: 'var(--us-brand)' }}>
                                <ShieldIcon size={18} />
                            </span>
                            <h3 className="h6 fw-bold text-white mb-0">Campus Meetup Safety</h3>
                        </div>
                        <ul className="small text-secondary mb-0 ps-3">
                            <li>Meet in well-lit public campus spots (library, canteen, main gate).</li>
                            <li>Inspect the item before sending any UPI or cash payment.</li>
                            <li>Verify student identity or college email when coordinating pickup.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Product;
