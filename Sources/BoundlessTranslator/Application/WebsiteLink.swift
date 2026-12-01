import Foundation

/// Official website pages the App opens. Every edition uses the same site;
/// pages open in Traditional or Simplified Chinese for those interface
/// languages and in English for every other language.
enum WebsiteLink {
    case support
    case featureDemos
    case setupGuide

    static let root = URL(string: "https://kuo-chun-ting.github.io/boundless-translator/")!

    func url(languageIdentifier: String) -> URL {
        let locale = Self.siteLocale(for: languageIdentifier)
        // The English home page is the site root; the other pages live under /en/.
        let path = switch self {
        case .support: "\(locale)/support/"
        case .setupGuide: "\(locale)/setup/"
        case .featureDemos: locale == "en" ? "#features" : "\(locale)/#features"
        }
        return URL(string: path, relativeTo: Self.root)!.absoluteURL
    }

    private static func siteLocale(for languageIdentifier: String) -> String {
        let language = Locale.Language(identifier: languageIdentifier)
        guard language.languageCode == .chinese else { return "en" }
        return language.script == .hanSimplified ? "zh-cn" : "zh-tw"
    }
}
