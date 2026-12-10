try {
	process.loadEnvFile();
} catch {}

if ( process.platform === 'darwin' ) {
	delete process.env.CI;
}
