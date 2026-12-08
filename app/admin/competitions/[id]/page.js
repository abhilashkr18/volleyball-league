import { redirect } from 'next/navigation';

// The competition is now set up step by step:
// 1 Details → 2 Teams → 3 Players → 4 Matches. Opening a competition starts at step 1.
export default function CompetitionHome({ params }) {
  redirect(`/admin/competitions/${params.id}/details`);
}
