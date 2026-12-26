import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { signOut } from './actions';
import AutoThumbs from '@/components/AutoThumbs';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const sb = supabaseServer();
  const { count: players } = await sb.from('players').select('*', { count: 'exact', head: true });
  const { count: cats } = await sb.from('categories').select('*', { count: 'exact', head: true });
  return (
    <main className="wrap">
      <h1>Admin</h1>
      <AutoThumbs />
      <div className="grid">
        <div className="cat"><h3>{players ?? 0} players</h3><Link className="btn" href="/admin/players/new">Add player</Link></div>
        <div className="cat"><h3>{cats ?? 0} categories</h3><Link className="btn" href="/admin/categories">Manage categories</Link></div>
          <div className="cat"><h3>Events</h3><Link className="btn" href="/admin/events">Manage events</Link></div>
          <div className="cat"><h3>Gallery</h3><Link className="btn" href="/admin/gallery">Manage photos</Link></div>
          <div className="cat"><h3>Videos</h3><Link className="btn" href="/admin/videos">Manage videos</Link></div>
          <div className="cat"><h3>Home content</h3><Link className="btn" href="/admin/home">Manage home</Link></div>
        <div className="cat"><h3>Competitions</h3><Link className="btn" href="/admin/competitions">Manage competitions</Link></div>
        <div className="cat"><h3>Auctions</h3><Link className="btn" href="/admin/auctions">Manage auctions</Link></div>
        <div className="cat"><h3>Registrations</h3><Link className="btn" href="/admin/registrations">Manage Registrations</Link></div>
          <div className="cat"><h3>About section</h3><Link className="btn" href="/admin/about">Manage About</Link></div>
        <div className="cat"><h3>Team owners</h3><Link className="btn" href="/admin/owners">Owner registrations</Link></div>
        <div className="cat"><h3>Seva coin</h3><Link className="btn" href="/admin/seva">Coin do</Link></div>
        <div className="cat"><h3>Theme songs</h3><Link className="btn" href="/admin/songs">Gaana lagao</Link></div>
        <div className="cat"><h3>Padhai corner</h3><Link className="btn" href="/admin/padhai">Form aur paper jodo</Link></div>
        <div className="cat"><h3>KPL</h3><Link className="btn" href="/admin/kpl">Manage KPL</Link></div>
        <div className="cat"><h3>Awards</h3><Link className="btn" href="/admin/awards">Manage awards</Link></div>
        <div className="cat"><h3>Hall of Fame</h3><Link className="btn" href="/admin/hall-of-fame">Manage Hall of Fame</Link></div>
        <div className="cat"><h3>Trophy Room</h3><Link className="btn" href="/admin/trophies">Manage trophies</Link></div>
        <div className="cat"><h3>Kasigoda Khabar</h3><Link className="btn" href="/admin/khabar">Manage stories</Link></div>
  <div className="cat"><h3>GZ Arena</h3><Link className="btn" href="/admin/arena">Manage Arena</Link></div>
  <div className="cat"><h3>Analytics</h3><Link className="btn" href="/admin/analytics">Visitors and sponsors</Link></div>
  <div className="cat"><h3>Characters</h3><Link className="btn" href="/admin/characters">Player characters</Link></div>
  <div className="cat"><h3>Live Stream</h3><Link className="btn" href="/admin/overlay">Stream Overlay</Link></div>
  <div className="cat"><h3>Awards Night</h3><Link className="btn" href="/admin/awards-night">Manage Awards Night</Link></div>
  <div className="cat"><h3>Notifications</h3><Link className="btn" href="/admin/push">Send Notification</Link></div>
  <div className="cat"><h3>Club Fund</h3><Link className="btn" href="/admin/fund">Manage fund</Link></div>
        <div className="cat"><h3>Ground</h3><Link className="btn" href="/admin/ground">Status, diary, equipment</Link></div>
        <div className="cat"><h3>Volunteers</h3><Link className="btn" href="/admin/volunteers">Manage volunteers</Link></div>
        <div className="cat"><h3>GZ Academy</h3><Link className="btn" href="/admin/academy">Manage Academy</Link></div>
        <div className="cat"><h3>Alumni</h3><Link className="btn" href="/admin/alumni">Manage Alumni</Link></div>
        <div className="cat"><h3>Fantasy League</h3><Link className="btn" href="/admin/fantasy">Approve and coins</Link></div>
        <div className="cat"><h3>Certificates</h3><Link className="btn" href="/admin/certificates">Make certificates</Link></div>
        <div className="cat"><h3>QR posters</h3><Link className="btn" href="/admin/qr">Make QR posters</Link></div>
        <div className="cat"><h3>Highlights</h3><Link className="btn" href="/admin/highlights">Manage highlights</Link></div>
  <div className="cat"><h3>Time Machine</h3><Link className="btn" href="/admin/timeline">Milestones</Link></div>
        <div className="cat"><h3>Photo Contest</h3><Link className="btn" href="/admin/photo-contest">Manage contest</Link></div>
        <div className="cat"><h3>Team Reveal</h3><Link className="btn" href="/admin/team-reveal">Squad posters</Link></div>
        <div className="cat"><h3>Match Poster</h3><Link className="btn" href="/admin/match-poster">Match day posters</Link></div>
        <div className="cat"><h3>Live Stream Guide</h3><Link className="btn" href="/admin/stream-guide">Stream link and guide</Link></div>
        <div className="cat"><h3>Event Share Cards</h3><Link className="btn" href="/admin/events/share">Instagram cards</Link></div>
        <div className="cat"><h3>Daily Spin</h3><Link className="btn" href="/admin/spin">Titles and chances</Link></div>
        <div className="cat"><h3>Mohalla Map</h3><Link className="btn" href="/admin/mohalla">Players ke pin</Link></div>
      </div>
      <form action={signOut} style={{ marginTop: '1.5rem' }}><button className="ghost btn">Sign out</button></form>
    </main>
  );
}
