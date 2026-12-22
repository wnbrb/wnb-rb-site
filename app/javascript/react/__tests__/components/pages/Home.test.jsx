import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Home from '../../../components/pages/Home';

jest.mock('../../../components/layout/SharedLayout', () => {
    // eslint-disable-next-line react/prop-types
    function MockSharedLayout({ children }) {
        return <div className="mock-shared-layout">{children}</div>;
    }
    return MockSharedLayout;
});

jest.mock('../../../components/icons/SplashBackground', () => {
    function MockSplashBackground() {
        return <div className="mock-splash-background">Splash</div>;
    }
    return MockSplashBackground;
});

jest.mock('../../../components/MeetSpeak', () => {
    function MockMeetSpeak() {
        return <div className="mock-meet-speak">MeetSpeak</div>;
    }
    return MockMeetSpeak;
});

jest.mock('../../../components/Hire', () => {
    function MockHire() {
        return <div className="mock-hire">Hire</div>;
    }
    return MockHire;
});

jest.mock('../../../components/Thankyou', () => {
    function MockThankyou() {
        return <div className="mock-thankyou">Thankyou</div>;
    }
    return MockThankyou;
});

jest.mock('../../../components/home/JoinOurWelcomingCommunitySection', () => {
    function MockSection() {
        return <div className="mock-join-community" />;
    }
    return MockSection;
});

jest.mock('../../../components/home/GiveSupportSection', () => {
    function MockSection() {
        return <div className="mock-give-support" />;
    }
    return MockSection;
});

jest.mock('../../../components/home/ExceedYourProfessionalGoalsSection', () => {
    function MockSection() {
        return <div className="mock-exceed-goals" />;
    }
    return MockSection;
});

describe('Home Component', () => {
    const renderWithHelmet = (component) => render(<HelmetProvider>{component}</HelmetProvider>);

    test('renders the hero heading and tagline', () => {
        renderWithHelmet(<Home />);

        expect(screen.getByRole('heading', { name: 'WNB.rb' })).toBeInTheDocument();
        expect(
            screen.getByText('A virtual community for women & non-binary Rubyists.'),
        ).toBeInTheDocument();
    });

    test('renders the info card titles', () => {
        renderWithHelmet(<Home />);

        expect(screen.getByText('Join our welcoming community')).toBeInTheDocument();
        expect(screen.getByText('Give support, and get it in return')).toBeInTheDocument();
        expect(screen.getByText('Exceed your professional goals')).toBeInTheDocument();
    });

    test('renders the composed sections', () => {
        renderWithHelmet(<Home />);

        expect(screen.getByText('MeetSpeak')).toBeInTheDocument();
        expect(screen.getByText('Hire')).toBeInTheDocument();
        expect(screen.getByText('Thankyou')).toBeInTheDocument();
    });

    test('matches snapshot', () => {
        const { container } = renderWithHelmet(<Home />);

        expect(container.firstChild).toMatchSnapshot();
    });
});
