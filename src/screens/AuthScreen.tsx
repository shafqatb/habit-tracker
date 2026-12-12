import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../auth/AuthProvider';
import { validateCredentials } from '../auth/validation';

type Mode = 'signIn' | 'signUp';

/** One form that works as either "Sign in" or "Create account". */
export default function AuthScreen() {
  const { signIn, signUp } = useAuth();

  // useState gives a component memory. Calling a setter (setEmail, ...) re-runs this function and
  // the screen redraws with the new values. There is no manual DOM updating like in jQuery.
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignUp = mode === 'signUp';

  function switchMode() {
    setMode(isSignUp ? 'signIn' : 'signUp');
    setError(null);
    setNotice(null);
  }

  async function submit() {
    setError(null);
    setNotice(null);

    const problem = validateCredentials(email, password);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    try {
      if (isSignUp) {
        const result = await signUp(email, password);
        if (result.error) setError(result.error);
        else if (result.needsEmailConfirmation) {
          setNotice('Check your email and tap the confirmation link, then sign in here.');
          setMode('signIn');
          setPassword('');
        }
        // With no error and no confirmation needed, the app switches to the signed-in screen.
      } else {
        const result = await signIn(email, password);
        if (result.error) setError(result.error);
      }
    } catch {
      setError('Something went wrong. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {isSignUp ? 'Create account' : 'Sign in'}
      </Text>

      <TextInput
        aria-label="Email"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        style={styles.input}
      />
      <TextInput
        aria-label="Password"
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        textContentType={isSignUp ? 'newPassword' : 'password'}
        style={styles.input}
      />

      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <Pressable
        accessibilityRole="button"
        aria-label={isSignUp ? 'Create account' : 'Sign in'}
        accessibilityState={{ disabled: busy }}
        disabled={busy}
        onPress={submit}
        style={[styles.button, busy && styles.buttonDisabled]}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{isSignUp ? 'Create account' : 'Sign in'}</Text>
        )}
      </Pressable>

      <Pressable accessibilityRole="button" onPress={switchMode} style={styles.link}>
        <Text style={styles.linkText}>
          {isSignUp ? 'Have an account? Sign in' : 'New here? Create an account'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: '600', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: '#c9c9c9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  error: { color: '#b00020', marginBottom: 12 },
  notice: { color: '#1b5e20', marginBottom: 12 },
  button: {
    backgroundColor: '#2f6fed',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { padding: 12, alignItems: 'center' },
  linkText: { color: '#2f6fed', fontSize: 15 },
});
