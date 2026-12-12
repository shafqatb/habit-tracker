import { render, screen } from '@testing-library/react-native';

import { useAuth } from './src/auth/AuthProvider';
import App from './App';

// Keep the real AuthProvider out of this test: here we only check which screen App chooses.
jest.mock('./src/auth/AuthProvider', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: jest.fn(),
}));
jest.mock('./src/screens/AuthScreen', () => {
  const { Text } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <Text>sign-in screen</Text> };
});
jest.mock('./src/screens/HomeScreen', () => {
  const { Text } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <Text>home screen</Text> };
});

const state = (overrides: object) => ({
  session: null,
  loading: false,
  configError: null,
  ...overrides,
});

describe('App', () => {
  it('shows a spinner while the saved session is being checked', async () => {
    (useAuth as jest.Mock).mockReturnValue(state({ loading: true }));
    await render(<App />);

    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });

  it('explains a missing Supabase configuration', async () => {
    (useAuth as jest.Mock).mockReturnValue(state({ configError: 'Supabase is not configured.' }));
    await render(<App />);

    expect(screen.getByText('Setup needed')).toBeTruthy();
    expect(screen.getByText('Supabase is not configured.')).toBeTruthy();
  });

  it('shows the sign-in screen when signed out', async () => {
    (useAuth as jest.Mock).mockReturnValue(state({}));
    await render(<App />);

    expect(screen.getByText('sign-in screen')).toBeTruthy();
  });

  it('shows the home screen when signed in', async () => {
    (useAuth as jest.Mock).mockReturnValue(
      state({ session: { user: { email: 'me@example.com' } } }),
    );
    await render(<App />);

    expect(screen.getByText('home screen')).toBeTruthy();
  });
});
