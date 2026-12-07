import * as Util from 'wdio-mediawiki/Util.js';

export async function waitForMediaWiki() {
	await browser.waitUntil(
		() => browser.execute( () => document.readyState === 'complete' &&
			typeof window.mw !== 'undefined' && typeof window.mw.loader !== 'undefined' ),
		{ timeout: 30000, timeoutMsg: 'MediaWiki JavaScript (mw.loader) never became available' }
	);
}

export async function waitForModuleState( moduleName, moduleStatus = 'ready', timeout = 5000 ) {
	await waitForMediaWiki();
	await Util.waitForModuleState( moduleName, moduleStatus, timeout );
}

export async function isTargetNotWikitext( target ) {
	await waitForMediaWiki();
	return Util.isTargetNotWikitext( target );
}
