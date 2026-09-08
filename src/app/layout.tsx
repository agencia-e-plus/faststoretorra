import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { PropsWithChildren } from 'react';
import Providers from './providers';
import '../../tailwind.css';

const lato = localFont({
	src: [
		{
			path: '../../public/fonts/lato/lato-normal-300-latin.woff2',
			weight: '300',
			style: 'normal',
		},
		{
			path: '../../public/fonts/lato/lato-normal-400-latin.woff2',
			weight: '400',
			style: 'normal',
		},
		{
			path: '../../public/fonts/lato/lato-normal-700-latin.woff2',
			weight: '700',
			style: 'normal',
		},
		{
			path: '../../public/fonts/lato/lato-normal-900-latin.woff2',
			weight: '900',
			style: 'normal',
		},
		{
			path: '../../public/fonts/lato/lato-italic-300-latin.woff2',
			weight: '300',
			style: 'italic',
		},
		{
			path: '../../public/fonts/lato/lato-italic-400-latin.woff2',
			weight: '400',
			style: 'italic',
		},
		{
			path: '../../public/fonts/lato/lato-italic-700-latin.woff2',
			weight: '700',
			style: 'italic',
		},
		{
			path: '../../public/fonts/lato/lato-italic-900-latin.woff2',
			weight: '900',
			style: 'italic',
		},
	],
	variable: '--font-lato',
	display: 'swap',
	preload: false,
	fallback: ['Arial', 'sans-serif'],
});

export const revalidate = 600;

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
};

export const metadata: Metadata = {
	title: 'Lojas Torra',
	description: 'Moda casual, preço baixo e muita versatilidade.',
};

export default function RootLayout({ children }: PropsWithChildren) {
	return (
		<html lang="pt-BR" className={lato.variable}>
			<body className="[&_#dtbot-iframe]:!invisible [&_#dtbot-iframe]:!fixed [&_#dtbot-iframe]:!top-auto [&_#dtbot-iframe]:!right-0 [&_#dtbot-iframe]:!bottom-0 [&_#dtbot-iframe]:!left-auto [&_#dtbot-iframe]:!opacity-0 [&_#dtbot-iframe]:!transition-all [&_#dtbot-iframe]:!duration-300 [&_#dtbot-iframe.shown:not([style*='opacity:_0'])]:!visible [&_#dtbot-iframe.shown:not([style*='opacity:_0'])]:!opacity-100">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
