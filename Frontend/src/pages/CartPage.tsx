import { useEffect, useState } from "react";
import { cartApi, productsApi, ordersApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export const CartPage = () => {
  const { accessToken } = useAuth();
  const [items, setItems] = useState<Array<{ id: number; product: number; quantity: number }>>([]);
  const [productsMap, setProductsMap] = useState<Record<number, { name: string; price: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!accessToken) return;
      try {
        const cartItems = await cartApi.list(accessToken);
        setItems(cartItems);
        const products = await productsApi.list(accessToken);
        const map: Record<number, { name: string; price: string }> = {};
        products.forEach(p => {
          map[p.id] = { name: p.name, price: p.price };
        });
        setProductsMap(map);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [accessToken]);

  const handleCheckout = async () => {
    if (!accessToken) return;
    setError(null);
    setMessage(null);
    try {
      await ordersApi.checkout(accessToken);
      setMessage("Order created and cart cleared.");
      setItems([]);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const total = items.reduce((sum, item) => {
    const product = productsMap[item.product];
    const price = product ? Number(product.price) || 0 : 0;
    return sum + price * item.quantity;
  }, 0);

  if (loading) return <div>Loading cart...</div>;

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="page-title">Your cart</h1>
          <p className="page-subtitle">Review items before placing your order.</p>
        </div>
        {items.length > 0 && (
          <div className="text-sm text-slate-700">
            Estimated total: <span className="font-semibold text-indigo-600">${total.toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="page-card space-y-3">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-emerald-600">{message}</p>}

        {items.length === 0 ? (
          <p className="text-sm text-slate-600">Your cart is currently empty.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {items.map(item => {
              const product = productsMap[item.product];
              const price = product ? Number(product.price) || 0 : 0;
              const lineTotal = price * item.quantity;
              return (
                <li key={item.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">
                      {product ? product.name : `Product ${item.product}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty {item.quantity} · ${price.toFixed(2)} each
                    </p>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    ${lineTotal.toFixed(2)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {items.length > 0 && (
          <div className="flex justify-end pt-2">
            <button
              onClick={() => {
                void handleCheckout();
              }}
              className="btn-primary"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
