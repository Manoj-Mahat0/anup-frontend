import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

interface CashEntry {
  id: number;
  type: 'in' | 'out';
  amount: number;
  description: string;
  created_at: string;
}

const STORAGE_KEY = 'greenstock_cash_entries';

export default function CashInOutPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [entries, setEntries] = useState<CashEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setEntries(JSON.parse(saved));
  }, []);

  const saveEntry = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return;
    const entry: CashEntry = {
      id: Date.now(),
      type: mode,
      amount: amt,
      description,
      created_at: new Date().toISOString(),
    };
    const next = [entry, ...entries];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setEntries(next);
    setAmount('');
    setDescription('');
  };

  return (
    <div className="cash-page">
      <header className="cash-header">
        <h2>Cash In / Out</h2>
        <button className="mgmt-close-btn" onClick={() => navigate('/home')}>✕</button>
      </header>

      <div className="cash-modes">
        <button className={`cash-mode-btn ${mode === 'in' ? 'active' : ''}`} onClick={() => setMode('in')}>
          <span className="cash-mode-icon">↓</span> Add cash
        </button>
        <button className={`cash-mode-btn ${mode === 'out' ? 'active' : ''}`} onClick={() => setMode('out')}>
          <span className="cash-mode-icon">↑</span> Remove cash
        </button>
        <button className="cash-drawer-btn" onClick={() => alert('Cash drawer opened')}>
          <span>💰</span> Cash drawer
        </button>
      </div>

      <form className="cash-form" onSubmit={saveEntry}>
        <div className="mgmt-field">
          <label>Amount</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className={!amount ? 'invalid' : ''}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </div>
        <div className="mgmt-field">
          <label>Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter the reason for adding or removing cash..."
          />
        </div>
        <div className="cash-entries-head">Cash entries ({entries.length})</div>
        <div className="cash-entries-list">
          {entries.length === 0 ? (
            <p className="mgmt-no-data">No records</p>
          ) : entries.map((e) => (
            <div key={e.id} className={`cash-entry ${e.type}`}>
              <span>{e.type === 'in' ? '+' : '−'}₹{e.amount.toFixed(2)}</span>
              <span>{e.description || '—'}</span>
              <span className="cash-entry-date">{new Date(e.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div className="cash-footer">
          <button type="submit" className="mgmt-save-btn" disabled={!amount || parseFloat(amount) <= 0}>✓ Save</button>
          <button type="button" className="mgmt-cancel-btn danger" onClick={() => navigate('/home')}>✕ Cancel</button>
        </div>
      </form>
    </div>
  );
}
