import AppKit

@MainActor
protocol PermissionGuiding: AnyObject {
    func show(_ permission: PermissionGuidePermission, onContinue: @escaping @MainActor () -> Void)
    func dismiss(_ permission: PermissionGuidePermission)
}

@MainActor
enum PermissionExplanation {
    /// Returns whether the feature may proceed now. A missing permission shows the
    /// guide and ends this attempt; the guide's primary button runs `request`, and
    /// the user invokes the shortcut again after granting access.
    static func requestPermission(
        _ permission: PermissionGuidePermission,
        isGranted: () -> Bool,
        guide: (any PermissionGuiding)?,
        request: @escaping @MainActor () -> Void
    ) -> Bool {
        if isGranted() {
            guide?.dismiss(permission)
            return true
        }
        guide?.show(permission, onContinue: request)
        return false
    }
}
