import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DeliveryWindowChip } from './DeliveryWindowChip';

describe('DeliveryWindowChip', () => {
  it('renders the formatted delivery window text', () => {
    render(<DeliveryWindowChip start="06:00" end="09:00" />);

    expect(screen.getByText('06:00 – 09:00 WIB')).toBeInTheDocument();
  });
});
