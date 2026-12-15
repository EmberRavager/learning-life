
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";

export function StatusBadge({ status = "todo" }: { status?: string }) {
  const language = usePreferencesStore((state) => state.language);
  const key = status === "exposed" ? "review" : status;
  return <span className={"status-badge status-" + status}>{t(key, language)}</span>;
}
