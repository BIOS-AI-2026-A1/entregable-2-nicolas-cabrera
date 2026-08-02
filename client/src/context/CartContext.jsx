import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';

const STORAGE_KEY = 'tienda-pc:cart';

const CartContext = createContext(null);

/** Lee el carrito de localStorage. Un dato corrupto no debe romper la app. */
function readStoredItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const { product, quantity } = action;
      const id = product.id || product._id;
      const existing = items.find((item) => item.id === id);

      if (existing) {
        return items.map((item) =>
          item.id === id
            ? { ...item, quantity: clampQuantity(item.quantity + quantity, item.stock) }
            : item
        );
      }

      // Se guarda una copia mínima del producto: el carrito tiene que poder
      // renderizarse sin volver a pedirle nada a la API.
      return [
        ...items,
        {
          id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: product.price,
          image: product.image,
          stock: product.stock,
          quantity: clampQuantity(quantity, product.stock),
        },
      ];
    }

    case 'setQuantity': {
      if (action.quantity < 1) return items.filter((item) => item.id !== action.id);
      return items.map((item) =>
        item.id === action.id
          ? { ...item, quantity: clampQuantity(action.quantity, item.stock) }
          : item
      );
    }

    case 'remove':
      return items.filter((item) => item.id !== action.id);

    case 'clear':
      return [];

    default:
      return items;
  }
}

/** Nunca se puede agregar más de lo que hay en stock. */
function clampQuantity(quantity, stock) {
  const max = typeof stock === 'number' && stock > 0 ? stock : 99;
  return Math.max(1, Math.min(quantity, max));
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, readStoredItems);
  const [isOpen, setIsOpen] = useState(false);

  // Vuelos activos de la animación "el producto viaja al carrito".
  const [flights, setFlights] = useState([]);
  // Elemento del botón del carrito: es el destino de esos vuelos.
  const cartTargetRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Modo privado o cuota llena: el carrito sigue funcionando en memoria.
    }
  }, [items]);

  const registerCartTarget = useCallback((node) => {
    cartTargetRef.current = node;
  }, []);

  const addItem = useCallback((product, originEl, quantity = 1) => {
    dispatch({ type: 'add', product, quantity });

    const target = cartTargetRef.current;
    // Sin origen o sin destino no hay animación posible; el ítem se agrega igual.
    if (!originEl || !target) return;

    // Se respeta prefers-reduced-motion: el vuelo se saltea y solo pulsa el badge.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const from = originEl.getBoundingClientRect();
    const to = target.getBoundingClientRect();

    setFlights((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random()}`,
        image: product.image,
        from: { x: from.left, y: from.top, width: from.width, height: from.height },
        to: {
          x: to.left + to.width / 2 - from.width / 2,
          y: to.top + to.height / 2 - from.height / 2,
        },
      },
    ]);
  }, []);

  const endFlight = useCallback((id) => {
    setFlights((current) => current.filter((flight) => flight.id !== id));
  }, []);

  const value = useMemo(() => {
    const count = items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);

    return {
      items,
      count,
      subtotal,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      setOpen: setIsOpen,
      addItem,
      removeItem: (id) => dispatch({ type: 'remove', id }),
      setQuantity: (id, quantity) => dispatch({ type: 'setQuantity', id, quantity }),
      clear: () => dispatch({ type: 'clear' }),
      flights,
      endFlight,
      registerCartTarget,
    };
  }, [items, isOpen, addItem, flights, endFlight, registerCartTarget]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return context;
}
