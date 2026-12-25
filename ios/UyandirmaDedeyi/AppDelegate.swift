import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameViewController()
        window.makeKeyAndVisible()
        self.window = window
    }

    private var game: GameViewController? { window?.rootViewController as? GameViewController }
    func sceneDidBecomeActive(_ scene: UIScene) { game?.resume() }
    func sceneWillResignActive(_ scene: UIScene) { game?.pause() }
}
