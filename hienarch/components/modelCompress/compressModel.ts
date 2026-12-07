import {Document, Logger, WebIO, type Transform} from '@gltf-transform/core'
import {ALL_EXTENSIONS, EXTTextureWebP} from '@gltf-transform/extensions'
import {
  dedup,
  flatten,
  instance,
  join,
  meshopt,
  palette,
  prune,
  resample,
  sparse,
  weld,
} from '@gltf-transform/functions'
import {MeshoptDecoder, MeshoptEncoder} from 'meshoptimizer'

/**
 * Same settings Bảo used by hand on 2026-12-07 (7 models, 62.6 MB -> 8.9 MB):
 *   gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp --simplify false
 * i.e. the CLI `optimize` pipeline without simplification, textures re-encoded as WebP
 * and fitted inside 2048 px, geometry compressed with EXT_meshopt_compression (level high).
 * The website loads models with drei's useGLTF, which decodes meshopt and WebP out of the box.
 */
export const TEXTURE_MAX_SIZE = 2048
export const WEBP_QUALITY = 0.8

/** Re-encodes one image. Returns null to keep the original bytes. */
export type TextureEncoder = (
  image: Uint8Array,
  mimeType: string,
  maxSize: number,
) => Promise<{image: Uint8Array; mimeType: string} | null>

export type CompressStage = 'read' | 'geometry' | 'textures' | 'meshopt' | 'write'

export interface CompressResult {
  output: Uint8Array
  inputBytes: number
  outputBytes: number
}

const IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp'])

/** Converts textures to WebP with the given encoder, skipping any that would grow. */
function webpTextures(encode: TextureEncoder): Transform {
  return async function webpTextures(document: Document) {
    const textures = document.getRoot().listTextures()
    for (const texture of textures) {
      const src = texture.getImage()
      const mime = texture.getMimeType()
      if (!src || !IMAGE_MIME.has(mime)) continue
      const out = await encode(src, mime, TEXTURE_MAX_SIZE)
      if (!out || out.image.byteLength >= src.byteLength) continue
      texture.setImage(out.image).setMimeType(out.mimeType)
      const uri = texture.getURI()
      if (uri) texture.setURI(uri.replace(/\.(png|jpe?g|webp)$/i, '.webp'))
    }
    const webp = document.createExtension(EXTTextureWebP)
    if (textures.some((t) => t.getMimeType() === 'image/webp')) webp.setRequired(true)
    else webp.dispose()
  }
}

export function isGlb(bytes: Uint8Array): boolean {
  // "glTF" magic
  return bytes[0] === 0x67 && bytes[1] === 0x6c && bytes[2] === 0x54 && bytes[3] === 0x46
}

function hasDraco(bytes: Uint8Array): boolean {
  const head = new TextDecoder().decode(bytes.subarray(0, Math.min(bytes.byteLength, 2_000_000)))
  return head.includes('"KHR_draco_mesh_compression"')
}

export async function compressModel(
  input: Uint8Array,
  encodeTexture: TextureEncoder | null,
  onStage: (stage: CompressStage) => void = () => {},
): Promise<CompressResult> {
  await MeshoptDecoder.ready
  await MeshoptEncoder.ready
  const io = new WebIO()
    .setLogger(new Logger(Logger.Verbosity.WARN))
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'meshopt.decoder': MeshoptDecoder,
      'meshopt.encoder': MeshoptEncoder,
    })

  onStage('read')
  let document: Document
  if (hasDraco(input)) {
    throw new Error(
      'File đã được nén bằng Draco nên không nén lại được. Hãy dùng file gốc xuất từ phần mềm.',
    )
  }
  if (isGlb(input)) {
    document = await io.readBinary(input)
  } else {
    // .gltf with every buffer and image embedded as data: URIs
    const json = JSON.parse(new TextDecoder().decode(input))
    document = await io.readJSON({json, resources: {}})
  }

  onStage('geometry')
  await document.transform(
    dedup(),
    instance(),
    palette(),
    flatten(),
    join(),
    weld(),
    resample(),
    prune({keepAttributes: false, keepIndices: false, keepLeaves: false, keepSolidTextures: false}),
    sparse(),
  )

  if (encodeTexture) {
    onStage('textures')
    await document.transform(webpTextures(encodeTexture))
  }

  onStage('meshopt')
  await document.transform(meshopt({encoder: MeshoptEncoder, level: 'high'}))

  onStage('write')
  const output = await io.writeBinary(document)
  return {output, inputBytes: input.byteLength, outputBytes: output.byteLength}
}
