import { Pacifico } from 'next/font/google'
import ChristmasStoryExperience from './components/ChristmasStoryExperience'

const pacifico = Pacifico({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-pacifico',
})

export const metadata = {
  title: 'The Christmas Story – The Journey of Our Saviour',
  description:
    'Journey through the biblical Christmas story with Church of Christ – Union Church, Bhubaneswar. Follow the winding road from the announcement to Mary in Nazareth to the worship of the newborn King in Bethlehem.',
  keywords: [
    'Christmas Story',
    'Birth of Jesus Christ',
    'Union Church Bhubaneswar Christmas',
    'Church of Christ Bhubaneswar',
    'Biblical Christmas Journey',
    'Nativity Story',
  ],
  alternates: {
    canonical: 'https://unionchurch.in/christmas-story',
  },
  openGraph: {
    type: 'article',
    locale: 'en_IN',
    url: 'https://unionchurch.in/christmas-story',
    title: 'The Christmas Story – The Journey of Our Saviour | Union Church Bhubaneswar',
    description:
      'From the promise of His coming to the worship of the newborn King, discover the illustrated biblical story of Jesus Christ through the pages of Scripture.',
    siteName: 'Church of Christ (Union Church)',
    images: [
      {
        url: '/christmas/images/birth-of-jesus.webp',
        width: 1024,
        height: 576,
        alt: 'The Birth of Jesus Christ in Bethlehem — Church of Christ, Union Church Bhubaneswar',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Christmas Story – The Journey of Our Saviour',
    description:
      'Follow the illustrated biblical journey of the birth of Jesus Christ from Nazareth to Bethlehem.',
    images: ['/christmas/images/birth-of-jesus.webp'],
  },
}

export default function ChristmasStoryPage() {
  return (
    <div className={pacifico.variable}>
      <ChristmasStoryExperience />
    </div>
  )
}
