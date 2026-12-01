import CoreGraphics

@MainActor
enum ScreenRecordingPermission {
    static func requestIfNeeded(
        isGranted: () -> Bool = { CGPreflightScreenCaptureAccess() },
        guide: (any PermissionGuiding)?,
        requestAccess: @escaping @MainActor () -> Bool = { CGRequestScreenCaptureAccess() }
    ) -> Bool {
        PermissionExplanation.requestPermission(
            .screenRecording,
            isGranted: isGranted,
            guide: guide,
            request: { _ = requestAccess() }
        )
    }
}
