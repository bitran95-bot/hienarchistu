import {useCallback, useEffect, useRef, useState} from 'react'
import {set, unset, useClient, type FileInputProps} from 'sanity'
import {Box, Button, Card, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {DocumentIcon, TrashIcon, UploadIcon} from '@sanity/icons'
import type {WorkerMessage} from './modelCompress/compress.worker'

const API_VERSION = '2025-01-01'
const COMPRESSED_TAG = 'Nén tự động'

type Asset = {
  _id: string
  originalFilename?: string
  size?: number
  url?: string
  description?: string
}

type Status =
  | {kind: 'idle'}
  | {kind: 'working'; label: string}
  | {kind: 'done'; inputBytes: number; outputBytes: number}
  | {kind: 'error'; message: string; file: File}

const STAGE_LABELS: Record<string, string> = {
  read: 'Đang đọc file…',
  geometry: 'Đang gộp và dọn hình học…',
  textures: 'Đang nén ảnh texture sang WebP…',
  meshopt: 'Đang nén hình học (meshopt)…',
  write: 'Đang ghi file…',
}

export function formatMB(bytes: number): string {
  return `${(bytes / 1024 / 1024).toLocaleString('vi-VN', {maximumFractionDigits: 1, minimumFractionDigits: 1})} MB`
}

function savingText(inputBytes: number, outputBytes: number): string {
  const pct = Math.round((1 - outputBytes / inputBytes) * 100)
  return `${formatMB(inputBytes)} → ${formatMB(outputBytes)} (giảm ${pct}%)`
}

function runWorker(file: File, onStage: (stage: string) => void) {
  return new Promise<{output: ArrayBuffer; inputBytes: number; outputBytes: number}>(
    (resolve, reject) => {
      const worker = new Worker(new URL('./modelCompress/compress.worker.ts', import.meta.url), {
        type: 'module',
      })
      worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
        const msg = event.data
        if (msg.type === 'stage') return onStage(msg.stage)
        worker.terminate()
        if (msg.type === 'done') resolve(msg)
        else reject(new Error(msg.message))
      }
      worker.onerror = (event) => {
        worker.terminate()
        reject(new Error(event.message || 'Không chạy được bộ nén.'))
      }
      file.arrayBuffer().then(
        (input) => worker.postMessage({input}, [input]),
        (error) => reject(error),
      )
    },
  )
}

/**
 * Upload field for project 3D models. The chosen .glb is compressed in the browser
 * (gltf-transform: meshopt geometry + WebP textures) before it is uploaded, so the
 * heavy original never reaches Sanity.
 */
export function ModelFileInput(props: FileInputProps) {
  const {value, onChange, readOnly} = props
  const client = useClient({apiVersion: API_VERSION})
  const fileInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>({kind: 'idle'})
  const [asset, setAsset] = useState<Asset | null>(null)
  const assetRef = value?.asset?._ref

  useEffect(() => {
    if (!assetRef) return setAsset(null)
    let alive = true
    client
      .fetch<Asset | null>('*[_id == $id][0]{_id, originalFilename, size, url, description}', {
        id: assetRef,
      })
      .then((doc) => alive && setAsset(doc))
      .catch(() => alive && setAsset(null))
    return () => {
      alive = false
    }
  }, [assetRef, client])

  const upload = useCallback(
    async (body: Blob, filename: string, description?: string) => {
      const contentType = /\.gltf$/i.test(filename) ? 'model/gltf+json' : 'model/gltf-binary'
      setStatus({kind: 'working', label: 'Đang tải lên Sanity…'})
      const doc = await client.assets.upload('file', body, {
        filename,
        contentType,
        description,
      })
      onChange(set({_type: 'file', asset: {_type: 'reference', _ref: doc._id}}))
    },
    [client, onChange],
  )

  const handleFile = useCallback(
    async (file: File) => {
      setStatus({kind: 'working', label: STAGE_LABELS.read})
      try {
        const result = await runWorker(file, (stage) =>
          setStatus({kind: 'working', label: STAGE_LABELS[stage] || 'Đang nén…'}),
        )
        const name = file.name.replace(/\.gltf$/i, '.glb')
        if (result.outputBytes >= result.inputBytes) {
          // Already optimal: keep the original bytes.
          await upload(file, name)
          setStatus({kind: 'done', inputBytes: file.size, outputBytes: file.size})
          return
        }
        await upload(
          new Blob([result.output], {type: 'model/gltf-binary'}),
          name,
          `${COMPRESSED_TAG}: ${savingText(result.inputBytes, result.outputBytes)}`,
        )
        setStatus({kind: 'done', inputBytes: result.inputBytes, outputBytes: result.outputBytes})
      } catch (error) {
        setStatus({
          kind: 'error',
          message: error instanceof Error ? error.message : String(error),
          file,
        })
      }
    },
    [upload],
  )

  const uploadOriginal = useCallback(
    async (file: File) => {
      try {
        await upload(file, file.name)
        setStatus({kind: 'done', inputBytes: file.size, outputBytes: file.size})
      } catch (error) {
        setStatus({
          kind: 'error',
          message: error instanceof Error ? error.message : String(error),
          file,
        })
      }
    },
    [upload],
  )

  const busy = status.kind === 'working'

  return (
    <Stack space={3}>
      {assetRef && (
        <Card padding={3} radius={2} border tone="transparent">
          <Flex align="center" gap={3}>
            <Text size={2}>
              <DocumentIcon />
            </Text>
            <Stack space={2} flex={1}>
              <Text size={1} weight="medium" textOverflow="ellipsis">
                {asset?.url ? (
                  <a href={asset.url} target="_blank" rel="noreferrer">
                    {asset.originalFilename || 'model.glb'}
                  </a>
                ) : (
                  asset?.originalFilename || 'Đang tải thông tin file…'
                )}
              </Text>
              {asset?.size != null && (
                <Text size={1} muted>
                  {asset.description?.startsWith(COMPRESSED_TAG)
                    ? asset.description
                    : `${formatMB(asset.size)} · chưa nén tự động`}
                </Text>
              )}
            </Stack>
            {!readOnly && (
              <Button
                icon={TrashIcon}
                mode="bleed"
                tone="critical"
                title="Gỡ file mô hình"
                disabled={busy}
                onClick={() => {
                  onChange(unset())
                  setStatus({kind: 'idle'})
                }}
              />
            )}
          </Flex>
        </Card>
      )}

      {!readOnly && (
        <Flex gap={2} align="center" wrap="wrap">
          <Button
            icon={busy ? undefined : UploadIcon}
            text={assetRef ? 'Thay file .glb (tự nén)' : 'Chọn file .glb (tự nén)'}
            mode="ghost"
            disabled={busy}
            onClick={() => fileInput.current?.click()}
          />
          <input
            ref={fileInput}
            type="file"
            accept=".glb,.gltf"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) handleFile(file)
            }}
          />
          {busy && (
            <Flex align="center" gap={2}>
              <Spinner muted />
              <Text size={1} muted>
                {status.label}
              </Text>
            </Flex>
          )}
        </Flex>
      )}

      {status.kind === 'done' && (
        <Card padding={3} radius={2} tone="positive">
          <Text size={1}>
            {status.outputBytes < status.inputBytes
              ? `Đã nén và tải lên: ${savingText(status.inputBytes, status.outputBytes)}`
              : `File đã gọn sẵn, tải lên nguyên bản (${formatMB(status.inputBytes)}).`}
          </Text>
        </Card>
      )}

      {status.kind === 'error' && (
        <Card padding={3} radius={2} tone="critical">
          <Stack space={3}>
            <Text size={1}>Không nén được: {status.message}</Text>
            <Box>
              <Button
                text={`Tải file gốc không nén (${formatMB(status.file.size)})`}
                mode="ghost"
                tone="critical"
                onClick={() => uploadOriginal(status.file)}
              />
            </Box>
          </Stack>
        </Card>
      )}
    </Stack>
  )
}
