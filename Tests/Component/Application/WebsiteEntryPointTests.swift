import SwiftUI
import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_websiteLinks_when_pressedInUsageGuide_then_openDemosAndSetup() async throws {
    // Arrange
    let guide = UsageGuideView(translationShortcut: .commandShift1, screenshotShortcut: .commandShift2,
                               localization: testEnglishLocalization)

    // Act & Assert
    try await verifyWebsiteButtons(in: guide, [
        (testEnglishLocalization.string("usage.featureDemos"), "go/features/"),
        (testEnglishLocalization.string("usage.setupGuide"), "go/setup/")
    ])
}

@Test @MainActor
func test_websiteLinks_when_pressedInPermissionGuides_then_openSetup() async throws {
    // Arrange
    let settings = makeTestInterfaceLanguageSettings()

    // Act & Assert
    for permission in [PermissionGuidePermission.accessibility, .screenRecording] {
        let view = PermissionGuideView(configuration: .init(permission: permission),
                                       interfaceLanguageSettings: settings, onContinue: {})
        try await verifyWebsiteButtons(in: view, [
            (view.localization.string("permission.setupVideo"), "go/setup/")
        ])
    }
}

@Test @MainActor
func test_websiteLinks_when_pressedInMenu_then_openSupport() async throws {
    // Arrange
    let settings = makeTestInterfaceLanguageSettings()
    let menu = MenuBarView(interfaceLanguageSettings: settings, onShowPreferences: {}, onShowSubscription: nil)

    // Act & Assert
    try await verifyWebsiteButtons(in: VStack { menu }, [
        (testEnglishLocalization.string("menu.support"), "go/support/")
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
