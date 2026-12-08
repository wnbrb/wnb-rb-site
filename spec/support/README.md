# Spec support

## `capybara_chrome_158_reset.rb`

Temporary workaround for Chrome 158+ rejecting `origin: "*"` in Capybara's
`Storage.clearDataForOrigin` call during `reset!`
([teamcapybara/capybara#2865](https://github.com/teamcapybara/capybara/issues/2865)).

Without it, every JS system spec errors in teardown with
`invalid argument: * is not a valid URL`.

**Remove this file once Capybara includes the upstream fix**
([#2867](https://github.com/teamcapybara/capybara/pull/2867) /
[#2868](https://github.com/teamcapybara/capybara/pull/2868)). Confirm the
installed version in `Gemfile.lock` is one that includes the fix, then delete
the file and `bundle update capybara`.
