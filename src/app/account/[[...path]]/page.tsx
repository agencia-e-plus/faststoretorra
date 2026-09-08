import storeConfig from '../../../../discovery.config.js';
import { redirect } from 'next/navigation';

export default function AccountPage() {
	redirect(storeConfig.accountUrl);
}
