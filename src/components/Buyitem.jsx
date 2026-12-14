import React from 'react';
import { useHistory } from 'react-router-dom/cjs/react-router-dom';
import { formatPrice, formatRelativeDate, OPTION_META } from '../utils/formatters';
import { MapPinIcon } from './Icons';

const Buyitem = ({ product }) => {
    const history = useHistory();
    const meta = OPTION_META[product.Options] || OPTION_META.SELL;
    const isCompleted = product.status === 'COMPLETED';
    const hasImage = Boolean(product.image);

    const handleProduct = () => {
        history.push({
            pathname: `/product/${encodeURIComponent(product.Product_Name)}`,
            state: { product }
        });
    };

    return (
        <div className="col-sm-6 col-lg-4 col-xl-3">
            <article className={`us-listing-card ${isCompleted ? 'is-completed' : ''}`}>
                <div className="us-card-media">
                    <img
                        src={product.image || '/img/logo_nobg.png'}
                        alt={product.Product_Name}
                        className={hasImage ? '' : 'is-fallback'}
                    />
                    <div className="us-badge-row">
                        <span className={`us-badge ${meta.badgeClass}`}>{product.Options}</span>
                        <span className={`us-badge ${isCompleted ? 'us-badge-completed' : 'us-badge-available'}`}>
                            {isCompleted ? 'Completed' : 'Available'}
                        </span>
                    </div>
                </div>

                <div className="p-3 d-flex flex-column flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-1 small text-secondary">
                        <span className="d-inline-flex align-items-center gap-1 text-truncate">
                            <MapPinIcon size={13} />
                            {product.College || 'Campus'}
                        </span>
                        <span className="flex-shrink-0">{formatRelativeDate(product.date)}</span>
                    </div>

                    <h5 className="text-white fw-bold mb-1 text-truncate" title={product.Product_Name}>
                        {product.Product_Name}
                    </h5>
                    <p className="text-secondary small us-line-clamp-2 mb-3 flex-grow-1">
                        {product.Description}
                    </p>

                    <div className="d-flex align-items-center justify-content-between pt-2 border-top border-secondary border-opacity-25">
                        <div>
                            <div className="fw-bold text-white fs-5">{formatPrice(product.Amount, product.Options)}</div>
                            <div className="small text-secondary text-truncate" style={{ maxWidth: '125px' }}>
                                by {product.Owner_Name}
                            </div>
                        </div>
                        <button type="button" className="us-btn-primary py-2 px-3" onClick={handleProduct}>
                            {product.Options === 'SELL' ? 'Buy Now' : product.Options}
                        </button>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default Buyitem;
