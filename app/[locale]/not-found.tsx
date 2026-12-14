import { NotFoundMessage } from "@/components/ui/NotFoundMessage";
import { getMessages } from "@/lib/i18n";

// not-found files get no params: the client part picks the language from the URL.
export default function NotFound() {
  return (
    <NotFoundMessage
      labels={{
        de: getMessages("de").legal.back,
        en: getMessages("en").legal.back,
        uk: getMessages("uk").legal.back,
        el: getMessages("el").legal.back,
      }}
    />
  );
}
