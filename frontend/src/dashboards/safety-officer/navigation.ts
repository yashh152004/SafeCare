import { getNavigationForRole } from '@/constants/navigation';
import type { NavigationItem } from '@/types';

export const safetyOfficerNavigation: NavigationItem[] = getNavigationForRole('SAFETY_OFFICER');
