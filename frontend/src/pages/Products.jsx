import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import {
  getCategories,
  getProducts,
} from "../api";

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams, setSearchParams] =
    useSearchParams();

  const search = searchParams.get("search") || "";
  const category =
    searchParams.get("category") || "";

  useEffect(() => {
    Promise.all([
      getProducts(),
      getCategories(),
    ])
      .then(([productData, categoryData]) => {
        setProducts(productData);
        setCategories(categoryData);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredProducts = products.filter(
    (product) => {
      const matchesSearch =
        !search ||
        product.name
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        !category ||
        product.category?.slug === category;

      return (
        matchesSearch && matchesCategory
      );
    }
  );

  const selectCategory = (value) => {
    if (value) {
      setSearchParams({
        category: value,
      });
    } else {
      setSearchParams({});
    }
  };

  return (
    <section className="section products-page">
      <div className="page-header">
        <div>
          <span className="section-label">
            SHOP
          </span>

          <h1>All Products</h1>

          <p>
            Discover our complete collection of
            quality products.
          </p>
        </div>
      </div>

      <div className="shop-toolbar">
        <div className="category-filters">
          <button
            className={
              !category
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => selectCategory("")}
          >
            All
          </button>

          {categories.map((item) => (
            <button
              key={item.id}
              className={
                category === item.slug
                  ? "filter-button active"
                  : "filter-button"
              }
              onClick={() =>
                selectCategory(item.slug)
              }
            >
              {item.name}
            </button>
          ))}
        </div>

        <span className="result-count">
          {filteredProducts.length} products
        </span>
      </div>

      {loading ? (
        <div className="loading">
          Loading products...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state">
          <div>🔍</div>
          <h3>No products found</h3>
          <p>
            Try another search or category.
          </p>
        </div>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Products;