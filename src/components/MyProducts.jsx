import React, { useContext, useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useAuth } from '../context/auth/AuthContext';
import ProductContext from '../context/products/ProductContext';
import MyProductItem from './MyProductItem';
import Spinner from './Spinner';
import UpdateModal from './UpdateModal';
import { PlusIcon } from './Icons';

const MyProducts = (props) => {
    const context = useContext(ProductContext);
    const { userProducts, products, getUserProducts } = context;
    const { isAuthenticated } = useAuth();

    const [loading, setLoading] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const history = useHistory();

    useEffect(() => {
        if (!isAuthenticated) {
            history.push('/login');
            return;
        }
        const fetchData = async () => {
            setLoading(true);
            await getUserProducts();
            setLoading(false);
            document.title = 'UnityServe-MyProducts';
        };
        fetchData();
        //eslint-disable-next-line
    }, [isAuthenticated]);

    const items = Array.isArray(userProducts) ? userProducts : Array.isArray(products) ? products : [];
    const activeCount = items.filter((p) => p.status !== 'COMPLETED').length;
    const completedCount = items.filter((p) => p.status === 'COMPLETED').length;

    return (
        <div className="container py-4">
            <UpdateModal
                product={editingProduct}
                isOpen={Boolean(editingProduct)}
                onClose={() => setEditingProduct(null)}
                showAlert={props.showAlert}
            />

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h2 fw-bold text-white mb-1">My Listings</h1>
                    <p className="text-secondary small mb-0">
                        Manage pricing, categories, and availability for your campus posts
                    </p>
                </div>
                <Link to="/marketplace/sell" className="us-btn-primary">
                    <PlusIcon size={16} />
                    <span>Add Product</span>
                </Link>
            </div>

            {items.length > 0 && (
                <div className="row g-3 mb-4">
                    <div className="col-sm-4">
                        <div className="us-card p-3">
                            <div className="small text-secondary">Total Listings</div>
                            <div className="h3 fw-bold text-white mb-0">{items.length}</div>
                        </div>
                    </div>
                    <div className="col-sm-4">
                        <div className="us-card p-3">
                            <div className="small text-secondary">Available</div>
                            <div className="h3 fw-bold mb-0" style={{ color: 'var(--us-sell)' }}>{activeCount}</div>
                        </div>
                    </div>
                    <div className="col-sm-4">
                        <div className="us-card p-3">
                            <div className="small text-secondary">Completed</div>
                            <div className="h3 fw-bold text-secondary mb-0">{completedCount}</div>
                        </div>
                    </div>
                </div>
            )}

            {loading && items.length === 0 ? (
                <Spinner />
            ) : items.length === 0 ? (
                <div className="us-card text-center p-5">
                    <h3 className="text-white fw-bold mb-2">You&apos;ve Not Added any Products in MarketPlace Yet...</h3>
                    <p className="text-secondary small mb-4">Click below to publish your first campus listing.</p>
                    <button
                        type="button"
                        className="us-btn-primary"
                        onClick={() => history.push('/marketplace/sell')}
                    >
                        Add Product
                    </button>
                </div>
            ) : (
                <div className="row g-3">
                    {items.map((product) => (
                        <MyProductItem
                            key={product._id}
                            product={product}
                            showAlert={props.showAlert}
                            onEdit={setEditingProduct}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyProducts;
