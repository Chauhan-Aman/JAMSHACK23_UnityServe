import React, { useContext, useState } from 'react';
import ProductContext from '../context/products/ProductContext';
import { formatPrice, OPTION_META } from '../utils/formatters';

const MyProductItem = ({ product, showAlert, onEdit }) => {
    const { deleteProduct, updateProduct } = useContext(ProductContext);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const isCompleted = product.status === 'COMPLETED';
    const meta = OPTION_META[product.Options] || OPTION_META.SELL;
    const hasImage = Boolean(product.image);

    const handleDelete = async () => {
        const userConfirmation = window.confirm('Do you want to Continue? - Delete Product from MarketPlace ');
        if (userConfirmation) {
            const deleted = await deleteProduct(product._id);
            if (showAlert) {
                showAlert(
                    deleted ? 'Deleted Successfully' : 'Failed to delete product',
                    deleted ? 'success' : 'danger'
                );
            }
        }
    };

    const handleToggleStatus = async () => {
        if (!updateProduct) return;
        setUpdatingStatus(true);
        const nextStatus = isCompleted ? 'AVAILABLE' : 'COMPLETED';
        const result = await updateProduct(product._id, { status: nextStatus });
        setUpdatingStatus(false);

        if (showAlert) {
            if (result && result.success) {
                showAlert(
                    nextStatus === 'COMPLETED' ? 'Marked as completed' : 'Listing reopened',
                    'success'
                );
            } else {
                showAlert(result?.error || 'Failed to update status', 'danger');
            }
        }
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
                    <h5 className="text-white fw-bold mb-1 text-truncate" title={product.Product_Name}>
                        {product.Product_Name}
                    </h5>
                    <p className="text-secondary small us-line-clamp-2 mb-3 flex-grow-1">
                        {product.Description}
                    </p>

                    <div className="fw-bold text-white fs-5 mb-3">
                        {formatPrice(product.Amount, product.Options)}
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <button
                            type="button"
                            className="us-btn-outline py-1 px-2 flex-grow-1 small"
                            onClick={handleToggleStatus}
                            disabled={updatingStatus}
                        >
                            {isCompleted ? 'Reopen' : 'Mark Completed'}
                        </button>
                        {onEdit && (
                            <button
                                type="button"
                                className="us-btn-primary py-1 px-3 small"
                                onClick={() => onEdit(product)}
                            >
                                EDIT
                            </button>
                        )}
                        <button
                            type="button"
                            className="us-btn-danger-outline py-1 px-2 small"
                            onClick={handleDelete}
                        >
                            DELETE
                        </button>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default MyProductItem;
