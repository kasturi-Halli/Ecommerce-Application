import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const addToCart = () => {
    const cart = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    const existing = cart.find(
      (item) => item.id === product.id
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        slug: product.slug,
        quantity: 1,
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

  return (
    <article className="product-card">
      <Link
        to={`/products/${product.slug}`}
        className="product-image-container"
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
          />
        ) : (
          <div className="product-placeholder">
            🛍️
          </div>
        )}

        {product.discount_percentage > 0 && (
          <span className="discount-badge">
            -{product.discount_percentage}%
          </span>
        )}
      </Link>

      <div className="product-card-content">
        <p className="product-category">
          {product.category?.name ||
            "General"}
        </p>

        <Link
          to={`/products/${product.slug}`}
          className="product-name"
        >
          {product.name}
        </Link>

        <div className="rating">
          ★★★★★
          <span>4.8</span>
        </div>

        <div className="product-price-row">
          <div>
            <span className="product-price">
              ₹{Number(product.price).toLocaleString()}
            </span>

            {product.original_price && (
              <span className="original-price">
                ₹
                {Number(
                  product.original_price
                ).toLocaleString()}
              </span>
            )}
          </div>

          <button
            className="add-cart-small"
            onClick={addToCart}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;