# frozen_string_literal: true

require 'net/http'
require 'uri'

class GoogleCalendarService
  def self.upcoming(limit: 10)
    new.upcoming(limit: limit)
  end

  def upcoming(limit: 10)
    ics_url = ENV.fetch('GOOGLE_CALENDAR_ICS_URL', nil)
    return [] if ics_url.blank?

    events = fetch_events(ics_url)
    now = Time.current
    events
      .select { |e| e[:date].present? && e[:date] > now }
      .sort_by { |e| e[:date] }
      .first(limit)
  rescue StandardError => e
    Rails.logger.error("GoogleCalendarService failed: #{e.class}: #{e.message}")
    []
  end

  private

  def fetch_events(url, limit = 3)
    return [] if limit <= 0

    uri = URI.parse(url)
    http = Net::HTTP.new(uri.host, uri.port)
    http.use_ssl = uri.scheme == 'https'
    http.open_timeout = 5
    http.read_timeout = 5

    request = Net::HTTP::Get.new(uri.request_uri.presence || '/')
    request['User-Agent'] = 'WNB.rb site'
    response = http.request(request)

    case response
    when Net::HTTPSuccess
      GoogleCalendarParser.new.parse(response.body.to_s)
    when Net::HTTPRedirection
      location = response['location']
      return [] if location.blank?
      fetch_events(location, limit - 1)
    else
      Rails.logger.warn("GoogleCalendarService non-success response: #{response.code}")
      []
    end
  end
end
