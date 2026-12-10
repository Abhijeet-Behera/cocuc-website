/**
 * The Christmas Story — The Journey of Our Saviour
 * Data model & biblically accurate chapter content for
 * Church of Christ – Union Church Bhubaneswar (/christmas-story).
 */

/**
 * @typedef {'text-left' | 'text-right' | 'concluding'} ChapterLayout
 *
 * @typedef {Object} StoryChapterImage
 * @property {string} src - Public path under /christmas/images/
 * @property {string} alt - Meaningful descriptive alt text
 * @property {number} width - Intrinsic width for Next.js Image
 * @property {number} height - Intrinsic height for Next.js Image
 * @property {string} fallbackScene - Poetic scene caption if artwork is pending
 *
 * @typedef {Object} StoryChapterData
 * @property {string} id - Anchor ID for smooth scrolling
 * @property {number} index - Zero-based chapter index
 * @property {string} number - Display number ("01".."07")
 * @property {string} shortLabel - Compact label for journey navigation
 * @property {string} eventTitle - Official event heading
 * @property {string} title - Editorial chapter title
 * @property {string} scriptureRef - Primary Gospel passage reference
 * @property {string} intro - Short introductory sentence
 * @property {string[]} narrative - Readable biblical narrative paragraphs
 * @property {string} keyVerseRef - Key scripture citation
 * @property {string} keyVerseText - Key scripture quotation
 * @property {string} reflection - Spiritual reflection
 * @property {StoryChapterImage} image - Chapter artwork configuration
 * @property {ChapterLayout} layout - Desktop layout orientation
 * @property {boolean} [isFeatured] - Highlights the Birth of Jesus chapter
 * @property {number} roadProgress - Normalized position along the continuous SVG road (0..1)
 */

export const CHRISTMAS_ASSETS = {
  landscape: '/christmas/images/landscape.webp',
  hero: '/christmas/images/hero.webp',
  heroFallback: '/christmas/images/journey-bethlehem.webp',
  conclusionImage: '/christmas/images/birth-of-jesus.webp',
  decorations: {
    star: '/christmas/decorations/star.svg',
    road: '/christmas/decorations/road.svg',
    node: '/christmas/decorations/node.svg',
    oliveTree: '/christmas/decorations/olive-tree.svg',
  },
  audio: '/christmas/audio/christmas-instrumental.mp3',
}

export const HERO_CONTENT = {
  churchLabel: 'CHURCH OF CHRIST – UNION CHURCH BHUBANESWAR',
  heading: 'THE CHRISTMAS STORY',
  subtitle: 'The Journey of Our Saviour',
  supportingText:
    'From the promise of His coming to the worship of the newborn King, discover the story of Jesus Christ through the pages of Scripture.',
  verseText:
    'For unto you is born this day in the city of David a Saviour, which is Christ the Lord.',
  verseRef: 'Luke 2:11',
  ctaLabel: 'BEGIN THE JOURNEY',
}

/** @type {StoryChapterData[]} */
export const STORY_CHAPTERS = [
  {
    id: 'chapter-01',
    index: 0,
    number: '01',
    shortLabel: 'Mary',
    eventTitle: 'The Announcement to Mary',
    title: 'The Promise Revealed',
    scriptureRef: 'Luke 1:26–38',
    intro:
      'In the quiet hills of Nazareth, heaven broke into history with a promise that would redeem the world.',
    narrative: [
      'God sent the angel Gabriel to Nazareth, where he appeared to Mary, a virgin pledged to be married to Joseph. Gabriel announced that she would conceive through the Holy Spirit and give birth to a son named Jesus. He would be great and would be called the Son of the Most High.',
      "Mary responded with humility and faith, accepting God's will.",
    ],
    keyVerseRef: 'Luke 1:31',
    keyVerseText:
      'And, behold, thou shalt conceive in thy womb, and bring forth a son, and shalt call his name JESUS.',
    reflection:
      "Mary's response teaches us to trust God's promises even when we do not fully understand His plans.",
    image: {
      src: '/christmas/images/announcement-mary.webp',
      alt: 'The angel Gabriel appearing in golden light to Mary inside her stone home in Nazareth',
      width: 1024,
      height: 576,
      fallbackScene: 'Nazareth — The Angel Gabriel Announces the Coming Messiah',
    },
    layout: 'text-left',
    roadProgress: 0.06,
  },
  {
    id: 'chapter-02',
    index: 1,
    number: '02',
    shortLabel: 'Joseph',
    eventTitle: "Joseph Receives the Angel's Message",
    title: 'A Faith That Obeys',
    scriptureRef: 'Matthew 1:18–25',
    intro:
      'In the stillness of the night, an angel of the Lord brought assurance and a sacred calling to a righteous carpenter.',
    narrative: [
      'Joseph discovered that Mary was expecting a child before they came together. Being righteous, he considered handling the situation quietly.',
      'An angel of the Lord appeared to Joseph in a dream and explained that the child was conceived through the Holy Spirit. Joseph was instructed to name Him Jesus because He would save His people from their sins.',
      "Joseph obeyed God's instruction and took Mary as his wife.",
    ],
    keyVerseRef: 'Matthew 1:21',
    keyVerseText:
      'And she shall bring forth a son, and thou shalt call his name JESUS: for he shall save his people from their sins.',
    reflection:
      'Joseph reminds us that genuine faith is demonstrated through obedience.',
    image: {
      src: '/christmas/images/joseph-dream.webp',
      alt: 'An angel of the Lord appearing in a dream to Joseph as he rests in his stone workshop',
      width: 1024,
      height: 576,
      fallbackScene: "Joseph's Dream — Reassured by the Messenger of the Lord",
    },
    layout: 'text-right',
    roadProgress: 0.21,
  },
  {
    id: 'chapter-03',
    index: 2,
    number: '03',
    shortLabel: 'Bethlehem',
    eventTitle: 'The Journey to Bethlehem',
    title: 'The Road to Bethlehem',
    scriptureRef: 'Luke 2:1–5',
    intro:
      'Along winding Judean roads terraced with olive groves, an earthly decree guided Mary and Joseph toward ancient prophecy.',
    narrative: [
      'Caesar Augustus issued a decree for a census. Joseph travelled from Nazareth in Galilee to Bethlehem in Judea because he belonged to the house and lineage of David.',
      'Mary accompanied him while expecting the child.',
      "Their journey brought them to Bethlehem, the city associated with the fulfilment of the Messiah's prophecy.",
    ],
    keyVerseRef: 'Micah 5:2',
    keyVerseText:
      'But thou, Bethlehem Ephratah, though thou be little among the thousands of Judah, yet out of thee shall he come forth unto me that is to be ruler in Israel.',
    reflection:
      "God's promises are fulfilled according to His purpose, even through ordinary historical events.",
    image: {
      src: '/christmas/images/journey-bethlehem.webp',
      alt: 'Mary riding a donkey and Joseph walking along a winding dirt road through olive hills toward Bethlehem at twilight',
      width: 1024,
      height: 576,
      fallbackScene: 'The Winding Road to Bethlehem Under the Judean Sky',
    },
    layout: 'text-left',
    roadProgress: 0.36,
  },
  {
    id: 'chapter-04',
    index: 3,
    number: '04',
    shortLabel: 'Birth',
    eventTitle: 'The Birth of Jesus Christ',
    title: 'The Saviour Is Born',
    scriptureRef: 'Luke 2:6–7',
    intro:
      'In the quiet warmth of humble shelter, the promised King of Kings entered our world wrapped in swaddling clothes.',
    narrative: [
      'While Mary and Joseph were in Bethlehem, the time came for Mary to give birth.',
      'She gave birth to her firstborn son, wrapped Him in swaddling clothes and laid Him in a manger because there was no room for them in the inn or guest accommodation.',
      'The promised Saviour entered the world in humility.',
    ],
    keyVerseRef: 'Luke 2:7',
    keyVerseText:
      'And she brought forth her firstborn son, and wrapped him in swaddling clothes, and laid him in a manger; because there was no room for them in the inn.',
    reflection:
      "The King of Kings came into the world in humility, showing us the beauty of God's love.",
    image: {
      src: '/christmas/images/birth-of-jesus.webp',
      alt: 'Mary and Joseph gazing warmly upon the newborn Jesus wrapped in swaddling clothes in a manger illuminated by oil lamps',
      width: 1024,
      height: 576,
      fallbackScene: 'Bethlehem — The Newborn Saviour Laid in a Manger',
    },
    layout: 'text-right',
    isFeatured: true,
    roadProgress: 0.51,
  },
  {
    id: 'chapter-05',
    index: 4,
    number: '05',
    shortLabel: 'Angels',
    eventTitle: 'The Angels Announce the Birth',
    title: 'Good News of Great Joy',
    scriptureRef: 'Luke 2:8–14',
    intro:
      'Over quiet hillsides where shepherds watched their flocks by night, heaven illuminated the dark with songs of peace.',
    narrative: [
      'Shepherds were watching their flocks at night when an angel of the Lord appeared before them.',
      'The angel told them not to be afraid and announced good news of great joy for all people.',
      'A Saviour had been born in the city of David. He was Christ the Lord.',
      'Suddenly, a multitude of the heavenly host appeared, praising God.',
    ],
    keyVerseRef: 'Luke 2:10–11',
    keyVerseText:
      'Fear not: for, behold, I bring you good tidings of great joy, which shall be to all people. For unto you is born this day in the city of David a Saviour, which is Christ the Lord.',
    reflection:
      'The good news of Jesus Christ is a message of hope and salvation for everyone.',
    image: {
      src: '/christmas/images/angel-announcement.webp',
      alt: 'A radiant angel appearing in the starry sky above Judean shepherds and their flocks gathered near a campfire',
      width: 1024,
      height: 576,
      fallbackScene: 'Judean Hills — The Angel Proclaims Good News to the Shepherds',
    },
    layout: 'text-left',
    roadProgress: 0.67,
  },
  {
    id: 'chapter-06',
    index: 5,
    number: '06',
    shortLabel: 'Shepherds',
    eventTitle: 'The Shepherds Visit Jesus',
    title: 'The First Witnesses',
    scriptureRef: 'Luke 2:15–20',
    intro:
      'Responding immediately in faith, the shepherds hurried to Bethlehem and became the first heralds of the newborn Saviour.',
    narrative: [
      'After the angels departed, the shepherds decided to travel to Bethlehem to see what the Lord had revealed to them.',
      'They hurried and found Mary, Joseph and the baby lying in a manger.',
      'After seeing Him, they shared the message they had received from the angel. They returned glorifying and praising God.',
    ],
    keyVerseRef: 'Luke 2:16',
    keyVerseText:
      'And they came with haste, and found Mary, and Joseph, and the babe lying in a manger.',
    reflection:
      "The shepherds teach us to respond to God's message with faith, share the good news and glorify Him.",
    image: {
      src: '/christmas/images/shepherds-visit.webp',
      alt: 'Shepherds kneeling reverently beside the manger in Bethlehem to behold the newborn Jesus with Mary and Joseph',
      width: 1024,
      height: 576,
      fallbackScene: 'Bethlehem — The Shepherds Kneel in Wonder Before the Manger',
    },
    layout: 'text-right',
    roadProgress: 0.82,
  },
  {
    id: 'chapter-07',
    index: 6,
    number: '07',
    shortLabel: 'Wise Men',
    eventTitle: 'The Wise Men Worship Jesus',
    title: 'Worshipping the King',
    scriptureRef: 'Matthew 2:1–12',
    intro:
      'Led from the East by His star, seekers entered the house in Bethlehem and bowed in reverence before the young child.',
    narrative: [
      'Wise men from the East arrived in Jerusalem asking about the child born King of the Jews.',
      'They had seen His star and had come to worship Him.',
      'After receiving directions from the chief priests and scribes, they travelled to Bethlehem. They entered a house and saw the child with Mary, His mother.',
      'They fell down and worshipped Him, presenting gold, frankincense and myrrh.',
      'God warned them in a dream not to return to Herod, so they departed by another route.',
    ],
    keyVerseRef: 'Matthew 2:11',
    keyVerseText:
      'And when they were come into the house, they saw the young child with Mary his mother, and fell down, and worshipped him: and when they had opened their treasures, they presented unto him gifts; gold, and frankincense, and myrrh.',
    reflection:
      'The wise men remind us that Jesus is worthy of worship and honour from all nations.',
    image: {
      src: '/christmas/images/wise-men.webp',
      alt: 'Wise men from the East kneeling inside a stone house in Bethlehem, presenting gold, frankincense, and myrrh to the young child Jesus held by Mary while Joseph stands beside them',
      width: 1024,
      height: 576,
      fallbackScene: 'A House in Bethlehem — Wise Men from the East Worship the Child',
    },
    layout: 'concluding',
    roadProgress: 0.96,
  },
]

export const CONCLUSION_CONTENT = {
  heading: 'THE GREATEST GIFT',
  message:
    "Christmas reminds us of God's greatest gift to humanity – Jesus Christ, our Saviour and Lord.",
  verseText:
    'For God so loved the world, that he gave his only begotten Son...',
  verseRef: 'John 3:16',
  blessing:
    'May the love, hope and peace of Christ fill every heart and every home.',
  ctaLabel: 'RETURN TO CHURCH WEBSITE',
  ctaHref: '/',
}
