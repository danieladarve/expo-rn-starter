import React from 'react';
import { Text } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { Card } from '@/components/ui/card';

describe('Card', () => {
  it('renders children', () => {
    render(
      <Card>
        <Text>Card Content</Text>
      </Card>,
    );
    expect(screen.getByText('Card Content')).toBeTruthy();
  });

  it('renders with testID', () => {
    render(
      <Card>
        <Text>Content</Text>
      </Card>,
    );
    expect(screen.getByTestId('card')).toBeTruthy();
  });
});