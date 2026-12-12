import { render, screen } from '@testing-library/react-native';

import App from './App';

describe('App', () => {
  it('shows the app title and a placeholder message', async () => {
    await render(<App />);

    expect(screen.getByText('Habit Tracker')).toBeTruthy();
    expect(screen.getByText('Your habits will appear here.')).toBeTruthy();
  });
});
