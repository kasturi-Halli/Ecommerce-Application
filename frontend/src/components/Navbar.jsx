import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [search, setSearch] = useState("");

  const updateCartCount = () => {
    const cart = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    const count = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );

    setCartCount(count);
  };

  useEffect(() => {
    updateCartCount();

    window.addEventListener(
      "cartUpdated",
      updateCartCount
    );

    return () => {
      window.removeEventListener(
        "cartUpdated",
        updateCartCount
      );
    };
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();

    if (search.trim()) {
      navigate(
        `/products?search=${encodeURIComponent(
          search.trim()
        )}`
      );

      setSearch("");
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">E</span>
          <span>EliteCart</span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/products"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Shop
          </NavLink>

          <NavLink
            to="/orders"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Orders
          </NavLink>
        </nav>

        <form
          className="search-box"
          onSubmit={handleSearch}
        >
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </form>

        <div className="nav-actions">
          <Link to="/cart" className="cart-button">
            🛒
            <span>Cart</span>

            {cartCount > 0 && (
              <strong>{cartCount}</strong>
            )}
          </Link>

          <Link to="/profile" className="profile-button">
            ◯
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Navbar;