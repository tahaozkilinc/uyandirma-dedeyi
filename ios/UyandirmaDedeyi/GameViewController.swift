import AVFoundation
import StoreKit
import UIKit
import WebKit

/// Oyunu paketteki `web` klasorunden acar; ag kullanmaz.
/// JS tarafi `webkit.messageHandlers.dede` ile titresim ve kayit ister.
final class GameViewController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private static let saveKey = "kayit"
    private let haptics = Haptics()
    private var webView: WKWebView!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    /// Alt kenardan baslayan surukleme oyunu kapatmasin.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        let curtain = UIColor(named: "Perde") ?? .black
        view.backgroundColor = curtain
        // Sessiz anahtarina uyar, kullanicinin muzigini kesmez.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "dede")

        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = curtain
        webView.scrollView.backgroundColor = curtain
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.alpha = 0
        view.addSubview(webView)
        load()
    }

    private func load() {
        guard let index = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") else {
            assertionFailure("web klasoru pakette yok"); return
        }
        let controller = webView.configuration.userContentController
        controller.removeAllUserScripts()
        var script = ""
        if let save = UserDefaults.standard.string(forKey: Self.saveKey),
           let data = try? JSONEncoder().encode(save), let literal = String(data: data, encoding: .utf8) {
            script += "window.__UD_SAVE__ = \(literal);"
        }
        #if DEBUG
        // Ekran goruntusu icin: `-UDStart 23` dogrudan 24. bolumu acar.
        if UserDefaults.standard.object(forKey: "UDStart") != nil {
            script += "window.__UD_START__ = \(UserDefaults.standard.integer(forKey: "UDStart"));"
        }
        #endif
        controller.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView.loadFileURL(index, allowingReadAccessTo: index.deletingLastPathComponent())
    }

    func pause() { haptics.drag(0); webView?.evaluateJavaScript("window.G && G.pause && G.pause()") }
    func resume() { haptics.start(); webView?.evaluateJavaScript("window.G && G.resume && G.resume()") }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        func number(_ key: String) -> Float { (body[key] as? NSNumber)?.floatValue ?? 0 }
        #if DEBUG
        if let info = body["info"] as? String { print("DEDE \(type): \(info)"); fflush(stdout) }
        #endif
        switch type {
        case "hit": haptics.hit(intensity: number("i"), sharpness: number("s"))
        case "drag": haptics.drag(number("i"))
        case "save": if let data = body["data"] as? String { UserDefaults.standard.set(data, forKey: Self.saveKey) }
        case "degerlendir":
            // Ilk perde bitince, kutlamadan sonra; gosterip gostermeyecegine iOS karar verir.
            DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
                if let scene = self?.view.window?.windowScene { SKStoreReviewController.requestReview(in: scene) }
            }
        case "ready": UIView.animate(withDuration: 0.25) { self.webView.alpha = 1 }
        default: break
        }
    }

    /// Bellek baskisinda icerik sureci dusebilir: son kayitla yeniden ac.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }
}
