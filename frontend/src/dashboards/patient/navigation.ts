import { getNavigationForRole } from '@/constants/navigation';
import type { NavigationItem } from '@/types';

export const patientNavigation: NavigationItem[] = getNavigationForRole('PATIENT');
