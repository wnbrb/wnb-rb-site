# frozen_string_literal: true

require 'rails_helper'

RSpec.describe GoogleCalendarParser do
  describe '#parse' do
    let(:body) do
      <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-1@example.com
        DTSTART:20990115T180000Z
        DTEND:20990115T190000Z
        SUMMARY:WNB.rb Meetup
        DESCRIPTION:Title: Custom Rails Generators<br>speaker:   <b>Jane Doe</b><br><b>tagline: </b><i>  Software Engineer</i><br>Join with Google Meet: https://meet.google.com/moq-tprz-xnu<br>Learn more about Meet at: https://support.google.com/a/users/answer/9282720
        LOCATION:Zoom
        END:VEVENT
        END:VCALENDAR
      ICS
    end

    it 'parses events from ICS' do
      events = described_class.new.parse(body)

      expect(events.length).to eq(1)
      expect(events.first[:title]).to eq('WNB.rb Meetup')
      expect(events.first[:location]).to eq('Zoom')
      expect(events.first[:date]).to eq('2099-01-15T13:00:00-05:00')
      expect(events.first[:end_date]).to eq('2099-01-15T14:00:00-05:00')
    end

    it 'does not repeat parsed details in the description' do
      description = described_class.new.parse(body).first[:description]

      expect(description).to be_nil
    end

    it 'extracts the meeting url' do
      event = described_class.new.parse(body).first

      expect(event[:url]).to eq('https://meet.google.com/moq-tprz-xnu')
    end

    it 'extracts talk and speaker details' do
      event = described_class.new.parse(body).first

      expect(event[:talks]).to eq([{ talk_title: 'Custom Rails Generators' }])
      expect(event[:speakers]).to eq(
        [
          {
            name: 'Jane Doe',
            tagline: 'Software Engineer',
            image_url: nil,
          },
        ],
      )
    end

    it 'parses binary encoded bodies' do
      event = described_class.new.parse(body.dup.force_encoding(Encoding::BINARY)).first

      expect(event[:speakers].first[:name]).to eq('Jane Doe')
    end

    it 'unfolds folded lines' do
      folded =
        "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:evt-folded\r\n" \
        "DTSTART:20990115T180000Z\r\nSUMMARY:WNB.rb Mee\r\n tup\r\n" \
        "DESCRIPTION:Title: Custom Rails Gener\r\n ators<br>speaker: Alex\r\n" \
        "END:VEVENT\r\nEND:VCALENDAR\r\n"

      event = described_class.new.parse(folded).first

      expect(event[:title]).to eq('WNB.rb Meetup')
      expect(event[:talks]).to eq([{ talk_title: 'Custom Rails Generators' }])
    end

    it 'respects TZID on DTSTART' do
      tz_body = <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-tz
        DTSTART;TZID=America/New_York:20990115T180000
        DTEND;TZID=America/New_York:20990115T190000
        SUMMARY:WNB.rb Meetup
        END:VEVENT
        END:VCALENDAR
      ICS

      event = described_class.new.parse(tz_body).first

      expect(event[:date]).to eq('2099-01-15T18:00:00-05:00')
      expect(event[:end_date]).to eq('2099-01-15T19:00:00-05:00')
    end

    it 'parses all-day events' do
      all_day_body = <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-all-day
        DTSTART;VALUE=DATE:20990115
        SUMMARY:WNB.rb Meetup
        END:VEVENT
        END:VCALENDAR
      ICS

      event = described_class.new.parse(all_day_body).first

      expect(event[:date]).to eq('2099-01-15T00:00:00-05:00')
      expect(event[:end_date]).to be_nil
    end

    it 'decodes HTML entities in titles and speaker details' do
      entity_body = <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-entities
        DTSTART:20990115T180000Z
        SUMMARY:WNB.rb &amp; Friends
        DESCRIPTION:Title: Rails &amp; Ruby<br>speaker: Jane &amp; Co<br>tagline: Engineer &amp; Author
        END:VEVENT
        END:VCALENDAR
      ICS

      event = described_class.new.parse(entity_body).first

      expect(event[:title]).to eq('WNB.rb & Friends')
      expect(event[:talks]).to eq([{ talk_title: 'Rails & Ruby' }])
      expect(event[:speakers]).to eq(
        [
          {
            name: 'Jane & Co',
            tagline: 'Engineer & Author',
            image_url: nil,
          },
        ],
      )
    end

    it 'unescapes ICS text in descriptions' do
      escaped_body = <<~ICS
        BEGIN:VCALENDAR
        BEGIN:VEVENT
        UID:evt-escaped
        DTSTART:20990115T180000Z
        SUMMARY:WNB.rb Meetup
        DESCRIPTION:Monthly meetup\\nJoin with Google Meet: https://meet.google.com/abc-defg-hij
        END:VEVENT
        END:VCALENDAR
      ICS

      event = described_class.new.parse(escaped_body).first

      expect(event[:description]).to eq('Monthly meetup')
      expect(event[:url]).to eq('https://meet.google.com/abc-defg-hij')
    end
  end
end
