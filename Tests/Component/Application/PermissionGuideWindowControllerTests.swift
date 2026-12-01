import AppKit
import SwiftUI
import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_show_when_secondPermissionIsMissing_then_reusesWindowWithItsContent() throws {
    // Arrange
    let presenter = ForegroundWindowPresenterSpy()
    let controller = makePermissionGuideController(presenter: presenter)
    defer { controller.close() }
    controller.show(.accessibility, onContinue: {})

    // Act
    controller.show(.screenRecording, onContinue: {})

    // Assert
    let window = try #require(controller.window)
    #expect(presenter.presentedWindows.count == 2)
    #expect(presenter.presentedWindows.allSatisfy { $0 === window })
    #expect(try guideView(in: window).configuration.titleKey == "permission.screenRecordingTitle")
}

@Test @MainActor
func test_dismiss_when_otherPermissionIsShown_then_keepsGuideOpen() throws {
    // Arrange
    let controller = makePermissionGuideController()
    defer { controller.close() }
    controller.show(.screenRecording, onContinue: {})

    // Act
    controller.dismiss(.accessibility)

    // Assert
    #expect(try #require(controller.window).isVisible)
}

@Test @MainActor
func test_dismiss_when_shownPermissionIsGranted_then_closesGuide() throws {
    // Arrange
    let controller = makePermissionGuideController()
    defer { controller.close() }
    controller.show(.accessibility, onContinue: {})

    // Act
    controller.dismiss(.accessibility)

    // Assert
    #expect(!(try #require(controller.window).isVisible))
}

@Test @MainActor
func test_cancelOperation_when_escapeIsPressed_then_closesWithoutRequestingPermission() throws {
    // Arrange
    let controller = makePermissionGuideController()
    defer { controller.close() }
    var continued = false
    controller.show(.accessibility, onContinue: { continued = true })
    let window = try #require(controller.window)

    // Act
    window.cancelOperation(nil)

    // Assert
    #expect(!window.isVisible)
    #expect(!continued)
}

@Test @MainActor
func test_continue_when_primaryButtonIsChosen_then_closesGuideBeforeRequestingPermission() throws {
    // Arrange
    let controller = makePermissionGuideController()
    defer { controller.close() }
    let window = try #require(controller.window)
    var guideWasVisibleOnContinue: Bool?
    controller.show(.screenRecording, onContinue: { guideWasVisibleOnContinue = window.isVisible })

    // Act
    try guideView(in: window).onContinue()

    // Assert
    #expect(guideWasVisibleOnContinue == false)
}

@Test @MainActor
func test_show_when_interfaceLanguageChangesWhileOpen_then_guideFollowsNewLanguage() throws {
    // Arrange
    let interfaceLanguageSettings = makeTestInterfaceLanguageSettings()
    let controller = makePermissionGuideController(interfaceLanguageSettings: interfaceLanguageSettings)
    defer { controller.close() }
    controller.show(.accessibility, onContinue: {})
    let window = try #require(controller.window)

    // Act
    interfaceLanguageSettings.languageIdentifier = "zh-Hant"

    // Assert
    #expect(try guideView(in: window).localization.languageIdentifier == "zh-Hant")
}

@MainActor
private func makePermissionGuideController(
    presenter: ForegroundWindowPresenterSpy = ForegroundWindowPresenterSpy(),
    interfaceLanguageSettings: InterfaceLanguageSettings = makeTestInterfaceLanguageSettings()
) -> PermissionGuideWindowController {
    PermissionGuideWindowController(
        interfaceLanguageSettings: interfaceLanguageSettings,
        windowPresenter: presenter
    )
}

@MainActor
private func guideView(in window: NSWindow) throws -> PermissionGuideView {
    try #require(window.contentView as? NSHostingView<PermissionGuideView>).rootView
}
