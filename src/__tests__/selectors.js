const audit = require( '../audits/selectors' );

describe( 'Audit: Selectors', () => {
	it( 'should count the number of selectors used', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { color: white; }
				p#test { color: white; }
				div { color: white; }
				.class { color: white; }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find( ( { id } ) => 'count' === id );
		expect( value ).toBe( 4 );
	} );

	it( 'should count the number of selectors that contain IDs', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { color: white; }
				p#test { color: white; }
				div { color: white; }
				.class { color: white; }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find( ( { id } ) => 'count-with-ids' === id );
		expect( value ).toBe( 1 );
	} );

	it( 'should calculate and sort based on selector specificity', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { color: white; }
				p#test { color: white; }
				div { color: white; }
				span, .class { color: white; }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find(
			( { id } ) => 'top-10-selectors' === id
		);
		expect( value[ 0 ].selector ).toBe( 'p#test' );
		expect( value[ 0 ].sum ).toBe( 101 );
		expect( value[ 1 ].selector ).toBe( '.class' );
		expect( value[ 1 ].sum ).toBe( 10 );
	} );

	it( 'should not double-count :not selectors', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { color: white; }
				p:not(.class) { color: white; }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find( ( { id } ) => 'count' === id );
		expect( value ).toBe( 2 );
	} );

	it( 'should handle modern CSS', () => {
		expect( () => {
			audit( [
				{
					name: 'a.css',
					content: `h1, h2 { color: green; }
					div:not([hidden]) { color: black; }
					body :is(h1, h2) { color: red; }
					body :where(h1, h2) { color: orange; }`,
				},
			] );
		} ).not.toThrow( SyntaxError );
	} );

	it( 'should return top 10 by default and all selectors when all is true', () => {
		const css = Array.from(
			{ length: 12 },
			( _, idx ) => `.s-${ idx } { color: white; }`
		).join( '\n' );
		const files = [ { name: 'a.css', content: css } ];

		const defaultResults = audit( files ).results;
		expect(
			defaultResults.find( ( { id } ) => 'top-10-selectors' === id ).value
		).toHaveLength( 10 );
		expect(
			defaultResults.find( ( { id } ) => 'bottom-10-selectors' === id )
				.value
		).toHaveLength( 10 );

		const allResults = audit( files, { all: true } ).results;
		expect(
			allResults.find( ( { id } ) => 'top-10-selectors' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'bottom-10-selectors' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'all-selectors' === id ).value
		).toHaveLength( 12 );
	} );
} );
