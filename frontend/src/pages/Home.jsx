import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { getProducts } from "../api";

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await getProducts();

      if (Array.isArray(data)) {
        setProducts(data);
      } else if (Array.isArray(data.results)) {
        setProducts(data.results);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Product loading error:", err);
      setError("Unable to load products. Please make sure the Django backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="home-page">

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-badge">WELCOME TO OUR STORE</span>

          <h1>
            Shop Smart.
            <br />
            Shop Better.
          </h1>

          <p>
            Discover quality products at great prices with a simple,
            secure and professional shopping experience.
          </p>

          <button
            className="hero-button"
            onClick={() =>
              document
                .getElementById("products")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            Shop Now
          </button>
        </div>
      </section>

      <section className="products-section" id="products">
        <div className="section-heading">
          <span>OUR COLLECTION</span>
          <h2>Featured Products</h2>
          <p>Explore our latest products and find something you love.</p>
        </div>

        {loading && (
          <div className="status-message">
            Loading products...
          </div>
        )}

        {!loading && error && (
          <div className="status-message error-message">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="status-message">
            No products available yet.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </section>

    </main>
  );
}

export default Home;