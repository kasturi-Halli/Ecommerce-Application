import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);

  const loadCart = () => {
    setCart(
      JSON.parse(
        localStorage.getItem("cart") || "[]"
      )
    );
  };

  useEffect(() => {
    loadCart();
  }, []);

  const saveCart = (updatedCart) => {
    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(
      new Event("cartUpdated")
    );
  };

  const updateQuantity = (id, amount) => {
    const updated = cart.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          quantity: Math.max(
            1,
            item.quantity + amount
          ),
        };
      }

      return item;
    });

    saveCart(updated);
  };

  const removeItem = (id) => {
    saveCart(
      cart.filter((item) => item.id !== id)
    );
  };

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

  if (cart.length === 0) {
    return (
      <section className="section empty-cart">
        <div className="empty-state">
          <div className="empty-cart-icon">
            🛒
          </div>

          <h1>Your cart is empty</h1>

          <p>
            Looks like you haven't added anything
            to your cart yet.
          </p>

          <Link
            to="/products"
            className="primary-button"
          >
            Start Shopping →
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
            SHOPPING CART
          </span>

          <h1>Your Cart</h1>

          <p>
            Review your items before checkout.
          </p>
        </div>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div
              className="cart-item"
              key={item.id}
            >
              <div className="cart-item-image">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                  />
                ) : (
                  <span>🛍️</span>
                )}
              </div>

              <div className="cart-item-info">
                <h3>{item.name}</h3>

                <p>
                  ₹
                  {item.price.toLocaleString()}
                </p>

                <div className="cart-item-actions">
                  <div className="quantity-control">
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          -1
                        )
                      }
                    >
                      −
                    </button>

                    <span>
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          1
                        )
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-button"
                    onClick={() =>
                      removeItem(item.id)
                    }
                  >
                    Remove
                  </button>
                </div>
              </div>

              <strong className="cart-item-total">
                ₹
                {(
                  item.price *
                  item.quantity
                ).toLocaleString()}
              </strong>
            </div>
          ))}
        </div>

        <aside className="order-summary">
          <h2>Order Summary</h2>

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

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Total</span>
            <strong>
              ₹{total.toLocaleString()}
            </strong>
          </div>

          <button
            className="primary-button checkout-button"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout →
          </button>

          <Link
            to="/products"
            className="continue-shopping"
          >
            ← Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default Cart;