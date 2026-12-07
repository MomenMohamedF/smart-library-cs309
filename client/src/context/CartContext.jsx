import { createContext, useContext, useEffect, useState } from "react";

const CART_STORAGE_KEY = "smart_library_basket";
const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addToCart(book, quantity = 1) {
    if (!book || book.resourceType === "digital" || book.availableCopies < 1) {
      return false;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.bookId === book.id);
      if (existing) {
        const maxQty = Math.max(1, book.availableCopies);
        const nextQty = Math.min(maxQty, existing.quantity + quantity);
        return prev.map((item) =>
          item.bookId === book.id
            ? {
                ...item,
                availableCopies: book.availableCopies,
                quantity: nextQty,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          bookId: book.id,
          title: book.title,
          author: book.author,
          coverImage: book.coverImage || "",
          availableCopies: book.availableCopies,
          quantity: Math.min(quantity, Math.max(1, book.availableCopies)),
        },
      ];
    });
    return true;
  }

  function updateQuantity(bookId, quantity) {
    setItems((prev) =>
      prev.map((item) => {
        if (item.bookId !== bookId) return item;
        const maxQty = Math.max(1, item.availableCopies || 1);
        const clamped = Math.max(1, Math.min(maxQty, Number(quantity) || 1));
        return { ...item, quantity: clamped };
      })
    );
  }

  function removeFromCart(bookId) {
    setItems((prev) => prev.filter((item) => item.bookId !== bookId));
  }

  function clearCart() {
    setItems([]);
  }

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider.");
  }
  return ctx;
}
