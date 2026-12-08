import SwiftUI
import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_websiteLinks_when_pressedInUsageGuide_then_openDemosAndSetupInInterfaceLanguage() async throws {
    // Arrange
    let localization = AppLocalization(languageIdentifier: "ja")
    let guide = UsageGuideView(translationShortcut: .commandShift1, screenshotShortcut: .commandShift2,
                               localization: localization)

    // Act & Assert
    try await verifyWebsiteButtons(in: guide, [
        (localization.string("usage.featureDemos"), "go/features/?lang=ja"),
        (localization.string("usage.setupGuide"), "go/setup/?lang=ja")
    ])
}

@Test @MainActor
func test_websiteLinks_when_pressedInPermissionGuides_then_openSetupInSelectedLanguage() async throws {
    // Arrange
    let settings = makeTestInterfaceLanguageSettings()
    settings.languageIdentifier = "zh-Hant-HK"

    // Act & Assert
    for permission in [PermissionGuidePermission.accessibility, .screenRecording] {
        let view = PermissionGuideView(configuration: .init(permission: permission),
                                       interfaceLanguageSettings: settings, onContinue: {})
        try await verifyWebsiteButtons(in: view, [
            (view.localization.string("permission.setupVideo"), "go/setup/?lang=zh-Hant-HK")
        ])
    }
}

@Test @MainActor
func test_websiteLinks_when_pressedInMenuFollowingSystem_then_openSupportInResolvedLanguage() async throws {
    // Arrange
    let settings = makeTestInterfaceLanguageSettings(preferredLanguages: ["ja"])
    let localization = AppLocalization(languageIdentifier: "ja")
    let menu = MenuBarView(interfaceLanguageSettings: settings, onShowPreferences: {}, onShowSubscription: nil)

    // Act & Assert
    try await verifyWebsiteButtons(in: VStack { menu }, [
        (localization.string("menu.support"), "go/support/?lang=ja")
    ])
}

@MainActor
private func verifyWebsiteButtons(in view: some View, _ expected: [(String, String)]) async throws {
    var opened: [URL] = []
    let host = NSHostingView(rootView: view.environment(\.openURL, OpenURLAction { url in
        opened.append(url)
        return .handled
    }))
    let window = NSWindow(contentRect: NSRect(origin: .zero, size: host.fittingSize),
                          styleMask: [.borderless], backing: .buffered, defer: false)
    window.contentView = host
    defer { window.orderOut(nil) }
    let controls = try await findAccessibilityElements(in: host)

    for (title, path) in expected {
        let control = try #require(controls.first {
            [.button, .link].contains($0.accessibilityRole?()) && $0.accessibilityLabel?() == title
        }, "Missing website button: \(title)")
        #expect(control.accessibilityPerformPress?() == true)
        #expect(opened.last?.absoluteString == "https://kuo-chun-ting.github.io/boundless-translator/" + path)
    }
}
