import { describe, it, expect } from "vitest";
import { books } from "./storage";
import {
  cartSchema,
  customerSchema,
  change,
  summarize,
  search,
  discount,
  orderTotal,
  createOrder,
  orderSchema,
} from "./domain";

const book = books[0];
const cart = change([], book, 2);
const input = {
  name: "Анна",
  phone: "8 (900) 123-45-67",
  email: "anna@example.org",
  method: "pickup",
  comment: "",
  city: "Москва",
  address: "ул. Лесная",
};
describe("Каталог", () => {
  it("применяет параметры адреса вместе", () => {
    const q = new URLSearchParams(
      "genre=Классика&genre=Фантастика&stock=1&sort=asc&min=500&max=1500",
    );
    const list = search(books, q);
    expect(list.length).toBeGreaterThan(1);
    expect(
      list.every(
        (b, i) =>
          b.inStock &&
          q.getAll("genre").includes(b.genre) &&
          b.price >= 500 &&
          b.price <= 1500 &&
          (!i || b.price >= list[i - 1].price),
      ),
    ).toBe(true);
  });
  it("ищет автора без учёта регистра", () =>
    expect(search(books, new URLSearchParams("q=КРИСТИ"))).toHaveLength(3));
  it("считает скидку", () =>
    expect(discount({ ...book, price: 750, oldPrice: 1000 })).toBe(25));
});
describe("Корзина", () => {
  it("считает по актуальным ценам", () =>
    expect(
      summarize(cart, [{ ...book, price: 900, oldPrice: 1100 }]),
    ).toMatchObject({ total: 1800, original: 2200, savings: 400, count: 2 }));
  it("ограничивает количество и удаляет", () => {
    expect(change(cart, book, 11)).toEqual(cart);
    expect(change(cart, book, 0)).toEqual([]);
    expect(change(cart, book, 10)[0].quantity).toBe(10);
  });
  it("блокирует недоступную книгу", () => {
    const missing = { ...book, inStock: false };
    expect(change(cart, missing, 3)).toEqual(cart);
    expect(change(cart, missing, 1)[0].quantity).toBe(1);
    expect(summarize(cart, [missing]).ready).toBe(false);
    expect(summarize(cart, []).ready).toBe(false);
    expect(summarize([], books).ready).toBe(false);
  });
  it("отклоняет битые строки и дубли", () => {
    expect(cartSchema.safeParse([{ quantity: 0 }]).success).toBe(false);
    expect(cartSchema.safeParse([...cart, ...cart]).success).toBe(false);
  });
});
describe("Заказ", () => {
  it("нормализует телефон и исключает адрес самовывоза", () => {
    const c = customerSchema.parse(input);
    expect(c.phone).toBe("+79001234567");
    expect(c).not.toHaveProperty("city");
    expect(c).not.toHaveProperty("address");
  });
  it("требует адрес для доставки", () => {
    expect(
      customerSchema.safeParse({ ...input, method: "delivery", address: " " })
        .success,
    ).toBe(false);
    expect(
      customerSchema.safeParse({ ...input, method: "delivery" }).success,
    ).toBe(true);
  });
  it.each([
    { name: "я" },
    { name: "я".repeat(61) },
    { email: "mail" },
    { phone: "12345" },
    { comment: "а".repeat(301) },
  ])("отклоняет неверное поле %o", (bad) =>
    expect(customerSchema.safeParse({ ...input, ...bad }).success).toBe(false),
  );
  it("сохраняет независимый снимок", () => {
    const b = { ...book };
    const c = customerSchema.parse(input);
    const order = createOrder(
      summarize(cart, [b]),
      c,
      "1",
      new Date().toISOString(),
    );
    b.price = 1;
    c.name = "Иван";
    expect(orderTotal(orderSchema.parse(order))).toBe(book.price * 2);
    expect(order.customer.name).toBe("Анна");
  });
});
