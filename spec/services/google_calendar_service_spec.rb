# frozen_string_literal: true

require 'rails_helper'

RSpec.describe GoogleCalendarService do
  describe '.upcoming' do
    let(:ics_url) { 'https://calendar.google.com/calendar/ical/example/basic.ics' }
    let(:ics_body) do
      <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-1@example.com
        DTSTART:20990115T180000Z
        DTEND:20990115T190000Z
        SUMMARY:WNB.rb Meetup
        DESCRIPTION:Title: Custom Rails Generators<br>speaker: <b>Rachael Wright-Munn</b><br><b>tagline: </b><i>Software Engineer</i>
        LOCATION:Zoom
        END:VEVENT
        BEGIN:VEVENT
        UID:evt-old@example.com
        DTSTART:20000115T180000Z
        DTEND:20000115T190000Z
        SUMMARY:Old Event
        END:VEVENT
        END:VCALENDAR
      ICS
    end

    before do
      allow(ENV).to receive(:fetch).and_call_original
      allow(ENV).to receive(:fetch).with('GOOGLE_CALENDAR_ICS_URL', nil).and_return(ics_url)
    end

    it 'returns future events from the calendar feed' do
      parser = instance_double(GoogleCalendarParser)
      allow(GoogleCalendarParser).to receive(:new).and_return(parser)
      allow(parser).to receive(:parse).and_return(
        [
          {
            id: 'gcal-1',
            title: 'WNB.rb Meetup',
            date: '2099-01-15T18:00:00Z',
            description: 'Monthly meetup',
            location: 'Zoom',
          },
        ],
      )

      response = Net::HTTPSuccess.new('1.1', '200', 'OK')
      allow(response).to receive(:body).and_return(ics_body)
      http = instance_double(Net::HTTP, request: response)
      allow(Net::HTTP).to receive(:new).and_return(http)
      allow(http).to receive(:use_ssl=)
      allow(http).to receive(:open_timeout=)
      allow(http).to receive(:read_timeout=)

      events = described_class.upcoming

      expect(events.length).to eq(1)
      expect(events.first[:title]).to eq('WNB.rb Meetup')
      expect(events.first[:location]).to eq('Zoom')
      expect(events.first[:date]).to be > Time.current
    end

    it 'returns empty array when url is missing' do
      allow(ENV).to receive(:fetch).with('GOOGLE_CALENDAR_ICS_URL', nil).and_return(nil)

      expect(described_class.upcoming).to eq([])
    end

    it 'returns empty array on fetch failure' do
      allow(Net::HTTP).to receive(:new).and_raise(StandardError.new('boom'))

      expect(described_class.upcoming).to eq([])
    end
  end
end
