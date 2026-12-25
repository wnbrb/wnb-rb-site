import React from 'react';
import PropTypes from 'prop-types';
import EventCard from './EventCard';

const UpcomingEvents = ({ events = [], loading = false }) => (
    <div className="w-full">
        {loading ? (
            <p className="text-center italic mt-4 text-wnbrb-blue-navy">Checking calendar...</p>
        ) : events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mt-2">
                {events.map((event, index) => (
                    <div
                        key={event.id || `${event.title}-${event.date}`}
                        className={`event-card ${index % 2 === 0 ? 'yellow' : 'green'}`}
                        style={{ width: '100%', margin: 0, height: '100%' }}
                    >
                        <EventCard event={event} />
                    </div>
                ))}
            </div>
        ) : (
            <p className="text-center mt-4 text-wnbrb-blue-navy">No upcoming meetups available.</p>
        )}
    </div>
);

UpcomingEvents.propTypes = {
    events: PropTypes.array,
    loading: PropTypes.bool,
};

export default UpcomingEvents;
