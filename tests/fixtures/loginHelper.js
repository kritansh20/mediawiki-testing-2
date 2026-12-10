import LoginPage from 'wdio-mediawiki/LoginPage.js';

/**
 * Enhanced login with retry logic for admin login
 */
export async function loginAdminWithRetry( maxRetries = 3 ) {
	for ( let attempt = 1; attempt <= maxRetries; attempt++ ) {
		try {
			await LoginPage.loginAdmin();
			// Verify we're logged in by checking for admin-specific elements
			await browser.waitUntil(
				async () => {
					const url = await browser.getUrl();
					return !url.includes( 'Special:UserLogin' );
				},
				{ timeout: 5000 }
			);
			return; // Success
		} catch ( error ) {
			if ( attempt === maxRetries ) {
				throw error; // Re-throw on last attempt
			}
			// Wait before retrying
			await browser.pause( 1000 );
		}
	}
}
