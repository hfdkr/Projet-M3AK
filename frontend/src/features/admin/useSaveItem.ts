import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/Toast";
import { useI18n } from "@/i18n/i18n";
import { api } from "@/lib/api";
import { useAdminKey } from "./queries";
import { useAction } from "@/lib/useAction";

/** Creates or updates a catalogue item, then refreshes the admin lists and the public catalogue. */
export function useSaveItem(path: "/admin/services" | "/admin/categories" | "/admin/articles", id: string | undefined, onSaved: () => void) {
  const { t } = useI18n();
  const client = useQueryClient();
  const toast = useToast();
  const key = useAdminKey();
  return useAction({
    mutationFn: (body: object) => (id ? api.patch(`${path}/${id}`, body) : api.post(path, body)),
    onSuccess: async () => {
      toast(t.common.saved);
      await Promise.all([client.invalidateQueries({ queryKey: key }), client.invalidateQueries({ queryKey: ["public"] })]);
      onSaved();
    },
  });
}
