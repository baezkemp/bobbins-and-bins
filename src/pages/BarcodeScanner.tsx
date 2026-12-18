import { useEffect, useState } from 'react'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import Header from '../components/layout/Header'
import '../styles/BarcodeScanner.css'

interface BarcodeScannerProps {
  onBack: () => void
  onSettings: () => void
  onManualEntry: (barcode: string) => void
}

function BarcodeScanner({
  onBack,
  onSettings,
  onManualEntry,
}: BarcodeScannerProps) {
  const [scanAttempt, setScanAttempt] = useState(0)
  const [scannedBarcode, setScannedBarcode] = useState('')
  const [manualBarcode, setManualBarcode] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [cameraStatus, setCameraStatus] = useState<
    'starting' | 'scanning' | 'scanned' | 'error'
  >('starting')

  useEffect(() => {
    let cancelled = false
    let hasScanned = false
    let scanner: Html5Qrcode | null = null

    async function stopScanner() {
      if (!scanner) return

      try {
        if (scanner.isScanning) {
          await scanner.stop()
        }
      } catch (error) {
        console.error('Could not stop barcode scanner:', error)
      } finally {
        try {
          scanner.clear()
        } catch (error) {
          console.error('Could not clear barcode scanner:', error)
        }

        // Explicitly release any remaining camera tracks.
        document
          .querySelectorAll<HTMLVideoElement>('#barcode-reader video')
          .forEach((video) => {
            const stream = video.srcObject as MediaStream | null

            stream?.getTracks().forEach((track) => track.stop())
            video.srcObject = null
          })
      }
    }

    async function startScanner() {
      setCameraStatus('starting')
      setCameraError('')

      try {
        scanner = new Html5Qrcode('barcode-reader', {
          verbose: false,
          formatsToSupport: [
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.ITF,
          ],
        })

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: (viewfinderWidth, viewfinderHeight) => ({
              width: Math.min(320, Math.floor(viewfinderWidth * 0.9)),
              height: Math.min(150, Math.floor(viewfinderHeight * 0.4)),
            }),
            aspectRatio: 1.777,
          },
          (decodedText) => {
            if (cancelled || hasScanned) return

            hasScanned = true
            setScannedBarcode(decodedText)
            setManualBarcode(decodedText)
            setCameraStatus('scanned')

            void stopScanner()
          },
          () => {
            // No barcode found in this frame. Keep scanning.
          },
        )

        if (cancelled || hasScanned) {
          await stopScanner()
        } else {
          setCameraStatus('scanning')
        }
      } catch (error) {
        if (cancelled) {
          await stopScanner()
          return
        }

        console.error('Could not start barcode scanner:', error)
        setCameraStatus('error')
        setCameraError(
          'We could not access your camera. Check your browser permissions and try again, or enter the barcode manually.',
        )
      }
    }

    void startScanner()

    return () => {
      cancelled = true
      void stopScanner()
    }
  }, [scanAttempt])

  function handleRetry() {
    setScannedBarcode('')
    setManualBarcode('')
    setCameraError('')
    setScanAttempt((current) => current + 1)
  }

  function handleContinue() {
    onManualEntry(manualBarcode.trim())
  }

  return (
    <main className="barcode-scanner-page">
      <div className="barcode-scanner-shell">
        <Header onBack={onBack} onSettings={onSettings} />

        <section className="barcode-scanner-heading">
          <p className="barcode-scanner-eyebrow">Grow your stash</p>
          <h1>Scan a barcode</h1>
          <p>
            Hold the product barcode in front of your camera. We’ll use it to
            help identify your supply.
          </p>
        </section>

        <section className="barcode-scanner-card">
          <div className="barcode-scanner-instruction">
            <span className="barcode-scanner-camera-icon" aria-hidden="true">
              ▣
            </span>
            <h2>
              {cameraStatus === 'scanned'
                ? 'Barcode captured!'
                : 'Line up the barcode'}
            </h2>
            <p>
              {cameraStatus === 'starting'
                ? 'Opening your camera...'
                : cameraStatus === 'scanning'
                  ? 'Keep the barcode inside the scanning area.'
                  : cameraStatus === 'scanned'
                    ? 'We’ve captured the barcode.'
                    : 'The camera is unavailable right now.'}
            </p>
          </div>

          <div className="barcode-reader-frame">
            <div id="barcode-reader" />
          </div>

          {cameraError && (
            <p className="barcode-scanner-error" role="alert">
              {cameraError}
            </p>
          )}

          {scannedBarcode && (
            <div className="barcode-scanner-result" role="status">
              <span>Barcode</span>
              <strong>{scannedBarcode}</strong>
            </div>
          )}

          <div className="barcode-scanner-actions">
            {cameraStatus === 'scanned' ? (
              <>
                <button
                  className="button button-primary"
                  type="button"
                  onClick={handleContinue}
                >
                  Continue with Barcode
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={handleRetry}
                >
                  Try Scanning Again
                </button>
              </>
            ) : (
              <button
                className="button button-secondary"
                type="button"
                onClick={handleRetry}
                disabled={cameraStatus === 'starting'}
              >
                Try Scanning Again
              </button>
            )}
          </div>
        </section>

        <section className="barcode-manual-section">
          <h2>Having trouble scanning?</h2>
          <p>You can enter the barcode yourself or add the product manually.</p>

          <label htmlFor="manual-barcode">Enter barcode manually</label>
          <input
            id="manual-barcode"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={manualBarcode}
            onChange={(event) => setManualBarcode(event.target.value)}
            placeholder="Type the numbers under the barcode"
          />

          <button
            className="button button-secondary"
            type="button"
            onClick={handleContinue}
            disabled={!manualBarcode.trim()}
          >
            Continue with Barcode
          </button>

          <button
            className="barcode-manual-link"
            type="button"
            onClick={() => onManualEntry('')}
          >
            Enter Product Manually
          </button>
        </section>
      </div>
    </main>
  )
}

export default BarcodeScanner
