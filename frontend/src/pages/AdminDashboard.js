import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const actionBtn = {
  padding: '5px 12px', border: 'none', borderRadius: '6px',
  color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: '600'
};

function ClientRow({ client, onUpdate, api }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: client.name || '',
    age: client.age || '',
    occupation: client.occupation || '',
    address: client.address || '',
    annualIncome: client.annualIncome || '',
    profilePic: client.profilePic || '',
    gender: client.gender || 'male',
  });
  const [msg, setMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const saveEdit = async () => {
    try {
      await api.put(`/api/users/${client._id}`, {
        ...form,
        age: form.age ? parseInt(form.age) : undefined,
        annualIncome: form.annualIncome ? parseFloat(form.annualIncome) : undefined,
      });
      setMsg('✅ Saved!');
      setTimeout(() => { setMsg(''); setEditing(false); }, 1200);
      onUpdate();
    } catch (err) {
      setMsg('❌ Failed to save');
    }
  };

  const deleteClient = async () => {
    try {
      await api.delete(`/api/users/${client._id}`);
      onUpdate();
    } catch (err) {
      setMsg('❌ Failed to delete');
    }
  };

  const inputStyle = { padding: '6px 8px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '13px', width: '100%' };
  const avatarSrc = form.profilePic || client.profilePic
    ? form.profilePic || client.profilePic
    : client.gender === 'female'
      ? 'https://cdn-icons-png.flaticon.com/512/4140/4140047.png'
      : 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png';

  return (
    <>
      <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
        <td style={{ padding: '12px', verticalAlign: 'middle' }}>
          <img src={avatarSrc} alt={client.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
        </td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>
          {editing ? <input style={inputStyle} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /> : <strong>{client.name}</strong>}
        </td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>{client.email}</td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>
          {editing ? <input style={inputStyle} value={form.occupation} onChange={e => setForm({ ...form, occupation: e.target.value })} /> : client.occupation || '—'}
        </td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>
          {editing ? <input style={inputStyle} type="number" value={form.annualIncome} onChange={e => setForm({ ...form, annualIncome: e.target.value })} /> : client.annualIncome ? `$${client.annualIncome.toLocaleString()}` : '—'}
        </td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>${client.cashBalance.toLocaleString()}</td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>{new Date(client.createdAt).toLocaleDateString()}</td>
        <td style={{ padding: '12px', fontSize: '14px', verticalAlign: 'middle' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {editing ? (
              <>
                <button onClick={saveEdit} style={{ ...actionBtn, background: '#16a34a' }}>Save</button>
                <button onClick={() => { setEditing(false); setMsg(''); }} style={{ ...actionBtn, background: '#888' }}>Cancel</button>
              </>
            ) : (
              <button onClick={() => setEditing(true)} style={{ ...actionBtn, background: '#2e6da4' }}>Edit</button>
            )}
            {!confirmDelete
              ? <button onClick={() => setConfirmDelete(true)} style={{ ...actionBtn, background: '#dc2626' }}>Delete</button>
              : <>
                  <button onClick={deleteClient} style={{ ...actionBtn, background: '#dc2626' }}>Confirm?</button>
                  <button onClick={() => setConfirmDelete(false)} style={{ ...actionBtn, background: '#888' }}>No</button>
                </>
            }
          </div>
          {msg && <p style={{ fontSize: '12px', marginTop: '4px' }}>{msg}</p>}
        </td>
      </tr>
      {editing && (
        <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
          <td colSpan={8} style={{ padding: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '12px', alignItems: 'end' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>AGE</label>
                <input style={inputStyle} type="number" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>ADDRESS</label>
                <input style={inputStyle} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>GENDER</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {['male', 'female'].map(g => (
                    <button type="button" key={g} onClick={() => setForm({ ...form, gender: g })}
                      style={{ flex: 1, padding: '6px', border: '2px solid', borderColor: form.gender === g ? '#1a3c5e' : '#ddd', borderRadius: '6px', background: form.gender === g ? '#1a3c5e' : 'white', color: form.gender === g ? 'white' : '#555', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                      {g === 'male' ? 'M' : 'F'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', color: '#888', display: 'block', marginBottom: '4px' }}>PROFILE PHOTO</label>
                <label style={{ display: 'inline-block', padding: '6px 12px', background: '#1a3c5e', color: 'white', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                  📷 Upload Photo
                  <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => setForm({ ...form, profilePic: reader.result });
                    reader.readAsDataURL(file);
                  }} />
                </label>
                {form.profilePic && <img src={form.profilePic} alt="preview" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', marginLeft: '8px', verticalAlign: 'middle' }} />}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [stocks, setStocks] = useState([]);
  const [clients, setClients] = useState([]);
  const [overview, setOverview] = useState([]);
  const [activeTab, setActiveTab] = useState('trade');
  const [trade, setTrade] = useState({ clientId: '', ticker: '', action: 'BUY', quantity: '' });
  const [tradeMsg, setTradeMsg] = useState('');
  const [deposit, setDeposit] = useState({ clientId: '', amount: '' });
  const [depositMsg, setDepositMsg] = useState('');
  const [showAddClient, setShowAddClient] = useState(false);
  const [newClient, setNewClient] = useState({
    name: '', email: '', password: '', age: '', occupation: '',
    address: '', annualIncome: '', profilePic: '', gender: 'male'
  });
  const [addClientMsg, setAddClientMsg] = useState('');
  const [previewPic, setPreviewPic] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const chatBoxRef = useRef(null);

  // eslint-disable-next-line
  useEffect(() => {
    fetchStocks();
    fetchClients();
    fetchOverview();
    fetchUnreadCount();
    const interval = setInterval(() => {
      fetchStocks();
      fetchOverview();
      fetchUnreadCount();
      if (activeTab === 'messages') fetchConversations();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'messages') fetchConversations();
  }, [activeTab]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const fetchStocks = async () => {
    try {
      const res = await api.get('/api/stocks/prices');
      setStocks(res.data);
    } catch (err) {
      if (err.response?.status === 401) logout();
    }
  };

  const fetchClients = async () => {
    try {
      const res = await api.get('/api/users');
      setClients(res.data);
    } catch (err) {}
  };

  const fetchOverview = async () => {
    try {
      const res = await api.get('/api/portfolio/all');
      setOverview(res.data);
    } catch (err) {}
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/api/messages/unread-count');
      setUnreadCount(res.data.count);
    } catch (err) {}
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/api/messages');
      setConversations(res.data);
    } catch (err) {}
  };

  const openChat = async (convo) => {
    setSelectedConvo(convo);
    try {
      const res = await api.get(`/api/messages/${convo.client._id}`);
      setChatMessages(res.data);
      fetchUnreadCount();
      fetchConversations();
    } catch (err) {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConvo) return;
    try {
      const res = await api.post('/api/messages', {
        text: newMessage,
        clientId: selectedConvo.client._id,
      });
      setChatMessages(prev => [...prev, res.data]);
      setNewMessage('');
    } catch (err) {}
  };

  const executeTrade = async (e) => {
    e.preventDefault();
    setTradeMsg('');
    try {
      await api.post('/api/trades/execute', { ...trade, quantity: parseInt(trade.quantity) });
      setTradeMsg(`✅ ${trade.action} executed successfully!`);
      setTrade({ clientId: '', ticker: '', action: 'BUY', quantity: '' });
      fetchClients();
      fetchOverview();
    } catch (err) {
      setTradeMsg(`❌ ${err.response?.data?.message || 'Trade failed'}`);
    }
  };

  const depositCash = async (e) => {
    e.preventDefault();
    setDepositMsg('');
    try {
      await api.put(`/api/users/${deposit.clientId}/balance`, { amount: parseFloat(deposit.amount) });
      setDepositMsg('✅ Cash deposited successfully!');
      setDeposit({ clientId: '', amount: '' });
      fetchClients();
      fetchOverview();
    } catch (err) {
      setDepositMsg(`❌ ${err.response?.data?.message || 'Deposit failed'}`);
    }
  };

  const handlePicUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewClient({ ...newClient, profilePic: reader.result });
      setPreviewPic(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addClient = async (e) => {
    e.preventDefault();
    setAddClientMsg('');
    try {
      await api.post('/api/users/add-client', {
        ...newClient,
        age: parseInt(newClient.age),
        annualIncome: parseFloat(newClient.annualIncome),
      });
      setAddClientMsg('✅ Client added successfully!');
      setNewClient({ name: '', email: '', password: '', age: '', occupation: '', address: '', annualIncome: '', profilePic: '', gender: 'male' });
      setPreviewPic(null);
      fetchClients();
      fetchOverview();
      setTimeout(() => { setShowAddClient(false); setAddClientMsg(''); }, 1500);
    } catch (err) {
      setAddClientMsg(`❌ ${err.response?.data?.message || 'Failed to add client'}`);
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  const getAvatar = (profilePic, gender) => {
    if (profilePic) return profilePic;
    return gender === 'female'
      ? 'https://cdn-icons-png.flaticon.com/512/4140/4140047.png'
      : 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png';
  };

  const formatTime = (date) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const selectedStock = stocks.find(s => s.ticker === trade.ticker);
  const totalAUM = overview.reduce((a, c) => a + c.portfolioValue, 0);
  const totalPnl = overview.reduce((a, c) => a + c.totalPnl, 0);
  const totalTrades = overview.reduce((a, c) => a + c.tradesCount, 0);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>WealthTrack</h1>
          <span style={styles.headerSub}>Admin Panel</span>
        </div>
        <div style={styles.headerRight}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#FFD700', fontWeight: '700', fontSize: '15px' }}>{user.name}</p>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>Fund Manager</p>
          </div>
          <button onClick={() => setShowAddClient(true)} style={styles.addClientBtn}>+ Add Client</button>
          <button onClick={logout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      {/* Add Client Modal */}
      {showAddClient && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Add New Client</h2>
              <button onClick={() => { setShowAddClient(false); setAddClientMsg(''); setPreviewPic(null); }} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={addClient}>
              <div style={styles.picSection}>
                <div style={styles.picPreview}>
                  {previewPic
                    ? <img src={previewPic} alt="preview" style={styles.picImg} />
                    : <img src={newClient.gender === 'female'
                        ? 'https://cdn-icons-png.flaticon.com/512/4140/4140047.png'
                        : 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png'}
                        alt="avatar" style={styles.picImg} />
                  }
                </div>
                <label style={styles.picLabel}>
                  📷 Upload Photo
                  <input type="file" accept="image/*" onChange={handlePicUpload} style={{ display: 'none' }} />
                </label>
              </div>
              <div style={styles.modalGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Full Name *</label>
                  <input style={styles.input} value={newClient.name} onChange={e => setNewClient({ ...newClient, name: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Age</label>
                  <input style={styles.input} type="number" value={newClient.age} onChange={e => setNewClient({ ...newClient, age: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Email *</label>
                  <input style={styles.input} type="email" value={newClient.email} onChange={e => setNewClient({ ...newClient, email: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Password *</label>
                  <input style={styles.input} type="password" value={newClient.password} onChange={e => setNewClient({ ...newClient, password: e.target.value })} required />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Occupation</label>
                  <input style={styles.input} value={newClient.occupation} onChange={e => setNewClient({ ...newClient, occupation: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Annual Income ($)</label>
                  <input style={styles.input} type="number" value={newClient.annualIncome} onChange={e => setNewClient({ ...newClient, annualIncome: e.target.value })} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Gender</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {['male', 'female'].map(g => (
                      <button type="button" key={g} onClick={() => setNewClient({ ...newClient, gender: g })}
                        style={{ flex: 1, padding: '10px', border: '2px solid', borderColor: newClient.gender === g ? '#1a3c5e' : '#ddd', borderRadius: '8px', background: newClient.gender === g ? '#1a3c5e' : 'white', color: newClient.gender === g ? 'white' : '#555', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}>
                        {g === 'male' ? 'Male' : 'Female'}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ ...styles.field, gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Address</label>
                  <input style={styles.input} value={newClient.address} onChange={e => setNewClient({ ...newClient, address: e.target.value })} />
                </div>
              </div>
              {addClientMsg && <p style={styles.msg}>{addClientMsg}</p>}
              <button style={{ ...styles.button, width: '100%', marginTop: '16px' }} type="submit">Create Client Account</button>
            </form>
          </div>
        </div>
      )}

      <div style={styles.content}>
        {/* Tabs */}
        <div style={styles.tabs}>
          {['trade', 'clients', 'stocks', 'overview', 'messages'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}), position: 'relative' }}>
              {tab === 'trade' ? '📈 Execute Trade'
                : tab === 'clients' ? '👥 Clients'
                : tab === 'stocks' ? '📊 Stock Prices'
                : tab === 'overview' ? '🗂️ Overview'
                : '💬 Messages'}
              {tab === 'messages' && unreadCount > 0 && (
                <span style={styles.badge}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* Execute Trade */}
        {activeTab === 'trade' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Execute a Trade</h2>
            <form onSubmit={executeTrade} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Client</label>
                  <select style={styles.input} value={trade.clientId} onChange={e => setTrade({ ...trade, clientId: e.target.value })} required>
                    <option value="">Select client...</option>
                    {clients.map(c => <option key={c._id} value={c._id}>{c.name} (${c.cashBalance.toLocaleString()})</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Stock</label>
                  <select style={styles.input} value={trade.ticker} onChange={e => setTrade({ ...trade, ticker: e.target.value })} required>
                    <option value="">Select stock...</option>
                    {stocks.map(s => <option key={s.ticker} value={s.ticker}>{s.ticker} — ${s.currentPrice.toFixed(2)}</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Action</label>
                  <select style={styles.input} value={trade.action} onChange={e => setTrade({ ...trade, action: e.target.value })}>
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Quantity</label>
                  <input style={styles.input} type="number" min="1" value={trade.quantity} onChange={e => setTrade({ ...trade, quantity: e.target.value })} required />
                </div>
              </div>
              {selectedStock && trade.quantity && (
                <div style={styles.tradePreview}>
                  <span>Estimated Total:</span>
                  <strong>${(selectedStock.currentPrice * parseInt(trade.quantity || 0)).toFixed(2)}</strong>
                </div>
              )}
              {tradeMsg && <p style={styles.msg}>{tradeMsg}</p>}
              <button style={styles.button} type="submit">Execute Trade</button>
            </form>

            <h2 style={{ ...styles.cardTitle, marginTop: '32px' }}>Deposit Virtual Cash</h2>
            <form onSubmit={depositCash} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Client</label>
                  <select style={styles.input} value={deposit.clientId} onChange={e => setDeposit({ ...deposit, clientId: e.target.value })} required>
                    <option value="">Select client...</option>
                    {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Amount ($)</label>
                  <input style={styles.input} type="number" min="1" value={deposit.amount} onChange={e => setDeposit({ ...deposit, amount: e.target.value })} />
                </div>
              </div>
              {depositMsg && <p style={styles.msg}>{depositMsg}</p>}
              <button style={styles.button} type="submit">Deposit Cash</button>
            </form>
          </div>
        )}

        {/* Clients */}
        {activeTab === 'clients' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Client Accounts</h2>
            <table style={styles.table}>
              <thead>
                <tr>{['', 'Name', 'Email', 'Occupation', 'Annual Income', 'Cash Balance', 'Joined', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {clients.map(c => <ClientRow key={c._id} client={c} onUpdate={fetchClients} api={api} />)}
              </tbody>
            </table>
          </div>
        )}

        {/* Stocks */}
        {activeTab === 'stocks' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Live NYSE Stock Prices <span style={styles.live}>● LIVE</span></h2>
            <table style={styles.table}>
              <thead>
                <tr>{['Ticker', 'Company', 'Price', 'Change', '% Change'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {stocks.map(s => (
                  <tr key={s.ticker}>
                    <td style={{ ...styles.td, fontWeight: '700' }}>{s.ticker}</td>
                    <td style={styles.td}>{s.company}</td>
                    <td style={styles.td}>${s.currentPrice.toFixed(2)}</td>
                    <td style={{ ...styles.td, color: s.change >= 0 ? '#16a34a' : '#dc2626' }}>{s.change >= 0 ? '+' : ''}{s.change.toFixed(2)}</td>
                    <td style={{ ...styles.td, color: s.changePercent >= 0 ? '#16a34a' : '#dc2626' }}>{s.changePercent >= 0 ? '+' : ''}{s.changePercent.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Overview */}
        {activeTab === 'overview' && (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>Client Portfolio Overview</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
              {[
                { label: 'Total Clients', value: overview.length, pnl: false },
                { label: 'Total AUM', value: `$${totalAUM.toLocaleString()}`, pnl: false },
                { label: 'Total P&L', value: `${totalPnl >= 0 ? '+' : ''}$${totalPnl.toFixed(2)}`, pnl: true, positive: totalPnl >= 0 },
                { label: 'Total Trades', value: totalTrades, pnl: false },
              ].map(s => (
                <div key={s.label} style={{ background: '#f8fafc', borderRadius: '10px', padding: '16px', borderTop: '3px solid #1a3c5e' }}>
                  <p style={{ fontSize: '11px', fontWeight: '700', color: '#888', textTransform: 'uppercase', marginBottom: '6px' }}>{s.label}</p>
                  <p style={{ fontSize: '20px', fontWeight: '700', color: s.pnl ? (s.positive ? '#16a34a' : '#dc2626') : '#1a3c5e' }}>{s.value}</p>
                </div>
              ))}
            </div>
            <table style={styles.table}>
              <thead>
                <tr>{['', 'Client', 'Cash Balance', 'Market Value', 'Portfolio Value', 'P&L', 'Holdings', 'Trades'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {overview.map(c => {
                  const avatarSrc = getAvatar(c.profilePic, c.gender);
                  return (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={styles.td}><img src={avatarSrc} alt={c.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} /></td>
                      <td style={styles.td}>
                        <p style={{ fontWeight: '700', fontSize: '14px' }}>{c.name}</p>
                        <p style={{ fontSize: '12px', color: '#888' }}>{c.occupation || c.email}</p>
                      </td>
                      <td style={styles.td}>${c.cashBalance.toLocaleString()}</td>
                      <td style={styles.td}>${c.totalMarketValue.toLocaleString()}</td>
                      <td style={{ ...styles.td, fontWeight: '700' }}>${c.portfolioValue.toLocaleString()}</td>
                      <td style={{ ...styles.td, color: c.totalPnl >= 0 ? '#16a34a' : '#dc2626', fontWeight: '600' }}>{c.totalPnl >= 0 ? '+' : ''}${c.totalPnl.toFixed(2)}</td>
                      <td style={styles.td}>{c.holdingsCount}</td>
                      <td style={styles.td}>{c.tradesCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Messages */}
        {activeTab === 'messages' && (
          <div style={styles.messagesContainer}>
            {/* Conversations List */}
            <div style={styles.convoList}>
              <h3 style={styles.convoTitle}>Conversations</h3>
              {conversations.length === 0
                ? <p style={{ fontSize: '13px', color: '#999', padding: '16px' }}>No messages yet</p>
                : conversations.map(convo => {
                  const isSelected = selectedConvo?.client._id === convo.client._id;
                  const hasUnread = convo.unreadCount > 0;
                  return (
                    <div key={convo.client._id} onClick={() => openChat(convo)}
                      style={{ ...styles.convoItem, background: isSelected ? '#e8f0fe' : 'white', borderLeft: isSelected ? '3px solid #1a3c5e' : '3px solid transparent' }}>
                      <img src={getAvatar(convo.client.profilePic, convo.client.gender)} alt={convo.client.name}
                        style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <p style={{ fontWeight: hasUnread ? '700' : '500', fontSize: '14px', color: '#1a3c5e' }}>{convo.client.name}</p>
                          {hasUnread && <span style={styles.badge}>{convo.unreadCount}</span>}
                        </div>
                        <p style={{ fontSize: '12px', color: hasUnread ? '#333' : '#888', fontWeight: hasUnread ? '600' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {convo.lastMessage?.text || ''}
                        </p>
                        <p style={{ fontSize: '11px', color: '#aaa', marginTop: '2px' }}>
                          {convo.lastMessage ? formatTime(convo.lastMessage.createdAt) : ''}
                        </p>
                      </div>
                    </div>
                  );
                })
              }
            </div>

            {/* Chat Window */}
            <div style={styles.chatWindow}>
              {!selectedConvo ? (
                <div style={styles.noChatSelected}>
                  <p style={{ fontSize: '32px' }}>💬</p>
                  <p style={{ color: '#888', marginTop: '8px' }}>Select a conversation</p>
                </div>
              ) : (
                <>
                  <div style={styles.chatHeader}>
                    <img src={getAvatar(selectedConvo.client.profilePic, selectedConvo.client.gender)} alt={selectedConvo.client.name}
                      style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <p style={{ fontWeight: '700', fontSize: '15px', color: '#1a3c5e' }}>{selectedConvo.client.name}</p>
                      <p style={{ fontSize: '12px', color: '#888' }}>{selectedConvo.client.occupation || selectedConvo.client.email}</p>
                    </div>
                  </div>

                  <div ref={chatBoxRef} style={styles.chatBox}>
                    {chatMessages.map((m, i) => {
                      const isAdmin = m.sender === 'admin';
                      const isLast = i === chatMessages.length - 1;
                      return (
                        <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: isAdmin ? 'flex-end' : 'flex-start' }}>
                          <div style={{
                            ...styles.bubble,
                            background: isAdmin ? '#1a3c5e' : '#f0f2f5',
                            color: isAdmin ? 'white' : '#333',
                          }}>
                            <p style={{ fontSize: '14px' }}>{m.text}</p>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                            <p style={{ fontSize: '11px', color: '#aaa' }}>{formatTime(m.createdAt)}</p>
                            {isAdmin && (
                              <p style={{ fontSize: '11px', color: m.isRead ? '#2e6da4' : '#aaa' }}>
                                {m.isRead ? '✓✓ Read' : isLast ? '✓ Delivered' : '✓'}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={sendMessage} style={styles.chatForm}>
                    <input style={styles.chatInput} value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      placeholder="Type a message..." />
                    <button style={styles.chatBtn} type="submit">Send</button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5' },
  header: { background: '#1a3c5e', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: 'white', fontSize: '22px', fontWeight: '700' },
  headerSub: { color: '#93c5fd', fontSize: '13px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  addClientBtn: { background: '#2e6da4', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
  logoutBtn: { background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  content: { padding: '24px 32px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '20px' },
  tab: { padding: '10px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', background: 'white', color: '#555', fontWeight: '500' },
  tabActive: { background: '#1a3c5e', color: 'white' },
  badge: { background: '#dc2626', color: 'white', borderRadius: '999px', fontSize: '11px', fontWeight: '700', padding: '1px 7px', marginLeft: '6px' },
  card: { background: 'white', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardTitle: { fontSize: '18px', fontWeight: '700', color: '#1a3c5e', marginBottom: '20px' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#444' },
  input: { padding: '10px 12px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  tradePreview: { background: '#f0f7ff', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  msg: { fontSize: '14px', fontWeight: '500' },
  button: { padding: '12px', background: '#1a3c5e', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'flex-start', minWidth: '160px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px', background: '#f8fafc', fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', borderBottom: '1px solid #eee' },
  td: { padding: '12px', fontSize: '14px', borderBottom: '1px solid #f0f0f0', verticalAlign: 'middle' },
  live: { color: '#16a34a', fontSize: '12px', fontWeight: '600' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: 'white', borderRadius: '16px', padding: '32px', width: '580px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  modalTitle: { fontSize: '20px', fontWeight: '700', color: '#1a3c5e' },
  closeBtn: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' },
  modalGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  picSection: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' },
  picPreview: { width: '72px', height: '72px', borderRadius: '50%', background: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '2px solid #ddd' },
  picImg: { width: '100%', height: '100%', objectFit: 'cover' },
  picLabel: { padding: '8px 16px', background: '#f0f2f5', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#444' },
  // Messages
  messagesContainer: { display: 'flex', gap: '0', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', overflow: 'hidden', height: '620px' },
  convoList: { width: '280px', borderRight: '1px solid #eee', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  convoTitle: { padding: '16px 20px', fontSize: '15px', fontWeight: '700', color: '#1a3c5e', borderBottom: '1px solid #eee' },
  convoItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid #f5f5f5' },
  chatWindow: { flex: 1, display: 'flex', flexDirection: 'column' },
  noChatSelected: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  chatHeader: { padding: '14px 20px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '12px' },
  chatBox: { flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' },
  bubble: { padding: '10px 14px', borderRadius: '16px', maxWidth: '65%' },
  chatForm: { display: 'flex', gap: '10px', padding: '14px 20px', borderTop: '1px solid #eee' },
  chatInput: { flex: 1, padding: '10px 14px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  chatBtn: { padding: '10px 20px', background: '#1a3c5e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
};

export default AdminDashboard;