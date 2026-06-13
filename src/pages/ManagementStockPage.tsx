import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { StockItem } from '../services/api';
import '../styles/management.css';
import { RefreshCcw, Clock, Printer, FileText, BarChart2, Clipboard, Bolt, HelpCircle } from 'lucide-react';

type StockRow = StockItem & { sku?: string; purchase_price?: number; selling_price?: number };

export default function ManagementStockPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<StockRow[]>([]);
  const [search, setSearch] = useState('');
  const [filterNeg, setFilterNeg] = useState(false);
  const [filterNonZero, setFilterNonZero] = useState(false);
  const [filterZero, setFilterZero] = useState(false);

  const load = useCallback(async () => {
    const [stock, products] = await Promise.all([api.getStock(), api.getProducts()]);
    const map = new Map(products.map((p) => [p.id, p]));
    setRows(stock.map((s) => {
      const p = map.get(s.product_id);
      return { ...s, sku: p?.sku, purchase_price: Number(p?.purchase_price || 0), selling_price: Number(p?.selling_price || 0) };
    }));
  }, []);

  useEffect(() => { load().catch(console.error); }, [load]);

  const filtered = useMemo(() => {
    let list = rows;
    if (filterNeg) list = list.filter((r) => Number(r.quantity) < 0);
    if (filterNonZero) list = list.filter((r) => Number(r.quantity) !== 0);
    if (filterZero) list = list.filter((r) => Number(r.quantity) === 0);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((r) => (r.product_name || '').toLowerCase().includes(q) || (r.sku || '').toLowerCase().includes(q));
    return list;
  }, [rows, search, filterNeg, filterNonZero, filterZero]);

  const totals = useMemo(() => {
    const cost = filtered.reduce((s, r) => s + Number(r.quantity) * (r.purchase_price || 0), 0);
    const value = filtered.reduce((s, r) => s + Number(r.quantity) * (r.selling_price || 0), 0);
    const low = filtered.filter((r) => r.is_low_stock).length;
    const neg = filtered.filter((r) => Number(r.quantity) < 0).length;
    const ok = filtered.filter((r) => !r.is_low_stock && Number(r.quantity) > 0).length;
    return { cost, value, low, neg, ok };
  }, [filtered]);

  const tools = [
    { Icon: RefreshCcw, label: 'Refresh', action: load },
    { Icon: Clock, label: 'Stock history', action: () => navigate('/management/reporting') },
    { Icon: Printer, label: 'Print', action: () => window.print() },
    { Icon: FileText, label: 'Save as PDF', action: () => alert('PDF — coming soon') },
    { Icon: BarChart2, label: 'Excel', action: () => alert('Excel — coming soon') },
    { Icon: Clipboard, label: 'Inventory count report', action: () => {} },
    { Icon: Bolt, label: 'Quick inventory', action: () => {} },
    { Icon: HelpCircle, label: 'Help', action: () => {} },
  ];

  return (
    <div className="mgmt-screen">
      <div className="mgmt-prod-toolbar">
        {tools.map((t) => (
          <button key={t.label} className="mgmt-prod-tool-btn" onClick={() => t.action()} title={t.label}>
            <span className="mgmt-prod-tool-icon"><t.Icon size={16} /></span><span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="mgmt-stock-filters">
        <span className="mgmt-stock-folder">📁 Products</span>
        <label><input type="checkbox" checked={filterNeg} onChange={(e) => setFilterNeg(e.target.checked)} /> Negative quantity</label>
        <label><input type="checkbox" checked={filterNonZero} onChange={(e) => setFilterNonZero(e.target.checked)} /> Non zero quantity</label>
        <label><input type="checkbox" checked={filterZero} onChange={(e) => setFilterZero(e.target.checked)} /> Zero quantity</label>
        <div className="mgmt-stock-badges">
          <span className="badge-red">{totals.neg}</span>
          <span className="badge-blue">{totals.low}</span>
          <span className="badge-green">{totals.ok}</span>
          <span className="mgmt-prod-count">Products count: {filtered.length}</span>
        </div>
      </div>

      <div className="mgmt-prod-list-bar">
        <div className="mgmt-prod-list-icons"><span>★</span><span>▥</span><span>#</span><span>🏷</span></div>
        <div className="mgmt-prod-search">
          <span>🔍</span>
          <input placeholder="Product name" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="mgmt-stock-table-wrap">
        <table className="mgmt-stock-table">
          <thead>
            <tr>
              <th>Code</th><th>Name</th><th>Quantity</th><th>Unit</th>
              <th>Cost price</th><th>Cost</th><th>Cost incl. tax</th><th>Value</th><th>Value incl. tax</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="mgmt-stock-empty">No stock records. Add products first.</td></tr>
            ) : filtered.map((r) => {
              const cost = Number(r.quantity) * (r.purchase_price || 0);
              const value = Number(r.quantity) * (r.selling_price || 0);
              return (
                <tr key={r.id} className={r.is_low_stock ? 'low' : ''}>
                  <td>{r.sku}</td>
                  <td>{r.product_name}</td>
                  <td>{r.quantity}</td>
                  <td>pc</td>
                  <td>₹{(r.purchase_price || 0).toFixed(2)}</td>
                  <td>₹{cost.toFixed(2)}</td>
                  <td>₹{cost.toFixed(2)}</td>
                  <td>₹{value.toFixed(2)}</td>
                  <td>₹{value.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mgmt-stock-footer">
        <div><span>Total cost</span><strong>₹{totals.cost.toFixed(2)}</strong></div>
        <div><span>Total cost inc. tax</span><strong>₹{totals.cost.toFixed(2)}</strong></div>
        <div><span>Total</span><strong>₹{totals.value.toFixed(2)}</strong></div>
        <div><span>Total inc. tax</span><strong>₹{totals.value.toFixed(2)}</strong></div>
      </div>
    </div>
  );
}
