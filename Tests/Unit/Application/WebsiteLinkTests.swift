import Foundation
import Testing
@testable import BoundlessTranslator

@Test(arguments: [
    (WebsiteLink.setupGuide, "ja", "go/setup/?lang=ja"),
    (.support, "zh-Hant-HK", "go/support/?lang=zh-Hant-HK"),
    (.featureDemos, "fr-CA", "go/features/?lang=fr-CA"),
])
func test_url_when_openingWebsite_then_passesInterfaceLanguageToFunctionalEntry(
    link: WebsiteLink, language: String, expected: String
) {
    // Act
    let url = link.url(languageIdentifier: language)

    // Assert
    #expect(url.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/" + expected)
}

@Test
func test_url_when_languageContainsReservedCharacters_then_passesSingleQueryValue() {
    // Arrange
    let language = "invalid&lang=en#fragment"

    // Act
    let url = WebsiteLink.support.url(languageIdentifier: language)

    // Assert
    let parts = URLComponents(url: url, resolvingAgainstBaseURL: true)
    #expect(parts?.queryItems == [URLQueryItem(name: "lang", value: language)])
    #expect(parts?.fragment == nil)
}
