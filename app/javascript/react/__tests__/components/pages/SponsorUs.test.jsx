import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import SponsorUs from '../../../components/pages/SponsorUs';

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

describe('SponsorUs Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    test('renders the sponsorship tiers', () => {
        renderWithHelmet(<SponsorUs />);

        expect(screen.getByRole('heading', { name: 'Sponsor us' })).toBeInTheDocument();
        expect(screen.getByText('Opal Sponsorship')).toBeInTheDocument();
        expect(screen.getByText('Sapphire Sponsorship')).toBeInTheDocument();
        expect(screen.getByText('Emerald Sponsorship')).toBeInTheDocument();
        expect(screen.getByText('Most popular')).toBeInTheDocument();
    });

    test('renders the tier prices', () => {
        renderWithHelmet(<SponsorUs />);

        expect(screen.getByText('$1,000')).toBeInTheDocument();
        expect(screen.getByText('$2,500')).toBeInTheDocument();
        expect(screen.getByText('$5,000')).toBeInTheDocument();
    });

    test('renders a subscribe button per tier and a donate option', () => {
        renderWithHelmet(<SponsorUs />);

        expect(screen.getAllByRole('button', { name: 'Subscribe' })).toHaveLength(3);
        expect(screen.getByRole('button', { name: 'Donate' })).toBeInTheDocument();
    });

    test('matches snapshot', () => {
        const { container } = renderWithHelmet(<SponsorUs />);

        expect(container.firstChild).toMatchSnapshot();
    });
});
