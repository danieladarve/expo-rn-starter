import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { Badge } from '@/components/ui/badge';

describe('Badge', () => {
  it('renders label text', () => {
    render(<Badge label="New" />);
    expect(screen.getByText('New')).toBeTruthy();
  });

  it('renders with testID', () => {
    render(<Badge label="Status" />);
    expect(screen.getByTestId('badge')).toBeTruthy();
  });
});