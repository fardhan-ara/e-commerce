import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CartItem, Product } from "../data/mockData";
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity: number, size?: string, color?: string) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  total: number;
  isLoading: boolean;
  error: string | null;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch cart from backend when user is authenticated
  const fetchCart = async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const cart = await cartService.getCart();
      setItems(cart.items);
    } catch (err: any) {
      console.error('Failed to fetch cart:', err);
      setError('Gagal memuat keranjang');
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load cart when auth state changes
  useEffect(() => {
    if (!authLoading) {
      fetchCart();
    }
  }, [isAuthenticated, authLoading]);

  const addToCart = async (product: Product, quantity: number, size?: string, color?: string) => {
    if (!isAuthenticated) {
      setError('Silakan login terlebih dahulu');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const cart = await cartService.addToCart({
        productId: product.id,
        quantity,
        variantId: undefined, // TODO: handle variants
      });
      setItems(cart.items);
    } catch (err: any) {
      console.error('Failed to add to cart:', err);
      setError(err.response?.data?.error || 'Gagal menambahkan ke keranjang');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromCart = async (itemId: string) => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null);
    try {
      const cart = await cartService.removeCartItem(itemId);
      setItems(cart.items);
    } catch (err: any) {
      console.error('Failed to remove from cart:', err);
      setError('Gagal menghapus item');
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!isAuthenticated) return;

    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const cart = await cartService.updateCartItem(itemId, quantity);
      setItems(cart.items);
    } catch (err: any) {
      console.error('Failed to update quantity:', err);
      setError(err.response?.data?.error || 'Gagal update quantity');
    } finally {
      setIsLoading(false);
    }
  };

  const clearCart = async () => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null);
    try {
      await cartService.clearCart();
      setItems([]);
    } catch (err: any) {
      console.error('Failed to clear cart:', err);
      setError('Gagal mengosongkan keranjang');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCart = async () => {
    await fetchCart();
  };

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total,
        isLoading,
        error,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
