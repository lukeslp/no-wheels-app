export const colors = {
  bg: '#0B0F14',
  bgElevated: '#121821',
  bgCard: '#161D28',
  border: '#243041',

  text: '#E8EEF7',
  textMuted: '#8B9BB0',
  textDim: '#5C6B7F',

  accent: '#F0A202',
  accentSoft: 'rgba(240, 162, 2, 0.2)',
  accentText: '#0B0F14',

  glow: '#3D8BFF',
  glowSoft: 'rgba(61, 139, 255, 0.13)',

  mode: {
    flight: '#7AA2FF',
    train: '#5ECF9A',
    bus: '#C4A5FF',
    ferry: '#5BC0BE',
    bike: '#F5A962',
  },

  truth: {
    Live: '#3DDC97',
    Scheduled: '#8B9BB0',
    Delayed: '#FFB020',
    'Live departure': '#3DDC97',
    'Scheduled departure': '#8B9BB0',
    'Scheduled arrival': '#8B9BB0',
    'Projected arrival': '#FFB020',
    Direct: '#5ECF9A',
    'Seats unknown': '#8B9BB0',
    'Check operator': '#7AA2FF',
    'Fare available': '#E8EEF7',
  },

  danger: '#FF5C5C',
} as const;
