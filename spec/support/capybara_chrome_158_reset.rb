# frozen_string_literal: true

require 'capybara'
require 'capybara/selenium/driver'

module CapybaraChrome158Reset
  private

  def execute_cdp(cmd, params = {})
    if cmd == 'Storage.clearDataForOrigin' && params[:origin] == '*'
      super('Network.clearBrowserCookies')

      storage_types = params[:storageTypes].split(',') - ['cookies']
      server = Capybara.current_session.server
      return if storage_types.empty? || server.nil?

      super(cmd, origin: server.base_url, storageTypes: storage_types.join(','))
    else
      super
    end
  end
end

Capybara::Selenium::Driver::ChromeDriver.prepend(CapybaraChrome158Reset)
