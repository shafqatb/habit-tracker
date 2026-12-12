import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthProvider, useAuth } from './src/auth/AuthProvider';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';

// Decides which screen to show: loading, a setup problem, sign-in, or the signed-in home.
function Root() {
  const { session, loading, configError } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator accessibilityLabel="Loading" />
      </View>
    );
  }

  if (configError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Setup needed</Text>
        <Text style={styles.errorText}>{configError}</Text>
      </View>
    );
  }

  return session ? <HomeScreen /> : <AuthScreen />;
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorTitle: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
  errorText: { textAlign: 'center' },
});
