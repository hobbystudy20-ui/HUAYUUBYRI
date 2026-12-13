/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  formatAuthErrorMessage,
  googleProvider,
  handleFirestoreError,
  isAdminAccount,
  OperationType,
  testConnection,
  ADMIN_EMAIL,
} from './firebase';
import { DEFAULT_STORE_SETTINGS, INITIAL_PRODUCTS } from './data/seedData';
import {
  ActivePage,
  CartItem,
  CustomOrder,
  CustomerProfile,
  DeliveryMethod,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  StoreSettings,
} from './types/store';
import { generateOrderNumber, sanitizeFirestoreId } from './utils/format';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomOrderView } from './components/CustomOrderView';
import { AccountOrdersView } from './components/AccountOrdersView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AboutUsView, ContactView, Footer, HowToOrderView } from './components/InfoPages';
import { CheckCircle2, X } from 'lucide-react';

const LS_CART = 'riebyyou_cart_v1';
const LS_WISHLIST = 'riebyyou_wishlist_v1';
const LS_LOCAL_ORDERS = 'riebyyou_local_orders_v1';
const LS_LOCAL_CUSTOM = 'riebyyou_local_custom_v1';

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<{ code: string; message: string } | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [activePage, setActivePage] = useState<ActivePage>('beranda');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Semua'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Store data
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [hasCloudProducts, setHasCloudProducts] = useState(false);

  // Cart & Wishlist
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(LS_CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LS_WISHLIST);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orderNote, setOrderNote] = useState('');

  // Orders & Customer Profile
  const [cloudOrders, setCloudOrders] = useState<Order[]>([]);
  const [cloudCustomOrders, setCloudCustomOrders] = useState<CustomOrder[]>([]);
  const [localOrders, setLocalOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(LS_LOCAL_ORDERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [localCustomOrders, setLocalCustomOrders] = useState<CustomOrder[]>(() => {
    try {
      const saved = localStorage.getItem(LS_LOCAL_CUSTOM);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile>({
    uid: '',
    name: '',
    email: '',
    whatsapp: '',
    address: '',
  });

  // UI Overlays
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [prefillCustomFlower, setPrefillCustomFlower] = useState<string | undefined>(undefined);
  const [highlightOrderNumber, setHighlightOrderNumber] = useState<string | undefined>(undefined);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const resolvedUserEmail =
    firebaseUser?.email ||
    firebaseUser?.providerData?.find((p) => Boolean(p?.email))?.email ||
    '';
  const isAdmin = isAdminAccount(resolvedUserEmail, firebaseUser?.emailVerified);

  // Sync Cart & Wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LS_CART, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_WISHLIST, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCAL_ORDERS, JSON.stringify(localOrders));
    } catch {}
  }, [localOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCAL_CUSTOM, JSON.stringify(localCustomOrders));
    } catch {}
  }, [localCustomOrders]);

  // 1. Test connection & Auth subscription + Redirect result handler
  useEffect(() => {
    testConnection();
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setAuthError(null);
          showToast('Berhasil masuk dengan akun Google.');
        }
      })
      .catch((err) => {
        console.error('Redirect Google error:', err);
        setAuthError(formatAuthErrorMessage(err));
      });
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setAuthError(null);
      }
    });
    return unsub;
  }, [showToast]);

  // 2. Load public store settings & catalog from Firestore
  const loadPublicData = useCallback(async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'storeSettings', 'main'));
      if (settingsSnap.exists()) {
        const d = settingsSnap.data();
        setStoreSettings({
          storeName: d.storeName || DEFAULT_STORE_SETTINGS.storeName,
          tagline: d.tagline || DEFAULT_STORE_SETTINGS.tagline,
          location: d.location || DEFAULT_STORE_SETTINGS.location,
          whatsappNumber: d.whatsappNumber || DEFAULT_STORE_SETTINGS.whatsappNumber,
          heroVideoUrl: d.heroVideoUrl || '',
          heroVideoTitle: d.heroVideoTitle || DEFAULT_STORE_SETTINGS.heroVideoTitle,
          promoBannerText: d.promoBannerText || DEFAULT_STORE_SETTINGS.promoBannerText,
          pickupAddress: d.pickupAddress || DEFAULT_STORE_SETTINGS.pickupAddress,
          pickupHours: d.pickupHours || DEFAULT_STORE_SETTINGS.pickupHours,
          deliveryNotes: d.deliveryNotes || DEFAULT_STORE_SETTINGS.deliveryNotes,
        });
      }
    } catch (err) {
      console.warn('Menggunakan pengaturan toko bawaan:', err);
    }

    try {
      const prodSnap = await getDocs(query(collection(db, 'products'), limit(60)));
      if (!prodSnap.empty) {
        const list: Product[] = prodSnap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: d.name,
            category: d.category,
            description: d.description,
            priceType: d.priceType,
            price: Number(d.price) || 0,
            colors: Array.isArray(d.colors) ? d.colors : [],
            sizes: Array.isArray(d.sizes) ? d.sizes : [],
            stock: Number(d.stock) || 0,
            isAvailable: Boolean(d.isAvailable),
            isFeatured: Boolean(d.isFeatured),
            isBestSeller: Boolean(d.isBestSeller),
            isNew: Boolean(d.isNew),
            imageUrl: d.imageUrl || '',
            artworkKey: d.artworkKey || 'custom-eksklusif',
          };
        });
        setProducts(list);
        setHasCloudProducts(true);
      } else {
        setProducts(INITIAL_PRODUCTS);
        setHasCloudProducts(false);
      }
    } catch (err) {
      console.warn('Menggunakan katalog contoh sementara:', err);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  // 3. Authenticated listeners for Customer Profile, Orders, Custom Orders, and Admin Customers
  const uid = firebaseUser?.uid || '';
  const userEmail = firebaseUser?.email || '';
  const userVerified = Boolean(firebaseUser?.emailVerified);

  useEffect(() => {
    if (!authReady || !uid) {
      setCloudOrders([]);
      setCloudCustomOrders([]);
      setCustomers([]);
      setCustomerProfile({ uid: '', name: '', email: '', whatsapp: '', address: '' });
      return;
    }

    // Load or initialize customer profile
    const syncProfile = async () => {
      try {
        const custRef = doc(db, 'customers', uid);
        const snap = await getDoc(custRef);
        if (snap.exists()) {
          const d = snap.data();
          setCustomerProfile({
            uid,
            name: d.name || firebaseUser?.displayName || '',
            email: d.email || userEmail,
            whatsapp: d.whatsapp || '',
            address: d.address || '',
          });
        } else if (userVerified) {
          const newProf: CustomerProfile = {
            uid,
            name: firebaseUser?.displayName || 'Pelanggan RieByYou',
            email: userEmail,
            whatsapp: '',
            address: '',
          };
          await setDoc(custRef, {
            ...newProf,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setCustomerProfile(newProf);
        }
      } catch (err) {
        console.error('Gagal memuat profil pelanggan:', err);
      }
    };
    syncProfile();

    // Orders listener
    const ordersPath = 'orders';
    const ordersQuery = isAdmin
      ? query(collection(db, ordersPath), limit(60))
      : query(collection(db, ordersPath), where('customerUid', '==', uid), limit(40));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const loaded: Order[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            orderNumber: d.orderNumber,
            customerUid: d.customerUid,
            customerName: d.customerName,
            customerWhatsapp: d.customerWhatsapp,
            deliveryMethod: d.deliveryMethod,
            shippingAddress: d.shippingAddress || '',
            notes: d.notes || '',
            items: Array.isArray(d.items) ? d.items : [],
            productSubtotal: Number(d.productSubtotal) || 0,
            shippingCost: Number(d.shippingCost) || 0,
            shippingConfirmed: Boolean(d.shippingConfirmed),
            totalAmount: Number(d.totalAmount) || 0,
            status: d.status,
            pickupSchedule: d.pickupSchedule || '',
            adminNote: d.adminNote || '',
            storageSource: 'cloud',
            createdAtIso: toIsoString(d.createdAt),
            updatedAtIso: toIsoString(d.updatedAt),
          };
        });
        loaded.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        setCloudOrders(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    // Custom Orders listener
    const customPath = 'customOrders';
    const customQuery = isAdmin
      ? query(collection(db, customPath), limit(60))
      : query(collection(db, customPath), where('customerUid', '==', uid), limit(40));

    const unsubCustom = onSnapshot(
      customQuery,
      (snapshot) => {
        const loaded: CustomOrder[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            orderNumber: d.orderNumber,
            customerUid: d.customerUid,
            customerName: d.customerName,
            customerWhatsapp: d.customerWhatsapp,
            eventType: d.eventType,
            eventDate: d.eventDate,
            hijabOutfitColor: d.hijabOutfitColor,
            flowerColor: d.flowerColor,
            flowerType: d.flowerType,
            arrangementSize: d.arrangementSize,
            modelStyle: d.modelStyle,
            foliageAccents: d.foliageAccents || '',
            attachmentType: d.attachmentType,
            budgetRange: d.budgetRange || '',
            additionalNotes: d.additionalNotes || '',
            referenceImages: Array.isArray(d.referenceImages) ? d.referenceImages : [],
            deliveryMethod: d.deliveryMethod,
            shippingAddress: d.shippingAddress || '',
            quotedPrice: Number(d.quotedPrice) || 0,
            shippingCost: Number(d.shippingCost) || 0,
            priceQuoteNote: d.priceQuoteNote || '',
            customerApprovedQuote: Boolean(d.customerApprovedQuote),
            status: d.status,
            storageSource: 'cloud',
            createdAtIso: toIsoString(d.createdAt),
            updatedAtIso: toIsoString(d.updatedAt),
          };
        });
        loaded.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
        setCloudCustomOrders(loaded);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, customPath);
      }
    );

    // Admin Customers list
    let unsubCustomers: (() => void) | undefined;
    if (isAdmin) {
      const custPath = 'customers';
      unsubCustomers = onSnapshot(
        query(collection(db, custPath), limit(60)),
        (snapshot) => {
          setCustomers(
            snapshot.docs.map((d) => {
              const data = d.data();
              return {
                uid: data.uid || d.id,
                name: data.name || '',
                email: data.email || '',
                whatsapp: data.whatsapp || '',
                address: data.address || '',
              };
            })
          );
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, custPath);
        }
      );
    }

    return () => {
      unsubOrders();
      unsubCustom();
      if (unsubCustomers) unsubCustomers();
    };
  }, [authReady, uid, userEmail, userVerified, isAdmin, firebaseUser?.displayName]);

  // Auth Handlers
  const handleGoogleLogin = async () => {
    if (authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthError(null);
      showToast('Berhasil masuk dengan akun Google.');
    } catch (err) {
      console.error('Login Google error:', err);
      const parsed = formatAuthErrorMessage(err);
      const inIframe = typeof window !== 'undefined' && window.self !== window.top;
      if (
        !inIframe &&
        (parsed.code === 'auth/popup-blocked' ||
          parsed.code === 'auth/operation-not-supported-in-this-environment')
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          const redirectParsed = formatAuthErrorMessage(redirectErr);
          setAuthError(redirectParsed);
          showToast(redirectParsed.message);
          return;
        }
      }
      setAuthError(parsed);
      showToast(parsed.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleRedirectLogin = async () => {
    if (authLoading) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      console.error('Redirect login error:', err);
      const parsed = formatAuthErrorMessage(err);
      setAuthError(parsed);
      showToast(parsed.message);
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setAuthError(null);
    showToast('Anda telah keluar dari akun.');
    if (activePage === 'admin') {
      setActivePage('beranda');
    }
  };

  // Navigation
  const handleNavigate = (page: ActivePage, category?: ProductCategory | 'Semua') => {
    if (category) {
      setSelectedCategory(category);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart & Wishlist Handlers
  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Dihapus dari Favorit.' : 'Disimpan ke Favorit.');
      return next;
    });
  };

  const addProductToCart = (
    product: Product,
    color: string,
    size: string,
    qty: number
  ) => {
    const itemId = `${product.id}__${color}__${size}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          productName: product.name,
          category: product.category,
          priceType: product.priceType,
          unitPrice: product.price,
          selectedColor: color,
          selectedSize: size,
          quantity: qty,
          imageUrl: product.imageUrl,
          artworkKey: product.artworkKey,
        },
      ];
    });
  };

  const handleQuickAdd = (product: Product) => {
    addProductToCart(
      product,
      product.colors[0] || 'Pink Lembut',
      product.sizes[0] || 'Standar',
      1
    );
    showToast(`"${product.name}" ditambahkan ke keranjang.`);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  // Order Submission (Firestore if logged in & verified, otherwise localStorage fallback)
  const handleSubmitOrder = async (payload: {
    customerName: string;
    customerWhatsapp: string;
    deliveryMethod: DeliveryMethod;
    shippingAddress: string;
    notes: string;
  }): Promise<{ orderNumber: string; storageSource: 'cloud' | 'local' }> => {
    const orderNumber = generateOrderNumber('RBY');
    const productSubtotal = cartItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const cleanItems = cartItems.map((i) => ({
      productId: i.productId,
      productName: i.productName,
      selectedColor: i.selectedColor,
      selectedSize: i.selectedSize,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
    }));

    if (firebaseUser && firebaseUser.emailVerified) {
      const orderId = sanitizeFirestoreId(orderNumber);
      const orderPath = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderNumber,
          customerUid: firebaseUser.uid,
          customerName: payload.customerName,
          customerWhatsapp: payload.customerWhatsapp,
          deliveryMethod: payload.deliveryMethod,
          shippingAddress: payload.shippingAddress,
          notes: payload.notes,
          items: cleanItems,
          productSubtotal,
          shippingCost: 0,
          shippingConfirmed: false,
          totalAmount: productSubtotal,
          status: 'Pesanan Masuk',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        // Update saved contact info
        await updateDoc(doc(db, 'customers', firebaseUser.uid), {
          name: payload.customerName,
          whatsapp: payload.customerWhatsapp,
          ...(payload.shippingAddress ? { address: payload.shippingAddress } : {}),
          updatedAt: serverTimestamp(),
        }).catch(() => {});

        setCartItems([]);
        setOrderNote('');
        return { orderNumber, storageSource: 'cloud' };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, orderPath);
      }
    }

    // Local temporary fallback when user has not signed in
    const nowIso = new Date().toISOString();
    const localOrder: Order = {
      id: orderNumber,
      orderNumber,
      customerUid: 'tamu',
      customerName: payload.customerName,
      customerWhatsapp: payload.customerWhatsapp,
      deliveryMethod: payload.deliveryMethod,
      shippingAddress: payload.shippingAddress,
      notes: payload.notes,
      items: cleanItems,
      productSubtotal,
      shippingCost: 0,
      shippingConfirmed: false,
      totalAmount: productSubtotal,
      status: 'Pesanan Masuk',
      storageSource: 'local',
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
    setLocalOrders((prev) => [localOrder, ...prev]);
    setCartItems([]);
    setOrderNote('');
    return { orderNumber, storageSource: 'local' };
  };

  // Custom Order Submission
  const handleSubmitCustomOrder = async (payload: {
    customerName: string;
    customerWhatsapp: string;
    eventType: string;
    eventDate: string;
    hijabOutfitColor: string;
    flowerColor: string;
    flowerType: string;
    arrangementSize: string;
    modelStyle: string;
    foliageAccents: string;
    attachmentType: string;
    budgetRange: string;
    additionalNotes: string;
    referenceImages: string[];
    deliveryMethod: DeliveryMethod;
    shippingAddress: string;
  }): Promise<{ orderNumber: string; storageSource: 'cloud' | 'local' }> => {
    const orderNumber = generateOrderNumber('RBY-CST');

    if (firebaseUser && firebaseUser.emailVerified) {
      const customId = sanitizeFirestoreId(orderNumber);
      const customPath = `customOrders/${customId}`;
      try {
        await setDoc(doc(db, 'customOrders', customId), {
          orderNumber,
          customerUid: firebaseUser.uid,
          customerName: payload.customerName,
          customerWhatsapp: payload.customerWhatsapp,
          eventType: payload.eventType,
          eventDate: payload.eventDate,
          hijabOutfitColor: payload.hijabOutfitColor,
          flowerColor: payload.flowerColor,
          flowerType: payload.flowerType,
          arrangementSize: payload.arrangementSize,
          modelStyle: payload.modelStyle,
          foliageAccents: payload.foliageAccents,
          attachmentType: payload.attachmentType,
          budgetRange: payload.budgetRange,
          additionalNotes: payload.additionalNotes,
          referenceImages: payload.referenceImages,
          deliveryMethod: payload.deliveryMethod,
          shippingAddress: payload.shippingAddress,
          quotedPrice: 0,
          shippingCost: 0,
          customerApprovedQuote: false,
          status: 'Pesanan Masuk',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return { orderNumber, storageSource: 'cloud' };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, customPath);
      }
    }

    const nowIso = new Date().toISOString();
    const localCustom: CustomOrder = {
      id: orderNumber,
      orderNumber,
      customerUid: 'tamu',
      ...payload,
      quotedPrice: 0,
      shippingCost: 0,
      customerApprovedQuote: false,
      status: 'Pesanan Masuk',
      storageSource: 'local',
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
    };
    setLocalCustomOrders((prev) => [localCustom, ...prev]);
    return { orderNumber, storageSource: 'local' };
  };

  // Customer Profile Save
  const handleSaveProfile = async (data: {
    name: string;
    whatsapp: string;
    address: string;
  }) => {
    if (!firebaseUser) return;
    const path = `customers/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'customers', firebaseUser.uid), {
        name: data.name,
        whatsapp: data.whatsapp,
        address: data.address,
        updatedAt: serverTimestamp(),
      });
      setCustomerProfile((prev) => ({ ...prev, ...data }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Customer Approve Quote / Cancel
  const handleApproveCustomQuote = async (co: CustomOrder) => {
    if (co.storageSource === 'cloud' && firebaseUser) {
      const path = `customOrders/${co.id}`;
      try {
        await updateDoc(doc(db, 'customOrders', co.id), {
          customerApprovedQuote: true,
          status: 'Menunggu Pembayaran',
          updatedAt: serverTimestamp(),
        });
        showToast(`Penawaran harga untuk ${co.orderNumber} disetujui.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      setLocalCustomOrders((prev) =>
        prev.map((item) =>
          item.id === co.id
            ? { ...item, customerApprovedQuote: true, status: 'Menunggu Pembayaran' }
            : item
        )
      );
      showToast(`Penawaran harga untuk ${co.orderNumber} disetujui.`);
    }
  };

  const handleCancelOrder = async (order: Order) => {
    if (order.storageSource === 'cloud' && firebaseUser) {
      const path = `orders/${order.id}`;
      try {
        await updateDoc(doc(db, 'orders', order.id), {
          status: 'Dibatalkan',
          updatedAt: serverTimestamp(),
        });
        showToast(`Pesanan ${order.orderNumber} dibatalkan.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      setLocalOrders((prev) =>
        prev.map((item) => (item.id === order.id ? { ...item, status: 'Dibatalkan' } : item))
      );
    }
  };

  const handleCancelCustomOrder = async (co: CustomOrder) => {
    if (co.storageSource === 'cloud' && firebaseUser) {
      const path = `customOrders/${co.id}`;
      try {
        await updateDoc(doc(db, 'customOrders', co.id), {
          status: 'Dibatalkan',
          updatedAt: serverTimestamp(),
        });
        showToast(`Permintaan custom ${co.orderNumber} dibatalkan.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      setLocalCustomOrders((prev) =>
        prev.map((item) => (item.id === co.id ? { ...item, status: 'Dibatalkan' } : item))
      );
    }
  };

  // === ADMIN HANDLERS ===
  const ensureInitialProductsSeeded = async () => {
    if (hasCloudProducts) return;
    for (const p of INITIAL_PRODUCTS) {
      const pid = sanitizeFirestoreId(p.id);
      await setDoc(doc(db, 'products', pid), {
        name: p.name,
        category: p.category,
        description: p.description,
        priceType: p.priceType,
        price: p.price,
        colors: p.colors,
        sizes: p.sizes,
        stock: p.stock,
        isAvailable: p.isAvailable,
        isFeatured: p.isFeatured,
        isBestSeller: p.isBestSeller,
        isNew: p.isNew,
        imageUrl: p.imageUrl || '',
        artworkKey: p.artworkKey || 'custom-eksklusif',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    setHasCloudProducts(true);
  };

  const handleAdminSaveProduct = async (
    productData: Omit<Product, 'id'>,
    existingId?: string
  ) => {
    if (!isAdmin) return;
    await ensureInitialProductsSeeded();

    const pid = sanitizeFirestoreId(existingId || `prod-${Date.now()}`);
    const path = `products/${pid}`;
    try {
      if (existingId) {
        await updateDoc(doc(db, 'products', pid), {
          ...productData,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'products', pid), {
          ...productData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await loadPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleAdminDeleteProduct = async (productId: string) => {
    if (!isAdmin) return;
    await ensureInitialProductsSeeded();
    const pid = sanitizeFirestoreId(productId);
    const path = `products/${pid}`;
    try {
      await deleteDoc(doc(db, 'products', pid));
      await loadPublicData();
      showToast('Produk dihapus.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleAdminToggleProductStock = async (product: Product, makeReady: boolean) => {
    if (!isAdmin) return;
    await ensureInitialProductsSeeded();
    const pid = sanitizeFirestoreId(product.id);
    const path = `products/${pid}`;
    const nextStock = makeReady ? (product.stock > 0 ? product.stock : 10) : 0;
    try {
      await updateDoc(doc(db, 'products', pid), {
        isAvailable: makeReady,
        stock: nextStock,
        updatedAt: serverTimestamp(),
      });
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id
            ? { ...item, isAvailable: makeReady, stock: nextStock }
            : item
        )
      );
      showToast(
        makeReady
          ? `"${product.name}" sekarang Ready Stock.`
          : `"${product.name}" ditandai Stok Habis.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleAdminSaveStoreSettings = async (settings: StoreSettings) => {
    if (!isAdmin) return;
    const path = 'storeSettings/main';
    try {
      await setDoc(doc(db, 'storeSettings', 'main'), {
        ...settings,
        updatedAt: serverTimestamp(),
      });
      setStoreSettings(settings);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const handleAdminUpdateOrder = async (
    order: Order,
    updates: {
      status: OrderStatus;
      shippingCost: number;
      shippingConfirmed: boolean;
      pickupSchedule: string;
      adminNote: string;
    }
  ) => {
    if (!isAdmin) return;
    const path = `orders/${order.id}`;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: updates.status,
        shippingCost: updates.shippingCost,
        shippingConfirmed: updates.shippingConfirmed,
        totalAmount: order.productSubtotal + updates.shippingCost,
        pickupSchedule: updates.pickupSchedule,
        adminNote: updates.adminNote,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleAdminUpdateCustomOrder = async (
    co: CustomOrder,
    updates: {
      status: OrderStatus;
      quotedPrice: number;
      shippingCost: number;
      priceQuoteNote: string;
    }
  ) => {
    if (!isAdmin) return;
    const path = `customOrders/${co.id}`;
    try {
      await updateDoc(doc(db, 'customOrders', co.id), {
        status: updates.status,
        quotedPrice: updates.quotedPrice,
        shippingCost: updates.shippingCost,
        priceQuoteNote: updates.priceQuoteNote,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const combinedOrders = [...cloudOrders, ...localOrders];
  const combinedCustomOrders = [...cloudCustomOrders, ...localCustomOrders];
  const totalCartCount = cartItems.reduce((s, i) => s + i.quantity, 0);
  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={(v) => {
          setSearchQuery(v);
          if (v.trim() && activePage !== 'katalog') {
            setActivePage('katalog');
          }
        }}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        userName={firebaseUser?.displayName || resolvedUserEmail || null}
        isAdmin={isAdmin}
        onAuthClick={handleGoogleLogin}
        storeLocation={storeSettings.location}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 md:px-6 pt-4 md:pt-6">
        {activePage === 'beranda' && (
          <HomeView
            products={products}
            storeSettings={storeSettings}
            wishlistIds={wishlistIds}
            isAdmin={isAdmin}
            onToggleWishlist={handleToggleWishlist}
            onOpenDetail={(p) => setDetailProduct(p)}
            onQuickAdd={handleQuickAdd}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'katalog' && (
          <CatalogView
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onOpenDetail={(p) => setDetailProduct(p)}
            onQuickAdd={handleQuickAdd}
            onNavigate={(page) => handleNavigate(page)}
          />
        )}

        {activePage === 'custom' && (
          <CustomOrderView
            storeSettings={storeSettings}
            user={
              firebaseUser
                ? {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || 'Pelanggan',
                    email: firebaseUser.email || '',
                  }
                : null
            }
            defaultName={customerProfile.name || firebaseUser?.displayName || ''}
            defaultWhatsapp={customerProfile.whatsapp || ''}
            defaultAddress={customerProfile.address || ''}
            prefillFlower={prefillCustomFlower}
            onGoogleLogin={handleGoogleLogin}
            onSubmitCustomOrder={handleSubmitCustomOrder}
            onSuccessNavigate={(orderNumber, storageSource) => {
              setPrefillCustomFlower(undefined);
              setHighlightOrderNumber(orderNumber);
              setActivePage('akun');
              showToast(
                storageSource === 'cloud'
                  ? `Permintaan custom ${orderNumber} terkirim ke admin!`
                  : `Permintaan custom ${orderNumber} disimpan sementara di perangkat ini.`
              );
            }}
          />
        )}

        {activePage === 'cara-pesan' && (
          <HowToOrderView storeSettings={storeSettings} onNavigate={handleNavigate} />
        )}

        {activePage === 'tentang' && <AboutUsView storeSettings={storeSettings} />}

        {activePage === 'kontak' && <ContactView storeSettings={storeSettings} />}

        {activePage === 'akun' && (
          <AccountOrdersView
            user={
              firebaseUser
                ? {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || 'Pelanggan',
                    email: firebaseUser.email || '',
                  }
                : null
            }
            isAdmin={isAdmin}
            profile={customerProfile}
            orders={combinedOrders}
            customOrders={combinedCustomOrders}
            storeSettings={storeSettings}
            highlightOrderNumber={highlightOrderNumber}
            onGoogleLogin={handleGoogleLogin}
            onLogout={handleLogout}
            onSaveProfile={handleSaveProfile}
            onApproveCustomQuote={handleApproveCustomQuote}
            onCancelOrder={handleCancelOrder}
            onCancelCustomOrder={handleCancelCustomOrder}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {activePage === 'admin' && (
          <AdminDashboardView
            user={
              firebaseUser
                ? {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || 'Admin',
                    email: resolvedUserEmail,
                  }
                : null
            }
            isAdmin={isAdmin}
            adminEmailHint={ADMIN_EMAIL}
            authLoading={authLoading}
            authError={authError}
            products={products}
            orders={combinedOrders}
            customOrders={combinedCustomOrders}
            customers={customers}
            storeSettings={storeSettings}
            onGoogleLogin={handleGoogleLogin}
            onGoogleRedirectLogin={handleGoogleRedirectLogin}
            onLogout={handleLogout}
            onSaveProduct={handleAdminSaveProduct}
            onDeleteProduct={handleAdminDeleteProduct}
            onToggleProductStock={handleAdminToggleProductStock}
            onSaveStoreSettings={handleAdminSaveStoreSettings}
            onUpdateOrder={handleAdminUpdateOrder}
            onUpdateCustomOrder={handleAdminUpdateCustomOrder}
          />
        )}
      </main>

      <Footer storeSettings={storeSettings} onNavigate={handleNavigate} />

      <MobileBottomNav
        activePage={activePage}
        cartCount={totalCartCount}
        wishlistOpen={wishlistOpen}
        onNavigate={(page) => {
          setWishlistOpen(false);
          setCartOpen(false);
          handleNavigate(page);
        }}
        onOpenWishlist={() => {
          setCartOpen(false);
          setWishlistOpen(true);
        }}
        onOpenCart={() => {
          setWishlistOpen(false);
          setCartOpen(true);
        }}
      />

      {/* Product Detail Modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          whatsappNumber={storeSettings.whatsappNumber}
          onClose={() => setDetailProduct(null)}
          onAddToCart={(p, color, size, qty) => {
            addProductToCart(p, color, size, qty);
            setDetailProduct(null);
            showToast(`"${p.name}" masuk ke keranjang.`);
          }}
          onBuyNow={(p, color, size, qty) => {
            addProductToCart(p, color, size, qty);
            setDetailProduct(null);
            setCheckoutOpen(true);
          }}
          onGoToCustom={(prefill) => {
            setDetailProduct(null);
            setPrefillCustomFlower(prefill);
            handleNavigate('custom');
          }}
        />
      )}

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={wishlistOpen}
        products={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onRemoveWishlist={handleToggleWishlist}
        onOpenDetail={(p) => setDetailProduct(p)}
        onQuickAdd={handleQuickAdd}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        orderNote={orderNote}
        onOrderNoteChange={setOrderNote}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        items={cartItems}
        initialNote={orderNote}
        storeSettings={storeSettings}
        user={
          firebaseUser
            ? {
                uid: firebaseUser.uid,
                name: firebaseUser.displayName || 'Pelanggan',
                email: firebaseUser.email || '',
              }
            : null
        }
        defaultName={customerProfile.name || firebaseUser?.displayName || ''}
        defaultWhatsapp={customerProfile.whatsapp || ''}
        defaultAddress={customerProfile.address || ''}
        onClose={() => setCheckoutOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onSubmitOrder={handleSubmitOrder}
        onOrderSuccess={(orderNumber, storageSource) => {
          setCheckoutOpen(false);
          setHighlightOrderNumber(orderNumber);
          setActivePage('akun');
          showToast(
            storageSource === 'cloud'
              ? `Pesanan ${orderNumber} berhasil dibuat!`
              : `Pesanan ${orderNumber} disimpan sementara di perangkat ini.`
          );
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-6 right-4 z-50 max-w-sm bg-[#6d2d42] text-white px-4 py-3 rounded-2xl shadow-xl border border-pink-300/30 flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-pink-200 shrink-0" />
          <span className="flex-1">{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg(null)} aria-label="Tutup notifikasi">
            <X className="w-3.5 h-3.5 text-pink-200" />
          </button>
        </div>
      )}
    </div>
  );
}
