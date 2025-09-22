import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { getRedirectUri } from '../../utils/redirectUri';

export default function RedirectUriHelper() {
  const [redirectUris, setRedirectUris] = React.useState<any>(null);

  useEffect(() => {
    const uris = getRedirectUri();
    setRedirectUris(uris);
  }, []);

  const copyToClipboard = async (uri: string) => {
    await Clipboard.setStringAsync(uri);
    Alert.alert('Copied!', 'Redirect URI copied to clipboard');
  };

  if (!redirectUris) {
    return (
      <View style={styles.container}>
        <Text>Loading redirect URIs...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>FusionAuth Redirect URI Configuration</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>For Development (Expo Go)</Text>
        <Text style={styles.description}>
          Use this URL in FusionAuth's "Authorized redirect URLs":
        </Text>
        <TouchableOpacity 
          style={styles.uriContainer}
          onPress={() => copyToClipboard(redirectUris.expo)}
        >
          <Text style={styles.uri}>{redirectUris.expo}</Text>
          <Text style={styles.copyHint}>Tap to copy</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Steps to Configure FusionAuth:</Text>
        <Text style={styles.step}>1. Open FusionAuth Admin Panel (http://localhost:9011)</Text>
        <Text style={styles.step}>2. Go to Applications → Your App → OAuth tab</Text>
        <Text style={styles.step}>3. Add the URI above to "Authorized redirect URLs"</Text>
        <Text style={styles.step}>4. Also add it to "Authorized request origin URLs"</Text>
        <Text style={styles.step}>5. Enable "Proof Key for Code Exchange (PKCE)"</Text>
        <Text style={styles.step}>6. Set Authentication type to "Public"</Text>
        <Text style={styles.step}>7. Save the configuration</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>For Production</Text>
        <Text style={styles.description}>
          You'll need to set up a proper HTTPS domain and configure deep linking.
          For now, focus on getting development working first.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  uriContainer: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  uri: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333',
    marginBottom: 4,
  },
  copyHint: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  step: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
});
