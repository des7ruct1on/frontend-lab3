import { Link, useSearchParams, useParams } from "react-router-dom";
import { useShop } from "./shop";
import { search } from "./domain";
import { Buy, Cover, Price, Empty, useTitle } from "./ui";
export function Catalog() {
  useTitle("Каталог книг");
  const { books } = useShop();
  const [params, set] = useSearchParams();
  const results = search(books, params);
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (key === "genre") {
      if (next.getAll(key).includes(value)) next.delete(key, value);
      else next.append(key, value);
    } else if (value) next.set(key, value);
    else next.delete(key);
    set(next, { replace: ["q", "min", "max"].includes(key) });
  }
  const clear = (
    <button className="plain" onClick={() => set({})}>
      Сбросить фильтры
    </button>
  );
  return (
    <>
      <div className="heading">
        <h1>
          Каталог книг <sup>{results.length}</sup>
        </h1>
        <input
          className="search"
          type="search"
          aria-label="Поиск по названию или автору"
          placeholder="Название книги или автор"
          value={params.get("q") ?? ""}
          onChange={(e) => change("q", e.target.value)}
        />
        <select
          aria-label="Сортировка"
          value={params.get("sort") ?? ""}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="">По умолчанию</option>
          <option value="title">По названию</option>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
          <option value="rating">По рейтингу</option>
          <option value="year">По году выпуска</option>
        </select>
      </div>
      <div className="layout">
        <aside>
          <fieldset>
            <legend>Жанры</legend>
            {[...new Set(books.map((b) => b.genre))].map((g) => (
              <label key={g}>
                <input
                  type="checkbox"
                  checked={params.getAll("genre").includes(g)}
                  onChange={() => change("genre", g)}
                />
                {g}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Цена, ₽</legend>
            <div className="range">
              {["min", "max"].map((key, i) => (
                <input
                  key={key}
                  type="number"
                  min="0"
                  aria-label={i ? "Цена до" : "Цена от"}
                  placeholder={i ? "До" : "От"}
                  value={params.get(key) ?? ""}
                  onChange={(e) => change(key, e.target.value)}
                />
              ))}
            </div>
          </fieldset>
          <label>
            <input
              type="checkbox"
              checked={params.get("stock") === "1"}
              onChange={(e) => change("stock", e.target.checked ? "1" : "")}
            />
            Только в наличии
          </label>
          {clear}
        </aside>
        {!results.length ? (
          <div className="empty">
            <h2>Ничего не найдено</h2>
            {clear}
          </div>
        ) : (
          <div className="grid">
            {results.map((b) => (
              <article key={b.id}>
                <Link to={"/product/" + b.id + paramsToQuery(params)}>
                  <Cover book={b} />
                  <h2>{b.title}</h2>
                </Link>
                <p>{b.author}</p>
                <small>
                  ★ {b.rating.toFixed(1)} · {b.year}
                </small>
                <Price book={b} />
                <Buy book={b} />
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
function paramsToQuery(params: URLSearchParams) {
  return params.size ? "?" + params.toString() : "";
}
export function Product() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const b = useShop().books.find((b) => b.id === id);
  useTitle(b?.title ?? "Товар не найден");
  if (!b) return <Empty title="Товар не найден" />;
  return (
    <>
      <Link to={"/" + paramsToQuery(params)}>← В каталог</Link>
      <section className="product">
        <Cover book={b} />
        <div>
          <small>
            {b.genre} · ★ {b.rating.toFixed(1)}
          </small>
          <h1>{b.title}</h1>
          <h2>{b.author}</h2>
          <p>{b.description}</p>
          <p>
            {b.year} г. · {b.pages} стр. · Артикул {b.id}
          </p>
          <Price book={b} />
          <Buy key={id} book={b} detail />
        </div>
      </section>
    </>
  );
}
