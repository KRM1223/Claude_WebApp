// Persistent chapter metadata used by the rail, the notes card, the
// bottom-right badge, and the section backdrops. One source of truth so
// content stays in sync across the UI.

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

export const CHAPTERS = [
  {
    key: 'suspension',
    name: 'Suspension',
    label: 'Overture',
    notes: {
      title: 'A single bean, suspended.',
      tags: ['stillness', 'dust', 'warm rim'],
      meta: [
        ['locus', 'nowhere in particular'],
        ['temp', 'ambient'],
      ],
    },
  },
  {
    key: 'origin',
    name: 'Origin',
    label: 'Field',
    notes: {
      title: 'A slope in the cloud line.',
      tags: ['mist', 'red cherry', 'shade grown'],
      meta: [
        ['altitude', '1,240 m'],
        ['harvest', 'oct — jan'],
      ],
    },
  },
  {
    key: 'bean',
    name: 'The Bean',
    label: 'Object',
    notes: {
      title: 'Two halves, one seam.',
      tags: ['parchment', 'centre-cut', 'endosperm'],
      meta: [
        ['moisture', '10.8 %'],
        ['density', '724 g/L'],
      ],
    },
  },
  {
    key: 'roasting',
    name: 'Fire',
    label: 'Craft',
    notes: {
      title: 'First crack, at 196.',
      tags: ['caramelised', 'tin roof', 'apricot'],
      meta: [
        ['temp', '196 °C'],
        ['drop', '11 : 42'],
      ],
    },
  },
  {
    key: 'brewing',
    name: 'Water',
    label: 'Method',
    notes: {
      title: 'Bloom, then breathe.',
      tags: ['pour-over', '30 sec bloom', '1 : 15'],
      meta: [
        ['water', '92 °C'],
        ['grind', 'medium fine'],
      ],
    },
  },
  {
    key: 'aroma',
    name: 'Aroma',
    label: 'Sense',
    notes: {
      title: 'Eight hundred compounds.',
      tags: ['bergamot', 'cocoa', 'dark honey'],
      meta: [
        ['volatiles', '~800'],
        ['peak', 'first minute'],
      ],
    },
  },
  {
    key: 'ritual',
    name: 'Ritual',
    label: 'Morning',
    notes: {
      title: 'A quiet ceremony.',
      tags: ['rain', 'ceramic', 'a fresh page'],
      meta: [
        ['hour', '06 : 40'],
        ['tempo', 'lento'],
      ],
    },
  },
  {
    key: 'stillness',
    name: 'Stillness',
    label: 'End',
    notes: {
      title: 'And then — nothing.',
      tags: ['steam', 'silence', 'held breath'],
      meta: [
        ['duration', '∞'],
        ['fade', 'to black'],
      ],
    },
  },
]
