const audit = require( '../audits/typography' );

const TYPOGRAPHY_PROPERTIES = [
	'font-family',
	'font-size',
	'font-style',
	'font-weight',
	'line-height',
	'letter-spacing',
	'text-align',
	'text-decoration',
	'text-indent',
	'text-overflow',
	'text-shadow',
	'text-transform',
	'white-space',
	'word-break',
];

function findPropertyMetric( results, property, id ) {
	const suffix = `for ${ property }`;
	return results.find(
		( entry ) => entry.id === id && entry.label.endsWith( suffix )
	);
}

describe( 'Audit: Typography', () => {
	it( 'should return zero counts across all typography properties when empty', () => {
		const report = audit();

		expect( report.audit ).toBe( 'typography' );
		expect( report.name ).toBe( 'Typography' );
		expect( report.results ).toHaveLength(
			TYPOGRAPHY_PROPERTIES.length * 4
		);

		TYPOGRAPHY_PROPERTIES.forEach( ( property ) => {
			expect(
				findPropertyMetric( report.results, property, 'count' ).value
			).toBe( 0 );
			expect(
				findPropertyMetric( report.results, property, 'count-unique' )
					.value
			).toBe( 0 );
		} );
	} );

	it( 'should ignore non-typography CSS properties', () => {
		const files = [
			{
				name: 'a.css',
				content: `body { color: #111; padding: 12px; display: block; }`,
			},
		];

		const { results } = audit( files );

		TYPOGRAPHY_PROPERTIES.forEach( ( property ) => {
			expect(
				findPropertyMetric( results, property, 'count' ).value
			).toBe( 0 );
		} );
	} );

	it( 'should audit all 14 typography properties and aggregate across files', () => {
		const files = [
			{
				name: 'a.css',
				content: `
					body {
						font-family: sans-serif;
						font-size: 16px;
						font-style: italic;
						font-weight: 700;
						line-height: 1.5;
						letter-spacing: 0.02em;
						text-align: left;
					}
				`,
			},
			{
				name: 'b.css',
				content: `
					h1 {
						font-size: 16px;
						text-decoration: underline;
						text-indent: 1rem;
						text-overflow: ellipsis;
						text-shadow: 0 1px 2px #000;
						text-transform: uppercase;
						white-space: nowrap;
						word-break: break-word;
					}
					h2 {
						font-size: 24px;
					}
				`,
			},
		];

		const { results } = audit( files );

		TYPOGRAPHY_PROPERTIES.forEach( ( property ) => {
			const expectedCount = 'font-size' === property ? 3 : 1;
			expect(
				findPropertyMetric( results, property, 'count' ).value
			).toBe( expectedCount );
		} );

		expect(
			findPropertyMetric( results, 'font-size', 'count-unique' ).value
		).toBe( 2 );
		expect(
			findPropertyMetric( results, 'font-size', 'top-10-values' ).value
		).toEqual( [
			{ name: '16px', count: 2 },
			{ name: '24px', count: 1 },
		] );
	} );

	it( 'should slice top and bottom 10 values when more than 10 unique values exist', () => {
		const css = [
			'.common { font-size: 16px; }',
			'.common-2 { font-size: 16px; }',
			...Array.from(
				{ length: 11 },
				( _, idx ) => `.fs-${ idx } { font-size: ${ idx + 10 }px; }`
			),
		].join( '\n' );
		const files = [ { name: 'a.css', content: css } ];

		const { results } = audit( files );

		expect(
			findPropertyMetric( results, 'font-size', 'count' ).value
		).toBe( 13 );
		expect(
			findPropertyMetric( results, 'font-size', 'count-unique' ).value
		).toBe( 11 );

		const topValues = findPropertyMetric(
			results,
			'font-size',
			'top-10-values'
		).value;
		const bottomValues = findPropertyMetric(
			results,
			'font-size',
			'bottom-10-values'
		).value;

		expect( topValues ).toHaveLength( 10 );
		expect( topValues[ 0 ] ).toEqual( { name: '16px', count: 3 } );
		expect( bottomValues ).toHaveLength( 10 );
		expect( bottomValues[ 9 ] ).toEqual( { name: '10px', count: 1 } );
		expect( bottomValues.some( ( { name } ) => '16px' === name ) ).toBe(
			false
		);
	} );
} );
