import Foundation
import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_screenPermission_when_already_granted_then_skips_prompt() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_requested = false

    // Act
    let granted = ScreenRecordingPermission.requestIfNeeded(
        isGranted: { true }, guide: guide,
        requestAccess: { mock_requested = true; return true }
    )

    // Assert
    #expect(granted)
    #expect(guide.shownPermissions.isEmpty)
    #expect(!mock_requested)
}

@Test @MainActor
func test_screenPermission_when_missing_then_shows_guide_without_requesting_system_permission() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_requested = false

    // Act
    let granted = ScreenRecordingPermission.requestIfNeeded(
        isGranted: { false }, guide: guide,
        requestAccess: { mock_requested = true; return true }
    )

    // Assert
    #expect(!granted)
    #expect(guide.shownPermissions == [.screenRecording])
    #expect(!mock_requested)
}

@Test @MainActor
func test_screenPermission_when_user_continues_then_requests_system_permission() {
    // Arrange
    let guide = PermissionGuideSpy()
    var mock_requested = false
    _ = ScreenRecordingPermission.requestIfNeeded(
        isGranted: { false }, guide: guide,
        requestAccess: { mock_requested = true; return false }
    )

    // Act
    guide.continueFromGuide()

    // Assert
    #expect(mock_requested)
}
