import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password, name);
      navigate('/', { replace: true });
    } catch (err) {
      const d = err.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <div className="glass p-8">
        <div className="text-center mb-8">
          <div className="font-display text-2xl text-[var(--cyan)] tracking-widest">CREATE PROFILE</div>
          <p className="font-mono text-xs mt-2" style={{ color: 'var(--muted)' }}>INVESTIGATOR REGISTRATION</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="evidence-label block mb-2">FULL NAME</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full glass px-4 py-3 font-mono text-sm bg-transparent border border-white/15 rounded-lg text-white"
              placeholder="Agent Smith"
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
            {loading ? 'CREATING…' : 'CREATE ACCOUNT'}
          </button>
        </form>
        <p className="text-center mt-6 font-mono text-xs" style={{ color: 'var(--muted)' }}>
          Already registered? <Link to="/login" className="text-[var(--cyan)]">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
