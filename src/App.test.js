import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import App from './App';
import MarketPlace from './components/MarketPlace';
import MyProducts from './components/MyProducts';
import Product from './components/Product';
import ProductPage from './components/ProductPage';
import Sell from './components/Sell';
import Signup from './components/Signup';
import ProductContext from './context/products/ProductContext';
import ProductState from './context/products/ProductState';

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test('renders UnityServe home page', () => {
  render(
    <ProductState>
      <App />
    </ProductState>
  );
  expect(screen.getByText(/UNITYSERVE/i)).toBeInTheDocument();
  expect(screen.getByText(/SEIZE THE CAMPUS MARKET/i)).toBeInTheDocument();
});

test('Signup validates matching passwords and renders working Login link', () => {
  const showAlert = jest.fn();
  const { container } = render(
    <MemoryRouter initialEntries={['/signup']}>
      <Signup showAlert={showAlert} />
    </MemoryRouter>
  );

  fireEvent.change(screen.getByPlaceholderText('YOUR NAME'), { target: { value: 'Test User' } });
  fireEvent.change(screen.getByPlaceholderText('COLLEGE NAME'), { target: { value: 'Test College' } });
  fireEvent.change(screen.getByPlaceholderText('COLLEGE EMAIL ID'), { target: { value: 'test@example.com' } });
  const passwordInputs = screen.getAllByPlaceholderText('PASSWORD');
  fireEvent.change(passwordInputs[0], { target: { value: 'secret123' } });
  fireEvent.change(passwordInputs[1], { target: { value: 'different' } });

  fireEvent.submit(container.querySelector('form'));

  expect(showAlert).toHaveBeenCalledWith('Passwords do not match', 'danger');
  expect(screen.getByRole('link', { name: /LOG IN/i })).toHaveAttribute('href', '/login');
});

test('ProductPage falls back gracefully when visited directly without router state', async () => {
  const getProducts = jest.fn().mockResolvedValue();
  render(
    <ProductContext.Provider value={{ products: [], getProducts }}>
      <MemoryRouter initialEntries={['/product/MissingItem']}>
        <Route path="/product/:productName">
          <ProductPage />
        </Route>
      </MemoryRouter>
    </ProductContext.Provider>
  );

  expect(await screen.findByText(/Product not found/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Back to Marketplace/i })).toHaveAttribute('href', '/marketplace');
});

test('MarketPlace filters products by route without crashing on mount', async () => {
  localStorage.setItem('token', 'fake-token');
  const getProducts = jest.fn().mockResolvedValue();
  const sampleProducts = [
    {
      _id: '1',
      Product_Name: 'Calculus Textbook',
      Description: 'Good condition',
      Options: 'SELL',
      Owner_Name: 'Alice',
      Amount: '250',
      image: '',
    },
    {
      _id: '2',
      Product_Name: 'Lab Coat',
      Description: 'Free to borrow',
      Options: 'RENT',
      Owner_Name: 'Bob',
      Amount: '50',
      image: '',
    },
  ];

  render(
    <ProductContext.Provider value={{ products: sampleProducts, getProducts, searchproduct: jest.fn() }}>
      <MemoryRouter initialEntries={['/marketplace']}>
        <MarketPlace />
      </MemoryRouter>
    </ProductContext.Provider>
  );

  await waitFor(() => expect(document.title).toBe('UnityServe-MarketPlace'));
  expect(getProducts).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Calculus Textbook')).toBeInTheDocument();
  expect(screen.queryByText('Lab Coat')).not.toBeInTheDocument();
});

test('MyProducts supports editing a listing via UpdateModal', async () => {
  localStorage.setItem('token', 'fake-token');
  const getUserProducts = jest.fn().mockResolvedValue();
  const updateProduct = jest.fn().mockResolvedValue({ success: true, product: { _id: 'p1' } });
  const showAlert = jest.fn();
  const myProducts = [
    {
      _id: 'p1',
      Product_Name: 'Scientific Calculator',
      Description: 'Casio fx-991EX',
      Options: 'SELL',
      Amount: '500',
      image: '',
    },
  ];

  render(
    <ProductContext.Provider value={{ products: myProducts, getUserProducts, deleteProduct: jest.fn(), updateProduct }}>
      <MemoryRouter initialEntries={['/myproducts']}>
        <MyProducts showAlert={showAlert} />
      </MemoryRouter>
    </ProductContext.Provider>
  );

  await waitFor(() => expect(document.title).toBe('UnityServe-MyProducts'));
  fireEvent.click(screen.getByRole('button', { name: /EDIT/i }));

  expect(screen.getByText('Edit Product Details')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Amount (Rs.)'), { target: { value: '450' } });
  fireEvent.click(screen.getByRole('button', { name: /Save Changes/i }));

  await waitFor(() =>
    expect(updateProduct).toHaveBeenCalledWith('p1', {
      Product_Name: 'Scientific Calculator',
      Description: 'Casio fx-991EX',
      Options: 'SELL',
      Amount: '450',
    })
  );
  await waitFor(() => expect(showAlert).toHaveBeenCalledWith('Product updated successfully', 'success'));
  expect(screen.queryByText('Edit Product Details')).not.toBeInTheDocument();
});

test('Sell auto-fills seller info from userInfo and sets Amount to 0 for DONATE', () => {
  localStorage.setItem('token', 'fake-token');
  localStorage.setItem('userInfo', JSON.stringify({ name: 'Aman', college: 'NIT', email: 'aman@nit.edu' }));

  render(
    <ProductContext.Provider value={{ addProduct: jest.fn() }}>
      <MemoryRouter initialEntries={['/marketplace/sell']}>
        <Sell showAlert={jest.fn()} />
      </MemoryRouter>
    </ProductContext.Provider>
  );

  expect(screen.getByPlaceholderText('SELLER NAME')).toHaveValue('Aman');
  expect(screen.getByPlaceholderText('COLLEGE NAME')).toHaveValue('NIT');
  expect(screen.getByPlaceholderText('YOUR EMAIL ID')).toHaveValue('aman@nit.edu');

  fireEvent.change(screen.getByLabelText('Choose:'), { target: { value: 'DONATE' } });
  expect(screen.getByPlaceholderText('Amount (Rs.)')).toHaveValue('0');
});

test('Product renders campus location, fallback image, and actionable contact link', () => {
  const item = {
    Product_Name: 'Engineering Drawing Kit',
    Description: 'Includes mini drafter',
    Options: 'SELL',
    Owner_Name: 'Aditya',
    College: 'IIT',
    Address: 'Hostel 4, Room 212',
    Phone: '9876543210',
    Email: 'aditya@iit.edu',
    image: '',
  };

  render(<Product product={item} />);

  expect(screen.getByText(/Hostel 4, Room 212/i)).toBeInTheDocument();
  expect(screen.getByAltText('Engineering Drawing Kit')).toHaveAttribute('src', '/img/logo_nobg.png');
  expect(screen.getByRole('link', { name: 'BUY NOW' })).toHaveAttribute(
    'href',
    'https://api.whatsapp.com/send?phone=919876543210'
  );
});
