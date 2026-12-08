# Offer Land Type Cutover

The canonical Creator choice for `Property.Land_Type` is **Offer**. Land and Projects shows it in the Properties report, filter, and editors. Tax Center uses it for the same Property field. When changing a Property to Offer, the edit clears an incompatible Subtype in the same write. The Pro Forma Offer worksheet creates linked Properties with the Offer type and retains the existing LOI agreement fields and flags.

## Creator

1. Record the IDs and counts for `Land_Type == "LOI"` and `Land_Type == "Offer"` in the target environment’s `All_Property` report. Include inactive Properties. Check for a saved report or workflow criterion using the old choice.
2. In Development, edit the existing **LOI** option on **Property → Land Type** to **Offer** in place. Keep its position and the other drop-down values. Creator applies an in-place choice rename to saved records, as it did for [Lot Master and Amendment](contract-lot-master-amendment.md).
3. Update the single Property insert in `proforma_save` to set `Land_Type="Offer"` and preserve `LOI=true`. The repository mirror is [proforma_save.dg](../creator/functions/proforma_save.dg). Select the field and this function together for Stage publication. Verify the selected changes before publishing the Stage version to Production.
4. Check that the old criterion matches zero records and every captured ID now matches the new one. Confirm that the native field offers Offer and that new Properties created by the Pro Forma Offer path use it. The repository releases are Land Master 8.17.34, Pro Forma Manager 1.80.168, and Tax Center 19.17.40.

The widgets read cached LOI land types as Offer during the transition. Historical exports continue to describe the dated snapshots they came from.

## Rollback

Coordinate the native choice and function rollback with the Pages mappings. The previous widget versions are Land Master 8.17.33, Pro Forma Manager 1.80.167, and Tax Center 19.17.39. If the native change must be reversed, use the same in-place choice edit and recheck the affected IDs, including records added after the release.
