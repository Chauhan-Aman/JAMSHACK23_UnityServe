import React, { useEffect, useContext, useState } from 'react';
import ProductContext from '../context/products/ProductContext';
import MyProductItem from './MyProductItem';
import Spinner from './Spinner';
import UpdateModal from './UpdateModal';
import { useHistory } from 'react-router-dom';

const MyProducts = (props) => {
    const context = useContext(ProductContext);
    const { products, getUserProducts } = context;

    const [loading, setLoading] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const history = useHistory();

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            history.push('/login');
            return;
        }
        const fetchData = async () => {
            setLoading(true);
            await getUserProducts();
            setLoading(false);
            document.title = "UnityServe-MyProducts";
        };
        fetchData();
        //eslint-disable-next-line
    }, []);

    const handleAddProduct = () => {
        history.push('/marketplace/sell');
    };

    return (
        <>
            <UpdateModal
                product={editingProduct}
                isOpen={Boolean(editingProduct)}
                onClose={() => setEditingProduct(null)}
                showAlert={props.showAlert}
            />
            <div className='d-flex container flex-wrap'>
                {products.length === 0 ?
                    <>
                        <div className='No-available-my-products'>
                            <h1 className='text-white text-center mb-3 fonts-fam me-1 ms-3'>You've Not Added any Products in MarketPlace Yet...</h1>
                            <p className='text-white text-center mb-3 fonts-fam me-1 ms-3'>Click To Add Your First Product</p>
                            <button className="btn btn-outline-info text-xs my-1" id="submit_button" onClick={handleAddProduct}>Add Product</button>
                            {loading && <Spinner />}
                        </div>
                    </>
                    : products.map(product => (
                        <MyProductItem
                            key={product._id}
                            product={product}
                            showAlert={props.showAlert}
                            onEdit={setEditingProduct}
                        />
                    ))
                }
            </div>
        </>
    );
};

export default MyProducts;
