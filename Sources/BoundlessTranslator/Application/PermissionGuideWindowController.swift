import AppKit
import SwiftUI

/// One ordinary (non-modal) guide window shared by both permissions. Showing a
/// missing permission replaces the content and brings the same window forward;
/// the shortcut that needed it has already ended.
@MainActor
final class PermissionGuideWindowController: NSWindowController, NSWindowDelegate, PermissionGuiding {
    private let interfaceLanguageSettings: InterfaceLanguageSettings
    private let windowPresenter: any ForegroundWindowPresenting
    private var shownPermission: PermissionGuidePermission?

    init(
        interfaceLanguageSettings: InterfaceLanguageSettings,
        windowPresenter: any ForegroundWindowPresenting = ForegroundWindowPresenter.shared
    ) {
        self.interfaceLanguageSettings = interfaceLanguageSettings
        self.windowPresenter = windowPresenter
        let window = PermissionGuideWindow(
            contentRect: CGRect(x: 0, y: 0, width: 520, height: 410),
            styleMask: [.titled, .closable],
            backing: .buffered,
            defer: false
        )
        WindowBranding.install(on: window, identifier: "permissionGuideWindow")
        window.isReleasedWhenClosed = false
        window.collectionBehavior = [.moveToActiveSpace]
        super.init(window: window)
        window.delegate = self
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    func show(_ permission: PermissionGuidePermission, onContinue: @escaping @MainActor () -> Void) {
        guard let window else { return }
        let contentView = NSHostingView(rootView: PermissionGuideView(
            configuration: PermissionGuideConfiguration(permission: permission),
            interfaceLanguageSettings: interfaceLanguageSettings,
            onContinue: { [weak self] in
                self?.close()
                onContinue()
            }
        ))
        window.contentView = contentView
        window.setContentSize(contentView.fittingSize)
        if !window.isVisible { window.center() }
        shownPermission = permission
        windowPresenter.present(window)
    }

    func dismiss(_ permission: PermissionGuidePermission) {
        guard shownPermission == permission else { return }
        close()
    }

    func windowWillClose(_ notification: Notification) {
        shownPermission = nil
    }
}

private final class PermissionGuideWindow: NSWindow {
    // Escape only closes the guide; it never requests the permission.
    override func cancelOperation(_ sender: Any?) {
        performClose(sender)
    }
}
