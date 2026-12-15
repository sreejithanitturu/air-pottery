import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'
import readGesture from './readGesture'

function sendGesture(eventName, gesture) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: gesture }))
}

export default function HandCamera({ eventName = 'pottery-hand', shared = false }) {
  const videoRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [message, setMessage] = useState('Camera off. Trackpad controls are ready.')

  useEffect(() => {
    if (!enabled) return

    const video = videoRef.current
    let cancelled = false
    let stream
    let tracker
    let frame
    let lastTime = -1
    let lastCheck = -Infinity
    let pinching = false
    let visible = false
    let armed = false

    function fail(error) {
      if (cancelled) return
      setMessage(`Camera stopped: ${error.message}`)
      setEnabled(false)
    }

    function scan(now) {
      if (cancelled) return

      try {
        if (video.readyState >= 2 && video.currentTime !== lastTime && now - lastCheck >= 50) {
          lastTime = video.currentTime
          lastCheck = now

          const result = tracker.detectForVideo(video, now)
          const hand = result.landmarks[0]

          if (hand) {
            const gesture = readGesture(hand, pinching, video.videoWidth / video.videoHeight)
            pinching = gesture.pinching
            visible = true
            if (!pinching) armed = true

            if (armed) sendGesture(eventName, gesture)
            setMessage(!armed ? 'Open your fingers to begin.'
              : pinching ? (shared ? 'Painting · move your fingertip' : 'Holding clay · move sideways')
              : (shared ? 'Hand visible · pinch to paint' : 'Hand visible · pinch to grab'))
          } else {
            if (visible) sendGesture(eventName, null)
            visible = false
            pinching = false
            armed = false
            setMessage('Show one hand with your thumb and index finger apart.')
          }
        }

        frame = requestAnimationFrame(scan)
      } catch (error) {
        fail(error)
      }
    }

    async function start() {
      setMessage('Starting camera and loading the hand model…')
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false,
      })

      if (cancelled) {
        stream.getTracks().forEach(track => track.stop())
        return
      }

      video.srcObject = stream
      await video.play()
      const files = await FilesetResolver.forVisionTasks('/hand-tracking/wasm')
      if (cancelled) return

      tracker = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: '/hand-tracking/hand_landmarker.task' },
        runningMode: 'VIDEO',
        numHands: 1,
      })

      if (cancelled) {
        tracker.close()
        return
      }

      frame = requestAnimationFrame(scan)
    }

    start().catch(fail)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach(track => track.stop())
      video.srcObject = null
      tracker?.close()
      sendGesture(eventName, null)
    }
  }, [enabled, eventName, shared])

  return (
    <section className="camera-panel">
      <button onClick={() => {
        if (enabled) setMessage('Camera off. Trackpad controls are ready.')
        setEnabled(!enabled)
      }}>
        {enabled ? 'Turn camera off' : (shared ? 'Enable shared brush camera' : 'Enable hand controls')}
      </button>
      <p role="status">{message}</p>
      <video
        ref={videoRef}
        muted
        playsInline
        hidden={!enabled}
        style={{ width: 200, maxWidth: '100%', borderRadius: 12, transform: 'scaleX(-1)' }}
      />
    </section>
  )
}
