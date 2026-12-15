jest.mock( '../formats/html', () => ( reports ) => JSON.stringify( reports ) );

const { runAudits } = require( '../run' );
const { getConfig } = require( '../utils/cli' );

describe( 'Run the audits', () => {
	const originalArgv = process.argv;

	afterEach( () => {
		process.argv = originalArgv;
	} );

	it( 'should output the JSON format from a configuration object', () => {
		const configSrc = getConfig( process.env.NODE_ENV );

		const result = runAudits( [
			{
				name: 'a.css',
				content: `body { font-size: 1em !important; line-height: 1.6; }`,
			},
		] );

		configSrc.audits.forEach( ( audit ) => {
			if ( Array.isArray( audit ) ) {
				audit[ 1 ].split( ',' ).forEach( ( property ) => {
					expect( result ).toContain( property );
				} );
			} else {
				expect( result ).toContain( audit );
			}
		} );
	} );

	it( 'should return all counts in JSON format and limit to 10 for CLI table format', () => {
		const colorNames = [
			'red',
			'blue',
			'green',
			'yellow',
			'orange',
			'purple',
			'pink',
			'brown',
			'black',
			'white',
			'gray',
			'cyan',
		];
		const css = colorNames
			.map(
				( color, idx ) =>
					`@media (min-width: ${
						idx + 1
					}00px) { .item-${ idx } { color: ${ color }; font-size: ${
						idx + 10
					}px; padding-${ idx }: ${ idx }px !important; } }`
			)
			.join( '\n' );
		const files = [ { name: 'a.css', content: css } ];

		const jsonReports = JSON.parse( runAudits( files ) );
		const findReport = ( auditName ) =>
			jsonReports.find( ( r ) => auditName === r.audit );

		expect(
			findReport( 'colors' ).results.find(
				( { id } ) => 'all-color-counts' === id
			).value
		).toHaveLength( 12 );
		expect(
			findReport( 'important' ).results.find(
				( { id } ) => 'all-properties' === id
			).value
		).toHaveLength( 12 );
		expect(
			findReport( 'selectors' ).results.find(
				( { id } ) => 'all-selectors' === id
			).value
		).toHaveLength( 12 );
		expect(
			findReport( 'media-queries' ).results.find(
				( { id } ) => 'all-queries' === id
			).value
		).toHaveLength( 12 );
		expect(
			findReport( 'media-queries' ).results.find(
				( { id } ) => 'all-sizes' === id
			).value
		).toHaveLength( 12 );
		expect(
			findReport( 'property-values' ).results.find(
				( { id } ) => 'all-values' === id
			).value
		).toHaveLength( 12 );

		process.argv = [ '', '', '--format=json', '--typography' ];
		const typoReports = JSON.parse( runAudits( files ) );
		expect(
			typoReports
				.find( ( r ) => 'typography' === r.audit )
				.results.find(
					( { id, label } ) =>
						'all-values' === id &&
						'All values for font-size' === label
				).value
		).toHaveLength( 12 );

		process.argv = [
			'',
			'',
			'--format=html',
			'--filename=test',
			'--colors',
		];
		const htmlReports = JSON.parse( runAudits( files ) );
		expect(
			htmlReports[ 0 ].results.find(
				( { id } ) => 'top-10-colors' === id
			).value
		).toHaveLength( 10 );
		expect(
			htmlReports[ 0 ].results.find(
				( { id } ) => 'bottom-10-colors' === id
			).value
		).toHaveLength( 10 );
	} );
} );
