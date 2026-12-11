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
  const product = stateProduct || products.find((item) => item.Product_Name === decodedName);

  useEffect(() => {
    if (!stateProduct && !product) {
      setLoading(true);
      getProducts().finally(() => setLoading(false));
    }
    // eslint-disable-next-line
  }, [stateProduct, decodedName]);

  if (loading) {
    return (
      <div className="container text-center py-5">
        <Spinner />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container text-center text-white py-5">
        <h2 className="mb-3">Product not found</h2>
        <Link to="/marketplace" className="btn btn-outline-info">Back to Marketplace</Link>
      </div>
    );
  }

  return (
    <div>
      <Product product={product} />
    </div>
  );
};

export default ProductPage;
