import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../config/personas';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      const dest = from && from !== '/login' && from !== '/signup' ? from : getHomePath(user.role);
      navigate(dest, { replace: true });
    } catch (err) {
      const d = err.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <div className="glass auth-card p-8 glow-cyan">
        <div className="text-center mb-8">
          <div className="font-display text-3xl text-[var(--cyan)] tracking-widest">⬡ FORENSIQ</div>
          <p className="font-mono text-xs mt-2" style={{ color: 'var(--muted)' }}>
            Sign in — your workspace matches your profile
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="evidence-label block mb-2">EMAIL</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
              placeholder="you@university.edu"
            />
          </div>
          <div>
            <label className="evidence-label block mb-2">PASSWORD</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
            />
          </div>
          {error && <p className="text-[var(--red)] font-mono text-xs">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'SIGNING IN…' : 'SIGN IN'}
          </button>
        </form>
        <p className="text-center mt-6 font-mono text-xs" style={{ color: 'var(--muted)' }}>
          <Link to="/demo" className="text-[var(--amber)] hover:underline">Try free demo</Link>
          {' · '}
          <Link to="/signup" className="text-[var(--cyan)] hover:underline">Create account</Link>
        </p>
      </div>
    </div>
  );
}
