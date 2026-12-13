import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { discount, type Book } from "./domain";
import { useShop } from "./shop";
export const rub = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title + " — Переплёт";
  }, [title]);
}
export function Empty({
  title,
  history = false,
}: {
  title: string;
  history?: boolean;
}) {
  return (
    <section className="empty">
      <h1>{title}</h1>
      <Link to={history ? "/orders" : "/"}>
        {history ? "К истории заказов" : "В каталог"} →
      </Link>
    </section>
  );
}
export function Cover({ book: b }: { book: Book }) {
  return (
    <div className={"cover color" + (Number(b.id) % 6)} aria-hidden="true">
      <div>
        <small>{b.author}</small>
        <strong>{b.title}</strong>
        <i />
      </div>
    </div>
  );
}
export function Price({ book: b }: { book: Book }) {
  return (
    <div className="price">
      {rub(b.price)}{" "}
      {b.oldPrice && (
        <>
          <del>{rub(b.oldPrice)}</del> <small>−{discount(b)}%</small>
        </>
      )}
    </div>
  );
}
export function Step({
  value,
  onChange,
  max = 10,
}: {
  value: number;
  onChange: (n: number) => void;
  max?: number;
}) {
  return (
    <div className="step">
      <button
        aria-label="Уменьшить количество"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      {value}
      <button
        aria-label="Увеличить количество"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
export function Buy({
  book,
  detail = false,
}: {
  book: Book;
  detail?: boolean;
}) {
  const { summary, setQuantity } = useShop();
  const [n, setN] = useState(1);
  const count =
    summary.rows.find((l) => l.productId === book.id)?.quantity ?? 0;
  if (!book.inStock) return <b className="error">Нет в наличии</b>;
  if (count === 10) return <Link to="/cart">В корзине 10 шт. →</Link>;
  const value = Math.min(n, 10 - count);
  return (
    <div className="flex">
      {detail && <Step value={value} max={10 - count} onChange={setN} />}
      <button
        onClick={() => {
          setQuantity(book, count + value);
          setN(1);
        }}
      >
        {count ? "Добавить ещё · " + count + " в корзине" : "В корзину"}
      </button>
    </div>
  );
}
