"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

// Define types for your data
interface Product {
  _id: string;
  userId: string;
  name: string;
  description: string;
  price: number;
  offerPrice: number;
  image: string[];
  category: string;
  date: number;
  __v: number;
}

interface User {
  _id: string;
  name: string;
  email: string;
  imageUrl: string;
  cartItems: Record<string, number>;
  __v: number;
}

// Define context type
interface AppContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  currency: string;
  router: {
    push: (path: string) => void;
    back: () => void;
  };
  cartItems: Record<string, number>;
  addToCart: (itemId: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  updateCartItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartTotal: () => number;
  getCartCount: () => number;
  getCartItemCount: () => number;
}

// Create context with default value
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  // Only initialize router on client side
  let router;
  try {
    router = useRouter();
  } catch (error) {
    // Router not available (SSR), provide dummy router
    router = {
      push: (path: string) => {},
      back: () => {},
      forward: () => {},
      refresh: () => {},
      replace: (path: string) => {},
      prefetch: (path: string) => {},
    };
  }

  const [products, setProducts] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState<string>('$');
  const [isClient, setIsClient] = useState(false);

  // Fetch products on mount (only on client)
  useEffect(() => {
    setIsClient(true);
    fetchProducts();
    
    // Optional: Load user from localStorage or session
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error('Error parsing saved user:', error);
      }
    }
  }, []);

  // Save user to localStorage when it changes
  useEffect(() => {
    if (isClient && user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }, [user, isClient]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add item to cart
  const addToCart = async (itemId: string) => {
    if (!user) {
      console.error('User not logged in');
      return;
    }

    try {
      const currentQuantity = user.cartItems[itemId] || 0;
      const updatedCart = {
        ...user.cartItems,
        [itemId]: currentQuantity + 1
      };

      // Update local state
      setUser({ ...user, cartItems: updatedCart });

      // Update backend
      await axios.put(`/api/users/${user._id}/cart`, {
        cartItems: updatedCart
      });
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  // Remove item from cart
  const removeFromCart = async (itemId: string) => {
    if (!user) {
      console.error('User not logged in');
      return;
    }

    try {
      const updatedCart = { ...user.cartItems };
      delete updatedCart[itemId];

      // Update local state
      setUser({ ...user, cartItems: updatedCart });

      // Update backend
      await axios.put(`/api/users/${user._id}/cart`, {
        cartItems: updatedCart
      });
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  // Update cart item quantity
  const updateCartItemQuantity = async (itemId: string, quantity: number) => {
    if (!user) {
      console.error('User not logged in');
      return;
    }

    try {
      if (quantity <= 0) {
        // Remove item if quantity is 0 or negative
        await removeFromCart(itemId);
        return;
      }

      const updatedCart = {
        ...user.cartItems,
        [itemId]: quantity
      };

      // Update local state
      setUser({ ...user, cartItems: updatedCart });

      // Update backend
      await axios.put(`/api/users/${user._id}/cart`, {
        cartItems: updatedCart
      });
    } catch (error) {
      console.error('Error updating cart quantity:', error);
    }
  };

  // Alias for updateCartItemQuantity to match the name used in Cart component
  const updateCartQuantity = updateCartItemQuantity;

  // Clear cart
  const clearCart = async () => {
    if (!user) {
      console.error('User not logged in');
      return;
    }

    try {
      // Update local state
      setUser({ ...user, cartItems: {} });

      // Update backend
      await axios.put(`/api/users/${user._id}/cart`, {
        cartItems: {}
      });
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  };

  // Get cart total
  const getCartTotal = (): number => {
    if (!user || !user.cartItems) return 0;

    let total = 0;
    for (const [itemId, quantity] of Object.entries(user.cartItems)) {
      const product = products.find(p => p._id === itemId);
      if (product) {
        total += (product.offerPrice || product.price) * quantity;
      }
    }
    return total;
  };

  // Get total number of items in cart
  const getCartItemCount = (): number => {
    if (!user || !user.cartItems) return 0;
    
    return Object.values(user.cartItems).reduce((sum, quantity) => sum + quantity, 0);
  };

  // Alias for getCartItemCount to match the name used in Cart component
  const getCartCount = getCartItemCount;

  // Create safe router object that works on both client and server
  const safeRouter = {
    push: (path: string) => {
      if (typeof window !== 'undefined' && router) {
        router.push(path);
      }
    },
    back: () => {
      if (typeof window !== 'undefined' && router) {
        router.back();
      }
    }
  };

  const contextValue: AppContextType = {
    products,
    setProducts,
    user,
    setUser,
    loading,
    setLoading,
    currency,
    router: safeRouter,
    cartItems: user?.cartItems || {},
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateCartItemQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    getCartItemCount
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use context
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;