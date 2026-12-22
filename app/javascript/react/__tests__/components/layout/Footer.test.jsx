import React from 'react';
import { render, screen } from '@testing-library/react';
import Footer from '../../../components/layout/Footer';

describe('Footer Component', () => {
    test('renders the primary call to action buttons', () => {
        render(<Footer />);

        expect(screen.getByText('Want to know more? Send us an email')).toBeInTheDocument();
        expect(screen.getAllByText('Join WNB.rb').length).toBeGreaterThan(0);
    });

    test('renders social links with accessible labels', () => {
        render(<Footer />);

        ['Email', 'Mastodon', 'Github', 'LinkedIn'].forEach((label) => {
            expect(screen.getAllByLabelText(label).length).toBeGreaterThan(0);
        });
    });

    test('renders the footer link columns', () => {
        render(<Footer />);

        expect(screen.getByText('Get Involved')).toBeInTheDocument();
        expect(screen.getByText('Community Guidelines')).toBeInTheDocument();
        expect(screen.getByText('Code of Conduct')).toBeInTheDocument();
        expect(screen.getByText('Discord Guidelines')).toBeInTheDocument();
        expect(screen.getByText('Meetups')).toBeInTheDocument();
        expect(screen.getByText('Community Resources')).toBeInTheDocument();
    });

    test('matches snapshot', () => {
        const { container } = render(<Footer />);

        expect(container.firstChild).toMatchSnapshot();
    });
});
