import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import { Shop, useShop } from "./shop";
import { Catalog, Product } from "./catalog";
import { Cart, Checkout } from "./cart";
import { History, OrderPage } from "./orders";
import { Empty, useTitle } from "./ui";
import "./style.css";
function Missing() {
  useTitle("404 — Страница не найдена");
  return <Empty title="404 · Страница не найдена" />;
}
function App() {
  const { summary, error } = useShop();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <header>
        <nav>
          <Link className="brand" to="/">
            Переплёт
          </Link>
          <Link to="/orders">Заказы</Link>
          <Link to="/cart">
            Корзина <b aria-live="polite">{summary.count}</b>
          </Link>
        </nav>
      </header>
      <main>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<History />} />
          <Route path="/order/:id" element={<OrderPage />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
    </>
  );
}
const root = document.getElementById("root");
if (root)
  createRoot(root).render(
    <BrowserRouter>
      <Shop>
        <App />
      </Shop>
    </BrowserRouter>,
  );
