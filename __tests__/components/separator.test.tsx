import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { Separator } from '@/components/ui/separator';

describe('Separator', () => {
  it('renders', () => {
    render(<Separator />);
    expect(screen.getByTestId('separator')).toBeTruthy();
  });
});