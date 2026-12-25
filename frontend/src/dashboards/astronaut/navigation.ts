import { ROUTES } from '@/constants';
import type { NavigationItem } from '@/types';

export const astronautNavigation: NavigationItem[] = [
  {
    id: 'astronaut-dashboard',
    label: 'Dashboard',
    path: ROUTES.ASTRONAUT.DASHBOARD,
    icon: 'dashboard',
    phaseTag: 'Phase 1',
  },
  {
    id: 'astronaut-my-radiation',
    label: 'My Radiation',
    path: ROUTES.ASTRONAUT.MY_RADIATION,
    icon: 'radiation',
    phaseTag: 'Phase 5',
  },
];
