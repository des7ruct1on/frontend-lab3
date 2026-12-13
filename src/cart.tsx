import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { customerSchema } from "./domain";
import { useShop } from "./shop";
import { Step, Empty, rub, useTitle } from "./ui";
function Totals() {
  const { count, original, savings, total } = useShop().summary;
  return (
    <section className="panel">
      <h2>Итого · {count} шт.</h2>
      <p>Без скидки: {rub(original)}</p>
      <p>Скидка: {rub(savings)}</p>
      <strong>К оплате: {rub(total)}</strong>
    </section>
  );
}
export function Cart() {
  useTitle("Корзина");
  const { summary, remove, setQuantity } = useShop();
  if (!summary.count) return <Empty title="Корзина пуста" />;
  return (
    <>
      <h1>Корзина</h1>
      <div className="split">
        <div>
          {summary.rows.map(({ productId, book: b, quantity }) => (
            <section className="panel line" key={productId}>
              <div>
                <h2>{b?.title ?? "Книга удалена из каталога"}</h2>
                <p>{b?.author}</p>
                {b && rub(b.price) + " / шт."}
                {!b?.inStock && (
                  <p className="error">
                    Нет в наличии. Удалите для оформления.
                  </p>
                )}
              </div>
              {b && (
                <>
                  <Step
                    value={quantity}
                    max={b.inStock ? 10 : quantity}
                    onChange={(n) => setQuantity(b, n)}
                  />
                  <b>{rub(b.price * quantity)}</b>
                </>
              )}
              <button className="plain" onClick={() => remove(productId)}>
                Удалить
              </button>
            </section>
          ))}
        </div>
        <div>
          <Totals />
          {summary.ready ? (
            <Link className="button" to="/checkout">
              Оформить заказ
            </Link>
          ) : (
            <button disabled>Оформить заказ</button>
          )}
        </div>
      </div>
    </>
  );
}
export function Checkout() {
  useTitle("Оформление заказа");
  const { summary, place } = useShop();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = customerSchema.safeParse(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((i) => [i.path[0], i.message]),
        ),
      );
      return;
    }
    const id = place(result.data);
    if (id) navigate("/order/" + id, { replace: true });
  }
  function field(name: string, label: string, type = "text") {
    const props = {
      name,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name] ? name + "Error" : undefined,
    };
    return (
      <label>
        {label}
        {type === "textarea" ? (
          <textarea {...props} />
        ) : (
          <input type={type} {...props} />
        )}
        {errors[name] && (
          <span role="alert" className="error" id={name + "Error"}>
            {errors[name]}
          </span>
        )}
      </label>
    );
  }
  return (
    <>
      <h1>Оформление заказа</h1>
      <div className="split">
        <form className="panel" noValidate onSubmit={submit}>
          {field("name", "Имя")}
          {field("email", "Email", "email")}
          {field("phone", "Телефон", "tel")}
          <label>
            Способ получения
            <select
              name="method"
              value={delivery ? "delivery" : "pickup"}
              onChange={(e) => setDelivery(e.target.value === "delivery")}
            >
              <option value="pickup">Самовывоз</option>
              <option value="delivery">Доставка</option>
            </select>
          </label>
          {delivery && (
            <>
              {field("city", "Город")}
              {field("address", "Адрес")}
            </>
          )}
          {field("comment", "Комментарий (необязательно)", "textarea")}
          {!summary.ready && <Link to="/cart">Проверьте корзину</Link>}
          <button disabled={!summary.ready}>Подтвердить заказ</button>
        </form>
        <Totals />
      </div>
    </>
  );
}
