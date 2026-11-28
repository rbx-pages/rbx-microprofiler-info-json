import builderHelper, {STR_SearchTags, STR_TagGroups} from "../utils/builderHelper"

const TagDataClasses = builderHelper.TagDataClasses
const TagDataBuilder = builderHelper.TagDataBuilder

const TagTokenEntry = TagDataClasses.TagTokenEntry
const TagGroupEntry = TagDataClasses.TagGroupEntry
const TagLabel = TagDataClasses.TagLabel

const DecimalToRgb = builderHelper.DecimalToRgb
const makeLabelName = TagDataBuilder.makeLabelName

const builder = builderHelper.currentBuilder

// ---

builder.AddTagGroup(
    new TagGroupEntry(STR_TagGroups.UI)
        .SetDescription(
`
The UI group contains scopes for GUI layout, styling, text rendering, tweening,
input hit-testing, localization, and UI data structure maintenance.
UI work runs primarily on the main thread during the Prepare phase of rendering.
`
        )
)


// Layout


builder.AddTagToken(
    new TagTokenEntry("Post-Layout Event Dispatch")
        .WithDisplayName("Layout/Post-Layout Event Dispatch")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(2330147))
        .SetDescription(
`
Dispatches events after layout completes — fires \`AbsoluteSize\`/\`AbsolutePosition\` changed signals.

After layout recomputes positions, this scope fires property-changed signals for any objects whose absolute geometry changed.

**Performance notes:** Cost proportional to the number of elements whose position/size changed.
Lua callbacks connected to these signals execute here.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Layout_Viewport")
        .WithDisplayName("Layout/Layout Viewport")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(7029286))
        .SetDescription(
`
Computes layout for viewport-specific UI elements.
`
        )
)

// TweenService


builder.AddTagToken(
    new TagTokenEntry("updateGenericTweens")
        .WithDisplayName("TweenService/updateGenericTweens")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(8740418))
        .SetDescription(
`
Updates non-property tweens (NumberSequence animations, etc.).
`
        )
)


const label_styleEngine_update_report = makeLabelName("styleEngine_update_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleEngine_update_report)
                .SetDescription(
`
skipped={n} notDirty={n} notInInstanceMap={n} noInstance={n} didSync={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::update")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(13612347))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Updates the UI style engine — resolves CSS-like style rules for GuiObjects.

Processes style sheets and resolves property values for elements that match style selectors.

**Performance notes:** Cost depends on the number of styled elements and rule complexity.
Games using the style system extensively will see time here.
`
        )
        .AddLabel(label_styleEngine_update_report)
)
builder.AddTagToken(
    new TagTokenEntry("StyleEngine::updateV2")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("StyleEngine::update")
)
builder.AddTagToken(
    new TagTokenEntry("StyleEngine::updateV3")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(5855659))
        .AsAliasOf("StyleEngine::update")
)

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::addRoot")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(8740418))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Adds a new root element to the style engine's managed tree.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::update() - sync instances")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(7396243))
        .SetDescription(
`
Synchronizes styled instance state with the style engine's internal representation.
`
        )
)


const label_styleEngine_updateSubtrees_report = makeLabelName("styleEngine_updateSubtrees_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleEngine_updateSubtrees_report)
                .SetDescription(
`
subtreesUpdated={n}, subtreesSkipped={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::updateSubtrees")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(7396243))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Sub-phases of style resolution: tree traversal, property computation, and property application.
`
        )
        .AddLabel(label_styleEngine_updateSubtrees_report)
)


const label_styleEngine_resolveProperties_report = makeLabelName("styleEngine_resolveProperties_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleEngine_resolveProperties_report)
                .SetDescription(
`
numChanges={n}, numArchetypes={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::resolveProperties")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(9180951))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
See \`StyleEngine::updateSubtrees\`
`
        )
        .AddLabel(label_styleEngine_resolveProperties_report)
)


const label_styleEngine_applyProperties_report = makeLabelName("styleEngine_applyProperties_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleEngine_applyProperties_report)
                .SetDescription(
`
numInstances={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleEngine::applyProperties")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(9180951))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
See \`StyleEngine::updateSubtrees\`
`
        )
        .AddLabel(label_styleEngine_applyProperties_report)
)


const label_styleAnimator_update_report = makeLabelName("styleAnimator_update_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleAnimator_update_report)
                .SetDescription(
`
numWithTransition={n}, numWithoutTransition={n}, numStartedTransition={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleAnimator::update")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(3715294))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Updates style animations — processes archetype (visual state) transitions and computes interpolated values.
`
        )
        .AddLabel(label_styleAnimator_update_report)
)

builder.AddTagToken(
    new TagTokenEntry("StyleAnimator::update/ProcessArchetypeChanges")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(6266783))
        .SetDescription(
`
See \`StyleAnimator::update\`
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("StyleAnimator::update/ComputeAnimatedProperties")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(16744192))
        .AsAliasOf("StyleAnimator::update/ProcessArchetypeChanges")
)


const label_styleTree_updateSelectors_report = makeLabelName("styleTree_updateSelectors_report")
builder.AddGenericTagEntries([
        new TagLabel(label_styleTree_updateSelectors_report)
                .SetDescription(
`
- numVisited={n}, numDirty={n}<br/>
- returnAllVisited={n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("StyleTree::updateSelectors")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(10079282))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Updates CSS-like selector matching when the instance tree changes.
`
        )
        .AddLabel(label_styleTree_updateSelectors_report)
)

builder.AddTagToken(
    new TagTokenEntry("StyleCache::update")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(14381275))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Updates the style cache — invalidates and recomputes cached style resolutions.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("load font family metadata")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(7029286))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Loads font family metadata — parses font files to extract available weights, styles, and metrics.

One-time cost per font family. Cached after first load.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("lookup font")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(5526612))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Looks up a font face in the font system and initiates loading if not already cached.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("request font face load")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(3715294))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("lookup font")
)

builder.AddTagToken(
    new TagTokenEntry("TextRender::render")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(5205839))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Renders text glyphs for a text element — submits glyph geometry to the GPU.

**Performance notes:** Cost per text element. Many TextLabels with frequently-changing text are expensive.
`
        )
)

const label_GlyphRenderer_count = makeLabelName("GlyphRenderer_count")
builder.AddGenericTagEntries([
        new TagLabel(label_GlyphRenderer_count)
                .SetDescription(
`
GlyphRenderer count: {n} -> {n}
`
                )
])

builder.AddTagToken(
    new TagTokenEntry("update GlyphRenderer list")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(14390128))
        .InsertSearchTags([STR_SearchTags.Examined])
        .SetDescription(
`
Updates the list of active glyph renderers for font atlas management.
`
        )
        .AddLabel(label_GlyphRenderer_count)
)

builder.AddTagToken(
    new TagTokenEntry("getBestFitProximityPrompts")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(2330216))
        .SetDescription(
`
Finds the best proximity prompts to display based on distance and screen position.

Evaluates all active ProximityPrompts to determine which should be shown on screen.

**Performance notes:** Called from the heartbeat. See Heartbeat group for details.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("checkIfLineOfSightClear")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Raycasts to check if a ProximityPrompt has clear line of sight to the player.

**Performance notes:** One raycast per visible prompt.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("doRebuildRenderAndInputLists")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(9180951))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Rebuilds the sorted lists of UI elements for rendering and input hit-testing.

Called when the UI hierarchy changes (elements added, removed, or re-parented).

**Performance notes:** Sort of visible elements. Expensive with thousands of UI elements.

**What game creators can do:**
- Reduce the total number of on-screen GUI objects.
- Avoid frequently changing \`ZIndex\` or re-parenting GUI objects — each change rebuilds these lists.
- Prefer \`ScreenGui\` over many \`BillboardGui\`s where possible (billboard sorting is camera-dependent and costs more).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("reSortInputList")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(7396243))
        .SetDescription(
`
Re-sorts the UI input list after Z-order changes.

**Performance notes:** Also re-runs as the camera moves when camera-dependent GUIs (BillboardGuis) are present;
cost scales with the number of on-screen GUI objects.

**What game creators can do:**
- Reduce \`ZIndex\` churn and the number of on-screen GUI objects.
- Reduce \`BillboardGui\` count — these force a re-sort whenever the camera moves.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("GuiService::getSelectionGroupIntersection")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Computes the intersection of gamepad selection groups for navigation.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("Move Gamepad Selection")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Moves the gamepad UI selection cursor in a direction (up/down/left/right).**

Uses spatial queries to find the next selectable element.
`
        )
)


// Rebuild Z-order list


builder.AddTagToken(
    new TagTokenEntry("UI_Update_Quadtree")
        .WithDisplayName("Update Quadtree")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(9315179))
        .SetDescription(
`
**Maintains the spatial quadtree used for fast UI hit-testing.**

**Performance notes:** Fires when UI elements move or are added/removed. Frequent changes trigger frequent rebuilds.

**What game creators can do:**
- Reduce the amount of UI elements with the same ZIndex
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("UI_Rebuild_Quadtree")
        .WithDisplayName("Rebuild Quadtree")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(10079282))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UI_Update_Quadtree")
)

builder.AddTagToken(
    new TagTokenEntry("UIQuadTree::processUpdateList")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(65407))
        .SetDescription(
`
Processes pending spatial updates in the UI quadtree.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("RelativeGui input")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Processes input, gestures, and child-list rebuilds for a RelativeGui — a GuiObject that positions
its children in relative 2D screen space.**

**Performance notes:** Cost per visible 3D-positioned GUI element.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("RelativeGui gesture")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("RelativeGui input")
)
builder.AddTagToken(
    new TagTokenEntry("RelativeGui build vector")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("RelativeGui input")
)


builder.AddTagToken(
    new TagTokenEntry("LocalizationService::attemptTranslation")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Attempts to translate UI text using localization tables.**

Looks up text strings in the localization system and replaces them with translated versions.

**Performance notes:** Usually fast (hash table lookup). Can be expensive if triggered frequently on many elements.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("attemptLocalization")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LocalizationService::attemptTranslation")
)
builder.AddTagToken(
    new TagTokenEntry("attemptDynamicTranslation")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("LocalizationService::attemptTranslation")
)

builder.AddTagToken(
    new TagTokenEntry("LocalizationService::invalidateAutoTranslations")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(13612347))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Invalidates cached auto-translations when locale changes or translation tables update.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("TextScraper::ScraperJob::step")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Scrapes text from the game for automatic localization table generation.**

Background job that drains the queues of already-collected untranslated strings and parameter text for localization.
The UI hierarchy is walked upstream when strings are enqueued, not in this step.

**Performance notes:** Background job, doesn't block rendering. But can compete for CPU time.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("TextScraper::ClientScraperJob::stepDataModelJob")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("TextScraper::ScraperJob::step")
)
builder.AddTagToken(
    new TagTokenEntry("TextScraper::ServerScraperJob::stepDataModelJob")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("TextScraper::ScraperJob::step")
)

builder.AddTagToken(
    new TagTokenEntry("Path2D_Rebuild")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Rebuilds a Path2D's spline and mesh geometry when it is marked dirty, during the UI render pass.**

Recomputes the path tessellation for rendering.

**Performance notes:** Cost depends on path complexity (number of control points, tessellation quality).
`
        )
)

// fillGuiVertices

builder.AddTagToken(
    new TagTokenEntry("Process GuiEffect")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(13382297))
        .SetDescription(
`
Processes GuiEffect instances (UIBlur, etc.) during UI rendering.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::dragStart")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
UIDragDetector lifecycle — handles the start, continuation, and end of a UI drag interaction.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::dragContinue")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::dragStart")
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::dragEnd")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::dragStart")
)

builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::restartDrag")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Restarts a drag operation (e.g., after a constraint change during drag).
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::applyCallbacksInDragContinue")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Invokes Lua callbacks during drag continuation.
`
        )
)


builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::applyDragBounds")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Applies drag bounds constraints — restricts drag movement to defined regions, lines, planes, or rotations.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::boundDragByBoundingRect")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::applyDragBounds")
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::boundRotate")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::applyDragBounds")
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::boundTranslateLine")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::applyDragBounds")
)
builder.AddTagToken(
    new TagTokenEntry("UIDragDetector::boundTranslatePlane")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("UIDragDetector::applyDragBounds")
)

builder.AddTagToken(
    new TagTokenEntry("GuiObject::processWithDragDetector")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Processes input on a GuiObject that has a UIDragDetector attached.
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("LocalizationService::attemptDynamicTranslation")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Attempts dynamic runtime translation of text content.**
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("LocalizationService::attemptLocalization")
        .WithGroup(STR_TagGroups.UI)
        .WithColor(DecimalToRgb(9315107))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
**Attempts to localize a text string using the active localization table.**
`
        )
)

builder.AddTagToken(
    new TagTokenEntry("TextScraper::ClientScraperJob::stepDataModelJob")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .SetDescription(
`
Background text scraping jobs — drain the queues of already-collected untranslated strings
and upload them to the auto-localization service.
The UI hierarchy is walked upstream when strings are enqueued.
`
        )
)
builder.AddTagToken(
    new TagTokenEntry("TextScraper::ServerScraperJob::stepDataModelJob")
        .WithGroup(STR_TagGroups.UI)
        //.WithColor(DecimalToRgb(9000))
        .InsertSearchTags([STR_SearchTags.NotExamined])
        .AsAliasOf("TextScraper::ClientScraperJob::stepDataModelJob")
)


export default {}
