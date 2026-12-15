
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";

export function StatusBadge({ status = "todo" }: { status?: string }) {
  const language = usePreferencesStore((state) => state.language);
  return <span className={"status-badge status-" + status}>{t(status, language)}</span>;
}
