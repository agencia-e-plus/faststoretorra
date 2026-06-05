import type { CodePlayerProps } from './code-player.types';

export const CODE_PLAYER_MOCK: CodePlayerProps = {
	items: [
		{
			name: 'Smart banner',
			htmlId: 'smart-banner',
			type: 'js',
			active: true,
			content:
				'!function(e,n,t,s,a,c,r,o,p){e.AppsFlyerSdkObject="AF",e.AF=e.AF||function(){(e.AF.q=e.AF.q||[]).push([Date.now()].concat(Array.prototype.slice.call(arguments)))},e.AF.id=e.AF.id||r,e.AF.plugins={},o=n.createElement(t),p=n.getElementsByTagName(t)[0],o.async=1,o.src="https://websdk.appsflyer.com?"+(c.length>0?"st="+c.split(",").sort().join(",")+"&":"")+(r.length>0?"af_id="+r:""),p.parentNode.insertBefore(o,p)}(window,document,"script",0,"AF","banners",{banners:{key:"badf34f2-ed16-4ac2-9d1f-955a23dcb861"}}),AF("banners","showBanner");',
		},
		{
			name: 'Konfidency',
			htmlId: 'konfidency',
			type: 'js',
			active: true,
			src: '//reviews.konfidency.com.br/lojastorra/loader.js',
		},
		{
			name: 'Sizebay',
			htmlId: 'sizebay-vfr-v4',
			type: 'js',
			active: true,
			src: '//static.sizebay.technology/2853/prescript.js',
		},
		{
			name: 'Google Tag Manager',
			htmlId: 'google-tag-manager',
			type: 'js',
			active: true,
			content:
				"<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','GTM-PGVW3R29');</script>",
		},
	],
};
