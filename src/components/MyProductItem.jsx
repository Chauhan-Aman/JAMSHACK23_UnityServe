import React, { useContext } from 'react';
import ProductContext from '../context/products/ProductContext';

const MyProductItem = (props) => {
    const { product, showAlert, onEdit } = props;

    const context = useContext(ProductContext);
    const { deleteProduct } = context;

    const handleDelete = async () => {
        const userConfirmation = window.confirm("Do you want to Continue? - Delete Product from MarketPlace ");
        if (userConfirmation) {
            const deleted = await deleteProduct(product._id);
            if (showAlert) {
                showAlert(
                    deleted ? "Deleted Successfully" : "Failed to delete product",
                    deleted ? "success" : "danger"
                );
            }
        }
    };

    return (
        <div className='col-md-3 my-3'>
            <div className="product_box card-cover overflow-hidden rounded-4 mx-3">
                <div className="d-flex flex-column h-100 px-4 pt-4 pb-3 text-shadow-1 text-center" id="innercard">
                    <h4 className="display-7 lh-1 fw-bold py-2 fs-5">{product.Product_Name}</h4>
                    <img src={product.image || '/img/logo_nobg.png'} alt={product.Product_Name} className="product_image" />
                    <p className="services_box_text lead height-cus">{product.Description}</p>
                    <p className="services_box_text fs-4 mt-2">Rs. {product.Amount}</p>
                    <p className="services_box_text">Option: {product.Options}</p>
                    <div className="d-flex gap-2 justify-content-center mt-auto">
                        {onEdit && (
                            <button type="button" className="btn btn-outline-info text-xs" id="buy_button" onClick={() => onEdit(product)}>
                                EDIT
                            </button>
                        )}
                        <button type="button" className="btn btn-outline-info text-xs" id="buy_button" onClick={handleDelete}>
                            DELETE
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyProductItem;
