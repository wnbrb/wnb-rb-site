import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Meetups from '../../../components/pages/Meetups';
import { getPastMeetups } from '../../../datasources';

jest.mock('react-responsive', () => ({
    useMediaQuery: () => false,
}));

jest.mock('../../../datasources', () => ({
    getPastMeetups: jest.fn(),
}));

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

jest.mock('../../../components/meetups/EventsCalendar', () => {
    function MockEventsCalendar() {
        return <div className="mock-events-calendar">Calendar</div>;
    }
    return MockEventsCalendar;
});

jest.mock('../../../components/meetups/MeetUp', () => {
    // eslint-disable-next-line react/prop-types
    function MockMeetup({ title }) {
        return <div className="mock-meetup">{title}</div>;
    }
    return MockMeetup;
});

const buildMeetup = (id, title, date) => ({
    id,
    title,
    date,
    speakers: [],
    talks: [],
});

const meetupsByMonth = {
    2024: {
        January: [buildMeetup(1, 'January Meetup', '2024-01-15T12:00:00Z')],
        February: [buildMeetup(2, 'February Meetup', '2024-02-15T12:00:00Z')],
        March: [buildMeetup(3, 'March Meetup', '2024-03-15T12:00:00Z')],
        April: [buildMeetup(4, 'April Meetup', '2024-04-15T12:00:00Z')],
    },
};

describe('Meetups Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    beforeEach(() => {
        getPastMeetups.mockResolvedValue(meetupsByMonth);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders the archive once meetups have loaded', async () => {
        renderWithHelmet(<Meetups />);

        expect(await screen.findByText('Past Meetups')).toBeInTheDocument();
        expect(screen.getByText('Archive')).toBeInTheDocument();
        expect(screen.getByText('April Meetup')).toBeInTheDocument();
    });

    test('only shows the first three meetups until See More is clicked', async () => {
        renderWithHelmet(<Meetups />);

        await screen.findByText('Past Meetups');

        expect(screen.getByText('April Meetup')).toBeInTheDocument();
        expect(screen.getByText('March Meetup')).toBeInTheDocument();
        expect(screen.getByText('February Meetup')).toBeInTheDocument();
        expect(screen.queryByText('January Meetup')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'See More' }));

        expect(await screen.findByText('January Meetup')).toBeInTheDocument();
    });

    test('matches snapshot after loading', async () => {
        const { container } = renderWithHelmet(<Meetups />);

        await screen.findByText('Past Meetups');

        expect(container).toMatchSnapshot();
    });
});
