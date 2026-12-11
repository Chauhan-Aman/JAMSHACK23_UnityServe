import React, { useContext, useEffect, useRef, useState } from 'react'
import { Link, useHistory, useLocation } from 'react-router-dom'
import ProductContext from '../context/products/ProductContext'
import Buyitem from './Buyitem'
import Spinner from './Spinner'

const ROUTE_OPTION_MAP = {
    '/marketplace': 'SELL',
    '/marketplace/donate': 'DONATE',
    '/marketplace/request': 'REQUEST',
    '/marketplace/rent': 'RENT',
};

const MarketPlace = () => {

    const context = useContext(ProductContext)
    const { products, getProducts, searchproduct } = context

    const [loading, setLoading] = useState(false)

    const location = useLocation();
    const history = useHistory();

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            history.push('/login');
            return;
        }
        const FetchProducts = async () => {
            setLoading(true)
            await getProducts()
            setLoading(false)
            document.title = "UnityServe-MarketPlace";
        }
        FetchProducts()
        // eslint-disable-next-line
    }, [])

    const [search, setSearch] = useState("")
    const isFirstSearchRun = useRef(true)

    useEffect(() => {
        if (isFirstSearchRun.current) {
            isFirstSearchRun.current = false;
            return;
        }
        if (!localStorage.getItem('token')) return;
        const timer = setTimeout(() => {
            if (search.trim() !== '') {
                searchproduct(search.trim());
            } else {
                getProducts();
            }
        }, 300);
        return () => clearTimeout(timer);
        //eslint-disable-next-line
    }, [search])


    const OnChange = (e) => {
        setSearch(e.target.value)
    }

    const activeOption = ROUTE_OPTION_MAP[location.pathname];
    const filteredProducts = Array.isArray(products)
        ? products.filter((product) => activeOption && product.Options === activeOption)
        : [];

    return (
        <>
            <div className="bgCover1 bg-fixed"></div>

            <nav className="navbar navbar-expand-lg py-2 mb-3">
                <div className="navbar_everything container-fluid mx-5">
                    <div className="collapse navbar-collapse " id="navbarNavDropdown">

                        <ul className="navbar-nav ms-auto mx-2 me-3">
                            <li className="nav-item px-2" id="sec_nav-item">
                                <Link className="nav-link" aria-current="page" to="/marketplace/donate" id={location.pathname === '/marketplace/donate' ? 'current' : ''} >DONATIONS</Link>
                            </li>
                            <li className="nav-item px-2" id="sec_nav-item">
                                <Link className="nav-link" aria-current="page" to="/marketplace/request" id={location.pathname === '/marketplace/request' ? 'current' : ''} >REQUESTS</Link>
                            </li>
                            <li className="nav-item px-2" id="sec_nav-item">
                                <Link className="nav-link" aria-current="page" to="/marketplace/rent" id={location.pathname === '/marketplace/rent' ? 'current' : ''} >RENT</Link>
                            </li>
                            <li className="nav-item px-2" id="sec_nav-item">
                                <Link className="nav-link" aria-current="page" to="/marketplace" id={location.pathname === '/marketplace' ? 'current' : ''} >BUY</Link>
                            </li>
                            <li className="nav-item px-1" id="sec_nav-item">
                                <Link className="nav-link" to="/marketplace/sell">SELL</Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
            <div className="container d-flex flex-wrap ">
                <div className="d-inline-flex container justify-content-between ">
                    {filteredProducts.length === 0 ?
                        <>
                            <div className='No-available-products text-center'>
                                <div className='d-flex justify-content-center'>
                                    <h1 className='text-white mb-3 fonts-fam me-1 ms-3'>
                                        {search.trim() ? `No products matching "${search.trim()}"...` : 'No Available Products...'}
                                    </h1>
                                    {loading && <Spinner />}
                                </div>
                            </div>
                        </>
                        :
                        <>
                            <div className='d-flex justify-content-between'>
                                <h1 className='text-white text-center mb-3 fonts-fam me-1 ms-3'>Available Products</h1>
                            </div>
                        </>
                    }
                    <div className='d-flex justify-content-end'>
                        <input
                            className="form-control me-2"
                            name='search'
                            type="search"
                            placeholder="Search For Products."
                            aria-label="Search"
                            onChange={OnChange}
                            value={search}
                            style={{ width: "250px", height: "42px" }}
                        />
                    </div>
                </div>
                {filteredProducts.map((product) => (
                    <Buyitem key={product._id} product={product} />
                ))}

            </div>
        </>
    )
}

export default MarketPlace