import { useEffect, useState } from "react";
import {
  Link,
  useParams,
} from "react-router-dom";

import { getProduct } from "../api";

function ProductDetails() {
  const { slug } = useParams();

  const [product, setProduct] =
    useState(null);

  const [quantity, setQuantity] =
    useState(1);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    getProduct(slug)
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  const addToCart = () => {
    const cart = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    const existing = cart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        slug: product.slug,
        quantity,
      });
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    alert("Product added to cart");
  };

  if (loading) {
    return (
      <div className="loading page-loading">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state page-loading">
        <h3>Product not found</h3>
        <Link to="/products">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <section className="section">
      <Link
        to="/products"
        className="back-link"
      >
        ← Back to Products
      </Link>

      <div className="product-detail">
        <div className="detail-image">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
            />
          ) : (
            <div className="detail-placeholder">
              🛍️
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="product-category">
            {product.category?.name ||
              "General"}
          </span>

          <h1>{product.name}</h1>

          <div className="detail-rating">
            ★★★★★
            <span>
              4.8 (120 customer reviews)
            </span>
          </div>

          <div className="detail-price">
            ₹
            {Number(
              product.price
            ).toLocaleString()}

            {product.original_price && (
              <del>
                ₹
                {Number(
                  product.original_price
                ).toLocaleString()}
              </del>
            )}
          </div>

          {product.discount_percentage > 0 && (
            <span className="save-badge">
              Save {product.discount_percentage}%
            </span>
          )}

          <p className="detail-description">
            {product.description}
          </p>

          <div className="stock-status">
            <span>●</span>

            {product.stock > 0
              ? `${product.stock} items available`
              : "Out of stock"}
          </div>

          <div className="purchase-row">
            <div className="quantity-control">
              <button
                onClick={() =>
                  setQuantity(
                    Math.max(1, quantity - 1)
                  )
                }
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                onClick={() =>
                  setQuantity(
                    Math.min(
                      product.stock || 99,
                      quantity + 1
                    )
                  )
                }
              >
                +
              </button>
            </div>

            <button
              className="primary-button add-cart-large"
              onClick={addToCart}
              disabled={product.stock === 0}
            >
              🛒 Add to Cart
            </button>
          </div>

          <div className="detail-benefits">
            <div>
              <span>🚚</span>
              <div>
                <strong>Free Delivery</strong>
                <p>On orders above ₹999</p>
              </div>
            </div>

            <div>
              <span>↩️</span>
              <div>
                <strong>Easy Returns</strong>
                <p>7-day return policy</p>
              </div>
            </div>

            <div>
              <span>🔒</span>
              <div>
                <strong>Secure Payment</strong>
                <p>100% secure checkout</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;