import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import PastMeetup from '../../../components/pages/PastMeetup';
import { getPastMeetup } from '../../../datasources';

jest.mock('../../../datasources', () => ({
    getPastMeetup: jest.fn(),
}));

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

jest.mock('../../../components/SpeakersList', () => {
    function MockSpeakersList() {
        return <div className="mock-speakers-list" />;
    }
    return MockSpeakersList;
});

const meetup = {
    title: 'Panel Meetup',
    description: 'A great panel discussion.',
    panel_video_link: 'https://example.com/video',
    speakers: [{ id: 1, name: 'Jane Doe', bio: 'Jane is a Rubyist.', links: {} }],
    talks: [],
};

describe('PastMeetup Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    beforeEach(() => {
        window.year = 2024;
        window.month = '01';
        window.day = 15;
        getPastMeetup.mockResolvedValue(meetup);
    });

    afterEach(() => {
        delete window.year;
        delete window.month;
        delete window.day;
        jest.clearAllMocks();
    });

    test('loads the meetup for the date in the window', async () => {
        renderWithHelmet(<PastMeetup />);

        expect(await screen.findByText('Panel Meetup')).toBeInTheDocument();
        expect(getPastMeetup).toHaveBeenCalledWith(2024, '01', 15);
    });

    test('renders the meetup details and speaker bios', async () => {
        renderWithHelmet(<PastMeetup />);

        await screen.findByText('Panel Meetup');

        expect(screen.getByText('A great panel discussion.')).toBeInTheDocument();
        expect(screen.getByText('About the speakers')).toBeInTheDocument();
        expect(screen.getByText('Jane is a Rubyist.')).toBeInTheDocument();
    });

    test('matches snapshot after loading', async () => {
        const { container } = renderWithHelmet(<PastMeetup />);

        await screen.findByText('Panel Meetup');

        expect(container.firstChild).toMatchSnapshot();
    });
});
