import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/client";

export const SellerRegisterPage = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const res = await authApi.registerSeller({
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        phone,
      });
      setMessage(res.message);
      // After successful seller registration, redirect to seller login
      navigate("/seller/login");
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <section className="flex justify-center">
      <div className="page-card w-full max-w-md">
        <h1 className="page-title">Seller registration</h1>
        <p className="page-subtitle">Sign up to list and manage products.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="form-label">First name</label>
            <input
              className="input"
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Last name</label>
            <input
              className="input"
              value={lastName}
              onChange={e => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Email</label>
            <input
              className="input"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Phone</label>
            <input
              className="input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Register
          </button>
        </form>

        {message && <p className="mt-3 text-sm text-emerald-600">{message}</p>}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    </section>
  );
};
