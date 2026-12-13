import { config as baseConfig } from './wdio.conf.js';

const base = baseConfig.capabilities[ 0 ];
const useLocalTunnel = [ 'localhost', '127.0.0.1' ].includes( new URL( process.env.MW_SERVER ).hostname );

function routeApiRequests( publicServer, apiServer ) {
	const fetchPublic = globalThis.fetch;
	globalThis.fetch = ( input, init ) => {
		const url = String( input );
		return fetchPublic( url.startsWith( publicServer ) ? apiServer + url.slice( publicServer.length ) : input, init );
	};
}

export const config = {
	...baseConfig,
	before: async function ( capabilities, specs, browser ) {
		if ( process.env.MW_API_SERVER ) {
			routeApiRequests( process.env.MW_SERVER, process.env.MW_API_SERVER );
		}
		await baseConfig.before( capabilities, specs, browser );
	},
	user: process.env.BROWSERSTACK_USERNAME,
	key: process.env.BROWSERSTACK_ACCESS_KEY,
	hostname: 'hub.browserstack.com',
	services: [
		[ 'browserstack', {
			browserstackLocal: useLocalTunnel,
			...( useLocalTunnel && {
				opts: {
					localIdentifier: 'mediawiki-testing-2'
				}
			} ),
			testObservability: true,
			testObservabilityOptions: {
				projectName: 'mediawiki-testing-2',
				buildName: 'mediawiki-testing-2'
			}
		} ]
	],
	maxInstances: 1,
	// Every command crosses the Local tunnel to a remote browser, so a test takes longer than locally, and the hub at
	// times times out opening or closing a session: more time per test and request, and one more try for a spec.
	mochaOpts: { ...baseConfig.mochaOpts, timeout: 180000 },
	connectionRetryTimeout: 300000,
	connectionRetryCount: 5,
	specFileRetries: 1,
	useBrowserHeadless: false,
	capabilities: [ {
		'mw:user': base[ 'mw:user' ],
		'mw:pwd': base[ 'mw:pwd' ],
		'mw:screenshotPath': base[ 'mw:screenshotPath' ],
		'mw:width': base[ 'mw:width' ],
		'mw:height': base[ 'mw:height' ],
		browserName: 'chrome',
		'wdio:enforceWebDriverClassic': true,
		'bstack:options': {
			os: 'OS X',
			osVersion: 'Sequoia',
			browserVersion: 'latest',
			projectName: 'mediawiki-testing-2',
			buildName: 'mediawiki-testing-2',
			local: useLocalTunnel,
			...( useLocalTunnel && { localIdentifier: 'mediawiki-testing-2' } )
		}
	} ]
};
