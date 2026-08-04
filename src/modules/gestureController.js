export const GESTURES = {
  IDLE: 'IDLE',
  DRAW: 'DRAW',
  ERASE: 'ERASE',
  CLEAR: 'CLEAR',
  MOVE: 'MOVE',
};

export class GestureController {
  constructor() {
    this.currentGesture = GESTURES.IDLE;
    this.lastGesture = GESTURES.IDLE;
    this.gestureStartTime = Date.now();
  }

  detectGesture(landmarks) {
    if (!landmarks) return GESTURES.IDLE;

    const isFingerUp = (fingerIndex) => {
      const tip = landmarks[fingerIndex * 4 + 4];
      const pip = landmarks[fingerIndex * 4 + 2];
      const wrist = landmarks[0];
      const distTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
      const distPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
      return distTip > distPip;
    };

    const thumbUp = isFingerUp(0);
    const indexUp = isFingerUp(1);
    const middleUp = isFingerUp(2);
    const ringUp = isFingerUp(3);
    const pinkyUp = isFingerUp(4);

    // 1. Pinch (Thumb + Index close) -> ERASE
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const distance = Math.sqrt(
      Math.pow(thumbTip.x - indexTip.x, 2) + Math.pow(thumbTip.y - indexTip.y, 2)
    );
    if (distance < 0.05) {
      return GESTURES.ERASE;
    }

    // 2. Fist (No fingers up) -> CLEAR (Maybe needs a hold time)
    // Ignore thumb to make fist detection more reliable
    if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
      return GESTURES.CLEAR;
    }

    // 3. Two Fingers (Index + Middle) -> MOVE
    // Ignore thumb as thumb position can be ambiguous
    if (indexUp && middleUp && !ringUp && !pinkyUp) {
      return GESTURES.MOVE;
    }

    // 4. Index Finger ONLY (Pointing hand) -> DRAW
    // Ignore thumb as thumb position can be ambiguous while pointing
    if (indexUp && !middleUp && !ringUp && !pinkyUp) {
      return GESTURES.DRAW;
    }

    return GESTURES.IDLE;
  }

  update(landmarks) {
    const detected = this.detectGesture(landmarks);
    if (detected !== this.currentGesture) {
      this.lastGesture = this.currentGesture;
      this.currentGesture = detected;
      this.gestureStartTime = Date.now();
    }
    return this.currentGesture;
  }
}
