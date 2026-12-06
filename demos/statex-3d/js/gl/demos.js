// Demonstration floor plans (metres). They illustrate the viewer and are labelled as demos on the site;
// they are not plans of real STATEX listings. Real plans are entered per property in the admin panel.
const n = (sq, en) => ({ sq, en });
const WOOD = '#b08a62', SOFT = '#9a9fa6', WHITE = '#f0eee8', DARK = '#4a4c52', BED = '#d9d4cb';

export const DEMO_PLANS = {
  one: {
    name: n('1+1, një dhomë gjumi', '1+1, one bedroom'),
    levels: [{
      rooms: [
        { name: n('Salloni me kuzhinë', 'Living room and kitchen'), x: 0, y: 0, w: 5.4, d: 4.8 },
        { name: n('Dhoma e gjumit', 'Bedroom'), x: 5.4, y: 0, w: 3.6, d: 3.8 },
        { name: n('Banjo', 'Bathroom'), x: 5.4, y: 3.8, w: 2.0, d: 2.4 },
        { name: n('Depo', 'Storage'), x: 7.4, y: 3.8, w: 1.6, d: 2.4 },
        { name: n('Korridori', 'Hallway'), x: 0, y: 4.8, w: 5.4, d: 1.4 },
        { name: n('Ballkoni', 'Balcony'), x: 0, y: -1.5, w: 5.4, d: 1.5, open: true },
      ],
      doors: [
        { o: 'h', at: 6.2, a: 0.5, b: 1.5 }, { o: 'h', at: 4.8, a: 2.2, b: 3.4 }, { o: 'v', at: 5.4, a: 5.0, b: 5.8 },
        { o: 'v', at: 5.4, a: 2.7, b: 3.6 }, { o: 'h', at: 3.8, a: 7.7, b: 8.5 }, { o: 'h', at: 0, a: 1.6, b: 3.4 },
      ],
      windows: [{ o: 'h', at: 0, a: 6.2, b: 8.2 }, { o: 'h', at: 0, a: 3.9, b: 5.0 }, { o: 'v', at: 0, a: 1.2, b: 3.2 }, { o: 'v', at: 9, a: 0.9, b: 2.7 }],
      furniture: [
        { x: 0.35, y: 2.5, w: 2.3, d: 0.95, h: 0.7, c: SOFT }, { x: 0.35, y: 2.5, w: 2.3, d: 0.25, h: 0.95, c: SOFT }, { x: 1.0, y: 1.3, w: 1.0, d: 0.6, h: 0.38, c: WOOD },
        { x: 3.3, y: 4.1, w: 2.0, d: 0.6, h: 0.9, c: WHITE }, { x: 3.5, y: 1.0, w: 1.4, d: 0.8, h: 0.74, c: WOOD },
        { x: 6.7, y: 0.9, w: 1.6, d: 2.0, h: 0.45, c: BED }, { x: 6.7, y: 0.75, w: 1.6, d: 0.15, h: 1.0, c: DARK }, { x: 5.55, y: 0.25, w: 0.6, d: 1.9, h: 1.4, c: WOOD },
        { x: 5.6, y: 3.95, w: 1.65, d: 0.7, h: 0.55, c: WHITE }, { x: 7.55, y: 5.3, w: 1.3, d: 0.5, h: 1.3, c: WOOD },
      ],
    }],
  },
  two: {
    name: n('2+1, dy dhoma gjumi', '2+1, two bedrooms'),
    levels: [{
      rooms: [
        { name: n('Salloni me kuzhinë', 'Living room and kitchen'), x: 0, y: 0, w: 6.2, d: 4.4 },
        { name: n('Dhoma kryesore', 'Main bedroom'), x: 6.2, y: 0, w: 5.4, d: 4.4 },
        { name: n('Korridori', 'Hallway'), x: 0, y: 4.4, w: 11.6, d: 1.4 },
        { name: n('Dhoma e fëmijëve', 'Second bedroom'), x: 0, y: 5.8, w: 4.2, d: 3.2 },
        { name: n('Banjo', 'Bathroom'), x: 4.2, y: 5.8, w: 2.4, d: 3.2 },
        { name: n('Tualeti', 'WC'), x: 6.6, y: 5.8, w: 1.4, d: 3.2 },
        { name: n('Depo', 'Storage'), x: 8.0, y: 5.8, w: 1.6, d: 3.2 },
        { name: n('Hyrja', 'Entrance'), x: 9.6, y: 5.8, w: 2.0, d: 3.2 },
        { name: n('Ballkoni', 'Balcony'), x: 0, y: -1.6, w: 6.2, d: 1.6, open: true },
      ],
      doors: [
        { o: 'h', at: 9.0, a: 10.1, b: 11.1 }, { o: 'h', at: 5.8, a: 9.8, b: 11.4 }, { o: 'h', at: 4.4, a: 2.4, b: 3.8 }, { o: 'h', at: 4.4, a: 7.0, b: 7.9 },
        { o: 'h', at: 5.8, a: 1.6, b: 2.5 }, { o: 'h', at: 5.8, a: 4.9, b: 5.7 }, { o: 'h', at: 5.8, a: 6.9, b: 7.6 }, { o: 'h', at: 5.8, a: 8.4, b: 9.2 },
        { o: 'h', at: 0, a: 2.0, b: 4.2 },
      ],
      windows: [{ o: 'h', at: 0, a: 7.4, b: 10.4 }, { o: 'h', at: 0, a: 0.5, b: 1.5 }, { o: 'v', at: 0, a: 1.2, b: 3.4 }, { o: 'h', at: 9.0, a: 1.0, b: 3.2 }, { o: 'v', at: 11.6, a: 1.0, b: 3.2 }],
      furniture: [
        { x: 0.35, y: 0.9, w: 0.95, d: 2.4, h: 0.7, c: SOFT }, { x: 0.35, y: 0.9, w: 0.25, d: 2.4, h: 0.95, c: SOFT }, { x: 1.8, y: 1.6, w: 1.1, d: 0.7, h: 0.38, c: WOOD },
        { x: 5.45, y: 0.3, w: 0.6, d: 3.2, h: 0.9, c: WHITE }, { x: 3.9, y: 0.8, w: 0.9, d: 2.0, h: 0.9, c: DARK }, { x: 0.5, y: 3.5, w: 1.5, d: 0.75, h: 0.74, c: WOOD },
        { x: 8.1, y: 1.0, w: 1.8, d: 2.1, h: 0.45, c: BED }, { x: 8.1, y: 0.85, w: 1.8, d: 0.15, h: 1.0, c: DARK }, { x: 6.35, y: 0.3, w: 0.6, d: 2.6, h: 1.4, c: WOOD },
        { x: 0.3, y: 7.3, w: 2.0, d: 1.4, h: 0.45, c: BED }, { x: 3.3, y: 6.1, w: 0.7, d: 1.4, h: 0.74, c: WOOD },
        { x: 4.4, y: 8.15, w: 1.7, d: 0.7, h: 0.55, c: WHITE }, { x: 8.15, y: 8.3, w: 1.3, d: 0.5, h: 1.3, c: WOOD },
      ],
    }],
  },
  duplex: {
    name: n('Dupleks me tarracë', 'Duplex with terrace'),
    levels: [{
      name: n('Niveli i poshtëm', 'Lower level'),
      rooms: [
        { name: n('Salloni', 'Living room'), x: 0, y: 0, w: 6, d: 4.6 }, { name: n('Kuzhina', 'Kitchen'), x: 6, y: 0, w: 4, d: 4.6 },
        { name: n('Korridori me shkallë', 'Hall and stairs'), x: 0, y: 4.6, w: 6, d: 2.4 }, { name: n('Tualeti', 'WC'), x: 6, y: 4.6, w: 1.8, d: 2.4 },
        { name: n('Dhoma e punës', 'Study'), x: 7.8, y: 4.6, w: 2.2, d: 2.4 }, { name: n('Tarraca', 'Terrace'), x: 0, y: -2.2, w: 10, d: 2.2, open: true },
      ],
      doors: [{ o: 'h', at: 7.0, a: 0.6, b: 1.6 }, { o: 'h', at: 4.6, a: 2.6, b: 4.4 }, { o: 'v', at: 6, a: 1.0, b: 3.6 }, { o: 'v', at: 6, a: 5.2, b: 6.0 }, { o: 'h', at: 4.6, a: 8.4, b: 9.2 }, { o: 'h', at: 0, a: 1.5, b: 4.5 }],
      windows: [{ o: 'h', at: 0, a: 6.8, b: 9.2 }, { o: 'v', at: 0, a: 1.0, b: 3.4 }, { o: 'v', at: 10, a: 5.2, b: 6.4 }],
      furniture: [
        { x: 0.4, y: 2.9, w: 2.6, d: 0.95, h: 0.7, c: SOFT }, { x: 0.4, y: 3.6, w: 2.6, d: 0.25, h: 0.95, c: SOFT }, { x: 1.1, y: 1.6, w: 1.2, d: 0.7, h: 0.38, c: WOOD },
        { x: 9.25, y: 0.3, w: 0.6, d: 3.6, h: 0.9, c: WHITE }, { x: 7.0, y: 1.3, w: 1.0, d: 2.2, h: 0.9, c: DARK },
        ...[0, 1, 2, 3, 4, 5].map((i) => ({ x: 3.3 + i * 0.42, y: 5.6, w: 0.42, d: 1.2, h: 0.22 * (i + 1), c: WOOD })),
        { x: 8.0, y: 6.3, w: 1.6, d: 0.6, h: 0.74, c: WOOD },
      ],
    }, {
      name: n('Niveli i sipërm', 'Upper level'),
      rooms: [
        { name: n('Dhoma kryesore', 'Main bedroom'), x: 0, y: 0, w: 5.2, d: 4.6 }, { name: n('Dhoma e gjumit 2', 'Bedroom 2'), x: 5.2, y: 0, w: 4.8, d: 4.6 },
        { name: n('Hapësira e shkallëve', 'Landing'), x: 0, y: 4.6, w: 6, d: 2.4 }, { name: n('Banjo', 'Bathroom'), x: 6, y: 4.6, w: 4, d: 2.4 },
      ],
      doors: [{ o: 'h', at: 4.6, a: 1.0, b: 1.9 }, { o: 'h', at: 4.6, a: 5.25, b: 5.95 }, { o: 'v', at: 6, a: 5.2, b: 6.0 }],
      windows: [{ o: 'h', at: 0, a: 1.2, b: 4.0 }, { o: 'h', at: 0, a: 6.2, b: 9.0 }, { o: 'v', at: 10, a: 5.2, b: 6.4 }],
      furniture: [
        { x: 1.7, y: 0.9, w: 1.8, d: 2.1, h: 0.45, c: BED }, { x: 1.7, y: 0.75, w: 1.8, d: 0.15, h: 1.0, c: DARK }, { x: 4.45, y: 1.2, w: 0.6, d: 3.0, h: 1.4, c: WOOD },
        { x: 7.0, y: 0.9, w: 1.6, d: 2.0, h: 0.45, c: BED }, { x: 7.0, y: 0.75, w: 1.6, d: 0.15, h: 1.0, c: DARK },
        { x: 8.1, y: 6.15, w: 1.7, d: 0.7, h: 0.55, c: WHITE }, { x: 3.3, y: 5.6, w: 2.5, d: 1.2, h: 0.08, c: DARK },
      ],
    }],
  },
};
