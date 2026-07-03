const DASHBOARD_FOOTER_REMOTE_TO_LOCAL: Record<string, string> = {
	'https://assets.decocache.com/lojastorra-2/edb08cfe-2729-482b-858a-3967ae36fd39/1742417912319-ef99b22d-c0b9-4390-bed8-9f61a31b4239':
		'/images/dashboard-footer/instagram.svg',
	'https://assets.decocache.com/lojastorra-2/dbc117e7-64f1-44a4-bac1-ecf0fcc012b7/1742417913490-e4fa9444-d60d-4415-82f0-a0a7d1c75a24':
		'/images/dashboard-footer/facebook.svg',
	'https://assets.decocache.com/lojastorra-2/1cebd412-c911-4b4b-b0af-2c1c8c88cd92/1742417914698-cb0b7462-387f-4bba-a676-ce55c181bdd7':
		'/images/dashboard-footer/youtube.svg',
	'https://assets.decocache.com/lojastorra-2/c9c271d7-cc18-441d-a1cd-b6c5e3ee980c/1742417915871-5fb8ccbb-e743-4241-8caf-b9f63adb237d':
		'/images/dashboard-footer/linkedin.svg',
};

export const resolveDashboardFooterImageSrc = (src: string) => DASHBOARD_FOOTER_REMOTE_TO_LOCAL[src] ?? src;
