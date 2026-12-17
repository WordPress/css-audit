const getValuesCount = require( '../get-values-count' );

describe( 'getValuesCount', () => {
	it( 'should return an empty array when given an empty list', () => {
		expect( getValuesCount( [] ) ).toEqual( [] );
	} );

	it( 'should count duplicate values and sort descending by frequency', () => {
		const result = getValuesCount( [
			'16px',
			'1rem',
			'16px',
			'2em',
			'16px',
			'1rem',
		] );

		expect( result ).toEqual( [
			{ name: '16px', count: 3 },
			{ name: '1rem', count: 2 },
			{ name: '2em', count: 1 },
		] );
	} );

	it( 'should distinguish values using strict equality', () => {
		const result = getValuesCount( [ '0', 0, '0', '', null ] );

		expect( result ).toEqual( [
			{ name: '0', count: 2 },
			{ name: 0, count: 1 },
			{ name: '', count: 1 },
			{ name: null, count: 1 },
		] );
	} );
} );
