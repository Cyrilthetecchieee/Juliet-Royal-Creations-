"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import {
  BUNDLE_DISCOUNT_RATE,
  BUNDLE_MIN_ITEMS,
  PRODUCTS,
  Product,
  SizeOption,
  StoreCategory,
} from "@/data/products";

export interface CartItem {
  key: string;
  product: Product;
  size: SizeOption;
  quantity: number;
}

export interface BagToastPayload {
  id: number;
  product: Product;
  size: SizeOption;
  quantity: number;
}

export interface AddToBagOptions {
  openDrawer?: boolean;
  showToast?: boolean;
}

interface ShopContextValue {
  products: Product[];
  cart: CartItem[];
  totalItems: number;
  subtotal: number;
  mrpSubtotal: number;
  hasBundleDiscount: boolean;
  bundleDiscount: number;
  finalTotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  quickViewProduct: Product | null;
  quickViewInitialSize: SizeOption | null;
  openQuickView: (product: Product, preferredSize?: SizeOption) => void;
  closeQuickView: () => void;
  addToBag: (
    product: Product,
    size: SizeOption,
    quantity?: number,
    options?: AddToBagOptions
  ) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  toast: BagToastPayload | null;
  dismissToast: () => void;
  activeCategory: StoreCategory;
  setActiveCategory: (category: StoreCategory | string) => void;
}

const CATEGORY_NORMALIZE_MAP: Record<string, StoreCategory> = {
  All: "All Nightwear",
  "All Nightwear": "All Nightwear",
  "Cotton Nighties": "Cotton Nighties",
  "Long Cotton Nighties": "Cotton Nighties",
  "Kaftan Nighties": "Kaftan Nighties",
  "Full Open & Zips": "Full Open & Feeding",
  "Full-Open & Feeding Nighties": "Full Open & Feeding",
  "Full Open & Feeding": "Full Open & Feeding",
  "Loungewear Sets": "Loungewear Sets",
  "Two-Piece Night Suits": "Loungewear Sets",
  "Short Nightdresses": "Loungewear Sets",
  "Nighty & Robe Sets": "Satin & Robe Sets",
  "Satin & Robe Sets": "Satin & Robe Sets",
  "Gift Boxes": "Gift Boxes",
  "Royal Gift Boxes": "Gift Boxes",
};

const WISHLIST_STORAGE_KEY = "juliet-royal-wishlist-v2";
const CART_STORAGE_KEY = "juliet-royal-cart-v2";

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

export function ShopProvider({
  children,
  initialProducts = PRODUCTS,
}: {
  children: React.ReactNode;
  initialProducts?: Product[];
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quickViewInitialSize, setQuickViewInitialSize] =
    useState<SizeOption | null>(null);
  const [activeCategoryState, setActiveCategoryState] =
    useState<StoreCategory>("All Nightwear");
  const [toast, setToast] = useState<BagToastPayload | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist);
        if (Array.isArray(parsed)) {
          setWishlist(parsed.filter((id) => typeof id === "string"));
        }
      }

      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) {
          const restored: CartItem[] = [];
          for (const entry of parsedCart) {
            const matchedProduct = initialProducts.find(
              (p) => p.id === entry?.productId
            );
            if (
              matchedProduct &&
              typeof entry?.size === "string" &&
              typeof entry?.quantity === "number" &&
              entry.quantity > 0
            ) {
              const size = entry.size as SizeOption;
              restored.push({
                key: `${matchedProduct.id}-${size}`,
                product: matchedProduct,
                size,
                quantity: entry.quantity,
              });
            }
          }
          if (restored.length > 0) {
            setCart(restored);
          }
        }
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    } finally {
      setHydrated(true);
    }
  }, [initialProducts]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlist)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const serializable = cart.map((item) => ({
        productId: item.product.id,
        size: item.size,
        quantity: item.quantity,
      }));
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(serializable)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openQuickView = useCallback(
    (product: Product, preferredSize?: SizeOption) => {
      setQuickViewInitialSize(preferredSize ?? null);
      setQuickViewProduct(product);
    },
    []
  );

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
    setQuickViewInitialSize(null);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const triggerToast = useCallback(
    (product: Product, size: SizeOption, quantity: number) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        product,
        size,
        quantity,
      });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, 3600);
    },
    []
  );

  const addToBag = useCallback(
    (
      product: Product,
      size: SizeOption,
      quantity: number = 1,
      options?: AddToBagOptions
    ) => {
      const openDrawer = options?.openDrawer ?? true;
      const showToast = options?.showToast ?? !openDrawer;

      const key = `${product.id}-${size}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { key, product, size, quantity }];
      });

      setQuickViewProduct(null);
      setQuickViewInitialSize(null);

      if (openDrawer) {
        dismissToast();
        setIsCartOpen(true);
      } else if (showToast) {
        triggerToast(product, size, quantity);
      }
    },
    [dismissToast, triggerToast]
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const setActiveCategory = useCallback((category: StoreCategory | string) => {
    const normalized = CATEGORY_NORMALIZE_MAP[category] ?? "All Nightwear";
    setActiveCategoryState(normalized);
  }, []);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const mrpSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0),
    [cart]
  );

  const hasBundleDiscount = totalItems >= BUNDLE_MIN_ITEMS;

  const bundleDiscount = useMemo(
    () => (hasBundleDiscount ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE) : 0),
    [hasBundleDiscount, subtotal]
  );

  const finalTotal = useMemo(
    () => Math.max(0, subtotal - bundleDiscount),
    [subtotal, bundleDiscount]
  );

  const value = useMemo(
    () => ({
      products: initialProducts,
      cart,
      totalItems,
      subtotal,
      mrpSubtotal,
      hasBundleDiscount,
      bundleDiscount,
      finalTotal,
      isCartOpen,
      openCart,
      closeCart,
      quickViewProduct,
      quickViewInitialSize,
      openQuickView,
      closeQuickView,
      addToBag,
      updateQuantity,
      removeItem,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      toast,
      dismissToast,
      activeCategory: activeCategoryState,
      setActiveCategory,
    }),
    [
      initialProducts,
      cart,
      totalItems,
      subtotal,
      mrpSubtotal,
      hasBundleDiscount,
      bundleDiscount,
      finalTotal,
      isCartOpen,
      openCart,
      closeCart,
      quickViewProduct,
      quickViewInitialSize,
      openQuickView,
      closeQuickView,
      addToBag,
      updateQuantity,
      removeItem,
      clearCart,
      wishlist,
      toggleWishlist,
      isWishlisted,
      toast,
      dismissToast,
      activeCategoryState,
      setActiveCategory,
    ]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return ctx;
}
