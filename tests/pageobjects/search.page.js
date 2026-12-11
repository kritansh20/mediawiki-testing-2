import Page from 'wdio-mediawiki/Page.js';
import { waitForModuleState } from '../mediawiki.js';

class SearchPage extends Page {
	get heading() {
		return $( '#firstHeading' );
	}

	get headerSearchInput() {
		return $( '#p-search input[name="search"]' );
	}

	get headerSuggestionTitles() {
		return $$( '#p-search .cdx-typeahead-search__menu li.cdx-menu-item[title] .cdx-menu-item__text__label' );
	}

	get firstHeaderSuggestionTitle() {
		return $( '#p-search .cdx-typeahead-search__menu li.cdx-menu-item[title] .cdx-menu-item__text__label' );
	}

	get searchInput() {
		return $( '#searchText input' );
	}

	get searchButton() {
		return $( '#mw-search-top-table button[type="submit"]' );
	}

	get noResultsMessage() {
		return $( '.mw-search-nonefound' );
	}

	resultLink( title ) {
		return $( `.mw-search-results .mw-search-result-heading a[title="${ title }"]` );
	}

	resultHighlight( title ) {
		// Find the search result containing the title link, then find the highlight within it
		// Use XPath to handle special characters in the title attribute
		return $( `//div[contains(@class, 'mw-search-result')]//a[contains(@title, '${ title.split( "'" ).join( "\\'" ) }')]/../../..//span[contains(@class, 'searchmatch')]` );
	}

	get selectNoNamespaces() {
		return $( '#mw-search-togglenone' );
	}

	namespaceCheckbox( namespaceId ) {
		return $( `#mw-search-ns${ namespaceId }` );
	}

	async open( query = {} ) {
		await super.openTitle( 'Special:Search', query );
	}

	async search( term ) {
		await this.open();
		await waitForModuleState( 'mediawiki.special.search' );
		await this.searchInput.setValue( term );
		await this.submitAndWaitFor( ( params ) => params.get( 'search' ) === term );
	}

	async submitAndWaitFor( isResultUrl ) {
		await this.searchButton.click();
		await browser.waitUntil(
			async () => isResultUrl( new URL( await browser.getUrl() ).searchParams ),
			{ timeout: 30000, timeoutMsg: 'search results never loaded' }
		);
	}

	async searchInNamespace( term, namespaceId ) {
		await this.open( { search: term, fulltext: 1, profile: 'advanced' } );
		await waitForModuleState( 'mediawiki.special.search' );
		await this.selectNoNamespaces.click();
		await browser.waitUntil( async () => !( await this.namespaceCheckbox( 0 ).isSelected() ) );
		await this.namespaceCheckbox( namespaceId ).click();
		await this.submitAndWaitFor( ( params ) => params.get( `ns${ namespaceId }` ) === '1' );
	}

	async typeInHeaderSearch( text ) {
		await super.openTitle( 'Special:BlankPage' );
		await this.headerSearchInput.click();
		await waitForModuleState( 'skins.vector.search' );
		await this.headerSearchInput.setValue( text );
	}

	async goFromHeaderSearch( title ) {
		await this.typeInHeaderSearch( title );
		await browser.keys( 'Enter' );
	}
}

export default new SearchPage();
