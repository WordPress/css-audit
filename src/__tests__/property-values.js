const audit = require( '../audits/property-values' );

describe( 'Audit: Property Values', () => {
	it( 'should return nothing if no properties are set', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }`,
			},
		];
		const { results } = audit( files );
		expect( results ).toHaveLength( 0 );
	} );

	it( 'should return nothing if the requested property is not used', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }`,
			},
		];
		const { results } = audit( files, [ 'padding' ] );
		const { value } = results.find( ( { id } ) => 'count' === id );
		expect( value ).toBe( 0 );
	} );

	it( 'should count number of properties', () => {
		const files = [
			{
				name: 'a.css',
				content: `.box { padding: 10px; }
				.box-small { padding: 5px; }`,
			},
			{
				name: 'b.css',
				content: `.spacy-box { padding: 20px; }
				.spacy-box-small { padding: 10px; }`,
			},
		];
		const { results } = audit( files, [ 'padding' ] );
		const { value: count } = results.find( ( { id } ) => 'count' === id );
		expect( count ).toBe( 4 );

		const { value: unique } = results.find(
			( { id } ) => 'count-unique' === id
		);
		expect( unique ).toBe( 3 );

		const { value: topValues } = results.find(
			( { id } ) => 'top-10-values' === id
		);
		expect( topValues[ 0 ].count ).toBe( 2 );
		expect( topValues[ 0 ].name ).toBe( '10px' );
	} );

	it( 'should return top/bottom 10 by default and all values when all is true', () => {
		const css = Array.from(
			{ length: 12 },
			( _, idx ) => `.p${ idx } { padding: ${ idx + 1 }px; }`
		).join( '\n' );
		const files = [ { name: 'a.css', content: css } ];

		const defaultResults = audit( files, [ 'padding' ] ).results;
		expect(
			defaultResults.find( ( { id } ) => 'top-10-values' === id ).value
		).toHaveLength( 10 );
		expect(
			defaultResults.find( ( { id } ) => 'bottom-10-values' === id ).value
		).toHaveLength( 10 );

		const allResults = audit( files, [ 'padding' ], { all: true } ).results;
		expect(
			allResults.find( ( { id } ) => 'top-10-values' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'bottom-10-values' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'all-values' === id ).value
		).toHaveLength( 12 );
	} );
} );
