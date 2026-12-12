import { render, screen, userEvent } from '@testing-library/react-native';

import { useAuth } from '../auth/AuthProvider';
import HomeScreen from './HomeScreen';

jest.mock('../auth/AuthProvider', () => ({ useAuth: jest.fn() }));

const signOut = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  signOut.mockResolvedValue({ error: null });
  (useAuth as jest.Mock).mockReturnValue({
    session: { user: { email: 'me@example.com' } },
    signOut,
  });
});

describe('HomeScreen', () => {
  it('shows the title, placeholder and who is signed in', async () => {
    await render(<HomeScreen />);

    expect(screen.getByText('Habit Tracker')).toBeTruthy();
    expect(screen.getByText('Your habits will appear here.')).toBeTruthy();
    expect(screen.getByText('Signed in as me@example.com')).toBeTruthy();
  });

  it('signs out when the button is pressed', async () => {
    const user = userEvent.setup();
    await render(<HomeScreen />);

    await user.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the error when signing out fails', async () => {
    signOut.mockResolvedValue({ error: 'Network request failed' });
    const user = userEvent.setup();
    await render(<HomeScreen />);

    await user.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Network request failed');
  });

  it('shows a friendly message when signing out throws', async () => {
    signOut.mockRejectedValue(new Error('boom'));
    const user = userEvent.setup();
    await render(<HomeScreen />);

    await user.press(screen.getByRole('button', { name: 'Sign out' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not sign out/);
  });
});
