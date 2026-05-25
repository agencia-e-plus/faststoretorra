import { Product } from '../product';

export interface NotifyMeProps {
	product: Product;
	name: string;
	email: string;
}
export const notifyMe = async ({ product, name, email }: NotifyMeProps) => {
	// TODO: Implement notify me
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve(true);
		}, 1000);
	});
};
