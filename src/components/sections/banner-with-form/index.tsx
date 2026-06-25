import { BannerWithForm as BannerWithFormComponent, BannerWithFormProps } from './BannerWithForm';

export const BannerWithForm = (props: BannerWithFormProps) => {
	return <BannerWithFormComponent {...props} />;
};

export { BannerWithFormSchema } from './BannerWithForm';
