import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { Avatar } from '@/components/ui/avatar';

describe('Avatar', () => {
  it('renders fallback initials when no uri', () => {
    render(<Avatar name="John Doe" />);
    expect(screen.getByTestId('avatar-fallback')).toBeTruthy();
    expect(screen.getByText('JD')).toBeTruthy();
  });

  it('renders single initial for single name', () => {
    render(<Avatar name="John" />);
    expect(screen.getByText('J')).toBeTruthy();
  });

  it('renders image when uri provided', () => {
    render(<Avatar uri="https://example.com/avatar.jpg" name="John" />);
    expect(screen.getByTestId('avatar-image')).toBeTruthy();
  });

  it('renders fallback for empty name', () => {
    render(<Avatar />);
    expect(screen.getByTestId('avatar-fallback')).toBeTruthy();
  });
});