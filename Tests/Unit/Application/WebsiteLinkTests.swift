import Testing
@testable import BoundlessTranslator

@Test(arguments: [
    (WebsiteLink.setupGuide, "go/setup/"),
    (.support, "go/support/"),
    (.featureDemos, "go/features/"),
])
func test_url_when_openingWebsite_then_opensRequestedEntry(link: WebsiteLink, path: String) {
    #expect(link.url.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/" + path)
}
