import AppKit

/// ReSurf's Monolith: two windows joined become one page, a list of links beside the page they open. The
/// window showing search results is the list (neither, or both: the first one, left or on top); a link
/// followed there opens beside it, in the other's tab, which shows it. Both without their side buttons and
/// tabs' dashes. Apart again, each is a window of its own.
enum Ties {
    private static var all: [SurfWindow] { NSApp.windows.compactMap { $0 as? SurfWindow } }

    static func start() {
        NotificationCenter.default.addObserver(forName: Monolith.changed, object: nil, queue: .main) { _ in
            for w in all { w.main.joined = Monolith.joined(w) }
        }
    }

    static func partner(of v: SurfView) -> SurfView? { (Monolith.partner(of: v.window) as? SurfWindow)?.main }

    /// whether the links followed in `v` open beside it
    static func sends(_ v: SurfView) -> Bool {
        guard let other = partner(of: v) else { return false }
        if v.showsResults != other.showsResults { return v.showsResults }
        return Monolith.leads(v.window)
    }
}
