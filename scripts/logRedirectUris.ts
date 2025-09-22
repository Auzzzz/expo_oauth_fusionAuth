/**
 * Run this script to see what redirect URI you should use in FusionAuth
 * 
 * Usage:
 * 1. Start your Expo development server: npm start
 * 2. Open your app
 * 3. Check the console logs for the redirect URI
 * 4. Copy that URI to FusionAuth configuration
 */

import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';

export function logRedirectUris() {
  console.log('\n=== FUSIONAUTH SETUP - REDIRECT URIS ===');
  
  // Get the URI that Expo will use
  const expoRedirectUri = AuthSession.makeRedirectUri({});
  
  console.log('\n📋 COPY THIS URL TO FUSIONAUTH:');
  console.log('   Authorized redirect URLs:', expoRedirectUri);
  console.log('   Authorized request origin URLs:', new URL(expoRedirectUri).origin);
  
  console.log('\n🔧 FUSIONAUTH CONFIGURATION STEPS:');
  console.log('1. Open FusionAuth Admin: http://localhost:9011');
  console.log('2. Go to Applications → [Your App] → OAuth tab');
  console.log('3. Add the redirect URL above to "Authorized redirect URLs"');
  console.log('4. Add the origin URL above to "Authorized request origin URLs"');
  console.log('5. Enable PKCE (Proof Key for Code Exchange)');
  console.log('6. Set Authentication type to "Public"');
  console.log('7. Save changes');
  
  console.log('\n📱 EXPO CONFIG:');
  console.log('   Slug:', Constants.expoConfig?.slug);
  console.log('   Scheme:', Constants.expoConfig?.scheme);
  
  console.log('\n✅ After configuring FusionAuth, test your OAuth flow!');
  console.log('===============================================\n');
  
  return expoRedirectUri;
}
