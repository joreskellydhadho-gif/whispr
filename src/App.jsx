import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import InboxPage from './pages/InboxPage';
import SendPage from './pages/SendPage';
import ProfilePage from './pages/ProfilePage';
import ShopModal from './components/ShopModal';
import './index.css';

const Private = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const Public = ({ children }) => {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/inbox" replace />;
};

function AppRoutes() {
  const [shopOpen, setShopOpen] = useState(false);
  const open = () => setShopOpen(true);
  const close = () => setShopOpen(false);

  return (
    <>
      <Routes>
        <Route path="/login" element={<Public><LoginPage /></Public>} />
        <Route path="/inbox" element={<Private><InboxPage onOpenShop={open} /></Private>} />
        <Route path="/profile" element={<Private><ProfilePage onOpenShop={open} /></Private>} />
        <Route path="/send/:recipientId" element={<SendPage />} />
        <Route path="*" element={<Navigate to="/inbox" replace />} />
      </Routes>
      {shopOpen && <ShopModal onClose={close} />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
