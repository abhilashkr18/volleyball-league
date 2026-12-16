import { fantasyJoin } from '@/app/fantasy/actions';

// Two small forms: create an account, or log back in. No email, just a name and a 4 digit PIN.
export default function FantasyJoin({ next = '/fantasy' }) {
  return (
    <div className="fx-join">
      <form action={fantasyJoin} className="fx-box g">
        <h3>New player</h3>
        <input type="hidden" name="mode" value="new" /><input type="hidden" name="next" value={next} />
        <label>Pick a name</label>
        <input name="name" required minLength={3} maxLength={20} placeholder="e.g. Raza Fan" autoComplete="off" />
        <label>Make a 4 digit PIN</label>
        <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required placeholder="••••" autoComplete="new-password" />
        <button className="fx-btn">Join the game</button>
      </form>
      <form action={fantasyJoin} className="fx-box p">
        <h3>Already playing</h3>
        <input type="hidden" name="mode" value="login" /><input type="hidden" name="next" value={next} />
        <label>Your name</label>
        <input name="name" required minLength={3} maxLength={20} autoComplete="off" />
        <label>Your PIN</label>
        <input name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} required placeholder="••••" autoComplete="current-password" />
        <button className="fx-btn alt">Log in</button>
      </form>
    </div>
  );
}
