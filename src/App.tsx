import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Archive,
  ArrowRight,
  Check,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TouchKeyboard } from './components/TouchKeyboard';
import { VaultDial } from './components/VaultDial';
import { LOCK_CONFIG } from './config';
import './App.css';

type LockStatus = 'idle' | 'error' | 'success';
type Tone = 'key' | 'error' | 'success';

export default function App() {
  const [characters, setCharacters] = useState<string[]>([]);
  const [status, setStatus] = useState<LockStatus>('idle');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(LOCK_CONFIG.autoResetSeconds);
  const [notice, setNotice] = useState('');
  const audioContext = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (tone: Tone) => {
      if (!soundEnabled) return;

      try {
        audioContext.current ??= new AudioContext();
        const context = audioContext.current;
        if (context.state === 'suspended') void context.resume();

        const notes = tone === 'success' ? [392, 523.25] : tone === 'error' ? [146.83] : [261.63];
        notes.forEach((frequency, index) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const start = context.currentTime + index * 0.11;
          oscillator.type = tone === 'error' ? 'sawtooth' : 'sine';
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(tone === 'key' ? 0.018 : 0.045, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(start);
          oscillator.stop(start + 0.11);
        });
      } catch {
        // Замок продолжает работать, даже если звуковое устройство недоступно.
      }
    },
    [soundEnabled],
  );

  const resetLock = useCallback(() => {
    setCharacters([]);
    setStatus('idle');
    setSecondsLeft(LOCK_CONFIG.autoResetSeconds);
    setNotice('');
  }, []);

  const appendCharacter = useCallback(
    (character: string) => {
      if (status === 'success' || !/^[0-9]$/.test(character)) return;
      playTone('key');
      setCharacters((current) => {
        const base = status === 'error' ? [] : current;
        return base.length < LOCK_CONFIG.codeLength ? [...base, character] : base;
      });
      if (status === 'error') setStatus('idle');
    },
    [playTone, status],
  );

  const backspace = useCallback(() => {
    if (status === 'success') return;
    playTone('key');
    setCharacters((current) => current.slice(0, -1));
    if (status === 'error') setStatus('idle');
  }, [playTone, status]);

  const clearCode = useCallback(() => {
    if (status === 'success') return;
    playTone('key');
    setCharacters([]);
    setStatus('idle');
  }, [playTone, status]);

  const submitCode = useCallback(() => {
    if (status === 'success' || characters.length !== LOCK_CONFIG.codeLength) return;

    const isCorrect = characters.join('') === LOCK_CONFIG.password;
    if (isCorrect) {
      setStatus('success');
      setSecondsLeft(LOCK_CONFIG.autoResetSeconds);
      playTone('success');
    } else {
      setStatus('error');
      playTone('error');
    }
  }, [characters, playTone, status]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitCode();
  };

  useEffect(() => {
    const handlePhysicalKeyboard = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key === 'Escape') {
        if (status === 'success') resetLock();
        else clearCode();
        return;
      }

      if (status === 'success') return;

      if (event.key === 'Enter') {
        event.preventDefault();
        submitCode();
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
      } else if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        appendCharacter(event.key);
      }
    };

    window.addEventListener('keydown', handlePhysicalKeyboard);
    return () => window.removeEventListener('keydown', handlePhysicalKeyboard);
  }, [appendCharacter, backspace, clearCode, resetLock, status, submitCode]);

  useEffect(() => {
    if (status !== 'success') return;

    const timeout = window.setTimeout(resetLock, LOCK_CONFIG.autoResetSeconds * 1000);
    const interval = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [resetLock, status]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setNotice('Браузер не разрешил полноэкранный режим. Его можно включить клавишей F11.');
    }
  };

  const unlocked = status === 'success';

  return (
    <div className={`app-shell status-${status}`}>
      <header className="topbar">
        <div className="museum-brand">
          <Archive size={27} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <strong>МУЗЕЙНЫЙ КВЕСТ</strong>
            <span>60 минут на спасение</span>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="icon-button"
            onClick={() => setSoundEnabled((current) => !current)}
            aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            title={soundEnabled ? 'Выключить звук' : 'Включить звук'}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
          </button>
          <button
            type="button"
            className="icon-button fullscreen-button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'}
            title={isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'}
          >
            {isFullscreen ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
          </button>
        </div>
      </header>

      {notice && (
        <div className="system-notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Закрыть уведомление">
            <X size={20} />
          </button>
        </div>
      )}

      <main className="lock-layout">
        <section className="vault-panel" aria-labelledby="exhibit-title">
          <div className="exhibit-copy">
            <p className="overline">Кодовый замок</p>
            <h1 id="exhibit-title">Спасите экскурсовода</h1>
            <p className="exhibit-description">
              Смотритель оставила вам восемь цифр — по одной за каждое испытание. Соберите код
              и откройте дверь кабинета.
            </p>
          </div>

          <VaultDial unlocked={unlocked} />

          <div className="exhibit-meta">
            <span>{LOCK_CONFIG.collection}</span>
            <span className="meta-separator" aria-hidden="true" />
            <span>{LOCK_CONFIG.exhibit}</span>
          </div>
        </section>

        <section className="entry-panel" aria-labelledby="entry-title">
          {unlocked ? (
            <div className="success-panel" aria-live="polite">
              <div className="success-mark" aria-hidden="true">
                <Check size={52} strokeWidth={1.5} />
              </div>
              <p className="overline">Код принят</p>
              <h2 id="entry-title">Дверь открыта</h2>
              <p className="success-description">
                Замок разблокирован. Экскурсовод свободен, а все восемь испытаний квеста пройдены.
              </p>
              <div className="access-line">
                <span className="access-light" aria-hidden="true" />
                Доступ разрешён
              </div>
              <button type="button" className="reset-button" onClick={resetLock}>
                <RotateCcw size={22} aria-hidden="true" />
                Закрыть замок
              </button>
              <p className="auto-reset">Автоматическое закрытие через {secondsLeft} сек.</p>
            </div>
          ) : (
            <form className="code-form" onSubmit={handleSubmit} noValidate>
              <div className="entry-heading">
                <p className="overline">Механизм доступа</p>
                <h2 id="entry-title">Введите код замка</h2>
                <p>Введите 8 цифр, полученные на контрольных точках квеста.</p>
              </div>

              <div className="code-entry">
                <div
                  className={`code-slots${status === 'error' ? ' has-error' : ''}`}
                  aria-label={`Введено ${characters.length} из ${LOCK_CONFIG.codeLength} цифр`}
                >
                  {Array.from({ length: LOCK_CONFIG.codeLength }, (_, index) => (
                    <div
                      className={`code-slot${characters[index] ? ' is-filled' : ''}${
                        index === characters.length ? ' is-current' : ''
                      }`}
                      key={index}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="code-feedback" aria-live="polite">
                  {status === 'error' ? (
                    <span className="error-message" role="alert">
                      Неверный код. Проверьте цифры и попробуйте ещё раз.
                    </span>
                  ) : (
                    <span>Цифр введено: {characters.length} из {LOCK_CONFIG.codeLength}</span>
                  )}
                </div>
              </div>

              <TouchKeyboard
                onCharacter={appendCharacter}
                onBackspace={backspace}
                onClear={clearCode}
              />

              <button
                type="submit"
                className="submit-button"
                disabled={characters.length !== LOCK_CONFIG.codeLength}
              >
                <span>Открыть дверь</span>
                <ArrowRight size={24} aria-hidden="true" />
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="screen-footer">
        <span>Сенсорный ввод</span>
        <span>Enter — открыть</span>
        <span>Backspace — стереть</span>
      </footer>
    </div>
  );
}
