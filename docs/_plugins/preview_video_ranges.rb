# Jekyll's local server (WEBrick 1.9) returns 304 for a matching If-Range.
# A browser resuming an MP4 needs the requested bytes even when the file is unchanged.
require "webrick"

class PreviewVideoFileHandler < WEBrick::HTTPServlet::DefaultFileHandler
  def not_modified?(request, response, mtime, etag)
    validator = request.header.delete("if-range")&.first
    if validator && request["range"]
      matches = validator == etag || validator == mtime.httpdate
      request.header.delete("range") unless matches
    end

    super
  end
end

WEBrick::HTTPServlet::FileHandler.add_handler("mp4", PreviewVideoFileHandler)
