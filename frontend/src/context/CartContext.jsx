import { createContext, useContext, useState, useEffect } from "react";
import axiosClient from "../api/axiosClient.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [] });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setCart({ items: [] });
      return;
    }
    try {
      setCartLoading(true);
      const res = await axiosClient.get("/cart");
      setCart(res.data || { items: [] });
    } catch {
      setCart({ items: [] });
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await axiosClient.post("/cart/add", { productId, quantity });
    setCart(res.data);
  };

  const updateQty = async (productId, quantity) => {
    const res = await axiosClient.patch(`/cart/item/${productId}`, { quantity });
    setCart(res.data);
  };

  const removeItem = async (productId) => {
    const res = await axiosClient.delete(`/cart/item/${productId}`);
    setCart(res.data);
  };

  // Total items count aur live subtotal calculation
  const totalItemsCount =
    cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const itemsSubtotal =
    cart?.items?.reduce((acc, item) => {
      const prod = item.product;
      if (!prod) return acc;
      const effectivePrice =
        prod.discountPrice && prod.discountPrice > 0
          ? prod.discountPrice
          : prod.price;
      return acc + effectivePrice * item.quantity;
    }, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQty,
        removeItem,
        totalItemsCount,
        itemsSubtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
