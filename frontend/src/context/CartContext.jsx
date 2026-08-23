import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../services/api";

import { useAuth } from "./AuthContext";

const CartContext =
  createContext(null);

export const CartProvider = ({
  children,
}) => {
  const {
    isAuthenticated,
  } = useAuth();

  const [cart, setCart] =
    useState({
      items: [],
      total_items: 0,
      total_price: "0.00",
    });

  const [loading, setLoading] =
    useState(false);

  const loadCart = async () => {
    if (!isAuthenticated) {
      setCart({
        items: [],
        total_items: 0,
        total_price: "0.00",
      });

      return;
    }

    try {
      setLoading(true);

      const data =
        await getCart();

      setCart(data);
    } catch (error) {
      console.error(
        "Failed to load cart:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [isAuthenticated]);

  const addProduct = async (
    productId,
    quantity = 1
  ) => {
    const data =
      await addToCart(
        productId,
        quantity
      );

    setCart(data);

    return data;
  };

  const updateItem = async (
    itemId,
    quantity
  ) => {
    const data =
      await updateCartItem(
        itemId,
        quantity
      );

    setCart(data);

    return data;
  };

  const removeItem = async (
    itemId
  ) => {
    const data =
      await removeCartItem(
        itemId
      );

    setCart(data);

    return data;
  };

  const emptyCart = async () => {
    const data =
      await clearCart();

    setCart(data);

    return data;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        loadCart,
        addProduct,
        updateItem,
        removeItem,
        emptyCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  return useContext(
    CartContext
  );
};