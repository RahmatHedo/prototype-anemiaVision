import Constants from 'expo-constants';

const configuredHost = process.env.EXPO_PUBLIC_API_HOST;
const configuredPort = process.env.EXPO_PUBLIC_API_PORT;
const configuredTimeout = process.env.EXPO_PUBLIC_API_TIMEOUT;

if (!configuredPort) throw new Error('Missing EXPO_PUBLIC_API_PORT');
if (!configuredTimeout) throw new Error('Missing EXPO_PUBLIC_API_TIMEOUT');

function resolveHost() {
  if (configuredHost) return configuredHost;

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.expoGoConfig?.debuggerHost ||
    '';

  const host = hostUri.split(':')[0];
  if (!host) throw new Error('Missing EXPO_PUBLIC_API_HOST');
  return host;
}

const timeout = Number(configuredTimeout);
if (!Number.isFinite(timeout) || timeout <= 0) {
  throw new Error('Invalid EXPO_PUBLIC_API_TIMEOUT');
}

export const API_BASE_URL = `http://${resolveHost()}:${configuredPort}/api`;
export const API_TIMEOUT = timeout;
