import { useEffect, useState } from "react";
import { ordersApi } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export const OrdersPage = () => {
  const { accessToken } = useAuth();
  const [orders, setOrders] = useState<
    Array<{
      id: number;
      status: string;
      total_amount: string;
      items: Array<{ id: number; product: number; product_name: string; quantity: number; unit_price: string }>;
    }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!accessToken) return;
      try {
        const data = await ordersApi.list(accessToken);
        setOrders(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [accessToken]);

  if (loading) return <div>Loading orders...</div>;
  if (error) return <div className="text-sm text-red-600">Error: {error}</div>;

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="page-title">Your orders</h1>
          <p className="page-subtitle">Track your previous purchases and their status.</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <p className="text-sm text-slate-600">You have not placed any orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <article key={order.id} className="page-card space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="font-medium text-slate-900">Order #{order.id}</div>
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  {order.status}
                </div>
              </div>
              <div className="text-sm text-slate-700">
                Total: <span className="font-semibold text-indigo-600">${order.total_amount}</span>
              </div>
              <ul className="mt-2 divide-y divide-slate-200 text-sm">
                {order.items.map(item => (
                  <li key={item.id} className="flex items-center justify-between py-2">
                    <span className="text-slate-800">
                      {item.product_name} × {item.quantity}
                    </span>
                    <span className="text-slate-600 text-xs">${item.unit_price} each</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
