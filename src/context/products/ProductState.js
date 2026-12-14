import React, { useCallback, useState } from 'react';
import ProductContext from './ProductContext';

const ProductState = (props) => {
    const host = process.env.REACT_APP_API_URL || 'http://localhost:8000';

    const [products, setProducts] = useState([]);
    const [userProducts, setUserProducts] = useState([]);

    const getProducts = useCallback(async (filters = {}) => {
        try {
            const params = new URLSearchParams();
            if (filters.category && filters.category !== 'ALL') params.set('category', filters.category);
            if (filters.college && filters.college !== 'ALL') params.set('college', filters.college);
            if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());
            if (filters.status && filters.status !== 'ALL') params.set('status', filters.status);
            if (filters.sort) params.set('sort', filters.sort);

            const qs = params.toString();
            const url = `${host}/api/product/fetchallproducts${qs ? `?${qs}` : ''}`;
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                }
            });
            const json = await response.json();
            if (response.ok && Array.isArray(json)) {
                setProducts(json);
                return json;
            }
            return [];
        } catch (error) {
            console.error('Error fetching products:', error);
            return [];
        }
    }, [host]);

    const getUserProducts = useCallback(async () => {
        try {
            const response = await fetch(`${host}/api/product/fetchuserproducts`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                }
            });
            const json = await response.json();
            if (response.ok && Array.isArray(json)) {
                setUserProducts(json);
                return json;
            }
            return [];
        } catch (error) {
            console.error('Error fetching user products:', error);
            return [];
        }
    }, [host]);

    const addProduct = useCallback(async (Product_Name, Description, image, Options, Owner_Name, College, Phone, Email, Instagram, Address, Amount) => {
        try {
            const response = await fetch(`${host}/api/product/addproduct`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                },
                body: JSON.stringify({
                    Product_Name,
                    Description,
                    base64: image,
                    Options,
                    Owner_Name,
                    College,
                    Phone,
                    Email,
                    Instagram,
                    Address,
                    Amount
                })
            });
            const data = await response.json();
            if (!response.ok || !data || !data._id) {
                const message = data?.errors?.[0]?.msg || data?.error || 'Failed to add product';
                return { success: false, error: message };
            }
            setProducts(prev => [data, ...prev]);
            setUserProducts(prev => [data, ...prev]);
            return { success: true, product: data };
        } catch {
            return { success: false, error: 'Unable to connect to server' };
        }
    }, [host]);

    const deleteProduct = useCallback(async (id) => {
        try {
            const response = await fetch(`${host}/api/product/deleteproduct/${id}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                }
            });
            if (!response.ok) {
                return false;
            }
            await response.json();
            setProducts(prev => prev.filter((product) => product._id !== id));
            setUserProducts(prev => prev.filter((product) => product._id !== id));
            return true;
        } catch (error) {
            console.error('Error deleting product:', error);
            return false;
        }
    }, [host]);

    const updateProduct = useCallback(async (id, updates) => {
        try {
            const payload = typeof updates === 'object' ? updates : { Options: updates };
            const response = await fetch(`${host}/api/product/updateproduct/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!response.ok || !data || !data.product) {
                return { success: false, error: data?.error || 'Failed to update product' };
            }
            setProducts(prev => prev.map((product) => (product._id === id ? data.product : product)));
            setUserProducts(prev => prev.map((product) => (product._id === id ? data.product : product)));
            return { success: true, product: data.product };
        } catch (error) {
            console.error('Error updating product:', error);
            return { success: false, error: 'Unable to connect to server' };
        }
    }, [host]);

    const searchproduct = useCallback(async (Product_Name) => {
        try {
            const response = await fetch(`${host}/api/product/search?product=${encodeURIComponent(Product_Name)}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'auth-token': localStorage.getItem('token') || ''
                }
            });
            const json = await response.json();
            if (response.ok && Array.isArray(json)) {
                setProducts(json);
                return json;
            }
            return [];
        } catch (error) {
            console.error('Error searching products:', error);
            return [];
        }
    }, [host]);

    return (
        <ProductContext.Provider
            value={{
                products,
                userProducts,
                getProducts,
                getUserProducts,
                addProduct,
                deleteProduct,
                updateProduct,
                searchproduct
            }}
        >
            {props.children}
        </ProductContext.Provider>
    );
};

export default ProductState;
