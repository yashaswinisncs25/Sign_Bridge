import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Mic, MicOff, Send, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { localizeLesson } from '../i18n/contentTranslations'
import { getLessons } from '../services/api'

const ENCOURAGEMENTS = {
  en: [
    'You are doing wonderfully! Every single sign you practice builds real-world confidence and kindness.',
    'Take a deep breath and smile—you already took the hardest step by showing up today! Keep shining!',
    'Small daily habits create big fluency. Just 3 signs today keeps your momentum unstoppable!'
  ],
  hi: [
    'आप बहुत अच्छा कर रहे हैं! हर संकेत जो आप सीखते हैं, आपका आत्मविश्वास बढ़ाता है।',
    'गहरी साँस लें और मुस्कुराएँ — आज अभ्यास करने का आपका कदम सबसे शानदार है!',
    'छोटी दैनिक आदतें बड़ी सफलता बनाती हैं। आज बस 3 संकेत भी आपकी लय बनाए रखेंगे!'
  ],
  kn: [
    'ನೀವು ಅದ್ಭುತವಾಗಿ ಕಲಿಯುತ್ತಿದ್ದೀರಿ! ನೀವು ಅಭ್ಯಾಸ ಮಾಡುವ ಪ್ರತಿಯೊಂದು ಸಂಕೇತವೂ ಆತ್ಮವಿಶ್ವಾಸವನ್ನು ಬೆಳೆಸುತ್ತದೆ.',
    'ಒಂದು ನಗುವಿನೊಂದಿಗೆ ಮುಂದುವರಿಯಿರಿ — ಇಂದು ಅಭ್ಯಾಸ ಮಾಡುತ್ತಿರುವುದೇ ದೊಡ್ಡ ಸಾಧನೆ!',
    'ಪ್ರತಿದಿನದ ಸಣ್ಣ ಅಭ್ಯಾಸ ದೊಡ್ಡ ಕೌಶಲ್ಯವನ್ನು ನಿರ್ಮಿಸುತ್ತದೆ. ನಿಮ್ಮ ಪ್ರಯತ್ನಕ್ಕೆ ಅಭಿನಂದನೆಗಳು!'
  ],
  ta: [
    'நீங்கள் மிகச் சிறப்பாகக் கற்கிறீர்கள்! நீங்கள் பயிற்சி செய்யும் ஒவ்வொரு சைகையும் நம்பிக்கையை வளர்க்கிறது.',
    'புன்னகையுடன் தொடருங்கள் — இன்று நீங்கள் எடுக்கும் ஒவ்வொரு முயற்சியும் பெருமைக்குரியது!',
    'தினசரி சிறிய பழக்கம் பெரிய திறமையை உருவாக்கும். தொடர்ந்து பிரகாசியுங்கள்!'
  ],
  te: [
    'మీరు అద్భుతంగా నేర్చుకుంటున్నారు! మీరు ప్రాక్టీస్ చేసే ప్రతి సంజ్ఞ మీ ఆత్మవిశ్వాసాన్ని పెంచుతుంది.',
    'చిరునవ్వుతో ముందుకు సాగండి — ఈరోజు మీరు చేస్తున్న ప్రయత్నం చాలా గొప్పది!',
    'రోజువారీ చిన్న అలవాట్లు పెద్ద నైపుణ్యాన్ని ఇస్తాయి. ఇలాగే కొనసాగించండి!'
  ]
}

const EXPRESSIONS_GUIDE = {
  en: 'In sign language, facial expressions act like tone of voice! Smile warmly for Hello/Happy, raise or furrow your eyebrows for questions, and let your eyes match your emotion. Try the AI Camera Studio to see your live expression detected!',
  hi: 'सांकेतिक भाषा में चेहरे के भाव आवाज़ के लहजे की तरह काम करते हैं! नमस्ते या खुशी के लिए मुस्कुराएँ, प्रश्न पूछते समय भौहें ऊपर या नीचे करें। लाइव पहचान देखने के लिए AI कैमरा खोलें!',
  kn: 'ಸಂಕೇತ ಭಾಷೆಯಲ್ಲಿ ಮುಖಭಾವಗಳು ಧ್ವನಿಯ ಸ್ವರದಂತೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ! ನಮಸ್ಕಾರ ಅಥವಾ ಸಂತೋಷಕ್ಕೆ ನಗು ಇರಲಿ, ಪ್ರಶ್ನೆಗಳಿಗೆ ಹುಬ್ಬುಗಳನ್ನು ಬಳಸಿ. ಲೈವ್ AI ಕ್ಯಾಮೆರಾದಲ್ಲಿ ಇದನ್ನು ಪರೀಕ್ಷಿಸಿ!',
  ta: 'சைகை மொழியில் முகபாவனைகள் குரலின் தொனி போல செயல்படும்! வணக்கம்/மகிழ்ச்சிக்கு புன்னகைக்கவும், கேள்விகளுக்கு புருவங்களை அசைக்கவும். AI கேமராவில் நேரடியாகப் பாருங்கள்!',
  te: 'సంజ్ఞా భాషలో ముఖ కవళికలు స్వరంలా పనిచేస్తాయి! నమస్కారం/సంతోషం కోసం చిరునవ్వు చూపించండి, ప్రశ్నలకు కనుబొమ్మలను కదిలించండి. లైవ్ AI కెమెరాలో దీన్ని పరీక్షించండి!'
}

const HELLO_GUIDE = {
  en: 'To sign Hello: raise your flat open hand near your forehead or temple, move it gently outward like a warm salute, and pair it with a bright smile! Want to try it in the AI Camera Studio?',
  hi: 'Hello साइन करने के लिए: अपनी खुली हथेली को माथे या कनपटी के पास लाएँ और मुस्कान के साथ बाहर की ओर हल्का सा हिलाएँ!',
  kn: 'Hello ಸಂಕೇತ ಮಾಡಲು: ನಿಮ್ಮ ತೆರೆದ ಅಂಗೈಯನ್ನು ಹಣೆಯ ಬಳಿ ಹಿಡಿದು, ನಗುವಿನೊಂದಿಗೆ ಹೊರಭಾಗಕ್ಕೆ ಮೃದುವಾಗಿ ಚಲಿಸಿ!',
  ta: 'Hello சைகை செய்ய: உங்கள் திறந்த உள்ளங்கையை நெற்றியின் அருகே உயர்த்தி, புன்னகையுடன் வெளிப்புறமாக அசைக்கவும்!',
  te: 'Hello సంజ్ఞ చేయడానికి: మీ తెరిచిన అరచేతిని నుదురు వద్ద ఉంచి, చిరునవ్వుతో బయటకు సున్నితంగా కదపండి!'
}

const NAV_CONFIRM = {
  en: {
    practice: 'Opening the AI Camera & Sign Detector Studio for you!',
    lessons: 'Taking you to Sign Lessons!',
    quiz: 'Opening the Interactive Quiz Arena—have fun!',
    translator: 'Opening the Sign Sequence Translator!',
    signin: 'Opening the Sign In page!',
    register: 'Opening the Registration page!'
  },
  hi: {
    practice: 'आपके लिए AI कैमरा और संकेत पहचान स्टूडियो खोल रहा हूँ!',
    lessons: 'आपको साइन पाठों पर ले जा रहा हूँ!',
    quiz: 'क्विज़ अखाड़ा खोल रहा हूँ — शुभकामनाएँ!',
    translator: 'साइन अनुक्रम अनुवादक खोल रहा हूँ!',
    signin: 'साइन इन पृष्ठ खोल रहा हूँ!',
    register: 'रजिस्टर पृष्ठ खोल रहा हूँ!'
  },
  kn: {
    practice: 'ನಿಮಗಾಗಿ AI ಕ್ಯಾಮೆರಾ ಮತ್ತು ಸಂಕೇತ ಗುರುತಿಸುವ ಸ್ಟುಡಿಯೋ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!',
    lessons: 'ಸಂಕೇತ ಪಾಠಗಳಿಗೆ ಕರೆದೊಯ್ಯುತ್ತಿದ್ದೇನೆ!',
    quiz: 'ಕ್ವಿಜ್ ಅಖಾಡ ತೆರೆಯುತ್ತಿದ್ದೇನೆ — ಶುಭವಾಗಲಿ!',
    translator: 'ಸಂಕೇತ ಅನುವಾದಕ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!',
    signin: 'ಸೈನ್ ಇನ್ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!',
    register: 'ನೋಂದಣಿ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!'
  },
  ta: {
    practice: 'உங்களுக்காக AI கேமரா & சைகை கண்டறியும் ஸ்டுடியோவைத் திறக்கிறேன்!',
    lessons: 'சைகை பாடங்களுக்கு அழைத்துச் செல்கிறேன்!',
    quiz: 'வினாடி வினா அரங்கத்தைத் திறக்கிறேன்!',
    translator: 'சைகை மொழிபெயர்ப்பியைத் திறக்கிறேன்!',
    signin: 'உள்நுழைவுப் பக்கத்தைத் திறக்கிறேன்!',
    register: 'பதிவுப் பக்கத்தைத் திறக்கிறேன்!'
  },
  te: {
    practice: 'మీ కోసం AI కెమెరా & సంజ్ఞ గుర్తింపు స్టూడియో తెరుస్తున్నాను!',
    lessons: 'సంజ్ఞల పాఠాలకు తీసుకెళ్తున్నాను!',
    quiz: 'క్విజ్ అరేనా తెరుస్తున్నాను — ఆనందించండి!',
    translator: 'సంజ్ఞ అనువాదకుడు తెరుస్తున్నాను!',
    signin: 'సైన్ ఇన్ పేజీ తెరుస్తున్నాను!',
    register: 'రిజిస్టర్ పేజీ తెరుస్తున్నాను!'
  }
}

export default function AiVoiceAssistant({ displayName }) {
  const navigate = useNavigate()
  const { t, lang, speechLocale } = useLanguage()
  const [open, setOpen] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [input, setInput] = useState('')
  const [lessons, setLessons] = useState([])
  const [messages, setMessages] = useState([])
  const endRef = useRef(null)
  const recognitionRef = useRef(null)

  const speechSupported =
    typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)

  useEffect(() => {
    getLessons().then(setLessons).catch(() => {})
  }, [])

  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'bot',
        text: t('assistant.welcome', { name: displayName || 'Friend' })
      }
    ])
  }, [lang, displayName])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const speakText = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(text)
      utter.lang = speechLocale
      const voices = window.speechSynthesis.getVoices()
      const langPrefix = speechLocale.split('-')[0].toLowerCase()
      const matched =
        voices.find((v) => v.lang.toLowerCase() === speechLocale.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix))
      if (matched) utter.voice = matched
      utter.rate = 0.96
      utter.onstart = () => setSpeaking(true)
      utter.onend = () => setSpeaking(false)
      utter.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(utter)
    } catch {
      setSpeaking(false)
    }
  }

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setSpeaking(false)
  }

  useEffect(() => {
    const handler = (e) => {
      const text = e.detail?.text
      if (!text) return
      setOpen(true)
      setMessages((prev) => [...prev, { id: `read-${Date.now()}`, role: 'bot', text }])
      speakText(text)
    }
    window.addEventListener('signbridge:speak', handler)
    return () => window.removeEventListener('signbridge:speak', handler)
  }, [speechLocale])

  const generateReply = (rawText) => {
    const q = rawText.toLowerCase()
    const navMap = NAV_CONFIRM[lang] || NAV_CONFIRM.en

    if (q.includes('camera') || q.includes('mirror') || q.includes('detect') || q.includes('कैमरा') || q.includes('ಕ್ಯಾಮೆರಾ') || q.includes('கேமரா') || q.includes('కెమెరా')) {
      navigate('/practice')
      return navMap.practice
    }
    if (q.includes('quiz') || q.includes('test') || q.includes('क्विज़') || q.includes('ಕ್ವಿಜ್') || q.includes('வினாடி') || q.includes('క్విజ్')) {
      navigate('/quiz')
      return navMap.quiz
    }
    if (q.includes('translator') || q.includes('translate') || q.includes('अनुवाद')) {
      navigate('/translator')
      return navMap.translator
    }
    if (q.includes('lesson') || q.includes('पाठ') || q.includes('ಪಾಠ') || q.includes('பாட') || q.includes('పాఠ')) {
      navigate('/lessons')
      return navMap.lessons
    }
    if (q.includes('register') || q.includes('sign up')) {
      navigate('/register')
      return navMap.register
    }
    if (q.includes('sign in') || q.includes('login')) {
      navigate('/signin')
      return navMap.signin
    }
    if (q.includes('motivat') || q.includes('encourage') || q.includes('happy') || q.includes('cheer') || q.includes('उत्साह') || q.includes('ಪ್ರೋತ್ಸಾಹ') || q.includes('உற்சாக') || q.includes('ప్రోత్సహ')) {
      const list = ENCOURAGEMENTS[lang] || ENCOURAGEMENTS.en
      return list[Math.floor(Math.random() * list.length)]
    }
    if (q.includes('expression') || q.includes('face') || q.includes('smile') || q.includes('भाव') || q.includes('ಮುಖಭಾವ') || q.includes('முகபாவனை') || q.includes('ముఖ')) {
      return EXPRESSIONS_GUIDE[lang] || EXPRESSIONS_GUIDE.en
    }
    if (q.includes('hello') || q.includes('namaste')) {
      return HELLO_GUIDE[lang] || HELLO_GUIDE.en
    }

    // Match any lesson by keyword
    const matchedLesson = lessons.find(
      (l) =>
        (l.signName && q.includes(l.signName.toLowerCase())) ||
        (l.title && l.title.toLowerCase().split(' ').some((w) => w.length > 3 && q.includes(w)))
    )
    if (matchedLesson) {
      const loc = localizeLesson(matchedLesson, lang)
      return `${loc.emoji || '🤟'} ${loc.title}: ${loc.explanation} (${t('detail.handshape')}: ${loc.handshape})`
    }

    const fallback = ENCOURAGEMENTS[lang] || ENCOURAGEMENTS.en
    return `${fallback[0]} — ${HELLO_GUIDE[lang] || HELLO_GUIDE.en}`
  }

  const handleSend = (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text) return
    setInput('')
    const reply = generateReply(text)
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text },
      { id: `b-${Date.now() + 1}`, role: 'bot', text: reply }
    ])
    if (autoSpeak) {
      speakText(reply)
    }
  }

  const toggleListening = () => {
    if (!speechSupported) return
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const rec = new Recognition()
    rec.lang = speechLocale
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onstart = () => setListening(true)
    rec.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript
      if (spoken) handleSend(spoken)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recognitionRef.current = rec
    rec.start()
  }

  const chips = t('assistant.chips')

  return (
    <div className="assistant-root">
      {open && (
        <section className="assistant-panel" role="dialog" aria-label={t('assistant.title')}>
          <header className="assistant-head">
            <div className="assistant-title-wrap">
              <span className="assistant-avatar"><Bot size={18} /></span>
              <div>
                <strong>{t('assistant.title')}</strong>
                <small>{t('assistant.subtitle')}</small>
              </div>
            </div>
            <div className="assistant-head-actions">
              <button
                type="button"
                className="assistant-icon-btn"
                onClick={() => {
                  if (speaking) stopSpeech()
                  setAutoSpeak(!autoSpeak)
                }}
                title={autoSpeak ? t('assistant.autoReadOn') : t('assistant.autoReadOff')}
                aria-label={autoSpeak ? t('assistant.autoReadOn') : t('assistant.autoReadOff')}
              >
                {autoSpeak ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                className="assistant-icon-btn"
                onClick={() => {
                  stopSpeech()
                  setOpen(false)
                }}
                aria-label={t('assistant.close')}
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div className="assistant-messages">
            {messages.map((m) => (
              <div key={m.id} className={`assistant-msg ${m.role}`}>
                <p>{m.text}</p>
                {m.role === 'bot' && (
                  <button
                    type="button"
                    className="msg-speak-btn"
                    onClick={() => speakText(m.text)}
                    title={t('assistant.speak')}
                    aria-label={t('assistant.speak')}
                  >
                    <Volume2 size={13} />
                  </button>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {Array.isArray(chips) && (
            <div className="assistant-chips">
              {chips.map((c) => (
                <button key={c} type="button" className="assistant-chip" onClick={() => handleSend(c)}>
                  <Sparkles size={11} /> {c}
                </button>
              ))}
            </div>
          )}

          <form
            className="assistant-input-row"
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
          >
            {speechSupported && (
              <button
                type="button"
                className={`assistant-mic ${listening ? 'listening' : ''}`}
                onClick={toggleListening}
                title={listening ? t('assistant.listening') : t('assistant.speak')}
                aria-label={t('assistant.speak')}
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? t('assistant.listening') : t('assistant.placeholder')}
            />
            <button type="submit" className="assistant-send" aria-label={t('assistant.send')}>
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="assistant-fab"
        onClick={() => setOpen(!open)}
        aria-label={t('assistant.buttonLabel')}
      >
        <Bot size={20} />
        <span>{t('assistant.buttonLabel')}</span>
      </button>
    </div>
  )
}
