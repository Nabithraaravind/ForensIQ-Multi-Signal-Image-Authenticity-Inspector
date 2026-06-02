import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getPersona, NAV_BY_ROLE } from '../config/personas';
import PersonaBadge from '../components/PersonaBadge';

const QUICK_ACTIONS = {
  student: [
    { to: '/dip', title: 'DIP Lab', desc: 'Units I–V (CS3406)', icon: '📚' },
    { to: '/analyze', title: 'Forensic Analyze', desc: 'Run 4-signal fusion', icon: '🔍' },
    { to: '/assistant', title: 'Study Assistant', desc: 'Ask about methods', icon: '🧠' },
  ],
  investigator: [
    { to: '/analyze', title: 'Single Analysis', desc: 'Full forensic pipeline', icon: '🔍' },
    { to: '/batch', title: 'Batch', desc: 'Up to 20 images', icon: '📂' },
    { to: '/compare', title: 'Compare', desc: 'Reference vs suspect', icon: '⚖️' },
  ],
  journalist: [
    { to: '/analyze', title: 'Verify Image', desc: 'Plain verdict + PDF', icon: '📰' },
    { to: '/compare', title: 'Source Compare', desc: 'Side-by-side diff', icon: '⚖️' },
    { to: '/batch', title: 'Batch Screen', desc: 'Rank suspicious items', icon: '📂' },
  ],
  citizen: [
    { to: '/quick', title: 'Quick Check', desc: 'Simple trust score', icon: '✓' },
    { to: '/analyze', title: 'Full Details', desc: 'See all signals', icon: '🔍' },
    { to: '/demo', title: 'Try Demo', desc: 'No account needed', icon: '⚡' },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const role = user?.role || 'investigator';
  const persona = getPersona(role);
  const actions = QUICK_ACTIONS[role] || QUICK_ACTIONS.investigator;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <h1 className="font-display text-2xl tracking-widest text-[var(--cyan)]">
          {persona.icon} WELCOME, {user?.name?.toUpperCase() || 'OPERATOR'}
        </h1>
        <PersonaBadge role={role} />
      </div>
      <p className="font-mono text-sm mb-8" style={{ color: 'var(--muted)' }}>
        {persona.tagline} — {persona.description}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {actions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="glass p-6 hover:glow-cyan transition-all border border-transparent hover:border-cyan-500/30"
          >
            <span className="text-3xl">{a.icon}</span>
            <h2 className="font-display text-sm mt-3 tracking-wide">{a.title}</h2>
            <p className="font-mono text-xs mt-2" style={{ color: 'var(--muted)' }}>{a.desc}</p>
          </Link>
        ))}
      </div>

      <div className="glass p-4">
        <p className="evidence-label mb-3">YOUR WORKSPACE</p>
        <div className="flex flex-wrap gap-2">
          {(NAV_BY_ROLE[role] || []).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="btn-secondary text-xs w-auto px-4 py-2 inline-flex items-center gap-2"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
