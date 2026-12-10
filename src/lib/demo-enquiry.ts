import { z } from "zod";

export const demoEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(25).regex(/^[+\d\s()-]+$/, "Please use a valid phone number."),
  vehicle: z.string().trim().min(3, "Please tell us about your vehicle.").max(250),
  message: z.string().trim().max(1000),
});

export const demoConfirmation = "Demo preview complete. Your enquiry has not been sent or saved. Contact us on WhatsApp to start a real conversation.";