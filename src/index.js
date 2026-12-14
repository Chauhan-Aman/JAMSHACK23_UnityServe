import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/design-system.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import AuthState from './context/auth/AuthState';
import ProductState from './context/products/ProductState';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthState>
      <ProductState>
        <App />
      </ProductState>
    </AuthState>
  </React.StrictMode>
);

reportWebVitals();
