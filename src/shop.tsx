import { createContext, useContext, useState, type ReactNode } from "react";
import {
  change,
  createOrder,
  summarize,
  type Book,
  type Customer,
} from "./domain";
import { books, loadCart, loadOrders, saveCart, saveOrders } from "./storage";

function useStore() {
  const [cart, setCart] = useState(loadCart);
  const [orders, setOrders] = useState(loadOrders);
  const [error, setError] = useState("");
  function update(lines: typeof cart) {
    try {
      saveCart(lines);
      setCart(lines);
      setError("");
    } catch {
      setError("Нет доступа к хранилищу браузера");
    }
  }
  function place(customer: Customer) {
    const summary = summarize(cart, books);
    if (!summary.ready) return;
    const existing = loadOrders();
    let number = existing.length + 1;
    while (existing.some((o) => o.id === String(number))) number++;
    const order = createOrder(
      summary,
      customer,
      String(number),
      new Date().toISOString(),
    );
    const next = [order, ...existing];
    try {
      saveOrders(next);
    } catch {
      setError("Не удалось сохранить заказ");
      return;
    }
    setOrders(next);
    update([]);
    return order.id;
  }
  return {
    books,
    orders,
    error,
    summary: summarize(cart, books),
    place,
    setQuantity: (book: Book, n: number) => update(change(cart, book, n)),
    remove: (id: string) => update(cart.filter((l) => l.productId !== id)),
  };
}
const Context = createContext<ReturnType<typeof useStore> | null>(null);
export function Shop({ children }: { children: ReactNode }) {
  return <Context.Provider value={useStore()}>{children}</Context.Provider>;
}
export function useShop() {
  const shop = useContext(Context);
  if (!shop) throw Error("Нет контекста магазина");
  return shop;
}
