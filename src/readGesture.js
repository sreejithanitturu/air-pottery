function distance(a, b, aspect) {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y)
}

export default function readGesture(hand, wasPinching, aspect) {
  const thumb = hand[4]
  const index = hand[8]
  const palmWidth = Math.max(distance(hand[5], hand[17], aspect), 0.01)
  const gap = distance(thumb, index, aspect) / palmWidth

  return {
    // Mirror the camera so moving right feels like moving right.
    x: 1 - index.x,
    y: index.y,
    pinching: gap < (wasPinching ? 0.55 : 0.32),
  }
}
