import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import About from '../../../components/pages/About';

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

jest.mock('../../../components/about/OurStorySection', () => {
    function MockSection() {
        return <div className="mock-our-story" />;
    }
    return MockSection;
});

jest.mock('../../../components/about/CommunityLedSection', () => {
    function MockSection() {
        return <div className="mock-community-led" />;
    }
    return MockSection;
});

jest.mock('../../../components/about/BuildingForTheLongTermSection', () => {
    function MockSection() {
        return <div className="mock-building-long-term" />;
    }
    return MockSection;
});

jest.mock('../../../components/about/BeyondTheNumbersSection', () => {
    function MockSection() {
        return <div className="mock-beyond-numbers" />;
    }
    return MockSection;
});

jest.mock('../../../components/about/ComeBePartOfItSection', () => {
    function MockSection() {
        return <div className="mock-come-be-part" />;
    }
    return MockSection;
});

describe('About Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    test('renders the page headings', () => {
        renderWithHelmet(<About />);

        expect(screen.getByRole('heading', { name: 'About WNB.rb' })).toBeInTheDocument();
        expect(screen.getByText('It started with a DM')).toBeInTheDocument();
        expect(screen.getByText('Community-led, always')).toBeInTheDocument();
        expect(screen.getByText('Building for the long term')).toBeInTheDocument();
        expect(screen.getByText('Come be part of it')).toBeInTheDocument();
    });

    test('renders the stats', () => {
        renderWithHelmet(<About />);

        expect(screen.getByText('2021')).toBeInTheDocument();
        expect(screen.getByText('2025')).toBeInTheDocument();
        expect(screen.getByText('550')).toBeInTheDocument();
        expect(screen.getByText('15')).toBeInTheDocument();
    });

    test('renders the call to action links', () => {
        renderWithHelmet(<About />);

        expect(screen.getByRole('link', { name: 'Join WNB.rb' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Explore our community' })).toBeInTheDocument();
    });

    test('matches snapshot', () => {
        const { container } = renderWithHelmet(<About />);

        expect(container.firstChild).toMatchSnapshot();
    });
});
