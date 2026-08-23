import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="brand-icon">E</span>
            <span>EliteCart</span>
          </div>

          <p>
            A modern e-commerce platform designed for
            simple, secure and convenient online shopping.
          </p>
        </div>

        <div>
          <h4>Shop</h4>

          <Link to="/products">
            All Products
          </Link>

          <Link to="/products">
            Electronics
          </Link>

          <Link to="/products">
            Fashion
          </Link>
        </div>

        <div>
          <h4>Account</h4>

          <Link to="/login">
            Login
          </Link>

          <Link to="/register">
            Register
          </Link>

          <Link to="/orders">
            My Orders
          </Link>
        </div>

        <div>
          <h4>Support</h4>

          <p>Secure Payments</p>
          <p>Fast Delivery</p>
          <p>Easy Returns</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © 2026 EliteCart. All rights reserved.
        </p>

        <p>
          Built with React + Django REST Framework
        </p>
      </div>
    </footer>
  );
}

export default Footer;