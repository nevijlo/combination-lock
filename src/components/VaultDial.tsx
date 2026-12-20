import { LockKeyhole, LockKeyholeOpen } from 'lucide-react';

type VaultDialProps = {
  unlocked: boolean;
};

export function VaultDial({ unlocked }: VaultDialProps) {
  return (
    <div
      className={`vault-dial${unlocked ? ' is-unlocked' : ''}`}
      role="img"
      aria-label={unlocked ? 'Кодовый замок открыт' : 'Кодовый замок закрыт'}
    >
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <radialGradient id="vault-face" cx="42%" cy="35%" r="70%">
            <stop offset="0%" stopColor="var(--vault-face-light)" />
            <stop offset="100%" stopColor="var(--vault-face-dark)" />
          </radialGradient>
        </defs>
        <circle className="vault-outer" cx="200" cy="200" r="190" />
        <circle className="vault-brass-ring" cx="200" cy="200" r="174" />
        <g className="vault-ticks">
          {Array.from({ length: 60 }, (_, index) => (
            <line
              key={index}
              className={index % 5 === 0 ? 'tick tick-major' : 'tick'}
              x1="200"
              y1={index % 5 === 0 ? '37' : '42'}
              x2="200"
              y2="54"
              transform={`rotate(${index * 6} 200 200)`}
            />
          ))}
        </g>
        <circle className="vault-face" cx="200" cy="200" r="139" fill="url(#vault-face)" />
        <g className="vault-rotor">
          <circle className="vault-rotor-line" cx="200" cy="200" r="112" />
          {Array.from({ length: 8 }, (_, index) => (
            <g key={index} transform={`rotate(${index * 45} 200 200)`}>
              <circle className="vault-bolt" cx="200" cy="91" r="5" />
              <line className="vault-spoke" x1="200" y1="108" x2="200" y2="132" />
            </g>
          ))}
        </g>
        <circle className="vault-hub" cx="200" cy="200" r="68" />
        <circle className="vault-hub-line" cx="200" cy="200" r="57" />
      </svg>
      <div className="vault-lock-icon">
        {unlocked ? (
          <LockKeyholeOpen size={48} strokeWidth={1.35} aria-hidden="true" />
        ) : (
          <LockKeyhole size={48} strokeWidth={1.35} aria-hidden="true" />
        )}
        <span>{unlocked ? 'ОТКРЫТО' : 'ЗАПЕРТО'}</span>
      </div>
      <span className="vault-index vault-index-top">08</span>
      <span className="vault-index vault-index-bottom">60 МИН</span>
    </div>
  );
}
