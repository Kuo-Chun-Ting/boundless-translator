import Testing
@testable import BoundlessTranslator

@Test @MainActor
func test_requestPermission_when_already_granted_then_proceeds_and_dismisses_its_old_guide() {
    // Arrange
    let guide = PermissionGuideSpy()
    var requested = false

    // Act
    let granted = PermissionExplanation.requestPermission(
        .accessibility, isGranted: { true }, guide: guide,
        request: { requested = true }
    )

    // Assert
    #expect(granted)
    #expect(guide.shownPermissions.isEmpty)
    #expect(guide.dismissedPermissions == [.accessibility])
    #expect(!requested)
}

@Test @MainActor
func test_requestPermission_when_missing_then_shows_guide_and_ends_request_without_asking_system() {
    // Arrange
    let guide = PermissionGuideSpy()
    var requested = false

    // Act
    let granted = PermissionExplanation.requestPermission(
        .screenRecording, isGranted: { false }, guide: guide,
        request: { requested = true }
    )

    // Assert
    #expect(!granted)
    #expect(guide.shownPermissions == [.screenRecording])
    #expect(!requested)
}

@Test @MainActor
func test_requestPermission_when_user_continues_from_guide_then_requests_system_permission() {
    // Arrange
    let guide = PermissionGuideSpy()
    var requested = false
    _ = PermissionExplanation.requestPermission(
        .screenRecording, isGranted: { false }, guide: guide,
        request: { requested = true }
    )

    // Act
    guide.continueFromGuide()

    // Assert
    #expect(requested)
}

@Test @MainActor
func test_requestPermission_when_no_guide_is_available_then_reports_missing_permission() {
    // Arrange
    var requested = false

    // Act
    let granted = PermissionExplanation.requestPermission(
        .accessibility, isGranted: { false }, guide: nil,
        request: { requested = true }
    )

    // Assert
    #expect(!granted)
    #expect(!requested)
}

@MainActor
final class PermissionGuideSpy: PermissionGuiding {
    private(set) var shownPermissions: [PermissionGuidePermission] = []
    private(set) var dismissedPermissions: [PermissionGuidePermission] = []
    private var onContinue: (@MainActor () -> Void)?

    func show(_ permission: PermissionGuidePermission, onContinue: @escaping @MainActor () -> Void) {
        shownPermissions.append(permission)
        self.onContinue = onContinue
    }

    func dismiss(_ permission: PermissionGuidePermission) {
        dismissedPermissions.append(permission)
    }

    func continueFromGuide() {
        onContinue?()
    }
}
