import data from "./books.json";
import {
  bookSchema,
  cartSchema,
  orderSchema,
  type CartLine,
  type Order,
} from "./domain";
export const books = bookSchema.array().parse(data);
const cartKey = "pereplet.cart",
  ordersKey = "pereplet.orders";
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}
export function loadCart() {
  return cartSchema.safeParse(read(cartKey)).data ?? [];
}
export function loadOrders() {
  return orderSchema.array().safeParse(read(ordersKey)).data ?? [];
}
export function saveCart(lines: CartLine[]) {
  localStorage.setItem(cartKey, JSON.stringify(lines));
}
export function saveOrders(orders: Order[]) {
  localStorage.setItem(ordersKey, JSON.stringify(orders));
}
