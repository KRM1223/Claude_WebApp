// Self-contained lighting. We deliberately avoid drei's <Environment preset/>
// because it fetches an HDR from a CDN at runtime and we want this to render
// cleanly even offline. Per-scene lights handle the warm key/rim look.
export default function GlobalEnv() {
  return (
    <>
      <hemisphereLight args={['#3a1f10', '#050201', 0.55]} />
      <ambientLight intensity={0.22} color="#3b1f10" />
    </>
  )
}
