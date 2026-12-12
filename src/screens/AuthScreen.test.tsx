import { render, screen, userEvent, waitFor } from '@testing-library/react-native';

import { useAuth } from '../auth/AuthProvider';
import AuthScreen from './AuthScreen';

jest.mock('../auth/AuthProvider', () => ({ useAuth: jest.fn() }));

const signIn = jest.fn();
const signUp = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  signIn.mockResolvedValue({ error: null });
  signUp.mockResolvedValue({ error: null, needsEmailConfirmation: false });
  (useAuth as jest.Mock).mockReturnValue({ signIn, signUp });
});

async function fillIn(user: ReturnType<typeof userEvent.setup>, email: string, password: string) {
  if (email) await user.type(screen.getByLabelText('Email'), email);
  if (password) await user.type(screen.getByLabelText('Password'), password);
}

describe('AuthScreen', () => {
  it('signs in with the typed email and password', async () => {
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(signIn).toHaveBeenCalledWith('me@example.com', 'password1');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the server error when sign-in fails', async () => {
    signIn.mockResolvedValue({ error: 'Invalid login credentials' });
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid login credentials');
  });

  it('shows a friendly message when the request itself throws', async () => {
    signIn.mockRejectedValue(new Error('Network request failed'));
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Something went wrong/);
  });

  it('does not call the server when the input is invalid', async () => {
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await fillIn(user, 'not-an-email', 'password1');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(signIn).not.toHaveBeenCalled();
  });

  it('disables the button while a request is running', async () => {
    let finish!: (value: { error: null }) => void;
    signIn.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled());
    finish({ error: null });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled());
  });

  it('switches to account creation and back, clearing messages', async () => {
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await user.press(screen.getByRole('button', { name: 'Sign in' })); // empty form -> error
    expect(await screen.findByRole('alert')).toBeTruthy();

    await user.press(screen.getByText('New here? Create an account'));
    expect(screen.getByRole('header')).toHaveTextContent('Create account');
    expect(screen.queryByRole('alert')).toBeNull();

    await user.press(screen.getByText('Have an account? Sign in'));
    expect(screen.getByRole('header')).toHaveTextContent('Sign in');
  });

  it('creates an account and asks the user to confirm their email', async () => {
    signUp.mockResolvedValue({ error: null, needsEmailConfirmation: true });
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await user.press(screen.getByText('New here? Create an account'));
    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Create account' }));

    expect(signUp).toHaveBeenCalledWith('me@example.com', 'password1');
    expect(await screen.findByText(/Check your email/)).toBeTruthy();
    expect(screen.getByRole('header')).toHaveTextContent('Sign in');
    expect(screen.getByLabelText('Password').props.value).toBe('');
  });

  it('stays quiet when sign-up signs the user straight in', async () => {
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await user.press(screen.getByText('New here? Create an account'));
    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => expect(signUp).toHaveBeenCalled());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/Check your email/)).toBeNull();
  });

  it('shows the server error when sign-up fails', async () => {
    signUp.mockResolvedValue({ error: 'Password is too weak', needsEmailConfirmation: false });
    const user = userEvent.setup();
    await render(<AuthScreen />);

    await user.press(screen.getByText('New here? Create an account'));
    await fillIn(user, 'me@example.com', 'password1');
    await user.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Password is too weak');
  });
});
