import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Modal from '../components/Modal';
import PosDrawer from '../components/PosDrawer';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { DiscountTax, PaymentMode, Product, StockItem } from '../services/api';
import {
  Search, Star, Barcode, Hash, Tags, X, Plus, PlusCircle, CreditCard,
  Percent, MessageSquare, UserPlus, Save, CornerUpLeft, Lock, ArrowRightLeft,
  MoreHorizontal, Trash2, Package2, ShoppingCart, Clock
} from 'lucide-react';
import '../styles/pos.css';

interface CartItem {
  productId: number;
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

const GRID_ACTIONS = [
  { icon: CreditCard, label: 'Drawer', title: 'Cash drawer' },
  { icon: Package2, label: 'Service' },
  { icon: Percent, label: 'Discount', kbd: 'F2', action: 'discount' as const },
  { icon: MessageSquare, label: 'Comment', action: 'comment' as const },
  { icon: UserPlus, label: 'Customer', action: 'customer' as const },
  { icon: Save, label: 'Save sale', kbd: 'F9' },
  { icon: CornerUpLeft, label: 'Refund' },
  { icon: Lock, label: 'Lock' },
  { icon: ArrowRightLeft, label: 'Transfer', kbd: 'F7' },
  { icon: MoreHorizontal, label: 'More', action: 'more' as const, more: true },
];

export default function HomePage() {
  const { fullName, role } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>([]);
  const [taxes, setTaxes] = useState<DiscountTax[]>([]);
  const [discounts, setDiscounts] = useState<DiscountTax[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [customer, setCustomer] = useState('');
  const [comment, setComment] = useState('');

  const [searchOpen, setSearchOpen] = useState(false);
  const [qtyOpen, setQtyOpen] = useState(false);
  const [qtyValue, setQtyValue] = useState(1);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paymentMsg, setPaymentMsg] = useState('');
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
  );

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    }, 30000);
    return () => clearInterval(t);
  }, []);

  const loadCatalog = useCallback(() => {
    Promise.all([
      api.getProducts(),
      api.getStock(),
      api.getPaymentModes(),
      api.getDiscountTaxes(),
    ]).then(([p, s, modes, dt]) => {
      setProducts(p.filter((x) => x.is_active));
      setStock(s);
      setPaymentModes(modes.filter((x) => x.is_active));
      setTaxes(dt.filter((x) => x.type === 'tax' && x.is_active));
      setDiscounts(dt.filter((x) => x.type === 'discount' && x.is_active));
      if (modes.length) setPaymentMode(modes[0].name);
    }).catch(console.error);
  }, []);

  useEffect(() => { loadCatalog(); }, [loadCatalog]);

  const stockByProduct = useMemo(() => {
    const map = new Map<number, StockItem>();
    stock.forEach((s) => map.set(s.product_id, s));
    return map;
  }, [stock]);

  const getStockQty = useCallback(
    (productId: number) => Number(stockByProduct.get(productId)?.quantity ?? 0),
    [stockByProduct],
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products.slice(0, 12);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)),
    );
  }, [products, search]);

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.price, 0),
    [cart],
  );

  const defaultTax = taxes.find((t) => t.value_type === 'percentage');
  const taxRate = defaultTax ? Number(defaultTax.value) : 0;
  const discountAmount = (subtotal * discountPct) / 100;
  const taxable = subtotal - discountAmount;
  const taxAmount = (taxable * taxRate) / 100;
  const total = taxable + taxAmount;

  const addToCart = useCallback((product: Product, qty = 1) => {
    const available = getStockQty(product.id);
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id);
      const currentQty = idx >= 0 ? prev[idx].quantity : 0;
      const newQty = currentQty + qty;
      if (newQty > available) {
        setPaymentMsg(`Insufficient stock for ${product.name}. Available: ${available}`);
        return prev;
      }
      setPaymentMsg('');
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: newQty };
        setSelectedIndex(idx);
        return next;
      }
      setSelectedIndex(prev.length);
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          sku: product.sku,
          quantity: qty,
          price: Number(product.selling_price),
        },
      ];
    });
    setSearch('');
    setSearchOpen(false);
  }, [getStockQty]);

  const removeSelected = () => {
    if (selectedIndex === null) return;
    setCart((prev) => prev.filter((_, i) => i !== selectedIndex));
    setSelectedIndex(null);
  };

  const newSale = () => {
    setCart([]);
    setSelectedIndex(null);
    setSearch('');
    setDiscountPct(0);
    setCustomer('');
    setComment('');
    setPaymentMsg('');
    if (paymentModes.length) setPaymentMode(paymentModes[0].name);
  };

  const voidOrder = () => {
    if (cart.length && !window.confirm('Void this order?')) return;
    newSale();
  };

  const handlePayment = async () => {
    if (!cart.length) {
      setPaymentMsg('Add products before payment.');
      return;
    }
    try {
      for (const item of cart) {
        await api.createStockTransaction({
          product_id: item.productId,
          transaction_type: 'out',
          quantity: item.quantity,
          notes: `POS sale | ${paymentMode}${customer ? ` | ${customer}` : ''}${comment ? ` | ${comment}` : ''}`,
        });
      }
      setPaymentMsg(`Payment successful! Total: ₹${total.toFixed(2)} via ${paymentMode}`);
      loadCatalog();
      setTimeout(newSale, 2000);
    } catch (err) {
      setPaymentMsg(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  const handleGridAction = (action?: 'discount' | 'comment' | 'customer' | 'more') => {
    if (action === 'discount') setDiscountOpen(true);
    if (action === 'comment') setCommentOpen(true);
    if (action === 'customer') setCustomerOpen(true);
    if (action === 'more') setDrawerOpen(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F3') { e.preventDefault(); setSearchOpen(true); searchRef.current?.focus(); }
      if (e.key === 'F8') { e.preventDefault(); newSale(); }
      if (e.key === 'F10') { e.preventDefault(); handlePayment(); }
      if (e.key === 'F12' && paymentModes[0]) { e.preventDefault(); setPaymentMode(paymentModes[0].name); }
      if (e.key === 'F2') { e.preventDefault(); setDiscountOpen(true); }
      if (e.key === 'F4' && selectedIndex !== null) { e.preventDefault(); setQtyValue(cart[selectedIndex]?.quantity || 1); setQtyOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cart, selectedIndex, paymentModes, total]);

  return (
    <div className="pos-screen">
      <header className="pos-topbar">
        <div className="pos-brand-mini">
          <div className="pos-brand-icon">
            <Package2 size={18} />
          </div>
          <div className="pos-brand-text">
            <span className="pos-brand-name">GreenStock</span>
            <span className="pos-brand-tag">Premium POS</span>
          </div>
        </div>

        <div className="pos-topbar-icons">
          <button type="button" className="pos-icon-btn" title="Favorites"><Star size={15} /></button>
          <button type="button" className="pos-icon-btn" title="Barcode scan"><Barcode size={15} /></button>
          <button type="button" className="pos-icon-btn" title="SKU lookup"><Hash size={15} /></button>
          <button type="button" className="pos-icon-btn" title="Tags"><Tags size={15} /></button>
        </div>

        <div className="pos-search-wrap">
          <span className="pos-search-icon"><Search size={15} /></span>
          <input
            ref={searchRef}
            className="pos-search-input"
            placeholder="Search products by name, SKU or barcode (F3)"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
          />
          {searchOpen && search && (
            <div className="pos-search-dropdown">
              {filteredProducts.length === 0 ? (
                <div className="pos-search-empty">No products found</div>
              ) : (
                filteredProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="pos-search-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => addToCart(p)}
                  >
                    <span>{p.name}</span>
                    <span className="pos-search-meta">
                      <span className={`pos-stock-badge ${getStockQty(p.id) <= 0 ? 'out' : getStockQty(p.id) <= 5 ? 'low' : ''}`}>
                        {getStockQty(p.id)} in stock
                      </span>
                      {p.sku} · ₹{p.selling_price}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className="pos-topbar-meta">
          <span className="pos-meta-pill">
            <ShoppingCart size={13} />
            <strong>{itemCount}</strong> items
          </span>
          <span className="pos-meta-pill">
            <Clock size={13} />
            {clock}
          </span>
        </div>
      </header>

      <div className="pos-body">
        <div className="pos-left">
          <div className="pos-cart-header">
            <span className="pos-cart-title">Current sale</span>
            <div className="pos-cart-badges">
              {customer && <span className="pos-cart-badge active">{customer}</span>}
              {discountPct > 0 && <span className="pos-cart-badge active">{discountPct}% off</span>}
              <span className="pos-cart-badge">{fullName} · {role}</span>
            </div>
          </div>

          <div className="pos-cart-scroll">
            <table className="pos-cart-table">
              <thead>
                <tr>
                  <th>Product name</th>
                  <th>Stock</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="pos-empty-msg">
                      <div className="pos-empty-inner">
                        <div className="pos-empty-icon">
                          <Package2 size={24} />
                        </div>
                        <div className="pos-empty-text">
                          No items in cart
                          <div className="pos-empty-hint">Press F3 to search products</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  cart.map((item, i) => {
                    const inStock = getStockQty(item.productId);
                    const overStock = item.quantity > inStock;
                    return (
                      <tr
                        key={`${item.productId}-${i}`}
                        className={`${selectedIndex === i ? 'pos-row-selected' : ''}${overStock ? ' pos-row-overstock' : ''}`}
                        onClick={() => setSelectedIndex(i)}
                      >
                        <td>{item.name}</td>
                        <td>
                          <span className={`pos-stock-cell ${overStock ? 'out' : inStock <= 5 ? 'low' : 'ok'}`}>
                            {inStock}
                          </span>
                        </td>
                        <td>{item.quantity}</td>
                        <td>₹{item.price.toFixed(2)}</td>
                        <td>₹{(item.quantity * item.price).toFixed(2)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="pos-totals">
            <div className="pos-total-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {discountPct > 0 && (
              <div className="pos-total-row">
                <span>Discount ({discountPct}%)</span>
                <span>-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="pos-total-row">
              <span>Tax ({taxRate}%)</span>
              <span>₹{taxAmount.toFixed(2)}</span>
            </div>
            <div className="pos-total-grand">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          {paymentMsg && (
            <div className={`pos-payment-msg ${paymentMsg.includes('successful') ? 'success' : 'error'}`}>
              {paymentMsg}
            </div>
          )}
        </div>

        <aside className="pos-right">
          <div className="pos-panel-section">
            <div className="pos-section-label">Quick actions</div>
            <div className="pos-action-row">
              <button type="button" className="pos-action-btn pos-action-danger" onClick={removeSelected} disabled={selectedIndex === null}>
                <X size={16} />
                <span>Delete</span>
              </button>
              <button type="button" className="pos-action-btn" onClick={() => { setSearchOpen(true); searchRef.current?.focus(); }}>
                <Search size={16} />
                <span>Search</span>
                <kbd>F3</kbd>
              </button>
              <button
                type="button"
                className="pos-action-btn"
                onClick={() => { if (selectedIndex !== null) { setQtyValue(cart[selectedIndex].quantity); setQtyOpen(true); } }}
                disabled={selectedIndex === null}
              >
                <PlusCircle size={16} />
                <span>Qty</span>
                <kbd>F4</kbd>
              </button>
              <button type="button" className="pos-action-btn pos-action-primary" onClick={newSale}>
                <Plus size={18} />
                <span>New</span>
                <kbd>F8</kbd>
              </button>
            </div>
          </div>

          <div className="pos-panel-section">
            <div className="pos-section-label">Payment method</div>
            <div className="pos-payment-modes">
              {paymentModes.map((mode, i) => (
                <button
                  key={mode.id}
                  type="button"
                  className={`pos-pay-mode ${paymentMode === mode.name ? 'active' : ''}`}
                  onClick={() => setPaymentMode(mode.name)}
                >
                  {mode.name}
                  {i === 0 && <kbd>F12</kbd>}
                </button>
              ))}
            </div>
          </div>

          <div className="pos-panel-section pos-panel-grow">
            <div className="pos-section-label">Functions</div>
            <div className="pos-grid">
              {GRID_ACTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`pos-grid-btn${item.more ? ' pos-grid-btn-more' : ''}`}
                    title={item.title}
                    onClick={() => handleGridAction(item.action)}
                  >
                    <span className="pos-grid-icon-wrap">
                      <Icon size={15} />
                    </span>
                    <span>{item.label}</span>
                    {item.kbd && <kbd>{item.kbd}</kbd>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pos-footer-actions">
            <button type="button" className="pos-pay-btn" onClick={handlePayment} disabled={!cart.length}>
              <span>Pay ₹{total.toFixed(2)}</span>
              <kbd>F10</kbd>
            </button>
            <button type="button" className="pos-void-btn" onClick={voidOrder}>
              <Trash2 size={15} />
              <span>Void order</span>
            </button>
          </div>
        </aside>
      </div>

      {qtyOpen && selectedIndex !== null && (
        <Modal title="Change Quantity" onClose={() => setQtyOpen(false)}>
          <div className="form-group">
            <label>Quantity for {cart[selectedIndex]?.name}</label>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Available stock: <strong style={{ color: 'var(--accent-bright)' }}>{getStockQty(cart[selectedIndex].productId)}</strong>
            </p>
            <input
              className="form-control"
              type="number"
              min="1"
              max={getStockQty(cart[selectedIndex].productId)}
              value={qtyValue}
              onChange={(e) => setQtyValue(Number(e.target.value))}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setQtyOpen(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={() => {
              const maxQty = getStockQty(cart[selectedIndex].productId);
              if (qtyValue > maxQty) {
                setPaymentMsg(`Insufficient stock. Available: ${maxQty}`);
                return;
              }
              setCart((prev) => prev.map((item, i) => i === selectedIndex ? { ...item, quantity: qtyValue } : item));
              setQtyOpen(false);
            }}>Update</button>
          </div>
        </Modal>
      )}

      {discountOpen && (
        <Modal title="Apply Discount" onClose={() => setDiscountOpen(false)}>
          <div className="form-group">
            <label>Discount %</label>
            <input className="form-control" type="number" min="0" max="100" value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} />
          </div>
          {discounts.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {discounts.map((d) => (
                <button key={d.id} type="button" className="btn btn-secondary btn-sm" onClick={() => setDiscountPct(Number(d.value))}>
                  {d.name} ({d.value}%)
                </button>
              ))}
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-primary" onClick={() => setDiscountOpen(false)}>Apply</button>
          </div>
        </Modal>
      )}

      {customerOpen && (
        <Modal title="Customer" onClose={() => setCustomerOpen(false)}>
          <div className="form-group">
            <label>Customer name</label>
            <input className="form-control" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Walk-in customer" />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-primary" onClick={() => setCustomerOpen(false)}>Save</button>
          </div>
        </Modal>
      )}

      {commentOpen && (
        <Modal title="Comment" onClose={() => setCommentOpen(false)}>
          <div className="form-group">
            <label>Order comment</label>
            <textarea className="form-control" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-primary" onClick={() => setCommentOpen(false)}>Save</button>
          </div>
        </Modal>
      )}

      <PosDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
