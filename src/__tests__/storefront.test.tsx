import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { useAppStore } from '../store/useAppStore';

describe('BRASA BURGER Storefront Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.getState().resetDemoState();
  });

  it('renders brand identity, hero, and allows adding a product to cart', () => {
    render(<App />);
    expect(screen.getAllByText(/BRASA BURGER/i).length).toBeGreaterThan(0);

    const addButtons = screen.getAllByRole('button', { name: /Agregar/i });
    expect(addButtons.length).toBeGreaterThan(0);

    fireEvent.click(addButtons[0]);

    const cartState = useAppStore.getState().cart;
    expect(cartState.length).toBe(1);
    expect(cartState[0].quantity).toBe(1);
  });

  it('recovers cleanly when stale localStorage branches lack lat/lng coordinates', async () => {
    localStorage.setItem(
      'brasa-burger-demo-v1',
      JSON.stringify({
        state: {
          branches: [
            {
              id: 'br-miraflores',
              name: 'Brasa Burger Miraflores',
              district: 'Miraflores',
              address: 'Av. José Larco 645, Miraflores, Lima',
              phone: '+51 1 445 8820',
              hours: 'Lun–Dom 11:30 – 23:30',
              deliveryFee: 5.9,
              minOrder: 20,
              estimatedMinutes: 25,
              active: true,
              zones: ['Miraflores'],
            },
          ],
          selectedBranchId: 'br-miraflores',
        },
        version: 0,
      })
    );

    await useAppStore.persist.rehydrate();

    render(<App />);
    expect(screen.getAllByText(/BRASA BURGER/i).length).toBeGreaterThan(0);
    const rehydratedBranch = useAppStore.getState().branches[0];
    expect(Number.isFinite(rehydratedBranch.lat)).toBe(true);
    expect(Number.isFinite(rehydratedBranch.lng)).toBe(true);
  });
});
