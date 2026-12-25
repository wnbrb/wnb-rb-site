# frozen_string_literal: true

require 'icalendar'
require 'nokogiri'
require 'uri'

class GoogleCalendarParser
  MEETING_URL_PATTERN = %r{https?://meet\.google\.com/[^\s<>"']+}i

  def parse(body)
    normalized = body.to_s.dup.force_encoding(Encoding::UTF_8).scrub
    Icalendar::Calendar.parse(normalized).flat_map(&:events).filter_map { |event| parse_event(event) }
  end

  private

  def parse_event(event)
    date = format_date(event.dtstart)
    return nil if date.nil?

    description = text_of(event.description)
    talk_title, speaker_name, speaker_tagline, speaker_image_url = parse_details(description)

    {
      id: event_id(event),
      title: clean_text(event.summary).presence || 'Untitled event',
      description: clean_description(description),
      location: clean_text(event.location).presence || 'virtual',
      date: date,
      end_date: format_date(event.dtend),
      url: extract_meet_url(event.url, description, event.location),
      speakers: if speaker_name.blank?
  []
else
  [{
        name: speaker_name,
        tagline: speaker_tagline,
        image_url: speaker_image_url 
      }]
end,
      talks: talk_title.blank? ? [] : [{ talk_title: talk_title }],
    }
  end

  def format_date(value)
    value&.in_time_zone&.iso8601
  end

  def event_id(event)
    "gcal-#{text_of(event.uid).presence || SecureRandom.uuid}"
  end

  def valid_image_url(value)
    uri = URI.parse(value.to_s)
    uri.to_s if uri.is_a?(URI::HTTPS) && uri.host.present?
  rescue URI::InvalidURIError
    nil
  end

   def parse_details(value)
    text = clean_text(value)
    [
      text[/^\s*title:\s*(.+)$/i, 1],
      text[/^\s*speaker:\s*(.+)$/i, 1],
      text[/^\s*tagline:\s*(.+)$/i, 1],
      valid_image_url(text[/^\s*image:\s*(\S+)/i, 1]),
    ]
  end


  def clean_description(value)
    clean_text(value)
      .gsub(MEETING_URL_PATTERN, '')
      .gsub(/^\s*(?:Join with Google Meet:|Learn more about Meet at:|(?:Title|speaker|tagline|image):).*$/i, '')
      .gsub(/\n{3,}/, "\n\n")
      .strip
      .presence
  end

  def extract_meet_url(*values)
    values
      .lazy
      .filter_map { |value| clean_text(value)[MEETING_URL_PATTERN]&.gsub(/[).,;:]+\z/, '') }
      .first
  end

  def text_of(value)
    value.respond_to?(:to_ary) ? value.to_ary.join(';') : value.to_s
  end

  def clean_text(value)
    Nokogiri::HTML.fragment(text_of(value).gsub(%r{<br\s*/?>}i, "\n"))
      .text
      .gsub(/[\u00A0\u200B\uFEFF]/, ' ')
      .gsub(/[ \t]+/, ' ')
      .gsub(/ *\n */, "\n")
      .strip
  end
end
