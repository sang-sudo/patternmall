import { useEffect } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import UndoToast from './components/UndoToast.jsx';
import { authStore, cartStore } from './container.js';
import { useAuth } from './hooks/useAuth.js';
import { useUndoShortcuts } from './hooks/useCart.js';
import AdminOrders from './pages/admin/Orders.jsx';
import AdminProducts from './pages/admin/Products.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Login from './pages/Login.jsx';
import OrderDetail from './pages/OrderDetail.jsx';
import Orders from './pages/Orders.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import ProductList from './pages/ProductList.jsx';
import Signup from './pages/Signup.jsx';
import s from './styles/ui.module.css';

function Layout() {
  const { user } = useAuth();
  const uid = user?.uid;

  // 로그인한 사용자의 장바구니를 실시간 구독(Observer). 로그아웃하면 해제.
  useEffect(() => (uid ? cartStore.connect(uid) : undefined), [uid]);
  useUndoShortcuts(Boolean(uid));

  return (
    <>
      <Header />
      <main><Outlet /></main>
      {uid && <UndoToast />}
    </>
  );
}

function NotFound() {
  return <div className={s.page}><div className={s.empty}>페이지를 찾을 수 없습니다.</div></div>;
}

export default function App() {
  useEffect(() => authStore.connect(), []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProductList />} />
        <Route path="products/:id" element={<ProductDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route element={<RequireAuth />}>
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
        </Route>
        <Route path="admin" element={<RequireAdmin />}>
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
