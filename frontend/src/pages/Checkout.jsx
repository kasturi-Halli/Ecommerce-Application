import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

function Checkout() {
  const navigate = useNavigate();

  const cart = JSON.parse(
    localStorage.getItem("cart") || "[]"
  );

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    payment: "Cash on Delivery",
  });

  const subtotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  const delivery =
    subtotal >= 999 || subtotal === 0
      ? 0
      : 99;

  const total = subtotal + delivery;

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]:
        event.target.value,
    });
  };

  const placeOrder = (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      navigate("/products");
      return;
    }

    const order = {
      id: `ORD-${Date.now()}`,
      date: new Date().toLocaleDateString(
        "en-IN"
      ),
      status: "Confirmed",
      items: cart,
      subtotal,
      delivery,
      total,
      customer: form,
    };

    const orders = JSON.parse(
      localStorage.getItem("orders") || "[]"
    );

    orders.unshift(order);

    localStorage.setItem(
      "orders",
      JSON.stringify(orders)
    );

    localStorage.removeItem("cart");

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    alert(
      `Order placed successfully!\nOrder ID: ${order.id}`
    );

    navigate("/orders");
  };

  if (cart.length === 0) {
    return (
      <section className="section">
        <div className="empty-state">
          <h2>Your cart is empty</h2>

          <Link
            to="/products"
            className="primary-button"
          >
            Shop Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="page-header">
        <div>
          <span className="section-label">
            CHECKOUT
          </span>

          <h1>Complete Your Order</h1>

          <p>
            Enter your delivery details and
            choose your payment method.
          </p>
        </div>
      </div>

      <div className="checkout-layout">
        <form
          className="checkout-form"
          onSubmit={placeOrder}
        >
          <div className="checkout-card">
            <h2>Delivery Information</h2>

            <div className="form-grid">
              <div className="form-group">
                <label>Full Name</label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your name"
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-group">
                <label>PIN Code</label>

                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  required
                  placeholder="Enter PIN code"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Address</label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                placeholder="House number, street and area"
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>City</label>

                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>State</label>

                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="checkout-card">
            <h2>Payment Method</h2>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="Cash on Delivery"
                checked={
                  form.payment ===
                  "Cash on Delivery"
                }
                onChange={handleChange}
              />

              <span>
                <strong>
                  Cash on Delivery
                </strong>

                <small>
                  Pay when your order arrives
                </small>
              </span>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="payment"
                value="Online Payment"
                checked={
                  form.payment ===
                  "Online Payment"
                }
                onChange={handleChange}
              />

              <span>
                <strong>
                  Online Payment
                </strong>

                <small>
                  Secure online payment
                </small>
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="primary-button place-order-button"
          >
            Place Order →
          </button>
        </form>

        <aside className="order-summary checkout-summary">
          <h2>Your Order</h2>

          {cart.map((item) => (
            <div
              className="checkout-item"
              key={item.id}
            >
              <span>
                {item.name} × {item.quantity}
              </span>

              <strong>
                ₹
                {(
                  item.price *
                  item.quantity
                ).toLocaleString()}
              </strong>
            </div>
          ))}

          <div className="summary-divider" />

          <div className="summary-row">
            <span>Subtotal</span>
            <strong>
              ₹{subtotal.toLocaleString()}
            </strong>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <strong>
              {delivery === 0
                ? "FREE"
                : `₹${delivery}`}
            </strong>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <strong>
              ₹{total.toLocaleString()}
            </strong>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;