import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from "@react-navigation/elements";
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';

export default function SignIn() {
  const { signIn, isLoading, isAuthenticated } = useAuth();
  const user = useAuth().user;
  const router = useRouter();

  // Redirect to index when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('User authenticated, redirecting to index');
      router.replace('/');
    }
  }, [isAuthenticated, user, router]);

  const handleSignIn = async () => {
    try {
      await signIn()
    } catch (error) {
      console.error('Sign in failed:', error);
      //error message to the user here
    }
  };

  const clearAsyncStorage = async () => {
    try {
      await AsyncStorage.clear();
      console.log('AsyncStorage cleared');
    } catch (error) {
      console.error('Error clearing AsyncStorage:', error);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Signing in...</Text>
      </View>
    );
  }

  return (
    // <View style={styles.container}>

    //   <View style={styles.content}>
    //     <View style={styles.logoContainer}>
    //       <Text style={styles.logoText}>🍔</Text>
    //       <Text style={styles.appName}>FastFood</Text>
    //     </View>

    //     <View style={styles.welcomeContainer}>
    //       <Text style={styles.welcomeTitle}>Welcome Back!</Text>
    //       <Text style={styles.welcomeSubtitle}>
    //         Sign in with your FusionAuth account to continue
    //       </Text>
    //     </View>

    //     <Button onPress={handleSignIn} title="Login" />
    //     <Button onPress={clearAsyncStorage} title="Clear Storage" color="#FF3B30" />

    //     <View style={styles.footer}>
    //       <Text style={styles.footerText}>
    //         Secure authentication powered by FusionAuth
    //       </Text>
    //     </View>
    //   </View>
    // </View>

    <SafeAreaView className='flex-1'>
      <Button onPress={() => handleSignIn()}>Go to Details</Button>
      <View className='mb-10'>hi</View>
      <Button onPress={() => clearAsyncStorage()}>Go to Details</Button>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#667eea',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6c757d',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoText: {
    fontSize: 80,
    marginBottom: 16,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  welcomeContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: 24,
  },
  signInButton: {
    backgroundColor: 'white',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    minWidth: 280,
  },
  signInButtonText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 14,
  },
});