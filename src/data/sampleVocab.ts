import type { VocabDataset } from '../types/vocab';

export const SAMPLE_DATASET: VocabDataset = {
  fileName: 'sample-vocab.db (Sample)',
  loadedAt: Date.now(),
  isSample: true,
  books: {
    'book-atomic-habits': {
      id: 'book-atomic-habits',
      title: 'Atomic Habits',
      authors: 'James Clear',
      lang: 'en',
    },
    'book-dune': {
      id: 'book-dune',
      title: 'Dune',
      authors: 'Frank Herbert',
      lang: 'en',
    },
    'book-norwegian-wood': {
      id: 'book-norwegian-wood',
      title: 'ノルウェイの森',
      authors: '村上 春樹',
      lang: 'ja',
    },
  },
  words: [
    {
      id: 'en:ubiquitous',
      word: 'ubiquitous',
      stem: 'ubiquitous',
      lang: 'en',
      originalStatus: 'learning',
      timestamp: 1765460000000,
      lookups: [
        {
          id: 'l-1',
          bookKey: 'book-atomic-habits',
          timestamp: 1765460000000,
          pos: '1042',
          usage:
            'Cue-induced wanting has become ubiquitous in modern environments designed to capture our attention.',
        },
        {
          id: 'l-2',
          bookKey: 'book-dune',
          timestamp: 1764200000000,
          pos: '882',
          usage:
            'The scent of cinnamon was ubiquitous across the bustling marketplace of Arrakeen.',
        },
        {
          id: 'l-3',
          bookKey: 'book-atomic-habits',
          timestamp: 1763100000000,
          pos: '519',
          usage:
            'Smartphones are so ubiquitous that checking them quickly becomes an automatic reflex.',
        },
      ],
    },
    {
      id: 'en:ephemeral',
      word: 'ephemeral',
      stem: 'ephemeral',
      lang: 'en',
      originalStatus: 'mastered',
      timestamp: 1765350000000,
      lookups: [
        {
          id: 'l-4',
          bookKey: 'book-dune',
          timestamp: 1765350000000,
          pos: '1290',
          usage:
            'Desert winds erase every footprint; on Arrakis, all monuments are ephemeral.',
        },
      ],
    },
    {
      id: 'en:conflating',
      word: 'conflating',
      stem: 'conflate',
      lang: 'en',
      originalStatus: 'learning',
      timestamp: 1765220000000,
      lookups: [
        {
          id: 'l-5',
          bookKey: 'book-atomic-habits',
          timestamp: 1765220000000,
          pos: '2104',
          usage:
            'We often mistake motion for action, conflating planning with actual progress.',
        },
        {
          id: 'l-6',
          bookKey: 'book-atomic-habits',
          timestamp: 1764900000000,
          pos: '1880',
          usage: 'Avoid conflating a single setback with a permanent identity.',
        },
      ],
    },
    {
      id: 'ja:曖昧',
      word: '曖昧',
      stem: '曖昧',
      lang: 'ja',
      originalStatus: 'learning',
      timestamp: 1765100000000,
      lookups: [
        {
          id: 'l-7',
          bookKey: 'book-norwegian-wood',
          timestamp: 1765100000000,
          pos: '430',
          usage:
            '記憶というものは年を経るごとに少しずつ輪郭が曖昧になっていくものだ。',
        },
      ],
    },
    {
      id: 'ja:佇む',
      word: '佇んでいた',
      stem: '佇む',
      lang: 'ja',
      originalStatus: 'mastered',
      timestamp: 1764700000000,
      lookups: [
        {
          id: 'l-8',
          bookKey: 'book-norwegian-wood',
          timestamp: 1764700000000,
          pos: '980',
          usage: '彼女は夕暮れのプラットフォームの端に静かに佇んでいた。',
        },
      ],
    },
    {
      id: 'en:prescience',
      word: 'prescience',
      stem: 'prescience',
      lang: 'en',
      originalStatus: 'learning',
      timestamp: 1764500000000,
      lookups: [
        {
          id: 'l-9',
          bookKey: 'book-dune',
          timestamp: 1764500000000,
          pos: '3112',
          usage:
            'His prescience revealed branching futures, each carrying its own terrible weight.',
        },
      ],
    },
  ],
};
