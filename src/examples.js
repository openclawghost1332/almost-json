export const examples = [
  {
    label: 'Comments and trailing comma',
    caption: 'Shows comment stripping, bare key quoting, and trailing comma cleanup.',
    payload: `{
  // quick sketch from a note app
  author: 'Nik',
  mode: 'rapid',
  tags: ['ship', 'iterate',],
}`
  },
  {
    label: 'Smart quotes headline blob',
    caption: 'Normalizes smart quotes from copied rich text before parsing.',
    payload: `{
  “headline”: “Almost JSON ships fast”,
  “deck”: “Copied from a polished doc”,
  “published”: true
}`
  },
  {
    label: 'Array with mixed key issues',
    caption: 'Repairs arrays containing single quotes, comments, and uneven object keys.',
    payload: `[
  {title: 'First pass', score: 7,},
  // second item came from a console dump
  {title: 'Tighten copy', score: 9},
  {"title": 'Leave one valid key alone', status: 'ready',},
]`
  }
];
