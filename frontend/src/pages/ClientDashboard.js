import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:5000' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function ClientDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [portfolio, setPortfolio] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('portfolio');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showIncome, setShowIncome] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const chatBoxRef = useRef(null);

  // eslint-disable-next-line
  useEffect(() => {
    fetchPortfolio();
    fetchProfile();
    fetchUnreadCount();
    const interval = setInterval(() => {
      fetchPortfolio();
      fetchUnreadCount();
      if (activeTab === 'messages') fetchMessages();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'messages') {
      fetchMessages();
    }
  }, [activeTab]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchPortfolio = async () => {
    try {
      const res = await api.get('/api/portfolio');
      setPortfolio(res.data);
    } catch (err) {
      if (err.response?.status === 401) logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await api.get('/api/auth/me');
      setProfile(res.data);
    } catch (err) {}
  };

  const fetchMessages = async () => {
    try {
      const res = await api.get('/api/messages');
      setMessages(res.data);
      setUnreadCount(0);
    } catch (err) {}
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/api/messages');
      const unread = res.data.filter(m => m.sender === 'admin' && !m.isRead).length;
      setUnreadCount(unread);
    } catch (err) {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      const res = await api.post('/api/messages', { text: newMessage });
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
    } catch (err) {}
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  const getAvatar = (p) => {
    if (!p) return 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png';
    if (p.profilePic) return p.profilePic;
    return p.gender === 'female'
      ? 'https://cdn-icons-png.flaticon.com/512/4140/4140047.png'
      : 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png';
  };

  const formatTime = (date) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const navItems = [
    { id: 'portfolio', icon: '📊', label: 'Holdings' },
    { id: 'trades', icon: '📋', label: 'Trade History' },
    { id: 'messages', icon: '💬', label: 'Messages' },
    { id: 'info', icon: '👤', label: 'Your Info' },
  ];

  const handleNav = (tab) => {
    setActiveTab(tab);
    setDrawerOpen(false);
  };

  if (loading) return <div style={styles.loading}>Loading portfolio...</div>;

  return (
    <div style={styles.container}>
      {drawerOpen && <div style={styles.overlay} onClick={() => setDrawerOpen(false)} />}

      {/* Side Drawer */}
      <div style={{ ...styles.drawer, left: drawerOpen ? '0' : '-280px' }}>
        <div style={styles.drawerHeader}>
          <div style={styles.drawerProfile}>
            <img src={getAvatar(profile)} alt={user.name} style={styles.drawerAvatar} />
            <div>
              <p style={styles.drawerName}>{user.name}</p>
              <p style={styles.drawerEmail}>{user.email}</p>
            </div>
          </div>
        </div>
        <nav style={styles.drawerNav}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => handleNav(item.id)}
              style={{ ...styles.navItem, ...(activeTab === item.id ? styles.navItemActive : {}), position: 'relative' }}>
              <span style={styles.navIcon}>{item.icon}</span>
              <span>{item.label}</span>
              {item.id === 'messages' && unreadCount > 0 && (
                <span style={styles.drawerBadge}>{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>
        <button onClick={logout} style={styles.drawerLogout}>🚪 Logout</button>
      </div>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button onClick={() => setDrawerOpen(!drawerOpen)} style={styles.burgerBtn}>
            <div style={styles.burgerLine} />
            <div style={styles.burgerLine} />
            <div style={styles.burgerLine} />
          </button>
          <div>
            <h1 style={styles.headerTitle}>WealthTrack</h1>
            <span style={styles.headerSub}>Client Portal</span>
          </div>
        </div>
        <div style={styles.headerRight}>
          <img src={getAvatar(profile)} alt={user.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }} />
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#FFD700', fontWeight: '700', fontSize: '15px' }}>{user.name}</p>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>Client</p>
          </div>
          <button onClick={logout} style={styles.logoutBtn}>Logout</button>
        </div>
      </div>

      {/* Summary Cards */}
      {portfolio && (
        <div style={styles.cards}>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Portfolio Value</p>
            <p style={styles.cardValue}>${portfolio.portfolioValue.toLocaleString()}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Cash Balance</p>
            <p style={styles.cardValue}>${portfolio.cashBalance.toLocaleString()}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Market Value</p>
            <p style={styles.cardValue}>${portfolio.totalMarketValue.toLocaleString()}</p>
          </div>
          <div style={{ ...styles.card, borderTop: `4px solid ${portfolio.totalPnl >= 0 ? '#16a34a' : '#dc2626'}` }}>
            <p style={styles.cardLabel}>Total P&L</p>
            <p style={{ ...styles.cardValue, color: portfolio.totalPnl >= 0 ? '#16a34a' : '#dc2626' }}>
              {portfolio.totalPnl >= 0 ? '+' : ''}${portfolio.totalPnl.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      <div style={styles.content}>
        <h2 style={styles.pageTitle}>
          {navItems.find(n => n.id === activeTab)?.icon} {navItems.find(n => n.id === activeTab)?.label}
          {activeTab === 'messages' && unreadCount > 0 && (
            <span style={{ ...styles.badge, marginLeft: '10px' }}>{unreadCount} new</span>
          )}
        </h2>

        {/* Holdings */}
        {activeTab === 'portfolio' && (
          <div style={styles.tableCard}>
            {portfolio?.holdings.length === 0 ? (
              <p style={styles.empty}>No holdings yet. Your fund manager will execute trades on your behalf.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['Ticker', 'Company', 'Shares', 'Avg Buy Price', 'Current Price', 'Market Value', 'P&L', '% Change'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {portfolio?.holdings.map(h => (
                    <tr key={h.ticker}>
                      <td style={{ ...styles.td, fontWeight: '700' }}>{h.ticker}</td>
                      <td style={styles.td}>{h.company}</td>
                      <td style={styles.td}>{h.quantity}</td>
                      <td style={styles.td}>${h.avgBuyPrice.toFixed(2)}</td>
                      <td style={styles.td}>${h.currentPrice.toFixed(2)}</td>
                      <td style={styles.td}>${h.marketValue.toLocaleString()}</td>
                      <td style={{ ...styles.td, color: h.pnl >= 0 ? '#16a34a' : '#dc2626', fontWeight: '600' }}>
                        {h.pnl >= 0 ? '+' : ''}${h.pnl.toFixed(2)}
                      </td>
                      <td style={{ ...styles.td, color: h.pnlPercent >= 0 ? '#16a34a' : '#dc2626' }}>
                        {h.pnlPercent >= 0 ? '+' : ''}{h.pnlPercent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Trade History */}
        {activeTab === 'trades' && (
          <div style={styles.tableCard}>
            {portfolio?.trades.length === 0 ? (
              <p style={styles.empty}>No trades yet.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['Date', 'Ticker', 'Action', 'Quantity', 'Price', 'Total Value'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {portfolio?.trades.map(t => (
                    <tr key={t._id}>
                      <td style={styles.td}>{new Date(t.executedAt).toLocaleDateString()}</td>
                      <td style={{ ...styles.td, fontWeight: '700' }}>{t.ticker}</td>
                      <td style={{ ...styles.td, color: t.action === 'BUY' ? '#16a34a' : '#dc2626', fontWeight: '600' }}>{t.action}</td>
                      <td style={styles.td}>{t.quantity}</td>
                      <td style={styles.td}>${t.priceAtExecution.toFixed(2)}</td>
                      <td style={styles.td}>${t.totalValue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Messages */}
        {activeTab === 'messages' && (
          <div style={styles.tableCard}>
            <div ref={chatBoxRef} style={styles.chatBox}>
              {messages.length === 0 ? (
                <p style={styles.empty}>No messages yet.</p>
              ) : (
                messages.map((m, i) => {
                  const isClient = m.sender === 'client';
                  const isLast = i === messages.length - 1;
                  const isUnread = m.sender === 'admin' && !m.isRead;
                  return (
                    <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: isClient ? 'flex-end' : 'flex-start' }}>
                      {!isClient && (
                        <p style={{ fontSize: '11px', color: '#888', marginBottom: '3px', fontWeight: '600' }}>Fund Manager</p>
                      )}
                      <div style={{
                        ...styles.bubble,
                        background: isClient ? '#1a3c5e' : '#f0f2f5',
                        color: isClient ? 'white' : '#333',
                        fontWeight: isUnread ? '700' : '400',
                        border: isUnread ? '2px solid #2e6da4' : '2px solid transparent',
                      }}>
                        <p style={{ fontSize: '14px' }}>{m.text}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '3px' }}>
                        <p style={{ fontSize: '11px', color: '#aaa' }}>{formatTime(m.createdAt)}</p>
                        {isClient && (
                          <p style={{ fontSize: '11px', color: m.isRead ? '#2e6da4' : '#aaa' }}>
                            {m.isRead ? '✓✓ Read' : isLast ? '✓ Delivered' : '✓'}
                          </p>
                        )}
                        {isUnread && (
                          <span style={{ fontSize: '10px', background: '#dc2626', color: 'white', borderRadius: '4px', padding: '1px 5px', fontWeight: '700' }}>NEW</span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <form onSubmit={sendMessage} style={styles.chatForm}>
              <input style={styles.chatInput} value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder="Type a message to your fund manager..." />
              <button style={styles.chatBtn} type="submit">Send</button>
            </form>
          </div>
        )}

        {/* Your Info */}
        {activeTab === 'info' && profile && (
          <div style={styles.tableCard}>
            <div style={styles.infoHeader}>
              <img src={getAvatar(profile)} alt={profile.name} style={styles.infoAvatar} />
              <div>
                <h2 style={styles.infoName}>{profile.name}</h2>
                <p style={styles.infoRole}>Client Account · {profile.gender === 'female' ? '👩 Female' : '👨 Male'}</p>
              </div>
            </div>
            <div style={styles.infoGrid}>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Email</p>
                <p style={styles.infoValue}>{profile.email}</p>
              </div>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Age</p>
                <p style={styles.infoValue}>{profile.age || '—'}</p>
              </div>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Occupation</p>
                <p style={styles.infoValue}>{profile.occupation || '—'}</p>
              </div>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Address</p>
                <p style={styles.infoValue}>{profile.address || '—'}</p>
              </div>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Member Since</p>
                <p style={styles.infoValue}>{new Date(profile.createdAt).toLocaleDateString()}</p>
              </div>
              <div style={styles.infoItem}>
                <p style={styles.infoLabel}>Annual Income</p>
                <div style={styles.incomeRow}>
                  <p style={styles.infoValue}>
                    {showIncome ? `$${profile.annualIncome?.toLocaleString() || '—'}` : '••••••••'}
                  </p>
                  <button onClick={() => setShowIncome(!showIncome)} style={styles.showBtn}>
                    {showIncome ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5' },
  loading: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '18px', color: '#666' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 99 },
  drawer: { position: 'fixed', top: 0, bottom: 0, width: '260px', background: '#1a3c5e', zIndex: 100, transition: 'left 0.3s ease', display: 'flex', flexDirection: 'column', boxShadow: '4px 0 20px rgba(0,0,0,0.3)' },
  drawerHeader: { padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  drawerProfile: { display: 'flex', alignItems: 'center', gap: '12px' },
  drawerAvatar: { width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.3)' },
  drawerName: { color: 'white', fontWeight: '700', fontSize: '15px' },
  drawerEmail: { color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginTop: '2px' },
  drawerNav: { flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '14px', fontWeight: '500', textAlign: 'left', width: '100%' },
  navItemActive: { background: 'rgba(255,255,255,0.15)', color: 'white', fontWeight: '700' },
  navIcon: { fontSize: '18px' },
  drawerBadge: { marginLeft: 'auto', background: '#dc2626', color: 'white', borderRadius: '999px', fontSize: '11px', fontWeight: '700', padding: '1px 7px' },
  drawerLogout: { margin: '12px', padding: '12px 16px', borderRadius: '10px', border: 'none', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '14px', textAlign: 'left' },
  header: { background: '#1a3c5e', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '16px' },
  burgerBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', flexDirection: 'column', gap: '5px' },
  burgerLine: { width: '22px', height: '2px', background: 'white', borderRadius: '2px' },
  headerTitle: { color: 'white', fontSize: '22px', fontWeight: '700' },
  headerSub: { color: '#93c5fd', fontSize: '13px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  logoutBtn: { background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', padding: '24px 32px 0' },
  card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderTop: '4px solid #1a3c5e' },
  cardLabel: { fontSize: '12px', color: '#888', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' },
  cardValue: { fontSize: '24px', fontWeight: '700', color: '#1a3c5e' },
  content: { padding: '24px 32px' },
  pageTitle: { fontSize: '20px', fontWeight: '700', color: '#1a3c5e', marginBottom: '16px', display: 'flex', alignItems: 'center' },
  badge: { background: '#dc2626', color: 'white', borderRadius: '999px', fontSize: '11px', fontWeight: '700', padding: '2px 8px' },
  tableCard: { background: 'white', borderRadius: '12px', padding: '28px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '12px', background: '#f8fafc', fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', borderBottom: '1px solid #eee' },
  td: { padding: '12px', fontSize: '14px', borderBottom: '1px solid #f0f0f0' },
  empty: { color: '#999', fontSize: '14px', textAlign: 'center', padding: '40px 0' },
  chatBox: { display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '300px', maxHeight: '450px', overflowY: 'auto', marginBottom: '16px', padding: '8px' },
  bubble: { padding: '10px 14px', borderRadius: '16px', maxWidth: '65%' },
  chatForm: { display: 'flex', gap: '10px' },
  chatInput: { flex: 1, padding: '10px 14px', border: '1px solid #ddd', borderRadius: '8px', fontSize: '14px', outline: 'none' },
  chatBtn: { padding: '10px 20px', background: '#1a3c5e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
  infoHeader: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', paddingBottom: '24px', borderBottom: '1px solid #eee' },
  infoAvatar: { width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' },
  infoName: { fontSize: '22px', fontWeight: '700', color: '#1a3c5e' },
  infoRole: { fontSize: '13px', color: '#888', marginTop: '4px' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
  infoItem: { background: '#f8fafc', padding: '16px', borderRadius: '10px' },
  infoLabel: { fontSize: '11px', fontWeight: '700', color: '#888', textTransform: 'uppercase', marginBottom: '6px' },
  infoValue: { fontSize: '15px', fontWeight: '600', color: '#333' },
  incomeRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  showBtn: { fontSize: '11px', padding: '3px 10px', background: '#1a3c5e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' },
};

export default ClientDashboard;