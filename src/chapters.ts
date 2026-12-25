// One entry per chapter, in scroll order. Shared by the HTML renderer and the 3D world.
// bg: page colour while the chapter is on screen. side: where the text sits
// (1 = text left / scene right, -1 = text right / scene left, 0 = centred hero).
// runway: section height in viewport heights (how long the chapter stays pinned).
export const palette = {
  ink: '#17141a',
  paper: '#fff4dc',
  tomato: '#ff5436',
  sun: '#ffc531',
  azure: '#2e8bff',
  mint: '#19c9a3',
}

export const chapters = [
  { id: 'top', label: 'Start', bg: '#ffc531', side: 0, runway: 2.2, dark: false },
  { id: 'about', label: 'Who', bg: '#9be6d0', side: 1, runway: 3, dark: false },
  { id: 'wins', label: 'Eight wins', bg: '#ff7654', side: -1, runway: 4, dark: false },
  { id: 'govreason', label: 'GovReason-RAG', bg: '#b9d8ff', side: 1, runway: 3.4, dark: false },
  { id: 'govbench', label: 'GovBench-Clinical', bg: '#b9f0dc', side: -1, runway: 3.2, dark: false },
  { id: 'geosick', label: 'GeoSick', bg: '#74b4ff', side: 1, runway: 3.2, dark: false },
  { id: 'plastivize', label: 'Plastivize', bg: '#c4ea8e', side: -1, runway: 3.2, dark: false },
  { id: 'solo', label: 'Built solo', bg: '#ffb9a3', side: 1, runway: 3, dark: false },
  { id: 'skills', label: 'Skills', bg: '#ffd75e', side: -1, runway: 3.6, dark: false },
  { id: 'contact', label: 'Contact', bg: '#17141a', side: 1, runway: 2, dark: true },
]
