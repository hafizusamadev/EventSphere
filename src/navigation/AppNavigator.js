import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { supabase } from '../services/supabaseClient';
import { useAuthStore } from '../store/useAuthStore';
import { signOut } from '../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthNavigator from './AuthNavigator';
import UserNavigator from './UserNavigator';
import AdminNavigator from './AdminNavigator';
import Loader from '../components/common/Loader';

const AppNavigator = () => {
  const { user, role, setSession, setUser, setRole, isLoading, setIsLoading } = useAuthStore();

  useEffect(() => {
    const checkRole = async (sessionUser) => {
      try {
        const { data, error } = await supabase.from('users').select('role').eq('id', sessionUser.id).single();
        
        // If query fails severely or data is missing, we assume user was deleted remotely.
        if (error || !data) {
          await AsyncStorage.clear();
          await supabase.auth.signOut();
          setUser(null);
          setSession(null);
          setRole('user');
          return;
        }
        
        if (data?.role) {
          setRole(data.role);
        } else {
          setRole(sessionUser.user_metadata?.role || 'user');
        }
      } catch (e) {
        setRole('user');
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setIsLoading(true);
        checkRole(session.user).then(() => {
          setUser(session.user);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    const { data: { subscription: authSub } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      
      if (event === 'SIGNED_OUT' || !session) {
        // Clear caches forcefully when token expires or logged out
        await AsyncStorage.clear();
        setUser(null);
        setSession(null);
        setRole('user');
        setIsLoading(false);
      } else if (session?.user) {
        setIsLoading(true);
        await checkRole(session.user);
        setUser(session.user);
        setIsLoading(false);
      }
    });

    let roleSub = null;
    if (user) {
      // Real-time listener for the authenticated user's role
      roleSub = supabase
        .channel('public:users')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users', filter: `id=eq.${user.id}` }, (payload) => {
          if (payload.new && payload.new.role) {
            setRole(payload.new.role);
          }
        })
        .subscribe();
    }

    return () => {
      authSub.unsubscribe();
      if (roleSub) supabase.removeChannel(roleSub);
    };
  }, [user?.id]);

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthNavigator />
      ) : role === 'admin' ? (
        <AdminNavigator />
      ) : (
        <UserNavigator />
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;
