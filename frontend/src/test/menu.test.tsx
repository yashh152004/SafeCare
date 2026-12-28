import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appRoutes } from '@/app/router';
import { getNavigationForRole } from '@/constants';
import { AuthContext, type AuthContextValue } from '@/context';
import { apiClient } from '@/services/api';
import type { UserRole } from '@/types';

const ROLES: UserRole[] = ['ADMIN', 'PATIENT', 'DOCTOR', 'SAFETY_OFFICER'];
const PAGES = ROLES.flatMap((role) =>
  getNavigationForRole(role)
    .filter((item) => !item.path.endsWith('/profile'))
    .map((item) => ({ role, label: item.label, path: item.path }))
);

beforeEach(() => {
  vi.spyOn(apiClient, 'get').mockResolvedValue({ data: [] });
});

describe('Side menu', () => {
  it.each(PAGES)('$path highlights only "$label" and has no second menu', async ({ role, label, path }) => {
    const value: AuthContextValue = {
      user: {
        id: 'u1',
        fullName: 'Test User',
        email: 'test@example.com',
        phone: '1',
        role,
        accountStatus: 'ACTIVE',
      },
      isAuthenticated: true,
      isLoading: false,
      sessionExpired: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshSession: vi.fn(),
      clearSessionExpired: vi.fn(),
      markSessionExpired: vi.fn(),
    };
    const { container } = render(
      <AuthContext.Provider value={value}>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
      </AuthContext.Provider>
    );

    await screen.findByRole('heading', { level: 1 });
    const active = [...container.querySelectorAll('.sc-sidebar__link--active')];
    expect(active.map((link) => link.textContent)).toEqual([label]);
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });
});
