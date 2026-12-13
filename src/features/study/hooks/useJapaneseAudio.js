import { useCallback, useEffect, useState } from 'react'

function japaneseVoice() {
  return window.speechSynthesis?.getVoices().find((voice) => /^ja(?:-|$)/i.test(voice.lang))
}

export function useJapaneseAudio() {
  const [available, setAvailable] = useState(() => Boolean(japaneseVoice()))
  const [message, setMessage] = useState('')

  useEffect(() => {
    const speech = window.speechSynthesis
    if (!speech) return
    const refresh = () => setAvailable(Boolean(japaneseVoice()))
    speech.addEventListener('voiceschanged', refresh)
    refresh()
    return () => {
      speech.removeEventListener('voiceschanged', refresh)
      speech.cancel()
    }
  }, [])

  const speak = useCallback((letter, slow = false) => {
    const voice = japaneseVoice()
    if (!voice) return false
    const utterance = new SpeechSynthesisUtterance(letter.audioText)
    utterance.voice = voice
    utterance.lang = 'ja-JP'
    utterance.rate = slow ? 0.65 : 0.95
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') setMessage('Không thể phát âm trên thiết bị này.')
    }
    setMessage('')
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    return true
  }, [])

  return { available, message, speak }
}
