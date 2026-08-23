import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

function Orders() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setOrders(
      JSON.parse(
        localStorage.getItem("orders") || "[]"
      )
    );
  }, []);

  if (orders.length === 0) {
    return (
      <section className="section">
        <div className="empty-state">
          <div>📦</div>

          <h1>No orders yet</h1>

          <p>
            Your completed orders will appear here.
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
            ACCOUNT
          </span>

          <h1>My Orders</h1>

          <p>
            Track and review your recent orders.
          </p>
        </div>
      </div>

      <div className="orders-list">
        {orders.map((order) => (
          <article
            className="order-card"
            key={order.id}
          >
            <div className="order-header">
              <div>
                <span>Order ID</span>

                <strong>{order.id}</strong>
              </div>

              <div>
                <span>Date</span>

                <strong>{order.date}</strong>
              </div>

              <span className="order-status">
                ✓ {order.status}
              </span>
            </div>

            <div className="order-products">
              {order.items.map((item) => (
                <div
                  className="order-product"
                  key={item.id}
                >
                  <div className="order-product-image">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    ) : (
                      "🛍️"
                    )}
                  </div>

                  <div>
                    <strong>
                      {item.name}
                    </strong>

                    <p>
                      Quantity: {item.quantity}
                    </p>
                  </div>

                  <strong>
                    ₹
                    {(
                      item.price *
                      item.quantity
                    ).toLocaleString()}
                  </strong>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <span>
                Payment:{" "}
                {order.customer.payment}
              </span>

              <strong>
                Total: ₹
                {order.total.toLocaleString()}
              </strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Orders;