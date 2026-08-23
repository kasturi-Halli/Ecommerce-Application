import { useEffect, useState } from "react";
import "./index.css";

const API = "http://127.0.0.1:8000/api/products/";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    const savedCart = localStorage.getItem("shopease_cart");

    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        setCart([]);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "shopease_cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  async function loadProducts() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load products");
      }

      const data = await response.json();

      if (Array.isArray(data)) {
        setProducts(data);
      } else if (
        data &&
        Array.isArray(data.results)
      ) {
        setProducts(data.results);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Product loading error:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  function getName(product) {
    return (
      product.name ||
      product.title ||
      product.product_name ||
      "Product"
    );
  }

  function getPrice(product) {
    return Number(product.price || 0);
  }

  function getDescription(product) {
    return (
      product.description ||
      "Premium quality product from ShopEase."
    );
  }

  function getImage(product) {
    const image =
      product.image ||
      product.image_url ||
      product.photo ||
      product.product_image;

    if (!image) {
      return null;
    }

    if (image.startsWith("http")) {
      return image;
    }

    return "http://127.0.0.1:8000" + image;
  }

  function addToCart(product) {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          ...product,
          quantity: 1,
        },
      ]);
    }

    setCartOpen(true);
  }

  function increaseQuantity(id) {
    setCart(
      cart.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  }

  function decreaseQuantity(id) {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart(
      cart.filter((item) => item.id !== id)
    );
  }

  function handleCustomerChange(event) {
    const { name, value } = event.target;

    setCustomer({
      ...customer,
      [name]: value,
    });
  }

  function openCheckout() {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setCartOpen(false);
    setCheckoutOpen(true);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeCheckout() {
    setCheckoutOpen(false);
  }

  function placeOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (
      !customer.fullName ||
      !customer.email ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state ||
      !customer.pincode
    ) {
      alert(
        "Please complete all delivery details."
      );
      return;
    }

    const order = {
      orderId:
        "SE" +
        Date.now().toString().slice(-8),
      customer,
      items: cart,
      subtotal,
      shipping,
      total,
      createdAt:
        new Date().toISOString(),
      paymentStatus: "Pending",
    };

    const existingOrders =
      JSON.parse(
        localStorage.getItem(
          "shopease_orders"
        ) || "[]"
      );

    localStorage.setItem(
      "shopease_orders",
      JSON.stringify([
        order,
        ...existingOrders,
      ])
    );

    setCart([]);
    setCheckoutOpen(false);
    setOrderSuccess(true);

    setCustomer({
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function continueShopping() {
    setOrderSuccess(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const filteredProducts = products.filter(
    (product) =>
      getName(product)
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  const cartCount = cart.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      getPrice(item) * item.quantity,
    0
  );

  const shipping =
    subtotal === 0
      ? 0
      : subtotal >= 1000
      ? 0
      : 80;

  const total = subtotal + shipping;

  return (
    <div className="app">

      {/* ================= NAVBAR ================= */}

      <header className="navbar">

        <div className="brand">
          <div className="brand-logo">
            S
          </div>

          <div>
            <h2>ShopEase</h2>
            <small>
              SMART SHOPPING
            </small>
          </div>
        </div>

        <nav className="navigation">
          <a href="#home">
            Home
          </a>

          <a href="#products">
            Products
          </a>

          <a href="#about">
            About
          </a>
        </nav>

        <div className="nav-right">

          <div className="search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />
          </div>

          <button
            className="cart-btn"
            onClick={() =>
              setCartOpen(true)
            }
          >
            🛍
            <span>Cart</span>
            <b>{cartCount}</b>
          </button>

        </div>

      </header>


      {/* ================= ORDER SUCCESS ================= */}

      {orderSuccess && (
        <section
          style={{
            minHeight: "calc(100vh - 82px)",
            background: "#f5f2e9",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "50px 20px",
          }}
        >

          <div
            style={{
              width: "100%",
              maxWidth: "650px",
              background: "#ffffff",
              padding: "55px 40px",
              textAlign: "center",
              border: "1px solid #dce0d9",
              boxShadow:
                "0 20px 60px rgba(20,35,28,0.10)",
            }}
          >

            <div
              style={{
                width: "70px",
                height: "70px",
                margin: "0 auto 25px",
                borderRadius: "50%",
                background: "#667d70",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                fontSize: "30px",
              }}
            >
              ✓
            </div>

            <p
              style={{
                color: "#c77745",
                fontSize: "9px",
                fontWeight: "800",
                letterSpacing: "3px",
              }}
            >
              ORDER CONFIRMED
            </p>

            <h1
              style={{
                fontFamily:
                  '"Playfair Display", serif',
                fontSize: "45px",
                color: "#17251f",
                marginTop: "12px",
              }}
            >
              Thank you for
              <br />
              your order.
            </h1>

            <p
              style={{
                color: "#68736e",
                fontSize: "13px",
                lineHeight: "1.8",
                marginTop: "20px",
              }}
            >
              Your order has been successfully
              placed. We have received your
              delivery information.
            </p>

            <div
              style={{
                marginTop: "25px",
                padding: "18px",
                background: "#f5f2e9",
                color: "#17251f",
                fontSize: "12px",
              }}
            >
              <strong>
                Order Status
              </strong>

              <br />

              <span
                style={{
                  color: "#c77745",
                }}
              >
                Order placed successfully
              </span>
            </div>

            <button
              onClick={continueShopping}
              style={{
                marginTop: "30px",
                width: "100%",
                height: "52px",
                border: "0",
                background: "#17251f",
                color: "#ffffff",
                fontSize: "11px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              CONTINUE SHOPPING →
            </button>

          </div>

        </section>
      )}


      {/* ================= CHECKOUT ================= */}

      {checkoutOpen && !orderSuccess && (

        <section
          style={{
            minHeight:
              "calc(100vh - 82px)",
            background: "#f5f2e9",
            padding: "60px 7%",
          }}
        >

          <div
            style={{
              maxWidth: "1150px",
              margin: "0 auto",
            }}
          >

            <button
              onClick={closeCheckout}
              style={{
                background: "transparent",
                border: "0",
                color: "#667d70",
                fontSize: "11px",
                fontWeight: "700",
                cursor: "pointer",
                marginBottom: "25px",
              }}
            >
              ← BACK TO SHOPPING
            </button>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "1.3fr 0.7fr",
                gap: "30px",
              }}
            >

              {/* DELIVERY FORM */}

              <div
                style={{
                  background: "#ffffff",
                  padding: "35px",
                  border:
                    "1px solid #dce0d9",
                }}
              >

                <p
                  style={{
                    color: "#c77745",
                    fontSize: "9px",
                    fontWeight: "800",
                    letterSpacing: "2px",
                  }}
                >
                  CHECKOUT
                </p>

                <h1
                  style={{
                    fontFamily:
                      '"Playfair Display", serif',
                    fontSize: "42px",
                    color: "#17251f",
                    marginTop: "8px",
                  }}
                >
                  Delivery
                  <br />
                  <em
                    style={{
                      color: "#667d70",
                    }}
                  >
                    information
                  </em>
                </h1>

                <form
                  onSubmit={placeOrder}
                  style={{
                    marginTop: "35px",
                  }}
                >

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "1fr 1fr",
                      gap: "18px",
                    }}
                  >

                    <div>
                      <label
                        style={
                          checkoutLabel
                        }
                      >
                        FULL NAME
                      </label>

                      <input
                        style={
                          checkoutInput
                        }
                        type="text"
                        name="fullName"
                        placeholder="Enter your name"
                        value={
                          customer.fullName
                        }
                        onChange={
                          handleCustomerChange
                        }
                      />
                    </div>

                    <div>
                      <label
                        style={
                          checkoutLabel
                        }
                      >
                        EMAIL
                      </label>

                      <input
                        style={
                          checkoutInput
                        }
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={
                          customer.email
                        }
                        onChange={
                          handleCustomerChange
                        }
                      />
                    </div>

                  </div>


                  <div
                    style={{
                      marginTop: "18px",
                    }}
                  >

                    <label
                      style={checkoutLabel}
                    >
                      PHONE NUMBER
                    </label>

                    <input
                      style={checkoutInput}
                      type="tel"
                      name="phone"
                      placeholder="10 digit mobile number"
                      value={
                        customer.phone
                      }
                      onChange={
                        handleCustomerChange
                      }
                    />

                  </div>


                  <div
                    style={{
                      marginTop: "18px",
                    }}
                  >

                    <label
                      style={checkoutLabel}
                    >
                      DELIVERY ADDRESS
                    </label>

                    <textarea
                      style={{
                        ...checkoutInput,
                        height: "100px",
                        resize: "vertical",
                        paddingTop: "14px",
                      }}
                      name="address"
                      placeholder="House number, street, area..."
                      value={
                        customer.address
                      }
                      onChange={
                        handleCustomerChange
                      }
                    />

                  </div>


                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "1fr 1fr 1fr",
                      gap: "18px",
                      marginTop: "18px",
                    }}
                  >

                    <div>
                      <label
                        style={
                          checkoutLabel
                        }
                      >
                        CITY
                      </label>

                      <input
                        style={
                          checkoutInput
                        }
                        type="text"
                        name="city"
                        placeholder="City"
                        value={
                          customer.city
                        }
                        onChange={
                          handleCustomerChange
                        }
                      />
                    </div>

                    <div>
                      <label
                        style={
                          checkoutLabel
                        }
                      >
                        STATE
                      </label>

                      <input
                        style={
                          checkoutInput
                        }
                        type="text"
                        name="state"
                        placeholder="State"
                        value={
                          customer.state
                        }
                        onChange={
                          handleCustomerChange
                        }
                      />
                    </div>

                    <div>
                      <label
                        style={
                          checkoutLabel
                        }
                      >
                        PINCODE
                      </label>

                      <input
                        style={
                          checkoutInput
                        }
                        type="text"
                        name="pincode"
                        placeholder="Pincode"
                        value={
                          customer.pincode
                        }
                        onChange={
                          handleCustomerChange
                        }
                      />
                    </div>

                  </div>


                  <button
                    type="submit"
                    style={{
                      width: "100%",
                      height: "55px",
                      marginTop: "30px",
                      border: "0",
                      background:
                        "#17251f",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "700",
                      cursor: "pointer",
                      letterSpacing: "0.5px",
                    }}
                  >
                    PLACE ORDER →
                  </button>

                </form>

              </div>


              {/* ORDER SUMMARY */}

              <div
                style={{
                  background: "#17251f",
                  color: "#ffffff",
                  padding: "35px",
                  height: "fit-content",
                }}
              >

                <p
                  style={{
                    color: "#d4b372",
                    fontSize: "9px",
                    letterSpacing: "2px",
                    fontWeight: "800",
                  }}
                >
                  YOUR ORDER
                </p>

                <h2
                  style={{
                    fontFamily:
                      '"Playfair Display", serif',
                    fontSize: "32px",
                    marginTop: "8px",
                  }}
                >
                  Summary
                </h2>

                <div
                  style={{
                    marginTop: "30px",
                  }}
                >

                  {cart.map((item) => (

                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        gap: "15px",
                        padding:
                          "14px 0",
                        borderBottom:
                          "1px solid #34443b",
                        fontSize: "10px",
                      }}
                    >

                      <div>

                        <strong>
                          {getName(item)}
                        </strong>

                        <div
                          style={{
                            color: "#aebbb3",
                            marginTop: "5px",
                          }}
                        >
                          Qty:{" "}
                          {item.quantity}
                        </div>

                      </div>

                      <strong>
                        ₹
                        {(
                          getPrice(item) *
                          item.quantity
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                    </div>

                  ))}

                </div>


                <div
                  style={{
                    marginTop: "25px",
                  }}
                >

                  <div
                    style={
                      summaryRow
                    }
                  >
                    <span>
                      Subtotal
                    </span>

                    <strong>
                      ₹
                      {subtotal.toLocaleString(
                        "en-IN"
                      )}
                    </strong>
                  </div>

                  <div
                    style={
                      summaryRow
                    }
                  >
                    <span>
                      Delivery
                    </span>

                    <strong>
                      {shipping === 0
                        ? "FREE"
                        : "₹" +
                          shipping}
                    </strong>
                  </div>

                  <div
                    style={{
                      ...summaryRow,
                      borderTop:
                        "1px solid #34443b",
                      marginTop: "12px",
                      paddingTop: "18px",
                      fontSize: "15px",
                    }}
                  >
                    <span>
                      Total
                    </span>

                    <strong>
                      ₹
                      {total.toLocaleString(
                        "en-IN"
                      )}
                    </strong>
                  </div>

                </div>


                <div
                  style={{
                    marginTop: "25px",
                    padding: "15px",
                    background:
                      "#22342c",
                    color: "#aebbb3",
                    fontSize: "9px",
                    lineHeight: "1.7",
                  }}
                >
                  🔒 Your order information
                  is securely handled by
                  ShopEase.
                </div>

              </div>

            </div>

          </div>

        </section>
      )}


      {/* ================= MAIN HOME ================= */}

      {!checkoutOpen &&
        !orderSuccess && (
          <>

            {/* HERO */}

            <section
              className="hero"
              id="home"
            >

              <div className="hero-content">

                <p className="small-title">
                  WELCOME TO SHOPEASE
                </p>

                <h1>
                  Shop smarter.
                  <br />
                  <em>
                    Live better.
                  </em>
                </h1>

                <p className="hero-description">
                  Discover quality products,
                  simple pricing and a
                  shopping experience
                  designed around you.
                </p>

                <a
                  href="#products"
                  className="shop-now"
                >
                  Explore Products
                  <span>→</span>
                </a>

              </div>

              <div className="hero-design">

                <div className="circle circle-one"></div>

                <div className="circle circle-two"></div>

                <div className="hero-card">
                  <span>SHOP</span>
                  <strong>EASE</strong>
                  <small>
                    QUALITY · STYLE · VALUE
                  </small>
                </div>

                <div className="floating-card">
                  <span>2026</span>
                  <strong>
                    NEW
                    <br />
                    COLLECTION
                  </strong>
                </div>

              </div>

            </section>


            {/* FEATURES */}

            <section className="features">

              <div>
                <strong>01</strong>
                <span>
                  Quality Products
                </span>
              </div>

              <div>
                <strong>02</strong>
                <span>
                  Secure Shopping
                </span>
              </div>

              <div>
                <strong>03</strong>
                <span>
                  Fast Delivery
                </span>
              </div>

              <div>
                <strong>04</strong>
                <span>
                  Easy Returns
                </span>
              </div>

            </section>


            {/* PRODUCTS */}

            <section
              className="products-section"
              id="products"
            >

              <div className="section-heading">

                <div>

                  <p className="small-title">
                    OUR COLLECTION
                  </p>

                  <h2>
                    Featured
                    <br />
                    <em>
                      Products
                    </em>
                  </h2>

                </div>

                <p>
                  Explore our carefully
                  selected collection of
                  products made to bring
                  quality and convenience
                  into everyday life.
                </p>

              </div>

              <div className="product-line"></div>

              {loading ? (

                <div className="loading">
                  Loading products...
                </div>

              ) : filteredProducts.length ===
                0 ? (

                <div className="empty-products">

                  <div>
                    <h3>
                      No products found
                    </h3>

                    <p>
                      Make sure your Django
                      backend is running and
                      products are available.
                    </p>
                  </div>

                </div>

              ) : (

                <div className="product-grid">

                  {filteredProducts.map(
                    (product, index) => {

                      const image =
                        getImage(product);

                      return (

                        <div
                          className="product-card"
                          key={
                            product.id ||
                            index
                          }
                        >

                          <div className="product-image">

                            <span className="number">
                              {String(
                                index + 1
                              ).padStart(
                                2,
                                "0"
                              )}
                            </span>

                            {image ? (

                              <img
                                src={image}
                                alt={getName(
                                  product
                                )}
                              />

                            ) : (

                              <div className="no-image">
                                <span>
                                  S
                                </span>
                              </div>

                            )}

                          </div>


                          <div className="product-info">

                            <small>
                              SHOPEASE
                              COLLECTION
                            </small>

                            <h3>
                              {getName(
                                product
                              )}
                            </h3>

                            <p>
                              {getDescription(
                                product
                              )}
                            </p>

                            <div className="product-footer">

                              <strong>
                                ₹
                                {getPrice(
                                  product
                                ).toLocaleString(
                                  "en-IN"
                                )}
                              </strong>

                              <button
                                onClick={() =>
                                  addToCart(
                                    product
                                  )
                                }
                              >
                                Add to Cart
                                <span>
                                  +
                                </span>
                              </button>

                            </div>

                          </div>

                        </div>

                      );
                    }
                  )}

                </div>

              )}

            </section>


            {/* ABOUT */}

            <section
              className="about"
              id="about"
            >

              <div className="about-design">

                <div className="big-s">
                  S
                </div>

                <span>
                  SHOPEASE
                </span>

              </div>

              <div className="about-content">

                <p className="small-title">
                  ABOUT SHOPEASE
                </p>

                <h2>
                  Simple shopping.
                  <br />
                  <em>
                    Better choices.
                  </em>
                </h2>

                <p>
                  ShopEase is designed
                  to make online shopping
                  simple, modern and
                  enjoyable. Browse products,
                  add them to your cart and
                  complete your purchase
                  through one clean
                  experience.
                </p>

                <div className="about-items">

                  <div>
                    <strong>✓</strong>
                    <span>
                      Quality-focused
                      products
                    </span>
                  </div>

                  <div>
                    <strong>✓</strong>
                    <span>
                      Simple shopping
                      experience
                    </span>
                  </div>

                  <div>
                    <strong>✓</strong>
                    <span>
                      Customer-first
                      service
                    </span>
                  </div>

                </div>

              </div>

            </section>


            {/* FOOTER */}

            <footer>

              <div className="footer-main">

                <div className="brand footer-brand">

                  <div className="brand-logo">
                    S
                  </div>

                  <div>
                    <h2>
                      ShopEase
                    </h2>

                    <small>
                      SMART SHOPPING
                    </small>
                  </div>

                </div>

                <p>
                  Quality products.
                  Simple shopping.
                  Better everyday living.
                </p>

                <a href="#home">
                  Back to top ↑
                </a>

              </div>

              <div className="footer-bottom">

                <span>
                  © 2026 ShopEase
                </span>

                <span>
                  Built with React +
                  Django
                </span>

                <span>
                  All Rights Reserved
                </span>

              </div>

            </footer>

          </>
        )}


      {/* ================= CART ================= */}

      {cartOpen && !checkoutOpen && (

        <div
          className="cart-overlay"
          onClick={() =>
            setCartOpen(false)
          }
        >

          <div
            className="cart-panel"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="cart-header">

              <div>
                <small>
                  YOUR SHOPPING
                </small>

                <h2>
                  Cart
                </h2>
              </div>

              <button
                onClick={() =>
                  setCartOpen(false)
                }
              >
                ×
              </button>

            </div>


            {cart.length === 0 ? (

              <div className="empty-cart">

                <div>
                  🛍
                </div>

                <h3>
                  Your cart is empty
                </h3>

                <p>
                  Add some products
                  to get started.
                </p>

              </div>

            ) : (

              <>

                <div className="cart-items">

                  {cart.map((item) => (

                    <div
                      className="cart-item"
                      key={item.id}
                    >

                      <div className="cart-item-image">

                        {getImage(item) ? (

                          <img
                            src={getImage(item)}
                            alt={getName(
                              item
                            )}
                          />

                        ) : (

                          "S"

                        )}

                      </div>

                      <div className="cart-item-info">

                        <h3>
                          {getName(item)}
                        </h3>

                        <strong>
                          ₹
                          {getPrice(
                            item
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </strong>

                        <div className="quantity">

                          <button
                            onClick={() =>
                              decreaseQuantity(
                                item.id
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
                              increaseQuantity(
                                item.id
                              )
                            }
                          >
                            +
                          </button>

                          <button
                            className="remove"
                            onClick={() =>
                              removeFromCart(
                                item.id
                              )
                            }
                          >
                            Remove
                          </button>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>


                <div className="cart-summary">

                  <div>
                    <span>
                      Subtotal
                    </span>

                    <strong>
                      ₹
                      {subtotal.toLocaleString(
                        "en-IN"
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Delivery
                    </span>

                    <strong>
                      {shipping === 0
                        ? "FREE"
                        : "₹" +
                          shipping}
                    </strong>
                  </div>

                  <div className="grand-total">

                    <span>
                      Total
                    </span>

                    <strong>
                      ₹
                      {total.toLocaleString(
                        "en-IN"
                      )}
                    </strong>

                  </div>

                  <button
                    className="checkout"
                    onClick={
                      openCheckout
                    }
                  >
                    Proceed to Checkout
                    <span>
                      →
                    </span>
                  </button>

                </div>

              </>

            )}

          </div>

        </div>

      )}

    </div>
  );
}


/* ================= CHECKOUT STYLES ================= */

const checkoutLabel = {
  display: "block",
  color: "#667d70",
  fontSize: "8px",
  fontWeight: "800",
  letterSpacing: "1.5px",
  marginBottom: "8px",
};

const checkoutInput = {
  width: "100%",
  height: "48px",
  border: "1px solid #dce0d9",
  background: "#f9f8f3",
  outline: "none",
  padding: "0 13px",
  color: "#17251f",
  fontSize: "11px",
};

const summaryRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "7px 0",
  color: "#aebbb3",
  fontSize: "10px",
};


export default App;