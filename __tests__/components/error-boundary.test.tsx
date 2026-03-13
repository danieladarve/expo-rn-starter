import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

import { ErrorBoundary } from '@/components/error-boundary';

describe('ErrorBoundary', () => {
  const mockRetry = jest.fn();
  const mockError = new Error('Test error');

  it('renders error message', () => {
    render(<ErrorBoundary error={mockError} retry={mockRetry} />);
    expect(screen.getByText('Something went wrong')).toBeTruthy();
  });

  it('shows error details in dev mode', () => {
    render(<ErrorBoundary error={mockError} retry={mockRetry} />);
    expect(screen.getByText('Test error')).toBeTruthy();
  });

  it('renders Try Again button', () => {
    render(<ErrorBoundary error={mockError} retry={mockRetry} />);
    expect(screen.getByText('Try Again')).toBeTruthy();
  });

  it('calls retry when Try Again is pressed', () => {
    render(<ErrorBoundary error={mockError} retry={mockRetry} />);
    fireEvent.press(screen.getByText('Try Again'));
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });
});
