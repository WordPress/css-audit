const audit = require( '../audits/media-queries' );

describe( 'Audit: Media Queries', () => {
	it( 'should return nothing when no media queries are used', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find( ( { id } ) => 'count' === id );
		expect( value ).toBe( 0 );
	} );

	it( 'should count the number of media queries', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }
				@media (max-width:30rem) { body { font-size: 2em; } }`,
			},
		];
		const { results } = audit( files );
		const { value } = results.find( ( { id } ) => 'count' === id );
		expect( value ).toBe( 1 );
	} );

	it( 'should count multiple media queries', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }
				@media (max-width: 30rem) { body { font-size: 2em; } }
				@media screen and (max-width: 20rem) { body { font-size: 1.5em; } }
				@media (max-width: 20rem) { body { font-size: 1.5em; } }`,
			},
			{
				name: 'b.css',
				content: `body { font-size: 1em; line-height: 1.6; }
				@media (max-width: 15rem) { body { font-size: 2em; } }
				@media (max-width: 20rem) { body { font-size: 1.5em; } }`,
			},
		];
		const { results } = audit( files );
		const { value: count } = results.find( ( { id } ) => 'count' === id );
		expect( count ).toBe( 5 );
	} );

	it( 'should track different sizes in media queries', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { font-size: 1em; line-height: 1.6; }
				@media (max-width: 30rem) { body { font-size: 2em; } }
				@media screen and (max-width: 20rem) { body { font-size: 1.5em; } }
				@media (max-width: 20rem) { body { font-size: 1.5em; } }`,
			},
			{
				name: 'b.css',
				content: `body { font-size: 1em; line-height: 1.6; }
				@media (max-width: 15rem) { body { font-size: 2em; } }
				@media (max-width: 20rem) { body { font-size: 1.5em; } }`,
			},
		];
		const { results } = audit( files );
		const { value: uniqueQueries } = results.find(
			( { id } ) => 'count-unique-queries' === id
		);
		expect( uniqueQueries ).toBe( 4 );

		const { value: topQueries } = results.find(
			( { id } ) => 'top-10-queries' === id
		);
		expect( topQueries[ 0 ].count ).toBe( 2 );
		expect( topQueries[ 0 ].name ).toBe( '(max-width:20rem)' );

		const { value: topSizes } = results.find(
			( { id } ) => 'top-10-sizes' === id
		);
		expect( topSizes[ 0 ].count ).toBe( 3 );
		expect( topSizes[ 0 ].name ).toBe( '20rem' );
	} );

	it( 'should return top/bottom 10 by default and all queries and sizes when all is true', () => {
		const css = Array.from(
			{ length: 12 },
			( _, idx ) =>
				`@media (min-width: ${ idx + 1 }00px) { body { color: red; } }`
		).join( '\n' );
		const files = [ { name: 'a.css', content: css } ];

		const defaultResults = audit( files ).results;
		expect(
			defaultResults.find( ( { id } ) => 'top-10-queries' === id ).value
		).toHaveLength( 10 );
		expect(
			defaultResults.find( ( { id } ) => 'top-10-sizes' === id ).value
		).toHaveLength( 10 );
		expect(
			defaultResults.find( ( { id } ) => 'bottom-10-sizes' === id ).value
		).toHaveLength( 10 );

		const allResults = audit( files, { all: true } ).results;
		expect(
			allResults.find( ( { id } ) => 'top-10-queries' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'top-10-sizes' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'bottom-10-sizes' === id )
		).toBeUndefined();
		expect(
			allResults.find( ( { id } ) => 'all-queries' === id ).value
		).toHaveLength( 12 );
		expect(
			allResults.find( ( { id } ) => 'all-sizes' === id ).value
		).toHaveLength( 12 );
	} );
} );
