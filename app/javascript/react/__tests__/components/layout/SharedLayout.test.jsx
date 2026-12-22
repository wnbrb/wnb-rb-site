import React from 'react';
import { render, screen } from '@testing-library/react';
import SharedLayout from '../../../components/layout/SharedLayout';

jest.mock('../../../components/layout/Header', () => {
    function MockHeader() {
        return <header data-testid="mock-header">Header</header>;
    }
    return MockHeader;
});

jest.mock('../../../components/layout/Footer', () => {
    function MockFooter() {
        return <footer data-testid="mock-footer">Footer</footer>;
    }
    return MockFooter;
});

jest.mock('../../../components/FundraisingBanner', () => {
    function MockFundraisingBanner() {
        return <div data-testid="mock-fundraising-banner">Fundraising</div>;
    }
    return MockFundraisingBanner;
});

describe('SharedLayout Component', () => {
    test('renders header, main content, and footer', () => {
        render(
            <SharedLayout>
                <p>Page content</p>
            </SharedLayout>,
        );

        expect(screen.getByTestId('mock-header')).toBeInTheDocument();
        expect(screen.getByText('Page content').closest('main')).toBeInTheDocument();
        expect(screen.getByTestId('mock-footer')).toBeInTheDocument();
    });

    test('does not render the fundraising banner by default', () => {
        render(<SharedLayout>content</SharedLayout>);

        expect(screen.queryByTestId('mock-fundraising-banner')).not.toBeInTheDocument();
    });

    test('renders the fundraising banner when requested', () => {
        render(<SharedLayout showFundraisingBanner>content</SharedLayout>);

        expect(screen.getByTestId('mock-fundraising-banner')).toBeInTheDocument();
    });

    test('matches snapshot', () => {
        const { container } = render(
            <SharedLayout showFundraisingBanner>
                <p>Page content</p>
            </SharedLayout>,
        );

        expect(container.firstChild).toMatchSnapshot();
    });
});
