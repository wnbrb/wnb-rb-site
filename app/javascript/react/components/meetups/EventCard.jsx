import React from 'react';
import PropTypes from 'prop-types';

const EventCard = ({ event }) => {
    const { title, date, speakers = [], talks = [], description, url } = event;

    return (
        <div className="flex flex-col justify-between gap-4 h-full">
            <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                    <p className="text-sm font-medium text-black">
                        {new Date(date).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-medium text-black">
                        Time :{' '}
                        {new Date(date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                        })}
                    </p>
                </div>
                <h3>{title}</h3>
                {talks.length > 0 && (
                    <div>
                        {talks.map((talk, index) => (
                            <div key={talk.id || index}>
                                <p className="text-black">{talk.talk_title}</p>
                            </div>
                        ))}
                    </div>
                )}

                {description ? <p className="text-black">{description}</p> : null}

                {speakers.length > 0 && (
                    <div className="mt-2">
                        {speakers.map((speaker, index) => (
                            <div
                                className="flex content-center mb-4 text-lg"
                                key={speaker.id || index}
                            >
                                {speaker.image_url ? (
                                    <img
                                        className="object-cover w-14 h-14 mr-4 rounded-full"
                                        src={speaker.image_url}
                                        alt={speaker.name || 'speaker'}
                                    />
                                ) : (
                                    <div className="w-14 h-14 mr-4 rounded-full bg-gray-200" />
                                )}
                                <div>
                                    <p className="font-bold text-black md:text-lg font-besley">
                                        {speaker.name}
                                    </p>
                                    {speaker.tagline && (
                                        <p className="text-xxs text-gray italic">
                                            {speaker.tagline}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {url && (
                <div className="flex justify-center">
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-full bg-wnbrb-blue-navy text-white px-4 py-2 text-sm font-bold hover:opacity-90"
                        onClick={(e) => e.stopPropagation()}
                    >
                        Join
                    </a>
                </div>
            )}
        </div>
    );
};

EventCard.propTypes = {
    event: PropTypes.shape({
        title: PropTypes.string,
        date: PropTypes.string,
        description: PropTypes.string,
        url: PropTypes.string,
        speakers: PropTypes.arrayOf(
            PropTypes.shape({
                id: PropTypes.number,
                name: PropTypes.string,
                tagline: PropTypes.string,
                image_url: PropTypes.string,
            }),
        ),
        talks: PropTypes.arrayOf(
            PropTypes.shape({
                id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
                talk_title: PropTypes.string,
            }),
        ),
    }).isRequired,
};

export default EventCard;
