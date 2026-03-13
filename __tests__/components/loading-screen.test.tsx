import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { LoadingScreen } from '@/components/ui/loading-screen';

describe('LoadingScreen', () => {
  it('renders activity indicator', () => {
    render(<LoadingScreen />);
    expect(screen.getByTestId('loading-screen')).toBeTruthy();
  });

  it('renders message when provided', () => {
    render(<LoadingScreen message="Please wait..." />);
    expect(screen.getByText('Please wait...')).toBeTruthy();
  });

  it('does not render message when not provided', () => {
    render(<LoadingScreen />);
    expect(screen.queryByText('Please wait...')).toBeNull();
  });
});