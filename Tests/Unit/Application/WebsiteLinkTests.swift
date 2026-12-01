import Foundation
import Testing
@testable import BoundlessTranslator

@Test
func test_url_when_interfaceIsHongKongTraditionalChinese_then_opensTraditionalChineseSupport() {
    // Arrange
    let link = WebsiteLink.support

    // Act
    let result = link.url(languageIdentifier: "zh-Hant-HK")

    // Assert
    #expect(result.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/zh-tw/support/")
}

@Test
func test_url_when_interfaceIsSimplifiedChinese_then_opensSimplifiedChineseFeatureDemos() {
    // Arrange
    let link = WebsiteLink.featureDemos

    // Act
    let result = link.url(languageIdentifier: "zh-Hans")

    // Assert
    #expect(result.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/zh-cn/#features")
}

@Test
func test_url_when_interfaceIsJapanese_then_opensEnglishSetupGuide() {
    // Arrange
    let link = WebsiteLink.setupGuide

    // Act
    let result = link.url(languageIdentifier: "ja")

    // Assert
    #expect(result.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/en/setup/")
}

@Test
func test_url_when_interfaceIsEnglish_then_opensFeatureDemosOnSiteRoot() {
    // Arrange
    let link = WebsiteLink.featureDemos

    // Act
    let result = link.url(languageIdentifier: "en-GB")

    // Assert
    #expect(result.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/#features")
}
