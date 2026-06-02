import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PERSONA_LIST, getHomePath } from '../config/personas';

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register(email, password, name, role);
      navigate(getHomePath(user.role), { replace: true });
    } catch (err) {
      const d = err.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-4">
      <div className="glass auth-card p-8">
        <div className="text-center mb-6">
          <div className="font-display text-2xl text-[var(--cyan)] tracking-widest">JOIN FORENSIQ</div>
          <p className="font-mono text-xs mt-2" style={{ color: 'var(--muted)' }}>
            Choose your profile — we tailor the workspace to your needs
          </p>
        </div>

        <p className="evidence-label mb-3">I AM A…</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          {PERSONA_LIST.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setRole(p.id)}
              className={`glass p-4 text-left transition-all border ${
                role === p.id ? 'glow-cyan border-cyan-500/50' : 'border-white/5 hover:border-white/15'
              }`}
            >
              <span className="text-2xl">{p.icon}</span>
              <div className="font-display text-xs mt-2 tracking-wide">{p.label}</div>
              <div className="font-mono text-[10px] mt-1" style={{ color: 'var(--muted)' }}>{p.tagline}</div>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="evidence-label block mb-2">FULL NAME</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="evidence-label block mb-2">EMAIL</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
            />
          </div>
          <div>
            <label className="evidence-label block mb-2">PASSWORD (min 6)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
            />
          </div>
          {error && <p className="text-[var(--red)] font-mono text-xs">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'CREATING…' : `CREATE ${PERSONA_LIST.find((p) => p.id === role)?.label.toUpperCase()} ACCOUNT`}
          </button>
        </form>

        <p className="text-center mt-6 font-mono text-xs" style={{ color: 'var(--muted)' }}>
          <Link to="/demo" className="text-[var(--amber)] hover:underline">Try demo without signing up</Link>
          {' · '}
          <Link to="/login" className="text-[var(--cyan)]">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
