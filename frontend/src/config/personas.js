/** User personas — maps CS3406 students, forensics, media, and public users. */

export const PERSONAS = {
  student: {
    id: 'student',
    label: 'Student',
    icon: '🎓',
    tagline: 'CS3406 DIP labs + forensic capstone',
    description: 'Interactive Units I–V, syllabus-aligned experiments, and analysis for assignments.',
    homePath: '/dip',
    accent: 'var(--blue)',
  },
  investigator: {
    id: 'investigator',
    label: 'Forensic Analyst',
    icon: '🔬',
    tagline: 'Full multi-signal command center',
    description: 'ELA, EXIF, FFT, noise fusion, heatmaps, batch ops, and court-style PDF reports.',
    homePath: '/analyze',
    accent: 'var(--cyan)',
  },
  journalist: {
    id: 'journalist',
    label: 'Journalist / Fact-checker',
    icon: '📰',
    tagline: 'Fast integrity checks & exports',
    description: 'Plain-language verdicts, compare sources, batch screening, shareable evidence IDs.',
    homePath: '/analyze',
    accent: 'var(--amber)',
  },
  citizen: {
    id: 'citizen',
    label: 'General Public',
    icon: '🛡️',
    tagline: 'Is this photo trustworthy?',
    description: 'Simple upload → clear answer with limitations. No forensic jargon required.',
    homePath: '/quick',
    accent: 'var(--green)',
  },
};

export const PERSONA_LIST = Object.values(PERSONAS);

export const NAV_BY_ROLE = {
  student: [
    { to: '/dashboard', icon: '🏠', label: 'Home' },
    { to: '/dip', icon: '📚', label: 'DIP Lab' },
    { to: '/analyze', icon: '🔍', label: 'Forensics' },
    { to: '/history', icon: '🕓', label: 'History' },
    { to: '/assistant', icon: '🧠', label: 'Assistant' },
  ],
  investigator: [
    { to: '/dashboard', icon: '🏠', label: 'Home' },
    { to: '/analyze', icon: '🔍', label: 'Analyze' },
    { to: '/batch', icon: '📂', label: 'Batch' },
    { to: '/compare', icon: '⚖️', label: 'Compare' },
    { to: '/dip', icon: '📚', label: 'DIP Lab' },
    { to: '/history', icon: '🕓', label: 'History' },
    { to: '/assistant', icon: '🧠', label: 'Assistant' },
  ],
  journalist: [
    { to: '/dashboard', icon: '🏠', label: 'Home' },
    { to: '/analyze', icon: '🔍', label: 'Verify' },
    { to: '/compare', icon: '⚖️', label: 'Compare' },
    { to: '/batch', icon: '📂', label: 'Batch' },
    { to: '/history', icon: '🕓', label: 'Archive' },
    { to: '/assistant', icon: '🧠', label: 'Assistant' },
  ],
  citizen: [
    { to: '/dashboard', icon: '🏠', label: 'Home' },
    { to: '/quick', icon: '✓', label: 'Quick Check' },
    { to: '/analyze', icon: '🔍', label: 'Details' },
    { to: '/assistant', icon: '💬', label: 'Ask AI' },
  ],
};

export function getPersona(role) {
  return PERSONAS[role] || PERSONAS.investigator;
}

export function getHomePath(role) {
  return getPersona(role).homePath;
}

export function getNavForRole(role) {
  return NAV_BY_ROLE[role] || NAV_BY_ROLE.investigator;
}
