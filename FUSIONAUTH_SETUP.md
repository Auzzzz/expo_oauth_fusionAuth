# FusionAuth OAuth2 Setup Guide

This guide will help you configure FusionAuth and your Expo app for OAuth2 authentication.

## FusionAuth Setup

### 1. Install and Configure FusionAuth

If you haven't already, install FusionAuth:
- Download from https://fusionauth.io/download
- Follow the installation guide for your platform
- Start FusionAuth and complete the setup wizard

### 2. Get Your App's Redirect URI

**IMPORTANT**: Before configuring FusionAuth, you need to get the correct redirect URI from your Expo app.

1. Start your Expo development server:
   ```bash
   npm start
   ```

2. Open your app in Expo Go or a simulator

3. Check the console logs - you'll see something like:
   ```
   📋 COPY THIS URL TO FUSIONAUTH:
   Authorized redirect URLs: https://auth.expo.io/@your-username/your-app-slug
   ```

4. **Copy this exact URL** - you'll need it in the next step!

### 3. Create an Application in FusionAuth

1. Log into the FusionAuth admin panel (usually http://localhost:9011)
2. Navigate to "Applications" in the left sidebar
3. Click the "+" button to create a new application
4. Fill in the application details:
   - **Name**: FastFood Mobile App
   - **OAuth Configuration**:
     - **Client Id**: Generate or use a custom one (copy this for your app)
     - **Client Secret**: Leave empty (we're using PKCE)
     - **Authentication type**: Public
     - **Proof Key for Code Exchange (PKCE)**: Enabled
   - **Authorized redirect URLs**:
     - **Paste the URL from step 2 above** (e.g., `https://auth.expo.io/@your-username/fastfood`)
     - For web development, also add: `http://localhost:19006/--/auth/callback`
   - **Authorized request origin URLs**:
     - **Use the same domain from your redirect URL** (e.g., `https://auth.expo.io`)
     - For web development, also add: `http://localhost:19006`
   - **Logout URL**: Use the same redirect URL (Expo handles this automatically)

### 4. Configure OAuth Settings

In your application's OAuth tab:
- **Authorized grant types**: Authorization Code
- **Require registration**: Enable if you want users to complete registration
- **Generate refresh tokens**: Enable
- **Refresh token expiration**: Set as needed (e.g., 30 days)

### 5. Theme Configuration (Optional)

You can customize the FusionAuth login page:
1. Navigate to "Themes" in the admin panel
2. Create a new theme or modify the default
3. Customize the CSS and templates to match your app branding

## App Configuration

### 1. Update FusionAuth Configuration

Edit `constants/auth.ts` with your FusionAuth details:

\`\`\`typescript
export const FUSION_AUTH_CONFIG = {
  // Your FusionAuth instance URL
  baseUrl: 'http://localhost:9011', // Change to your FusionAuth URL
  
  // Your application's Client ID from step 2 above
  clientId: 'your-application-client-id',
  
  // OAuth2 endpoints (these should match your FusionAuth setup)
  authorizationEndpoint: '/oauth2/authorize',
  tokenEndpoint: '/oauth2/token',
  userInfoEndpoint: '/oauth2/userinfo',
  logoutEndpoint: '/oauth2/logout',
  
  // Scopes to request
  scopes: ['openid', 'profile', 'email'],
  
  responseType: 'code',
  additionalParameters: {},
};
\`\`\`

### 2. Production Configuration

For production, you'll need to:

1. **Update the baseUrl** to your production FusionAuth instance
2. **Update redirect URLs** in FusionAuth to match your production app scheme
3. **Configure proper SSL certificates** for your FusionAuth instance
4. **Set up proper user registration and management flows**

## Testing the Integration

### 1. Start Your Development Environment

\`\`\`bash
npm start
\`\`\`

### 2. Test OAuth Flow

1. Open your app in Expo Go or a simulator
2. You should be redirected to the sign-in screen
3. Tap "Sign In with FusionAuth"
4. You'll be redirected to the FusionAuth login page
5. Sign in or create an account
6. You should be redirected back to your app and see the main interface

### 3. Test Sign Out

1. Navigate to the Profile tab
2. Tap "Sign Out"
3. Confirm the sign out
4. You should be redirected back to the sign-in screen

## Troubleshooting

### Common Issues

1. **"Invalid redirect URI" or "redirect_uri_mismatch"**
   - **Most Common Cause**: The redirect URI in FusionAuth doesn't exactly match what Expo is sending
   - **Solution**: Check the console logs when you start your app - copy the EXACT URL shown
   - **Note**: Expo's redirect URIs change based on your username and app slug
   - **Example**: If you see `https://auth.expo.io/@john/my-app`, use exactly that (don't modify it)

2. **"Invalid client_id"**
   - Verify the client ID in `constants/auth.ts` matches your FusionAuth application

3. **"PKCE verification failed"**
   - Ensure PKCE is enabled in your FusionAuth application configuration

4. **Network errors**
   - Check that FusionAuth is running and accessible
   - Verify the `baseUrl` in your configuration

5. **App not redirecting properly**
   - Make sure you're using Expo Go or Expo Dev Client (not web browser)
   - Check that your redirect URI is exactly what Expo generated

6. **"Custom scheme not working"**
   - For development, use Expo's auth proxy instead of custom schemes
   - Custom schemes (`myapp://`) require additional native configuration

### Development vs Production

- **Development**: Use `http://localhost:9011` for FusionAuth
- **Production**: Use your production FusionAuth URL with HTTPS

## Additional Features

The implementation includes:

- **Automatic token refresh**: Handles expired tokens automatically
- **Secure token storage**: Uses AsyncStorage for token persistence
- **Route protection**: Prevents access to protected screens without authentication
- **User profile display**: Shows user information from FusionAuth
- **Proper error handling**: Handles various OAuth error scenarios

## Security Considerations

1. **Never store client secrets** in mobile apps (we use PKCE instead)
2. **Use HTTPS in production** for all FusionAuth communications
3. **Validate tokens server-side** if you have a backend API
4. **Implement proper session management** and token refresh
5. **Consider implementing logout from all devices** functionality

## Next Steps

After basic OAuth is working, consider implementing:

1. **Social logins** (Google, Facebook, etc.) through FusionAuth
2. **Multi-factor authentication** (MFA)
3. **User registration customization**
4. **Role-based access control** (RBAC)
5. **API authentication** using access tokens
