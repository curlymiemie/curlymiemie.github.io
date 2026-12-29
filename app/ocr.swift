// 讀出截圖上的字和位置（0＝最上面，100＝最下面）
import Foundation
import Vision
import AppKit
let img = NSImage(contentsOfFile: CommandLine.arguments[1])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
print("檢查｜截圖 \(img.width)x\(img.height)")
let q = VNRecognizeTextRequest(); q.recognitionLanguages = ["zh-Hant", "en-US"]; q.recognitionLevel = .accurate
try VNImageRequestHandler(cgImage: img).perform([q])
for o in q.results ?? [] { let b = o.boundingBox; print("檢查｜", Int((1 - b.maxY) * 100), Int(b.minX * 100), o.topCandidates(1).first?.string ?? "") }
