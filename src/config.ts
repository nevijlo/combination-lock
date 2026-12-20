type RuntimeLockConfig = {
  password?: string;
  autoResetSeconds?: number;
};

declare global {
  interface Window {
    MUSEUM_LOCK_CONFIG?: RuntimeLockConfig;
  }
}

const runtimeConfig = typeof window === 'undefined' ? {} : window.MUSEUM_LOCK_CONFIG ?? {};
const runtimePassword = runtimeConfig.password ?? '';
const runtimeResetSeconds = runtimeConfig.autoResetSeconds;

export const LOCK_CONFIG = {
  // Значения по умолчанию. Рабочий пароль также задаётся в index.html.
  password: /^[0-9]{8}$/.test(runtimePassword) ? runtimePassword : '86535241',
  codeLength: 8,
  autoResetSeconds:
    typeof runtimeResetSeconds === 'number' && runtimeResetSeconds >= 5
      ? runtimeResetSeconds
      : 30,
  collection: '8 испытаний',
  exhibit: '60 минут',
};
