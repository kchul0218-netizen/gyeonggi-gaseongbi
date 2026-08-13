import FavoritesList from "@/components/FavoritesList";
import FavoritesTopBar from "@/components/FavoritesTopBar";
import MobileShell from "@/components/MobileShell";
import { PAGE_BOTTOM_CLASS } from "@/components/BottomNav";

export default function FavoritesPage() {
  return (
    <MobileShell>
      <FavoritesTopBar />

      <div className={PAGE_BOTTOM_CLASS}>
        <FavoritesList />
      </div>
    </MobileShell>
  );
}
