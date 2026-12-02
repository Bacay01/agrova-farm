import ProfileView from "@/components/account/ProfileView";

export const metadata = { title: "Your profile — Agrova Farms" };

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-xl px-4 pt-28 sm:px-6">
      <ProfileView />
    </main>
  );
}
