import Foundation
import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_requestIfNeeded_when_already_granted_then_does_not_prompt_or_open_settings() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_opened = false

    // Act
    let granted = AccessibilityPermission.requestIfNeeded(
        isGranted: { true }, guide: guide,
        openSettings: { _ in mock_opened = true; return true }
    )

    // Assert
    #expect(granted)
    #expect(guide.shownPermissions.isEmpty)
    #expect(!mock_opened)
}

@Test @MainActor
func test_requestIfNeeded_when_missing_then_shows_guide_without_opening_settings() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_opened = false

    // Act
    let granted = AccessibilityPermission.requestIfNeeded(
        isGranted: { false }, guide: guide,
        openSettings: { _ in mock_opened = true; return true }
    )

    // Assert
    #expect(!granted)
    #expect(guide.shownPermissions == [.accessibility])
    #expect(!mock_opened)
}

@Test @MainActor
func test_requestIfNeeded_when_user_continues_then_opens_accessibility_settings() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_destination: URL?
    AccessibilityPermission.requestIfNeeded(
        isGranted: { false }, guide: guide,
        openSettings: { mock_destination = $0; return true }
    )

    // Act
    guide.continueFromGuide()

    // Assert
    #expect(mock_destination?.absoluteString ==
        "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")
}
