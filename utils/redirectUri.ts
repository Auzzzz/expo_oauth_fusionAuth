import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';

/**
 * Utility to get the correct redirect URI for OAuth
 * This will show you what URL to configure in FusionAuth
 */
export function getRedirectUri() {
  // For Expo Go and development
  const expoRedirectUri = AuthSession.makeRedirectUri({
    scheme: undefined, // Uses Expo's auth proxy
  });
  
  // For custom development scheme (if needed)
  const customRedirectUri = AuthSession.makeRedirectUri({
    scheme: 'fastfood',
  });

  console.log('=== OAuth Redirect URIs ===');
  console.log('Use this URL in FusionAuth for Expo Go/Development:');
  console.log(expoRedirectUri);
  console.log('');
  console.log('For custom scheme (production):');
  console.log(customRedirectUri);
  console.log('');
  console.log('Expo manifest:', Constants.expoConfig?.slug);

  return {
    expo: expoRedirectUri,
    custom: customRedirectUri,
    current: expoRedirectUri, // Default to Expo's proxy
  };
}

/**
 * Get the appropriate redirect URI based on environment
 */
export function getCurrentRedirectUri() {
  // In development with Expo Go, use the auth proxy
  if (__DEV__) {
    return AuthSession.makeRedirectUri({
      scheme: undefined, // This uses Expo's auth proxy
    });
  }
  
  // In production, you might want to use a custom scheme
  // But you'd need to handle deep linking properly
  return AuthSession.makeRedirectUri({
    scheme: 'fastfood',
  });
}
