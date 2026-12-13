import { z } from "zod";
const text = z.string().trim().min(1, "Заполните поле");
const positive = z.number().int().positive();
const quantity = positive.max(10);
export const bookSchema = z
  .object({
    id: text,
    title: text,
    author: text,
    genre: text,
    year: positive,
    pages: positive,
    description: text,
    price: positive,
    oldPrice: positive.optional(),
    rating: z.number().min(0).max(5),
    inStock: z.boolean(),
  })
  .refine((b) => !b.oldPrice || b.oldPrice > b.price);
export const cartSchema = z
  .array(z.object({ productId: text, quantity }))
  .refine(
    (lines) => new Set(lines.map((l) => l.productId)).size === lines.length,
  );
export type Book = z.infer<typeof bookSchema>;
export type CartLine = z.infer<typeof cartSchema>[number];
export const customerSchema = z
  .discriminatedUnion("method", [
    z.object({ method: z.literal("pickup") }),
    z.object({ method: z.literal("delivery"), city: text, address: text }),
  ])
  .and(
    z.object({
      name: z
        .string()
        .trim()
        .min(2, "Минимум 2 символа")
        .max(60, "Максимум 60 символов"),
      email: z.string().trim().email("Проверьте адрес почты"),
      phone: z
        .string()
        .trim()
        .regex(/^\+?[78][\d ()-]+$/, "Введите российский номер")
        .transform((v) => v.replace(/[ ()-]/g, ""))
        .refine(
          (v) => /^(\+7|7|8)[3489]\d{9}$/.test(v),
          "Пример: +7 900 123-45-67",
        )
        .transform((v) => "+7" + v.slice(-10)),
      comment: z.string().max(300, "Максимум 300 символов"),
    }),
  );
export type Customer = z.infer<typeof customerSchema>;
export const orderSchema = z.object({
  id: text,
  date: z.string().datetime(),
  customer: customerSchema,
  items: z
    .array(
      z.object({ title: text, author: text, unitPrice: positive, quantity }),
    )
    .min(1),
});
export type Order = z.infer<typeof orderSchema>;

export function search(books: Book[], q: URLSearchParams) {
  const genres = q.getAll("genre");
  const term = (q.get("q") || "").trim().toLowerCase();
  const result = books.filter(
    (b) =>
      (b.title + " " + b.author).toLowerCase().includes(term) &&
      (!genres.length || genres.includes(b.genre)) &&
      (q.get("stock") !== "1" || b.inStock) &&
      b.price >= Number(q.get("min") || 0) &&
      b.price <= Number(q.get("max") || Infinity),
  );
  return result.sort((a, b) => {
    switch (q.get("sort")) {
      case "title":
        return a.title.localeCompare(b.title, "ru");
      case "asc":
        return a.price - b.price;
      case "desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "year":
        return b.year - a.year;
      default:
        return 0;
    }
  });
}
export function discount(b: Book) {
  return b.oldPrice
    ? Math.round((100 * (b.oldPrice - b.price)) / b.oldPrice)
    : 0;
}
export function change(cart: CartLine[], book: Book, n: number) {
  const rest = cart.filter((l) => l.productId !== book.id);
  if (n === 0) return rest;
  const line = cart.find((l) => l.productId === book.id);
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 10 ||
    (!book.inStock && n > (line?.quantity ?? 0))
  )
    return cart;
  const next = { productId: book.id, quantity: n };
  return line ? cart.map((l) => (l === line ? next : l)) : [...cart, next];
}
export function summarize(cart: CartLine[], books: Book[]) {
  const rows = cart.map((line) => ({
    ...line,
    book: books.find((b) => b.id === line.productId),
  }));
  const count = rows.reduce((s, l) => s + l.quantity, 0);
  const total = rows.reduce((s, l) => s + (l.book?.price ?? 0) * l.quantity, 0);
  const original = rows.reduce(
    (s, l) => s + (l.book?.oldPrice ?? l.book?.price ?? 0) * l.quantity,
    0,
  );
  return {
    rows,
    count,
    total,
    original,
    savings: original - total,
    ready: rows.length > 0 && rows.every((l) => l.book?.inStock),
  };
}
export type Summary = ReturnType<typeof summarize>;
export function createOrder(
  summary: Summary,
  customer: Customer,
  id: string,
  date: string,
): Order {
  if (!summary.ready) throw Error("Проверьте корзину");
  const items = summary.rows.map(({ book, quantity }) => {
    if (!book) throw Error("Книга отсутствует");
    return {
      title: book.title,
      author: book.author,
      unitPrice: book.price,
      quantity,
    };
  });
  return { items, customer: { ...customer }, id, date };
}
export function orderTotal(order: Order) {
  return order.items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
}
