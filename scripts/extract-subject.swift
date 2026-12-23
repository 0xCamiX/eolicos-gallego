/// Extrae el sujeto principal de una foto con fondo transparente (PNG).
/// Usa Vision (VNGenerateForegroundInstanceMaskRequest, macOS 14+).
/// Uso: swift scripts/extract-subject.swift <entrada.jpg> <salida.png>
import CoreImage
import Foundation
import Vision

guard CommandLine.arguments.count == 3 else {
  fputs("Uso: swift extract-subject.swift <entrada> <salida.png>\n", stderr)
  exit(1)
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2])

guard
  let image = CIImage(
    contentsOf: inputURL,
    options: [.applyOrientationProperty: true]
  )
else {
  fputs("No se pudo leer la imagen: \(inputURL.path)\n", stderr)
  exit(1)
}

let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])

guard let observation = request.results?.first else {
  fputs("Vision no encontró un sujeto en la imagen\n", stderr)
  exit(1)
}

let buffer = try observation.generateMaskedImage(
  ofInstances: observation.allInstances,
  from: handler,
  croppedToInstancesExtent: true
)

let result = CIImage(cvPixelBuffer: buffer)
let context = CIContext()
guard
  let png = context.pngRepresentation(
    of: result,
    format: .RGBA8,
    colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!
  )
else {
  fputs("No se pudo generar el PNG\n", stderr)
  exit(1)
}

try png.write(to: outputURL)
print("ok \(outputURL.path) — \(Int(result.extent.width))x\(Int(result.extent.height))")
