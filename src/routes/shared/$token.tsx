import { createFileRoute, Link } from "@tanstack/react-router";
import { LinkIcon } from "lucide-react";

import { Page, StateMessage } from "@/components/amuse/ui";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n/use-t";

/**
 * Public shared-summary route. Phase 0 creates no real links, so every token resolves to the
 * unavailable state, which reveals nothing about any visit.
 */
export const Route = createFileRoute("/shared/$token")({
  head: () => ({
    meta: [{ title: "Shared summary — amuse" }, { name: "robots", content: "noindex" }],
  }),
  component: SharedPage,
});

function SharedPage() {
  const { t } = useT();
  return (
    <Page className="py-16">
      <StateMessage
        icon={<LinkIcon />}
        title={t("shared.unavailable.title")}
        body={t("shared.unavailable.body")}
        action={
          <Link to="/" className={buttonVariants({ size: "touch-sm" })}>
            {t("shared.home")}
          </Link>
        }
      />
    </Page>
  );
}
