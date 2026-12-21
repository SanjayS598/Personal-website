const icons = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  copy: 'M8 8h12v12H8zM16 4H4v12',
  play: 'm8 5 11 7-11 7V5Z',
  pause: 'M9 6v12m6-12v12',
  'arrow-down': 'M12 4v15m-6-6 6 6 6-6',
  'arrow-up': 'M12 20V5M6 11l6-6 6 6',
  'arrow-up-right': 'M7 17 17 7M7 7h10v10',
}

export function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
}
