import { useEffect, useState } from "react";
import { productsApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { cartApi } from "../api/client";

export const ProductsPage = () => {
  const { accessToken, user } = useAuth();
  const [products, setProducts] = useState<
    Array<{ id: number; name: string; description: string; price: string; stock: number; is_active: boolean }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productsApi.list(accessToken ?? null);
        setProducts(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    void fetchProducts();
  }, [accessToken]);

  const handleAddToCart = async (productId: number) => {
    if (!accessToken) {
      setError("You must be logged in to add to cart.");
      return;
    }
    setError(null);
    setInfo(null);
    try {
      await cartApi.add(accessToken, { product: productId, quantity: 1 });
      setInfo("Added to cart");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <div>Loading products...</div>;
  if (error) return <div className="text-sm text-red-600">Error: {error}</div>;

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Browse all available items in the store.</p>
        </div>
        {info && <p className="text-sm text-emerald-600">{info}</p>}
      </div>

      {products.length === 0 ? (
        <p className="text-sm text-slate-600">No products available yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map(p => (
            <article
              key={p.id}
              className="page-card flex flex-col gap-3 p-4"
            >
              <div className="h-32 rounded-lg bg-gradient-to-br from-slate-200 to-slate-100" />
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900">{p.name}</h2>
                  <span className="text-sm font-semibold text-indigo-600">${p.price}</span>
                </div>
                <p className="line-clamp-2 text-xs text-slate-500">{p.description}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-2 text-xs text-slate-500">
                <span>
                  Stock: <span className="font-medium text-slate-700">{p.stock}</span>
                </span>
                {user && (
                  <button
                    onClick={() => {
                      void handleAddToCart(p.id);
                    }}
                    disabled={p.stock <= 0}
                    className="btn-primary text-xs disabled:bg-slate-300 disabled:text-slate-600"
                  >
                    {p.stock > 0 ? "Add to cart" : "Out of stock"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
