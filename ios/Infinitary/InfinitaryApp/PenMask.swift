import CoreGraphics
import Metal
import SwiftUI

/// A shape's coverage cut once from a path, for a shape the pen's convex polygons cannot draw: a non-convex outline
/// with holes. `ScenePen.fill(_:with:)` draws `bounds` tinted by a colour: the graphics chip samples a texture of the
/// mask's mipmaps, made once per render device, and the Core Graphics pen samples the same levels the same way, since
/// Core Graphics' own image scaling would give pictures that differ at every edge.
final class PenMask: @unchecked Sendable {
    /// One mip level's coverage, top row first.
    struct Level { let width, height: Int; let bytes: [UInt8] }

    /// The rectangle the mask covers, in the units of the path it was cut from.
    let bounds: CGRect
    /// Level 0 is the full resolution; each level after it halves the last.
    let levels: [Level]
    private let lock = NSLock()
    nonisolated(unsafe) private var textures: [(device: MTLDevice, texture: MTLTexture)] = []

    /// Rasterizes `path` with the non-zero rule over `bounds`, `longSide` pixels along the longer side.
    init(_ path: Path, bounds: CGRect, longSide: Int) {
        let scale = CGFloat(max(1, longSide)) / max(bounds.width, bounds.height)
        let columns = max(1, Int((bounds.width * scale).rounded(.up))), rows = max(1, Int((bounds.height * scale).rounded(.up)))
        var coverage = [UInt8](repeating: 0, count: columns * rows)
        coverage.withUnsafeMutableBytes { bytes in
            guard let cg = CGContext(data: bytes.baseAddress, width: columns, height: rows, bitsPerComponent: 8, bytesPerRow: columns,
                                     space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.alphaOnly.rawValue) else { return }
            cg.translateBy(x: 0, y: CGFloat(rows))
            cg.scaleBy(x: CGFloat(columns) / bounds.width, y: -CGFloat(rows) / bounds.height)
            cg.translateBy(x: -bounds.minX, y: -bounds.minY)
            cg.addPath(path.cgPath)
            cg.fillPath(using: .winding)
        }
        var chain = [Level(width: columns, height: rows, bytes: coverage)]
        while let above = chain.last, above.width > 1 || above.height > 1 {
            let width = max(1, above.width / 2), height = max(1, above.height / 2)
            var next = [UInt8](repeating: 0, count: width * height)
            for y in 0..<height {
                let top = min(2 * y, above.height - 1) * above.width, bottom = min(2 * y + 1, above.height - 1) * above.width
                for x in 0..<width {
                    let left = min(2 * x, above.width - 1), right = min(2 * x + 1, above.width - 1)
                    let sum = Int(above.bytes[top + left]) + Int(above.bytes[top + right]) + Int(above.bytes[bottom + left]) + Int(above.bytes[bottom + right])
                    next[y * width + x] = UInt8((sum + 2) / 4)
                }
            }
            chain.append(Level(width: width, height: height, bytes: next))
        }
        self.bounds = bounds
        levels = chain
    }

    /// The mask's texture on `device`, made on first use: single channel, every mipmap level filled from the CPU.
    func texture(on device: MTLDevice) -> MTLTexture? {
        lock.withLock {
            if let held = textures.first(where: { $0.device === device }) { return held.texture }
            let descriptor = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .r8Unorm, width: levels[0].width, height: levels[0].height, mipmapped: true)
            descriptor.usage = .shaderRead
            guard let texture = device.makeTexture(descriptor: descriptor) else { return nil }
            for (index, level) in levels.enumerated() {
                texture.replace(region: MTLRegionMake2D(0, 0, level.width, level.height), mipmapLevel: index, withBytes: level.bytes, bytesPerRow: level.width)
            }
            textures.append((device, texture))
            return texture
        }
    }

    /// What the graphics chip draws for `bounds` under `toDevice`, for the device pixels of `area` it covers: a pixel is
    /// covered when its centre lies in the rectangle, and its coverage is the mask sampled trilinearly, clamped at the
    /// edge, at the level the rectangle's size on screen asks for. Rows run top down, in an image of `rect`'s size.
    func resampled(under toDevice: CGAffineTransform, within area: CGRect) -> (image: CGImage, rect: CGRect)? {
        let box = bounds.applying(toDevice).intersection(area).integral
        guard !box.isNull, box.width >= 1, box.height >= 1, abs(toDevice.a * toDevice.d - toDevice.b * toDevice.c) > 1e-9 else { return nil }
        let toTexture = toDevice.inverted().concatenating(CGAffineTransform(translationX: -bounds.minX, y: -bounds.minY))
            .concatenating(CGAffineTransform(scaleX: 1 / bounds.width, y: 1 / bounds.height))
        let width = Int(box.width), height = Int(box.height), first = levels[0]
        let (a, b, c, d) = (Float(toTexture.a), Float(toTexture.b), Float(toTexture.c), Float(toTexture.d))
        let (w, h) = (Float(first.width), Float(first.height))
        let lod = max(0, log2(max(hypot(a * w, b * h), hypot(c * w, d * h))))
        let level = min(Int(lod), levels.count - 1), fraction = level + 1 < levels.count ? lod - Float(level) : 0
        func sample(_ index: Int, _ s: Float, _ t: Float) -> Float {
            let level = levels[index], columns = level.width, rows = level.height
            let u = s * Float(columns) - 0.5, v = t * Float(rows) - 0.5
            let x = Int(u.rounded(.down)), y = Int(v.rounded(.down)), fx = u - Float(x), fy = v - Float(y)
            func at(_ column: Int, _ row: Int) -> Float { Float(level.bytes[min(max(row, 0), rows - 1) * columns + min(max(column, 0), columns - 1)]) }
            return (at(x, y) * (1 - fx) + at(x + 1, y) * fx) * (1 - fy) + (at(x, y + 1) * (1 - fx) + at(x + 1, y + 1) * fx) * fy
        }
        var pixels = [UInt8](repeating: 0, count: width * height)
        let (originX, originY) = (Int(box.minX), Int(box.minY))
        for row in 0..<height {
            let y = Float(originY + height - 1 - row) + 0.5
            for column in 0..<width {
                let x = Float(originX + column) + 0.5
                let s = Float(toTexture.a) * x + Float(toTexture.c) * y + Float(toTexture.tx)
                let t = Float(toTexture.b) * x + Float(toTexture.d) * y + Float(toTexture.ty)
                guard s >= 0, s < 1, t >= 0, t < 1 else { continue }
                var value = sample(level, s, t)
                if fraction > 0 { value += (sample(level + 1, s, t) - value) * fraction }
                pixels[row * width + column] = UInt8(max(0, min(255, value.rounded())))
            }
        }
        guard let image = CGDataProvider(data: Data(pixels) as CFData).flatMap({
            CGImage(maskWidth: width, height: height, bitsPerComponent: 8, bitsPerPixel: 8, bytesPerRow: width, provider: $0, decode: [1, 0], shouldInterpolate: false)
        }) else { return nil }
        return (image, box)
    }
}
