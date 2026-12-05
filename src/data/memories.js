
// ✏️ Replace image / date / caption / description / location freely.
// ar = width/height of the photo.

export const memories = [
  ['01', .567, 'Golden hour, golden you'],
  ['02', .5625, 'Draped in grace'],
  ['03', .5625, 'A night full of lights'],

  ['04', .568, 'That quiet smile'],
  ['05', .5625, 'Sunshine on my favourite face'],
  ['06', .61, 'Hiding that smile'],

  ['07', .5625, 'Royal purple, royal heart'],
  ['08', .5625, 'Our little café world'],
  ['09', .5625, 'Us, in our own little world'],

  ['10', .5625, 'Us, with a bow on top'],
  ['11', 1.78, 'Those eyes, that smile'],
  ['12', .5625, 'The light follows you'],
].map(([n, ar, caption]) => ({
  image: `/photo/${n}.jpg`,
  ar,
  date: '',
  caption,
  description: '',
  location: ''
}));

