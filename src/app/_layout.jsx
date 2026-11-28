import { createContext, useContext, useState, useEffect } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getRoleGroup } from '../constants/roleTabs';
import { clearAuthToken, setAuthToken } from '../api/token';
import { setUnauthorizedHandler } from '../api/client';
import { clearSession, loadSession, saveSession } from '../utils/authStorage';
import { loginUser, registerUser } from '../utils/storage';

const AuthContext = createContext({
  user: null,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export default function RootLayout() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setUnauthorizedHandler(() => {
      clearAuthToken();
      clearSession();
      setUser(null);
    });

    (async () => {
      try {
        const session = await loadSession();
        if (!active) return;
        if (session) {
          setAuthToken(session.token);
          setUser(session.user);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const session = await loginUser(credentials);
    setAuthToken(session.token);
    await saveSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  };

  const register = async (values) => {
    const session = await registerUser(values);
    setAuthToken(session.token);
    await saveSession(session.token, session.user);
    setUser(session.user);
    return session.user;
  };

  const logout = async () => {
    clearAuthToken();
    await clearSession();
    setUser(null);
  };

  return (
    <SafeAreaProvider>
      <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
        <RootLayoutNav />
      </AuthContext.Provider>
    </SafeAreaProvider>
  );
}

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = ['(siswi)', '(kader)', '(sekolah)', '(admin)'].includes(segments[0]);
    const onLoginPage = segments[0] === 'login';
    const onRegisterPage = segments[0] === 'register';
    const onWelcomePage = !segments[0] || segments[0] === 'index';

    if (!user) {
      if (inAuthGroup || (!onLoginPage && !onRegisterPage && !onWelcomePage)) {
        router.replace('/login');
      }
      return;
    }

    const expectedGroup = getRoleGroup(user.role);
    const currentGroup = segments[0];

    if (onLoginPage || onRegisterPage || onWelcomePage || (inAuthGroup && currentGroup !== expectedGroup)) {
      router.replace(`/${expectedGroup}`);
    }
  }, [user, segments, isLoading]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FA' }}>
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  return <Slot />;
}
