import React, { useContext, useEffect, useState } from 'react';
import ProductContext from '../context/products/ProductContext';
import CustomSelect from './CustomSelect';

const CATEGORY_SELECT_OPTIONS = [
    { value: 'SELL', label: 'SELL' },
    { value: 'RENT', label: 'RENT' },
    { value: 'DONATE', label: 'DONATE' },
    { value: 'REQUEST', label: 'REQUEST' }
];

const STATUS_SELECT_OPTIONS = [
    { value: 'AVAILABLE', label: 'Available' },
    { value: 'COMPLETED', label: 'Completed' }
];

const UpdateModal = ({ product, isOpen, onClose, showAlert }) => {
    const { updateProduct } = useContext(ProductContext);
    const [formData, setFormData] = useState({
        Product_Name: '',
        Description: '',
        Options: 'SELL',
        Amount: '',
        status: 'AVAILABLE'
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (product) {
            setFormData({
                Product_Name: product.Product_Name || '',
                Description: product.Description || '',
                Options: product.Options || 'SELL',
                Amount: product.Amount !== undefined ? String(product.Amount) : '',
                status: product.status || 'AVAILABLE'
            });
        }
    }, [product]);

    if (!isOpen || !product) {
        return null;
    }

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'Options' && (value === 'DONATE' || value === 'REQUEST')) {
            setFormData((prev) => ({ ...prev, Options: value, Amount: '0' }));
            return;
        }
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const result = await updateProduct(product._id, formData);
        setSaving(false);

        if (result && result.success) {
            if (showAlert) {
                showAlert('Product updated successfully', 'success');
            }
            onClose();
        } else if (showAlert) {
            showAlert(result?.error || 'Failed to update product', 'danger');
        }
    };

    return (
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="updateProductModalLabel"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.72)' }}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content us-card border border-success border-opacity-50 text-white">
                    <div className="modal-header border-secondary border-opacity-25">
                        <h5 className="modal-title fw-bold" id="updateProductModalLabel">Edit Product Details</h5>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            aria-label="Close"
                            onClick={onClose}
                            disabled={saving}
                        />
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="mb-3">
                                <label htmlFor="editProductName" className="form-label small fw-semibold text-secondary">Product Name</label>
                                <input
                                    type="text"
                                    className="us-input"
                                    id="editProductName"
                                    name="Product_Name"
                                    value={formData.Product_Name}
                                    onChange={handleChange}
                                    minLength={3}
                                    required
                                />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="editDescription" className="form-label small fw-semibold text-secondary">Description</label>
                                <textarea
                                    className="us-textarea"
                                    id="editDescription"
                                    name="Description"
                                    value={formData.Description}
                                    onChange={handleChange}
                                    maxLength={200}
                                    rows={3}
                                    required
                                />
                            </div>
                            <div className="row g-2 mb-3">
                                <div className="col-6">
                                    <label htmlFor="editOptions" className="form-label small fw-semibold text-secondary">Category</label>
                                    <CustomSelect
                                        id="editOptions"
                                        ariaLabel="Category"
                                        value={formData.Options}
                                        onChange={(val) => handleChange({ target: { name: 'Options', value: val } })}
                                        options={CATEGORY_SELECT_OPTIONS}
                                    />
                                </div>
                                <div className="col-6">
                                    <label htmlFor="editStatus" className="form-label small fw-semibold text-secondary">Status</label>
                                    <CustomSelect
                                        id="editStatus"
                                        ariaLabel="Status"
                                        value={formData.status}
                                        onChange={(val) => handleChange({ target: { name: 'status', value: val } })}
                                        options={STATUS_SELECT_OPTIONS}
                                    />
                                </div>
                            </div>
                            <div className="mb-2">
                                <label htmlFor="editAmount" className="form-label small fw-semibold text-secondary">Amount (Rs.)</label>
                                <input
                                    type="text"
                                    className="us-input"
                                    id="editAmount"
                                    name="Amount"
                                    value={formData.Amount}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer border-secondary border-opacity-25">
                            <button type="button" className="us-btn-outline" onClick={onClose} disabled={saving}>
                                Cancel
                            </button>
                            <button type="submit" className="us-btn-primary" disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UpdateModal;
