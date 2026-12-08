import { getAdminSession } from "@/lib/auth";
import { getActivePoll, getAllAdminArticles } from "@/lib/articles";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminStudio from "@/components/admin/AdminStudio";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Editorial Studio — THE INDIAN NEWSPAPER.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLogin />;
  }

  let articles = [];
  let activePoll = null;

  try {
    [articles, activePoll] = await Promise.all([
      getAllAdminArticles(),
      getActivePoll(),
    ]);
  } catch (err) {
    console.error("Admin DB load error:", err.message);
  }

  return (
    <AdminStudio
      initialArticles={articles}
      initialPoll={activePoll}
      editorUsername={session.username || "admin"}
    />
  );
}