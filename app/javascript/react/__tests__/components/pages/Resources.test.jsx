import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Resources from '../../../components/pages/Resources';
import { getResources } from '../../../datasources';

jest.mock('../../../datasources', () => ({
    getResources: jest.fn(),
    submitResource: jest.fn(),
}));

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

const resource = {
    id: 1,
    category: 'article',
    title: 'Test Article',
    url: 'https://example.com/article',
    description: 'A useful article.',
    submitted_by: 'Jane',
};

describe('Resources Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    beforeEach(() => {
        getResources.mockResolvedValue([resource]);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders the header and category filters', async () => {
        renderWithHelmet(<Resources />);

        expect(
            screen.getByText('Community-suggested articles, books, podcasts and more.'),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Suggest a Resource' })).toBeInTheDocument();

        await screen.findByText('Test Article');

        ['All', 'Articles', 'Books', 'Podcasts', 'Videos', 'Talks'].forEach((label) => {
            expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
        });
    });

    test('renders the fetched resources', async () => {
        renderWithHelmet(<Resources />);

        expect(await screen.findByText('Test Article')).toBeInTheDocument();
        expect(screen.getByText('A useful article.')).toBeInTheDocument();
        expect(screen.getByText('Suggested by Jane')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Test Article' })).toHaveAttribute(
            'href',
            'https://example.com/article',
        );
    });

    test('opens the suggest form in a modal', async () => {
        renderWithHelmet(<Resources />);

        await screen.findByText('Test Article');

        fireEvent.click(screen.getByRole('button', { name: 'Suggest a Resource' }));

        const dialog = screen.getByRole('dialog');
        expect(
            within(dialog).getByRole('heading', { name: 'Suggest a Resource' }),
        ).toBeInTheDocument();
        expect(within(dialog).getByLabelText('Title *')).toBeInTheDocument();
    });

    test('matches snapshot after loading', async () => {
        const { container } = renderWithHelmet(<Resources />);

        await screen.findByText('Test Article');

        expect(container.firstChild).toMatchSnapshot();
    });
});
