import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';
import ProductContext from '../context/products/ProductContext';
import { formatPrice, OPTION_META } from '../utils/formatters';
import { MapPinIcon, UploadIcon } from './Icons';
import CustomSelect from './CustomSelect';
import Product from './Product';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const CATEGORY_OPTIONS = ['SELL', 'RENT', 'DONATE', 'REQUEST'];

const Sell = (props) => {
    const history = useHistory();
    const { user, isAuthenticated } = useAuth();
    const { addProduct } = useContext(ProductContext);

    useEffect(() => {
        if (!isAuthenticated) {
            history.push('/login');
            return;
        }
        document.title = 'UnityServe — Post Listing';
        // eslint-disable-next-line
    }, [isAuthenticated]);

    const [image, setImage] = useState('');
    const [fileMeta, setFileMeta] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showDetailPreview, setShowDetailPreview] = useState(false);
    const fileInputRef = useRef(null);
    const [submitting, setSubmitting] = useState(false);
    const [product, setProduct] = useState({
        Product_Name: '',
        Description: '',
        Options: '',
        Owner_Name: user?.name || '',
        College: user?.college || '',
        Phone: '',
        Email: user?.email || '',
        Instagram: '',
        Address: '',
        Amount: ''
    });

    const formatFileSize = (bytes) => {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const processImageFile = (file) => {
        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            if (props.showAlert) {
                props.showAlert('Please select a PNG, JPG, or WEBP image', 'danger');
            }
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        if (file.size > MAX_IMAGE_BYTES) {
            if (props.showAlert) {
                props.showAlert('Image size must be 5 MB or less', 'danger');
            }
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        setFileMeta({ name: file.name, size: formatFileSize(file.size) });
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => setImage(reader.result);
        reader.onerror = (error) => console.log('Error:', error);
    };

    const convertToBase64 = (e) => {
        const file = e.target.files && e.target.files[0];
        processImageFile(file);
    };

    const clearPhoto = () => {
        setImage('');
        setFileMeta(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClick = async (e) => {
        e.preventDefault();
        if (!product.Options) {
            if (props.showAlert) {
                props.showAlert('Please select a listing category', 'danger');
            }
            return;
        }

        const userConfirmation = window.confirm('Do you want to Continue? - Add Product in MarketPlace ');
        if (!userConfirmation) return;

        setSubmitting(true);
        try {
            const result = await addProduct(
                product.Product_Name,
                product.Description,
                image,
                product.Options,
                product.Owner_Name,
                product.College,
                product.Phone,
                product.Email,
                product.Instagram,
                product.Address,
                product.Amount
            );

            if (result && result.success) {
                setProduct({
                    Product_Name: '',
                    Description: '',
                    Options: '',
                    Owner_Name: user?.name || '',
                    College: user?.college || '',
                    Phone: '',
                    Email: user?.email || '',
                    Instagram: '',
                    Address: '',
                    Amount: ''
                });
                setImage('');
                setFileMeta(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                if (props.showAlert) {
                    props.showAlert('Added Successfully', 'success');
                }
                history.push('/marketplace/all');
            } else if (props.showAlert) {
                props.showAlert(result?.error || 'Failed to add product', 'danger');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const onchange = (e) => {
        const { name, value } = e.target;
        if (name === 'Options' && (value === 'DONATE' || value === 'REQUEST')) {
            setProduct((prev) => ({ ...prev, Options: value, Amount: '0' }));
            return;
        }
        setProduct((prev) => ({ ...prev, [name]: value }));
    };

    const previewMeta = OPTION_META[product.Options] || OPTION_META.SELL;
    const previewProduct = {
        Product_Name: product.Product_Name || 'Your Product Title',
        Description: product.Description || 'Brief description of condition, model, and campus handoff details.',
        image,
        Options: product.Options || 'SELL',
        Owner_Name: product.Owner_Name || 'Your Name',
        College: product.College || 'Your College',
        Phone: product.Phone || 'XXXXXXXXXX',
        Email: product.Email || 'student@college.edu',
        Instagram: product.Instagram,
        Address: product.Address || 'Campus Pickup Spot',
        Amount: product.Amount || '0',
        status: 'AVAILABLE',
        date: new Date().toISOString()
    };

    useEffect(() => {
        if (!showDetailPreview) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setShowDetailPreview(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showDetailPreview]);

    return (
        <div className="container py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-white mb-1">Sell or Post on UnityServe</h1>
                    <p className="text-secondary small mb-0">
                        Create a listing for fellow students across your campus
                    </p>
                </div>
                <Link to="/marketplace/all" className="us-btn-outline py-2 px-3">
                    Back to Marketplace
                </Link>
            </div>

            <div className="us-sell-grid">
                <form onSubmit={handleClick} className="us-card p-4">
                    <h2 className="h5 fw-bold text-white mb-3">1. Listing Details</h2>

                    <div className="mb-3">
                        <label htmlFor="cars" className="form-label small fw-semibold text-secondary">
                            Choose:
                        </label>
                        <div className="d-flex flex-wrap gap-2 mb-2">
                            {CATEGORY_OPTIONS.map((opt) => (
                                <button
                                    key={opt}
                                    type="button"
                                    className={`us-pill-tab ${product.Options === opt ? 'active' : ''}`}
                                    onClick={() => onchange({ target: { name: 'Options', value: opt } })}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                        <CustomSelect
                            id="cars"
                            ariaLabel="Choose:"
                            placeholder="Select a category"
                            value={product.Options}
                            onChange={(val) => onchange({ target: { name: 'Options', value: val } })}
                            options={CATEGORY_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                        />
                        <div className="form-text text-secondary">
                            Donations &amp; requests automatically default to Rs. 0.
                        </div>
                    </div>

                    <div className="mb-3">
                        <label htmlFor="product_name" className="form-label small fw-semibold text-secondary">
                            Product Name
                        </label>
                        <input
                            type="text"
                            name="Product_Name"
                            id="product_name"
                            placeholder="PRODUCT NAME"
                            className="us-input"
                            onChange={onchange}
                            value={product.Product_Name}
                            minLength={3}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="product_description" className="form-label small fw-semibold text-secondary">
                            Description ({product.Description.length}/200)
                        </label>
                        <textarea
                            name="Description"
                            id="product_description"
                            placeholder="PRODUCT DESCRIPTION"
                            maxLength="200"
                            rows={3}
                            className="us-textarea"
                            onChange={onchange}
                            value={product.Description}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label htmlFor="image_upload" className="form-label small fw-semibold text-secondary">
                            Product Photo (optional, max 5 MB)
                        </label>
                        <div
                            className={`us-dropzone ${isDragging ? 'is-dragging' : ''}`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                const droppedFile = e.dataTransfer?.files?.[0];
                                processImageFile(droppedFile);
                            }}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".png, .jpg, .jpeg, .webp"
                                className="visually-hidden"
                                id="image_upload"
                                onChange={convertToBase64}
                            />
                            {!image ? (
                                <label htmlFor="image_upload" className="us-dropzone-empty mb-0">
                                    <span className="us-upload-icon">
                                        <UploadIcon size={20} />
                                    </span>
                                    <div className="small text-white fw-semibold">
                                        Drag &amp; drop an image here, or browse from your device
                                    </div>
                                    <span className="us-btn-outline py-1 px-3 small">
                                        Choose Photo
                                    </span>
                                    <span className="small text-secondary">
                                        PNG, JPG, or WEBP · Up to 5 MB
                                    </span>
                                </label>
                            ) : (
                                <div className="us-file-preview-row">
                                    <div className="d-flex align-items-center gap-3 min-w-0">
                                        <img
                                            src={image}
                                            alt="Upload preview"
                                            className="us-file-thumb"
                                        />
                                        <div className="min-w-0">
                                            <div className="small fw-semibold text-white text-truncate" style={{ maxWidth: '210px' }}>
                                                {fileMeta?.name || 'Selected image'}
                                            </div>
                                            {fileMeta?.size && (
                                                <div className="small text-secondary">{fileMeta.size}</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="d-flex gap-2">
                                        <label htmlFor="image_upload" className="us-btn-outline py-1 px-3 small mb-0">
                                            Change Photo
                                        </label>
                                        <button
                                            type="button"
                                            className="us-btn-danger-outline py-1 px-2"
                                            onClick={clearPhoto}
                                        >
                                            Remove Photo
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mb-4">
                        <label htmlFor="product_amount" className="form-label small fw-semibold text-secondary">
                            Amount (Rs.)
                        </label>
                        <input
                            type="text"
                            name="Amount"
                            id="product_amount"
                            placeholder="Amount (Rs.)"
                            className="us-input"
                            onChange={onchange}
                            value={product.Amount}
                            required
                        />
                    </div>

                    <h2 className="h5 fw-bold text-white mb-3 pt-3 border-top border-secondary border-opacity-25">
                        2. Seller &amp; Pickup Info
                    </h2>

                    <div className="row g-3 mb-4">
                        <div className="col-sm-6">
                            <label htmlFor="owner_name" className="form-label small fw-semibold text-secondary">Your Name</label>
                            <input
                                type="text"
                                name="Owner_Name"
                                id="owner_name"
                                placeholder="SELLER NAME"
                                className="us-input"
                                onChange={onchange}
                                value={product.Owner_Name}
                                required
                            />
                        </div>
                        <div className="col-sm-6">
                            <label htmlFor="seller_college" className="form-label small fw-semibold text-secondary">College Name</label>
                            <input
                                type="text"
                                name="College"
                                id="seller_college"
                                placeholder="COLLEGE NAME"
                                className="us-input"
                                onChange={onchange}
                                value={product.College}
                                required
                            />
                        </div>
                        <div className="col-sm-6">
                            <label htmlFor="seller_phone" className="form-label small fw-semibold text-secondary">Phone Number</label>
                            <input
                                type="tel"
                                name="Phone"
                                id="seller_phone"
                                placeholder="(+91-XXXXXXXXXX)"
                                pattern="[0-9]{10}"
                                maxLength="10"
                                minLength="10"
                                className="us-input"
                                onChange={onchange}
                                value={product.Phone}
                                required
                            />
                        </div>
                        <div className="col-sm-6">
                            <label htmlFor="seller_email" className="form-label small fw-semibold text-secondary">Email ID</label>
                            <input
                                type="email"
                                name="Email"
                                id="seller_email"
                                placeholder="YOUR EMAIL ID"
                                className="us-input"
                                onChange={onchange}
                                value={product.Email}
                                required
                            />
                        </div>
                        <div className="col-sm-6">
                            <label htmlFor="seller_instagram" className="form-label small fw-semibold text-secondary">Instagram (optional)</label>
                            <input
                                type="text"
                                name="Instagram"
                                id="seller_instagram"
                                placeholder="INSTAGRAM @"
                                pattern="^(?!.*\.\.)(?!.*\.$)[^\W][\w.]{0,29}$"
                                className="us-input"
                                onChange={onchange}
                                value={product.Instagram}
                            />
                        </div>
                        <div className="col-sm-6">
                            <label htmlFor="seller_address" className="form-label small fw-semibold text-secondary">Pickup Address</label>
                            <input
                                type="text"
                                name="Address"
                                id="seller_address"
                                placeholder="YOUR ADDRESS"
                                className="us-input"
                                onChange={onchange}
                                value={product.Address}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="us-btn-primary w-100 py-2" disabled={submitting}>
                        {submitting ? 'PUBLISHING...' : 'PUBLISH LISTING'}
                    </button>
                </form>

                {/* Live Preview */}
                <aside className="us-card p-4">
                    <span className="text-uppercase small fw-bold text-secondary d-block mb-3">
                        Live Card Preview
                    </span>
                    <article className="us-listing-card">
                        <div className="us-card-media">
                            <img
                                src={image || '/img/logo_nobg.png'}
                                alt="Preview"
                                className={image ? '' : 'is-fallback'}
                            />
                            <div className="us-badge-row">
                                <span className={`us-badge ${previewMeta.badgeClass}`}>
                                    {product.Options || 'SELL'}
                                </span>
                                <span className="us-badge us-badge-available">Available</span>
                            </div>
                        </div>
                        <div className="p-3">
                            <div className="d-flex justify-content-between small text-secondary mb-1">
                                <span className="d-inline-flex align-items-center gap-1">
                                    <MapPinIcon size={13} />
                                    {product.College || 'Your College'}
                                </span>
                                <span>Today</span>
                            </div>
                            <h5 className="text-white fw-bold mb-1 text-truncate">
                                {product.Product_Name || 'Your Product Title'}
                            </h5>
                            <p className="text-secondary small us-line-clamp-2 mb-3">
                                {product.Description || 'Brief description of condition, model, and campus handoff details.'}
                            </p>
                            <div className="d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-25">
                                <div>
                                    <div className="fw-bold text-white fs-5">
                                        {formatPrice(product.Amount || '0', product.Options || 'SELL')}
                                    </div>
                                    <div className="small text-secondary">by {product.Owner_Name || 'You'}</div>
                                </div>
                                <button
                                    type="button"
                                    className="us-btn-primary py-1 px-3 small"
                                    onClick={() => setShowDetailPreview(true)}
                                >
                                    Preview Details
                                </button>
                            </div>
                        </div>
                    </article>
                </aside>
            </div>

            {showDetailPreview && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="sellPreviewModalLabel"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.78)' }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowDetailPreview(false);
                        }
                    }}
                >
                    <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
                        <div className="modal-content us-card border border-success border-opacity-50 text-white">
                            <div className="modal-header border-secondary border-opacity-25">
                                <div>
                                    <h5 className="modal-title fw-bold mb-0" id="sellPreviewModalLabel">
                                        Full Listing Preview
                                    </h5>
                                    <span className="small text-secondary">
                                        This is how students will see your listing page once published.
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    aria-label="Close"
                                    onClick={() => setShowDetailPreview(false)}
                                />
                            </div>
                            <div className="modal-body p-3 p-md-4">
                                <Product product={previewProduct} isPreview />
                            </div>
                            <div className="modal-footer border-secondary border-opacity-25">
                                <button
                                    type="button"
                                    className="us-btn-outline"
                                    onClick={() => setShowDetailPreview(false)}
                                >
                                    Close Preview
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sell;
