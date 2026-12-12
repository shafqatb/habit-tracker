import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../auth/AuthProvider';

/** The signed-in screen. Habits arrive in a later PR; for now it proves sign-in works. */
export default function HomeScreen() {
  const { session, signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setError(null);
    try {
      const result = await signOut();
      if (result.error) setError(result.error);
    } catch {
      setError('Could not sign out. Check your connection and try again.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Habit Tracker</Text>
      <Text>Your habits will appear here.</Text>
      <Text style={styles.signedIn}>Signed in as {session?.user.email}</Text>

      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}

      <Pressable accessibilityRole="button" onPress={handleSignOut} style={styles.button}>
        <Text style={styles.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { fontSize: 28, fontWeight: '600', marginBottom: 8 },
  signedIn: { marginTop: 24, color: '#555' },
  error: { color: '#b00020', marginTop: 12 },
  button: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#2f6fed',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  buttonText: { color: '#2f6fed', fontSize: 16, fontWeight: '600' },
});
