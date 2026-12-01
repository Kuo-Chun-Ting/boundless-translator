@preconcurrency import ApplicationServices
import AppKit

@MainActor
enum AccessibilityPermission {
    @discardableResult
    static func requestIfNeeded(
        isGranted: () -> Bool = { AXIsProcessTrusted() },
        guide: (any PermissionGuiding)?,
        openSettings: @escaping @MainActor (URL) -> Bool = { NSWorkspace.shared.open($0) }
    ) -> Bool {
        PermissionExplanation.requestPermission(
            .accessibility,
            isGranted: isGranted,
            guide: guide,
            request: {
                // Open the permission pane; only the user can grant access there.
                let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")!
                _ = openSettings(url)
            }
        )
    }
}
