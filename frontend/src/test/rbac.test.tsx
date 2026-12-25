import '@testing-library/jest-dom/vitest';
import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { appRoutes } from '@/app/router';
import { AuthContext, type AuthContextValue } from '@/context';
import type { AccountStatus, User, UserRole } from '@/types';

function makeUser(role: UserRole | string, accountStatus: AccountStatus = 'ACTIVE'): User {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    fullName: `Test ${role}`,
    email: `${String(role).toLowerCase()}@example.com`,
    phone: '+91 9876543210',
    role: role as UserRole,
    accountStatus,
  };
}

function renderAppAt(initialPath: string, authOverrides: Partial<AuthContextValue>) {
  const value: AuthContextValue = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    sessionExpired: false,
    login: vi.fn(),
    logout: vi.fn().mockResolvedValue(undefined),
    refreshSession: vi.fn().mockResolvedValue(null),
    clearSessionExpired: vi.fn(),
    markSessionExpired: vi.fn(),
    ...authOverrides,
  };

  const memoryRouter = createMemoryRouter(appRoutes, {
    initialEntries: [initialPath],
  });

  const view = render(
    <AuthContext.Provider value={value}>
      <RouterProvider router={memoryRouter} />
    </AuthContext.Provider>
  );

  return { ...view, router: memoryRouter, authValue: value };
}

describe('Phase 1B Frontend RBAC, Route Protection, Navigation & Logout', () => {
  it('opens Registration page directly at / for unauthenticated visitors', async () => {
    renderAppAt('/', {
      user: null,
      isAuthenticated: false,
    });

    expect(await screen.findByText(/Create a SafeCare Space Account/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Sign In/i }).length).toBeGreaterThan(0);
  });

  it('redirects already-authenticated active users from / to their role dashboard', async () => {
    const { router } = renderAppAt('/', {
      user: makeUser('DOCTOR'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/doctor/dashboard');
    });
  });

  it('redirects unauthenticated users to /login', async () => {
    const { router } = renderAppAt('/patient/dashboard', {
      user: null,
      isAuthenticated: false,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(screen.getByText(/Sign in to SafeCare Space/i)).toBeInTheDocument();
  });

  it('allows an active PATIENT to access /patient/dashboard and shows patient navigation only', async () => {
    const patient = makeUser('PATIENT');
    renderAppAt('/patient/dashboard', {
      user: patient,
      isAuthenticated: true,
    });

    expect(await screen.findByRole('heading', { name: 'Patient Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Find Doctors/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Connections/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Medical Records/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Profile/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /User Management/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Approvals/i })).not.toBeInTheDocument();
  });

  it('blocks PATIENT from accessing /admin/dashboard and redirects to /unauthorized', async () => {
    const { router } = renderAppAt('/admin/dashboard', {
      user: makeUser('PATIENT'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
    expect(screen.getByText(/Access Restricted/i)).toBeInTheDocument();
  });

  it('blocks DOCTOR from accessing /nurse/dashboard', async () => {
    const { router } = renderAppAt('/nurse/dashboard', {
      user: makeUser('DOCTOR'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
  });

  it('blocks NURSE from accessing /doctor/dashboard', async () => {
    const { router } = renderAppAt('/doctor/dashboard', {
      user: makeUser('NURSE'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
  });

  it('blocks SAFETY_OFFICER from accessing /astronaut/dashboard', async () => {
    const { router } = renderAppAt('/astronaut/dashboard', {
      user: makeUser('SAFETY_OFFICER'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
  });

  it('blocks ASTRONAUT from accessing /safety-officer/dashboard', async () => {
    const { router } = renderAppAt('/safety-officer/dashboard', {
      user: makeUser('ASTRONAUT'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
  });

  it('blocks PENDING_APPROVAL users from accessing dashboards and redirects to /pending-approval', async () => {
    const { router } = renderAppAt('/doctor/dashboard', {
      user: makeUser('DOCTOR', 'PENDING_APPROVAL'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/pending-approval');
    });
  });

  it('blocks unknown/invalid roles from accessing protected dashboards', async () => {
    const { router } = renderAppAt('/admin/dashboard', {
      user: makeUser('UNKNOWN_ROLE'),
      isAuthenticated: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/unauthorized');
    });
  });

  it('redirects expired sessions to /session-expired', async () => {
    const { router } = renderAppAt('/admin/dashboard', {
      user: null,
      isAuthenticated: false,
      sessionExpired: true,
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/session-expired');
    });
    expect(screen.getByText(/Session Expired/i)).toBeInTheDocument();
  });

  it('renders correct role-specific sidebar navigation for ADMIN', async () => {
    renderAppAt('/admin/dashboard', {
      user: makeUser('ADMIN'),
      isAuthenticated: true,
    });

    expect(await screen.findByRole('heading', { name: 'Administrator Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /User Management/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Approvals/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Approval History/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Certificate Review/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Activity History/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Find Doctors/i })).not.toBeInTheDocument();
  });

  it('calls logout, clears authentication state, and navigates to /login when Logout button is clicked', async () => {
    const user = userEvent.setup();
    const logoutSpy = vi.fn().mockResolvedValue(undefined);
    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ['/astronaut/dashboard'],
    });

    function StatefulAuthHarness() {
      const [currentUser, setCurrentUser] = useState<User | null>(makeUser('ASTRONAUT'));
      const value: AuthContextValue = {
        user: currentUser,
        isAuthenticated: Boolean(currentUser),
        isLoading: false,
        sessionExpired: false,
        login: vi.fn(),
        logout: async () => {
          await logoutSpy();
          setCurrentUser(null);
        },
        refreshSession: vi.fn().mockResolvedValue(null),
        clearSessionExpired: vi.fn(),
        markSessionExpired: vi.fn(),
      };
      return (
        <AuthContext.Provider value={value}>
          <RouterProvider router={memoryRouter} />
        </AuthContext.Provider>
      );
    }

    render(<StatefulAuthHarness />);

    const logoutBtn = await screen.findByRole('button', { name: /Logout/i });
    await user.click(logoutBtn);

    expect(logoutSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(memoryRouter.state.location.pathname).toBe('/login');
    });
  });
});
