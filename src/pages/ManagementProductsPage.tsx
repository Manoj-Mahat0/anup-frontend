import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '../services/api';
import type { Category, DiscountTax, Product, StockItem, Unit } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/management.css';
import { RefreshCcw, FolderPlus, Edit, Trash2, PlusSquare, Printer, FileText, Tag, ArrowUpDown, Download, Upload, HelpCircle } from 'lucide-react';

type PanelMode = 'product' | 'group' | null;
type ProductTab = 'details' | 'price' | 'stock' | 'comments' | 'image';
type GroupTab = 'details' | 'image';

const COLOR_OPTIONS = [
  { label: 'Transparent', value: 'transparent' },
  { label: 'Green', value: '#2d8f5f' },
  { label: 'Blue', value: '#3b7dd8' },
  { label: 'Red', value: '#e74c3c' },
  { label: 'Yellow', value: '#f39c12' },
  { label: 'Purple', value: '#9b59b6' },
];

const defaultProductForm = () => ({
  name: '',
  sku: '',
  barcode: '',
  category_id: 0,
  unit_id: 0,
  purchase_price: 0,
  selling_price: 0,
  markup: 0,
  tax_id: 0,
  price_includes_tax: 1,
  price_change_allowed: 0,
  description: '',
  internal_comments: '',
  is_active: 1,
  default_quantity: 1,
  is_service: 0,
  age_restriction: 0,
  color: 'transparent',
  image_name: '',
  tag_ids: [] as number[],
  supplier: '',
  reorder_point: 0,
  preferred_quantity: 0,
  low_stock_warning: 0,
  low_stock_warning_qty: 0,
});

const defaultGroupForm = () => ({
  name: '',
  description: '',
  color: 'transparent',
  image_name: '',
});

export default function ManagementProductsPage() {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [taxes, setTaxes] = useState<DiscountTax[]>([]);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<number | 'all'>('all');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState<PanelMode>(null);
  const [productTab, setProductTab] = useState<ProductTab>('details');
  const [groupTab, setGroupTab] = useState<GroupTab>('details');
  const [editProductId, setEditProductId] = useState<number | null>(null);
  const [editGroupId, setEditGroupId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState(defaultProductForm());
  const [groupForm, setGroupForm] = useState(defaultGroupForm());
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [p, c, u, t, s] = await Promise.all([
      api.getProducts(), api.getCategories(), api.getUnits(),
      api.getDiscountTaxes(), api.getStock(),
    ]);
    setProducts(p);
    setCategories(c);
    setUnits(u);
    setTaxes(t.filter((x) => x.type === 'tax' && x.is_active));
    setStocks(s);
  }, []);

  useEffect(() => { load().catch(console.error); }, [load]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (selectedGroupId !== 'all') list = list.filter((p) => p.category_id === selectedGroupId);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) ||
          (p.barcode && p.barcode.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [products, selectedGroupId, search]);

  const selectedProduct = products.find((p) => p.id === selectedProductId) || null;

  const calcSalePrice = (cost: number, markup: number) =>
    Math.round(cost * (1 + markup / 100) * 100) / 100;

  const loadStockIntoForm = (productId: number) => {
    const stock = stocks.find((s) => s.product_id === productId);
    if (stock) {
      setProductForm((f) => ({
        ...f,
        reorder_point: Number(stock.min_stock_level),
        low_stock_warning_qty: Number(stock.min_stock_level),
        low_stock_warning: Number(stock.min_stock_level) > 0 ? 1 : 0,
      }));
    }
  };

  const openNewProduct = () => {
    setEditProductId(null);
    setProductTab('details');
    setProductForm({
      ...defaultProductForm(),
      sku: String(products.length + 1),
      category_id: selectedGroupId !== 'all' ? selectedGroupId : categories[0]?.id || 0,
      unit_id: units[0]?.id || 0,
      tax_id: taxes[0]?.id || 0,
    });
    setPanel('product');
    setError('');
  };

  const openEditProduct = () => {
    if (!selectedProduct) return;
    const cost = Number(selectedProduct.purchase_price);
    const sale = Number(selectedProduct.selling_price);
    const markup = cost > 0 ? Math.round(((sale - cost) / cost) * 100) : 0;
    setEditProductId(selectedProduct.id);
    setProductTab('details');
    setProductForm({
      ...defaultProductForm(),
      name: selectedProduct.name,
      sku: selectedProduct.sku,
      barcode: selectedProduct.barcode || '',
      category_id: selectedProduct.category_id,
      unit_id: selectedProduct.unit_id,
      purchase_price: cost,
      selling_price: sale,
      markup,
      tax_id: taxes[0]?.id || 0,
      description: selectedProduct.description || '',
      is_active: selectedProduct.is_active,
      tag_ids: selectedProduct.tag_ids,
    });
    loadStockIntoForm(selectedProduct.id);
    setPanel('product');
    setError('');
  };

  const openNewGroup = () => {
    setEditGroupId(null);
    setGroupTab('details');
    setGroupForm(defaultGroupForm());
    setPanel('group');
    setError('');
  };

  const openEditGroup = () => {
    if (selectedGroupId === 'all') return;
    const cat = categories.find((c) => c.id === selectedGroupId);
    if (!cat) return;
    setEditGroupId(cat.id);
    setGroupTab('details');
    setGroupForm({ ...defaultGroupForm(), name: cat.name, description: cat.description || '' });
    setPanel('group');
    setError('');
  };

  const generateBarcode = () => {
    setProductForm((f) => ({ ...f, barcode: `890${Date.now().toString().slice(-10)}` }));
  };

  const updateCostOrMarkup = (field: 'purchase_price' | 'markup', value: number) => {
    setProductForm((f) => {
      const next = { ...f, [field]: value };
      next.selling_price = calcSalePrice(
        field === 'purchase_price' ? value : f.purchase_price,
        field === 'markup' ? value : f.markup,
      );
      return next;
    });
  };

  const saveStockSettings = async (productId: number) => {
    const stockList = await api.getStock();
    const stock = stockList.find((s) => s.product_id === productId);
    if (!stock) return;
    const minLevel = productForm.low_stock_warning
      ? productForm.low_stock_warning_qty
      : productForm.reorder_point;
    await api.updateStock(stock.id, {
      min_stock_level: minLevel,
      location: productForm.supplier ? `Supplier: ${productForm.supplier}` : stock.location,
    });
  };

  const saveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) { setError('Name is required'); setProductTab('details'); return; }
    setError('');
    const payload = {
      name: productForm.name,
      sku: productForm.sku || `SKU-${Date.now()}`,
      barcode: productForm.barcode || undefined,
      category_id: productForm.category_id,
      unit_id: productForm.unit_id,
      purchase_price: productForm.purchase_price,
      selling_price: productForm.selling_price,
      description: productForm.description,
      is_active: productForm.is_active,
      tag_ids: productForm.tag_ids,
    };
    try {
      let productId = editProductId;
      if (editProductId) {
        await api.updateProduct(editProductId, payload);
      } else {
        const created = await api.createProduct(payload);
        productId = created.id;
      }
      if (productId) await saveStockSettings(productId);
      setPanel(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const saveGroup = async (e: FormEvent) => {
    e.preventDefault();
    if (!groupForm.name.trim()) { setError('Name is required'); setGroupTab('details'); return; }
    setError('');
    try {
      const data = { name: groupForm.name, description: groupForm.description };
      if (editGroupId) await api.updateCategory(editGroupId, data);
      else await api.createCategory(data);
      setPanel(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const deleteProduct = async () => {
    if (!selectedProduct || !confirm(`Delete "${selectedProduct.name}"?`)) return;
    await api.deleteProduct(selectedProduct.id);
    setSelectedProductId(null);
    load();
  };

  const deleteGroup = async () => {
    if (selectedGroupId === 'all') return;
    const cat = categories.find((c) => c.id === selectedGroupId);
    if (!cat || !confirm(`Delete group "${cat.name}"?`)) return;
    await api.deleteCategory(selectedGroupId);
    setSelectedGroupId('all');
    load();
  };

  const resetStockDefaults = () => {
    setProductForm((f) => ({
      ...f, supplier: '', reorder_point: 0, preferred_quantity: 0,
      low_stock_warning: 0, low_stock_warning_qty: 0,
    }));
  };

  const handleImageBrowse = (target: 'product' | 'group', file?: File) => {
    if (!file) return;
    if (target === 'product') setProductForm((f) => ({ ...f, image_name: file.name }));
    else setGroupForm((f) => ({ ...f, image_name: file.name }));
  };

  const canSaveProduct = productForm.name.trim().length > 0 && isAdmin;
  const canSaveGroup = groupForm.name.trim().length > 0 && isAdmin;

  const ImageColorFields = ({
    color, imageName, onColor, onClear,
  }: { color: string; imageName: string; onColor: (v: string) => void; onClear: () => void }) => (
    <>
      <div className="mgmt-field">
        <label>Color</label>
        <div className="mgmt-color-select">
          <span className="mgmt-color-swatch" style={{ background: color === 'transparent' ? 'var(--bg-hover)' : color }} />
          <select value={color} onChange={(e) => onColor(e.target.value)}>
            {COLOR_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
      </div>
      <div className="mgmt-field">
        <label>Image</label>
        <div className="mgmt-image-btns">
          <label className="mgmt-browse-btn">
            Browse
            <input type="file" accept="image/*" hidden onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImageBrowse(panel === 'product' ? 'product' : 'group', f);
            }} />
          </label>
          <button type="button" className="mgmt-browse-btn" onClick={onClear}>Clear</button>
        </div>
        {imageName && <p className="mgmt-image-name">{imageName}</p>}
      </div>
    </>
  );

  const tools = [
    { Icon: RefreshCcw, label: 'Refresh', action: load, disabled: false },
    { Icon: FolderPlus, label: 'New group', action: openNewGroup, disabled: !isAdmin },
    { Icon: Edit, label: 'Edit group', action: openEditGroup, disabled: !isAdmin || selectedGroupId === 'all' },
    { Icon: Trash2, label: 'Delete group', action: deleteGroup, disabled: !isAdmin || selectedGroupId === 'all' },
    { Icon: PlusSquare, label: 'New product', action: openNewProduct, disabled: !isAdmin, primary: true },
    { Icon: Edit, label: 'Edit product', action: openEditProduct, disabled: !isAdmin || !selectedProduct },
    { Icon: Trash2, label: 'Delete product', action: deleteProduct, disabled: !isAdmin || !selectedProduct },
    { Icon: Printer, label: 'Print', action: () => window.print(), disabled: false },
    { Icon: FileText, label: 'Save as PDF', action: () => alert('PDF export — coming soon'), disabled: false },
    { Icon: Tag, label: 'Price tags', action: () => alert('Price tags — coming soon'), disabled: false },
    { Icon: ArrowUpDown, label: 'Sorting', action: () => {}, disabled: false },
    { Icon: Download, label: 'Import', action: () => {}, disabled: false },
    { Icon: Upload, label: 'Export', action: () => {}, disabled: false },
    { Icon: HelpCircle, label: 'Help', action: () => {}, disabled: false },
  ];

  return (
    <div className="mgmt-products">
      <div className="mgmt-prod-toolbar">
        {tools.map((btn) => (
          <button key={btn.label} className={`mgmt-prod-tool-btn ${btn.primary ? 'primary' : ''}`}
            onClick={() => btn.action()} disabled={!!btn.disabled} title={btn.label}>
            <span className="mgmt-prod-tool-icon"><btn.Icon size={16} /></span>
            <span>{btn.label}</span>
          </button>
        ))}
      </div>

      <div className="mgmt-prod-body">
        <div className="mgmt-prod-groups">
          <button className={`mgmt-prod-group-item ${selectedGroupId === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedGroupId('all')}><span>📁</span> Products</button>
          {categories.map((c) => (
            <button key={c.id} className={`mgmt-prod-group-item ${selectedGroupId === c.id ? 'active' : ''}`}
              onClick={() => setSelectedGroupId(c.id)}><span>📂</span> {c.name}</button>
          ))}
        </div>

        <div className="mgmt-prod-list-area">
          <div className="mgmt-prod-list-bar">
            <div className="mgmt-prod-list-icons"><span>★</span><span>☰</span><span>#</span><span>🏷</span></div>
            <div className="mgmt-prod-search">
              <span>🔍</span>
              <input placeholder="Product name" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <span className="mgmt-prod-count">Products count: {filteredProducts.length}</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mgmt-prod-empty">
              <div className="mgmt-prod-empty-icon">🚫</div>
              <p>Selected group contains no products</p>
              {isAdmin && (
                <p className="mgmt-prod-empty-links">
                  <button onClick={openNewProduct}>Add new product</button>
                  {' or '}
                  <button onClick={openNewGroup}>new product group</button>
                </p>
              )}
            </div>
          ) : (
            <table className="mgmt-prod-table">
              <thead>
                <tr><th>Code</th><th>Name</th><th>Barcode</th><th>Unit</th><th>Price</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className={selectedProductId === p.id ? 'selected' : ''}
                    onClick={() => setSelectedProductId(p.id)} onDoubleClick={openEditProduct}>
                    <td>{p.sku}</td><td>{p.name}</td><td>{p.barcode || '—'}</td>
                    <td>{p.unit_name}</td><td>₹{p.selling_price}</td>
                    <td><span className={`mgmt-status ${p.is_active ? 'on' : 'off'}`}>{p.is_active ? 'Active' : 'Inactive'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {panel === 'product' && (
          <aside className="mgmt-prod-panel">
            <div className="mgmt-prod-panel-head">
              <span>{editProductId ? 'Edit product' : 'New product'}</span>
              <button onClick={() => setPanel(null)}>›</button>
            </div>
            <div className="mgmt-prod-tabs">
              {(['details', 'price', 'stock', 'comments', 'image'] as ProductTab[]).map((tab) => (
                <button key={tab} className={productTab === tab ? 'active' : ''} onClick={() => setProductTab(tab)}>
                  {tab === 'details' && 'Details'}
                  {tab === 'price' && 'Price & tax'}
                  {tab === 'stock' && 'Stock control'}
                  {tab === 'comments' && 'Comments'}
                  {tab === 'image' && 'Image & color'}
                </button>
              ))}
            </div>

            <form className="mgmt-prod-panel-form" onSubmit={saveProduct}>
              {error && <div className="alert alert-error">{error}</div>}

              {productTab === 'details' && (
                <>
                  <div className="mgmt-field">
                    <label>Name *</label>
                    <input className={!productForm.name.trim() ? 'invalid' : ''} value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
                  </div>
                  <div className="mgmt-field">
                    <label>Code</label>
                    <input value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} />
                  </div>
                  <div className="mgmt-field">
                    <label>Barcode</label>
                    <input value={productForm.barcode} onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })} />
                    <button type="button" className="mgmt-link-btn" onClick={generateBarcode}>Generate barcode</button>
                  </div>
                  <div className="mgmt-field">
                    <label>Unit of measurement</label>
                    <select value={productForm.unit_id} onChange={(e) => setProductForm({ ...productForm, unit_id: Number(e.target.value) })}>
                      {units.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.short_name})</option>)}
                    </select>
                  </div>
                  <div className="mgmt-field">
                    <label>Group</label>
                    <select value={productForm.category_id} onChange={(e) => setProductForm({ ...productForm, category_id: Number(e.target.value) })}>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="mgmt-toggles">
                    <label className="mgmt-toggle"><span>Active</span>
                      <input type="checkbox" checked={!!productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                    <label className="mgmt-toggle"><span>Default quantity</span>
                      <input type="checkbox" checked={productForm.default_quantity === 1} onChange={(e) => setProductForm({ ...productForm, default_quantity: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                    <label className="mgmt-toggle"><span>Service (not using stock)</span>
                      <input type="checkbox" checked={!!productForm.is_service} onChange={(e) => setProductForm({ ...productForm, is_service: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                  </div>
                  <div className="mgmt-field mgmt-field-inline">
                    <label>Age restriction</label>
                    <input type="number" min="0" value={productForm.age_restriction}
                      onChange={(e) => setProductForm({ ...productForm, age_restriction: Number(e.target.value) })} />
                    <span>year(s)</span>
                  </div>
                  <div className="mgmt-field">
                    <label>Description</label>
                    <textarea rows={4} value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
                  </div>
                </>
              )}

              {productTab === 'price' && (
                <>
                  <div className="mgmt-field">
                    <label>Taxes <span className="mgmt-help">?</span></label>
                    <select value={productForm.tax_id} onChange={(e) => setProductForm({ ...productForm, tax_id: Number(e.target.value) })}>
                      <option value={0}>Add tax to product</option>
                      {taxes.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.value}%)</option>)}
                    </select>
                  </div>
                  <div className="mgmt-field">
                    <label>Cost</label>
                    <input type="number" step="0.01" value={productForm.purchase_price}
                      onChange={(e) => updateCostOrMarkup('purchase_price', Number(e.target.value))} />
                  </div>
                  <div className="mgmt-field">
                    <label>Markup</label>
                    <div className="mgmt-input-suffix">
                      <input type="number" step="0.01" value={productForm.markup}
                        onChange={(e) => updateCostOrMarkup('markup', Number(e.target.value))} />
                      <span>%</span>
                    </div>
                  </div>
                  <div className="mgmt-field">
                    <label>Sale price</label>
                    <input type="number" step="0.01" value={productForm.selling_price}
                      onChange={(e) => setProductForm({ ...productForm, selling_price: Number(e.target.value) })} />
                  </div>
                  <div className="mgmt-toggles">
                    <label className="mgmt-toggle"><span>Price includes tax</span>
                      <input type="checkbox" checked={!!productForm.price_includes_tax}
                        onChange={(e) => setProductForm({ ...productForm, price_includes_tax: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                    <label className="mgmt-toggle"><span>Price change allowed</span>
                      <input type="checkbox" checked={!!productForm.price_change_allowed}
                        onChange={(e) => setProductForm({ ...productForm, price_change_allowed: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                  </div>
                </>
              )}

              {productTab === 'stock' && (
                <>
                  <div className="mgmt-info-box">
                    <span className="mgmt-info-icon">ℹ</span>
                    <p>Set low stock quantity rules that can be used as a stock reorder point. <button type="button" className="mgmt-link-btn">Learn more</button></p>
                  </div>
                  <div className="mgmt-field">
                    <label>Supplier</label>
                    <select value={productForm.supplier} onChange={(e) => setProductForm({ ...productForm, supplier: e.target.value })}>
                      <option value="">(none)</option>
                      <option value="Default Supplier">Default Supplier</option>
                      <option value="Local Vendor">Local Vendor</option>
                    </select>
                  </div>
                  <div className="mgmt-field">
                    <label>Reorder point</label>
                    <input type="number" min="0" value={productForm.reorder_point}
                      onChange={(e) => setProductForm({ ...productForm, reorder_point: Number(e.target.value) })} />
                  </div>
                  <div className="mgmt-field">
                    <label>Preferred quantity</label>
                    <input type="number" min="0" value={productForm.preferred_quantity}
                      onChange={(e) => setProductForm({ ...productForm, preferred_quantity: Number(e.target.value) })} />
                  </div>
                  <div className="mgmt-toggles">
                    <label className="mgmt-toggle"><span>Low stock warning</span>
                      <input type="checkbox" checked={!!productForm.low_stock_warning}
                        onChange={(e) => setProductForm({ ...productForm, low_stock_warning: e.target.checked ? 1 : 0 })} />
                      <span className="mgmt-toggle-slider" /></label>
                  </div>
                  <div className="mgmt-field">
                    <label>Low stock warning quantity</label>
                    <input type="number" min="0" value={productForm.low_stock_warning_qty}
                      disabled={!productForm.low_stock_warning}
                      onChange={(e) => setProductForm({ ...productForm, low_stock_warning_qty: Number(e.target.value) })} />
                  </div>
                  <button type="button" className="mgmt-link-btn" onClick={resetStockDefaults}>Reset to default</button>
                </>
              )}

              {productTab === 'comments' && (
                <div className="mgmt-field">
                  <label>Comments</label>
                  <textarea rows={8} value={productForm.internal_comments}
                    onChange={(e) => setProductForm({ ...productForm, internal_comments: e.target.value })}
                    placeholder="Add internal comments about this product..." />
                </div>
              )}

              {productTab === 'image' && (
                <ImageColorFields
                  color={productForm.color}
                  imageName={productForm.image_name}
                  onColor={(v) => setProductForm({ ...productForm, color: v })}
                  onClear={() => setProductForm({ ...productForm, image_name: '' })}
                />
              )}

              <div className="mgmt-prod-panel-footer">
                <button type="submit" className="mgmt-save-btn" disabled={!canSaveProduct}>✓ Save</button>
                <button type="button" className="mgmt-cancel-btn" onClick={() => setPanel(null)}>✕ Cancel</button>
              </div>
            </form>
          </aside>
        )}

        {panel === 'group' && (
          <aside className="mgmt-prod-panel">
            <div className="mgmt-prod-panel-head">
              <span>{editGroupId ? 'Edit group' : 'New group'}</span>
              <button onClick={() => setPanel(null)}>›</button>
            </div>
            <div className="mgmt-prod-tabs">
              <button className={groupTab === 'details' ? 'active' : ''} onClick={() => setGroupTab('details')}>Details</button>
              <button className={groupTab === 'image' ? 'active' : ''} onClick={() => setGroupTab('image')}>Image & color</button>
            </div>
            <form className="mgmt-prod-panel-form" onSubmit={saveGroup}>
              {error && <div className="alert alert-error">{error}</div>}
              {groupTab === 'details' && (
                <>
                  <div className="mgmt-field">
                    <label>Name *</label>
                    <input className={!groupForm.name.trim() ? 'invalid' : ''} value={groupForm.name}
                      onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })} />
                  </div>
                  <div className="mgmt-field">
                    <label>Group</label>
                    <select disabled><option>Products</option></select>
                  </div>
                  <div className="mgmt-field">
                    <label>Description</label>
                    <textarea rows={3} value={groupForm.description}
                      onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })} />
                  </div>
                </>
              )}
              {groupTab === 'image' && (
                <ImageColorFields
                  color={groupForm.color}
                  imageName={groupForm.image_name}
                  onColor={(v) => setGroupForm({ ...groupForm, color: v })}
                  onClear={() => setGroupForm({ ...groupForm, image_name: '' })}
                />
              )}
              <div className="mgmt-prod-panel-footer">
                <button type="submit" className="mgmt-save-btn" disabled={!canSaveGroup}>✓ Save</button>
                <button type="button" className="mgmt-cancel-btn" onClick={() => setPanel(null)}>✕ Cancel</button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
