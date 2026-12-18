import { getCurrentUser } from "@/lib/auth";
import LumoraLanding from "@/components/lumora/LumoraLanding";

export default async function LandingPage() {
  const user = await getCurrentUser();
  return <LumoraLanding user={user} />;
}
