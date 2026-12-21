import ContactContent from "@/components/ContactContent";
import PillNav from "@/components/PillNav";

export const metadata = {
  title: "Contact — Msquare Solutions",
  description: "Tell Msquare Solutions what you need. We reply within one working day.",
};

export default function ContactPage() {
  return (
    <>
      <ContactContent />
      <PillNav active="/contact" />
    </>
  );
}
