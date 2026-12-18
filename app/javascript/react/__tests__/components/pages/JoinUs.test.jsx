import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import JoinUs from '../../../components/pages/JoinUs';

jest.mock('../../../datasources', () => ({
    submitLeadForm: jest.fn(),
}));

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

describe('JoinUs Component', () => {
    const renderJoinUs = async () => {
        const result = render(
            <HelmetProvider>
                <JoinUs />
            </HelmetProvider>,
        );

        // Formik validates on mount, which disables the submit button while the
        // form is invalid. Waiting avoids act warnings from the async validation.
        await waitFor(() => expect(screen.getByDisplayValue('Submit')).toBeDisabled());

        return result;
    };

    test('renders the join form', async () => {
        await renderJoinUs();

        expect(screen.getByRole('heading', { name: 'Join' })).toBeInTheDocument();
        expect(screen.getByLabelText('What is your name?')).toBeInTheDocument();
        expect(screen.getByLabelText('What is your email?')).toBeInTheDocument();
        expect(screen.getByLabelText('Yes')).toBeInTheDocument();
    });

    test('disables the submit button until the form is valid', async () => {
        await renderJoinUs();

        expect(screen.getByDisplayValue('Submit')).toBeDisabled();
    });

    test('matches snapshot', async () => {
        const { container } = await renderJoinUs();

        expect(container.firstChild).toMatchSnapshot();
    });
});
