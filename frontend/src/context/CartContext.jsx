import { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import api from '../api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], total_price: 0 });
  const requestVersionRef = useRef(0);

  const fetchCart = useCallback(async () => {
    const requestVersion = ++requestVersionRef.current;

    if (user) {
      try {
        const res = await api.get('cart/');
        if (requestVersion === requestVersionRef.current) {
          setCart(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch cart', error);
      }
    } else {
      setCart({ items: [], total_price: 0 });
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      alert("Please login first");
      return;
    }
    const requestVersion = ++requestVersionRef.current;
    try {
      const res = await api.post('cart/add/', { product_id: productId, quantity });
      if (requestVersion === requestVersionRef.current) {
        setCart(res.data);
      }
      return res.data;
    } catch (err) {
      alert(err.response?.data?.detail || "Error adding to cart");
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    const requestVersion = ++requestVersionRef.current;
    try {
      const res = await api.patch(`cart/update/${itemId}/`, { quantity });
      if (requestVersion === requestVersionRef.current) {
        setCart(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Error updating cart");
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      await api.delete(`cart/remove/${itemId}/`);
      // refresh cart state to ensure the UI reflects changes immediately
      await fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('cart/clear/');
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <CartContext.Provider value={{ cart, setCart, addToCart, updateQuantity, removeFromCart, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
