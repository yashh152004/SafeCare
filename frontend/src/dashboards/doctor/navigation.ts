import { getNavigationForRole } from '@/constants/navigation';
import type { NavigationItem } from '@/types';

export const doctorNavigation: NavigationItem[] = getNavigationForRole('DOCTOR');
