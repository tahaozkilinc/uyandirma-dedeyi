// CI denetimi: sahne gercekten cizildi mi, yazi tipi yuklendi mi, JS hatasi var mi?
import AppKit
import Vision

let dir = CommandLine.arguments[1]
var failed = false
func report(_ ok: Bool, _ text: String) { print("::\(ok ? "notice" : "error")::\(text)"); if !ok { failed = true } }

let log = (try? String(contentsOfFile: dir + "/konsol.txt", encoding: .utf8)) ?? ""
let lines = log.split(separator: "\n").filter { $0.contains("DEDE ") }
report(lines.filter { $0.contains("ready") && $0.contains("yazi tipi true") }.count == 4, "Acilis kayitlari: " + lines.joined(separator: " / "))
let areas = log.components(separatedBy: "DEDE ready").dropFirst().map { $0.range(of: "guvenli [1-9]", options: .regularExpression) != nil }
report(areas.count == 4 && !areas.contains(false), "Guvenli alan her acilista olculdu: \(areas)")
report(!lines.contains { $0.contains("DEDE error") }, "JS hatasi denetimi")

for name in ["kapak", "bolum-0", "bolum-13", "bolum-23"] {
    guard let image = NSImage(contentsOfFile: "\(dir)/\(name).png"), let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { report(false, name + ": goruntu yok"); continue }
    let bitmap = NSBitmapImageRep(cgImage: cg)
    var colors = Set<Int>()
    for x in stride(from: 0, to: cg.width, by: 12) { for y in stride(from: 0, to: cg.height, by: 12) {
        if let c = bitmap.colorAt(x: x, y: y) { colors.insert(Int(c.redComponent * 15) << 8 | Int(c.greenComponent * 15) << 4 | Int(c.blueComponent * 15)) }
    } }
    let request = VNRecognizeTextRequest(); request.recognitionLanguages = ["tr-TR", "en-US"]
    try? VNImageRequestHandler(cgImage: cg).perform([request])
    let text = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " | ")
    report(colors.count > 120, "\(name): \(cg.width)x\(cg.height), \(colors.count) renk, okunan: \(text)")
}
exit(failed ? 1 : 0)
