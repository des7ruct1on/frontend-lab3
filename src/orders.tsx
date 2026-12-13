import { Link, useParams } from "react-router-dom";
import { orderTotal } from "./domain";
import { useShop } from "./shop";
import { Empty, rub, useTitle } from "./ui";
const date = (iso: string) => new Date(iso).toLocaleString("ru-RU");
export function History() {
  useTitle("История заказов");
  const { orders } = useShop();
  if (!orders.length) return <Empty title="Заказов пока нет" />;
  return (
    <>
      <h1>История заказов</h1>
      {orders.map((o) => (
        <Link className="panel line" key={o.id} to={"/order/" + o.id}>
          <strong>Заказ №{o.id}</strong>
          {date(o.date)}
          <span>Позиций: {o.items.length}</span>
          <b>{rub(orderTotal(o))} →</b>
        </Link>
      ))}
    </>
  );
}
export function OrderPage() {
  const { id } = useParams();
  const order = useShop().orders.find((o) => o.id === id);
  useTitle(order ? "Заказ №" + id : "Заказ не найден");
  if (!order) return <Empty title="Заказ не найден" history />;
  const c = order.customer;
  return (
    <>
      <Link to="/orders">← История заказов</Link>
      <h1>Заказ №{id}</h1>
      <p>{date(order.date)}</p>
      <div className="split">
        <section>
          {order.items.map((item, i) => (
            <div className="panel" key={i}>
              <h2>{item.title}</h2>
              <p>{item.author}</p>
              {rub(item.unitPrice)} × {item.quantity} ={" "}
              {rub(item.unitPrice * item.quantity)}
            </div>
          ))}
          <h2>Итого: {rub(orderTotal(order))}</h2>
        </section>
        <section className="panel">
          <h2>{c.name}</h2>
          <p>{c.email}</p>
          <p>{c.phone}</p>
          <strong>{c.method === "pickup" ? "Самовывоз" : "Доставка"}</strong>
          {c.method === "delivery" && (
            <p>
              {c.city}, {c.address}
            </p>
          )}
          {c.comment && <p>{c.comment}</p>}
        </section>
      </div>
    </>
  );
}
