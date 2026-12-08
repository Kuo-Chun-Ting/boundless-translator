import Foundation

enum WebsiteLink: String {
    case support
    case featureDemos = "features"
    case setupGuide = "setup"

    static let root = URL(string: "https://kuo-chun-ting.github.io/boundless-translator/")!

    func url(languageIdentifier: String) -> URL {
        Self.root.appending(path: "go/\(rawValue)/", directoryHint: .isDirectory)
            .appending(queryItems: [URLQueryItem(name: "lang", value: languageIdentifier)])
    }
}
