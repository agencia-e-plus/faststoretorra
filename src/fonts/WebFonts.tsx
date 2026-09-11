/* eslint-disable @next/next/no-page-custom-font */

/** Mesmo viewport do site atual (Deco). Sem `initial-scale=1` o Safari iOS infla o texto. */
const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1.0';

function WebFonts() {
	return (
		<>
			<meta name="viewport" content={VIEWPORT_CONTENT} />
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){var c='${VIEWPORT_CONTENT}';function sync(){document.querySelectorAll('meta[name="viewport"]').forEach(function(m){if(m.getAttribute('content')!==c)m.setAttribute('content',c);});}sync();var o=new MutationObserver(sync);o.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['content']});setTimeout(function(){o.disconnect();},3000);})();`,
				}}
			/>
			<link rel="preconnect" href="https://decoims.com" crossOrigin="" />
			<link rel="dns-prefetch" href="https://decoims.com" />
			<link
				rel="stylesheet"
				href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap"
			/>
		</>
	);
}

export default WebFonts;
