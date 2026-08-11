import type { AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';

export interface SocialLink {
	text?: string;
	icon: AvailableIcons;
	iconWidth?: number;
	iconHeight?: number;
	bgColor?: string;
	href?: string;
	external?: boolean;
}
