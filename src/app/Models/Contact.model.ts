// ============================================================
// Contact submission payload accepted by POST api/contact/send.
// ============================================================

export interface ContactDto {
  /** Full name of the person reaching out. */
  fullName: string;

  /** Business or professional email address. */
  email: string;

  /** Optional phone number, including the country code when available. */
  phone: string;

  /** Optional company or organisation name. */
  company: string;

  /** Reason for contact. */
  subject: string;

  /** Detailed message body. */
  message: string;
}

/** Shape returned by the backend after submitting the contact form. */
export interface ContactResponseDto {
  success: boolean;
  message: string;
}
