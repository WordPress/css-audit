const getRankedResults = require( '../ranked-results' );

describe( 'getRankedResults', () => {
	const items = Array.from( { length: 12 }, ( _, idx ) => ( {
		name: `item-${ idx }`,
		count: 12 - idx,
	} ) );
	const allEntry = { id: 'all-items', label: 'All items' };
	const topEntry = { id: 'top-10-items', label: 'Top 10 items' };
	const bottomEntry = { id: 'bottom-10-items', label: 'Bottom 10 items' };

	it( 'should slice top and bottom 10 items by default', () => {
		const results = getRankedResults( items, {
			allEntry,
			topEntry,
			bottomEntry,
		} );

		expect( results ).toHaveLength( 2 );
		expect( results[ 0 ].id ).toBe( 'top-10-items' );
		expect( results[ 0 ].value ).toHaveLength( 10 );
		expect( results[ 0 ].value[ 0 ].name ).toBe( 'item-0' );
		expect( results[ 1 ].id ).toBe( 'bottom-10-items' );
		expect( results[ 1 ].value ).toHaveLength( 10 );
		expect( results[ 1 ].value[ 0 ].name ).toBe( 'item-11' );
	} );

	it( 'should omit bottom entry when not provided', () => {
		const results = getRankedResults( items, { allEntry, topEntry } );

		expect( results ).toHaveLength( 1 );
		expect( results[ 0 ].id ).toBe( 'top-10-items' );
		expect( results[ 0 ].value ).toHaveLength( 10 );
	} );

	it( 'should return all items in a single entry when all is true', () => {
		const results = getRankedResults( items, {
			all: true,
			allEntry,
			topEntry,
			bottomEntry,
		} );

		expect( results ).toEqual( [
			{
				id: 'all-items',
				label: 'All items',
				value: items,
			},
		] );
	} );
} );
