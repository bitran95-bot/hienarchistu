/// <reference lib="webworker" />
import {compressModel, WEBP_QUALITY, type TextureEncoder} from './compressModel'

export type WorkerRequest = {input: ArrayBuffer}
export type WorkerMessage =
  | {type: 'stage'; stage: string}
  | {type: 'done'; output: ArrayBuffer; inputBytes: number; outputBytes: number}
  | {type: 'error'; message: string}

/** Resizes to fit maxSize and encodes WebP with the browser's own encoder. */
const encodeWebp: TextureEncoder = async (image, mimeType, maxSize) => {
  if (typeof OffscreenCanvas === 'undefined') return null
  const blob = new Blob([image as BlobPart], {type: mimeType})
  const probe = await createImageBitmap(blob)
  const scale = Math.min(1, maxSize / Math.max(probe.width, probe.height))
  const width = Math.max(1, Math.round(probe.width * scale))
  const height = Math.max(1, Math.round(probe.height * scale))
  probe.close()
  // Keep raw channel values: normal / roughness maps are data, not colour.
  const bitmap = await createImageBitmap(blob, {
    resizeWidth: width,
    resizeHeight: height,
    resizeQuality: 'high',
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none',
  })
  const canvas = new OffscreenCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const out = await canvas.convertToBlob({type: 'image/webp', quality: WEBP_QUALITY})
  // Safari cannot encode WebP and silently returns PNG: keep the original then.
  if (out.type !== 'image/webp') return null
  return {image: new Uint8Array(await out.arrayBuffer()), mimeType: 'image/webp'}
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const post = (msg: WorkerMessage, transfer: Transferable[] = []) =>
    (self as unknown as DedicatedWorkerGlobalScope).postMessage(msg, transfer)
  try {
    const result = await compressModel(new Uint8Array(event.data.input), encodeWebp, (stage) =>
      post({type: 'stage', stage}),
    )
    const output = result.output.slice().buffer
    post({type: 'done', output, inputBytes: result.inputBytes, outputBytes: result.outputBytes}, [
      output,
    ])
  } catch (error) {
    post({type: 'error', message: error instanceof Error ? error.message : String(error)})
  }
}
