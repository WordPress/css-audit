jest.mock( '../../formats/json', () =>
	jest.fn( ( reports ) => JSON.stringify( reports ) )
);
jest.mock( '../../formats/html', () => jest.fn( () => '<html>report</html>' ) );
jest.mock( '../../formats/cli-table', () =>
	jest.fn( ( reports ) => reports.map( ( r ) => `table:${ r.audit }` ) )
);

const jsonFormat = require( '../../formats/json' );
const htmlFormat = require( '../../formats/html' );
const cliTableFormat = require( '../../formats/cli-table' );
const { formats, formatReport } = require( '../format-report' );

describe( 'formatReport', () => {
	const sampleReports = [
		{ audit: 'colors', results: [] },
		{ audit: 'selectors', results: [] },
	];

	beforeEach( () => {
		jest.clearAllMocks();
	} );

	it( 'should expose the supported formats list', () => {
		expect( formats ).toEqual( [ 'cli-table', 'json' ] );
	} );

	it( 'should dispatch to the json formatter when format is json', () => {
		const output = formatReport( sampleReports, 'json' );

		expect( jsonFormat ).toHaveBeenCalledWith( sampleReports );
		expect( htmlFormat ).not.toHaveBeenCalled();
		expect( cliTableFormat ).not.toHaveBeenCalled();
		expect( output ).toBe( JSON.stringify( sampleReports ) );
	} );

	it( 'should dispatch to the html formatter when format is html', () => {
		const output = formatReport( sampleReports, 'html' );

		expect( htmlFormat ).toHaveBeenCalledWith( sampleReports );
		expect( jsonFormat ).not.toHaveBeenCalled();
		expect( cliTableFormat ).not.toHaveBeenCalled();
		expect( output ).toBe( '<html>report</html>' );
	} );

	it( 'should default to cli-table and join array output with newlines', () => {
		const output = formatReport( sampleReports );

		expect( cliTableFormat ).toHaveBeenCalledWith( sampleReports );
		expect( output ).toBe( 'table:colors\ntable:selectors' );
	} );

	it( 'should fall back to cli-table for unknown format values', () => {
		const output = formatReport( sampleReports, 'unknown' );

		expect( cliTableFormat ).toHaveBeenCalledWith( sampleReports );
		expect( output ).toBe( 'table:colors\ntable:selectors' );
	} );
} );
