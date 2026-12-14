import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ProductContext from '../context/products/ProductContext';
import Product from './Product';
import Spinner from './Spinner';

const ProductPage = () => {
    const location = useLocation();
    const { productName } = useParams();
    const { products, getProducts } = useContext(ProductContext);
    const [loading, setLoading] = useState(false);

    const stateProduct = location.state && location.state.product;
    const decodedName = productName ? decodeURIComponent(productName) : '';
    const product = stateProduct || (Array.isArray(products) ? products.find((item) => item.Product_Name === decodedName) : null);

    useEffect(() => {
        if (!stateProduct && !product) {
            setLoading(true);
            getProducts().finally(() => setLoading(false));
        }
        // eslint-disable-next-line
    }, [stateProduct, decodedName]);

    if (loading) {
        return (
            <div className="container py-5">
                <Spinner />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container py-5">
                <div className="us-card text-center p-5 mx-auto" style={{ maxWidth: '520px' }}>
                    <h2 className="fw-bold text-white mb-2">Product not found</h2>
                    <p className="text-secondary small mb-4">
                        This listing may have been removed or is no longer available.
                    </p>
                    <Link to="/marketplace/all" className="us-btn-primary">
                        Back to Marketplace
                    </Link>
                </div>
            </div>
        );
    }

    return <Product product={product} />;
};

export default ProductPage;
