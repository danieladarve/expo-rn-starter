import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

import { Input } from '@/components/ui/input';

describe('Input', () => {
  it('renders label when provided', () => {
    render(<Input label="Email" />);
    expect(screen.getByText('Email')).toBeTruthy();
  });

  it('does not render label when not provided', () => {
    render(<Input />);
    expect(screen.queryByText('Email')).toBeNull();
  });

  it('shows error message', () => {
    render(<Input error="Required field" />);
    expect(screen.getByTestId('input-error')).toBeTruthy();
    expect(screen.getByText('Required field')).toBeTruthy();
  });

  it('handles text changes', () => {
    const onChangeText = jest.fn();
    render(<Input onChangeText={onChangeText} />);
    fireEvent.changeText(screen.getByTestId('input'), 'hello');
    expect(onChangeText).toHaveBeenCalledWith('hello');
  });

  it('renders placeholder', () => {
    render(<Input placeholder="Enter email" />);
    expect(screen.getByPlaceholderText('Enter email')).toBeTruthy();
  });
});