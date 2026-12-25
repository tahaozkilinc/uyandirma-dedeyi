import CoreHaptics

/// Tek vuruslar ve parmak hareketine bagli surekli titresim.
final class Haptics {
    private var engine: CHHapticEngine?
    private var dragPlayer: CHHapticAdvancedPatternPlayer?
    private var dragging = false

    init() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        engine = try? CHHapticEngine()
        engine?.playsHapticsOnly = true
        engine?.stoppedHandler = { [weak self] _ in DispatchQueue.main.async { self?.forgetPlayer() } }
        engine?.resetHandler = { [weak self] in DispatchQueue.main.async { self?.forgetPlayer(); self?.start() } }
        start()
    }

    private func forgetPlayer() { dragPlayer = nil; dragging = false }

    func start() { try? engine?.start() }

    func hit(intensity: Float, sharpness: Float) {
        guard let engine = engine else { return }
        let event = CHHapticEvent(eventType: .hapticTransient, parameters: [
            CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity),
            CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness),
        ], relativeTime: 0)
        guard let pattern = try? CHHapticPattern(events: [event], parameters: []) else { return }
        start()
        try? engine.makePlayer(with: pattern).start(atTime: CHHapticTimeImmediate)
    }

    /// 0: sus. Buyudukce hem siddet hem keskinlik artar.
    func drag(_ level: Float) {
        guard let engine = engine else { return }
        if level <= 0 {
            if dragging { try? dragPlayer?.stop(atTime: CHHapticTimeImmediate); dragging = false }
            return
        }
        if dragPlayer == nil {
            let event = CHHapticEvent(eventType: .hapticContinuous, parameters: [
                CHHapticEventParameter(parameterID: .hapticIntensity, value: 1),
                CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.2),
            ], relativeTime: 0, duration: 20)
            guard let pattern = try? CHHapticPattern(events: [event], parameters: []) else { return }
            dragPlayer = try? engine.makeAdvancedPlayer(with: pattern)
            dragPlayer?.loopEnabled = true
        }
        if !dragging { start(); try? dragPlayer?.start(atTime: CHHapticTimeImmediate); dragging = true }
        try? dragPlayer?.sendParameters([
            CHHapticDynamicParameter(parameterID: .hapticIntensityControl, value: level, relativeTime: 0),
            CHHapticDynamicParameter(parameterID: .hapticSharpnessControl, value: level * 0.6, relativeTime: 0),
        ], atTime: CHHapticTimeImmediate)
    }
}
