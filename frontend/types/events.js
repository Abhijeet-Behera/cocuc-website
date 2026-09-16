/**
 * Church of Christ Union Church - Wing and Event Definitions
 */

export const DEFAULT_WINGS = [
  {
    id: 'general-church',
    name: 'General Church',
    slug: 'general-church',
    tagline: 'The heart of our congregational worship and community life',
    description: 'Encompasses main Sunday worship services, special prayer conventions, Bible studies, and church-wide fellowship events.',
    icon: 'Globe',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.18)',
    badge: 'Congregational',
    order: 1,
  },
  {
    id: 'ce-union',
    name: 'Christian Endeavour (CE Union)',
    slug: 'ce-union',
    tagline: 'Fostering fellowship, discipleship, and service for teenagers and young people',
    description: "A historic young people's movement dedicated to nurturing active spiritual growth, missions, and leadership skills.",
    icon: 'Sparkles',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.15)',
    badge: 'Fellowship & Discipleship',
    order: 2,
  },
  {
    id: 'womens-fellowship',
    name: "Women's Fellowship (Mahila Samiti)",
    slug: 'womens-fellowship',
    tagline: 'Encouraging women through intercessory prayer and compassionate service',
    description: 'Bringing together the women of the congregation for weekly cottage prayers, fasting prayers, and charitable outreach initiatives.',
    icon: 'HeartHandshake',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.15)',
    badge: 'Prayer & Service',
    order: 3,
  },
  {
    id: 'sunday-school',
    name: 'Sunday School',
    slug: 'sunday-school',
    tagline: "Nurturing children in the knowledge of God's Word",
    description: 'Dedicated to teaching biblical truths, moral values, and gospel action songs to children from toddler to high school age.',
    icon: 'BookOpen',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.15)',
    badge: 'Children Ministry',
    order: 4,
  },
  {
    id: 'youth-fellowship',
    name: 'Youth Fellowship',
    slug: 'youth-fellowship',
    tagline: 'Uniting and equipping the youth for Christ',
    description: 'A dynamic gathering of youth for praise, Bible studies, community outreach, and sports fellowship.',
    icon: 'Trophy',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.15)',
    badge: 'Dynamic & Active',
    order: 5,
  },
  {
    id: 'elders-fellowship',
    name: "Elder's Fellowship",
    slug: 'elders-fellowship',
    tagline: 'Sharing wisdom, prayer, and supportive fellowship in the golden years',
    description: 'A fellowship for seniors and elders of the church focusing on pastoral visits, prayer support, and community care.',
    icon: 'Palette',
    accentColor: '#800000',
    secondaryColor: '#a31f1f',
    gradient: 'from-red-900 via-rose-900 to-red-800',
    bgGlow: 'rgba(128, 0, 0, 0.15)',
    badge: 'Wisdom & Care',
    order: 6,
  }
];

export const DEFAULT_EVENTS = [
  {
    id: 'evt-2026-01',
    title: 'New Year Praise & Dedication Convention 2026',
    wingId: 'general-church',
    wingName: 'General Church',
    description: 'A grand gathering of the entire congregation to usher in 2026 with thanksgiving, intercessory prayer, inspiring sermons, and musical dedication.',
    wordCount: 22,
    folderUrl: 'https://drive.google.com/drive/folders/1a2b3c4d5e_convention_2026',
    folderId: '1a2b3c4d5e_convention_2026',
    images: [
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544427920-c49ccfb85579?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
    eventDate: '2026-01-01',
    location: 'Main Sanctuary',
    createdAt: '2026-01-02 10:00:00',
    year: '2026'
  },
  {
    id: 'evt-2025-12',
    title: 'Grand Christmas Carol Celebration & Cantata',
    wingId: 'general-church',
    wingName: 'General Church',
    description: 'Joyous annual festival of carols with the church choir, candlelight processional, orchestral orchestra, and fellowship dinner.',
    wordCount: 19,
    folderUrl: 'https://drive.google.com/drive/folders/2b3c4d5e6f_christmas_2025',
    folderId: '2b3c4d5e6f_christmas_2025',
    images: [
      'https://images.unsplash.com/photo-1543258103-a62bdc069871?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1543258103-a62bdc069871?auto=format&fit=crop&w=800&q=80',
    eventDate: '2025-12-24',
    location: 'Church Sanctuary Grounds',
    createdAt: '2025-12-25 14:30:00',
    year: '2025'
  },
  {
    id: 'evt-2025-10',
    title: 'Youth Gospel Band & Revival Summit',
    wingId: 'youth-fellowship',
    wingName: 'Youth Fellowship',
    description: 'Dynamic two-day youth revival camp focusing on Christian leadership, digital evangelism, contemporary worship, and panel discussions.',
    wordCount: 19,
    folderUrl: 'https://drive.google.com/drive/folders/3c4d5e6f7g_youth_summit_2025',
    folderId: '3c4d5e6f7g_youth_summit_2025',
    images: [
      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80',
    eventDate: '2025-10-18',
    location: 'Youth Hall & Amphitheater',
    createdAt: '2025-10-19 11:20:00',
    year: '2025'
  },
  {
    id: 'evt-2025-08',
    title: 'Christian Endeavour Talent & Bible Quiz Fest',
    wingId: 'ce-union',
    wingName: 'Christian Endeavour (CE Union)',
    description: 'Interschool and inter-church scripture memorization competition, choir performances, elocution, and biblical sketch contest for teenagers.',
    wordCount: 18,
    folderUrl: 'https://drive.google.com/drive/folders/4d5e6f7g8h_ce_fest_2025',
    folderId: '4d5e6f7g8h_ce_fest_2025',
    images: [
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80',
    eventDate: '2025-08-15',
    location: 'Fellowship Center',
    createdAt: '2025-08-16 09:45:00',
    year: '2025'
  },
  {
    id: 'evt-2025-05',
    title: "Women's Annual Mission Outreach & Medical Camp",
    wingId: 'womens-fellowship',
    wingName: "Women's Fellowship (Mahila Samiti)",
    description: 'Community health check-up camp, nutritional distribution, and intercessory prayer fellowship organized by the Mahila Samiti.',
    wordCount: 18,
    folderUrl: 'https://drive.google.com/drive/folders/5e6f7g8h9i_womens_camp_2025',
    folderId: '5e6f7g8h9i_womens_camp_2025',
    images: [
      'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=800&q=80',
    eventDate: '2025-05-10',
    location: 'Community Center & Outreach Ward',
    createdAt: '2025-05-11 16:00:00',
    year: '2025'
  },
  {
    id: 'evt-2025-04',
    title: 'Sunday School Vacation Bible School (VBS 2025)',
    wingId: 'sunday-school',
    wingName: 'Sunday School',
    description: 'Week-long Vacation Bible School packed with action songs, creative crafts, puppet shows, Bible stories, and refreshments for over 200 children.',
    wordCount: 22,
    folderUrl: 'https://drive.google.com/drive/folders/6f7g8h9i0j_vbs_2025',
    folderId: '6f7g8h9i0j_vbs_2025',
    images: [
      'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=800&q=80',
    eventDate: '2025-04-20',
    location: 'Primary Hall & Courtyard',
    createdAt: '2025-04-21 12:15:00',
    year: '2025'
  },
  {
    id: 'evt-2024-11',
    title: "Golden Agers Wisdom Thanksgiving & Health Seminar",
    wingId: 'elders-fellowship',
    wingName: "Elder's Fellowship",
    description: 'Heartfelt appreciation gathering honoring senior members of our church with health checkups, hymn singing, and testimonies.',
    wordCount: 17,
    folderUrl: 'https://drive.google.com/drive/folders/7g8h9i0j1k_elders_2024',
    folderId: '7g8h9i0j1k_elders_2024',
    images: [
      'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=800&q=80',
    eventDate: '2024-11-16',
    location: 'Senior Fellowship Room',
    createdAt: '2024-11-17 15:30:00',
    year: '2024'
  },
  {
    id: 'evt-2024-09',
    title: 'Church Foundation Day & Golden Jubilee Remembrance',
    wingId: 'general-church',
    wingName: 'General Church',
    description: 'Celebrating the heritage, founders, and historical milestones of Church of Christ Union Church Bhubaneswar with commemorative photo exhibits.',
    wordCount: 20,
    folderUrl: 'https://drive.google.com/drive/folders/8h9i0j1k2l_foundation_2024',
    folderId: '8h9i0j1k2l_foundation_2024',
    images: [
      'https://images.unsplash.com/photo-1548625361-195fe5786e68?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1548625361-195fe5786e68?auto=format&fit=crop&w=800&q=80',
    eventDate: '2024-09-22',
    location: 'Main Church Auditorium',
    createdAt: '2024-09-23 09:00:00',
    year: '2024'
  },
  {
    id: 'evt-2024-06',
    title: 'Youth Sports Fellowship & Leadership Challenge',
    wingId: 'youth-fellowship',
    wingName: 'Youth Fellowship',
    description: 'Annual inter-wing badminton and cricket tournament bringing young adults together in Christian sportsmanship and fellowship.',
    wordCount: 16,
    folderUrl: 'https://drive.google.com/drive/folders/9i0j1k2l3m_sports_2024',
    folderId: '9i0j1k2l3m_sports_2024',
    images: [
      'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1526676037777-05a232554f77?auto=format&fit=crop&w=800&q=80',
    eventDate: '2024-06-12',
    location: 'Church Sports Arena',
    createdAt: '2024-06-13 18:00:00',
    year: '2024'
  },
  {
    id: 'evt-2023-12',
    title: 'Christmas Children Pageant & Nativity Play 2023',
    wingId: 'sunday-school',
    wingName: 'Sunday School',
    description: 'Enchanting musical nativity presentation by the Sunday school children depicting the birth of Christ with handmade costumes and joyful songs.',
    wordCount: 22,
    folderUrl: 'https://drive.google.com/drive/folders/0j1k2l3m4n_nativity_2023',
    folderId: '0j1k2l3m4n_nativity_2023',
    images: [
      'https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=800&q=80'
    ],
    coverImage: 'https://images.unsplash.com/photo-1513297887119-d46091b24bfa?auto=format&fit=crop&w=800&q=80',
    eventDate: '2023-12-23',
    location: 'Main Sanctuary Stage',
    createdAt: '2023-12-24 10:15:00',
    year: '2023'
  }
];
