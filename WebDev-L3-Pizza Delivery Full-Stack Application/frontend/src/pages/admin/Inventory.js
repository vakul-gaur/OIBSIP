import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import { getInventory, updateInventory, addInventoryItem, deleteInventoryItem } from '../../utils/api';

const CATEGORIES = ['base', 'sauce', 'cheese', 'vegetable'];

const AdminInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [editStocks, setEditStocks] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ category: 'base', name: '', stock: 50, price: 0, alertThreshold: 20 });
  const [saving, setSaving] = useState({});

  const load = () => {
    setLoading(true);
    getInventory()
      .then(({ data }) => {
        setItems(data.items);
        const stocks = {};
        data.items.forEach(i => { stocks[i._id] = i.stock; });
        setEditStocks(stocks);
      })
      .catch(() => toast.error('Failed to load inventory'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleUpdateStock = async (id) => {
    setSaving(p => ({ ...p, [id]: true }));
    try {
      await updateInventory(id, { stock: Number(editStocks[id]) });
      toast.success('Stock updated');
      setItems(prev => prev.map(i => i._id === id ? { ...i, stock: Number(editStocks[id]) } : i));
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(p => ({ ...p, [id]: false }));
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await deleteInventoryItem(id);
      setItems(prev => prev.filter(i => i._id !== id));
      toast.success('Item removed');
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newItem.name) return toast.error('Name is required');
    try {
      const { data } = await addInventoryItem(newItem);
      setItems(prev => [...prev, data.item]);
      setEditStocks(p => ({ ...p, [data.item._id]: data.item.stock }));
      setShowAdd(false);
      setNewItem({ category: 'base', name: '', stock: 50, price: 0, alertThreshold: 20 });
      toast.success('Item added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    }
  };

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter);
  const grouped = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = filtered.filter(i => i.category === cat);
    return acc;
  }, {});

  const catEmoji = { base: '🫓', sauce: '🍅', cheese: '🧀', vegetable: '🥦' };

  return (
    <>
      <Navbar />
      <div className="page">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700 }}>📦 Inventory</h1>
            <p style={{ color: '#666', marginTop: 4 }}>Manage stock levels for all ingredients</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Item</button>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          {['all', ...CATEGORIES].map(cat => (
            <button key={cat} onClick={() => setFilter(cat)}
              className="btn" style={{
                padding: '8px 18px', fontSize: 13,
                background: filter === cat ? '#e53e3e' : '#f7f7f7',
                color: filter === cat ? 'white' : '#444',
                border: 'none',
                textTransform: 'capitalize',
              }}>
              {cat === 'all' ? 'All' : `${catEmoji[cat]} ${cat}s`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card text-center" style={{ padding: 40, color: '#666' }}>Loading inventory...</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {CATEGORIES.filter(cat => filter === 'all' || filter === cat).map(cat => (
              grouped[cat].length > 0 && (
                <div key={cat} className="card">
                  <h2 style={{ fontWeight: 700, marginBottom: 16, textTransform: 'capitalize' }}>
                    {catEmoji[cat]} {cat}s
                  </h2>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Current Stock</th>
                          <th>Alert Threshold</th>
                          <th>Price (₹)</th>
                          <th>Status</th>
                          <th>Update Stock</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {grouped[cat].map(item => {
                          const isLow = item.stock < item.alertThreshold;
                          return (
                            <tr key={item._id}>
                              <td style={{ fontWeight: 600 }}>{item.name}</td>
                              <td className={isLow ? 'stock-low' : 'stock-ok'}>{item.stock}</td>
                              <td style={{ color: '#888' }}>{item.alertThreshold}</td>
                              <td>₹{item.price}</td>
                              <td>
                                {isLow
                                  ? <span className="badge badge-cancelled">Low Stock</span>
                                  : <span className="badge badge-delivery">OK</span>}
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                  <input
                                    type="number" min="0"
                                    value={editStocks[item._id] ?? item.stock}
                                    onChange={e => setEditStocks(p => ({ ...p, [item._id]: e.target.value }))}
                                  />
                                  <button
                                    className="btn btn-primary"
                                    style={{ padding: '8px 14px', fontSize: 13 }}
                                    disabled={saving[item._id]}
                                    onClick={() => handleUpdateStock(item._id)}>
                                    {saving[item._id] ? '...' : 'Save'}
                                  </button>
                                </div>
                              </td>
                              <td>
                                <button
                                  className="btn"
                                  style={{ padding: '6px 12px', fontSize: 12, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                                  onClick={() => handleDelete(item._id, item.name)}>
                                  Delete
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            ))}
          </div>
        )}

        {/* Add Item Modal */}
        {showAdd && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          }}>
            <div className="card" style={{ width: '100%', maxWidth: 460, margin: 20 }}>
              <h2 style={{ fontWeight: 700, marginBottom: 20 }}>Add Inventory Item</h2>
              <form onSubmit={handleAdd}>
                <div className="form-group">
                  <label>Category</label>
                  <select value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} style={{ width: '100%' }}>
                    {CATEGORIES.map(c => <option key={c} value={c} style={{ textTransform: 'capitalize' }}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" placeholder="e.g. Stuffed Crust" value={newItem.name}
                    onChange={e => setNewItem({ ...newItem, name: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>Stock</label>
                    <input type="number" min="0" value={newItem.stock}
                      onChange={e => setNewItem({ ...newItem, stock: Number(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input type="number" min="0" value={newItem.price}
                      onChange={e => setNewItem({ ...newItem, price: Number(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                  <div className="form-group">
                    <label>Alert At</label>
                    <input type="number" min="1" value={newItem.alertThreshold}
                      onChange={e => setNewItem({ ...newItem, alertThreshold: Number(e.target.value) })} style={{ width: '100%' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add Item</button>
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminInventory;
