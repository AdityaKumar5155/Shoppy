export const HomePage = () => {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-2">
      <div className="space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Welcome to <span className="text-indigo-600">Shoppy</span>
        </h1>
        <p className="max-w-xl text-sm text-slate-600 sm:text-base">
          Browse products, add them to your cart, and place orders with a clean,
          modern shopping experience. Sellers can manage their catalog from the
          same dashboard.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <a href="/products" className="btn-primary">
            Start shopping
          </a>
          <a href="/seller/login" className="btn-outline">
            Seller dashboard
          </a>
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="page-card shadow-lg">
          <div className="mb-4 flex items-center justify-between text-sm font-medium text-slate-700">
            <span>Featured picks</span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
              Live demo
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg bg-slate-50 p-4">
              <div className="h-24 rounded-md bg-gradient-to-br from-indigo-500/70 to-sky-400/60" />
              <p className="text-sm font-medium text-slate-900">Clean product cards</p>
              <p className="text-xs text-slate-500">Optimized for browsing and quick add-to-cart.</p>
            </div>
            <div className="space-y-2 rounded-lg bg-slate-50 p-4">
              <div className="h-24 rounded-md bg-gradient-to-br from-amber-400/70 to-pink-500/60" />
              <p className="text-sm font-medium text-slate-900">Unified dashboard</p>
              <p className="text-xs text-slate-500">Customers and sellers share a consistent design.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
