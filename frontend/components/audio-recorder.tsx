"use client"

import React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Mic, Square, Upload, Play, Pause, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface AudioRecorderProps {
  onAudioReady: (audioBlob: Blob | null) => void
  disabled?: boolean
}

export function AudioRecorder({ onAudioReady, disabled }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const [isEncoding, setIsEncoding] = useState(false)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      // MediaRecorder typically outputs WebM/Opus in Chromium-based browsers.
      // We'll decode + re-encode to a real WAV after recording stops.
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : undefined
      const mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        ;(async () => {
          try {
            setIsEncoding(true)

            const recordedMime = mediaRecorder.mimeType || "audio/webm"
            const recordedBlob = new Blob(audioChunksRef.current, { type: recordedMime })

            // Decode recorded audio and encode to WAV for backend compatibility.
            const arrayBuffer = await recordedBlob.arrayBuffer()
            const audioCtx =
              audioContextRef.current ?? new (window.AudioContext || (window as any).webkitAudioContext)()
            audioContextRef.current = audioCtx

            const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0))
            const wavBuffer = encodeWav(decodedBuffer)
            const wavBlob = new Blob([wavBuffer], { type: "audio/wav" })

            const url = URL.createObjectURL(wavBlob)
            setAudioUrl(url)
            onAudioReady(wavBlob)
          } catch (err) {
            console.error("Audio encoding failed:", err)
            onAudioReady(null)
          } finally {
            setIsEncoding(false)
            stream.getTracks().forEach((track) => track.stop())
          }
        })()
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch {
      console.error("Error accessing microphone")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
      const url = URL.createObjectURL(file)
      setAudioUrl(url)
      onAudioReady(file)
    }
  }

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
      } else {
        audioRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const clearAudio = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    setRecordingTime(0)
    onAudioReady(null)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const encodeWav = (buffer: AudioBuffer) => {
    // 16-bit PCM WAV encoder from an AudioBuffer.
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16

    const length = buffer.length * numChannels * 2 // bytes
    const arrayBuffer = new ArrayBuffer(44 + length)
    const view = new DataView(arrayBuffer)

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i))
    }

    let offset = 0
    writeString(offset, "RIFF")
    offset += 4
    view.setUint32(offset, 36 + length, true)
    offset += 4
    writeString(offset, "WAVE")
    offset += 4

    // fmt chunk
    writeString(offset, "fmt ")
    offset += 4
    view.setUint32(offset, 16, true)
    offset += 4
    view.setUint16(offset, format, true)
    offset += 2
    view.setUint16(offset, numChannels, true)
    offset += 2
    view.setUint32(offset, sampleRate, true)
    offset += 4
    view.setUint32(offset, (sampleRate * numChannels * bitDepth) / 8, true)
    offset += 4
    view.setUint16(offset, (numChannels * bitDepth) / 8, true)
    offset += 2
    view.setUint16(offset, bitDepth, true)
    offset += 2

    // data chunk
    writeString(offset, "data")
    offset += 4
    view.setUint32(offset, length, true)
    offset += 4

    // Interleave channels and write samples
    const interleaved = new Float32Array(buffer.length * numChannels)
    for (let ch = 0; ch < numChannels; ch++) {
      const channelData = buffer.getChannelData(ch)
      for (let i = 0; i < buffer.length; i++) {
        interleaved[i * numChannels + ch] = channelData[i]
      }
    }

    // Convert floats [-1,1] to int16 PCM
    let idx = 0
    for (let i = 0; i < interleaved.length; i++) {
      const s = Math.max(-1, Math.min(1, interleaved[i]))
      view.setInt16(offset + idx, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      idx += 2
    }

    return arrayBuffer
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-6">
        {!audioUrl ? (
          <>
            <div
              className={cn(
                "flex h-24 w-24 items-center justify-center rounded-full transition-all",
                isRecording
                  ? "bg-destructive/10 animate-pulse"
                  : "bg-primary/10"
              )}
            >
              <Mic
                className={cn(
                  "h-10 w-10",
                  isRecording ? "text-destructive" : "text-primary"
                )}
              />
            </div>

            {isRecording && (
              <p className="text-lg font-medium text-foreground">
                Recording: {formatTime(recordingTime)}
              </p>
            )}

            <div className="flex gap-3">
              {!isRecording ? (
                <>
                  <Button onClick={startRecording} disabled={disabled || isEncoding} size="lg">
                    <Mic className="mr-2 h-5 w-5" />
                    Record
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled || isEncoding}
                    size="lg"
                  >
                    <Upload className="mr-2 h-5 w-5" />
                    Upload
                  </Button>
                </>
              ) : (
                <Button
                  variant="destructive"
                  onClick={stopRecording}
                  disabled={isEncoding}
                  size="lg"
                >
                  <Square className="mr-2 h-5 w-5" />
                  Stop
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
              <Mic className="h-10 w-10 text-primary" />
            </div>
            
            <p className="text-sm text-muted-foreground">Audio ready for analysis</p>

            <div className="flex gap-3">
              <Button variant="outline" onClick={togglePlayback} disabled={isEncoding} size="lg">
                {isPlaying ? (
                  <>
                    <Pause className="mr-2 h-5 w-5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-5 w-5" />
                    Play
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={clearAudio} disabled={isEncoding} size="lg">
                <Trash2 className="mr-2 h-5 w-5" />
                Clear
              </Button>
            </div>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      )}
    </div>
  )
}
