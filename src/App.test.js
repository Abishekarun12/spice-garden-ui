import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the login screen when logged out', async () => {
  render(<App />);
  const heading = await screen.findByText(/spice garden/i);
  expect(heading).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
});
