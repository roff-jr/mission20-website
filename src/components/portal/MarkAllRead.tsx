import { markNotificationsReadAction } from "@/app/(account)/message-actions";
import { Button } from "@/components/ui/Button";

export function MarkAllRead() {
  return (
    <form action={markNotificationsReadAction}>
      <Button type="submit" variant="secondary" size="sm">
        Mark all as read
      </Button>
    </form>
  );
}
