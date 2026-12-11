import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import App from './App';
import MarketPlace from './components/MarketPlace';
import ProductPage from './components/ProductPage';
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
