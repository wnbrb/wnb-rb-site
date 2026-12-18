import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import Header from '../../../components/layout/Header';

describe('Header Component', () => {
    beforeEach(() => {
        window.scrollTo = jest.fn();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllTimers();
        jest.useRealTimers();
    });

    test('renders the main navigation links', () => {
        render(<Header />);

        [
            'About Us',
            'Events',
            'Our Community',
            'Resources',
            'Donate',
            'Support us',
            'Join',
        ].forEach((label) => {
            expect(screen.getByText(label, { selector: 'nav a' })).toBeInTheDocument();
        });
    });

    test('toggles the mobile menu when the hamburger is clicked', () => {
        const { container } = render(<Header />);
        const hamburger = screen.getByRole('button', { name: 'Menu' });

        expect(hamburger).not.toHaveClass('is-mobile-menu-open');

        fireEvent.click(hamburger);
        expect(hamburger).toHaveClass('is-mobile-menu-open');
        expect(container.querySelector('nav')).toHaveClass('is-mobile-menu-open');

        fireEvent.click(hamburger);
        expect(hamburger).not.toHaveClass('is-mobile-menu-open');
    });

    test('shows a warning notice before following an external link', () => {
        render(<Header />);
        const donateLink = screen.getByText('Donate', { selector: 'nav a' });

        const notPrevented = fireEvent.click(donateLink);

        expect(notPrevented).toBe(false);
        expect(
            screen.getByText("You're leaving this site to go to our donation account."),
        ).toBeInTheDocument();
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    });

    test('dismisses the external link notice when closed', () => {
        render(<Header />);
        fireEvent.click(screen.getByText('Donate', { selector: 'nav a' }));

        fireEvent.click(screen.getByRole('button', { name: 'Dismiss this message' }));

        expect(
            screen.queryByText("You're leaving this site to go to our donation account."),
        ).not.toBeInTheDocument();
    });
});
