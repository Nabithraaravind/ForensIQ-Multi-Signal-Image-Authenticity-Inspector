import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getNavForRole, getPersona } from '../config/personas';
import PersonaBadge from './PersonaBadge';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const role = user?.role || 'investigator';
  const nav = getNavForRole(role);
  const persona = getPersona(role);

  return (
    <>
      <aside className="hidden md:flex flex-col w-56 min-h-screen glass border-r border-cyan-500/10 p-4 z-10 relative backdrop-blur-xl">
        <div className="mb-6">
          <div className="font-display text-lg tracking-[4px] text-[var(--cyan)]">⬡ FORENSIQ</div>
          <div className="font-mono text-[10px] tracking-widest mt-1" style={{ color: 'var(--muted)' }}>
            {persona.tagline}
          </div>
        </div>
        {user && (
          <div className="glass p-3 mb-4 text-xs font-mono">
            <div className="text-[var(--cyan)] truncate">{user.name}</div>
            <div className="truncate mt-1" style={{ color: 'var(--muted)' }}>{user.email}</div>
            <div className="mt-2">
              <PersonaBadge role={role} />
            </div>
          </div>
        )}
        <nav className="flex flex-col gap-1 flex-1">
          {nav.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-cyan-500/10 text-[var(--cyan)] glow-cyan border border-cyan-500/30'
                    : 'text-[var(--muted)] hover:text-white hover:bg-white/5'
                }`
              }
            >
              <span>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="btn-secondary text-xs mt-4 w-full" onClick={logout}>
          SIGN OUT
        </button>
      </aside>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 flex justify-around glass border-t border-white/10 p-2 z-50">
        {nav.slice(0, 5).map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({ isActive }) =>
              `text-xs flex flex-col items-center ${isActive ? 'text-[var(--cyan)]' : 'text-[var(--muted)]'}`
            }
          >
            <span className="text-lg">{icon}</span>
            <span className="truncate max-w-[56px]">{label.split(' ')[0]}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
