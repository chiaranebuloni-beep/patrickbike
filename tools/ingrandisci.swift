// Ingrandimento 4x con la super risoluzione di macOS (VideoToolbox). Lavora in locale.
// uso: ingrandisci <cartella-uscita> file...
import Foundation
import VideoToolbox
import CoreImage
import CoreMedia

func buffer(_ attrs: [String: Any], _ w: Int, _ h: Int) -> CVPixelBuffer {
  var a = attrs
  a[kCVPixelBufferWidthKey as String] = w; a[kCVPixelBufferHeightKey as String] = h
  var fmt: OSType = kCVPixelFormatType_32BGRA
  if let f = a[kCVPixelBufferPixelFormatTypeKey as String] as? [OSType] { fmt = f[0] }
  else if let f = a[kCVPixelBufferPixelFormatTypeKey as String] as? OSType { fmt = f }
  var pb: CVPixelBuffer?
  CVPixelBufferCreate(nil, w, h, fmt, a as CFDictionary, &pb)
  return pb!
}

@main struct App {
  static func main() async {
    var args = Array(CommandLine.arguments.dropFirst())
    let out = URL(fileURLWithPath: args.removeFirst())
    guard VTSuperResolutionScalerConfiguration.isSupported else { print("non supportato"); exit(2) }
    print("fattori", VTSuperResolutionScalerConfiguration.supportedScaleFactors)
    let ctx = CIContext()
    let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
    for f in args {
      let url = URL(fileURLWithPath: f)
      guard let img = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("illeggibile", f); continue }
      let w = Int(img.extent.width), h = Int(img.extent.height)
      guard let cfg = VTSuperResolutionScalerConfiguration(frameWidth: w, frameHeight: h, scaleFactor: 4, inputType: .image,
        usePrecomputedFlow: false, qualityPrioritization: .normal, revision: VTSuperResolutionScalerConfiguration.defaultRevision) else { print("dimensione non accettata", f, w, h); continue }
      if cfg.configurationModelStatus != .ready {
        print("preparo il modello di sistema…")
        do { try await cfg.downloadConfigurationModel() } catch { print("modello non disponibile:", error); exit(3) }
      }
      do {
        let proc = VTFrameProcessor()
        try proc.startSession(configuration: cfg)
        let src = buffer(cfg.sourcePixelBufferAttributes, w, h)
        let dst = buffer(cfg.destinationPixelBufferAttributes, w * 4, h * 4)
        ctx.render(img, to: src, bounds: img.extent, colorSpace: srgb)
        guard let p = VTSuperResolutionScalerParameters(sourceFrame: VTFrameProcessorFrame(buffer: src, presentationTimeStamp: .zero)!,
          previousFrame: nil, previousOutputFrame: nil, opticalFlow: nil, submissionMode: .random,
          destinationFrame: VTFrameProcessorFrame(buffer: dst, presentationTimeStamp: .zero)!) else { print("parametri", f); continue }
        try await proc.process(parameters: p)
        proc.endSession()
        let res = CIImage(cvPixelBuffer: dst, options: [.colorSpace: srgb])
        let dest = out.appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png")
        try ctx.writePNGRepresentation(of: res, to: dest, format: .RGBA8, colorSpace: srgb)
        print("ok", dest.lastPathComponent, w * 4, h * 4)
      } catch { print("errore", f, error) }
    }
  }
}
