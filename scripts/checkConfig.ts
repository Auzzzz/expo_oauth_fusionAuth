/**
 * FusionAuth Configuration Checker
 * Run this to verify your FusionAuth setup
 */

import { FUSION_AUTH_CONFIG } from '../constants/auth';

export function checkFusionAuthConfig() {
  console.log('\n🔧 FUSIONAUTH CONFIGURATION CHECK');
  console.log('==========================================');
  
  console.log('\n📋 Current Configuration:');
  console.log('Base URL:', FUSION_AUTH_CONFIG.baseUrl);
  console.log('Client ID:', FUSION_AUTH_CONFIG.clientId);
  console.log('Has Client Secret:', !!FUSION_AUTH_CONFIG.clientSecret);
  console.log('Client Type:', FUSION_AUTH_CONFIG.clientSecret ? 'Confidential' : 'Public');
  
  console.log('\n⚠️  AUTHENTICATION ERROR FIX:');
  console.log('If you\'re getting "Client authentication failed" error:');
  
  if (FUSION_AUTH_CONFIG.clientSecret) {
    console.log('\n🔐 CONFIDENTIAL CLIENT DETECTED');
    console.log('Your app is configured as a confidential client.');
    console.log('✅ This should work with Basic Authentication.');
    console.log('⚠️  WARNING: Client secrets in mobile apps are not secure!');
    console.log('');
    console.log('📝 FusionAuth Settings Required:');
    console.log('   • Client authentication: Required');
    console.log('   • Authentication type: Confidential');
    console.log('   • PKCE: Optional (but recommended)');
  } else {
    console.log('\n🔓 PUBLIC CLIENT DETECTED (RECOMMENDED)');
    console.log('Your app is configured as a public client with PKCE.');
    console.log('');
    console.log('📝 FusionAuth Settings Required:');
    console.log('   • Client authentication: NOT REQUIRED');
    console.log('   • Authentication type: Public');
    console.log('   • PKCE: REQUIRED');
    console.log('');
    console.log('🔧 How to fix in FusionAuth:');
    console.log('   1. Go to Applications → Your App → OAuth tab');
    console.log('   2. Set "Client authentication" to "Not required"');
    console.log('   3. OR set "Client authentication" to "Not required when using PKCE"');
    console.log('   4. Ensure PKCE is enabled');
    console.log('   5. Save changes');
  }
  
  console.log('\n🌐 Test your FusionAuth connection:');
  console.log(`curl ${FUSION_AUTH_CONFIG.baseUrl}/oauth2/authorize`);
  
  console.log('\n==========================================');
  
  return {
    isConfidential: !!FUSION_AUTH_CONFIG.clientSecret,
    baseUrl: FUSION_AUTH_CONFIG.baseUrl,
    clientId: FUSION_AUTH_CONFIG.clientId,
  };
}