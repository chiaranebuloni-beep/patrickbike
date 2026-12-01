// Scontorno del soggetto principale con Vision di macOS (per oggetti pieni, es. il casco).
// uso: soggetto ingresso uscita.png
import Foundation
import Vision
import CoreImage
let a = Array(CommandLine.arguments.dropFirst())
let img = CIImage(contentsOf: URL(fileURLWithPath: a[0]))!
let h = VNImageRequestHandler(ciImage: img)
let req = VNGenerateForegroundInstanceMaskRequest()
try h.perform([req])
guard let r = req.results?.first else { print("nessun soggetto"); exit(1) }
let pb = try r.generateMaskedImage(ofInstances: r.allInstances, from: h, croppedToInstancesExtent: true)
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
try CIContext().writePNGRepresentation(of: CIImage(cvPixelBuffer: pb), to: URL(fileURLWithPath: a[1]), format: .RGBA8, colorSpace: srgb)
