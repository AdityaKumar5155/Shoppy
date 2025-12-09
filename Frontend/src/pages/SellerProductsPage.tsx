import { FormEvent, useEffect, useState } from "react";
import { productsApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export const SellerProductsPage = () => {
  const { accessToken, user } = useAuth();
  const [products, setProducts] = useState<
    Array<{ id: number; name: string; description: string; price: string; stock: number; is_active: boolean }>
  >([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!accessToken) return;
    try {
      const data = await productsApi.list(accessToken);
      setProducts(data);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    void load();
  }, [accessToken]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setError(null);
    try {
      await productsApi.create(accessToken, {
        name,
        description,
        price,
        stock,
      });
      setName("");
      setDescription("");
      setPrice("");
      setStock(0);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (!user || user.role !== "seller") {
    return <div className="text-sm text-slate-600">Only sellers can manage products.</div>;
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="page-title">Seller products</h1>
        <p className="page-subtitle">Create and manage the items you list in the store.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="page-card">
          <h2 className="text-sm font-semibold text-slate-900">Create product</h2>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            <div>
              <label className="form-label">Name</label>
              <input
                className="input"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Description</label>
              <input
                className="input"
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Price</label>
                <input
                  className="input"
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">Stock</label>
                <input
                  className="input"
                  type="number"
                  value={stock}
                  onChange={e => setStock(Number(e.target.value))}
                />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full">
              Create product
            </button>
          </form>
        </div>

        <div className="page-card">
          <h2 className="text-sm font-semibold text-slate-900">All products</h2>
          {products.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No products created yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-200 text-sm">
              {products.map(p => (
                <li key={p.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      ${p.price} · Stock {p.stock}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};
