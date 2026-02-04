import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../lib/api'

type GestureEvent = {
  t: number
  x: number
  y: number
  type: 'down'|'move'|'up'
}

export default function CaptureStudio() {
  const [title, setTitle] = useState('SME Session')
  const [notes, setNotes] = useState('')
  const [recording, setRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [gestures, setGestures] = useState<GestureEvent[]>([])
  const [status, setStatus] = useState<string>('')

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startTimeRef = useRef<number>(Date.now())

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')!
    ctx.clearRect(0,0,c.width,c.height)
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(52,211,153,0.9)'
    let drawing = false
    let last: {x:number;y:number}|null = null

    function getPos(e: PointerEvent) {
      if (!c) return { x: 0, y: 0 }
      const r = c.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }

    const onDown = (e: PointerEvent) => {
      drawing = true
      const p = getPos(e)
      last = p
      setGestures(g => [...g, { t: Date.now()-startTimeRef.current, x:p.x, y:p.y, type:'down'}])
    }
    const onMove = (e: PointerEvent) => {
      if (!drawing || !last) return
      const p = getPos(e)
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
      last = p
      setGestures(g => [...g, { t: Date.now()-startTimeRef.current, x:p.x, y:p.y, type:'move'}])
    }
    const onUp = (e: PointerEvent) => {
      if (!drawing) return
      drawing = false
      const p = getPos(e)
      setGestures(g => [...g, { t: Date.now()-startTimeRef.current, x:p.x, y:p.y, type:'up'}])
      last = null
    }

    c.addEventListener('pointerdown', onDown)
    c.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      c.removeEventListener('pointerdown', onDown)
      c.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  async function startRecording() {
    setStatus('')
    setAudioBlob(null)
    chunksRef.current = []
    startTimeRef.current = Date.now()
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mr = new MediaRecorder(stream)
    mediaRecorderRef.current = mr
    mr.ondataavailable = (e) => chunksRef.current.push(e.data)
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      setAudioBlob(blob)
      stream.getTracks().forEach(t => t.stop())
    }
    mr.start()
    setRecording(true)
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  async function submit() {
    if (!title.trim()) {
      setStatus('❌ Error: Please enter a title')
      return
    }

    try {
      // Step 1: Upload session
      setStatus('📤 Uploading session...')
      const form = new FormData()
      form.append('title', title)
      form.append('notes', notes)
      form.append('gestures', JSON.stringify(gestures))
      if (audioBlob) form.append('audio', audioBlob, 'audio.webm')
      if (imageFile) form.append('image', imageFile)
      if (videoFile) form.append('video', videoFile)

      const res = await api.post('/sessions', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      const sessionId = res.data._id

      // Step 2: Session saved
      setStatus('✅ Session saved!')
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Step 3: AI processing
      setStatus('🤖 AI is processing... (this may take 10-20 seconds)')
      
      const genRes = await api.post(`/sessions/${sessionId}/generate`)
      
      // Step 4: Done
      const count = genRes.data.count || 0
      setStatus(`✅ Done! Generated ${count} NeuroBullets`)
      
      // Redirect immediately
      await new Promise(resolve => setTimeout(resolve, 1000))
      window.location.href = `/sessions/${sessionId}`
      
    } catch (error: any) {
      console.error('Submit error:', error)
      setStatus(`❌ Error: ${error.response?.data?.message || error.message || 'Failed to save session'}`)
    }
  }

  const imagePreview = useMemo(() => imageFile ? URL.createObjectURL(imageFile) : null, [imageFile])
  const videoPreview = useMemo(() => videoFile ? URL.createObjectURL(videoFile) : null, [videoFile])

  return (
    <div className="container">
      <h1>Experience Capture Studio</h1>
      <p className="small">Record SME experience with audio + gestures + media. Then generate NeuroBullets™.</p>

      <div className="grid two">
        <div className="card">
          <h3>Session</h3>
          <label className="small">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div style={{ height: 10 }} />
          <label className="small">Notes</label>
          <textarea className="input" style={{ minHeight: 120 }} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div style={{ height: 10 }} />
          <div className="nav">
            {!recording ? (
              <button className="btn" onClick={startRecording}>Start Audio</button>
            ) : (
              <button className="btn secondary" onClick={stopRecording}>Stop Audio</button>
            )}
            <span className="small">{audioBlob ? 'Audio ready' : recording ? 'Recording...' : 'No audio yet'}</span>
          </div>
          <hr />
          <button className="btn" onClick={submit} disabled={!!status && status.includes('processing')}>
            Save + Generate NeuroBullets
          </button>
          {status && (
            <div style={{ 
              marginTop: 12, 
              padding: 12, 
              borderRadius: 8, 
              background: status.includes('Error') ? 'rgba(239, 68, 68, 0.1)' : 
                         status.includes('Done') ? 'rgba(34, 197, 94, 0.1)' : 
                         status.includes('processing') ? 'rgba(59, 130, 246, 0.1)' : 
                         'rgba(156, 163, 175, 0.1)',
              border: `1px solid ${status.includes('Error') ? 'rgba(239, 68, 68, 0.3)' : 
                                   status.includes('Done') ? 'rgba(34, 197, 94, 0.3)' : 
                                   status.includes('processing') ? 'rgba(59, 130, 246, 0.3)' : 
                                   'rgba(156, 163, 175, 0.3)'}`,
              fontSize: 14,
              fontWeight: 500
            }}>
              {status}
            </div>
          )}
        </div>

        <div className="card">
          <h3>Gestures</h3>
          <p className="small">Draw on the canvas to capture gesture anchors.</p>
          <canvas ref={canvasRef} width={480} height={260} />
          <p className="small">Gesture events: {gestures.length}</p>
        </div>
      </div>

      <div className="grid two" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Upload Image</h3>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          {imagePreview && <img src={imagePreview} style={{ width: '100%', borderRadius: 12, marginTop: 10 }} />}
        </div>
        <div className="card">
          <h3>Upload Video</h3>
          <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} />
          {videoPreview && <video src={videoPreview} controls style={{ width: '100%', borderRadius: 12, marginTop: 10 }} />}
        </div>
      </div>
    </div>
  )
}
