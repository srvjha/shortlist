let opener: ((reason: string) => void) | null = null

// The upgrade dialog registers itself here so any plan limit, wherever it's hit, can open it.
export function setUpgradeOpener(open: typeof opener) {
  opener = open
  return () => {
    if (opener === open) opener = null
  }
}

export function openUpgrade(reason: string) {
  if (opener) opener(reason)
  else window.location.assign('/pricing')
}
