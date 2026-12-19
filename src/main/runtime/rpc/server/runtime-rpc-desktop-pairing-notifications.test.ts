import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { DesktopPairingNotification } from '../../../../shared/remote-runtime/pairing/desktop-pairing-notification'
import { OrcaRuntimeService } from '../../orca-runtime'
import { OrcaRuntimeRpcServer } from './runtime-rpc'
import { readRuntimeMetadata } from './runtime-metadata'
import { sendRequest } from './runtime-rpc-test-harness'

describe('desktop pairing notifications in local-only build', () => {
  // Invariant: the runtime RPC server offers no pairing offers and opens no WebSocket transport.
  it('refuses pairing offers and exposes no WebSocket transport', async () => {
    const userDataPath = mkdtempSync(join(tmpdir(), 'orca-desktop-pairing-notice-'))
    const server = new OrcaRuntimeRpcServer({
      runtime: new OrcaRuntimeService(),
      userDataPath,
      enableWebSocket: true,
      wsPort: 0
    })
    const notifications: DesktopPairingNotification[] = []
    server.setOnDesktopPairingNotification((notification) => {
      notifications.push(notification)
    })
    await server.start()
    try {
      const offer = server.createPairingOffer({
        address: '127.0.0.1',
        scope: 'runtime',
        name: 'Desktop Offer'
      })
      expect(offer.available).toBe(false)
      expect(notifications).toEqual([])
      const metadata = readRuntimeMetadata(userDataPath)!
      expect(metadata.transports.some((t) => t.kind === 'websocket')).toBe(false)
      const rpcResponse = await sendRequest(metadata.transports[0]!.endpoint, {
        id: 'create-offer',
        authToken: metadata.authToken,
        method: 'pairing.createOffer',
        params: { scope: 'runtime', address: '127.0.0.1', rotate: true }
      })
      expect(rpcResponse.ok).toBe(false)
    } finally {
      await server.stop()
      rmSync(userDataPath, { recursive: true, force: true })
    }
  })
})
