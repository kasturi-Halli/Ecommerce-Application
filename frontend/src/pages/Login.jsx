import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    localStorage.setItem(
      "user",
      JSON.stringify({
        email,
        name: email.split("@")[0],
      })
    );

    alert("Login successful");

    navigate("/profile");
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="brand-icon">E</span>
          <span>EliteCart</span>
        </div>

        <h1>Welcome back</h1>

        <p>
          Sign in to continue shopping.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              required
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="primary-button auth-button"
          >
            Sign In →
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">
            Create one
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Login;