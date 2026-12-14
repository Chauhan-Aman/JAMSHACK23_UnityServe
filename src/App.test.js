import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import App from './App';
import MarketPlace from './components/MarketPlace';
import MyProducts from './components/MyProducts';
import Product from './components/Product';
import ProductPage from './components/ProductPage';
import Sell from './components/Sell';
import Signup from './components/Signup';
import AuthState from './context/auth/AuthState';
import ProductContext from './context/products/ProductContext';
import ProductState from './context/products/ProductState';

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test('renders UnityServe home page with unlocked marketplace CTA', () => {
  render(
    <AuthState>
      <ProductState>
        <App />
      </ProductState>
    </AuthState>
  );
  expect(screen.getByText(/Seize Your Campus Market/i)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Explore Marketplace/i })).toHaveAttribute('href', '/marketplace/all');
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
  const getProducts = jest.fn().mockResolvedValue([]);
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
  expect(screen.getByRole('link', { name: /Back to Marketplace/i })).toHaveAttribute('href', '/marketplace/all');
});

test('MarketPlace allows guest browsing and filters by route, college, and active status', async () => {
  const getProducts = jest.fn().mockResolvedValue([]);
  const sampleProducts = [
    {
      _id: '1',
      Product_Name: 'Calculus Textbook',
      Description: 'Good condition',
      Options: 'SELL',
      Owner_Name: 'Alice',
      College: 'MIT',
      Amount: '250',
      status: 'AVAILABLE',
      image: '',
    },
    {
      _id: '2',
      Product_Name: 'Lab Coat',
      Description: 'Free to borrow',
      Options: 'RENT',
      Owner_Name: 'Bob',
      College: 'NIT',
      Amount: '50',
      status: 'AVAILABLE',
      image: '',
    },
    {
      _id: '3',
      Product_Name: 'Old Desk Lamp',
      Description: 'Already sold',
      Options: 'SELL',
      Owner_Name: 'Carol',
      College: 'MIT',
      Amount: '100',
      status: 'COMPLETED',
      image: '',
    },
  ];

  render(
    <ProductContext.Provider value={{ products: sampleProducts, getProducts }}>
      <MemoryRouter initialEntries={['/marketplace']}>
        <MarketPlace />
      </MemoryRouter>
    </ProductContext.Provider>
  );

  await waitFor(() => expect(getProducts).toHaveBeenCalledTimes(1));
  await act(async () => {
    await Promise.resolve();
  });
  expect(screen.getByText(/Browsing as a guest/i)).toBeInTheDocument();
  expect(screen.getByText('Calculus Textbook')).toBeInTheDocument();
  expect(screen.queryByText('Lab Coat')).not.toBeInTheDocument();
  expect(screen.queryByText('Old Desk Lamp')).not.toBeInTheDocument();

  fireEvent.click(screen.getByLabelText(/Active only/i));
  expect(screen.getByText('Old Desk Lamp')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Filter by college' }));
  fireEvent.click(screen.getByRole('option', { name: 'MIT' }).querySelector('button'));
  expect(screen.getByText('Calculus Textbook')).toBeInTheDocument();
  expect(screen.getByText('Old Desk Lamp')).toBeInTheDocument();
});

test('MyProducts supports editing and marking a listing completed', async () => {
  localStorage.setItem('token', 'fake-token');
  const getUserProducts = jest.fn().mockResolvedValue([]);
  const updateProduct = jest.fn().mockResolvedValue({ success: true, product: { _id: 'p1' } });
  const showAlert = jest.fn();
  const myProducts = [
    {
      _id: 'p1',
      Product_Name: 'Scientific Calculator',
      Description: 'Casio fx-991EX',
      Options: 'SELL',
      Amount: '500',
      status: 'AVAILABLE',
      image: '',
    },
  ];

  render(
    <ProductContext.Provider value={{ userProducts: myProducts, products: myProducts, getUserProducts, deleteProduct: jest.fn(), updateProduct }}>
      <MemoryRouter initialEntries={['/myproducts']}>
        <MyProducts showAlert={showAlert} />
      </MemoryRouter>
    </ProductContext.Provider>
  );

  await waitFor(() => expect(document.title).toBe('UnityServe-MyProducts'));
  fireEvent.click(screen.getByRole('button', { name: /Mark Completed/i }));
  await waitFor(() => expect(updateProduct).toHaveBeenCalledWith('p1', { status: 'COMPLETED' }));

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
      status: 'AVAILABLE',
    })
  );
  await waitFor(() => expect(showAlert).toHaveBeenCalledWith('Product updated successfully', 'success'));
  expect(screen.queryByText('Edit Product Details')).not.toBeInTheDocument();
});

test('Sell auto-fills seller info, updates live preview, validates file uploads, and sets Amount to 0 for DONATE', () => {
  localStorage.setItem('token', 'fake-token');
  localStorage.setItem('userInfo', JSON.stringify({ name: 'Aman', college: 'NIT', email: 'aman@nit.edu' }));
  const showAlert = jest.fn();

  const { container } = render(
    <AuthState>
      <ProductContext.Provider value={{ addProduct: jest.fn() }}>
        <MemoryRouter initialEntries={['/marketplace/sell']}>
          <Sell showAlert={showAlert} />
        </MemoryRouter>
      </ProductContext.Provider>
    </AuthState>
  );

  expect(screen.getByPlaceholderText('SELLER NAME')).toHaveValue('Aman');
  expect(screen.getByPlaceholderText('COLLEGE NAME')).toHaveValue('NIT');
  expect(screen.getByPlaceholderText('YOUR EMAIL ID')).toHaveValue('aman@nit.edu');
  expect(screen.getByText(/Choose Photo/i)).toBeInTheDocument();

  const fileInput = container.querySelector('#image_upload');
  const invalidFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  fireEvent.change(fileInput, { target: { files: [invalidFile] } });
  expect(showAlert).toHaveBeenCalledWith('Please select a PNG, JPG, or WEBP image', 'danger');

  fireEvent.change(screen.getByPlaceholderText('PRODUCT NAME'), { target: { value: 'Graphing Pad' } });
  expect(screen.getByText('Graphing Pad')).toBeInTheDocument();

  fireEvent.change(screen.getByPlaceholderText('YOUR ADDRESS'), { target: { value: 'Library Porch' } });
  fireEvent.click(screen.getByRole('button', { name: /Preview Details/i }));
  expect(screen.getByText('Full Listing Preview')).toBeInTheDocument();
  expect(screen.getByText('Library Porch')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Close Preview/i }));
  expect(screen.queryByText('Full Listing Preview')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Choose:' }));
  fireEvent.click(screen.getByRole('option', { name: 'DONATE' }).querySelector('button'));
  expect(screen.getByPlaceholderText('Amount (Rs.)')).toHaveValue('0');
});

test('Product renders campus location, safety tips, fallback image, and actionable contact link', () => {
  const item = {
    Product_Name: 'Engineering Drawing Kit',
    Description: 'Includes mini drafter',
    Options: 'SELL',
    Owner_Name: 'Aditya',
    College: 'IIT',
    Address: 'Hostel 4, Room 212',
    Phone: '9876543210',
    Email: 'aditya@iit.edu',
    status: 'AVAILABLE',
    image: '',
  };

  render(
    <MemoryRouter>
      <Product product={item} />
    </MemoryRouter>
  );

  expect(screen.getByText(/Hostel 4, Room 212/i)).toBeInTheDocument();
  expect(screen.getByText(/Campus Meetup Safety/i)).toBeInTheDocument();
  expect(screen.getByAltText('Engineering Drawing Kit')).toHaveAttribute('src', '/img/logo_nobg.png');
  expect(screen.getByRole('link', { name: 'BUY NOW' })).toHaveAttribute(
    'href',
    'https://api.whatsapp.com/send?phone=919876543210'
  );
});
