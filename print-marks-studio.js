/**
 * ============================================================
 * PRINT MARKS STUDIO
 * ============================================================
 *
 * A customizable print-marks generator for Affinity.
 *
 * Creates editable vector crop marks and registration marks
 * around selected objects or the combined selection bounds.
 *
 * FEATURES
 * ------------------------------------------------------------
 * - Create crop marks, registration marks, or both.
 * - Apply marks to each selected object or the full selection.
 * - Customize mark dimensions, spacing, and stroke weight.
 * - Preview settings before applying them.
 * - Keep the original selection after applying marks.
 * - Store generated vector paths in a dedicated Print Marks layer.
 *
 * REQUIREMENTS
 * ------------------------------------------------------------
 * - An Affinity application supporting the JavaScript API used
 *   by this script.
 * - An open document and at least one selected object.
 *
 * QUICK START
 * ------------------------------------------------------------
 * 1. Select one or more objects in your document.
 * 2. Run Print Marks Studio.
 * 3. Enable the mark types you need.
 * 4. Adjust the measurements if necessary.
 * 5. Choose whether marks surround each object or the selection.
 * 6. Review the live preview and confirm.
 *
 * DEFAULT SETTINGS
 * ------------------------------------------------------------
 * Crop marks:        On | Length 6 pt | Offset 0
 * Registration:     Off | Circle radius 2 pt
 *                         Crosshair radius 4 pt | Offset 3 pt
 * Stroke weight:     0.5 pt
 * Apply to:          Each selected object
 * Keep selection:    On
 *
 * IMPORTANT
 * ------------------------------------------------------------
 * Marks are calculated from the visible bounds of selected
 * objects. They are not generated from document bleed settings
 * or page boundaries.
 *
 * Always inspect the result before sending artwork to print.
 * Work on a copy of important documents.
 *
 * PROJECT
 * ------------------------------------------------------------
 * Name:       Print Marks Studio
 * Maintainer: antomarinooo
 * GitHub:     https://github.com/antomarinooo
 *
 * The original copyright and license notice below are retained.
 * The underlying source includes work copyrighted by Canva Pty Ltd.
 *
 * ============================================================
 */

/*
BSD 3-Clause License

Copyright (c) 2026, Canva Pty Ltd.

Redistribution and use in source and binary forms, with or
without modification, are permitted provided that the following
conditions are met:

1. Redistributions of source code must retain the above
   copyright notice, this list of conditions and the following
   disclaimer.

2. Redistributions in binary form must reproduce the above
   copyright notice, this list of conditions and the following
   disclaimer in the documentation and/or other materials
   provided with the distribution.

3. Neither the name of the copyright holder nor the names of
   its contributors may be used to endorse or promote products
   derived from this software without specific prior written
   permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND
CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR
CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES ARISING IN ANY
WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
*/

'use strict';

// ============================================================
// IMPORTS
// ============================================================

const { BlendMode } = require('affinity:common');
const { SVG11 } = require('/colours.js');

const {
    AddChildNodesCommandBuilder,
    CompoundCommandBuilder,
    DocumentCommand
} = require('/commands.js');

const { Dialog, DialogResult } = require('/dialog.js');
const { Document } = require('/document.js');
const { FillDescriptor } = require('/fills.js');

const {
    Curve,
    PolyCurve,
    Rectangle,
    unionRects
} = require('/geometry.js');

const { LineStyleDescriptor } = require('/linestyle.js');

const {
    ContainerNodeDefinition,
    PolyCurveNodeDefinition
} = require('/nodes.js');

const { UnitType } = require('/units.js');


// ============================================================
// DIALOG HELPERS
// ============================================================

function isOk(result) {
    return (result?.value ?? result) == DialogResult.Ok.value;
}


// ============================================================
// MARK BUILDER
// ============================================================

/**
 * Creates editable vector paths for printing marks.
 *
 * All marks use:
 * - No fill.
 * - Solid black stroke.
 * - Normal blend mode.
 * - User-defined stroke weight.
 */

class MarkBuilder {

    constructor(weight) {

        this.noFill = FillDescriptor.createNone();

        this.lineFill = FillDescriptor.createSolid(
            SVG11.black,
            BlendMode.Normal
        );

        this.lineStyle = LineStyleDescriptor.createDefault(
            weight
        );

        this.defs = [];
    }


    /**
     * Adds a vector curve to the generated marks.
     */
    add(curve, name) {

        const poly = PolyCurve.create();

        poly.addCurve(curve);

        const def = PolyCurveNodeDefinition.create(
            poly,
            this.noFill,
            this.lineFill,
            this.lineStyle,
            this.noFill
        );

        def.userDescription = name;

        this.defs.push(def);
    }


    /**
     * Creates a straight crop-mark line.
     */
    line(x1, y1, x2, y2) {

        this.add(
            Curve.createLineXY(x1, y1, x2, y2),
            "Crop mark"
        );
    }


    /**
     * Creates a circular registration mark.
     */
    circle(cx, cy, r) {

        this.add(
            Curve.createEllipse(
                new Rectangle(
                    cx - r,
                    cy - r,
                    2 * r,
                    2 * r
                )
            ),
            "Registration mark"
        );
    }
}


// ============================================================
// CROP MARK GENERATION
// ============================================================

/**
 * Generates eight crop-mark lines around a rectangle.
 *
 * Parameters:
 * mb     - MarkBuilder instance.
 * rc     - Target rectangle.
 * length - Crop-mark length.
 * offset - Distance from the target edge.
 */

function addCropMarks(mb, rc, length, offset) {

    const x1 = rc.x;
    const y1 = rc.y;

    const x2 = rc.x + rc.width;
    const y2 = rc.y + rc.height;


    // TOP LEFT

    mb.line(
        x1 - offset,
        y1,
        x1 - offset - length,
        y1
    );

    mb.line(
        x1,
        y1 - offset,
        x1,
        y1 - offset - length
    );


    // BOTTOM LEFT

    mb.line(
        x1 - offset,
        y2,
        x1 - offset - length,
        y2
    );

    mb.line(
        x1,
        y2 + offset,
        x1,
        y2 + offset + length
    );


    // TOP RIGHT

    mb.line(
        x2 + offset,
        y1,
        x2 + offset + length,
        y1
    );

    mb.line(
        x2,
        y1 - offset,
        x2,
        y1 - offset - length
    );


    // BOTTOM RIGHT

    mb.line(
        x2 + offset,
        y2,
        x2 + offset + length,
        y2
    );

    mb.line(
        x2,
        y2 + offset,
        x2,
        y2 + offset + length
    );
}


// ============================================================
// REGISTRATION MARK GENERATION
// ============================================================

/**
 * Generates four registration marks around a rectangle.
 *
 * Each registration mark consists of:
 * - A central circle.
 * - A vertical line.
 * - A horizontal line.
 *
 * Parameters:
 * mb     - MarkBuilder instance.
 * rc     - Target rectangle.
 * offset - Distance from the target edge.
 * inner  - Inner circle radius.
 * outer  - Crosshair line radius.
 */

function addRegMarks(mb, rc, offset, inner, outer) {

    const x1 = rc.x;
    const y1 = rc.y;

    const x2 = rc.x + rc.width;
    const y2 = rc.y + rc.height;

    const cx = rc.x + rc.width / 2;
    const cy = rc.y + rc.height / 2;

    const d = offset + outer;


    const target = (tx, ty) => {

        mb.circle(tx, ty, inner);

        mb.line(
            tx,
            ty - outer,
            tx,
            ty + outer
        );

        mb.line(
            tx - outer,
            ty,
            tx + outer,
            ty
        );
    };


    // TOP

    target(cx, y1 - d);

    // BOTTOM

    target(cx, y2 + d);

    // LEFT

    target(x1 - d, cy);

    // RIGHT

    target(x2 + d, cy);
}


// ============================================================
// COMMAND GENERATION
// ============================================================

/**
 * Creates the document command containing all generated marks.
 *
 * The script supports two target modes:
 *
 * 1. Each object:
 *    Creates an independent set of marks around every object.
 *
 * 2. Entire selection:
 *    Creates one set of marks around the combined bounds
 *    of all selected objects.
 */

function createMarksCommand(
    nodes,
    originalSelection,
    opts
) {

    if (!opts.cropMarks && !opts.regMarks) {
        return null;
    }


    // Retrieve visible bounds for selected objects.

    const rects = nodes.map(
        n => n.getSpreadVisibleBox()
    );


    // Determine target rectangles.

    const targets = opts.eachObject
        ? rects
        : [
            rects.reduce(
                (a, b) => unionRects(a, b)
            )
        ];


    const mb = new MarkBuilder(opts.weight);


    // Generate marks for each target.

    for (const rc of targets) {

        if (opts.cropMarks) {

            addCropMarks(
                mb,
                rc,
                opts.cropLength,
                opts.cropOffset
            );
        }


        if (opts.regMarks) {

            addRegMarks(
                mb,
                rc,
                opts.regOffset,
                opts.regInner,
                opts.regOuter
            );
        }
    }


    // --------------------------------------------------------
    // CREATE DEDICATED LAYER
    // --------------------------------------------------------

    const layerBuilder =
        AddChildNodesCommandBuilder.create();

    layerBuilder.addNode(
        ContainerNodeDefinition.create(
            "Print Marks"
        )
    );


    // --------------------------------------------------------
    // ADD GENERATED VECTOR MARKS
    // --------------------------------------------------------

    const marksBuilder =
        AddChildNodesCommandBuilder.create();

    for (const def of mb.defs) {
        marksBuilder.addNode(def);
    }


    // --------------------------------------------------------
    // COMBINE DOCUMENT COMMANDS
    // --------------------------------------------------------

    const compound = CompoundCommandBuilder
        .create()
        .addCommand(
            layerBuilder.createCommand(true)
        )
        .addCommand(
            marksBuilder.createCommand(false)
        );


    // --------------------------------------------------------
    // RESTORE ORIGINAL SELECTION
    // --------------------------------------------------------

    if (opts.keepSelection) {

        compound.addCommand(
            DocumentCommand.createSetSelection(
                originalSelection
            )
        );
    }


    return compound.createCommand();
}


// ============================================================
// DIALOG CONTROL HELPERS
// ============================================================

/**
 * Enables or disables a group of controls depending on
 * the state of its associated switch.
 */

function enableBy(toggle, controls) {

    const update = () => {

        controls.forEach(
            c => c.isEnabled = toggle.value
        );
    };

    toggle.onValueChangedHandler = update;

    update();
}


// ============================================================
// USER INTERFACE
// ============================================================

/**
 * Builds the configuration dialog.
 *
 * All measurements are converted using the document DPI.
 */

function buildDialog(doc) {

    // 1 point = 1/72 inch.

    const pt = doc.dpi / 72;

    // Default stroke: 0.5 pt.

    const defaultStroke = 0.5 * pt;


    const dlg = Dialog.create("Print Marks Studio");

    const col = dlg.addColumn();


    // --------------------------------------------------------
    // CROP MARKS
    // --------------------------------------------------------

    const crop = col.addGroup("1. Crop marks");

    dlg.cropMarks = crop.addSwitch(
        "Create crop marks",
        true
    );

    dlg.cropLength = crop.addUnitValueEditor(
        "Mark length",
        UnitType.Pixel,
        doc.units,
        6 * pt,
        0
    ).setNoMaxValue();

    dlg.cropOffset = crop.addUnitValueEditor(
        "Distance from artwork",
        UnitType.Pixel,
        doc.units,
        0,
        0
    ).setNoMaxValue();


    enableBy(
        dlg.cropMarks,
        [
            dlg.cropLength,
            dlg.cropOffset
        ]
    );


    // --------------------------------------------------------
    // REGISTRATION MARKS
    // --------------------------------------------------------

    const reg = col.addGroup("2. Registration marks");

    dlg.regMarks = reg.addSwitch(
        "Create registration marks",
        false
    );

    dlg.regInner = reg.addUnitValueEditor(
        "Circle radius",
        UnitType.Pixel,
        doc.units,
        2 * pt,
        0
    ).setNoMaxValue();

    dlg.regOuter = reg.addUnitValueEditor(
        "Crosshair radius",
        UnitType.Pixel,
        doc.units,
        4 * pt,
        0
    ).setNoMaxValue();

    dlg.regOffset = reg.addUnitValueEditor(
        "Distance from artwork",
        UnitType.Pixel,
        doc.units,
        3 * pt,
        0
    ).setNoMaxValue();


    enableBy(
        dlg.regMarks,
        [
            dlg.regInner,
            dlg.regOuter,
            dlg.regOffset
        ]
    );


    // --------------------------------------------------------
    // GENERAL OPTIONS
    // --------------------------------------------------------

    const opts = col.addGroup("3. Placement & output");

    dlg.weight = opts.addUnitValueEditor(
        "Line weight",
        UnitType.Pixel,
        UnitType.Point,
        defaultStroke,
        0
    )
    .setNoMaxValue()
    .setPrecision(2);


    dlg.around = opts.addButtonSet(
        "Apply marks to",
        [
            "Each selected object",
            "Entire selection"
        ],
        0
    );


    dlg.keepSelection = opts.addSwitch(
        "Keep selection after applying",
        true
    );


    dlg.initialWidth = 420;

    return dlg;
}


// ============================================================
// READ DIALOG OPTIONS
// ============================================================

/**
 * Collects the current dialog values into a configuration
 * object used by the mark-generation functions.
 */

function readOptions(dlg) {

    return {

        cropMarks:
            dlg.cropMarks.value,

        cropLength:
            dlg.cropLength.value,

        cropOffset:
            dlg.cropOffset.value,

        regMarks:
            dlg.regMarks.value,

        regInner:
            dlg.regInner.value,

        regOuter:
            dlg.regOuter.value,

        regOffset:
            dlg.regOffset.value,

        weight:
            dlg.weight.value,

        eachObject:
            dlg.around.selectedIndex == 0,

        keepSelection:
            dlg.keepSelection.value
    };
}


// ============================================================
// MAIN EXECUTION
// ============================================================

function main() {

    // Get the active document.

    const doc = Document.current;


    if (!doc) {

        alert(
            "This script requires an open document"
        );

        return;
    }


    // Save the original selection.

    const originalSelection = doc.selection;

    const nodes = originalSelection.nodes.toArray();


    // Validate selection.

    if (nodes.length == 0) {

        alert(
            "Please select one or more objects"
        );

        return;
    }


    // Build configuration dialog.

    const dlg = buildDialog(doc);


    // --------------------------------------------------------
    // GENERATE COMMAND
    // --------------------------------------------------------

    const update = (preview) => {

        const cmd = createMarksCommand(
            nodes,
            originalSelection,
            readOptions(dlg)
        );


        if (cmd) {

            doc.executeCommand(
                cmd,
                preview
            );

        } else {

            doc.clearPreviews();
        }


        return cmd != null;
    };


    // --------------------------------------------------------
    // LIVE PREVIEW
    // --------------------------------------------------------

    dlg.onControlValueChangedHandler =
        () => update(true);


    // Generate initial preview.

    update(true);


    // --------------------------------------------------------
    // RUN CONFIGURATION DIALOG
    // --------------------------------------------------------

    while (
        isOk(dlg.runModal())
    ) {

        if (update(false)) {
            break;
        }

        alert(
            "Enable Crop marks, Registration marks, or both to continue."
        );
    }


    // Clear temporary preview.

    doc.clearPreviews();
}


// ============================================================
// RUN SCRIPT
// ============================================================

main();
