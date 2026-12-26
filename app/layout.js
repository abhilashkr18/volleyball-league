import './globals.css';
import Link from 'next/link';
import { Barlow, Anton, Kaushan_Script, Noto_Sans_Devanagari } from 'next/font/google';
import JoinMenu from '@/components/JoinMenu';
import AuctionNavBadge from '@/components/AuctionNavBadge';
import NavCompare from '@/components/NavCompare';
import OwnerTag from '@/components/OwnerTag';
import KhabarNav from '@/components/KhabarNav';
import TvNav from '@/components/TvNav';
import BackButton from '@/components/BackButton';
import NavGlow from '@/components/NavGlow';
import FooterNeon from '@/components/FooterNeon';
import AdminLink from '@/components/AdminLink';
import PushBell from '@/components/PushBell';
import VolNav from '@/components/VolNav';
import MobileMenu from '@/components/MobileMenu';
import FullPage from '@/components/FullPage';

const body = Barlow({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--font-body' });
const head = Anton({ subsets: ['latin'], weight: '400', variable: '--font-head' });
const script = Kaushan_Script({ subsets: ['latin'], weight: '400', variable: '--font-script' });
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari', 'latin'], weight: ['400', '600', '800'], variable: '--font-deva' });

export const metadata = { title: 'Ground Zero Muri', description: 'Where sports bring us together. Matches, players and live auctions at Ground Zero Muri.' };

export default function RootLayout({ children }) {
  return (
       <html lang="en" className={`${body.variable} ${head.variable} ${script.variable} ${deva.variable}`}> 
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" aria-label="Ground Zero Muri home"><img className="logo-img" src="/logo.jpg" alt="Ground Zero Muri" /></Link>
            <nav className="menu" aria-label="Main">
              <MobileMenu />
              <Link href="/">Home</Link>
              <VolNav />
              <Link href="/academy">🎓 GZ Academy</Link>
              <Link href="/alumni">🎖 Alumni</Link>
              <Link href="/padhai">📚 Padhai</Link>
              <Link href="/auction">Auction <AuctionNavBadge /></Link>
              <Link href="/kpl">KPL</Link>
              <Link href="/tournaments">Tournaments</Link>
              <Link href="/leaderboard">Leaderboard</Link>
  <Link href="/fantasy">🎯 Fantasy</Link>
              <Link href="/market">📈 Market</Link>
              <KhabarNav />
              <TvNav />
              <Link href="/about">About</Link>
              <Link href="/sports">Sports</Link>
              <Link href="/competitions">Competitions</Link>
              <Link href="/events">Events</Link>
              <Link href="/ground">🏟 Ground</Link>
              <Link href="/players">Players</Link>
              <Link href="/gallery">Gallery</Link>
              <Link href="/videos">Videos</Link>
              <Link href="/archive">Archive</Link>
              <Link href="/today">🎉 Today</Link>
              <Link href="/search">🔍 Search</Link>
              <Link href="/fund">💰 Fund</Link>
              <Link href="/arena">🎮 Arena</Link>
              <Link href="/daily-spin">🎡 Daily Spin</Link>
              <Link href="/mohalla">📍 Mohalla</Link>
              <NavCompare />
              <NavGlow />
            </nav>
                        <PushBell />
                        <JoinMenu />
          </div>
        </header>
        <BackButton />
        <FullPage />
        {children}
        <footer className="foot">
          <FooterNeon />
          <div className="wrap">
            <div className="cols">
              <div>
                <img className="logo-img" style={{ height: 70 }} src="/logo.jpg" alt="Ground Zero Muri" />
                <p><span className="script">Play Hard. Dream Big.</span></p>
              </div>
              <div>
                <h4>Quick Links</h4>
                                <Link href="/">Home</Link><Link href="/about">About</Link><Link href="/sports">Sports</Link><Link href="/gallery">Gallery</Link><Link href="/volunteer/register">Volunteer</Link>
              </div>
              <div>
                <h4>More Links</h4>
                                <Link href="/videos">Videos</Link><Link href="/events">Events</Link><Link href="/players">Players</Link><Link href="/ground">Ground Diary</Link><AdminLink />
              </div>
              <div>
                <h4>Follow Us</h4>
                              <a href="https://youtube.com/@groundzero_muri" target="_blank" rel="noopener noreferrer">YouTube</a><a href="https://www.instagram.com/ground_zero_muri" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://maps.app.goo.gl/ZJa4pZNaUE3GKRFaA" target="_blank" rel="noopener noreferrer">Location</a>  
              </div>
            </div>
            <OwnerTag />
            <p className="copy muted">© 2026 Ground Zero Muri. All rights reserved. Muri, Jharkhand.</p>
          </div>
        </footer>
      </body>
    </html>
  );
          }

