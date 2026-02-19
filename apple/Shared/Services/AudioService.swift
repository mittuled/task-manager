import Foundation
#if canImport(AudioToolbox)
import AudioToolbox
#endif

// MARK: - AudioService (T082)
// Plays a system sound on task completion.

final class AudioService: Sendable {

    static let shared = AudioService()

    private init() {}

    /// Play a brief system sound to indicate task completion.
    func playCompletionSound() {
        #if canImport(AudioToolbox)
        AudioServicesPlaySystemSound(1004) // System "ding" sound
        #endif
    }
}
