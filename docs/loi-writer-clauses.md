# LOI Writer Clause Fields

The Letter of Intent supports the following optional fields after the matching `PF_Build_LOI_Document` function is published in Creator. Keep the source-field definitions in Writer until the function's field validation is updated.

| Writer Field | Placement |
| --- | --- |
| `LOI_Salutation` | Between Dear and the colon. Falls back to the Seller name when no authorized signer is saved. Use the existing signer field for signature lines. |
| `LOI_Response_Date_Text` | Replace the date field in the reply paragraph with the saved response date in month-day-year wording. |
| `LOI_Acquisition_Contact` | Replace the address field in the reply paragraph with the saved acquisition contact email, or a clear missing-value marker. |
| `LOI_Extension_Clause` | Replace the extension paragraph's text after the heading. A saved zero produces the no-extension clause. A positive count requires duration and deposit. Missing terms are labeled. |
| `LOI_Closing_Extension_Text` | After Feasibility Period and before the existing period in the closing paragraph. Includes extension wording only when the worksheet grants extensions. |

The per-acre amount uses title case in the LOI. Sales price and earnest money retain their written currency format and the PSA remains on its existing terms.

Test a saved LOI with an authorized signer, a blank signer, an explicit zero extension count, and a positive extension count with both complete and missing values. Compare the resulting Word files before enabling the new field placements. Roll back by restoring the prior Writer wording and the previous Creator function.
