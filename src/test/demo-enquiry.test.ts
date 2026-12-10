import { describe, expect, it } from "vitest";
import { demoEnquirySchema, demoConfirmation } from "../lib/demo-enquiry";

const valid = { name: "Sample Visitor", phone: "+263 78 119 4316", vehicle: "Sample SUV, 2018", message: "Interested in a trade-in." };

describe("Demo enquiry", () => {
  it("accepts a complete enquiry preview", () => {
    expect(demoEnquirySchema.safeParse(valid).success).toBe(true);
  });
  it("requires a name, phone and vehicle details", () => {
    for (const field of ["name", "phone", "vehicle"]) {
      expect(demoEnquirySchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
    }
  });
  it("rejects invalid phone characters", () => {
    expect(demoEnquirySchema.safeParse({ ...valid, phone: "not-a-number" }).success).toBe(false);
  });
  it("keeps the preview confirmation explicitly non-submitting", () => {
    expect(demoConfirmation).toContain("has not been sent or saved");
  });
});