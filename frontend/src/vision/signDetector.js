import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20]
]

let visionBundlePromise = null

export async function getVisionModels() {
  if (!visionBundlePromise) {
    visionBundlePromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm')

      const createHand = async (delegate) =>
        HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/hand_landmarker.task',
            delegate
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.45,
          minHandPresenceConfidence: 0.45,
          minTrackingConfidence: 0.45
        })

      const createFace = async (delegate) =>
        FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/models/face_landmarker.task',
            delegate
          },
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
          numFaces: 1,
          minFaceDetectionConfidence: 0.45,
          minFacePresenceConfidence: 0.45,
          minTrackingConfidence: 0.45
        })

      let handLandmarker
      let faceLandmarker
      try {
        ;[handLandmarker, faceLandmarker] = await Promise.all([createHand('GPU'), createFace('GPU')])
      } catch {
        ;[handLandmarker, faceLandmarker] = await Promise.all([createHand('CPU'), createFace('CPU')])
      }
      return { handLandmarker, faceLandmarker }
    })().catch((err) => {
      visionBundlePromise = null
      throw err
    })
  }
  return visionBundlePromise
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function isFingerExtended(lm, tipIdx, pipIdx, mcpIdx) {
  const wrist = lm[0]
  const tipDist = dist(lm[tipIdx], wrist)
  const pipDist = dist(lm[pipIdx], wrist)
  const mcpDist = dist(lm[mcpIdx], wrist)
  return tipDist > pipDist * 1.06 && tipDist > mcpDist * 1.15
}

function isThumbExtended(lm) {
  const palmCenter = lm[9]
  const thumbTipDist = dist(lm[4], palmCenter)
  const thumbIpDist = dist(lm[3], palmCenter)
  const indexMcpDist = dist(lm[5], palmCenter)
  return thumbTipDist > thumbIpDist * 1.1 && thumbTipDist > indexMcpDist * 1.05
}

export function classifyHandSign(landmarks) {
  if (!landmarks || landmarks.length < 21) return null

  const thumb = isThumbExtended(landmarks)
  const index = isFingerExtended(landmarks, 8, 6, 5)
  const middle = isFingerExtended(landmarks, 12, 10, 9)
  const ring = isFingerExtended(landmarks, 16, 14, 13)
  const pinky = isFingerExtended(landmarks, 20, 18, 17)

  const palmSize = Math.max(0.05, dist(landmarks[0], landmarks[9]))
  const thumbIndexTouch = dist(landmarks[4], landmarks[8]) / palmSize < 0.42

  // 1. OK / Letter F: thumb + index circle, middle/ring/pinky extended
  if (thumbIndexTouch && middle && ring && pinky) {
    return { key: 'OK_F', confidence: 0.93, emoji: '👌' }
  }

  // 2. I Love You (ILY): thumb + index + pinky up, middle + ring down
  if (thumb && index && !middle && !ring && pinky) {
    return { key: 'I_LOVE_YOU', confidence: 0.95, emoji: '🤟' }
  }

  // 3. Rock / Horns: index + pinky up, middle + ring down, thumb tucked
  if (!thumb && index && !middle && !ring && pinky) {
    return { key: 'ROCK_HORNS', confidence: 0.9, emoji: '🤘' }
  }

  // 4. Call Me / Letter Y: thumb + pinky up
  if (thumb && !index && !middle && !ring && pinky) {
    return { key: 'CALL_ME_Y', confidence: 0.92, emoji: '🤙' }
  }

  // 5. Hello / Open Palm: all 5 fingers extended
  if (thumb && index && middle && ring && pinky) {
    return { key: 'HELLO_OPEN_PALM', confidence: 0.94, emoji: '👋' }
  }

  // 6. Four: 4 fingers up, thumb tucked
  if (!thumb && index && middle && ring && pinky) {
    return { key: 'FOUR', confidence: 0.9, emoji: '🖐️' }
  }

  // 7. Three / W: index + middle + ring up, pinky down
  if (index && middle && ring && !pinky) {
    return { key: 'THREE_W', confidence: 0.91, emoji: '🖖' }
  }

  // 8. Peace / V / Number 2
  if (!thumb && index && middle && !ring && !pinky) {
    return { key: 'PEACE_V', confidence: 0.93, emoji: '✌️' }
  }

  // 9. L-shape: thumb + index up
  if (thumb && index && !middle && !ring && !pinky) {
    return { key: 'L_SHAPE', confidence: 0.9, emoji: '👆' }
  }

  // 10. Point / Number 1 / D
  if (!thumb && index && !middle && !ring && !pinky) {
    return { key: 'POINT_ONE', confidence: 0.91, emoji: '☝️' }
  }

  // 11. Thumbs Up / Thumbs Down
  if (thumb && !index && !middle && !ring && !pinky) {
    const thumbDy = landmarks[4].y - landmarks[2].y
    if (thumbDy < -0.05) {
      return { key: 'THUMBS_UP', confidence: 0.94, emoji: '👍' }
    }
    if (thumbDy > 0.05) {
      return { key: 'THUMBS_DOWN', confidence: 0.92, emoji: '👎' }
    }
  }

  // 12. Fist / Stop / S
  if (!index && !middle && !ring && !pinky) {
    return { key: 'FIST_STOP', confidence: 0.88, emoji: '✊' }
  }

  return null
}

export function classifyExpression(faceBlendshapes) {
  if (!faceBlendshapes || faceBlendshapes.length === 0) return null
  const categories = faceBlendshapes[0]?.categories || []
  if (categories.length === 0) return null

  const score = (name) => categories.find((c) => c.categoryName === name)?.score ?? 0

  const smile = (score('mouthSmileLeft') + score('mouthSmileRight')) / 2
  const browInnerUp = score('browInnerUp')
  const browOuterUp = (score('browOuterUpLeft') + score('browOuterUpRight')) / 2
  const browDown = (score('browDownLeft') + score('browDownRight')) / 2
  const jawOpen = score('jawOpen')
  const blinkDiff = Math.abs(score('eyeBlinkLeft') - score('eyeBlinkRight'))

  if (smile > 0.36) {
    return { key: 'SMILING', confidence: Math.min(0.99, 0.72 + smile * 0.3), emoji: '😊' }
  }
  if ((browInnerUp > 0.32 || browOuterUp > 0.32) && jawOpen > 0.2) {
    return { key: 'SURPRISED', confidence: 0.89, emoji: '😲' }
  }
  if (blinkDiff > 0.44) {
    return { key: 'WINKING', confidence: 0.87, emoji: '😉' }
  }
  if (browDown > 0.24 || browInnerUp > 0.42) {
    return { key: 'CURIOUS', confidence: 0.85, emoji: '🤔' }
  }
  if (jawOpen > 0.32) {
    return { key: 'MOUTH_OPEN', confidence: 0.86, emoji: '😮' }
  }
  return { key: 'CALM', confidence: 0.82, emoji: '😌' }
}

export function drawLandmarksOverlay(ctx, width, height, hands, faces, mirrored) {
  ctx.clearRect(0, 0, width, height)
  ctx.save()
  if (mirrored) {
    ctx.translate(width, 0)
    ctx.scale(-1, 1)
  }

  // Draw subtle facial expression key points
  if (faces && faces.length > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.7)'
    const face = faces[0]
    for (let i = 0; i < face.length; i += 4) {
      const pt = face[i]
      ctx.beginPath()
      ctx.arc(pt.x * width, pt.y * height, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Draw glowing hand skeleton
  if (hands && hands.length > 0) {
    hands.forEach((hand) => {
      ctx.strokeStyle = '#34d399'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      HAND_CONNECTIONS.forEach(([i, j]) => {
        const a = hand[i]
        const b = hand[j]
        ctx.beginPath()
        ctx.moveTo(a.x * width, a.y * height)
        ctx.lineTo(b.x * width, b.y * height)
        ctx.stroke()
      })

      hand.forEach((pt, idx) => {
        ctx.fillStyle = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20 ? '#fbbf24' : '#ffffff'
        ctx.beginPath()
        ctx.arc(pt.x * width, pt.y * height, idx % 4 === 0 ? 4.5 : 3, 0, Math.PI * 2)
        ctx.fill()
      })
    })
  }

  ctx.restore()
}

export function lessonExpectedSignKey(lesson) {
  if (!lesson) return null
  const text = `${lesson.title || ''} ${lesson.signName || ''}`.toLowerCase()
  if (text.includes('hello') || text.includes('morning')) return 'HELLO_OPEN_PALM'
  if (text.includes('love') || text.includes('ily')) return 'I_LOVE_YOU'
  if (text.includes('water')) return 'THREE_W'
  if (text.includes('help') || text.includes('good')) return 'THUMBS_UP'
  if (text.includes('sorry') || text.includes('stop')) return 'FIST_STOP'
  if (text.includes('number') || text.includes('time')) return 'PEACE_V'
  if (text.includes('happy')) return 'HELLO_OPEN_PALM'
  return null
}
