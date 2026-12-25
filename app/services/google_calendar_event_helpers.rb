# frozen_string_literal: true

module GoogleCalendarEventHelpers
  def group_events_by_date(events)
    events
      .filter_map { |event| dated_event(event) }
      .group_by { |date, _| date.year }
      .transform_values { |events_by_year| group_by_month(events_by_year) }
  end

  def group_by_month(dated_events)
    dated_events
      .group_by { |date, _| date.strftime('%B') }
      .transform_values { |month_events| month_events.map(&:last) }
  end

  def dated_event(event)
    date = parse_event_date(event['date'])
    [date, event] if date
  end

  def enrich_with_speakers(event)
    return event if event[:speakers].blank?

    event[:speakers] = event[:speakers].map do |speaker|
      record = speakers_by_name[normalize_name(speaker[:name])]
       {
          name: speaker[:name],
          tagline: record&.tagline.presence || speaker[:tagline],
          image_url: record&.image_url.presence || speaker[:image_url],
          id: record&.id,
        }
    end
    event
  end

  def normalize_name(value)
    value.to_s.gsub(/[\u00A0\u200B\uFEFF]/, ' ').squish.downcase
  end

  def parse_event_date(value)
    return value if value.is_a?(Time) || value.is_a?(DateTime) || value.is_a?(ActiveSupport::TimeWithZone)
    return nil if value.blank?

    Time.zone.parse(value.to_s)
  rescue ArgumentError
    nil
  end

  private

  def speakers_by_name
    @speakers_by_name ||= Speaker.all.index_by { |speaker| normalize_name(speaker.name) }
  end
end
