# LOI Writer Currency

Land Master uses the existing Letter of Intent merge template in Zoho Writer. The written sales price and earnest money include the cents and the currency unit directly from `PF_Build_LOI_Document`. The amount per acre is also available as `Amount_per_Acre_Written`. Put that text field immediately before the existing numeric Amount per Acre field in parentheses. Keep the existing numeric field and its USD number format. The older Writer template still works before the per-acre text field is inserted.

After the Creator function is promoted, download Word from a saved LOI in Pro Forma and check the written total, amount per acre and earnest money against the numeric amounts. Include a fractional-cent rounding case and a whole-dollar case. Verify a Purchase Agreement still uses the existing written-money format.

To roll back the function, remove the added per-acre text field from Writer before restoring the previous Creator function. Earlier generated files and worksheet terms need no data changes.
