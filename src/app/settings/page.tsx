import MobileShell from "@/components/MobileShell";
import SettingsContent from "@/components/SettingsContent";
import SettingsTopBar from "@/components/SettingsTopBar";

export default function SettingsPage() {
  return (
    <MobileShell>
      <SettingsTopBar />
      <SettingsContent />
    </MobileShell>
  );
}
