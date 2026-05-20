export interface FooterDividerProps {
	isMobile?: boolean;
}

export const FooterDivider = (props: FooterDividerProps) => {
	const { isMobile = false } = props;
	return isMobile ? (
		<div className="w-full border-b border-white" />
	) : (
		<div className="border-neutral-4 h-[296px] border-l" />
	);
};
