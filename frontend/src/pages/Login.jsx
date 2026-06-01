import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import SceneBackground from '../components/SceneBackground';
import { toast } from '../components/Toast';

const DEMO_CREDS = {
  customer: { email: 'abebe@hams.et',   password: 'pass123' },
  mechanic: { email: 'dawit@hams.et',   password: 'pass123' },
  manager:  { email: 'manager@hams.et', password: 'pass123' },
};

const ROLE_ROUTES = { customer: '/customer', mechanic: '/mechanic', manager: '/manager' };

export default function Login() {
  const { actions } = useApp();
  const navigate    = useNavigate();
  const [role,     setRole]     = useState('customer');
  const [email,    setEmail]    = useState(DEMO_CREDS.customer.email);
  const [password, setPassword] = useState('pass123');
  const [loading,  setLoading]  = useState(false);

  const handleRoleSwitch = (r) => {
    setRole(r);
    setEmail(DEMO_CREDS[r].email);
    setPassword('pass123');
  };

  const handleLogin = async () => {
    if (!email || !password) { toast('Please enter credentials', 'warn'); return; }
    setLoading(true);
    try {
      const user = await actions.login(email, password);
      await actions.loadAll(user.role);
      toast(`✅ Welcome, ${user.name}!`, 'ok');
      navigate(ROLE_ROUTES[user.role] || '/');
    } catch (err) {
      toast(err.message || 'Login failed', 'err');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SceneBackground color="var(--cyan)" />
      <div className="login-page">
        <div className="login-box">
          <div className="login-logo">
            <div className="login-hex" style={{ background: 'linear-gradient(135deg,#0055ee,#00e5ff)' }}>H</div>
            <h1>HAMS</h1>
            <p>Haile Atsebeha Garage</p>
          </div>

          {/* Role tabs */}
          <div className="role-tabs">
            {['customer', 'mechanic', 'manager'].map(r => (
              <button key={r} className={`rtab ${role === r ? 'active' : ''}`} onClick={() => handleRoleSwitch(r)}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <div className="fgrp">
            <label className="flbl">Email</label>
            <input className="finp" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="email@hams.et" />
          </div>
          <div className="fgrp">
            <label className="flbl">Password</label>
            <input className="finp" type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="••••••••" />
          </div>

          <button
            className="btn btn-primary btn-full"
            style={{ padding: '13px', marginTop: 4, opacity: loading ? 0.7 : 1 }}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <span>Connecting...</span>
            ) : (
              <>
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                Enter System
              </>
            )}
          </button>

          <p className="xs t3 mt12" style={{ textAlign: 'center' }}>
            HAILE ATSEBEHA GARAGE <code style={{ color: 'var(--cyan)' }}>WELCOME</code> FSE PROJECT · CTBE 2026
          </p>
        </div>
      </div>
    </>
  );
}
