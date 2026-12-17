/** @format */

import { useState } from "react";
import api from "./api";

export default function Login({ onLogin, onClose }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    try {
      const url = isNew ? "/auth/register" : "/auth/login";
      const res = await api.post(url, form);
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("user", JSON.stringify(res.data));
      onLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        display: "grid",
        placeItems: "center",
        zIndex: 10,
      }}>
      <div className="card" style={{ width: 360, background: "#17132b" }}>
        <h2 style={{ marginBottom: 16 }}>
          {isNew ? "Create Account" : "Welcome Back"}
        </h2>
        {isNew && <input name="name" placeholder="Name" onChange={change} />}
        <input name="email" placeholder="Email" onChange={change} />
        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={change}
        />
        {error && <p style={{ color: "#f87171" }}>{error}</p>}
        <button
          className={isNew ? "btn auth-btn register" : "btn auth-btn"}
          onClick={submit}>
          {isNew ? "Register" : "Login"}
        </button>
        <p style={{ marginTop: 18 }}>
          {isNew ? "Have an account? " : "New here? "}
          <button
            className="switch-link"
            style={{ color: isNew ? "#fbbf24" : "#34d399" }}
            onClick={() => {
              setIsNew(!isNew);
              setError("");
            }}>
            {isNew ? "Login" : "Register"}
          </button>
        </p>
        <p style={{ marginTop: 10, cursor: "pointer" }} onClick={onClose}>
          ✖ Close
        </p>
      </div>
    </div>
  );
}
