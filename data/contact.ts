/**
 * Public contact details, shown in the footer and the contact section.
 * The e-mail address comes from the deployment environment
 * (NEXT_PUBLIC_CONTACT_EMAIL=hello@example.de); nothing is rendered while it is missing.
 */
export const contactInfo = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  phone: { display: "+49 176 57600686", href: "tel:+4917657600686" },
  instagram: {
    handle: "@frameno9.agency",
    url: "https://www.instagram.com/frameno9.agency/",
  },
};
