# Print Marks Studio

A customizable print-marks generator for Affinity.

Print Marks Studio is a script that generates editable vector crop marks and registration marks around selected objects in an Affinity document. It provides control over mark dimensions, spacing, stroke weight, and placement, with a live preview before applying changes.

Designed to simplify print preparation workflows, it keeps generated marks organized in a dedicated layer while preserving the original artwork and selection.

## Features

### Crop Marks
- Generate eight crop marks around selected objects or their combined bounds.
- Customize mark length.
- Adjust the distance between the artwork and the marks.
- Enable or disable crop marks independently.

### Registration Marks
- Generate four registration marks positioned at the top, bottom, left, and right of the target area.
- Each mark consists of a central circle and horizontal and vertical crosshairs.
- Customize circle radius, crosshair radius, and distance from the artwork.
- Enable or disable registration marks independently.

### Placement & Output
- **Each selected object:** Generate an independent set of marks around every selected object.
- **Entire selection:** Generate one set of marks around the combined bounds of all selected objects.
- Customize the stroke weight.
- Preview changes before applying them.
- Preserve the original selection after generating marks.
- Automatically organize generated paths in a dedicated `Print Marks` layer.

### Additional Details
- All marks are generated as editable vector paths.
- Marks use a solid black stroke with no fill.
- Measurements are handled according to the document's DPI and measurement units.
- Original artwork remains separate from the generated marks.

## Requirements

- An Affinity application that supports the JavaScript API used by this script.
- An open document.
- At least one selected object.

The script uses Affinity's JavaScript API and its associated modules for document manipulation, geometry, commands, dialogs, and vector generation.

## Installation

1. Download or clone this repository.
2. Open your Affinity application.
3. Make sure the script and its required dependencies are accessible to the Affinity scripting environment.
4. Run `Print Marks Studio` using the supported script execution workflow.

## Quick Start

1. Open an Affinity document.
2. Select one or more objects.
3. Run **Print Marks Studio**.
4. Enable Crop Marks, Registration Marks, or both.
5. Adjust the dimensions, spacing, and stroke weight.
6. Choose how marks should be applied:
   - Each selected object.
   - Entire selection.
7. Review the live preview.
8. Confirm to apply the generated marks.

The resulting vector paths will be placed in a dedicated `Print Marks` layer.

## Default Settings

| Setting | Default |
|---|---:|
| Crop marks | Enabled |
| Crop mark length | 6 pt |
| Crop mark offset | 0 pt |
| Registration marks | Disabled |
| Registration circle radius | 2 pt |
| Registration crosshair radius | 4 pt |
| Registration offset | 3 pt |
| Stroke weight | 0.5 pt |
| Apply to | Each selected object |
| Keep selection | Enabled |

All measurements can be adjusted through the configuration dialog.

## Important Notes

- Marks are calculated from the visible bounds of selected objects.
- The script does not use document bleed settings, artboard boundaries, or page boundaries to determine mark placement.
- Crop and registration marks are generated as editable vector paths, not raster images.
- The generated marks are not automatically configured as a complete prepress or imposition system.
- Always inspect the generated marks and document dimensions before exporting or sending artwork to print.
- Work on a copy of important documents when testing the script.

## Project Structure

The script is organized into several functional sections:

| Component | Purpose |
|---|---|
| `MarkBuilder` | Creates editable vector paths and defines their appearance. |
| `addCropMarks()` | Generates crop marks around a target rectangle. |
| `addRegMarks()` | Generates registration marks around a target rectangle. |
| `createMarksCommand()` | Builds the document command and organizes generated marks. |
| `buildDialog()` | Creates the configuration interface. |
| `readOptions()` | Collects the user's settings. |
| `main()` | Handles validation, preview, execution, and cleanup. |

## License

This project retains the original **BSD 3-Clause License** notice from Canva Pty Ltd.

Copyright (c) 2026, Canva Pty Ltd.

Redistribution and use in source and binary forms, with or without modification, are permitted under the conditions specified in the BSD 3-Clause License.

See the source file for the complete copyright and license notice.

## Author

**Print Marks Studio**

Maintained by [@antomarinooo](https://github.com/antomarinooo)

GitHub: [github.com/antomarinooo](https://github.com/antomarinooo)

---

*Print Marks Studio — A practical tool for preparing vector artwork for print.*
